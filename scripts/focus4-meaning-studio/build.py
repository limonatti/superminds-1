from pathlib import Path
import json,re,html,hashlib,shutil,os
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,Table,TableStyle,PageBreak,KeepTogether,Flowable
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.graphics.barcode import qr
from reportlab.graphics.shapes import Drawing
ROOT=Path(__file__).resolve().parents[2];SRC=Path(__file__).parent;OUT=ROOT/'focus-4-active-teach/resources/meaning-studio';OUT.mkdir(exist_ok=True,parents=True)
BASE='https://english-with-asya.com/focus-4-active-teach/resources/meaning-studio/'
D=json.loads((SRC/'content.json').read_text());L=json.loads((ROOT/'quests/focus4-pattern-workshop/listening.json').read_text())
D['listening']=L
# Multi-select positions vary while preserving all accepted answers.
for i,r in enumerate(D['tasks'][9]['rows']):
 k=i%3;old=r['options'];r['options']=old[k:]+old[:k];r['answer']=sorted((j-k)%3 for j in r['answer'])
(OUT/'content.js').write_text('window.MEANING_STUDIO = '+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n')
speak=(SRC/'speaking.md').read_text();speak=re.sub(r'## (19|20|21|22)\. ', '## ',speak)
guide=(SRC/'register.md').read_text().replace('@@SPEAKING@@',speak)
gloss=(SRC/'glossary.txt').read_text().splitlines();out=[]
for line in gloss:
 if line.startswith('## '):out+=['',line,'','| Слово / выражение | Значение и употребление |','|---|---|']
 elif '|' in line:out.append('| '+line.strip().replace('|',' | ')+' |')
guide+='\n'+'\n'.join(out)+'\n';(OUT/'teacher-guide.md').write_text(guide)
# Minimal predictable Markdown: headings, paragraphs and tables; no remote renderer.
def blocks(md):
 lines=md.splitlines();i=0
 while i<len(lines):
  l=lines[i].strip()
  if not l:i+=1;continue
  if l.startswith('#'):
   n=len(l)-len(l.lstrip('#'));yield('h'+str(n),l[n:].strip());i+=1
  elif l.startswith('|'):
   rows=[]
   while i<len(lines) and lines[i].strip().startswith('|'):
    a=[c.strip() for c in lines[i].strip().strip('|').split('|')]
    if not all(re.fullmatch(r'[-: ]+',x) for x in a):rows.append(a)
    i+=1
   yield('table',rows)
  else:
   ps=[l];i+=1
   while i<len(lines) and lines[i].strip() and not lines[i].startswith(('#','|')):ps.append(lines[i].strip());i+=1
   yield('p',' '.join(ps))
def inline(s):
 s=html.escape(s);s=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',s);s=re.sub(r'`(.+?)`',r'<b>\1</b>',s);return s
css=(SRC/'style.css').read_text()
def shell(title,body,scripts=''):
 return '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#722e46"><title>'+title+' · English with Asya</title><link rel="stylesheet" href="style.css?v='+hashlib.md5(css.encode()).hexdigest()[:8]+'"></head><body><a class="skip" href="#main">К материалам</a>'+body+'<footer>English with Asya · Focus 4 Second Edition · Авторские пояснения и практика. Источники Pearson используются в составе учебного курса.</footer>'+scripts+'</body></html>'
def nav():return '<header><a href="../../?book=sb&amp;unit=1&amp;page=10">← Focus 4</a><a href="index.html">Все материалы комплекта</a></header>'
# Human recordings for 1.6 with transparent source and replay; transcript 1.18 is SB ex4 completed text.
a18='This is a photo of a teenage girl driving a car. It’s hard to be sure whether she’s having a driving lesson or taking her driving test. The middle-aged man sitting in the passenger seat to her left has got some official-looking papers and a pen, so the chances are he’s an examiner rather than an instructor. Based on his body language, I’d say they might be about to crash! Clearly, something is wrong. It looks as if he’s absolutely terrified. He’s covering his face and hiding behind his papers. He could’ve just seen a car pull out in front of them or, even worse, a pedestrian step out into the road. The girl doesn’t appear to be as scared as him, so maybe she hasn’t noticed the problem yet. Hopefully, she’ll be able to stop in time. Judging by the examiner’s reaction, I don’t think she’s going to pass her driving test this time!'
a19='Personally, I think it’s absolutely vital. Actually, I’m having lessons at the moment and I intend to take my test next year. My family and I live on the outskirts of the city and it takes me ages to get to the centre on the bus for school, or to meet my friends. Driving into the city would be so much more convenient, so for this reason I feel it’s really important that I learn.'
chunks=[];toc=[];n=0
for typ,v in blocks(guide):
 if typ.startswith('h'):
  n+=1;level='h1' if typ=='h1' else 'h2';id='part-'+str(n);chunks.append(f'<{level} id="{id}">{inline(v)}</{level}>')
  if level=='h2':toc.append(f'<a href="#{id}">{inline(v)}</a>')
 elif typ=='p':chunks.append('<p>'+inline(v)+'</p>')
 else:chunks.append('<div class="table-scroll"><table>'+''.join('<tr>'+''.join(f'<{"th" if j==0 else "td"}>{inline(c)}</{"th" if j==0 else "td"}>' for c in row)+'</tr>' for j,row in enumerate(v))+'</table></div>')
audios='<section class="audio-source"><h2>Оригинальные записи к 1.6</h2><p>SB 1.18 — описание фото A; SB 1.19 — ответ об обучении вождению. Воспроизведение только по нажатию.</p>'
for track,tx in [('1.18',a18),('1.19',a19)]:
 audios+=f'<h3>Track {track}</h3><audio id="a{track}" controls preload="metadata" src="../../media/sb-{track}.mp3"></audio><button type="button" data-replay="a{track}">Повторить с начала</button><details><summary>Текст записи {track}</summary><p lang="en">{html.escape(tx)}</p></details>'
audios+='</section>'
(OUT/'teacher.html').write_text(shell('Разбор 1.6–1.7',nav()+'<main id="main" class="document"><p class="kicker">Для преподавателя</p><p><a class="button" href="teacher-guide.pdf">Скачать полный разбор PDF</a> <a href="../../?book=sb&amp;unit=1&amp;page=11">Открыть исходную страницу 1.6</a></p><details class="contents"><summary>Содержание разбора</summary><nav>'+''.join(toc)+'</nav></details>'+audios+''.join(chunks)+'</main>','<script src="audio.js"></script>'))
(OUT/'audio.js').write_text("document.querySelectorAll('[data-replay]').forEach(b=>b.addEventListener('click',()=>{const a=document.getElementById(b.dataset.replay);a.currentTime=0;a.play().catch(()=>{});}));\n")
(OUT/'index.html').write_text(shell('Focus 4 · Смысл и речь',nav()+'''<main id="main" class="hub"><p class="kicker">Focus 4 Second Edition · Unit 1</p><h1>Смысл.<br>Форма. Речь.</h1><p class="lead">Материалы для спокойной практики: понять разницу, проговорить её и вернуться к ней ещё раз.</p><section class="feature"><span class="chapter">1.5</span><div><h2>Meaning Studio</h2><p>14 упражнений · 79 пунктов · объяснения каждого выбора. Remember, forget, stop, try, глаголы восприятия и все четыре конструкции раздела.</p><a class="button primary" href="trainer.html">Открыть интерактив</a><p><a href="student-practice.pdf">Распечатка для ученицы</a> · <a href="teacher-key.pdf">Ключ с объяснениями</a></p></div></section><section class="feature"><span class="chapter">1.6<br>1.7</span><div><h2>От фотографии к письму</h2><p>Полный разбор Student’s Book, Workbook и справочника: ответы, грамматика, модели речи и словарь по всем текстам. Для открытых заданий даны варианты ответов.</p><a class="button" href="teacher.html">Читать разбор</a><p><a href="teacher-guide.pdf">Скачать разбор PDF</a> · <a href="coverage.md">Состав и источники</a></p></div></section><p>Аудио 1.17 доступно в задании 11 тренажёра; 1.18 и 1.19 — в разборе. Все записи оригинальные, с текстом и повтором.</p></main>'''))
(OUT/'trainer.html').write_text(shell('Meaning Studio · Verb patterns',nav()+'''<main id="main" class="studio"><div class="studio-head"><p class="kicker">Focus 4 · 1.5 · Verb patterns</p><h1>Meaning Studio</h1><p class="lead">Сначала смысл. Потом форма.</p><p><a href="student-practice.pdf">Распечатать задания</a> · <a href="teacher-key.pdf">Ключ для преподавателя</a></p></div><details id="map"><summary>Карта конструкций и значений</summary><div id="mapContent"></div></details><nav class="task-nav" aria-label="Выбор упражнения"><label for="picker">Упражнение</label><select id="picker"></select><span id="progress"></span></nav><section id="activity" aria-labelledby="taskTitle"><h2 id="taskTitle" tabindex="-1"></h2><p id="instruction"></p><div id="visual"></div><details class="rule"><summary>Опора: форма и смысл</summary><p id="rule"></p></details><div id="listening" hidden><h3>Оригинальная запись 1.17</h3><audio id="audio" controls preload="metadata" src="../../media/sb-1.17.mp3"></audio><button id="replay" type="button">Повторить с начала</button><details><summary>Текст записи</summary><div id="transcript" lang="en"></div><p class="small">Работаем с языком рассказчика. Упоминания исторических людей передают содержание учебной записи и не являются проверенной биографической справкой.</p></details></div><div id="rows"></div><p id="feedback" role="status" aria-live="polite"></p><button id="clear" type="button">Очистить это упражнение</button></section><nav class="bottom-nav" aria-label="Переход и проверка"><button id="prev" type="button">← Назад</button><button id="check" class="primary" type="button">Проверить</button><button id="next" type="button">Дальше →</button></nav><div class="save"><p id="saveStatus" role="status">Подключаем сохранение…</p><button id="sync" type="button">Синхронизировать</button><button id="export" type="button">Скачать мои ответы</button><p class="small">Открытые ответы проверяются по критериям. Вы можете проходить упражнения в любом порядке.</p></div><noscript><p>Для интерактива нужен JavaScript. <a href="student-practice.pdf">Откройте печатную версию</a>.</p></noscript></main>''','''<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script><script src="../../../sm-auth.js"></script><script src="../../../coursework-store.js"></script><script src="content.js"></script><script src="trainer.js"></script>'''))
# PDF primitives
for n,f in [('Body','Arial.ttf'),('Bold','Arial Bold.ttf'),('Italic','Arial Italic.ttf'),('Display','Georgia.ttf'),('DisplayBold','Georgia Bold.ttf')]:pdfmetrics.registerFont(TTFont(n,'/System/Library/Fonts/Supplemental/'+f))
pdfmetrics.registerFontFamily('Body',normal='Body',bold='Bold',italic='Italic',boldItalic='Bold')
styles={k:ParagraphStyle(k,fontName=font,fontSize=size,leading=lead,textColor=HexColor(color),spaceAfter=after,keepWithNext=k in ('h1','h2','h3')) for k,font,size,lead,color,after in [('body','Body',10,14,'#29272c',7),('small','Body',9.2,12.7,'#29272c',5),('tiny','Body',8,10.5,'#63565a',4),('h1','DisplayBold',26,32,'#722e46',14),('h2','DisplayBold',18,23,'#722e46',10),('h3','Bold',11,15,'#25635e',8)]}
def P(s,k='body'):return Paragraph(s,styles[k])
def table(rows,widths=None):
 t=Table([[P(inline(c),'small') for c in r] for r in rows],colWidths=widths or ([505/len(rows[0])]*len(rows[0])),repeatRows=1,hAlign='LEFT');t.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('BACKGROUND',(0,0),(-1,0),HexColor('#f5eee3')),('LINEBELOW',(0,0),(-1,-1),.35,HexColor('#ded3ca')),('LEFTPADDING',(0,0),(-1,-1),7),('RIGHTPADDING',(0,0),(-1,-1),7),('TOPPADDING',(0,0),(-1,-1),6),('BOTTOMPADDING',(0,0),(-1,-1),6)]));return t
