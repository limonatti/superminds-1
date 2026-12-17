// Run with node tests/shadowing-speechsuper-browser.cjs. No microphone or external requests.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const origin='https://english-with-asya.com';
const auth=fs.readFileSync('sm-auth.js','utf8');
const method=auth.slice(auth.indexOf('async pronunciationCheck('),auth.indexOf('async shadowingExample('));

(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH,
    args:['--mute-audio','--disable-audio-output','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']});
  try{
    const p=await browser.newPage({serviceWorkers:'block'});
    const errors=[],sent=[],unexpected=[];
    p.setDefaultTimeout(5000);
    p.on('pageerror',error=>errors.push(error.message));
    let enabled=true;
    await p.route('**/*',async route=>{
      const request=route.request(),url=request.url();
      if(url===origin+'/shadowing.html')return route.fulfill({contentType:'text/html',
        body:'<!doctype html><meta charset="utf-8"><main class="sh"><div id="shAnalysis"></div></main>'});
      if(url===origin+'/api/shadowing/pronunciation/check'&&request.method()==='POST'){
        const body=request.postDataJSON();
        sent.push({body,token:request.headers().authorization,origin:request.headers().origin});
        return route.fulfill({json:body.action==='status'?{enabled,pilot:true,remaining:3}:
          {score:71,fluency:78,rhythm:92,completeness:100,
            words:[{word:'We',score:90,phones:[]},{word:'think',score:40,phones:[{phone:'TH',score:18}]}]}});
      }
      unexpected.push(url);
      return route.abort();
    });
    await p.goto(origin+'/shadowing.html');
    await p.addStyleTag({path:'shadowing/studio.css'});
    await p.addScriptTag({content:`const ensureClient=()=>({auth:{getSession:async()=>({data:{session:{access_token:'mock-token'}}})}});
      window.SM={${method}};
      window.plays=[];
      window.ShadowAvatar={mount:()=>({stop(){},destroy(){},async play(reply,done){
        plays.push(reply.text); setTimeout(done,0);
      }})};
      window.localChecks=0;
      window.Worker=class {
        postMessage({id}){localChecks++; queueMicrotask(()=>this.onmessage({data:{id,result:{sounds:[],stress:[],matched:[]}}}))}
      };`});
    for(const path of ['sm-voice-lab.js','shadowing/voice/answers.js','shadowing/review.js','shadowing/coach.js'])
      await p.addScriptTag({path});
    // Generate a one-second 200 Hz tone in memory. Use the real browser decoder,
    // pitch measurement, mono conversion and request encoder without playback.
    await p.evaluate(()=>{
      window.attachTake=()=>{
        const wav=new Uint8Array(44+32000),v=new DataView(wav.buffer);
        const text=(at,s)=>wav.set(new TextEncoder().encode(s),at);
        text(0,'RIFF');v.setUint32(4,wav.length-8,true);text(8,'WAVEfmt ');
        v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
        v.setUint32(24,16000,true);v.setUint32(28,32000,true);
        v.setUint16(32,2,true);v.setUint16(34,16,true);text(36,'data');v.setUint32(40,32000,true);
        for(let i=0;i<16000;i++)v.setInt16(44+i*2,Math.round(8000*Math.sin(i*Math.PI/40)),true);
        ShadowCoach.attach(shAnalysis,new Blob([wav],{type:'audio/wav'}),'We think.');
      };
      attachTake();
    });
    const consent=p.locator('.sh-speechsuper input[type=checkbox]');
    const submit=p.locator('button[type=submit]'),score=p.locator('.sh-score');
    const actions=()=>sent.map(({body})=>body.action);
    await consent.waitFor();
    assert.deepEqual(sent,[{body:{action:'status'},token:'Bearer mock-token',origin}]);
    assert.equal(await consent.isChecked(),false);
    assert.match(await p.locator('.sh-speechsuper > label').innerText(),/запись и текст.*SpeechSuper/);
    assert.match(await p.locator('.sh-speechsuper > div').innerText(),/Осталось проверок · 3/);
    assert.equal(await p.locator('.sh-speechsuper a').getAttribute('href'),'https://www.speechsuper.com/privacy.html');
    await submit.click();
    await p.locator('.sh-practice').waitFor();
    assert.deepEqual(actions(),['status']);
    assert.equal(await p.evaluate(()=>localChecks),1);
    for(const dialect of ['uk','us']){
      if(dialect==='us')await p.evaluate(()=>attachTake());
      await consent.waitFor();
      assert.equal(await consent.isChecked(),false);
      assert.equal(await p.locator('[name=sh-dialect][value=uk]').isChecked(),true);
      if(dialect==='us')await p.locator('[name=sh-dialect][value=us]').check();
      await consent.check();
      assert.deepEqual(sent.at(-1).body,{action:'status'});
      await submit.click();
      await score.waitFor();
      const {body,token,origin:source}=sent.at(-1),{pcm,...metadata}=body;
      assert.deepEqual(metadata,{action:'assess',consent:true,dialect,text:'We think.'});
      assert.equal(token,'Bearer mock-token');
      assert.equal(source,origin);
      const raw=Buffer.from(pcm,'base64');
      assert.equal(raw.length,32000);
      assert(Math.abs(raw.readInt16LE(40)-8000)<=1);
      assert(Math.abs(raw.readInt16LE(120)+8000)<=1);
      assert.match(await score.innerText(),new RegExp(dialect.toUpperCase()+' 71/100'));
      assert.match(await p.locator('.sh-sound').innerText(),/think.*θ.*18\/100/);
      assert.doesNotMatch(await p.locator('.sh-sound').innerText(),/вместо|распознать/);
      assert.match(await p.locator('.sh-feedback-privacy').innerText(),/SpeechSuper/);
      const n=sent.length;
      await p.waitForFunction(()=>plays.at(-1)===ShadowAnswers['ru:TH'].text&&!document.querySelector('.sh-mentor.speaking'));
      const plays=await p.evaluate(()=>window.plays.length);
      await p.locator('.sh-feedback-play').click();
      await p.waitForFunction(before=>window.plays.length>before,plays);
      await p.locator('select').selectOption('en');
      assert.match(await score.innerText(),/Fluency 78/);
      await submit.click();
      await p.waitForFunction(()=>plays.at(-1)===ShadowAnswers['en:TH'].text);
      assert.equal(sent.length,n);
      assert.equal(await p.evaluate(()=>localChecks),1);
    }
    enabled=false;
    await p.evaluate(async()=>{
      const check=SM.pronunciationCheck;
      await new Promise(resolve=>{
        SM.pronunciationCheck=async(...args)=>{const data=await check(...args);setTimeout(resolve,0);return data};
        attachTake();
      });
    });
    assert.equal(await p.locator('.sh-speechsuper').count(),0);
    await submit.click();
    await p.locator('.sh-practice').waitFor();
    assert.equal(await p.evaluate(()=>localChecks),2);
    assert.deepEqual(actions(),['status','assess','status','assess','status']);
    assert.deepEqual(unexpected,[]);
    assert.deepEqual(errors,[]);
    console.log('SpeechSuper browser checks passed. Consent, UK/US, PCM, score, replay, language, disabled and local mode.');
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
