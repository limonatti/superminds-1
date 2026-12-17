/* Opt-in pronunciation hints for a single short take. No numeric grade. */
(function(){
'use strict';
const ipa={TH:'θ',DH:'ð',S:'s',Z:'z',D:'d',T:'t',F:'f',B:'b',V:'v',W:'w',P:'p',SH:'ʃ',CH:'tʃ',JH:'dʒ',
  IY:'iː',IH:'ɪ',AE:'æ',EH:'ɛ',UW:'uː',UH:'ʊ',NG:'ŋ',N:'n',L:'l',R:'ɹ'};
const tips={
  TH:['S T F','Слегка выведи кончик языка между зубами и плавно выдохни без голоса. Попробуй think, three.'],
  DH:['Z D V','Коснись кончиком языка края верхних зубов и добавь голос. Скажи this, then.'],
  W:['V','Округли губы и плавно раскрой их, не касаясь зубами нижней губы. Сравни west и vest.'],
  V:['W F B','Коснись нижней губы верхними зубами и протяни звук с голосом. Повтори very, visit.'],
  F:['V TH','Коснись нижней губы верхними зубами. Выпусти воздух без голоса. Повтори fine.'],
  S:['TH SH','Оставь язык за зубами и направь узкую струю воздуха вперёд. Попробуй see.'],
  Z:['S DH','Удержи язык за зубами и добавь гудение. Сравни sip и zip.'],
  CH:['SH JH','Сначала на миг останови воздух как для /t/, затем отпусти в /ʃ/. Попробуй cheap.'],
  SH:['CH S','Слегка округли губы и протяни ровное шипение. Повтори she, ship.'],
  IY:['IH','Подними переднюю часть языка и немного растяни губы. Сравни sheep и ship.'],
  IH:['IY','Расслабь язык и опусти его чуть ниже. Сравни sit и seat.'],
  AE:['EH','Открой рот шире, удерживая язык впереди. Повтори bad и bed.'],
  EH:['AE','Чуть прикрой рот по сравнению с /æ/. Сравни pen и pan.'],
  UW:['UH','Округли губы и подними язык выше. Сравни pool и pull.'],
  UH:['UW','Расслабь губы и слегка опусти язык. Сравни full и fool.'],
  NG:['N','Подними заднюю часть языка к мягкому нёбу и направь звук в нос. Сравни sing и sin.'],
  R:['L','Приподними кончик языка, оставив зазор до нёба. Попробуй right, red.'],
  L:['R','Коснись кончиком языка бугорков за верхними зубами. Сравни light и right.']
};
let worker,idle,warming,ready=false,serial=0;
const jobs=new Map();
function release(){
  clearTimeout(idle);
  worker?.terminate();worker=null;
  ready=false;
  for(const job of jobs.values()){clearTimeout(job.timer);job.resolve({error:'model'})}
  jobs.clear();
}
function dispatch(payload,transfers,progress){
  clearTimeout(idle);
  if(!worker){
    const active=worker=new Worker('shadowing/voice/worker.js?v=6');
    active.onmessage=({data})=>{
      const job=jobs.get(data.id);
      if(!job||active!==worker)return;
      clearTimeout(job.timer);
      if(data.stage){
        if(data.stage==='analyse')ready=true;
        job.timer=setTimeout(release,180000);
        job.progress(data);
        return;
      }
      jobs.delete(data.id);
      if(data.ready)ready=true;
      if(!jobs.size){
        if(data.ready===false&&!ready)release();
        else idle=setTimeout(release,300000);
      }
      job.resolve(data);
    };
    active.onerror=active.onmessageerror=()=>{if(active===worker)release()};
  }
  return new Promise(resolve=>{
    const id=++serial;
    // The timeout measures a stalled download, not total time spent practising.
    jobs.set(id,{resolve,progress,timer:setTimeout(release,180000)});
    try{worker.postMessage({id,...payload},transfers)}catch{release()}
  });
}
function run(samples,text,referenceSamples,progress){
  const transfers=[samples.buffer];
  if(referenceSamples)transfers.push(referenceSamples.buffer);
  return dispatch({samples,text,referenceSamples},transfers,progress);
}
async function warm(){
  if(ready){
    if(!jobs.size){clearTimeout(idle);idle=setTimeout(release,300000)}
    return true;
  }
  if(warming)return warming;
  if(jobs.size)return false;
  try{
    warming=dispatch({preload:true},[],()=>{}).then(data=>!!data.ready);
    return await warming;
  }catch{return false}
  finally{warming=null}
}
document.addEventListener('click',e=>{
  if(!e.target.closest?.('#shMic,#shCueRecord,#bMic'))return;
  ShadowReview.unlock?.();
  warm();
},true);
async function referenceForCheck(context,player,take,original){
  if(original&&take&&!take.independent&&player&&(player.item?.licence||player.item?.kind==='lesson')&&take.b-take.a<=12.1){
    // The player exposes bytes only for licensed same-origin clips, never embeds.
    // An early click can beat the waveform. Missing evidence must never look
    // like a confirmed substitution. Never hold a check up for a slow video.
    if(!take.reference||!player.referenceBytes)return new Float32Array(0);
    try{
      const bytes=await player.referenceBytes;
      const src=await context.decodeAudioData(bytes.slice(0));
      return src.getChannelData(0).slice(Math.floor(take.a*16000),Math.ceil(take.b*16000));
    }catch{return new Float32Array(0)}
  }
}
const english={
  TH:'Put the tip of your tongue just between your teeth and let air flow without voicing. Try think, three.',
  DH:'Touch the edges of your upper teeth with your tongue and add voice. Try this, then.',
  W:'Round your lips, then open them without touching your teeth. Compare west and vest.',
  V:'Touch your lower lip with your upper teeth and add voice. Try very, visit.',
  F:'Rest your upper teeth on your lower lip and blow gently without voicing. Try fine.',
  S:'Keep the tongue behind the teeth and send a thin stream of air forward. Try see.',
  Z:'Stay behind the teeth and add a buzz. Compare sip and zip.',
  CH:'Stop the air briefly, then release it into a sh sound. Try cheap.',
  SH:'Round your lips a little and keep the air flowing. Try she, ship.',
  IY:'Lift the front of your tongue and spread your lips slightly. Compare sheep and ship.',
  IH:'Relax your tongue and lower it a little. Compare sit and seat.',
  AE:'Open your mouth wider, keeping your tongue forward. Compare bad and bed.',
  EH:'Close your jaw a little more than for the vowel in bad. Compare pen and pan.',
  UW:'Round your lips and lift the back of your tongue. Compare pool and pull.',
  UH:'Relax your lips and lower your tongue slightly. Compare full and fool.',
  NG:'Keep the back of your tongue against the soft palate. Let air out through your nose. Try sing, sin.',
  R:'Raise the tip of your tongue without touching the roof of your mouth. Try right, red.',
  L:'Touch the ridge behind your top teeth with the tip of your tongue. Try light and right.'
};
function contour(track){
  const points=track?.pitch.filter(p=>p.hz>65&&p.hz<480);
  if(!points||points.length<15||track.voiced<.15)return null;
  const end=points.at(-1).t,tail=points.filter(p=>end-p.t<=.42);
  if(tail.length<10||end-tail[0].t<.18)return null;
  const median=arr=>arr.map(p=>p.hz).sort((a,b)=>a-b)[Math.floor(arr.length/2)];
  const n=Math.floor(tail.length/3);
  const delta=12*Math.log2(median(tail.slice(-n))/median(tail.slice(0,n)));
  if(!Number.isFinite(delta)||Math.abs(delta)>9)return null;
  return delta>1.6?1:delta< -1.6?-1:0;
}
// Report only observed matches. Do not infer correct stress from loudness alone.
function feedback({track,result,error,ref,accent},en){
  const rows=[];
  const add=(kind,ru,us,clip=kind)=>rows.push({kind,line:en?us:ru,clip:kind==='retry'&&error?error:clip});
  if(error==='quiet'||error==='long'){
    if(error==='long')add('retry','Выбери фразу до 12 секунд и запиши её отдельно.','Choose one line of up to 12 seconds and record it separately.');
    else add('retry','Голос почти не слышен. Поднеси микрофон ближе и повтори без звука образца.','I could barely hear your voice. Move closer to the microphone and repeat without the original playing.');
    return rows;
  }
  const ending=contour(track),native=contour(ref);
  const matched=result?.matched?.filter(w=>w.length>=2).sort((a,b)=>b.length-a.length).slice(0,2);
  const endRu=['снижение','ровный тон','подъём'][ending+1],endEn=['a fall','a level tone','a rise'][ending+1];
  if(matched?.length){
    const words=[...new Set(matched)].join(', ');
    add('plus',(words.includes(',')?'В словах':'В слове')+' «'+words+'» я различила все звуки из словарного варианта.',
      'I could match the sounds in “'+words+'” to the target pronunciation.');
    rows.at(-1).word=matched[0];
  }
  if(result&&ending!==null&&ending===native&&ref.dur>.8&&track.dur>.8)
    add('plus','В конце у тебя и у спикера слышно одно и то же движение голоса — '+endRu+'.',
      'Your voice and the speaker’s voice both end with '+endEn+'.','melody');
  if(result&&track.dur>1.1&&ref?.dur>1.1){
    const diff=track.dur-ref.dur;
    const d=Math.abs(diff).toFixed(1);
    if(Math.abs(diff)<ref.dur*.12&&!rows.length)
      add('plus','По длине твоя реплика близка к образцу.','Your line is close in length to the original.','pace');
    if(Math.abs(diff)>Math.max(.35,ref.dur*.25))
      add('pace','Твоя реплика на '+d+' с '+(diff>0?'длиннее. Прислушайся к паузам и соедини слова.':'короче. Проверь, не теряются ли окончания.'),
        'Your line is '+d+' seconds '+(diff>0?'longer. Try linking words across short pauses.':'shorter. Listen for the ends of words.'),diff>0?'longer':'shorter');
  }
  if(error==='words')add('retry','В словаре нет части слов. Проверь текст, напиши числа словами или выбери отрывок без имён.',
    'Some words are missing from the dictionary. Check the text, spell out numbers or try a shorter part without names.');
  else if(error==='model')add('retry','Подробный разбор звуков не загрузился. Запись сохранена в этой вкладке. Попробуй проверить её ещё раз.',
    'The sound check could not load. Your take is still in this tab. Try checking it again.');
  else if(!result)add('retry','Не могу уверенно различить звуки. Проверь текст под записью и повтори короткий отрывок в тишине.',
    'I could not match the recording to the text with confidence. Check the line and try again without other voices.');
  if(result){
    const issues=result.sounds.filter(s=>{
      if(!tips[s.expected]?.[0].split(' ').includes(s.heard))return false;
      // An American dictionary alone cannot establish a speaker's local pronunciation.
      if(!s.verified&&accent&&accent!=='US'&&['TH','DH','R','IY','IH','AE','EH','UH','UW','NG'].includes(s.expected))return false;
      return true;
    }).slice(0,2);
    for(const s of issues){
      const at=s.at.toFixed(1),expected='/'+ipa[s.expected]+'/',heard='/'+ipa[s.heard]+'/';
      add('sound','В «'+s.word+'» на '+at.replace('.',',')+' с мне послышалось '+heard+' вместо '+expected+'. '+tips[s.expected][1],
        'In “'+s.word+'” at '+at+' s I may have heard '+heard+' instead of '+expected+'. '+english[s.expected],s.expected);
      rows.at(-1).part=s;
    }
    const stress=result.stress.find(s=>s.prominent)||result.stress[0];
    if(stress)add('stress',stress.word+' · по словарю ударение на '+stress.primary+'-м слоге. '+
      (stress.prominent?'В записи громче звучит '+stress.prominent+'-й слог. По одной громкости нельзя судить об ударении. ':'')+
      'Слегка удлини ударный гласный и произнеси остальные слоги легче.',
      stress.word+' · dictionary stress falls on syllable '+stress.primary+'. '+
      (stress.prominent?'Syllable '+stress.prominent+' sounds louder here. Volume alone does not determine stress. ':'')+
      'Hold the stressed vowel a little longer and lighten the other syllables.');
    if(stress)Object.assign(rows.at(-1),{word:stress.word,primary:stress.primary});
    if(!issues.length&&!stress&&!rows.some(r=>r.kind==='plus'))add('note','Надёжных подсказок по отдельным звукам пока нет. Послушай образец ещё раз и сравни окончания.',
      'No clear sound differences stood out. Replay the original and compare the endings.');
  }
  if(ending!==null&&track.dur>.7&&(!result||ending!==native||ref?.dur<=.8)){
    const compare=result&&native!==null&&ref.dur>.8&&native!==ending;
    add('tone','В конце слышно '+endRu+'. '+(compare?'У спикера '+['снижение','ровный тон','подъём'][native+1]+'. Повтори мелодию на одном гласном.':'Сравни последнюю ударную гласную с образцом.'),
      'Your line ends with '+endEn+'. '+(compare?'The speaker ends with '+['a fall','a level tone','a rise'][native+1]+'. Hum the tune first.':'Compare the final stressed vowel with the original.'),compare?'different':['down','flat','up'][ending+1]);
  }
  if(result)add('next',rows.some(r=>r.kind==='sound')?'Повтори трудное слово дважды. Затем произнеси его в короткой фразе и запиши ещё раз.':'Повтори без подсказки и сравни две попытки.',
    rows.some(r=>r.kind==='sound')?'Repeat the tricky word twice, then put it back into a short phrase and record it.':'Try without the text and compare your two attempts.',rows.some(r=>r.kind==='sound')?'practice':'next');
  return rows;
}
const titles={
  plus:['Что получилось','What went well'],sound:['Сравни на слух','Listen closely'],
  stress:['Ударение','Word stress'],pace:['Темп','Pace'],tone:['Интонация','Intonation'],
  duration:['Длительность','Timing'],retry:['Попробуй ещё раз','Try again'],note:['Звуки','Sounds'],next:['Следующий шаг','Next step']
};
// Show only measurements that do not depend on the phoneme recogniser.
function quickRows({track,ref},en){
  if(!track||track.voiced<.12)return [];
  const duration=t=>t.dur.toFixed(1)+(en?' s':' с');
  const rows=[{kind:'duration',line:(en?'Your speech took ':'Твоя реплика — ')+duration(track)+
    (ref?(en?', the original took ':' · образец — ')+duration(ref):'')}];
  const tone=contour(track);
  if(tone!==null&&track.dur>.7){
    const names=en?['falls','stays level','rises']:['понижается','остаётся ровным','повышается'];
    const native=contour(ref);
    rows.push({kind:'tone',line:(en?'Your voice ':'В конце твой голос ')+names[tone+1]+
      (native!==null&&ref.dur>.8?(en?', the speaker’s voice ':' · у спикера ')+names[native+1]:'')+'.'});
  }
  return rows;
}
function progressText(info,en){
  const stage=info?.stage;
  if(stage==='download'){
    const amount=Math.round(info.loaded/1e6),total=Math.round(info.total/1e6);
    return en?'Downloading sound model · '+amount+' of '+total+' MB':'Загружаю модель · '+amount+' из '+total+' МБ';
  }
  if(stage==='dictionary')return en?'Preparing the dictionary…':'Готовлю словарь…';
  if(stage==='load')return en?'Starting the sound model…':'Запускаю модель…';
  if(stage==='analyse')return en?'Comparing individual sounds…':'Сравниваю отдельные звуки…';
  return en?'Measuring your voice…':'Анализирую запись…';
}
const cache=new WeakMap();
function attach(el,blob,phrase,{take,player}={}){
  if(!el||!blob)return;
  ShadowReview.stop();
  el.replaceChildren();
  const form=document.createElement('form');
  form.className='sh-coach';
  form.innerHTML='<label><span></span><input lang="en" maxlength="180" required></label>'+
    '<button type="submit"></button><small></small>'+
    '<select aria-label="Язык тьютора"><option value="ru">Русский</option><option value="en">English</option></select>'+
    '<div class="sh-loading" hidden><strong></strong><progress hidden max="100"></progress><small></small></div>'+
    '<div class="sh-result"><div class="sh-response" role="status"></div></div>';
  el.append(form);
  const find=s=>form.querySelector(s);
  const input=find('input'),btn=find('button'),box=find('[role=status]');
  const lang=find('select');
  const current=()=>el.contains(form)&&el.isConnected&&(!player||!player.dead&&player.take===take);
  let en=player?.tutor?.lang==='en',busy=false,report=cache.get(blob),reviewing=false;
  lang.hidden=!!player&&!player.speech&&player.mode!==5;
  input.value=take?.draft??report?.text??phrase??'';
  if(report?.text!==input.value.trim())report=null;
  const loading=find('.sh-loading'),bar=find('progress');
  function updateProgress(){
    const info=report?.progress;
    loading.hidden=!busy;
    if(!busy)return;
    const label=progressText(info,en);
    loading.querySelector('strong').textContent=label;
    bar.hidden=info?.stage!=='download';
    if(!bar.hidden){
      bar.value=100*info.loaded/info.total;
      bar.setAttribute('aria-label',label);
    }
    loading.querySelector('small').textContent=info?.stage==='download'||info?.stage==='load'?
      (en?'Keep practising. Your feedback will stay with this take.':'Можно тренироваться дальше. Разбор останется у этой попытки.'):'';
  }
  function label(){
    lang.value=en?'en':'ru';
    find('label span').textContent=en?'What did you say?':'Что ты произнёс?';
    input.placeholder=en?'Type the words you practised':'Введи слова из отрывка';
    btn.textContent=busy?(en?'Checking…':'Проверяю…'):(en?'Check pronunciation':'Проверить произношение');
    find('small').textContent=busy?'':en?'Up to 12 seconds. On-device feedback, not a grade. US dictionary. First download about 137 MB.':
      'До 12 секунд. Подсказки на устройстве по словарю США. При первом запуске около 137 МБ.';
    updateProgress();
  }
  function render(auto=false){
    ShadowReview.stop();
    ShadowReview.remove(form);
    label();
    box.lang=en?'en':'ru';
    box.replaceChildren();
    if(!report)return;
    const rows=busy?quickRows(report,en):feedback(report,en);
    for(const row of rows){
      const card=document.createElement('p'),title=document.createElement('strong');
      card.className='sh-'+row.kind;title.textContent=titles[row.kind][Number(en)];
      card.append(title,row.line);
      if(row.part){
        const listen=document.createElement('button');
        listen.type='button';listen.className='sh-hear-word';
        listen.textContent=(en?'▶ Hear your “':'▶ Мой вариант «')+row.part.word+(en?'”':'»');
        listen.onclick=()=>ShadowReview.part(take?.preview||blob,row.part,listen,en,player);
        const tip=document.createElement('button');
        tip.type='button';tip.className='sh-hear-tip';
        tip.textContent=en?'▶ Asya’s tip':'▶ Совет Аси';
        tip.setAttribute('aria-label',tip.textContent.slice(2)+' · '+row.part.word);
        card.append(document.createElement('br'),listen);
        if(reviewing)card.append(tip);
      }
      box.append(card);
    }
    if(reviewing&&!busy)ShadowReview.show(box,rows,en,player,{auto});
    if(auto)form.dispatchEvent(new Event('sh-check-ready',{bubbles:true}));
  }
  const change=value=>{en=value==='en';render()};
  form.addEventListener('tutor-dismiss',()=>{
    reviewing=false;
    ShadowReview.remove(form);
  });
  lang.addEventListener('tutor-language',e=>change(e.detail));
  lang.onchange=()=>{
    change(lang.value);
    if(player){const selector=document.getElementById('shTutorLang');selector.value=lang.value;selector.onchange()}
  };
  input.oninput=()=>{
    reviewing=false;
    if(take)take.draft=input.value;
    report=cache.get(blob)?.text===input.value.trim()?cache.get(blob):null;
    render();
  };
  function follow(data){
    busy=btn.disabled=input.disabled=true;
    report=data;
    data.refresh=(stageOnly,auto=false)=>{
      if(current()&&report===data){
        busy=btn.disabled=input.disabled=data.pending;
        if(stageOnly)updateProgress();else render(auto);
      }
    };
    render();
  }
  form.onsubmit=async e=>{
    e.preventDefault();
    const text=input.value.trim();
    if(!text||busy||(player?player.busy():window.micBusy?.()))return;
    ShadowReview.unlock?.();
    player?.stop();reviewing=true;
    if(report?.text===text&&!report.error){render(true);return}
    const data={text,pending:true,accent:player?.item?.accent};
    cache.set(blob,data);
    follow(data);
    try{
      // Reuse one offline decode for both pitch and phonemes. No speaker
      // initialization should delay a check or contend with the microphone.
      const context=new OfflineAudioContext(1,16000,16000);
      const audio=await context.decodeAudioData(await blob.arrayBuffer());
      const track=await VL.analyse(audio);
      data.track=track;
      if(track.rawDur>12.1)data.error='long';
      else if(track.voiced<.12||track.rawDur<.35)data.error='quiet';
      else{
        if(take?.reference&&text===phrase)data.ref=take.reference;
        data.refresh(false);
        const samples=audio.getChannelData(0).slice();
        const referenceSamples=await referenceForCheck(context,player,take,text===phrase);
        Object.assign(data,await run(samples,text,referenceSamples,progress=>{
          data.progress=progress;
          data.refresh(true);
        }));
        if(take?.reference&&text===phrase)data.ref=take.reference;
      }
    }catch{data.error='model'}
    data.pending=false;
    data.refresh(false,true);
    delete data.refresh;
  };
  if(report?.pending){follow(report);return}
  render();
}
window.ShadowCoach={attach,feedback,warm};
})();
