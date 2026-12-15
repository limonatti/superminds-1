/* Official YouTube embeds only. The questions and study vocabulary are our own.
   The CEFR levels describe the exercise. No YouTube caption text is stored. */
(function(root){
'use strict';
const L=typeof module==='undefined'?root.ShadowLibrary:require('./library');
const videos=[];
const names={
  'Zendaya':'Зендея Зендая Зендайя','Tom Holland':'Том Холланд Том Холанд','Jacob Batalon':'Джейкоб Баталон',
  'Daniel Radcliffe':'Дэниел Рэдклифф Дэниэл Рэдклифф','Emma Stone':'Эмма Стоун',
  'Adele':'Адель','Taylor Swift':'Тейлор Свифт','Margot Robbie':'Марго Робби','Saoirse Ronan':'Сирша Ронан'
};
function add(yt,seconds,level,accent,source,show,title,topic,goals,prompt,pairs,speakers=[]){
  videos.push({id:'yt-'+yt,yt,kind:'youtube',link:'https://www.youtube.com/watch?v='+yt,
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

// These are existing, independently authored English with Asya videos with timed text.
function local(id,base,poster,level,accent,seconds,title,topic,prompt,pairs){
  return {id,kind:'lesson',url:base+'.mp4',captions:base.endsWith('/bag')?base+'.vtt':base.replace('room-of-ideas','video-captions.vtt'),
    poster,level,accent,seconds,title,topic,prompt,pairs,source:'English with Asya',show:'Видео по фразам',
    goals:[0,1,5].map(n=>L.goals[n]),lines:[]};
}
const bag='speakout-a1-unit1-quest/assets/',room='focus-4-active-teach/resources/review-1-1-1-4/';
videos.splice(2,0,local('mia-bag',bag+'bag',bag+'bag-poster.png','A1','US',13.145,"What’s in my bag?",'Быт',
  'What do you have in your bag today? Name three things.',[['in my bag','в моей сумке'],['an umbrella','зонт']]));
videos.splice(7,0,local('ideas-room',room+'room-of-ideas',room+'video-poster.jpg','B2','mix',90,'The room of ideas','Учёба',
  'Describe how your study habits have changed over time.',[['settle down','сосредоточиться'],['used to','раньше имел привычку']]));
if(typeof module!=='undefined')module.exports=videos;
else root.ShadowVideos=videos;
})(globalThis);
