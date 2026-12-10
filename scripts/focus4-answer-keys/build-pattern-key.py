#!/usr/bin/env python3
"""Build the teacher key from the published quest's own answer data."""
from pathlib import Path
import json,subprocess,html,shutil
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,PageBreak,KeepTogether
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from pypdf import PdfReader
ROOT=Path(__file__).resolve().parents[2]
SRC=Path(__file__).parent
OUT=ROOT/'focus-4-active-teach/resources/quest-answer-keys'
OUT.mkdir(exist_ok=True)
q=json.loads(subprocess.check_output(['node','-e','process.stdout.write(JSON.stringify(require(process.argv[1])))',str(ROOT/'quests/focus4-pattern-workshop/quest.js')],text=True))
n=json.loads((SRC/'pattern-notes.json').read_text())
for font,file in [('Body','Arial.ttf'),('Bold','Arial Bold.ttf'),('Title','Georgia.ttf')]:
 pdfmetrics.registerFont(TTFont(font,'/System/Library/Fonts/Supplemental/'+file))
pdfmetrics.registerFontFamily('Body',normal='Body',bold='Bold',italic='Body',boldItalic='Bold')
WINE=HexColor('#722e46'); INK=HexColor('#29272c'); MUTED=HexColor('#5a5356')
s={
 'title':ParagraphStyle('title',fontName='Title',fontSize=25,leading=29,textColor=WINE,spaceAfter=9),
 'h':ParagraphStyle('h',fontName='Bold',fontSize=14,leading=18,textColor=WINE,spaceBefore=12,spaceAfter=9,keepWithNext=True),
 'body':ParagraphStyle('body',fontName='Body',fontSize=10.2,leading=14,textColor=INK,spaceAfter=6),
 'small':ParagraphStyle('small',fontName='Body',fontSize=9.1,leading=12.4,textColor=MUTED,spaceAfter=5),
 'answer':ParagraphStyle('answer',fontName='Bold',fontSize=10.1,leading=13.4,textColor=INK,spaceAfter=3),
 'label':ParagraphStyle('label',fontName='Bold',fontSize=9,leading=12,textColor=WINE,spaceAfter=8)
}
def esc(t):return html.escape(str(t)).replace('\n','<br/>')
def p(t,style='body'):return Paragraph(esc(t),s[style])
def section(i):return p(f"{i:02d} / {q['tasks'][i-1]['title']}",'h')
def rows(i,context=False):
 t=q['tasks'][i-1]; a=[]
 for k,r in enumerate(t['rows']):
  group=[]
  if context:group.append(p(f"{r['id']}. {r['prompt']}",'small'))
  prefix='' if context else r['id']+'. '
  if i==1:prefix+=r['prompt'].replace(' … something','').replace(' … a workshop','')+' → '
  group.append(p(prefix+' / '.join(r['accepted']),'answer'))
  group.append(p(n['explanations'][t['id']][k],'small'))
  a.extend([KeepTogether(group),Spacer(1,4)])
 return a
password=''.join(st['letter'] for st in q['stations'])
story=[p('The Pattern Workshop','title'),p('FOCUS 4 SECOND EDITION · 1.5 · ANSWER KEY','label'),p('Ключ к квесту: 6 заданий, 28 закрытых ответов и образец диалога. Пароль: '+password+'.','body'),Paragraph('<link href="https://english-with-asya.com/quests/focus4-pattern-workshop/" color="#722e46">Открыть квест на платформе</link>',s['small']),section(1),*rows(1),section(2),*rows(2),PageBreak(),p('Картинки и аудирование','title'),section(3),*rows(3),section(4),p('Оригинальная запись Student’s Book 1.17. Нумерация соответствует квесту.','small'),*rows(4,True),PageBreak(),p('Выбор нужного смысла','title'),section(5),p('Выбираем фразу для указанной ситуации. Другой вариант может быть грамматически возможен, но сообщать иной смысл.','body'),*rows(5,True),PageBreak(),p('Открытое задание','title'),section(6),p('Один возможный ответ. Другие цели, примеры и формулировки допустимы; дословное совпадение не требуется.','body')]
for line in n['model'].splitlines():story.extend([p(line),Spacer(1,8)])
story.extend([p('Что проверить','h')])
for i,c in enumerate(['Есть все четыре реплики: цель и нежелательное действие; поддержка и напоминание; воспоминание и предстоящая задача; предложение проверить метод и просьба объяснить план.','Конструкции: intend to learn; avoid developing; encourage you to book; remember to bring; remember playing; remember to practise; try recording.','Смысл: remember playing — прошлый опыт; remember to practise — не забыть выполнить задачу; try recording — испытать метод.','При устном выполнении можно попросить ученицу кратко пересказать план в ответ на последнюю реплику. Личное содержание оцениваем по критериям, без автоматического «единственно верного» ответа.'],1):story.append(p(str(i)+'. '+c))
story.extend([p('Финальный замок','h'),p('T → R → Y. Пароль: TRY. Первый фрагмент берётся из try, второй — из remember, третий — из your plan.'),PageBreak(),p('Паттерны: памятка по смыслу','title'),p('Форма помогает уточнить, о каком действии и каком моменте идёт речь.','body')])
for title,txt in n['notes']:story.extend([p(title,'h'),p(txt)])
def footer(c,d):
 w,h=d.pagesize;c.setStrokeColor(HexColor('#d9cbbf'));c.line(44,44,w-44,44)
 c.setFont('Body',8);c.setFillColor(MUTED);c.drawString(44,29,'English with Asya · Focus 4 · 1.5 · Teacher key');c.drawRightString(w-44,29,str(d.page))
