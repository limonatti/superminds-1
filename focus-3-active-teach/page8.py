"""Focus 3 Second Edition, SB 8–9, Reading 1.4."""
import json
from pathlib import Path
BOUNDS={1:(66,225,543,340),2:(66,355,543,465),3:(66,471,543,657),
4:(62,674,545,950),5:(66,976,543,1145),6:(66,1150,543,1330),
7:(66,1350,543,1476),8:(574,72,1000,656),9:(574,675,1000,738),
10:(574,753,1000,1223),11:(574,1235,1000,1327),12:(574,1344,1000,1456)}
def clip(b):
 x,y,r,t=b
 return [round(x/1080,6),round(y/1528,6),round((r-x)/1080,6),round((t-y)/1528,6)]
def apply_page8(pages,sources,root=None):
 p=next(p for p in pages if p['id']=='sb-8')
 es={int(e['label']):e for e in p['exercises']}
 assert set(es)==set(BOUNDS)
 p['tracks']=['1.12','1.13','1.14','1.15']
 instructions={
 1:'Выбери слова из каждой группы, чтобы описать одежду на фотографиях. Отметь подходящие слова.',
 2:'Обсуди, носишь ли ты такую одежду и почему. Отметь выполнение после разговора.',
 3:'Предположи ответы на вопросы 1–5, затем прочитай статью на стр. 9 и проверь свои идеи.',
 4:'Прочитай статью на стр. 9 ещё раз. Вставь одно или два слова из статьи в каждый пропуск.',
 5:'Выбери стратегии, которые помогают тебе понимать незнакомые слова. Обсуди слова, выделенные синим, в статье.',
 6:'Сопоставь выделенные синим слова из статьи с определениями. Затем послушай запись 1.13, проверь и повтори. № 1 — пример.',
 7:'Дополни Word Store 1E словами из статьи. Выбери вторую часть сложного прилагательного, затем послушай 1.14 и повтори. № 1 — пример.',
 8:'Вставь сложные прилагательные из Word Store 1E в сообщение. Выбери пропуск и нажми на карточку.',
 9:'Подумай, как эти прилагательные звучат на твоём языке. Отметь, сколько из них можешь употребить для своей одежды.',
 10:'Рассмотри фото и обсуди вопросы 1–3 с партнёром. Отметь выполнение после разговора.',
 11:'Послушай 1.15 и сравни идеи к вопросу 3 из № 10. Как ты думаешь, худи стало иконой моды? Выбери своё мнение.',
 12:'Расскажи партнёру историю самой старой вещи в своём гардеробе. Отметь выполнение после разговора.'}
 for n,e in es.items():
  e['instruction']=instructions[n]
  e['marking']=dict(e['marking'],instruction=instructions[n])
  e['audioTracks']={3:['1.12'],4:['1.12'],6:['1.13'],7:['1.14'],11:['1.15']}.get(n,[])
  e['box']=clip(BOUNDS[n])
  item=sources[e['id']]
  sb=next(r for r in item['sources'] if r['page']==8 and not r.get('context'))
  ctx=[r for r in item['sources'] if r.get('context')]
  views=[dict(sb,box=e['box'])]
  if n in [1,3,4,6,7,8]:
   other=next(r for r in ctx if r['page']==9)
   views.append(dict(other,context=False))
  if n==11: views.append(dict(sb,box=clip(BOUNDS[10])))
  if n in [7,8]:
   ws=next(r for r in sources['sb-8-7']['sources'] if r['page']==3 and not r.get('context'))
   views.append(dict(ws))
  item['sources']=views+ctx
 def choices(n,rows,mode='choices'):
  e=es[n]; e['nativeInteraction']=True
  e['interaction']={'type':mode,'rows':[{'prompt':p,'options':[{'label':v,'value':v} for v in opts]} for p,opts in rows]}
 def bank(n,words,prompts):
  e=es[n];e['nativeInteraction']=True
  assert len(e.get('answerSpec',[]))==len(prompts)
  e['interaction']={'type':'bank','items':sorted(words,key=str.lower),'prompts':prompts}
 choices(1,[('Clothes and materials in the photos', ['blue','white','black','cotton','leather','denim','jacket','jeans','T-shirt'])],'multi')
 choices(3,[
 ('1 · Why the name T-shirt?', ['Its shape resembles T','It was made in a town','It was worn by pilots']),
 ('2 · First profession?', ['Fighter pilots','Sailors','Cowboys']),
 ('3 · Connection to France?', ['Denim and the French name for Genoa','The first leather jacket','A Hollywood film']),
 ('4 · When did young people wear jeans as fashion?', ['After World War II','During the Gold Rush','Before the 20th century']),
 ('5 · Why still popular?', ['Comfort and practical natural materials','They are school uniforms','They are only worn in films'])])
 es[3]['reviewAfterSave']=True;es[3]['reviewAllFields']=True
 bank(4,['underwear','1928','Famous actors','men','denim','banned','cotton','sailors','1950s','warm'],
 ['Over 100 years ago _____ was made of wool.','The first leather jacket with a zip was created in _____ in the United States.',
 '_____, such as James Dean, made T-shirts and leather jackets more popular.','Up until the 1970s, T-shirts were mainly for _____.',
 'Jeans are made of _____, a type of cotton.','Jeans used to be _____ in schools.'])
 strategies=['It looks like a word in my language.','It looks like a member of a word family I know.',
 'It is made up of words I understand.','The context can give me clues.']
 choices(5,[(str(i+1),['Helps me','Not always']) for i in range(4)],'opinion')
 bank(6,['unisex','garments','iconic','tailor','underwear','fabric'],
 ['Items of clothing','Recognised by everyone','A person who makes clothes','Clothing you wear next to your skin','Material that clothes are made of'])
 bank(7,['drying','sleeved','wearing','coloured','edge','purpose'],
 ['2 · short-_____','3 · hard-_____','4 · brightly-_____','5 · cutting-_____','6 · multi-_____'])
 bank(8,['short-sleeved','hard-wearing','brightly-coloured','fast-drying','cutting-edge'],
 ['1 · _____ shirts or T-shirts','2 · _____ shorts','3 · _____ shorts and T-shirts','4 · _____ fabric','5 · _____ technology'])
 choices(9,[('How many can you use?', ['0','1','2','3','4','5','6'])],'opinion')
 choices(11,[('Is the hoodie an icon of fashion?', ['Yes','No','Not sure'])],'opinion')
 es[11]['reviewAfterSave']=True
 es[11]['transcriptTitle']='History of Streetwear: the Hoodie'
 tb=json.loads(((root or Path(__file__).parent)/'data/tb-text.json').read_text())['202']['text']
 start=tb.index('History of Streetwear: the Hoodie')
 end=tb.index('1.6 Use of English',start)
 es[11]['checkedTranscript']=tb[start:end].strip()
 es[11]['key']='American footballers: kept warm on the side line.\nBreak-dancers: kept warm before performing.\nGraffiti artists and skateboarders: hid their faces.\nSocial media boss: too busy changing the world to worry about appearance.'
 for n in [2,10,12]:
  es[n]['responseMode']='oral'
  es[n]['marking']=dict(es[n]['marking'],mode='open',instruction=instructions[n])