def lines(n):return Table([['']]*n,colWidths=[505],rowHeights=[21]*n,style=[('LINEBELOW',(0,0),(-1,-1),.4,HexColor('#cfc3bb'))])
def qrcode(url):
 w=qr.QrCodeWidget(url);b=w.getBounds();size=65;d=Drawing(size,size,transform=[size/(b[2]-b[0]),0,0,size/(b[3]-b[1]),0,0]);d.add(w);return d
def qrline(text,url):return Table([[qrcode(url),P(text+f'<br/><link href="{url}" color="#25635e"><u>Открыть на платформе</u></link>','small')]],colWidths=[80,425],style=[('VALIGN',(0,0),(-1,-1),'MIDDLE')])
def header(c,doc):
 c.setTitle(doc.title);c.setAuthor('English with Asya');c.setFillColor(HexColor('#722e46'));c.rect(0,827,595.28,15,fill=1,stroke=0);c.setFont('Bold',8);c.drawString(45,805,'ENGLISH WITH ASYA  /  FOCUS 4 SECOND EDITION');c.setFont('Body',8);c.drawRightString(550,805,doc.label);c.setFillColor(HexColor('#6d6265'));c.drawString(45,24,'Учебные материалы · English with Asya');c.drawRightString(550,24,str(doc.page));c.setStrokeColor(HexColor('#ded3ca'));c.line(45,38,550,38)
