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
function contour(track,text){
  const points=track.pitch.filter(p=>p.hz>65&&p.hz<480);
  if(points.length<15||track.voiced<.15)return '';
  const end=points.at(-1).t,tail=points.filter(p=>end-p.t<=.42);
  if(tail.length<10||end-tail[0].t<.18)return '';
  const median=arr=>arr.map(p=>p.hz).sort((a,b)=>a-b)[Math.floor(arr.length/2)];
  const n=Math.floor(tail.length/3);
  const delta=12*Math.log2(median(tail.slice(-n))/median(tail.slice(0,n)));
  if(!Number.isFinite(delta)||Math.abs(delta)>9)return '';
  const trend=delta>1.6?'↑ Тон поднимается.':delta< -1.6?'↓ Тон опускается.':'→ Тон почти ровный.';
  const question=/\?$/.test(text);
  const yesNo=question&&/^(are|am|is|was|were|do|does|did|will|would|can|could|may|have|has|should)\b/i.test(text);
  if(yesNo)return trend+(delta>1.6?' Сохрани этот подъём и сравни с вопросом спикера.':' Для нейтрального вопроса с ответом yes/no попробуй небольшой подъём на последнем ударном слоге.');
  if(/[.]$/.test(text)||question&&/^(who|what|how|when|where|why|which)\b/i.test(text))
    return trend+(delta< -1.6?' Сравни с образцом, на каком слоге начинается снижение.':' Попробуй мягко опустить голос к концу, чтобы мысль прозвучала законченной.');
  return trend+' Сравни окончание с голосом спикера и повтори его мелодику.';
}
function notes(result){
  if(!result)return ['Не удалось уверенно сопоставить запись с фразой. Запиши её целиком без звука образца.'];
  const lines=[];
  for(const s of result.sounds){
    const tip=tips[s.expected];
    if(!tip||!tip[0].split(' ').includes(s.heard))continue;
    lines.push(s.word+' · '+s.at.toFixed(1)+' с. Вместо /'+ipa[s.expected]+'/ мог прозвучать /'+ipa[s.heard]+'/. '+tip[1]);
    if(lines.length===3)break;
  }
  if(!lines.length)lines.push('Уверенных подсказок по отдельным звукам нет. Сравни запись с образцом на слух.');
  const stress=result.stress.find(s=>s.prominent)||result.stress[0];
  if(stress){
    lines.push(stress.word+' · по словарю ударение на '+stress.primary+'-м слоге. '+
      (stress.prominent?'В записи громче звучит '+stress.prominent+'-й. ':'')+
      'Выдели ударный слог длиной и голосом, а остальные произнеси легче. Одна громкость не определяет ударение.');
  }
  return lines;
}
let worker,idle,job;
function release(){
  clearTimeout(idle);
  worker?.terminate();worker=null;
  if(job)job({error:'cancel'});
}
function run(samples,text){
  if(job)release();
  clearTimeout(idle);
  worker??=new Worker('shadowing/voice/worker.js?v=1');
  return new Promise(resolve=>{
    const timeout=setTimeout(()=>{job({error:'model'});release()},180000);
    job=value=>{
      clearTimeout(timeout);job=null;
      idle=setTimeout(release,90000);resolve(value);
    };
    worker.onmessage=e=>job?.(e.data);
    worker.onerror=()=>{job?.({error:'model'});release()};
    worker.postMessage({samples,text},[samples.buffer]);
  });
}
const errors={
  words:'Выбери короткую английскую фразу без цифр. Для части слов или имён нет словарного произношения.',
  quiet:'Почти не слышно голоса. Придвинь микрофон и запиши ещё раз.',
  model:'Не удалось загрузить или запустить модель. Проверь связь и свободную память устройства.',
  cancel:'Анализ прерван. Попробуй ещё раз.'
};
function attach(el,blob,phrase){
  if(!el||!blob)return;
  el.replaceChildren();
  const form=document.createElement('form');
  form.className='sh-coach';
  form.innerHTML='<label>Что ты произнёс?<input lang="en" maxlength="180" placeholder="Введи одну фразу из субтитров" required></label>'+
    '<button>Разобрать произношение</button><small>До 12 секунд. Анализ на устройстве, при первом запуске загрузится около 137 МБ. Подсказки ориентировочные, словарь американский.</small>'+
    '<div role="status"></div>';
  el.append(form);
  const input=form.querySelector('input'),btn=form.querySelector('button'),box=form.querySelector('div');
  input.value=phrase||'';
  input.oninput=()=>box.replaceChildren();
  const line=message=>{const p=document.createElement('p');p.textContent=message;box.append(p);return p};
  form.onsubmit=async e=>{
    e.preventDefault();
    const text=input.value.trim();
    if(!text||btn.disabled)return;
    btn.disabled=input.disabled=true;
    box.textContent='Проверяю запись…';
    try{
      const track=await VL.analyse(blob);
      box.replaceChildren();
      if(track.rawDur>12.1){line('Запиши одну фразу длиной до 12 секунд.');return}
      if(track.voiced<.12||track.rawDur<.35){line(errors.quiet);return}
      const tone=contour(track,text);
      if(tone)line('Интонация в конце фразы. '+tone);
      const context=new OfflineAudioContext(1,16000,16000);
      const audio=await context.decodeAudioData(await blob.arrayBuffer());
      if(!el.contains(form))return;
      const pending=line('Загружаю модель и сопоставляю звуки…');
      const response=await run(audio.getChannelData(0).slice(),text);
      pending.remove();
      if(response.error)line(errors[response.error]);
      else notes(response.result).forEach(line);
    }catch{line(errors.model)}
    finally{btn.disabled=input.disabled=false}
  };
}
window.ShadowCoach={attach};
})();
