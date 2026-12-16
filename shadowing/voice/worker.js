/* No recording or reference text leaves this worker. Fetch only static assets. */
'use strict';
importScripts('./ort.wasm.min.js','./phones.js?v=3');
ort.env.wasm.numThreads=1;
ort.env.wasm.wasmPaths=new URL('./',self.location.href).href;
const modelURL='https://huggingface.co/ron-jo/hubert-base-phoneme-en-onnx/resolve/f3bb2cd6e990ec859a9a2f7bb5e29d083893dd41/hubert_phoneme_int8.onnx';
const sha='87d0debefeef6ebbc2b5e5bcdafeeebf171714c424abe517c66cedac198eba06';
let session,dictionary;
async function modelBytes(){
  let cache,hit;
  try{
    cache=await caches.open('shadow-phonemes-v1');
    hit=await cache.match(modelURL);
  }catch{}
  const response=hit||await fetch(modelURL,{credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)throw Error('download');
  const bytes=await response.arrayBuffer();
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  if(Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')!==sha){
    if(hit)await cache.delete(modelURL);
    throw Error('checksum');
  }
  if(cache&&!hit){try{await cache.put(modelURL,new Response(bytes))}catch{}}
  return new Uint8Array(bytes);
}
async function words(){
  const res=await fetch('./cmudict.dict');
  if(!res.ok)throw Error('dictionary');
  const map=new Map();
  for(const line of (await res.text()).split('\n')){
    const pos=line.indexOf(' ');
    if(pos<1)continue;
    const word=line.slice(0,pos).split('(')[0];
    const phones=line.slice(pos+1).split('#')[0].trim();
    if(!map.has(word))map.set(word,[]);
    map.get(word).push(phones);
  }
  return map;
}
self.onmessage=async({data:{samples,text}})=>{
  try{
    dictionary??=await words();
    const target=ShadowPhones.reference(text,dictionary);
    if(!target)return postMessage({error:'words'});
    session??=await ort.InferenceSession.create(await modelBytes(),{executionProviders:['wasm']});
    const x=ShadowPhones.normalize(samples);
    if(!x)return postMessage({error:'quiet'});
    const {logits}=await session.run({input_values:new ort.Tensor('float32',x,[1,x.length])});
    const heard=ShadowPhones.decode(logits.data,logits.dims[2]);
    postMessage({result:ShadowPhones.compare(target,heard,samples)});
  }catch{postMessage({error:'model'})}
};