class NavigationDoc(SimpleDocTemplate):
 def afterFlowable(self,f):
  if isinstance(f,Paragraph) and f.style.name in ("h1","h2"):
   label=f.getPlainText();key="heading-"+str(len(getattr(self,"bookmarks",[])))
   self.bookmarks=getattr(self,"bookmarks",[])+[key];self.canv.bookmarkPage(key);self.canv.addOutlineEntry(label,key,level=0,closed=False)
def build(name,story,label):
 if os.environ.get("BUILD_ONLY_GUIDE") and name != "teacher-guide.pdf":return
 doc=NavigationDoc(str(OUT/name),pagesize=(595.28,841.89),leftMargin=45,rightMargin=45,topMargin=60,bottomMargin=50,title=label);doc.label=label;doc.build(story,onFirstPage=header,onLaterPages=header)
class Diagram(Flowable):
 def __init__(self,kind):super().__init__();self.width=505;self.height=74;self.kind=kind
 def draw(self):
  c=self.canv
  labels={'memory':[('СОБЫТИЕ','сначала','ПАМЯТЬ','позже'),('НАПОМИНАНИЕ','сначала','НУЖНОЕ ДЕЙСТВИЕ','потом')],'forget':[('FORGOT DOING','событие было','ПАМЯТЬ','воспоминание потеряно'),('FORGOT TO DO','задача была','ДЕЙСТВИЕ','не выполнено')],'stop':[('STOP DOING','занятие','КОНЕЦ','прекратить'),('STOP TO DO','пауза','ДРУГАЯ ЦЕЛЬ','чтобы…')],'try':[('TRY TO DO','усилие','ДОСТИЧЬ ЦЕЛИ','попытка'),('TRY DOING','способ','ПРОВЕРИТЬ МЕТОД','эксперимент')],'window':[('DO','[ начало — конец ]','ВЕСЬ ЭПИЗОД','целиком'),('DOING','… [ процесс ] …','ОКНО НАБЛЮДЕНИЯ','часть')]}[self.kind]
  for i,(a,b,d,e) in enumerate(labels):
   y=43-i*35;c.setFillColor(HexColor('#f5eee3'));c.roundRect(0,y-3,505,31,4,fill=1,stroke=0);c.setFillColor(HexColor('#722e46'));c.setFont('Bold',8);c.drawString(10,y+15,a);c.drawString(288,y+15,d);c.setFont('Body',8);c.drawString(10,y+3,b);c.drawString(288,y+3,e);c.setStrokeColor(HexColor('#25635e'));c.line(205,y+12,268,y+12);c.line(261,y+17,268,y+12);c.line(261,y+7,268,y+12)
