// Exercise the real two-step player. All requests, including auth, stay in this test.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const origin='https://english-with-asya.com';
const auth=fs.readFileSync('sm-auth.js','utf8');
const method=auth.slice(auth.indexOf('async shadowingExample('),auth.indexOf('async readIeltsBookAsset('));
const token='a'.repeat(48);
const path='/api/shadowing/media/'+token;
const cuePath='/api/shadowing/media/'+'b'.repeat(48);
(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH,
    args:['--mute-audio','--disable-audio-output','--disable-background-networking']});
  try{
    const p=await browser.newPage({serviceWorkers:'block'});
    const errors=[],sent=[],audio=[];
    p.on('pageerror',e=>errors.push(e.message));
    let status=200,delay=0,cueText;
    await p.route('**/*',async r=>{
      const request=r.request(),url=new URL(request.url());
      if(url.origin!==origin)return r.abort();
      if(url.pathname==='/shadowing.html')return r.fulfill({contentType:'text/html',
        body:'<main><div id="box"><p>Test</p></div></main>'});
      if(url.pathname==='/api/shadowing/example'){
        const payload=request.postDataJSON();
        sent.push([payload,request.headers().authorization,request.headers().origin]);
        const file=payload.cue?cuePath:path;
        if(delay)await new Promise(done=>setTimeout(done,delay));
        return r.fulfill({status,json:{text:payload.cue?cueText:'West.',audio:file+'.mp4',video:file+'.mp4',depth:file+'.bin'}}).catch(()=>{});
      }
      if(url.pathname.startsWith('/shadowing/voice/')||url.pathname.startsWith(path)||url.pathname.startsWith(cuePath)){
        const file=url.pathname.startsWith(path)?'/shadowing/voice/answers/07cfc583aeced805'+url.pathname.slice(-4):
          url.pathname.startsWith(cuePath)?'/shadowing/voice/answers/f43510ec87474197'+url.pathname.slice(-4):url.pathname;
        if(file.endsWith('.mp4'))audio.push(url.pathname);
        return r.fulfill({path:'.'+file});
      }
      return r.abort();
    });
    await p.goto(origin+'/shadowing.html');
    await p.addScriptTag({content:`const ensureClient=()=>({auth:{getSession:async()=>({data:{session:{access_token:'mock-token'}}})}});
      window.SM={${method}};`});
    for(const file of ['voice/answers','voice/avatar','review'])
      await p.addScriptTag({path:'shadowing/'+file+'.js'});
    cueText=await p.evaluate(()=>ShadowAnswers['ru:W:2'].text);
    await p.evaluate(()=>{
      window.check=()=>{
        ShadowReview.remove(document.querySelector('main'));
        ShadowReview.show(box,[{kind:'sound',clip:'W',part:{word:'west',heard:'V'},word:'west',group:'west'}],
          false,null,{auto:true,text:'West.'});
      };
      check();
    });
    await p.waitForFunction(()=>document.querySelector('.sh-mentor.speaking')&&document.querySelector('.sh-avatar video')?.currentTime>.05);
    await p.waitForFunction(()=>document.querySelector('.sh-feedback-text').innerText==='West.');
    assert.equal(await p.locator('.sh-avatar video').evaluate(v=>new URL(v.src).pathname),path+'.mp4');
    assert.deepEqual(sent,[[{word:'west',group:'west',focus:'W'},'Bearer mock-token',origin]]);
    await p.locator('.sh-feedback-play').click();
    // Next take rotates to a private cue. Request it alongside the example.
    await p.evaluate(()=>check());
    await p.waitForFunction(()=>document.querySelector('.sh-mentor.speaking'));
    assert.equal(await p.locator('.sh-feedback-text').innerText(),cueText);
    assert.equal(await p.locator('.sh-avatar video').evaluate(v=>new URL(v.src).pathname),cuePath+'.mp4');
    assert.deepEqual(sent.slice(1).find(([body])=>body.cue),[{cue:'ru:W:2'},'Bearer mock-token',origin]);
    assert.equal(sent.length,3);
    await p.waitForFunction(()=>document.querySelector('.sh-feedback-text').innerText==='West.');
    assert.equal(await p.locator('.sh-avatar video').evaluate(v=>new URL(v.src).pathname),path+'.mp4');
    await p.locator('.sh-feedback-play').click();
    // Local tip remains usable on an unauthorised example response.
    status=401;delay=0;
    await p.evaluate(()=>check());
    await p.waitForFunction(()=>document.querySelector('.sh-mentor.speaking'));
    assert.equal(await p.locator('.sh-feedback-text').innerText(),await p.evaluate(()=>ShadowAnswers['ru:W'].text));
    await p.waitForFunction(()=>!document.querySelector('.sh-mentor.speaking'));
    assert.equal(audio.filter(n=>n===path+'.mp4').length,2);
    assert.equal(sent.length,4);
    // A cue with an unexpected transcript cannot replace the relevant public tip.
    status=200;cueText='Unrelated text';
    await p.evaluate(()=>check());
    await p.waitForFunction(()=>document.querySelector('.sh-mentor.speaking'));
    assert.equal(await p.locator('.sh-feedback-text').innerText(),await p.evaluate(()=>ShadowAnswers['ru:W'].text));
    assert.equal(audio.filter(n=>n===cuePath+'.mp4').length,1);
    await p.locator('.sh-feedback-play').click();
    // A new private cue and example are both cancelled by dismissing the tutor.
    delay=700;
    cueText=await p.evaluate(()=>ShadowAnswers['ru:link'].text);
    const before=sent.length,plays=audio.length;
    await p.evaluate(()=>{
      ShadowReview.remove(document.querySelector('main'));
      ShadowReview.show(box,[{kind:'practice',clip:'link',word:'west',group:'west end'}],
        false,null,{auto:true,text:'West end.'});
    });
    for(let i=0;i<20&&sent.length<before+2;i++)await p.waitForTimeout(20);
    assert.equal(sent.length,before+2);
    await p.evaluate(()=>ShadowReview.dismiss());
    await p.waitForTimeout(1100);
    assert.equal(audio.length,plays);
    assert.equal(await p.locator('.sh-mentor.speaking').count(),0);
    assert.deepEqual(errors,[]);
    console.log('Public and private cues, authenticated example, transcript check, cancellation and offline fallback passed.');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
