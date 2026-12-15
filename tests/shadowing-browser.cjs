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
    await go('shadowing.html');
    if(process.env.CHECK_CLIPS){
      const check=await p.evaluate(async()=>{
        const rows=[];
        for(const i of ShadowVideos.filter(v=>v.licence)){
          const r=await fetch(i.captions);if(!r.ok)throw new Error('No subtitles: '+i.id);
          const cues=ShadowLibrary.subtitles(await r.text());
          const m=document.createElement(i.kind==='voice'?'audio':'video');
          m.muted=true;m.playsInline=true;m.src=i.url;
          document.body.append(m);
          const event=type=>new Promise((ok,fail)=>{
            m.addEventListener(type,ok,{once:true});
            m.onerror=()=>fail(Error('Media error: '+i.id));
          });
          const meta=event('loadedmetadata');m.load();await meta;
          const duration=m.duration;
          if(Math.abs(duration-i.seconds)>.12||!cues.length)throw Error('Clock mismatch: '+i.id);
          const last=cues.at(-1);
          const jump=event('seeked');m.currentTime=last.a;await jump;
          await m.play();
          const started=performance.now();
          while(m.currentTime<last.a+.11&&performance.now()-started<4000)await new Promise(resolve=>setTimeout(resolve,50));
          if(m.currentTime<last.a+.1||i.kind==='lesson'&&!(m.videoWidth>0))throw Error('No playback: '+i.id+' @ '+m.currentTime+'/'+duration);
          m.pause();m.removeAttribute('src');m.load();m.remove();
          if(i.id==='michael-caine'||i.id==='introductions'){
            const ref=await VL.analyse(i.url,cues[0]);
            if(ref.voiced<.15||Math.abs(ref.rawDur-cues[0].b)>.06)throw Error('Bad reference: '+i.id);
          }
          rows.push({id:i.id,cues:cues.length});
        }
        return rows;
      });
      assert(check.length>=27);console.log('Verified',check.length,'real media clips,',check.reduce((n,c)=>n+c.cues,0),'cues and two reference curves');
    }
    assert.equal(await $('#shFrame').count(),0,'daily practice starts without a YouTube frame');
    assert.equal(await $('#shMedia').count(),1);
    for(const level of ['A1','A2','B1','B2','C1','C2']){
      await $('#shLevel').selectOption(level);
      assert.equal(await $('#shFrame').count(),0,level);
      assert.equal(await $('#shMedia').count(),1);
    }
    await go('shadowing.html?item=ideas-room');
    await $('#shCaption').waitFor();
    assert.equal(await $('#shText button').count(),29);
    await p.evaluate(()=>{shMedia.currentTime=8.3});
    await p.waitForFunction(()=>shCaption.hidden);
    await click('#shStepCue');
    assert.equal(await $('#shA').inputValue(),'10');
    assert.match(await $('#shCaption').innerText(),/desk two years ago/);
    await go('shadowing.html?item=yt-I_tRSrPru94');
    assert.match(await $('#shBackup').innerText(),/Anna/);
    await click('#shPoster');await p.waitForFunction(()=>window.yt?.font===1&&shClock.textContent);
    await p.evaluate(()=>yt.events.onError({data:150}));
    assert(await $('#shUnavailable').isVisible());
    await click('#shBackup');
    await p.waitForFunction(()=>shMedia.currentTime>.25&&!shMedia.paused);
    await $('#shCaption').waitFor();assert.match(await $('#shCaption').innerText(),/Anna/);
    await click('#shPlay');
    await go('shadowing.html?item=chloe-moretz');
    await $('#shCaption').waitFor();await click('#shPlay');
    await p.waitForFunction(()=>shMedia.currentTime>.35&&shMedia.videoWidth>0);
    await click('#shPlay');await shot('interview');
    await p.setViewportSize({width:360,height:800});
    await go('shadowing.html?item=chloe-moretz');await $('#shCaption').waitFor();
    await shot('interview-mobile');
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),360);
    await go('shadowing.html?item=introductions');await $('#shCaption').waitFor();
    await shot('intro-mobile');
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),360);
    await click('[data-collection="accents"]');
    await click('[data-filter="Cockney"]');
    assert.equal(await $('#shAccent').inputValue(),'Cockney');
    assert.equal(await $('.material').count(),2);
    await click('[data-item="michael-caine"]');
    await $('#shCaption').waitFor();
    await shot('cockney-mobile');
    assert.match(await $('#shCaption').innerText(),/Cockney corporal/);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),360);
    await p.setViewportSize({width:1400,height:960});
    await click('#shPin');
    assert.equal(await $('#shPin').getAttribute('aria-pressed'),'true');
    await click('[data-collection="saved"]');assert.equal(await $('.material').count(),1);
    await click('[data-collection="accents"]');
    await click('#shListeningTip summary');await shot('cockney');
    await $('#shRate').selectOption('1.5');
    await click('[data-line="1"]');
    await p.waitForFunction(()=>shMedia.currentTime>2.4&&!shMedia.paused);
    assert.match(await $('#shCaption').innerText(),/when I got there/);
    await click('#shTriple');
    await p.waitForFunction(()=>shRep.innerText.includes('3 из 3'),null,{timeout:11000});
    await p.waitForFunction(()=>shMedia.paused&&shPlay.innerText.includes('Слушать'));
    assert.match(await $('#shCaption').innerText(),/when I got there/);
    await $('#shCount').selectOption('1');await click('#shStepCue');
    await p.waitForFunction(()=>shMedia.currentTime>3.5&&!shMedia.paused);
    assert.match(await $('#shCaption').innerText(),/James Booth/);
    await click('#shPlay');await click('#shSeries');
    await p.waitForFunction(()=>!shTurn.hidden);
    await p.waitForFunction(()=>shMedia.currentTime>2.4&&!shMedia.paused,null,{timeout:8000});
    assert.equal(await $('#shMode').inputValue(),'1');
    assert.equal(await $('#shSeries').getAttribute('aria-pressed'),'true');
    await click('#shSeries');assert(await p.evaluate(()=>shMedia.paused));
    await $('#shMode').selectOption('3');assert(await $('#shCaption').isHidden());
    assert(await $('#shListeningTip').isHidden());assert(await $('#shText').isHidden());
    await $('#shMode').selectOption('2');assert(await $('#shCaption').isVisible());
    await click('[data-collection="direct"]');
    assert.equal(await $('.material[data-item^="yt-"]').count(),0);
    await go('shadowing.html?collection=podcast');
    await p.waitForFunction(()=>!!document.querySelector('audio#shMedia'));
    assert.equal(await $('#shKind').inputValue(),'podcast');
    assert.match(await $('#shTitle').innerText(),/VOA/);
    await click('[data-filter="voice"]');assert.match(await $('#shTitle').innerText(),/BBC Radio 4/);
    await go('shadowing.html?item=michael-caine');
    assert.equal(await $('#shPin').getAttribute('aria-pressed'),'true');
    await $('#shSearch').fill('кокни');assert.equal(await $('.material').count(),2);
    await $('#shSearch').fill('Джоди Уиттакер');assert.equal(await $('.material').count(),1);
    await $('#shSearch').fill('');await $('#shAccent').selectOption('GB');
    assert.equal(await $('[data-item="michael-caine"]').count(),1);
    await click('[data-collection="lesson"]');
    assert((await $('.material').count())>=9);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),1400);
    console.log('Native clips, synced phrases, loops, pause sequence, stars, filters, podcast and fallback passed');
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
    assert(Number(await $('#matchCount').innerText())>=6);
    if(!await $('.material[data-item="urban-heat"]').count())await click('#shMore');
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