s=[P('Meaning Studio','h1'),P('1.5 · Сначала смысл. Потом форма.','h2'),P('Name __________________________  Date ______________'),P('14 упражнений · 79 пунктов. Выбирайте, сравнивайте, собирайте и придумывайте. Работайте по 3–4 упражнения за подход. При необходимости откройте карту конструкций на следующей странице.'),qrline('Интерактив, оригинальная запись 1.17 и повторение с объяснениями.',BASE+'trainer.html'),Spacer(1,16),P('Четыре пары, которые меняют смысл','h2')]
for k in ['memory','stop','try','window']:s += [Diagram(k),Spacer(1,7)]
s+=[PageBreak(),P('Карта конструкций','h1'),P('Пользуйтесь как справочником; на повторном проходе попробуйте закрыть эту страницу.')]
for a,b in D['maps']:s+=[P(a,'h3'),P(html.escape(b))]
s +=[P('Не всё решается одним правилом','h3'),P('После глаголов восприятия формы отражают ракурс. Try to не означает обязательную неудачу. После like/love/start и других глаголов из списка часто подходят обе формы. Проверяйте, что именно хотите сказать.')]
for t in D['tasks']:
 instruction = 'Соберите предложение из всех слов банка и запишите его на строке.' if t['type']=='order' else 'Напишите или произнесите четыре мини-ситуации. Затем сравните с образцами и критериями в отдельном ключе. Личный ответ не обязан совпадать с образцом.' if t['type']=='open' else t['instruction']
 s+=[PageBreak(),P(t['id']+' / '+t['title'],'h2'),P(html.escape(instruction))]
 if 'visual' in t:s += [Diagram(t['visual'])]
 if t['id']=='11':s+=[qrline('SB 1.17 · Оригинальная запись учебника. Можно слушать повторно.',BASE+'trainer.html#task-11')]
 for r in t['rows']:
  it=[P(('' if t['type']=='open' else r['id']+'. ')+html.escape(r['prompt']))]
  if t['type'] in ['choice','multi']:
   it += [P(' &nbsp; '.join('□ '+chr(65+i)+'. '+html.escape(o) for i,o in enumerate(r['options'])),'small'),Spacer(1,7)]
  elif t['type']=='order':it +=[P(' / '.join(r['words']),'small'),lines(1),Spacer(1,13)]
  else:it +=[lines(4),Spacer(1,14)]
  s.append(KeepTogether(it))
 if t['type']!='open':s += [Spacer(1,9),P('Моё объяснение или новый пример:','small'),lines(2)]
