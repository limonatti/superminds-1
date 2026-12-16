/* Original scripts. Pipe boundaries are spoken as separate utterances. */
(function(root) {
'use strict';
const levels = {
  A1:['Beginner','Короткие фразы, медленная речь'],
  A2:['Elementary','Диалоги на каждый день и в поездках'],
  B1:['Intermediate','Живая разговорная речь'],
  B2:['Upper-Intermediate','Интервью, подкасты и актуальные темы'],
  C1:['Advanced','Дискуссии, академическая речь и IELTS'],
  C2:['Proficiency','Наука, общество и разные акценты']
};
const goals = ['General English','Everyday English','Travel English','Academic English','IELTS','ЕГЭ / ОГЭ'];
const accents = {GB:'Британский',Cockney:'Кокни · Лондон',Scotland:'Шотландский',Liverpool:'Ливерпульский',
  Yorkshire:'Йоркширский',IE:'Ирландский',US:'Американский',AU:'Австралийский',NG:'Нигерийский',mix:'Разные акценты'};
const british = ['GB','Cockney','Scotland','Liverpool','Yorkshire'];
const matchesAccent = (item,key)=>!key||item.accent===key||key==='GB'&&british.includes(item.accent);
const language = key=>'en-'+(british.includes(key)||key==='mix'?'GB':key);
const modes = [
  ['Listen & Understand','Дослушай до конца. Какую главную мысль ты услышал?'],
  ['Listen & Repeat','После каждой фразы будет пауза. Повтори её вслух, сохраняя ритм.'],
  ['Shadowing with Transcript','Говори почти одновременно с диктором. Следи за выделенной строкой.'],
  ['Shadowing without Transcript','Закрой текст и повторяй за голосом с небольшим отставанием.'],
  ['Record & Compare','Выбери отрывок, прослушай его и запиши свою версию. Сравни обе записи.'],
  ['Independent Speaking','Ответь своими словами без подсказок. Запиши ответ и прослушай его.']
];
const stages = [
  ['Listening',0],['Vocabulary & Pronunciation',1],['Shadowing',2],
  ['Recording & Comparison',4],['Independent Speaking',5]
];
const minutes = [5,10,15,20,30];
function plan(n) {
  const part = n * 10;
  return stages.map(([name,mode],i)=>({name,mode,seconds:i===2 ? part*2 : part}));
}
const scripts = [];
function add(id,level,accent,topic,targets,title,prompt,body,...pairs) {
  const lines=body.split('|');
  const seconds=Math.round(body.split(/\s+|\|/).length*60/({A1:78,A2:95,B1:125,B2:140,C1:150,C2:165}[level])+lines.length*.35);
  scripts.push({id,level,accent,topic,goals:targets.map(i=>goals[i]),title,prompt,lines,seconds,
    pairs:pairs.map(p=>p.split('=')),source:'English with Asya',kind:'speech'});
}
add('bakery','A1','GB','Быт',[0,1,2],'At the bakery','Order two things for breakfast.',
  'Good morning!|Can I help you?|Two rolls, please.|Anything else?|Yes, a small tea.|Milk or lemon?|Lemon, please.|Here you are.',
  'Anything else?=Что-нибудь ещё?','Here you are.=Вот, держите.');
add('keys','A1','US','Дом',[0,1],'Where are my keys?','Name three things in your room. Where are they?',
  'Where are my keys?|Look on the desk.|They are not there.|Try your coat.|Oh, here they are!|In my pocket.|Thanks, Mom!',
  'on the desk=на столе','in my pocket=в моём кармане');
add('new-class','A1','GB','Учёба',[0,1,5],'My first class','Introduce yourself to a new classmate.',
  "Hi, I'm Max.|What's your name?|I'm Mia.|Nice to meet you.|Is this your first class?|Yes, it is.|Let's sit together.",
  'Nice to meet you.=Приятно познакомиться.','sit together=сидеть вместе');
add('last-train','A2','GB','Путешествия',[0,2,5],'The last train','Ask about a train to another city.',
  'Excuse me, is this the train to York?|No, you need platform four.|What time does it leave?|At half past six.|Can I buy a ticket here?|Yes, use the machine by the stairs.|Thank you. I still have ten minutes!',
  'half past six=половина седьмого','by the stairs=у лестницы');
add('bags','A2','US','Путешествия',[1,2],'An early check-in','Ask a hotel clerk to look after your bags.',
  "Hi, I have a room here for two nights.|Can I check in now?|Your room isn't ready yet.|Can we leave our bags here?|Sure. I'll give you a ticket.|Great! Is there a café nearby?|There's one just across the street.",
  'check in=зарегистрироваться','across the street=через дорогу');
add('picnic','A2','AU','Быт',[0,1,5],'A picnic by the lake','Invite a friend to spend Sunday outdoors.',
  "Are you free on Sunday?|Yes. What do you want to do?|Let's have a picnic by the lake.|Good idea. What can I bring?|Some fruit and a bottle of water.|OK. I'll bring a blanket too.|See you at eleven!",
  'Are you free=Ты свободен','bring a blanket=принести плед');
add('rain-check','B1','US','Общение',[0,1,5],'Can we make it Friday?','Change your plans politely and suggest a new time.',
  "Hey, are we still on for tonight?|Actually, something's come up at work.|I was going to call you on my way home.|No worries. Can we make it Friday instead?|That works for me, as long as we meet after seven.|Deal. I'll book a table near your office.",
  'something’s come up=кое-что случилось','as long as=при условии, что');
add('detour','B1','GB','Путешествия',[0,2,5],'The wrong bus','Tell a story about a mistake that turned out well.',
  "I got on the wrong bus on my first day in Bristol.|By the time I noticed, we were miles from the centre.|I asked the driver where to get off.|He pointed to a path along the river.|I ended up walking all the way back.|Honestly, that walk was the best part of my trip.",
  'get off=выходить из транспорта','end up doing something=в итоге сделать что-либо');
add('school-club','B1','GB','Учёба',[0,5],'Starting a film club','Explain what students can learn from a school club.',
  "Our school film club started with just three friends and a laptop.|At first, all we did was watch short films.|Then someone suggested making our own.|We borrowed a camera and took turns directing.|The sound was terrible, but we got better with practice.|Now we show a new film every month.",
  'take turns=делать по очереди','with practice=с практикой');
add('remote','B2','US','Работа',[0,4,5],'The quiet office','Should everyone work from home two days a week? Give a counterargument.',
  "Welcome back to Work in Progress. Today we're talking about quiet offices.|Maya, what happened when your team moved online?|We got more done, at least on paper.|But it took new colleagues much longer to find their feet.|How did you deal with that?|We tried an open video call twice a week, with no agenda.|Oddly enough, people mostly used it to ask tiny questions they'd been putting off.",
  'on paper=на бумаге','find their feet=освоиться','put off=откладывать');
add('library','B2','GB','Общество',[0,3,4],'A library of things','Describe a service your neighbourhood could share.',
  "Why would a library lend you a drill?|Well, most of us only need one for a few minutes a year.|So we set aside a shelf for tools and waited to see what happened.|Within a week, every single item was out on loan.|The surprise wasn't the demand for tools.|It was the number of neighbours who offered to teach each other how to use them.",
  'set aside=выделить','out on loan=выдано во временное пользование');
add('tourism','B2','AU','Путешествия',[0,2,4,5],'A different kind of tour','Recommend an unusual experience to someone visiting your town.',
  "When I became a guide, I thought visitors wanted a list of landmarks.|Then a guest asked where I bought my groceries.|We spent the rest of the morning at a local market.|She still writes to the woman who sold us peaches.|These days, I leave room in every tour for a detour.|It takes a bit of nerve to give up control, but it pays off.",
  'leave room for=оставить место для','pay off=окупаться');
add('urban-heat','C1','GB','Наука',[0,3,4],'Who gets the shade?','IELTS Part 3. How should governments decide where to invest in urban green spaces?',
  "Is planting more trees enough to cool a city?|That depends on where we put them and whose journeys we consider.|An average temperature across a district can conceal considerable variation at street level.|A shaded park is of limited use to commuters waiting at an exposed bus stop.|We should therefore map pedestrian routes alongside temperature readings.|That would allow planners to target the places where shade is most urgently needed.",
  'conceal considerable variation=скрывать существенные различия','of limited use=малополезный','at street level=на уровне улицы');
add('lecture','C1','US','Учёба',[3,4,5],'The case for uncertainty','Compare the benefits and drawbacks of letting students design their own experiments.',
  "In a conventional lab class, students often know what result to expect.|When the experiment fails, they tend to blame their technique.|Suppose we removed the answer from the worksheet.|Students would have to distinguish between a faulty instrument and a flawed assumption.|The process might take longer, yet the discussion would reveal far more about their reasoning.|The challenge is to assess the quality of that reasoning consistently.",
  'flawed assumption=ошибочное предположение','distinguish between=различать');
add('mobility','C1','AU','Общество',[0,3,4],'The price of convenience','Should cities charge drivers for entering busy areas? Weigh up two perspectives.',
  "You’ve argued that a congestion charge could be unfair. On what grounds?|Consider a nurse whose shift begins before the first train arrives.|She has little scope to change her behaviour in response to a price signal.|Would you rule out the policy altogether?|No. I would earmark the proceeds for early morning services and review the exemptions annually.|That way, people would have a viable alternative before the charge took effect.",
  'rule out=исключать','earmark the proceeds=направить поступления на конкретную цель','a viable alternative=реальная альтернатива');
add('causality','C2','US','Наука',[0,3,4],'When a correlation disappears','Challenge a causal claim. What evidence could persuade a sceptical audience?',
  "The association was striking until we stratified the sample by age.|Within each cohort, the apparent effect dwindled to almost nothing.|So the headline finding was an artefact of the way the data had been pooled?|Quite possibly, although that interpretation hinges on whether age preceded the exposure in question.|What troubles me more is the temptation to treat a statistical adjustment as a substitute for a defensible account of causation.",
  'stratify the sample=разделить выборку на группы','hinge on=зависеть от','in question=о котором идёт речь');
add('archives','C2','GB','Общество',[0,3],'Whose silence is on record?','Defend a method for reconstructing voices missing from public records.',
  "When historians speak of a gap in the archive, the metaphor is deceptively reassuring.|It suggests that somewhere a misplaced document is waiting to be retrieved.|What if the exchange in question was never deemed worthy of a written record?|In that case, a painstaking inventory of surviving papers may simply reproduce the priorities of those who commissioned them.|Oral testimony can unsettle that hierarchy, provided we remain alert to the circumstances in which it was elicited.",
  'deceptively reassuring=обманчиво успокаивающий','deem worthy of=считать достойным','oral testimony=устное свидетельство');
add('reefs','C2','AU','Наука',[0,3],'A moving baseline','Explain how a shifting baseline could change a conservation target.',
  "Ask three generations of divers what constitutes a healthy reef and you may get three irreconcilable answers.|Each takes the seascape of their formative years as the benchmark against which subsequent losses are gauged.|That makes for a particularly insidious form of collective amnesia.|By the time a restoration target commands broad support, it may already enshrine a substantially impoverished ecosystem.|How, then, should we reconcile lived experience with fragmentary historical evidence?",
  'formative years=годы становления','gauge losses=оценивать потери','command broad support=пользоваться широкой поддержкой');

const sources = [
  ['BBC Learning English','https://www.bbc.co.uk/learningenglish','6 Minute English','6-minute-english/id262026947'],
  ['BBC Radio 4','https://www.bbc.co.uk/programmes/b015sqc7','The Life Scientific','the-life-scientific/id469912037'],
  ['British Council LearnEnglish','https://learnenglish.britishcouncil.org/skills/listening','Аудирование A1–C1'],
  ['TED Talks','https://www.ted.com/talks','Выступления и дискуссии'],
  ['VOA Learning English','https://learningenglish.voanews.com/podcasts','Аудио и видео из RSS'],
  ['YouGlish','https://youglish.com/','Примеры произношения']
];
const tracks=typeof module==='undefined'?root.ShadowVoa||{}:require('./voa-index');
const shows = {
  '3619':['B1','Общение','video','English in a Minute',[0,1,5]],
  '4716':['B2','Учёба','video','Everyday Grammar TV',[0,5]],
  '5535':['B1','Учёба','audio','Ask a Teacher',[0,1,5]],
  '4456':['B2','Учёба','audio','Everyday Grammar',[0,3,4,5]]
};
function episode(row) {
  if (!row || !Object.hasOwn(shows,row.zone) || !/^voa-\d+$/.test(row.id) ||
      typeof row.title!=='string'||!Number.isInteger(row.seconds)||row.seconds<10||row.seconds>1800) return null;
  const [level,topic,kind,show,targets]=shows[row.zone];
  const allowed=kind==='video' ? /^https:\/\/voa-video-ns\.akamaized\.net\/pangeavideo\/[\w./-]+\.mp4(?:\?cb=\w+)?$/ :
    /^https:\/\/voa-audio\.voanews\.eu\/vle\/[\w./-]+\.mp3$/;
  if (!allowed.test(row.url)) return null;
  const track=tracks[row.id];
  const captioned=kind==='video'&&track&&row.url.split('?')[0].endsWith('/'+track[0]);
  const title=row.title.replace(/^(English in a Minute|Everyday Grammar(?: Video| TV)?):\s*/i,'').replace(/ - \w+ \d+, \d{4}$/,'').trim();
  return {id:row.id,title,kind,show,level,topic,accent:'US',seconds:captioned?track[2]:row.seconds,
    captions:captioned?'shadowing/voa-cc/'+row.id+'.vtt?v='+track[1]:undefined,goals:targets.map(i=>goals[i]),
    url:row.url,link:'https://learningenglish.voanews.com/a/'+row.id.slice(4)+'.html',
    source:'VOA Learning English',prompt:'Explain the main idea in your own words. Give an example from your life.',
    pairs:[],lines:[],rss:{id:row.id,zone:row.zone,title:row.title,seconds:row.seconds,url:row.url}};
}
const stamp=t=>t.replace(',','.').split(':').reduce((a,b)=>a*60+Number(b),0);
// Keep voice labels outside the words sent to the vocabulary and pronunciation tools.
function speakerLine(raw){
  const voice=raw.match(/^\s*<v(?:\.[^\s>]+)?\s+([^>]{1,60})>/i);
  const text=raw.replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
  const name=!voice&&text.match(/^(?:\[([\p{L}\d .’'-]{1,50})\]|([\p{L}][\p{L}\d .’'-]{0,48}):)\s+(.+)$/u);
  const speaker=(voice?.[1]||name?.[1]||name?.[2]||'').trim();
  return speaker?{speaker,line:name?.[3]||text}:{line:text};
}
function subtitles(text,names=false) {
  return text.trim().replace(/\r/g,'').split(/\n\s*\n/).flatMap(block=>{
    const m=block.match(/^(?:\d+\n)?([\d:.,]+)\s+-->\s+([\d:.,]+)[^\n]*\n([\s\S]+)/m);
    if(!m)return [];
    const a=stamp(m[1]),b=stamp(m[2]);
    const body=names?speakerLine(m[3]):{line:m[3].replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim()};
    return a>=0 && b>a && b<86400 && body.line ? [{a,b,...body}] : [];
  }).sort((a,b)=>a.a-b.a);
}
// A personal script can be pasted with start times, or timed in the original player.
function dialogue(text,end){
  if(text.includes('-->'))return subtitles(text,true);
  const lines=text.trim().split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  if(!lines.length||lines.length>2500)return [];
  const rows=lines.map(raw=>{
    const m=raw.match(/^\[?((?:\d{1,2}:)?\d{1,3}:[0-5]\d(?:[.,]\d{1,3})?)\]?\s+(.+)$/);
    return m?{a:stamp(m[1]),...speakerLine(m[2])}:speakerLine(raw);
  });
  if(rows.some(c=>!c.line||c.line.length>640))return [];
  if(rows.every(c=>c.a==null))return rows;
  return rows.map((c,i)=>({...c,b:rows[i+1]?.a??Math.min(end,c.a+5)}));
}
function choose(items,records,day) {
  const played=new Set(Object.values(records).filter(r=>r?.day===day).map(r=>r.item));
  const fresh=items.filter(i=>!played.has(i.id));
  const list=fresh.length?fresh:items;
  return list[Math.floor(Date.parse(day)/86400000)%list.length];
}
const api={levels,goals,accents,language,matchesAccent,modes,minutes,plan,scripts,sources,episode,subtitles,dialogue,choose};
if(typeof module!=='undefined')module.exports=api;
else root.ShadowLibrary=api;
})(globalThis);
