// Run against the local static site. Test users and speech stay in an isolated browser context.
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const base=process.env.BASE_URL||'http://127.0.0.1:8771/';
// PCM fixtures exercise the browser's real media pipeline without a voice service.
function tone(seconds){
  const rate=8000,n=rate*seconds,wav=Buffer.alloc(44+n);
  wav.write('RIFF');wav.write('WAVEfmt ',8);wav.write('data',36);
  for(const [i,v] of [[4,36+n],[16,16],[24,rate],[28,rate],[40,n]])wav.writeUInt32LE(v,i);
  for(const [i,v] of [[20,1],[22,1],[32,1],[34,8]])wav.writeUInt16LE(v,i);
  for(let i=0;i<n;i++)wav[44+i]=128+30*Math.sin(2*Math.PI*440*i/rate);
  return wav;
}
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,
    args:['--disable-audio-output','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
  const ctx=await browser.newContext({viewport:{width:1400,height:1000},serviceWorkers:'block'});
  const p=await ctx.newPage(),errors=[],state={hw:[],responses:{},words:[],save:true};
  p.setDefaultTimeout(Number(process.env.SHADOWING_TEST_TIMEOUT_MS)||5500);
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
  const writes=[],played=[],sampleAudio=tone(5);
  const answer=(file,text)=>({text,audio:'/shadowing/voice/answers/'+file+'.wav'});
  const answers={
    'ru:quiet':answer('q1','Поднеси микрофон ближе.'),
    'en:quiet':answer('q2','Move closer to the microphone.'),
    'ru:W:wine:V':answer('w1','Округли губы. Wine.'),
    'ru:W':answer('w2','Округли губы и плавно раскрой их.')
  };
  const files=new Set(Object.values(answers).map(item=>item.audio));
  await ctx.route('**/*',r=>{
    const req=r.request(),u=new URL(req.url());
    if(!['GET','HEAD'].includes(req.method())){
      writes.push([req.method(),u.pathname]);
      return r.abort();
    }
    if(u.origin===new URL(base).origin&&u.pathname==='/shadowing/voice/answers.js')
      return r.fulfill({contentType:'application/javascript',body:'window.ShadowAnswers='+JSON.stringify(answers)+';'});
    if(u.origin===new URL(base).origin&&files.has(u.pathname)){
      played.push(u.pathname+u.search);
      return r.fulfill({contentType:'audio/wav',body:sampleAudio});
    }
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
    await go('shadowing.html?collection=dialogue');
    assert.equal(await $('.material').count(),6);
    await click('[data-item="introductions"]');
    await $('#shCaption').waitFor();
    assert.equal(await $('#shTranscriptTitle').innerText(),'Диалог');
    assert.deepEqual((await $('#shText .sh-who').allInnerTexts()).slice(0,5),['Pete','Anna','Pete','Anna','Anna & Pete']);
    assert(await p.evaluate(()=>shMedia.nextElementSibling===shTranscript&&shTranscript.nextElementSibling===shTurn));
    await click('#shLarge');assert.equal(await $('#shLarge').getAttribute('aria-pressed'),'true');
    await click('[data-line="1"]');
    await p.waitForFunction(()=>!shMedia.paused&&shMedia.currentTime>1.7);
    assert.equal(await $('#shText [aria-current] b').innerText(),'Anna');
    await click('#shPlay');
    await click('#shTokens [data-word="1"]');
    assert.equal(await $('#shTokens [aria-pressed=true]').innerText(),'Hi');
    assert.equal(await p.evaluate(()=>said.length),0);
    await click('#shHide');assert(await $('#shText').isHidden());
    await click('#shHide');assert(await $('#shText').isVisible());
    await go('shadowing.html?collection=direct');
    await $('#shLevel').selectOption('A1');
    for(const query of ['Дуа Липу','  Dua   Lipa  ','Дуа Lipa','Дуа Липа','дуалипа','Dua Липа']){
      await $('#shSearch').fill(query);
      assert.equal(await $('.material').count(),1,query);
      assert(await $('.sh-global-note').isVisible());
      assert.equal(await $('.material').getAttribute('data-item'),'yt-asrGCMGSmY0');
    }
    assert.equal(await $('#shFrame').count(),0);
    await $('#shSearch').press('Enter');
    assert.equal(await $('#shTitle h2').innerText(),'Dua Lipa');
    assert.equal(await $('#shLevel').inputValue(),'A1');
    assert.equal(await $('#shKind').inputValue(),'direct');
    assert.match(await $('#shReadSource').getAttribute('href'),/vogue.com/);
    await $('#shSpeaker').selectOption('Dua Lipa');
    assert.equal(await $('.material').count(),1);
    await $('#shSearch').fill('Margot & Saoirse');
    await click('.material');
    assert.match(await $('#shReadSource').getAttribute('href'),/wired.com/);
    await click('#shScriptTools summary');
    await $('#shPaste').fill('0:03 Maya: Is it your first time here?\n0:05 Ellie: Yes, it is.');
    await click('#shApplyText');
    assert.equal(await $('#shText button').count(),2);
    assert.equal(await $('#shScriptBox').isVisible(),false);
    await click('[data-line="1"]');
    await p.waitForFunction(()=>window.yt?.plays>0);
    assert.equal(await $('#shA').inputValue(),'5');
    assert.equal(await $('#shCaption').innerText(),'Yes, it is.');
    assert.equal(await $('#shText [aria-current] b').innerText(),'Ellie');
    assert.equal(await p.evaluate(()=>said.length),0);
    await go('shadowing.html?item=yt-asrGCMGSmY0');
    await click('#shScriptTools summary');
    await $('#shPaste').fill('[Host] Is it your first time here?\nGuest: Absolutely!');
    await click('#shApplyText');await click('#shMark');
    await click('#shPoster');await p.waitForFunction(()=>window.yt?.t>=1);
    await click('#shMark');await p.waitForTimeout(170);await click('#shMark');
    await $('#shText').waitFor();
    assert.deepEqual(await $('#shText .sh-who').allInnerTexts(),['Host','Guest']);
    assert.equal(await $('#shText em').first().innerText(),'Is it your first time here?');
    console.log('Dialogue, original playback, speaker roles, personal timing and bilingual search passed.');
    await go('shadowing.html?item=yt-asrGCMGSmY0');
    await click('#shPoster');await p.waitForFunction(()=>window.yt?.plays===1);
    // Fake browser device labels exercise the Continuity selection path without a real microphone.
    await p.evaluate(()=>{
      const devices=navigator.mediaDevices;
      const capture=devices.getUserMedia.bind(devices);
      devices.enumerateDevices=async()=>[
        {kind:'audioinput',deviceId:'default',label:'Default - iPhone Microphone'},
        {kind:'audioinput',deviceId:'phone',label:'iPhone Microphone'},
        {kind:'audioinput',deviceId:'mac',label:'MacBook Air Microphone'}
      ];
      devices.getUserMedia=opts=>{
        window.inputTest=opts.audio.deviceId?.exact;
        if(window.inputTest==='phone')return Promise.reject(new DOMException('Unavailable','NotReadableError'));
        delete opts.audio.deviceId;
        return capture(opts);
      };
      devices.dispatchEvent(new Event('devicechange'));
    });
    await p.waitForFunction(()=>shInput.value==='mac');
    assert(await $('#shMicWarning').isHidden());
    await click('#shSoundTest');
    assert.match(await $('#shSoundHint').innerText(),/два сигнала/);
    await $('#shInput').selectOption('phone');
    await $('#shMacInput').waitFor();
    assert.match(await $('#shInputHint').innerText(),/iPhone/);
    await click('#shMic');
    await p.waitForFunction(()=>!shInput.disabled&&shInputHint.textContent.includes('Не удалось'));
    await click('#shMacInput');
    assert.equal(await $('#shInput').inputValue(),'mac');
    assert(await $('#shMicWarning').isHidden());
    await click('#shMic');await p.waitForFunction(()=>shMic.textContent.includes('Стоп'));
    assert.equal(await p.evaluate(()=>inputTest),'mac');
    assert(await $('#shInputMeter').isVisible());
    await p.waitForTimeout(1650);await click('#shMic');await $('#shListenMine').waitFor();
    assert(await $('#shInputMeter').isHidden());
    await click('#shListenMine');
    await p.waitForFunction(()=>!shMine.paused&&shMine.currentTime>.1);
    const before=await p.evaluate(()=>shMine.currentTime);
    await p.evaluate(()=>{yt.events.onError({data:150});yt.events.onAutoplayBlocked();yt.events.onStateChange({data:1})});
    await p.waitForFunction(t=>!shMine.paused&&shMine.currentTime>t+.12,before);
    await click('#shListenMine');
    assert(await p.evaluate(()=>shMine.paused));
    await p.evaluate(()=>{shMine.muted=true});
    await p.waitForFunction(()=>shAudioNote.textContent.includes('выключен'));
    await click('#shEnableAudio');
    await p.waitForFunction(()=>!shMine.muted&&!shMine.paused&&!shAudioNote.textContent.includes('выключен'));
    await click('#shListenMine');
    await p.evaluate(()=>{shMine.currentTime=shMine.duration-.04});
    await click('#shCompare');
    await p.waitForFunction(()=>!shMine.paused);
    assert(await p.evaluate(()=>shMine.currentTime<.75),'comparison must restart the recording');
    await click('#shListenMine');
    console.log('Independent take, input meter, mute warning, late YouTube events and restart passed.');
    await click('[data-view="sounds"]');
    await $('#oldMicSlot #shInput').waitFor();
    assert.equal(await $('#shInput').inputValue(),'mac');
    await p.evaluate(()=>{
      window.inputTest=null;
      SMS.supported=()=>true;
      SMS.session=(text,{audioTrack})=>{window.legacyInput=audioTrack?.kind;return null};
    });
    await click('#bMic');await $('#shInputMeter').waitFor();
    assert.equal(await p.evaluate(()=>inputTest),'mac');
    assert.equal(await p.evaluate(()=>legacyInput),'audio');
    await p.waitForTimeout(800);await click('#bMic');
    await p.waitForFunction(()=>!bMine.disabled&&shInputMeter.hidden);
    await click('#bMine');
    await p.waitForFunction(()=>!playback.paused&&playback.currentTime>0);
    await click('[data-view="own"]');
    await $('#ownText').fill('How are you?');
    await click('#pane .ownf .go');
    await $('#oldMicSlot #shInput').waitFor();
    await click('[data-view="practice"]');
    await $('#shRecord #shInput').waitFor();
    assert.equal(await $('#shInput').inputValue(),'mac');
    // Vocabulary must seek inside the lesson. Browser synthesis is reserved for text drills.
    await go('shadowing.html?item=chloe-moretz');
    await $('#shCaption').waitFor();
    await click('#shVocab summary');
    await click('#shPairs [data-pair="1"]');
    await p.waitForFunction(()=>shMedia.currentTime>10.6&&!shMedia.paused);
    assert.equal(await $('#shA').inputValue(),'10.57');
    assert.equal(await $('#shB').inputValue(),'12.87');
    assert.match(await $('#shCaption').innerText(),/emotional outlet/);
    assert.match(await $('#shMeaning').innerText(),/эмоциям/);
    assert.match(await $('#shSoundTip').innerText(),/emotional/);
    assert.equal(await $('#shCueOriginal strong').innerText(),'outlet');
    await click('#shCueSlow');
    await p.waitForFunction(()=>!shMedia.paused&&shMedia.playbackRate===.75);
    await shot('phrase-review');
    await click('#shLinksInLine summary');
    await p.waitForFunction(()=>document.querySelector('#shLinksInLine .fl-line').textContent.includes('emotional'));
    await click('#shLinksInLine summary');
    await click('#shCueOriginal');
    await p.waitForFunction(()=>!shMedia.paused&&shMedia.playbackRate===1);
    await click('#shBackCue');
    assert.match(await $('#shCaption').innerText(),/wonderful/);
    await click('#shCueSave');
    assert.match(await $('#shRu').inputValue(),/замечательный/);
    await $('#shEn').fill('not in the recording');
    assert(await $('#shSayWord').isDisabled());
    await $('#shEn').fill('GROW UP');
    await click('#shSayWord');
    await p.waitForFunction(()=>!shMedia.paused&&shMedia.currentTime>=2.02&&shMedia.currentTime<3.92);
    assert.equal(await p.evaluate(()=>said.length),0);
    await click('#shHide');assert(await $('#shLinePanel').isHidden());
    await click('#shHide');assert(await $('#shLinePanel').isVisible());
    await click('#shCueRecord');await p.waitForFunction(()=>shMic.innerText.includes('Стоп'));
    await p.waitForTimeout(750);await click('#shMic');await $('#shMine').waitFor();
    assert.match(await $('#shAnalysis input[lang]').inputValue(),/grow up/);
    await click('#shCompare');
    await p.waitForFunction(()=>!shMedia.paused&&shMedia.currentTime>=2.02&&shMedia.currentTime<3.92);
    await p.waitForFunction(()=>!shMine.paused);
    assert.equal(await p.evaluate(()=>said.length),0);
    await p.setViewportSize({width:360,height:800});
    await go('shadowing.html?item=michael-caine');
    await $('#shCaption').waitFor();
    await click('#shLinePanel > summary');await click('#shCueOriginal');
    await p.waitForFunction(()=>shMedia.currentTime>.1&&!shMedia.paused);
    await shot('phrase-mobile');
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),360);
    await p.setViewportSize({width:1400,height:1000});
    await go('shadowing.html?item=yt-I_tRSrPru94');
    assert(await $('#shSayWord').isHidden());
    await click('#shVideoGuide summary');assert.match(await $('#shVideoGuide ol').innerText(),/приветствие/);
    await click('[data-rewind="3"]');
    await p.waitForFunction(()=>window.yt?.plays>0);
    assert.equal(await $('#shB').inputValue(),'3');
    await p.waitForFunction(()=>yt.s===2);
    await click('#shOwnCues summary');
    await $('#shAddCue input').fill('Practice greeting');
    await click('#shAddCue button');
    assert.equal(await $('#shCaption').innerText(),'Practice greeting');
    await go('shadowing.html?item=yt-I_tRSrPru94');
    assert.equal(await $('#shCaption').innerText(),'Practice greeting');
    await click('[data-line="0"]');
    await p.waitForFunction(()=>window.yt?.plays>0);
    assert.equal(await p.evaluate(()=>said.length),0);
    await click('#shOwnCues summary');await click('#shPersonal button:last-child');
    assert.equal(await $('#shText button').count(),0);
    await go('shadowing.html?item=chloe-moretz&phrase=6');
    await $('#shMeaning').waitFor();
    assert.match(await $('#shMeaning').innerText(),/эмоциям/);
    assert.equal(await $('#shA').inputValue(),'10.57');
    assert.equal(await $('#shDock #shMic').count(),1);
    await click('[data-pace="0"]');
    await p.waitForFunction(()=>!shMedia.paused&&shMedia.currentTime>12.41);
    assert.equal(await $('#shTokens [aria-pressed=true]').innerText(),'outlet');
    const wordStart=+await $('#shA').inputValue();
    await click('#shAdvance');
    assert.deepEqual(await $('#shTokens [aria-pressed=true]').allInnerTexts(),['an','emotional','outlet']);
    assert(+await $('#shA').inputValue()<wordStart);
    await click('#shAdvance');
    assert.equal(await $('#shA').inputValue(),'8.78');
    assert.equal(await $('#shB').inputValue(),'16.59');
    await click('#shTokens [data-word="6"]');
    await click('#shRepeatTarget');await p.waitForFunction(()=>shRep.innerText.includes('2'));
    await click('#shRepeatTarget');
    assert.equal(await $('#shCount').inputValue(),'1');
    assert(await p.evaluate(()=>shMedia.paused));
    // Install before the first microphone click so preloading and inference reuse the same worker.
    await p.evaluate(()=>{
      window.originalWorker=window.Worker;
      window.workers=[];window.requests=[];
      window.Worker=class{
        constructor(){workers.push(this)}
        postMessage(data){
          if(data.preload){this.onmessage({data:{id:data.id,ready:true}});return}
          requests.push(data);
          this.onmessage({data:{id:data.id,stage:'download',loaded:30000000,total:121921968}});
        }
        terminate(){this.dead=true}
      };
    });
    await click('#shMic');await p.waitForFunction(()=>shMic.innerText.includes('Стоп'));
    await p.waitForTimeout(750);await click('#shMic');await $('#shMine').waitFor();
    assert.equal(await $('#shAnalysis input[lang]').inputValue(),'emotional');
    assert.equal(await $('#shAnalysis [role=status]').innerText(),'');
    await $('#shTutorLang').selectOption('en');
    assert.equal(await $('#shAnalysis button[type=submit]').innerText(),'Check pronunciation');
    await $('#shTutorLang').selectOption('ru');
    assert.equal(await $('.sh-mentor').count(),0);
    // A submitted check must start a local tip without a separate play click.
    await p.evaluate(()=>{
      window.realAnalyse=VL.analyse;
      VL.analyse=async()=>({rawDur:.75,voiced:0});
    });
    await click('#shAnalysis button[type=submit]');
    await $('#shAnalysis .sh-mentor').waitFor();
    assert.match(await $('.sh-mentor strong').innerText(),/Ася/);
    assert.match(await $('.sh-feedback-privacy').innerText(),/запис/i);
    await $('.sh-mentor.speaking').waitFor();
    assert.equal(await $('.sh-feedback-text').innerText(),answers['ru:quiet'].text);
    assert(played.includes(answers['ru:quiet'].audio));
    await $('#shAnalysis .sh-avatar canvas').waitFor();
    await $('.sh-portrait-toggle input').uncheck();
    assert.equal(await $('.sh-avatar canvas').count(),0);
    assert(await $('.sh-feedback-play').isVisible());
    await p.evaluate(()=>{VL.analyse=window.realAnalyse;delete window.realAnalyse});
    assert(await $('.sh-mentor.speaking').isVisible(),'hiding the portrait keeps the voice playing');
    await click('.sh-feedback-play');
    assert.equal(await $('.sh-mentor.speaking').count(),0);
    assert.match(await $('.sh-response').innerText(),/Голос почти не слышен/);
    await click('.sh-feedback-play');
    await $('.sh-mentor.speaking').waitFor();
    assert.equal(await $('.sh-feedback-text').innerText(),answers['ru:quiet'].text);
    await $('#shTutorLang').selectOption('en');
    await p.waitForTimeout(150);
    assert.equal(await $('.sh-mentor.speaking').count(),0,'changing language stops the current tip without autoplay');
    assert.match(await $('.sh-response').innerText(),/barely hear/);
    assert.match(await $('.sh-mentor strong').innerText(),/Asya/);
    assert.equal(await $('.sh-avatar canvas').count(),0,'the portrait remains hidden on language change');
    assert.equal(await $('.sh-portrait-toggle input').isChecked(),false);
    await click('.sh-feedback-play');
    await $('.sh-mentor.speaking').waitFor();
    assert(played.includes(answers['en:quiet'].audio));
    assert.equal(await $('.sh-feedback-text').innerText(),answers['en:quiet'].text);
    await $('.sh-portrait-toggle input').check();
    assert.equal(await $('.sh-avatar canvas').count(),1);
    assert(await $('.sh-mentor.speaking').isVisible());
    await click('#shReplay');
    await $('#shTutorLang').selectOption('ru');
    assert.equal(await $('.sh-mentor').count(),0);
    assert.equal(await p.evaluate(()=>said.length),0);
    // Do not let the previous practice clip finish during the next standalone check.
    await p.waitForFunction(()=>shMedia.paused);
    // A second take must not restart a download or receive the first take's result.
    await p.evaluate(async()=>{
      window.realAnalyse=VL.analyse;
      VL.analyse=async()=>({rawDur:1.2,voiced:.45,dur:1.12,pitch:[]});
      window.sampleBlob=await (await fetch(shMine.src)).blob();
      window.trySample=text=>{
        ShadowCoach.attach(shAnalysis,sampleBlob.slice(0,sampleBlob.size,sampleBlob.type),text);
        shAnalysis.querySelector('form').requestSubmit();
      };
      trySample('three');
    });
    await $('#shAnalysis progress').waitFor();
    assert.match(await $('.sh-loading strong').innerText(),/30 .*122/);
    assert(await $('.sh-duration').isVisible());
    assert.equal(await $('.sh-mentor').count(),0);
    await p.evaluate(()=>trySample('wine tasting'));
    await p.waitForFunction(()=>requests.length===2);
    await p.evaluate(()=>{
      const result={sounds:[],matched:['three'],stress:[]};
      workers[0].onmessage({data:{id:requests[0].id,result}});
    });
    assert.equal(await p.evaluate(()=>workers.length),1);
    assert.equal(await $('.sh-mentor').count(),0);
    assert.equal(await $('#shAnalysis input').inputValue(),'wine tasting');
    await p.evaluate(()=>{
      const sounds=[{word:'wine',expected:'W',heard:'V',at:.12,from:.04,to:.41}];
      workers[0].onmessage({data:{id:requests[1].id,result:{sounds,matched:['tasting'],stress:[{word:'tasting',primary:1}]}}});
    });
    await $('.sh-mentor.speaking').waitFor();
    await $('.sh-avatar canvas').waitFor();
    assert.match(await $('.sh-response').innerText(),/wine/);
    assert.doesNotMatch(await $('.sh-response').innerText(),/three/);
    assert(await $('#shAnalysis .sh-loading').isHidden());
    await $('.sh-sound.sh-active').waitFor();
    assert(played.includes(answers['ru:W:wine:V'].audio));
    assert.equal(await $('.sh-feedback-text').innerText(),answers['ru:W:wine:V'].text);
    await click('.sh-feedback-play');
    await click('.sh-hear-tip');
    await $('.sh-mentor.speaking').waitFor();
    await $('.sh-sound.sh-active').waitFor();
    assert.equal(await $('.sh-feedback-text').innerText(),answers['ru:W:wine:V'].text);
    assert.equal(await $('.sh-response .sh-active').count(),1);
    await click('.sh-feedback-play');
    assert.equal(await $('.sh-response .sh-active').count(),0);
    assert.match(await $('.sh-hear-tip').innerText(),/Совет Аси/);
    // No prerecorded "west" clip. Give the correct sound hint and keep the actual word in the UI.
    await p.evaluate(()=>trySample('west'));
    await p.waitForFunction(()=>requests.length===3);
    await p.evaluate(()=>{
      const sounds=[{word:'west',expected:'W',heard:'V',at:.1,from:.03,to:.44}];
      workers[0].onmessage({data:{id:requests[2].id,result:{sounds,matched:[],stress:[]}}});
      window.Worker=originalWorker;VL.analyse=realAnalyse;
    });
    await $('.sh-mentor.speaking').waitFor();
    await $('.sh-sound.sh-active').waitFor();
    assert.match(await $('.sh-response').innerText(),/west/);
    assert.match(await $('.sh-feedback-state').innerText(),/west/);
    assert.equal(await $('.sh-feedback-text').innerText(),answers['ru:W'].text);
    assert(played.includes(answers['ru:W'].audio));
    assert(played.every(path=>files.has(path)),'voice requests contain only static asset paths');
    assert.deepEqual(writes,[],'the browser must not upload learner audio, words or assessment data');
    await click('.sh-feedback-play');
    console.log('Local tutor autoplay, stop, replay, language, portrait and word/sound selection passed.');
    await $('#shFind').fill('therapy');
    assert.equal(await $('#shText button:visible').count(),1);
    await click('#shText button:visible');
    await p.waitForFunction(()=>!shMedia.paused&&shMedia.currentTime>=12.87);
    assert.match(await $('#shCaption').innerText(),/therapy/);
    await click('#shFindReset');assert.equal(await $('#shText button:visible').count(),8);
    await click('[data-view="own"]');
    await $('#ownText').fill('Practice this sample with the video.');
    await click('.own-options summary');
    await $('#ownYt').fill('https://youtu.be/I_tRSrPru94?t=12&end=15');
    await click('#ownGo');await click('#bListen');
    await p.waitForFunction(()=>window.yt?.plays===1&&yt.t>=12);
    assert.equal(await $('#oldEnd').inputValue(),'15');
    assert.equal(await p.evaluate(()=>said.length),0);
    await p.waitForFunction(()=>yt.s===2);
    await go('shadowing.html?item=voa-8009981');
    await $('#shLinePanel').waitFor();assert((await $('#shText button').count())>10);
    assert.match(await $('#shTitle').innerText(),/Автосубтитры/);
    assert.equal(await p.evaluate(()=>said.length),0);
    console.log('Phrase playback from source, translation, recording, speaker comparison and personal cues passed.');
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
    assert(await $('#shAnalysis button[type=submit]').isVisible());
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
    await p.evaluate(bytes=>{
      const m=document.querySelector('#shMedia');
      m.src=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));
      window.played=0;m.addEventListener('playing',()=>window.played++);m.load();
    },new Uint8Array(tone(2)));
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
