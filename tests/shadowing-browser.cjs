// Run against the local static site. Test users and speech stay in an isolated browser context.
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const base=process.env.BASE_URL||'http://127.0.0.1:8771/';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,
    args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
  const ctx=await browser.newContext({viewport:{width:1400,height:1000},serviceWorkers:'block'});
  const p=await ctx.newPage(),errors=[],state={hw:[],responses:{},words:[],save:true};
  p.setDefaultTimeout(5500);
  const $=s=>p.locator(s);
  const click=s=>$(s).click();
  p.on('pageerror',e=>{console.error(e);errors.push(e.message)});
  p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('ERR_FAILED'))console.error(m.text())});
  await p.exposeFunction('mockSM',async(name,args)=>{
    const teacher=/teacher-|student=/.test(p.url());
    switch(name){
      case 'getUser':case 'presentationSession':return {id:teacher?'t':'s',name:'Тест'};
      case 'myProfile':return {role:teacher?'teacher':'student'};
      case 'myStudents':return [{student_id:'s',name:'Тест',data:{__coursework:{shadowing:state.responses}}}];
      case 'myWords':return state.words;
      case 'addWord':state.words.push(args[0]);return {ok:true};
      case 'shSounds':return [{id:'sound',ipa:'θ',title:'Звук th',examples:'think, three'}];
      case 'shPhrases':return [{id:'a',text:'I think it might rain.',translation:'Кажется, будет дождь.'},{id:'b',text:'Thank you!'}];
      case 'loadCourseWork':return {ok:true,answers:state.responses};
      case 'saveCourseWork':if(!state.save)return {ok:false};Object.assign(state.responses,args[1]);return {ok:true,answers:state.responses};
      case 'addHW':state.hw=[{id:'task',student_id:args[0],course:args[1],unit:args[2],note:args[3],status:'new',reviewed_at:null}];return {ok:true,id:'task'};
      case 'homeworkCards':case 'listHW':case 'myHW':return state.hw;
      case 'hwSubmit':state.hw[0].status='submitted';return {ok:true};
      case 'hwRework':state.hw[0].status='rework';state.hw[0].feedback=args[1];state.hw[0].reviewed_at=new Date().toISOString();return {ok:true};
      case 'loadProgress':case 'teacherUnread':return {};
      default:return [];
    }
  });
  await ctx.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.pathname.endsWith('/sm-auth.js'))return r.fulfill({contentType:'application/javascript',body:`
      window.SM_ready=Promise.resolve();window.SM=new Proxy({watchPresentationAuth:()=>()=>{}},
        {get:(obj,key)=>obj[key]||((...args)=>mockSM(key,args))});
      window.said=[];let t;
      window.speechSynthesis.speak=u=>{said.push(u.text);u.onstart?.();t=setTimeout(()=>u.onend?.(),180)};
      window.speechSynthesis.cancel=()=>clearTimeout(t);
    `});
    if(u.pathname==='/iframe_api')return r.fulfill({contentType:'application/javascript',body:`
      window.YT={Player:class{
        constructor(frame,{events}){window.yt=this;this.events=events;this.s=-1;this.t=0;this.plays=0;
          setTimeout(()=>{events.onReady();events.onApiChange()},20)}
        getAvailablePlaybackRates(){return [.5,.75,1,1.25,1.5]}
        getOptions(){return ['fontSize']}
        setOption(m,k,v){this.font=v}
        getCurrentTime(){return this.t}
        getDuration(){return 158}
        getPlayerState(){return this.s}
        seekTo(t){this.t=t}
        setPlaybackRate(r){this.rate=r}
        pauseVideo(){clearInterval(this.interval);this.s=2;setTimeout(()=>this.events.onStateChange({data:2}),5)}
        playVideo(){this.s=1;this.plays++;setTimeout(()=>this.events.onStateChange({data:1}),10);
          clearInterval(this.interval);this.interval=setInterval(()=>this.t+=.4,20)}
        destroy(){clearInterval(this.interval);this.dead=true}
      }};
      window.onYouTubeIframeAPIReady();
    `});
    if(u.pathname.endsWith('/sm-pwa.js'))return r.fulfill({contentType:'application/javascript',body:''});
    if(u.origin===new URL(base).origin)return r.continue();
    return r.abort();
  });
  const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'})};
  const go=async path=>{await p.goto(base+path);if(path.startsWith('shadowing'))await $('#shNav').waitFor()};
  try{
    await go('shadowing.html?item=yt-I_tRSrPru94');
    assert.equal(await $('#shFrame').getAttribute('src'),null);
    await click('#shPoster');
    await p.waitForFunction(()=>window.yt?.font===1);
    const src=new URL(await $('#shFrame').getAttribute('src'));
    assert.equal(src.hostname,'www.youtube.com');
    assert.equal(src.searchParams.get('origin'),new URL(base).origin);
    assert.equal(src.searchParams.get('cc_load_policy'),'1');
    assert.equal(src.searchParams.get('cc_lang_pref'),'en');
    await $('#shSize').selectOption('2');
    assert.equal(await p.evaluate(()=>yt.font),2);
    await $('#shRate').selectOption('0.75');
    await p.waitForFunction(()=>yt.t>5);
    assert.equal(await p.evaluate(()=>yt.rate),.75);
    await click('#shLast');
    await p.waitForFunction(()=>yt.plays===4&&yt.s===2);
    assert(Math.abs(await p.evaluate(()=>+shB.value-(+shA.value))-5)<.01);
    await click('#shStep');
    await p.waitForFunction(()=>yt.plays>=5);
    await $('#shMode').selectOption('3');assert.match(await $('#shHelp').innerText(),/CC/);
    await $('#shMode').selectOption('2');assert.match(await $('#shHelp').innerText(),/субтитр/);
    await click('[data-collection="stars"]');
    await $('#shSpeaker').selectOption('Tom Holland');
    assert.equal(await $('.material').count(),2);
    await click('.material >> nth=0');
    assert.match(await $('#shTitle').innerText(),/Tom Holland/);
    await $('#shSpeaker').selectOption('');
    await $('#shSearch').fill('Эмма Стоун');
    assert.equal(await $('.material').count(),1);
    await click('#shPlay');
    await p.waitForFunction(()=>window.yt&&!yt.dead&&yt.font===1);
    await p.evaluate(()=>yt.events.onError({data:150}));
    assert.doesNotMatch(await $('#shUnavailable').innerText(),/Открыть YouTube/);
    await click('#shBackup');
    assert(await $('#shMedia').isVisible());
    await go('shadowing.html?item=mia-bag');
    await $('#shCaption').waitFor();
    await shot('video');
    assert.match(await $('#shCaption').innerText(),/Mia/);
    await click('[data-line="1"]');
    await p.waitForFunction(()=>shMedia.currentTime>3.09&&!shMedia.paused,null,{timeout:15000});
    assert.match(await $('#shCaption').innerText(),/phone/);
    await click('#shHide');assert(await $('#shCaption').isHidden());
    await $('#shMode').selectOption('2');assert(await $('#shCaption').isVisible());
    await p.setViewportSize({width:360,height:800});
    await shot('video-mobile');
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),360);
    await p.setViewportSize({width:1400,height:1000});
    await go('shadowing.html?item=bakery');
    await shot('day');
    assert.match(await $('#shTitle').innerText(),/bakery/);
    await $('#shMinutes').selectOption('30');
    assert.deepEqual(await $('#shStages strong').allTextContents(),['5:00','5:00','10:00','5:00','5:00']);
    await $('#shCount').selectOption('3');
    await click('#shPlay');
    await p.waitForFunction(()=>said.length>=4);
    assert.deepEqual(await p.evaluate(()=>said.slice(0,4)),['Good morning!','Good morning!','Good morning!','Can I help you?']);
    await click('#shPlay');
    const calls=await p.evaluate(()=>said.length);
    await p.waitForTimeout(400);
    assert.equal(await p.evaluate(()=>said.length),calls);
    await click('#shNext');
    await click('#shHide');assert(await $('#shText').isHidden());
    await $('#shMode').selectOption('2');assert(await $('#shText').isVisible());
    await $('#shMode').selectOption('3');assert(await $('#shText').isHidden());
    await $('#shMode').selectOption('5');assert(await $('#shQuestion').isVisible());
    await $('#shMode').selectOption('4');
    await click('#shMic');await p.waitForFunction(()=>document.querySelector('#shMic').textContent.includes('Стоп'));
    await p.waitForTimeout(1100);await click('#shMic');await $('#shMine').waitFor();
    assert(await $('#shAnalysis button').isVisible());
    await click('#shCompare');await p.waitForFunction(()=>!document.querySelector('#shMine').paused);
    await click('#shMic');await p.waitForFunction(()=>document.querySelector('#shMic').textContent.includes('Стоп'));
    await p.waitForTimeout(750);await click('#shMic');await $('#shTakes').waitFor();
    assert.equal(await $('#shTakes option').count(),2);await $('#shTakes').selectOption('1');
    await click('#shFinish');
    await click('#shVocab summary');await click('[data-pair="0"]');await click('#shWord button.primary');
    await p.waitForFunction(()=>document.querySelector('#shWordNote').textContent.includes('Сохранено'));
    assert.equal(state.words[0].source,'shadowing');
    await click('[data-view="history"]');assert.match(await $('#shHistory').innerText(),/bakery/);
    await click('[data-view="sounds"]');
    await shot('sounds');await click('#bSlow');await click('.phrase-nav button:last-child');
    assert.match(await $('.ph .en').innerText(),/Thank you/);
    await click('[data-view="own"]');
    await $('#ownText').fill('This is a test. And another one.');
    await click('#ownGo');
    await $('#oldRepeats').selectOption('3');await click('#bListen');await p.waitForTimeout(1450);
    assert.match(await $('#hint').innerText(),/2 из 3|повтори/);
    await click('[data-view="practice"]');
    await $('#shLevel').selectOption('C1');await $('#shGoal').selectOption('IELTS');
    assert.equal(await $('.material').count(),6);
    assert.equal(await $('.material[data-item="urban-heat"]').count(),1);
    await click('#more summary');await click('#resetFilters');
    await $('#shKind').selectOption('video');await $('#shMedia').waitFor();
    await $('#subFile').setInputFiles({name:'captions.vtt',mimeType:'text/vtt',buffer:Buffer.from('WEBVTT\n\n00:00:00.000 --> 00:00:01.100\nHello\n')});
    await $('[data-line]').first().waitFor();
    assert.equal(await $('[data-line]').count(),1);
    await $('#shKind').selectOption('audio');assert.equal(await $('audio#shMedia').count(),1);
    // Use an in-memory tone to exercise real native playback without accessing a provider.
    await p.evaluate(()=>{
      const data=new Uint8Array(16000);
      for(let i=0;i<data.length;i++)data[i]=128+30*Math.sin(2*Math.PI*440*i/8000);
      const bytes=new ArrayBuffer(44),view=new DataView(bytes);
      for(const [i,c] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])for(let n=0;n<c.length;n++)view.setUint8(i+n,c.charCodeAt(n));
      for(const [i,v] of [[4,16036],[16,16],[24,8000],[28,8000],[40,16000]])view.setUint32(i,v,true);
      for(const [i,v] of [[20,1],[22,1],[32,1],[34,8]])view.setUint16(i,v,true);
      const m=document.querySelector('#shMedia');
      m.src=URL.createObjectURL(new Blob([bytes,data],{type:'audio/wav'}));
      window.played=0;m.addEventListener('playing',()=>window.played++);m.load();
    });
    await p.waitForFunction(()=>document.querySelector('#shMedia').duration===2);
    await $('#shCount').selectOption('3');
    await p.evaluate(()=>{document.querySelector('#shMedia').currentTime=.1});
    await click('#markA');await p.evaluate(()=>{document.querySelector('#shMedia').currentTime=.5});
    await click('#markB');await click('#shPlay');
    await p.waitForFunction(()=>played>=3&&document.querySelector('#shMedia').paused);
    assert.equal(await p.evaluate(()=>played),3);
    await p.setViewportSize({width:360,height:800});
    await go('shadowing.html?item=urban-heat');
    await shot('mobile');
    for(const name of ['practice','sounds','own','history']){
      await click('[data-view="'+name+'"]');
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),360,name);
      if(name==='sounds')await shot('mobile-sounds');
    }
    await p.setViewportSize({width:1400,height:960});
    await go('shadowing.html?student=s&item=yt-I_tRSrPru94');
    await $('#shMode').selectOption('1');
    assert.equal(await $('#shB').inputValue(),'5');
    await $('#shGive button').click();
    await $('#giveNote a').waitFor();
    assert.deepEqual(JSON.parse(state.hw[0].note).clip,[0,5]);
    await go('shadowing.html?hw=task');
    assert.equal(await $('#shB').inputValue(),'5');
    await go('shadowing.html?student=s&item=bakery');
    await $('#shNote').fill('Review this.');
    await click('#shGive button');
    await $('#giveNote a').waitFor();
    assert.equal(JSON.parse(state.hw[0].note).shadow,'bakery');
    await go('homework.html?hw=task');
    await click('#mark');await $('#reflection').fill('My <test> comment');
    await click('#shSend button');assert.equal(state.hw[0].status,'new');
    await click('#shStart');await p.waitForTimeout(3600);
    state.save=false;
    await click('#shSend button');
    await p.waitForFunction(()=>document.querySelector('#shSend small').textContent.includes('не подтверждена'));
    assert.equal(state.hw[0].status,'new');
    state.save=true;await click('#shSend button');
    await p.waitForFunction(()=>document.querySelector('#shHomework').textContent.includes('На проверке'));
    assert.equal(state.hw[0].status,'submitted');
    await go('teacher-homework.html');
    await $('#fbText').fill('Again');assert.match(await $('#pane').innerText(),/My <test> comment/);
    await click('#btnBack');
    await p.waitForFunction(()=>document.querySelector('#pane').textContent.includes('Проверять пока нечего'));
    await go('shadowing.html?hw=task');
    assert.match(await $('#shHomework').innerText(),/Again/);
    assert.deepEqual(errors,[]);console.log('Shadowing browser journeys passed');
  }catch(e){await shot('failure');console.error(p.url(),(await $('body').innerText()).slice(-1100));throw e}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