s+=[PageBreak(),P('Текст для повторного слушания','h2'),P('Track 1.17 · Сначала выполните задание 11, затем проверьте понимание по тексту. Утверждения о леворукости передают содержание учебной записи.')]+[P(html.escape(p)) for p in L['transcript']]+[qrline('Вернуться к упражнению 11',BASE+'trainer.html#task-11')]
build('student-practice.pdf',s,'1.5 · Meaning Studio')
s=[P('Ключ и объяснения','h1'),P('Meaning Studio · Focus 4 Second Edition · 1.5','h2'),P('Закрытые пункты проверяются по контексту. Открытые ответы — по смыслу и конструкции. В задании 10 нужно выбрать обе формы; в заданиях 8–9 указан ракурс, поэтому не объявляйте альтернативу неграмматичной во всех ситуациях.')]
for t in D['tasks']:
 s+=[P(t['id']+' / '+t['title'],'h2'),P(html.escape(t['rule']))]
 for r in t['rows']:
  if t['type']=='choice':a=chr(65+r['answer'])+'. '+r['options'][r['answer']]
  elif t['type']=='multi':a='; '.join(chr(65+i)+'. '+r['options'][i] for i in r['answer'])
  else:a=r.get('answer',r.get('model'))
  s+=[KeepTogether([P(r['id']+'. '+html.escape(a),'h3'),P(html.escape(r['explain']))])]
 s+=[Spacer(1,12)]
s+=[P('Реестр покрытия','h2'),table([['Тема','Упражнения']]+list(D['coverage'].items())),P('Источники: Student’s Book 1.5, с. 10; Grammar Reference с. 149; Workbook с. 10. Все ситуации в упражнениях новые; запись 1.17 — оригинальное аудио курса.')]
build('teacher-key.pdf',s,'1.5 · Ключ')
s=[]
for typ,v in blocks(guide):
 if typ in ('h1','h2'):s += [P(inline(v),typ)]
 elif typ=='p':s += [P(inline(v))]
 else:s += [table(v),Spacer(1,8)]
build('teacher-guide.pdf',s,'1.6–1.7 · Разбор')
for name in ['student-practice.pdf','teacher-key.pdf','teacher-guide.pdf','teacher-guide.md']:
 shutil.copy2(OUT/name,ROOT/'output/pdf/focus4-meaning-studio'/name)
print('Built PDFs and pages;',sum('|' in x and not x.startswith('#') for x in gloss),'supplemental glossary entries')
# Content versions on every local script/style, including the shared course store.
for page in OUT.glob('*.html'):
 def stamp(m):
  target=(page.parent/m[2]).resolve()
  return m[1]+m[2]+'?v='+hashlib.md5(target.read_bytes()).hexdigest()[:8]+m[3] if target.is_file() else m[0]
 page.write_text(re.sub(r'((?:src|href)=")([^"?]+\.(?:js|css))(?:\?v=[a-f0-9]+)?(")',stamp,page.read_text()))
