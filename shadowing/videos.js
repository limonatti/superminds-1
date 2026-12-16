/* Official YouTube embeds only. The questions and study vocabulary are our own.
   The CEFR levels describe the exercise. No YouTube caption text is stored. */
(function(root){
'use strict';
const L=typeof module==='undefined'?root.ShadowLibrary:require('./library');
const videos=[];
// Publisher-hosted reading versions. These links do not confer reuse rights.
const transcripts={
  zY24s2P1RRM:'https://www.wired.com/video/watch/autocomplete-interviews-margot-robbie-saoirse-ronan-answer-the-web-s-most-searched-questions#:~:text=Transcript',
  asrGCMGSmY0:'https://www.vogue.com/video/watch/73-questions-dua-lipa#:~:text=Transcript'
};
const names={
  'Zendaya':'Зендея Зендая Зендайя','Tom Holland':'Том Холланд Том Холанд','Jacob Batalon':'Джейкоб Баталон',
  'Daniel Radcliffe':'Дэниел Рэдклифф Дэниэл Рэдклифф','Emma Stone':'Эмма Стоун',
  'Adele':'Адель','Taylor Swift':'Тейлор Свифт','Margot Robbie':'Марго Робби','Saoirse Ronan':'Сирша Ронан',
  'Michael Caine':'Майкл Кейн Майкл Кэйн','Olivia Colman':'Оливия Колман','James McAvoy':'Джеймс Макэвой Джеймс МакЭвой',
  'Benedict Cumberbatch':'Бенедикт Камбербэтч Бенедикт Камбербетч','Emma Watson':'Эмма Уотсон Эмма Ватсон',
  'Selena Gomez':'Селена Гомес','Dua Lipa':'Дуа Липа','Tom Hardy':'Том Харди','Riz Ahmed':'Риз Ахмед',
  'Idris Elba':'Идрис Эльба','Sophie Turner':'Софи Тёрнер','Tom Hiddleston':'Том Хиддлстон',
  'Alexander Skarsgård':'Александр Скарсгард','Jessica Chastain':'Джессика Честейн','Erik Singer':'Эрик Сингер'
};
function add(yt,seconds,level,accent,source,show,title,topic,goals,prompt,pairs,speakers=[]){
  videos.push({id:'yt-'+yt,yt,kind:'youtube',transcript:transcripts[yt],link:'https://www.youtube.com/watch?v='+yt,
    poster:'https://i.ytimg.com/vi/'+yt+'/hqdefault.jpg',seconds,level,accent,source,show,title,topic,
    goals:goals.map(n=>L.goals[n]),prompt,pairs,lines:[],speakers,aliases:speakers.map(n=>names[n]).join(' ')});
}
const bbc='BBC Learning English',easy='Real Easy English',six='6 Minute English';
function interview(yt,seconds,level,accent,people,prompt,pairs,part=''){
  const speakers=people.split('|'),solo=speakers.length===1;
  add(yt,seconds,level,accent,solo?'Vogue':'WIRED',solo?'73 Questions':'Autocomplete Interview',
      speakers.join(' · ')+part,'Интервью',[0,1,4],prompt,pairs,speakers);
}
add('I_tRSrPru94',158,'A1','GB',bbc,'Easy English Conversations','How to introduce yourself','Общение',[0,1,2,5],
  'Introduce yourself to a new classmate. Ask them one question.',[['nice to meet you','приятно познакомиться'],['first name','имя']]);
interview('MGO4_8YRKro',732,'B2','US','Zendaya','Which three questions would you ask an actor about growing up in public?',
  [['grow up','взрослеть'],['in the spotlight','в центре внимания']]);
add('YAsDeXcYyTg',408,'B1','GB',bbc,six,'Scared to speak English?','Общение',[0,1,4,5],
  'How would you help a friend who is nervous about speaking English?', [['speak up','высказаться'],['build confidence','обрести уверенность']]);
interview('CA-e5eWB7eg',660,'C1','mix','Tom Holland|Zendaya|Jacob Batalon','Describe how friends can keep a fast conversation going without interrupting each other.',
  [['take turns','говорить по очереди'],['jump in','вступить в разговор']]);
add('JgB6-RWnV9M',302,'A2','GB',bbc,easy,'Talking about travel','Путешествия',[0,1,2,5],
  'How do you get to work or school? Describe the journey.',[['get around','передвигаться'],['on foot','пешком']]);
interview('544DTGHIBM0',1109,'C1','GB','Adele','Give a short tour of your home. What does your favourite room say about you?',
  [['show someone around','провести экскурсию'],['feel at home','чувствовать себя как дома']]);
interview('juJdwItGr2w',382,'B2','GB','Daniel Radcliffe','Imagine you have just finished a film. Tell a friend about a day on set.',
  [['on set','на съёмочной площадке'],['play a role','сыграть роль']]);
add('4C4wlOAscvY',344,'A2','GB',bbc,easy,'Talking about food','Быт',[0,1,2,5],
  'Describe a meal you like. What makes it special?', [['eat out','есть вне дома'],['a home-cooked meal','домашняя еда']]);
interview('N8HqyuLBqnU',556,'B2','US','Emma Stone','What makes a quick answer memorable? Give three short answers about your hobbies.',
  [['off the top of my head','первое, что приходит в голову'],['go for a walk','пойти гулять']]);
add('9ifQ3xRz4hM',423,'B1','GB',bbc,six,'Learning multiple languages','Учёба',[0,3,4,5],
  'Would you learn two languages at once? Give a reason and an example.',[['pick up a language','освоить язык'],['switch between','переключаться между']]);
interview('XnbCSboujF4',582,'B2','US','Taylor Swift','Talk about a song that reminds you of a place. How does it make you feel?',
  [['write lyrics','писать текст песни'],['remind me of','напоминать мне о']]);
interview('zY24s2P1RRM',320,'C1','mix','Margot Robbie|Saoirse Ronan','How would you explain the pronunciation of your name to someone from another country?',
  [['spell it out','произнести по буквам'],['be named after','быть названным в честь']]);
add('N2StxicQois',368,'A2','GB',bbc,easy,'Talking about holidays','Путешествия',[0,1,2,5],
  'Tell a friend about your last holiday. Where did you stay?', [['take time off','взять выходные'],['go abroad','поехать за границу']]);
interview('iuOYz8zt9J4',825,'C2','mix','Tom Holland|Zendaya|Jacob Batalon','Pick a joke. Explain how timing and tone change what the words mean.',
  [['keep a straight face','сохранять серьёзное выражение лица'],['play along','подыграть']], ' · Part 2');
add('6Dubwx8_FCQ',375,'B2','GB',bbc,six,'Which cooking oil is the best?','Наука',[0,3,4,5],
  'What evidence would you look for before changing your diet?', [['weigh up','взвесить'],['make a choice','сделать выбор']]);

// Public embeds selected from the publishers' channels. Only study prompts, not transcripts.
function screen(yt,seconds,level,accent,source,show,who,headline,prompt,pairs,topic='Интервью'){
  const people=who.split('|');
  add(yt,seconds,level,accent,source,show,people.length>2?headline:people.join(' & ')+' · '+headline,
    topic,[0,1,4],prompt,pairs,people);
}
const accentTopic='Акценты',vf='Vanity Fair',bbcTV='BBC';
screen('XBjp1oEZcwU',141,'B2','Cockney','The New York Times','TimesTalks','Michael Caine','A Cockney accent in the movies',
  'When can an accent change how people see a character? Give an example.',[['class barriers','классовые барьеры'],['stand out','выделяться']],accentTopic);
screen('Hwstj9FJHGg',225,'B2','IE','The Late Show','Stephen Colbert','Saoirse Ronan','Teaching an Irish accent',
  'Teach a friend to say the name of a place where you grew up.',[['say it out loud','сказать вслух'],['give it a go','попробовать']],accentTopic);
screen('gIeb4WI-dwM',108,'B2','Scotland','The Graham Norton Show','On the sofa','James McAvoy|Jessica Chastain','A Scottish phrase',
  'Choose a local saying. Explain when you would use it.',[['figure out','понять'],['a local saying','местная поговорка']],accentTopic);
screen('qNZIJmEZ91g',232,'B2','AU',vf,'Slang School','Margot Robbie','Australian slang',
  'Describe a situation where you could use a new Australian expression.',[['short for','сокращение от'],['hang out','проводить время вместе']],accentTopic);
screen('72aq9E7cCEY',107,'B2','GB',bbcTV,'The Graham Norton Show','Benedict Cumberbatch','Demanding co-stars',
  'What makes a scene hard to film? Tell a short story using a change in tone.',[['work alongside','работать вместе с'],['keep up with','успевать за']]);
screen('7oeNELlEQjM',270,'C1','GB',vf,'Slang School','Tom Hardy|Riz Ahmed','British slang',
  'Explain one informal expression in everyday English. Who would you use it with?', [['sound natural','звучать естественно'],['get the hang of','освоиться с чем-либо']],accentTopic);
screen('OHXjxWaQs9o',328,'B2','GB',bbcTV,'Adele at the BBC','Adele','Meeting her doubles',
  'Tell the story as one of the people who met Adele. When did you start to suspect something?', [['in disguise','под чужим обличьем'],['give the game away','выдать секрет']]);
screen('aLJMEs_9ZZE',263,'B1','GB','Vogue','In The Bag','Emma Watson','What’s in her bag?',
  'Choose three things from your bag. What do you use each one for?', [['carry around','носить с собой'],['just in case','на всякий случай']]);
screen('0H5GIju91hk',195,'B2','GB',bbcTV,'BAFTA','Olivia Colman','An acceptance speech',
  'Give a 30-second speech to thank someone who helped you.', [['be grateful for','быть благодарным за'],['mean a lot to me','много для меня значить']]);
screen('c4zupuXPjos',66,'C1','Scotland','The Jonathan Ross Show','In character','James McAvoy','A Scottish Professor Xavier',
  'Describe what can change when a character speaks with a different accent.', [['stay in character','оставаться в образе'],['put on an accent','имитировать акцент']],accentTopic);
screen('BKiTop0Nlk0',84,'B2','AU',bbcTV,'The Graham Norton Show','Margot Robbie','Too Australian?',
  'Have you ever changed the way you speak for a particular audience?', [['tone it down','смягчить'],['fit in','вписаться в коллектив']],accentTopic);
screen('NvDvESEXcgE',1001,'C2','mix','WIRED','Technique Critique','Erik Singer','32 screen accents',
  'Compare two actors’ approaches. Pick out a difference in rhythm and a difference in vowels.', [['vowel sound','гласный звук'],['subtle distinction','тонкое различие']],accentTopic);
screen('NPTIhu4OOAw',656,'C1','GB','BAFTA Guru','On Acting','Benedict Cumberbatch','Auditioning for Sherlock',
  'How would you prepare to play a character everyone already knows?', [['audition for a role','пробоваться на роль'],['live up to expectations','оправдать ожидания']]);
screen('Q2dkK_oNvyk',1015,'C1','GB','BAFTA Guru','On Acting','Tom Hiddleston','The work of an actor',
  'Which part of preparing for a role would challenge you the most?', [['bring to life','оживить'],['draw on experience','опираться на опыт']]);
screen('ubNmT8FzHLo',621,'B2','GB','WIRED','Autocomplete Interview','Daniel Radcliffe','Questions from the web',
  'Pick a question about Daniel. Give your own answer, then ask a follow-up question.', [['as far as I know','насколько я знаю'],['find out','узнать']]);
screen('zQZAIhP0H2A',1029,'C1','GB','WIRED','Autocomplete Interview','Daniel Radcliffe','More questions from the web',
  'How would you handle an unexpected question in an interview?', [['catch off guard','застать врасплох'],['think on your feet','быстро соображать']]);
interview('_GFkHA5EZdE',461,'B2','US','Selena Gomez','Make up three questions about music and answer each in one sentence.',
  [['go on tour','отправиться в тур'],['look forward to','ждать с нетерпением']]);
interview('asrGCMGSmY0',809,'C1','GB','Dua Lipa','Describe your perfect day on the road in under a minute.',
  [['be on the road','быть в разъездах'],['make time for','найти время на']]);
screen('yA79KYMLUpI',470,'B2','GB','Vogue','In The Bag','Emma Watson','Inside a backpack',
  'Compare your travel essentials with Emma’s. What would you leave at home?', [['pack light','путешествовать налегке'],['come in handy','пригодиться']]);
screen('ob-KN-uRkB0',927,'C1','mix','BAFTA','Early career','Olivia Colman|Alexander Skarsgård','Looking back',
  'How do you feel when you see your early work? Compare then and now.', [['look back on','вспоминать'],['get a break','получить шанс']]);
screen('bqQHloZVugY',602,'C2','GB',vf,'Slang School','Idris Elba|Sophie Turner|Tom Hardy','Idris Elba, Sophie Turner & Tom Hardy · British slang',
  'How do expressions change across regions? Give a formal alternative to one example.', [['informal speech','неформальная речь'],['get the point across','донести мысль']],accentTopic);
add('FELS5g6b1Tk',301,'A1','US','VOA','Let’s Learn English','Welcome!','Общение',[0,1,2,5],
  'Say hello to your new neighbour. Ask their name.',[['welcome to','добро пожаловать в'],['my name is','меня зовут']]);
add('c6_7RYaNgdA',301,'A1','US','VOA Learning English','Let’s Learn English','I love people-watching!','Быт',[0,1,5],
  'Describe two people you see in a park. What are they doing?', [['sit down','сесть'],['watch people','наблюдать за людьми']]);
add('lrTRNbC3BDQ',284,'A2','GB',bbc,easy,'Talking about weekend plans','Общение',[0,1,5],
  'Invite a friend to spend Saturday with you. Suggest a time and place.', [['make plans','строить планы'],['meet up','встретиться']]);
add('O6h8qq5rBi0',318,'A2','GB',bbc,easy,'Talking about the office','Работа',[0,1,5],
  'Give a new colleague a short tour of your office.', [['at my desk','за моим столом'],['take a break','сделать перерыв']]);
add('_PIlvBI9rXY',374,'B2','GB',bbc,six,'How reading shapes your brain','Наука',[0,3,4,5],
  'What can make reading a habit? Give an example from your experience.', [['pay attention to','обращать внимание на'],['form a habit','сформировать привычку']]);
add('j2PdEQpu5js',380,'B1','GB',bbc,six,'Why you need a good night’s sleep','Быт',[0,1,4,5],
  'Describe the difference between a good morning and a sleepy one.', [['fall asleep','заснуть'],['wake up refreshed','проснуться отдохнувшим']]);
add('pjFlVc-EDzc',393,'B2','GB',bbc,six,'What should you eat for a better night’s sleep?','Наука',[0,3,4,5],
  'Summarise the question discussed in this episode. What further evidence would you want?', [['in the evening','вечером'],['sleep pattern','режим сна']]);

// These are existing, independently authored English with Asya videos with timed text.
function local(id,base,poster,level,accent,seconds,title,topic,prompt,pairs){
  return {id,kind:'lesson',url:base+'.mp4',captions:base.endsWith('/bag')?base+'.vtt':'shadowing/clips/ideas-room.vtt',
    poster,level,accent,seconds,title,topic,prompt,pairs,source:'English with Asya',show:'Видео по фразам',
    goals:[0,1,5].map(n=>L.goals[n]),lines:[]};
}
const bag='speakout-a1-unit1-quest/assets/',room='focus-4-active-teach/resources/review-1-1-1-4/';
videos.splice(2,0,local('mia-bag',bag+'bag',bag+'bag-poster.png','A1','US',13.145,"What’s in my bag?",'Быт',
  'What do you have in your bag today? Name three things.',[['in my bag','в моей сумке'],['an umbrella','зонт']]));
videos.splice(7,0,local('ideas-room',room+'room-of-ideas',room+'video-poster.jpg','B2','mix',90,'The room of ideas','Учёба',
  'Describe how your study habits have changed over time.',[['settle down','сосредоточиться'],['used to','раньше имел привычку']]));
const clips=typeof module==='undefined'?(root.ShadowClips||[]):require('./clips');
// Bring the independent lesson, podcasts and accent samples into the first screen.
const featured=['introductions','michael-caine','chloe-moretz','yt-I_tRSrPru94','yt-XBjp1oEZcwU',
  'friday-plans','sophie-scott','jk-rowling','chimamanda-adichie','mia-bag','yt-zY24s2P1RRM',
  'yt-lrTRNbC3BDQ','benedict-cumberbatch','ideas-room'];
const catalogue=[...clips,...videos].sort((a,b)=>{
  const rank=i=>featured.includes(i.id)?featured.indexOf(i.id):featured.length;
  return rank(a)-rank(b);
});
if(typeof module!=='undefined')module.exports=catalogue;
else root.ShadowVideos=catalogue;
})(globalThis);
