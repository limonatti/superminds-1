/* No recording or reference text leaves this worker. Fetch only static assets. */
'use strict';
importScripts('./phones.js?v=6');
const modelURL='https://huggingface.co/ron-jo/hubert-base-phoneme-en-onnx/resolve/f3bb2cd6e990ec859a9a2f7bb5e29d083893dd41/hubert_phoneme_int8.onnx';
const sha='87d0debefeef6ebbc2b5e5bcdafeeebf171714c424abe517c66cedac198eba06';
const wasmSHA='71aef04959c5c1b6de461b6538e2058e306610034a85aad2742d0c7fd4533fe4';
const dictSHA='81917843c7f44ce2b094ac63873c2c7a4cf802040792c455ba3ca406891c3d22';
const total=121921968;
let dictionary,dictionaryLoad,session,sessionLoad,progress;
const waiting=new Set();
function notify(update){
  progress=update;
  for(const id of waiting)postMessage({id,...update});
}
async function download(url,signal){
  if(url===modelURL)notify({stage:'download',loaded:0,total});
  const response=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)throw Error('download');
  if(url!==modelURL)return new Uint8Array(await response.arrayBuffer());
  const reader=response.body?.getReader?.();
  if(!reader){
    const bytes=new Uint8Array(await response.arrayBuffer());
    notify({stage:'download',loaded:bytes.length,total});
    return bytes;
  }
  // The file is pinned, so we can fill one buffer instead of keeping all chunks.
  const bytes=new Uint8Array(total);
  let loaded=0,last=0,at=Date.now();
  for(;;){
    const {value,done}=await reader.read();
    if(done)break;
    if(loaded+value.length>total){await reader.cancel();throw Error('size')}
    bytes.set(value,loaded);
    loaded+=value.length;
    const now=Date.now();
    if(loaded===total||loaded-last>=1048576||now-at>=300){
      notify({stage:'download',loaded,total});
      last=loaded;at=now;
    }
  }
  if(loaded!==total)throw Error('size');
  return bytes;
}
function address(path,digest){
  return path===modelURL?modelURL:new URL(path+'?v='+digest.slice(0,8),self.location.href).href;
}
async function asset(path,digest,signal,stored){
  const url=address(path,digest);
  let cache,hit=stored?.get(url);
  try{
    cache=await caches.open('shadow-phonemes-v1');
    hit??=await cache.match(url);
  }catch{}
  if(signal?.aborted)throw Error('aborted');
  const bytes=hit?new Uint8Array(await hit.arrayBuffer()):await download(url,signal);
  if(url===modelURL&&!signal?.aborted)notify({stage:'load'});
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  if(Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')!==digest){
    if(hit)await cache.delete(url);
    throw Error('checksum');
  }
  if(cache&&!hit){try{await cache.put(url,new Response(bytes))}catch{}}
  return bytes;
}
async function startSession(stored){
  if(typeof ort==='undefined')importScripts('./ort.wasm.min.js');
  ort.env.wasm.numThreads=1;
  ort.env.wasm.wasmPaths=new URL('./',self.location.href).href;
  const controller=new AbortController();
  try{
    const [model,wasm]=await Promise.all([
      asset(modelURL,sha,controller.signal,stored),
      asset('./ort-wasm-simd-threaded.wasm',wasmSHA,controller.signal,stored)
    ]);
    ort.env.wasm.wasmBinary=wasm;
    session=await ort.InferenceSession.create(model,{executionProviders:['wasm']});
  }finally{
    controller.abort();
    delete ort.env.wasm.wasmBinary;
  }
}
async function words(stored){
  const bytes=await asset('./cmudict.dict',dictSHA,undefined,stored);
  const map=new Map();
  for(const line of new TextDecoder().decode(bytes).split('\n')){
    const pos=line.indexOf(' ');
    if(pos<1)continue;
    const word=line.slice(0,pos).split('(')[0];
    const phones=line.slice(pos+1).split('#')[0].trim();
    if(!map.has(word))map.set(word,[]);
    map.get(word).push(phones);
  }
  dictionary=map;
}
function ensureDictionary(stored){
  if(dictionary)return;
  return dictionaryLoad??=words(stored).finally(()=>{dictionaryLoad=null});
}
function ensureSession(id,stored){
  if(session)return;
  waiting.add(id);
  if(progress)postMessage({id,...progress});
  return sessionLoad??=startSession(stored).finally(()=>{
    waiting.clear();
    sessionLoad=progress=null;
  });
}
async function warm(id){
  if(session&&dictionary)return true;
  // Only the offline preview serves weights on this origin. Elsewhere a
  // recording gesture may reuse verified cached files but never fetch weights.
  let stored;
  if(new URL(modelURL).origin!==self.location.origin){
    const cache=await caches.open('shadow-phonemes-v1');
    const urls=[modelURL,address('./ort-wasm-simd-threaded.wasm',wasmSHA),address('./cmudict.dict',dictSHA)];
    const hits=await Promise.all(urls.map(url=>cache.match(url)));
    if(hits.some(hit=>!hit))return false;
    stored=new Map(urls.map((url,i)=>[url,hits[i]]));
  }
  await Promise.all([ensureSession(id,stored),ensureDictionary(stored)]);
  // Compile the inference kernels on a short synthetic waveform. Do not put
  // another job in front of a real take that arrived while resources loaded.
  if(!checking){
    const probe=Float32Array.from({length:6400},(_,i)=>Math.sin(i*.15));
    const task=queue.then(()=>infer(probe));
    queue=task.then(()=>{},()=>{});
    await task;
  }
  return true;
}
async function infer(x){
  const {logits}=await session.run({input_values:new ort.Tensor('float32',x,[1,x.length])});
  return ShadowPhones.decode(logits.data,logits.dims[2]);
}
// Share only the static resources. One WASM inference at a time, even if another
// take arrives while a previous request is still downloading the model.
let queue=Promise.resolve(),checking=0;
self.onmessage=async({data:{id,samples,text,referenceSamples,preload}})=>{
  if(preload){
    let ready=false;
    try{ready=await warm(id)}catch{/* A real check can retry the load. */}
    return postMessage({id,ready});
  }
  checking++;
  try{
    const segment=ShadowPhones.speechWindow(samples);
    const x=ShadowPhones.normalize(segment.samples);
    if(!x)return postMessage({id,error:'quiet'});
    if(!dictionary){
      postMessage({id,stage:'dictionary'});
      await ensureDictionary();
    }
    const missing=[];
    const target=ShadowPhones.reference(text,dictionary,missing);
    if(!target)return postMessage({id,error:'words',missing:missing.slice(0,3)});
    if(!session)await ensureSession(id);
    const task=queue.then(async()=>{
      postMessage({id,stage:'analyse'});
      const heard=await infer(x);
      let result=ShadowPhones.compare(target,heard,segment.samples);
      if(result?.sounds?.length&&referenceSamples){
        let referenceHeard=[];
        try{
          const ref=ShadowPhones.normalize(referenceSamples);
          if(ref)referenceHeard=await infer(ref);
        }catch{/* No usable reference. Let compare suppress unconfirmed differences. */}
        result=ShadowPhones.compare(target,heard,segment.samples,referenceHeard);
      }
      for(const sound of result?.sounds||[]){
        sound.at+=segment.offset;
        sound.from+=segment.offset;
        sound.to=Math.min(samples.length/16000,sound.to+segment.offset);
      }
      postMessage({id,result});
    });
    queue=task.catch(()=>{});
    await task;
  }catch{postMessage({id,error:'model'})}
  finally{checking--}
};