class KeyDoc(SimpleDocTemplate):
 def afterFlowable(self,f):
  if isinstance(f,Paragraph) and f.style.name in ('title','h'):
   title=f.getPlainText(); level=0 if f.style.name=='title' else 1
   mark='section-'+str(self.page)+'-'+str(getattr(self,'bookmarks',0));self.bookmarks=getattr(self,'bookmarks',0)+1
   self.canv.bookmarkPage(mark);self.canv.addOutlineEntry(title,mark,level=level,closed=False)
file=OUT/'focus4-1-5-quest-answer-key.pdf'
doc=KeyDoc(str(file),pagesize=(595.276,841.89),leftMargin=44,rightMargin=44,topMargin=40,bottomMargin=58,title='Focus 4 · 1.5 · The Pattern Workshop · Answer key',author='English with Asya')
doc.build(story,onFirstPage=footer,onLaterPages=footer)
r=PdfReader(file);assert len(r.pages)==5, f'Unexpected pagination: {len(r.pages)}'
copy=ROOT/'output/pdf/focus4-answer-keys';copy.mkdir(parents=True,exist_ok=True);shutil.copy2(file,copy/file.name)
(OUT/'index.html').write_text('''<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ключ к квесту Focus 4 · 1.5 — English with Asya</title><meta name="description" content="Ответы на все 6 заданий The Pattern Workshop, объяснения verb patterns и образец диалога. PDF для печати."><meta name="theme-color" content="#722e46"><style>
*{box-sizing:border-box}body{margin:0;background:#f5eee3;color:#29272c;font:17px/1.65 Arial,sans-serif}main{max-width:820px;margin:auto;padding:60px 24px}a{color:#722e46;text-underline-offset:4px}a:focus-visible{outline:3px solid #25635e;outline-offset:5px}h1{font:clamp(32px,7vw,52px)/1.12 Georgia,serif;color:#722e46;margin:24px 0}h2{font-size:20px}.label{font-size:12px;letter-spacing:.12em;text-transform:uppercase}.download{display:inline-block;background:#722e46;color:white;padding:14px 22px;border-radius:6px;text-decoration:none;font-weight:bold;margin:12px 0}section{background:#fffdf9;padding:28px;border:1px solid #d9cbbf;margin-top:28px}li{margin:8px 0}.meta{color:#5a5356;font-size:14px}footer{margin-top:40px;font-size:14px}@media(max-width:480px){main{padding:28px 18px}section{padding:18px}}@media print{body{background:white}.download{background:none;color:#722e46}}
</style></head><body><main><nav><a href="../../?teacher-materials=1">← Материалы преподавателя Focus 4</a></nav><p class="label">Для преподавателя · Second Edition · 1.5</p><h1>The Pattern Workshop<br>Answer key</h1><p>Ключ к квесту по <strong>verb patterns</strong>: все ответы, объяснения смысла и модель открытого задания.</p><a class="download" href="focus4-1-5-quest-answer-key.pdf">Открыть PDF для печати ↗</a><p class="meta">5 страниц A4 · 6 заданий · 28 закрытых ответов</p><section><h2>Что внутри</h2><ul><li>Задания 1–2: конструкции после глаголов и заполненный workshop brief.</li><li>Задания 3–4: подписи к картинкам и ответы по записи 1.17.</li><li>Задание 5: переключение смысла — remember, forget, stop, try, see.</li><li>Задание 6: пример диалога и критерии проверки.</li><li>Памятка по паттернам, допустимым смысловым различиям и финальный пароль.</li></ul></section><p><a href="../../../quests/focus4-pattern-workshop/">Открыть сам квест →</a></p><footer>English with Asya · Авторский ключ к квесту The Pattern Workshop.</footer></main></body></html>''')
print(json.dumps({'pdf':str(file),'pages':len(r.pages),'closed':sum(len(t['rows']) for t in q['tasks'] if t['type']!='dialogue'),'password':password},ensure_ascii=False))
