/* Local pronunciation hints by default. SpeechSuper scores require consent per take. */
(function(){
'use strict';
const ipa={TH:'θ',DH:'ð',S:'s',Z:'z',D:'d',T:'t',F:'f',B:'b',V:'v',W:'w',P:'p',SH:'ʃ',CH:'tʃ',JH:'dʒ',
  IY:'iː',IH:'ɪ',AE:'æ',EH:'ɛ',UW:'uː',UH:'ʊ',NG:'ŋ',N:'n',L:'l',R:'ɹ',K:'k',G:'ɡ',M:'m',ZH:'ʒ'};
// Each cue is usable both after a supported substitution and as a practice
// prompt. Only the former may describe a difference in the learner's recording.
const tips={
  TH:['S T F','Покажи кончик языка между зубами и плавно выдохни без голоса.',
    'Let the tip of your tongue show between your teeth and breathe out gently without voicing.'],
  DH:['Z D V','Коснись кончиком языка края верхних зубов. Добавь голос и почувствуй вибрацию в горле.',
    'Touch the edge of your upper teeth with your tongue. Add your voice and feel your throat vibrate.'],
  W:['V','Округли губы и плавно раскрой их. Оставь зазор между верхними зубами и нижней губой.',
    'Round your lips, then open them smoothly. Keep your upper teeth clear of your lower lip.'],
  V:['W F B','Слегка коснись нижней губы верхними зубами и протяни звук с голосом.',
    'Rest your upper teeth on your lower lip and keep your voice buzzing.'],
  F:['V TH','Коснись нижней губы верхними зубами и выпусти воздух без голоса.',
    'Touch your lower lip with your upper teeth and let the air out without voicing.'],
  S:['TH SH','Держи кончик языка за нижними зубами. Направь узкую струю воздуха вперёд.',
    'Keep your tongue tip behind your lower teeth. Send a thin stream of air forward.'],
  Z:['S DH','Держи язык за зубами и добавь голос. Проверь ладонью, вибрирует ли горло.',
    'Keep your tongue behind your teeth and add a buzz. Feel the vibration in your throat.'],
  CH:['SH JH','На миг останови воздух, как для /t/, и сразу отпусти его в /ʃ/.',
    'Stop the air briefly as for /t/, then release it straight into /ʃ/.'],
  SH:['CH S','Слегка округли губы и протяни ровное шипение.',
    'Round your lips a little and let the air flow steadily.'],
  IY:['IH','Приподними переднюю часть языка и слегка растяни губы.',
    'Lift the front of your tongue and spread your lips slightly.'],
  IH:['IY','Расслабь губы и опусти язык чуть ниже, чем для /iː/.',
    'Relax your lips and lower your tongue a little from its position for /iː/.'],
  AE:['EH','Опусти челюсть чуть ниже. Удерживай язык впереди.',
    'Lower your jaw a little. Keep your tongue forward.'],
  EH:['AE','Прикрой рот чуть больше, чем для /æ/. Оставь язык впереди.',
    'Close your jaw slightly from its position for /æ/. Keep your tongue forward.'],
  UW:['UH','Округли губы и подними язык выше, чем для /ʊ/.',
    'Round your lips and lift your tongue a little higher than for /ʊ/.'],
  UH:['UW','Расслабь губы и опусти язык чуть ниже, чем для /uː/.',
    'Relax your lips and lower your tongue a little from its position for /uː/.'],
  NG:['N','Подними заднюю часть языка к мягкому нёбу и направь звук в нос.',
    'Lift the back of your tongue to the soft palate and let the sound resonate through your nose.'],
  R:['L','Слегка приподними кончик языка, оставляя зазор до нёба.',
    'Lift the tip of your tongue slightly, leaving a gap below the roof of your mouth.'],
  L:['R','Коснись кончиком языка бугорков за верхними зубами. Выпусти воздух по бокам языка.',
    'Touch the ridge behind your top teeth with your tongue tip. Let air flow around the sides.']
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
    const active=worker=new Worker('shadowing/voice/worker.js?v=7');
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
function displayWord(word){return word.replace(/^i\b/,'I')}
const unfinished=new Set('a an the to of for by with and but or my our your their its his her at in on'.split(' '));
// Keep the corrected occurrence in context, even in a line with repeated words.
// Index the same tokens the worker used, and never join across a pause.
function focus(words,item){
  const word=item.word;
  const index=words[item.index]?.word===word?item.index:words.findIndex(w=>w.word===word);
  if(index<0)return {word,group:displayWord(word)};
  let first=index,last=index;
  while(last-first<4){
    const left=first>0&&!words[first].pauseBefore;
    const right=last+1<words.length&&!words[last+1].pauseBefore;
    if(left&&(!right||index-first<=last-index))first--;
    else if(right)last++;
    else break;
  }
  // A short model should end on “use the machine”, not “use the machine by the”.
  if(words[last+1]&&!words[last+1].pauseBefore){
    while(last>index&&unfinished.has(words[last].word))last--;
  }
  return {word,index,group:words.slice(first,last+1).map(w=>displayWord(w.word)).join(' ')};
}
const consonants=new Set('P B M T D K G F V TH DH S Z SH ZH CH JH N NG L'.split(' '));
const unstressed=new Set('a an the and or of for to it its is are was were with at as in on from by he she his her my your i we you they them'.split(' '));
function practice(words,stress,turn,en){
  const sounds=[],links=[],endings=[];
  const content=words.filter(w=>!unstressed.has(w.word));
  const targets=content.length?content:words;
  const rank=Object.keys(tips);
  for(const w of words){
    const i=w.index,next=words[i+1];
    for(const clip of w.sounds||[]){
      if(tips[clip])sounds.push({...w,clip,rank:rank.indexOf(clip)+(unstressed.has(w.word)?rank.length:0)});
    }
    if(!consonants.has(w.last))continue;
    if(next?.vowelStart&&!next.pauseBefore)links.push(w);
    if(!next||next.pauseBefore)endings.push(w);
  }
  sounds.sort((a,b)=>a.rank-b.rank);
  // Rotate only across real options for this line. A language change or a
  // replay reads the same report and therefore keeps the same target.
  const prominent=turn===0&&stress.find(s=>s.prominent);
  const options=[sounds,links,stress,endings,targets].filter(group=>group.length);
  if(!options.length)return;
  const pool=prominent?stress:options[turn%options.length];
  const w=prominent||pool[Math.floor(turn/options.length)%pool.length];
  const base=focus(words,w),word=displayWord(w.word),group=base.group;
  const row=(clip,ru,us,extra={})=>({kind:'practice',clip,...base,line:en?us:ru,...extra});
  if(pool===stress){
    const heard=w.prominent;
    return row('stress',
      'В «'+word+'» выдели '+w.primary+'-й слог. '+
      (heard?'В записи громче звучит '+heard+'-й слог. Громкость сама по себе не определяет ударение. ':'')+
      'Чуть удлини ударный гласный, а остальные слоги скажи легче.',
      'In “'+word+'”, stress syllable '+w.primary+'. '+
      (heard?'Syllable '+heard+' sounds louder here. Volume alone does not determine stress. ':'')+
      'Hold the stressed vowel a little longer and lighten the other syllables.',
      {kind:'stress',primary:w.primary});
  }
  if(pool===sounds){
    const phone='/'+ipa[w.clip]+'/',tip=tips[w.clip];
    return row(w.clip,'Попробуй звук '+phone+' в «'+word+'». '+tip[1],
      'Try '+phone+' in “'+word+'”. '+tip[2],{phoneme:w.clip});
  }
  if(pool===links){
    const next=displayWord(words[w.index+1].word),pair=word+' '+next,phone='/'+ipa[w.last]+'/';
    return row('link',
      'Соедини «'+pair+'». От '+phone+' в конце «'+word+'» сразу переходи к гласному в «'+next+'».',
      'Link “'+pair+'”. Move straight from the final '+phone+' in “'+word+'” into the vowel in “'+next+'”.',
      {group:pair,phoneme:w.last});
  }
  if(pool===endings){
    const phone='/'+ipa[w.last]+'/';
    return row('ending','Закончи «'+word+'» на '+phone+'. Остановись на согласном, без добавочного гласного.',
      'End “'+word+'” on '+phone+'. Stop on the consonant without adding a vowel.',{phoneme:w.last});
  }
  if(group===word)return row('rhythm',
    'Скажи «'+word+'» на одном выдохе. Сначала на ровном тоне, затем с понижением к концу.',
    'Say “'+word+'” in one breath. Try a level pitch first, then let your voice fall at the end.');
  return row('rhythm','В «'+group+'» выдели голосом «'+word+'». Остальные слова скажи чуть быстрее.',
    'In “'+group+'”, put the emphasis on “'+word+'”. Say the other words a little faster.');
}
// The optional provider may use IPA or stressed ARPAbet. Never derive a
// replacement from the score or from the spelling of the word.
const pronunciations={...ipa,AA:'ɑ',AO:'ɔː',AW:'aʊ',AY:'aɪ',AH:'ʌ',ER:'ɝ',EY:'eɪ',HH:'h',OW:'oʊ',OY:'ɔɪ',Y:'j',
  AX:'ə',AXR:'ɚ',IX:'ɨ',OH:'ɒ',UX:'ʉ'};
const phoneMap=new Map(Object.entries(pronunciations).map(([key,value])=>[value,key]));
for(const [value,key] of Object.entries({r:'R',g:'G',e:'EH',i:'IY',u:'UW','t͡ʃ':'CH','d͡ʒ':'JH'}))phoneMap.set(value,key);
function soundLabel(value){
  if(typeof value!=='string')return;
  const raw=value.trim().replace(/[/ˈˌ[\]]/g,'').replace(/:/g,'ː').replace(/[012]$/,'');
  const key=phoneMap.get(raw)||raw.toUpperCase();
  if(!Object.hasOwn(pronunciations,key)&&!/^[ɑɒəɛɜɝɚæʌɔʊɪʒʃθðŋɹɡaoei]{1,2}ː?$/.test(raw))return;
  return {key,ipa:phoneMap.has(raw)?raw:pronunciations[key]||raw};
}
function sentence(text){
  if(text.length>180||/[^a-zA-Z'’‘ .,!?;:…“”"()–—-]/.test(text))return;
  const tokens=Array.from(text.toLowerCase().replace(/[’‘]/g,"'").matchAll(/[a-z]+(?:'[a-z]+)*/g));
  if(tokens.length<2||tokens.length>36)return;
  let end=0;
  return tokens.map((token,index)=>{
    const pauseBefore=/[.,!?:;…()–—]/.test(text.slice(end,token.index));
    end=token.index+token[0].length;
    return {word:token[0],index,pauseBefore};
  });
}
const scoreOK=n=>Number.isFinite(n)&&n>=0&&n<=100;
function assessment(reply,words,dialect){
  if(!scoreOK(reply?.score)||!Array.isArray(reply.words))return;
  const rated=[];
  const token=item=>typeof item?.word==='string'?item.word.toLowerCase().replace(/[’‘]/g,"'").replace(/^[^a-z]+|[^a-z]+$/g,''):'';
  const aligned=reply.words.length===words.length&&reply.words.every((w,i)=>token(w)===words[i].word);
  const indexed=reply.words.some(w=>w?.index!=null);
  if(indexed&&!reply.words.every((w,i)=>Number.isInteger(w?.index)&&words[w.index]?.word===token(w)&&
      (!i||w.index>reply.words[i-1].index)))return;
  for(const [index,item] of reply.words.entries()){
    if(!scoreOK(item?.score))continue;
    const word=token(item);
    // Do not assign a partial result to the wrong occurrence of a repeated word.
    const matches=words.filter(w=>w.word===word);
    const target=indexed?words[item.index]:aligned?words[index]:matches.length===1&&reply.words.filter(w=>token(w)===word).length===1&&matches[0];
    if(!target||rated.some(w=>w.index===target.index))continue;
    let phone;
    for(const p of Array.isArray(item.phones)?item.phones:[]){
      if(!scoreOK(p?.score)||p.score>=(phone?.score??Infinity))continue;
      const expected=soundLabel(p.phone);
      if(expected)phone={...expected,score:p.score,heard:soundLabel(p.heard)};
    }
    rated.push({...target,score:item.score,phone});
  }
  const rank=w=>Math.min(w.score,w.phone?.score??100);
  const weak=rated.length?rated.reduce((a,b)=>rank(a)<=rank(b)?a:b):null;
  const {score,fluency,rhythm,completeness}=reply;
  const missing=indexed&&scoreOK(completeness)&&completeness<100?
    words.find(w=>!reply.words.some(item=>item.index===w.index)):null;
  return {score,fluency,rhythm,completeness,dialect,rated,weak,words,missing};
}
function assessmentRows({score,fluency,rhythm,completeness,dialect,rated,weak,words,missing},en){
  const metrics=[['SpeechSuper · '+dialect.toUpperCase(),score],[en?'Fluency':'Беглость',fluency],
    [en?'Rhythm':'Ритм',rhythm],[en?'Completeness':'Полнота',completeness]];
  const summary=metrics.filter(([,n])=>scoreOK(n)).map(([name,n])=>name+' '+Math.round(n)+'/100').join(' · ');
  if(!weak)return [practice(words,[],0,en),{kind:'score',line:summary}];
  const scores=rated.map(w=>displayWord(w.word)+' '+Math.round(w.score)).join(' · ');
  const details=[{kind:'score',line:summary},{kind:'wordScores',line:scores}];
  if(missing){
    const target=focus(words,missing);
    const line=en?'SpeechSuper could not pick out “'+displayWord(missing.word)+'” in “'+target.group+'”. Listen to the link between words.':
      'В «'+target.group+'» сервис не различил «'+displayWord(missing.word)+'». Послушай, как соединяются слова.';
    return [{kind:'practice',clip:'link',...target,line},...details];
  }
  if(rated.length===words.length&&score>=90&&(completeness==null||completeness>=95)&&
    Math.min(weak.score,weak.phone?.score??100)>=85){
    const best=rated.reduce((a,b)=>a.score>b.score?a:b);
    const word=displayWord(best.word),points=Math.round(best.score);
    const line=en?'All words came through. “'+word+'” scored '+points+'/100. You can move on.':
      'Все слова прозвучали отчётливо. За «'+word+'» — '+points+'/100. Можно идти дальше.';
    return [{kind:'plus',clip:'plus',...focus(words,best),line},...details];
  }
  const target=focus(words,weak),word=displayWord(weak.word);
  const phone=weak.phone?.score<70||weak.phone?.score<=weak.score?weak.phone:null,tip=tips[phone?.key];
  const compare=phone&&phone.score<70&&phone.heard&&phone.heard.key!==phone.key;
  const line=(en?'Practise “':'Потренируй «')+word+(en?'”':'»')+
    (phone?' · /'+phone.ipa+'/ '+Math.round(phone.score)+'/100':'')+'. '+
    (compare?(en?'SpeechSuper may have heard /':'SpeechSuper мог распознать /')+phone.heard.ipa+'/. ':'')+
    (tip?tip[en?2:1]:en?'Listen to the word on its own, then match the rhythm of the example.':
      'Произнеси слово отдельно, затем повтори в ритме образца.');
  return [{kind:phone&&phone.score<70?'sound':'practice',clip:tip?phone.key:'rhythm',...target,line},
    ...details];
}
// Only a supported, confident contrast can produce a local "sound" correction.
// A practice card is an exercise based on the text, never a diagnosis.
function feedback({track,result,error,ref,accent,turn=0,missing=[],text=''},en){
  if(result?.assessment)return assessmentRows(result.assessment,en);
  const rows=[];
  const add=(kind,ru,us,clip=kind)=>rows.push({kind,line:en?us:ru,clip});
  if(!result){
    if(error==='long')add('retry','Выбери фразу до 12 секунд и запиши её отдельно.','Choose one line of up to 12 seconds and record it separately.','long');
    else if(error==='quiet')add('retry','Голос почти не слышен. Поднеси микрофон ближе и повтори без звука образца.','I could barely hear your voice. Move closer to the microphone and repeat without the original playing.','quiet');
    else if(error==='sentence')add('retry','Для SpeechSuper введи от 2 до 36 английских слов, до 180 символов. Запиши числа словами.',
      'SpeechSuper needs 2–36 English words and up to 180 characters. Spell out numbers.','words');
    else if(error==='words'&&missing.length)add('retry',
      'В словаре нет «'+missing.join('», «')+'». Проверь написание или запиши отрывок без этих слов.',
      'I could not find “'+missing.join('”, “')+'” in the dictionary. Check the spelling or record a shorter part without those words.','words');
    else if(error==='words')add('retry','Оставь до 36 английских слов. Запиши числа словами и убери специальные символы.',
      'Use up to 36 English words. Spell out numbers and remove special symbols.','words');
    else if(error==='model')add('retry','Подробный разбор звуков не загрузился. Запись сохранена в этой вкладке. Попробуй проверить её ещё раз.',
      'The sound check could not load. Your take is still in this tab. Try checking it again.','model');
    else add('retry','Не могу уверенно различить звуки. Проверь текст под записью и повтори короткий отрывок в тишине.',
      'I could not match the recording to the text with confidence. Check the line and try again without other voices.');
    return rows;
  }
  // A previous worker may still be cached when a new version goes live.
  const words=result.words||(text.toLowerCase().replace(/[’‘]/g,"'").match(/[a-z]+(?:'[a-z]+)*/g)||[])
    .map((word,index)=>({word,index}));
  const issues=result.sounds.filter(s=>{
    if(!tips[s.expected]?.[0].split(' ').includes(s.heard))return false;
    // An American dictionary alone cannot establish a speaker's local pronunciation.
    if(!s.verified&&accent&&accent!=='US'&&['TH','DH','R','IY','IH','AE','EH','UH','UW','NG'].includes(s.expected))return false;
    return true;
  });
  if(issues.length){
    for(let i=0;i<Math.min(2,issues.length);i++){
      const s=issues[(turn+i)%issues.length];
      const at=s.at.toFixed(1),expected='/'+ipa[s.expected]+'/',heard='/'+ipa[s.heard]+'/';
      const word=displayWord(s.word),tip=tips[s.expected];
      add('sound','В «'+word+'» на '+at.replace('.',',')+' с мне послышалось '+heard+' вместо '+expected+'. '+tip[1],
        'In “'+word+'” at '+at+' s I may have heard '+heard+' instead of '+expected+'. '+tip[2],s.expected);
      Object.assign(rows.at(-1),focus(words,s),{part:s,phoneme:s.expected});
    }
  }else{
    const exercise=practice(words,result.stress,turn,en);
    if(exercise)rows.push(exercise);
  }
  const matched=result.matched.filter(w=>w.length>=2&&!rows.some(r=>r.word===w));
  if(matched.length){
    const word=matched[turn%matched.length];
    const target=focus(words,{word}),end=words[target.index]?.last;
    if(turn%2&&consonants.has(end)){
      add('plus','В конце «'+word+'» хорошо слышен звук /'+ipa[end]+'/.',
        'I could hear the final /'+ipa[end]+'/ in “'+word+'”.');
    }else add('plus','В слове «'+word+'» я различила все звуки из словаря.',
      'I could match the sounds in “'+word+'” to the target pronunciation.');
    Object.assign(rows.at(-1),target);
  }
  if(track.dur>1.1&&ref?.dur>1.1){
    const diff=track.dur-ref.dur;
    const d=Math.abs(diff).toFixed(1);
    if(Math.abs(diff)>Math.max(.35,ref.dur*.25))
      add('pace','Твоя реплика на '+d.replace('.',',')+' с '+(diff>0?'длиннее. Сократи паузы между словами.':'короче. Проверь, слышны ли окончания слов.'),
        'Your line is '+d+' seconds '+(diff>0?'longer. Try shorter pauses between words.':'shorter. Listen for the ends of words.'),diff>0?'longer':'shorter');
  }
  const ending=contour(track),native=contour(ref);
  if(ending!==null&&track.dur>.7){
    const ru=['снижается','звучит ровно','повышается'],us=['falls','stays level','rises'];
    if(native!==null&&ref.dur>.8){
      if(native!==ending)add('tone','В конце твой голос '+ru[ending+1]+', а у спикера '+ru[native+1]+'. Напой мелодию последнего слова на одном гласном.',
        'Your voice '+us[ending+1]+' at the end. The speaker’s voice '+us[native+1]+'. Try humming the pitch of the last word.','different');
      else if(!matched.length)add('plus','В конце твой голос '+ru[ending+1]+', как у спикера.',
        'Your voice '+us[ending+1]+' at the end, just like the speaker’s.','melody');
    }else add('tone','На последних слогах твой голос '+ru[ending+1]+'.',
      'Your voice '+us[ending+1]+' at the end.',['down','flat','up'][ending+1]);
  }
  if(!rows.length)add('note','Сравни, как звучит последний слог у тебя и в образце.',
    'Compare the final syllable in your recording and in the original.');
  return rows;
}
const titles={
  score:['Оценка записи','Recording score'],wordScores:['Слова · из 100','Words · out of 100'],
  plus:['Что получилось','What went well'],sound:['Сравни на слух','Listen closely'],
  stress:['Ударение','Word stress'],pace:['Темп','Pace'],tone:['Интонация','Intonation'],
  duration:['Длительность','Timing'],retry:['Попробуй ещё раз','Try again'],note:['Звуки','Sounds'],practice:['Для тренировки','Practice']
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
  if(stage==='speechsuper')return en?'Checking with SpeechSuper…':'Проверяю в SpeechSuper…';
  if(stage==='download'){
    const amount=Math.round(info.loaded/1e6),total=Math.round(info.total/1e6);
    return en?'Downloading sound model · '+amount+' of '+total+' MB':'Загружаю модель · '+amount+' из '+total+' МБ';
  }
  if(stage==='dictionary')return en?'Preparing the dictionary…':'Готовлю словарь…';
  if(stage==='load')return en?'Starting the sound model…':'Запускаю модель…';
  if(stage==='analyse')return en?'Comparing individual sounds…':'Сравниваю отдельные звуки…';
  return en?'Measuring your voice…':'Анализирую запись…';
}
// Never automatically resubmit an assessment, even after a failed request,
// a text edit or a switch back to an earlier take.
const submitted=new WeakSet(),cache=new WeakMap(),attempts=new WeakMap();
function voiceSamples(audio){
  const samples=audio.getChannelData(0).slice();
  const channels=audio.numberOfChannels;
  for(let ch=1;ch<channels;ch++){
    const channel=audio.getChannelData(ch);
    for(let i=0;i<samples.length;i++)samples[i]+=channel[i];
  }
  if(channels>1)for(let i=0;i<samples.length;i++)samples[i]/=channels;
  return samples;
}
function audible(samples){
  if(samples.length<5600||samples.length>192000)return false;
  const mean=samples.reduce((sum,x)=>sum+x,0)/samples.length;
  const variance=samples.reduce((sum,x)=>sum+(x-mean)**2,0)/samples.length;
  return Number.isFinite(variance)&&variance>.003**2;
}
async function assess(blob,text,dialect,samples,words){
  if(submitted.has(blob))return;
  submitted.add(blob);
  const controller=new AbortController(),cancel=()=>controller.abort();
  window.addEventListener('pagehide',cancel,{once:true});
  try{
    const result=await window.SM.pronunciationCheck({action:'assess',text,dialect,consent:true,samples},controller.signal);
    return assessment(result,words,dialect);
  }catch{return null}
  finally{window.removeEventListener('pagehide',cancel)}
}
function attach(el,blob,phrase,{take,player}={}){
  if(!el||!blob)return;
  ShadowReview.stop();
  ShadowReview.remove(el);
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
  const lang=find('select'),info=find('small');
  const current=()=>el.contains(form)&&el.isConnected&&(!player||!player.dead&&player.take===take);
  let en=player?.tutor?.lang==='en',busy=false,report=cache.get(blob),reviewing=false;
  lang.hidden=!!player&&!player.speech&&player.mode!==5;
  input.value=take?.draft??report?.text??phrase??'';
  if(report?.text!==input.value.trim())report=null;
  const loading=find('.sh-loading'),bar=find('progress');
  let provider,consent,us,remaining;
  async function offerAssessment(){
    if(typeof window.SM?.pronunciationCheck!=='function'||submitted.has(blob))return;
    let status;
    try{status=await window.SM.pronunciationCheck({action:'status'})}catch{return}
    if(status?.enabled!==true||!current()||submitted.has(blob))return;
    if(status.pilot&&Number.isInteger(status.remaining))remaining=status.remaining;
    provider=document.createElement('fieldset');
    provider.className='sh-speechsuper';
    provider.innerHTML='<label><input type="checkbox" autocomplete="off"><span></span></label>'+
      '<a href="https://www.speechsuper.com/privacy.html" target="_blank" rel="noopener noreferrer"></a>'+
      '<div><span></span><label><input type="radio" name="sh-dialect" value="uk" checked>UK</label>'+
      '<label><input type="radio" name="sh-dialect" value="us">US</label></div>';
    consent=provider.querySelector('input');
    consent.checked=false;
    us=provider.querySelector('[value=us]');
    consent.onchange=label;
    info.after(provider);
    label();
  }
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
    if(provider){
      provider.disabled=busy;
      provider.hidden=submitted.has(blob);
      provider.querySelector('label span').textContent=en?
        'I agree to send this recording and text through the platform to SpeechSuper for one pronunciation check.':
        'Разрешаю отправить эту запись и текст через платформу в SpeechSuper для одной проверки произношения.';
      provider.querySelector('a').textContent=en?'Privacy policy':'Конфиденциальность';
      provider.querySelector(':scope > div > span').textContent=(remaining!=null?(en?'Checks left · ':'Осталось проверок · ')+remaining+' · ':'')+
        (en?'Target pronunciation':'Вариант произношения');
    }
    if(report?.fallback)info.textContent=en?
      'SpeechSuper is unavailable. Switched to the on-device check with a US dictionary. First download about 137 MB.':
      'SpeechSuper недоступен. Переключились на проверку на устройстве по американскому словарю. Первая загрузка около 137 МБ.';
    else if(report?.result?.assessment||report?.progress?.stage==='speechsuper'||consent?.checked&&!provider.hidden)
      info.textContent=en?'SpeechSuper · 2–36 English words, up to 12 seconds. For voice examples the platform uses up to five words.':
        'SpeechSuper · 2–36 английских слов, до 12 секунд. Для озвучки примера платформа использует до пяти слов.';
    else info.textContent=en?
      'Up to 12 seconds. Your recording is analysed on this device using a US dictionary. For voice examples, the platform receives up to five practice words without your audio. First download about 137 MB.':
      'До 12 секунд. Запись проверяется на устройстве по американскому словарю. Для озвучки платформа получает до пяти слов упражнения без записи голоса. Первая загрузка около 137 МБ.';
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
    if(reviewing&&!busy){
      ShadowReview.show(box,rows,en,player,{auto,text:report.result?report.text:''});
      const privacy=find('.sh-feedback-privacy');
      if(privacy&&report.result?.assessment)privacy.textContent=en?
        'SpeechSuper assessed this recording. Asya models the practice words.':
        'Запись проверил SpeechSuper. Ася показывает, как произнести слова.';
      else if(privacy&&report.fallback)privacy.textContent=en?
        'SpeechSuper was unavailable. This check ran on your device.':
        'SpeechSuper недоступен. Проверка выполнена на устройстве.';
    }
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
    const dialect=consent?.checked&&!submitted.has(blob)?(us.checked?'us':'uk'):null;
    ShadowReview.unlock?.();
    player?.stop();reviewing=true;
    if(report?.text===text&&!report.error&&!dialect){render(true);return}
    const data={text,pending:true,accent:player?.item?.accent};
    cache.set(blob,data);
    follow(data);
    try{
      const words=dialect&&sentence(text);
      if(dialect&&!words){
        data.error='sentence';
        return;
      }
      // Reuse one offline decode for both pitch and phonemes. No speaker
      // initialization should delay a check or contend with the microphone.
      const context=new OfflineAudioContext(1,16000,16000);
      const audio=await context.decodeAudioData(await blob.arrayBuffer());
      const track=await VL.analyse(audio);
      data.track=track;
      if(track.rawDur>(dialect?12:12.1))data.error='long';
      else if(!(track.voiced>=.12&&track.rawDur>=.35))data.error='quiet';
      else{
        if(take?.reference&&text===phrase)data.ref=take.reference;
        data.refresh(false);
        const samples=dialect?voiceSamples(audio):audio.getChannelData(0).slice();
        if(dialect){
          if(audio.sampleRate!==16000||!audible(samples)||take?.quiet){data.error='quiet';return}
          if(!current()||!consent.checked){data.error='cancelled';return}
          data.progress={stage:'speechsuper'};
          const pending=assess(blob,text,dialect,samples,words);
          data.refresh(false);
          const result=await pending;
          if(result){data.result={assessment:result};return}
          data.fallback=true;
          data.progress=null;
          data.refresh(false);
        }
        const referenceSamples=await referenceForCheck(context,player,take,text===phrase);
        Object.assign(data,await run(samples,text,referenceSamples,progress=>{
          data.progress=progress;
          data.refresh(true);
        }));
        if(take?.reference&&text===phrase)data.ref=take.reference;
      }
    }catch{data.error='model'}
    finally{
      if(data.result&&current()&&report===data){
        data.turn=attempts.get(el)||0;
        attempts.set(el,data.turn+1);
      }
      data.pending=false;
      data.refresh(false,true);
      delete data.refresh;
    }
  };
  offerAssessment();
  if(report?.pending){follow(report);return}
  render();
}
window.ShadowCoach={attach,feedback,warm};
})();
