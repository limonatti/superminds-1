from pathlib import Path
import json, shutil
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, Flowable, KeepTogether
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor, white
from reportlab.lib.enums import TA_CENTER
from reportlab.graphics.barcode import qr
from reportlab.graphics.shapes import Drawing

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'focus-4-active-teach/resources/review-1-1-1-4'
OUT.mkdir(parents=True,exist_ok=True)
BASE=json.loads((Path(__file__).parent/'content.json').read_text())['base']
FONTS=Path('/System/Library/Fonts/Supplemental')
for n,f in [('Body','Arial.ttf'),('Bold','Arial Bold.ttf'),('Italic','Arial Italic.ttf'),('Display','Georgia.ttf'),('DisplayBold','Georgia Bold.ttf')]:pdfmetrics.registerFont(TTFont(n,str(FONTS/f)))
pdfmetrics.registerFontFamily('Body',normal='Body',bold='Bold',italic='Italic',boldItalic='Bold')
BURG=HexColor('#722e46'); TEAL=HexColor('#25635e'); INK=HexColor('#29272c'); BEIGE=HexColor('#f5eee3'); GRAY=HexColor('#736a6b'); GOLD=HexColor('#c1903f')
styles={
 'body':ParagraphStyle('body',fontName='Body',fontSize=10.5,leading=14.8,textColor=INK,spaceAfter=7),
 'small':ParagraphStyle('small',fontName='Body',fontSize=9,leading=12.4,textColor=INK,spaceAfter=5),
 'tiny':ParagraphStyle('tiny',fontName='Body',fontSize=8,leading=11,textColor=GRAY,spaceAfter=4),
 'h1':ParagraphStyle('h1',fontName='DisplayBold',fontSize=27,leading=32,textColor=BURG,spaceAfter=12),
 'h2':ParagraphStyle('h2',fontName='DisplayBold',fontSize=18,leading=23,textColor=BURG,spaceAfter=9),
 'h3':ParagraphStyle('h3',fontName='Bold',fontSize=11.5,leading=16,textColor=TEAL,spaceAfter=7),
 'call':ParagraphStyle('call',fontName='Display',fontSize=14,leading=19,textColor=BURG,spaceAfter=9),
}
def P(t,style='body'):return Paragraph(t,styles[style])
def H(n,t):return P(f'{n:02d} / {t}','h2')
def gap(n=1):return Spacer(1,n*6)
def lines(n=2):return Table([[''] for _ in range(n)],colWidths=[510],rowHeights=[22]*n,style=TableStyle([('LINEBELOW',(0,0),(-1,-1),.45,HexColor('#c8bdba'))]))
def box(t,color=BEIGE):
 tb=Table([[P(t)]],colWidths=[510]);tb.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),color),('BOX',(0,0),(-1,-1),.5,HexColor('#d7c9c0')),('LEFTPADDING',(0,0),(-1,-1),12),('RIGHTPADDING',(0,0),(-1,-1),12),('TOPPADDING',(0,0),(-1,-1),9),('BOTTOMPADDING',(0,0),(-1,-1),5)]));return tb

def table(rows,widths=None,header=True,font='small',heights=None):
 data=[[P(str(c),font) for c in row] for row in rows]
 t=Table(data,colWidths=widths or [510/len(rows[0])]*len(rows[0]),rowHeights=heights,hAlign='LEFT')
 ts=[('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),8),('RIGHTPADDING',(0,0),(-1,-1),8),('TOPPADDING',(0,0),(-1,-1),7),('BOTTOMPADDING',(0,0),(-1,-1),6),('LINEBELOW',(0,0),(-1,-1),.4,HexColor('#dbd0c8'))]
 if header:ts += [('BACKGROUND',(0,0),(-1,0),BEIGE)]
 t.setStyle(TableStyle(ts));return t

def media(label,anchor):
 code=qr.QrCodeWidget(BASE+'#'+anchor);b=code.getBounds();s=58
 d=Drawing(s,s,transform=[s/(b[2]-b[0]),0,0,s/(b[3]-b[1]),0,0]);d.add(code)
 return Table([[d,P(f'<b>{label}</b><br/>Scan or <link href="{BASE}#{anchor}" color="#25635e"><u>open the media page</u></link>. Replay or pause whenever you need.<br/><font size="8">english-with-asya.com · Focus 4 · The Learning Edit</font>','small')]],colWidths=[72,438],style=[('VALIGN',(0,0),(-1,-1),'MIDDLE')])

class CourseArt(Flowable):
 def __init__(self):Flowable.__init__(self);self.width=510;self.height=100
 def draw(self):
  c=self.canv
  for x,label,k in [(0,'A / SOUND & STORIES',0),(174,'B / CITIES & PEOPLE',1),(348,'C / NUMBERS & NATURE',2)]:
   c.setFillColor(BEIGE);c.roundRect(x,0,162,96,8,fill=1,stroke=0);c.setStrokeColor(TEAL);c.setLineWidth(2)
   if k==0:
    c.circle(x+46,48,17,stroke=1,fill=0);c.line(x+63,48,x+63,78);c.line(x+63,78,x+99,68);c.circle(x+91,38,12,stroke=1,fill=0);c.line(x+103,38,x+103,68)
   elif k==1:
    for xx,hh in [(x+30,36),(x+64,55),(x+101,43)]:c.rect(xx,26,25,hh,stroke=1,fill=0)
    c.line(x+20,22,x+142,22)
   else:
    for i in range(3):c.ellipse(x+27+i*14,28,x+132-i*14,74,stroke=1,fill=0)
    c.circle(x+80,50,5,stroke=1,fill=0)
   c.setFillColor(BURG);c.setFont('Bold',8);c.drawString(x+10,9,label)

class Route(Flowable):
 def __init__(self):Flowable.__init__(self);self.width=510;self.height=128
 def draw(self):
  c=self.canv;c.setLineWidth(1.5);c.setStrokeColor(TEAL)
  for i,(x,l) in enumerate([(0,'DOOR'),(132,'DESK'),(264,'WINDOW'),(396,'SHELF')]):
   c.setFillColor(BEIGE);c.roundRect(x,15,114,104,6,fill=1,stroke=0);c.setFillColor(BURG);c.setFont('Bold',10);c.drawCentredString(x+57,98,l)
   c.setStrokeColor(HexColor('#c8bdba'));c.line(x+10,58,x+104,58);c.line(x+10,31,x+104,31)
   if i<3:c.setStrokeColor(TEAL);c.line(x+116,67,x+130,67)

PAGE=0
def header(c,d):
 global PAGE
 PAGE+=1
 c.setTitle(d.title);c.setAuthor('English with Asya')
 c.setFillColor(BURG);c.rect(0,828,595.28,14,fill=1,stroke=0)
 c.setFont('Bold',8);c.drawString(42,803,'ENGLISH WITH ASYA  /  THE LEARNING EDIT')
 c.setFont('Body',8);c.drawRightString(553,803,'FOCUS 4 SECOND EDITION  /  1.1-1.4')
 c.setStrokeColor(HexColor('#ded3ca'));c.line(42,35,553,35)
 c.setFillColor(GRAY);c.setFont('Body',8);c.drawString(42,22,'Original practice magazine · December 2026');c.drawRightString(553,22,str(d.page))

def build(name,story,title):
 doc=SimpleDocTemplate(str(OUT/name),pagesize=(595.28,841.89),rightMargin=42,leftMargin=42,topMargin=65,bottomMargin=48,title=title,allowSplitting=0)
 doc.build(story,onFirstPage=header,onLaterPages=header)

s=[]
def add(*a):s.extend(a)
def page():add(PageBreak())
# PAGE 1
add(P('The Learning Edit','h1'),P('A magazine about learning, memory & unexpected ability','call'),P('Name __________________________  Date __________________','small'),box('<b>Your edition, your pace.</b> Four sections. Fourteen activities. Read, connect, listen, notice and create. Use the answer spaces; discuss open questions if you prefer. Plan two or three lessons. There is no timer.'),gap(),H(1,'Choose your next chapter'),P('Three fictional degree courses need students. Use the pictures and course notes to match each person to A, B or C. Underline two clues for each choice.'),CourseArt(),gap(),table([
['A · Sound & Stories','B · Cities & People','C · Numbers & Nature'],
['Modern Languages, History and Humanities. Record interviews; study how songs tell local stories. Develop language and communication skills.','Architecture, Sociology and Law. Design shared spaces and examine how people use them. Develop people skills.','Mathematics, Engineering and Medicine. Build simple models to explore problems in health and technology.'],
],font='small'),gap(),P('1. Noor loves languages and wants to understand a city’s past through its music. ____<br/>2. Max enjoys calculating, making models and solving practical problems. ____<br/>3. Eva wants to design places where different communities can meet. ____'),P('<b>Your editorial choice.</b> Which course appeals to you? Or invent a fourth course combining <b>Economics, Philosophy and Business Administration</b>. Say what you would study and which skills you would develop.'),lines(3))
# PAGE 2
page();add(H(2,'The collocation menu'),P('Build the missing course prospectus. Select the natural word(s) in each row. More than one answer can work: keep <b>all</b> natural combinations.'),table([
['Prospectus line','Choose all natural partners'],
['1. a ______ degree','university / bachelor’s / master’s / communication'],
['2. ______ education','higher / private / further / rewarding'],
['3. a ______ career','long / successful / rewarding / higher'],
['4. ______ lessons','attend / have / skip / major'],
['5. ______ exams','take / pass / fail / sit / deepen'],
['6. ______ skills','language / communication / people / university']],[193,317]),gap(),P('<b>Complete the magazine’s small print.</b> Match verbs A-J to lines 1-10. Use each letter once.'),box('<b>A</b> write · <b>B</b> enrol · <b>C</b> deepen · <b>D</b> have · <b>E</b> work<br/><b>F</b> be · <b>G</b> attend/give · <b>H</b> get · <b>I</b> get · <b>J</b> sit'),table([
['1-5','6-10'],
['1. ___ on a course<br/>2. ___ a lecture<br/>3. ___ your knowledge<br/>4. ___ a degree or a scholarship<br/>5. ___ an exam','6. ___ a passion for a subject<br/>7. ___ a dissertation<br/>8. ___ in the field of science<br/>9. ___ of interest to you<br/>10. ___ expelled from school']]),P('H and I are identical on purpose. Either letter is accepted for either matching line.','tiny'),H(3,'Seven moves forward'),P('Complete the path with the phrases below. Change the verb form only when needed.'),box('settle down · go into · fall behind · major in · give up on · scrape through · go on to'),P('At first I could not 1 __________________ to study. After missing lessons, I began to 2 __________________. My tutor did not 3 __________________ me. I worked harder, but I only just managed to 4 __________________ the exam. Next year I hope to 5 __________________ a degree course and 6 __________________ Sociology. Later, I would like to 7 __________________ teaching.'),P('Circle the turning point. Explain how the tutor helped in one sentence.'),lines(1))
# PAGE 3
page();add(H(4,'People, not labels'),P('Match each description to a word in the bank. Then decide whether each caption describes <b>behaviour</b>, an <b>ability/learning difference</b>, or an <b>attitude to rules</b>. Some categories overlap.'),box('strict · lenient · dyslexic · gifted · self-disciplined · disruptive · a bully · a swot'),table([
['Gallery card','Word + category'],
['A. “I set a schedule and finish my work without reminders.”',''],
['B. “My teacher allows extra time and is relaxed about minor mistakes.”',''],
['C. “I have a learning difference that affects reading and spelling. Audio helps me study.”',''],
['D. “This student shows exceptional natural ability in music.”',''],
['E. “He keeps interrupting and prevents other people from working.”',''],
['F. “She uses her power to frighten another student.”',''],
['G. “Our teacher expects everyone to follow the rules exactly.”',''],
['H. “He studies all the time.” A classmate uses an unkind informal label.','']],[350,160],heights=[32]+[49]*8),gap(),box('<b>Language matters.</b> “A swot” is informal and disapproving. Dyslexic does not mean lazy, weak or less intelligent. Describe someone’s actions and support needs instead of using a label as an insult.'),P('<b>Rewrite a judgement.</b> Replace “She is lazy and weak” with a helpful comment about a specific behaviour and one practical form of support.'),lines(3))
# PAGE 4
page();add(H(5,'Then / now / once'),P('Tick <b>every</b> grammatically suitable form for the stated meaning. Context matters. In row 8, choose the form that explicitly presents the repeated action as an irritating habit.'),table([
['Context','Forms to consider'],
['1. A past state, no longer true:<br/>I ___ afraid of exams.','□ used to be  □ would be  □ was'],
['2. A repeated past action:<br/>At school, we ___ notes every Friday.','□ swapped  □ used to swap  □ would swap'],
['3. One completed event:<br/>On 6 June last year, I ___ one final exam.','□ took  □ used to take  □ would take'],
['4. A regular present routine:<br/>Most evenings she ___ her notes after dinner.','□ reviews  □ will review  □ would review'],
['5. A question about a past habit:<br/>___ skip lessons?','□ Did you use to  □ Did you used to'],
['6. A past state, no longer true:<br/>I ___ this subject, but now I love it.','□ didn’t use to like  □ wouldn’t like'],
['7. An irritating past habit:<br/>He ___ my work when we shared a desk.','□ was always copying  □ is always copying'],
['8. An irritating present habit:<br/>You ___ me in the middle of a sentence!','□ are always interrupting  □ interrupted']],[310,200]),gap(),H(6,'Copy editor’s desk'),P('Correct the <b>two form errors</b>. Keep the other two sentences: explain why each one works. Do not “correct” a valid alternative.'),P('A. Did you used to attend every lecture?<br/>B. My teacher would give us a short quiz every Monday.<br/>C. I didn’t used to enjoy writing essays.<br/>D. Our teacher always checks that everyone understands.'),table([['A / correction',''],['B / why it works',''],['C / correction',''],['D / why it works','']],[135,375],header=False,heights=[36]*4))
# PAGE 5
page();add(H(7,'An interview across time'),P('You are interviewing a former student. Build the questions from the notes. Use <b>used to</b> for past states/habits and <b>Past Simple</b> for one completed event. Then answer as yourself or as a fictional guest.'),box('<b>Model</b> / school • be small → Did your school use to be small?<br/>Yes. It used to have only six classrooms.'),P('<b>1</b> you • like exams • at primary school'),lines(2),P('<b>2</b> your teachers • give lots of homework • in those days'),lines(2),P('<b>3</b> what subject • you • choose • on your course application last Monday'),lines(2),P('<b>4</b> you • have a favourite teacher • when you were ten'),lines(2),P('<b>5</b> you • get a scholarship • in June 2025'),lines(2),gap(),P('<b>The portrait beneath the interview.</b> Write four short captions for your guest. Follow the required frames; the details can be invented.'),table([
['A repeated past action','Back then, I would ...'],
['A characteristic present action','These days, I’ll ...'],
['An annoying habit now','My classmate is always ...'],
['An annoying habit in the past','At school, my friend was always ...']],[185,325],header=False,heights=[39]*4),P('For ordinary habit questions use Present/Past Simple or used to. Habitual will/would usually belong in the answer, not the question.','tiny'))
# PAGE 6
page();add(H(8,'The memory column'),media('AUDIO A · Four readers, four memories','audio-a'),P('Before listening, underline the key idea in each statement. Listen once for the main point, then again for details. Match speakers 1-4 to A-E. One statement is extra.'),box('<b>A</b> A relative checked a childhood memory.<br/><b>B</b> Familiar places help the speaker give talks.<br/><b>C</b> The speaker doubts parts of an early memory.<br/><b>D</b> An unusual invented story helps with revision.<br/><b>E</b> The speaker says photographs always make memories accurate.'),table([['Speaker 1','Speaker 2','Speaker 3','Speaker 4'],['________','________','________','________']]),gap(),P('<b>Listen for evidence.</b> Answer briefly; do not guess from general knowledge.'),table([
['Question','Notes from the recording'],
['1. What did Speaker 1 do last Friday? What one detail was forgotten?',''],
['2. What can Speaker 2 remember well? What is difficult?',''],
['3. Which two objects appear in Speaker 3’s strange story?',''],
['4. Which two details make Speaker 4 doubt the memory?','']],[290,220],heights=[32]+[49]*4),gap(),P('<b>Caption check.</b> Which speaker’s words support each phrase? Write a number or “not claimed”.'),table([['a vivid memory','a vague memory','a photographic memory','a memory like a sieve'],['________','________','________','________']]),P('<b>Try a method.</b> Choose a narrative chain or a familiar-place route. Explain how you would remember these four words: lecture, degree, scholarship, dissertation.'),lines(3))
# PAGE 7
page();add(H(9,'Messages from a forgetful editor'),P('Match messages 1-7 to replies A-G. Underline the memory expression in each reply.'),table([
['Message','Reply bank'],
['1. “Is that name familiar?” ___<br/>2. “Why didn’t you send the photo?” ___<br/>3. “Can you remember our first lesson?” ___<br/>4. “How will the actor learn the lines?” ___<br/>5. “Remember: the room closes at six.” ___<br/>6. “What is the name of that café?” ___<br/>7. “What happened when they asked you?” ___','A. “I’ll bear that in mind.”<br/>B. “It completely slipped my mind.”<br/>C. “I drew a blank.”<br/>D. “Yes, it rings a bell.”<br/>E. “She’ll learn them by heart.”<br/>F. “Let me think back to that day.”<br/>G. “It escapes me just now.”']],[255,255]),gap(),P('Put the pairs on the right side of the clarity scale: <b>vague / distant</b>, <b>clear / vivid</b>. “Distant” can also mean far back in time.'),table([['Few details','Many details'],['________________________','________________________']]),P('Complete: I have a good memory <b>____</b> faces, but a terrible one <b>____</b> dates. My <b>____________</b> memory is the first one I can recall. A familiar smell can <b>____</b> my memory.'),H(10,'One spelling, six sounds'),media('AUDIO B · The ea sound studio','audio-b'),P('Listen to part 1. Sort <b>bread, clear, learn, mean, steak, wear</b> by their vowel sound. The model uses British English; you do not need to imitate an accent.'),table([['Sound partner','Word from the audio','Sound partner','Word from the audio'],['need','____________','here','____________'],['turn','____________','egg','____________'],['pay','____________','pair','____________']],[118,137,118,137]),gap(),P('Listen to part 2. Write the word you hear in each sentence, then say the full sentence.'),table([['1. Leave the ______ on the table.','4. What does this sign ______?'],['2. The instructions are ______.','5. He ordered a ______.'],['3. We ______ something new each day.','6. What do you ______ to college?']],header=False))
# PAGE 8
page();add(H(11,'Feature: The skills wall'),P('Read this original fictional feature. Fill gaps 1-4 with A-E. One sentence is extra. For each answer, circle the word or idea that connects it to the text.'),P('At Westbridge College, the students used to celebrate only exam results. Then Maya suggested a “skills wall”: a place to show abilities that marks did not always reveal. She was the brains behind the project, but she did not work alone. <b>[1 ___]</b> Together, the group collected drawings, recordings and models.'),P('One contributor, Sam, had little formal academic training in art. He was gifted at noticing patterns, though, and his drawings of geometric figures attracted attention. He used to trace pictures; now he creates his own designs. He hopes to pursue a career in design. <b>[2 ___]</b> Each week he attends a workshop to sharpen a skill he already has.'),P('Another student, Lina, speaks fluent Spanish and enjoys making things. Her display invites visitors to touch two surfaces: one smooth and one lumpy. A note asks them to describe the texture. It has to do with connecting words to experience. <b>[3 ___]</b> These sensory clues help her remember vocabulary, but she does not claim to have a photographic memory.'),P('The wall also includes a recording by a student who talks about grief after losing a pet. Another describes how he used to long to fit in. The stories remind visitors that remarkable ability does not make someone’s life simple. A good exam mark and a difficult day are not a contradiction.'),P('At the opening, a visitor called the project proof that everyone could become a genius overnight. Maya disagreed. <b>[4 ___]</b> The wall was meant to put people’s skills to good use and deepen their knowledge of one another. It was not a test of intelligence, and no one expected the display to be permanent.'),box('<b>A</b> For example, a rough surface brings one new word back to her mind.<br/><b>B</b> Several classmates helped her decide what to include.<br/><b>C</b> Yet he still needs practice, feedback and time to improve.<br/><b>D</b> One exhibition cannot support such a large claim.<br/><b>E</b> The room was closed because every student had passed an exam.'),P('<b>Read between the lines.</b> Mark Supported (S), Contradicted (C), or Not stated (N), and quote a short clue.'),table([['Statement','S / C / N + clue'],['1. Sam’s natural ability means he no longer practises.',''],['2. Lina uses associations to remember words.',''],['3. Maya received a scholarship for the project.','']],[310,200],heights=[30,37,37,37]))
# PAGE 9
page();add(H(12,'The language laboratory'),P('<b>A / Pair the meanings.</b> Choose the right partner for each meaning. Both partners are useful; write the complete collocation.'),table([
['Partners','Meaning → complete phrase'],
['acquire / sharpen + a skill','1. learn a new ability → _____________________<br/>2. improve an existing ability → _____________________'],
['be left / be found + unconscious','3. an event causes this condition → _____________________<br/>4. someone discovers the person → _____________________'],
['fall into / come out of + a coma','5. enter this condition → _____________________<br/>6. leave this condition → _____________________'],
['lose / regain + consciousness','7. become unconscious → _____________________<br/>8. become conscious again → _____________________'],
['remain / solve + a mystery','9. still not be understood → _____________________<br/>10. find the explanation → _____________________'],
['suffer / recover from + an injury','11. experience the injury → _____________________<br/>12. get better afterwards → _____________________']],[180,330],heights=[32]+[57]*6),gap(),P('<b>Two pairs, the same core meaning.</b> Rewrite each caption using the word in brackets. Keep the meaning and tense.'),P('13. The tree was struck by lightning. <b>(hit)</b>'),lines(1),P('14. I suddenly felt an urge to paint. <b>(got)</b>'),lines(1),P('<b>Sequence check.</b> Put these fictional report cards in a possible chronological order: <b>A</b> recovered from an injury; <b>B</b> fell into a coma; <b>C</b> came out of a coma. Order: ________'),box('<b>Context note.</b> These are expressions from a text about unusual abilities and injuries. An injury is not a method for acquiring a skill. For “lose your memory”, memory loss and loss of consciousness are different meanings.'))
# PAGE 10
page();add(P('The language laboratory / continued','h2'),P('<b>B / Six captions, one brain.</b> Match 1-6 to A-F.'),table([
['Meaning','Caption'],
['1. the organiser/inventor ___<br/>2. discuss new ideas ___<br/>3. very intelligent ___<br/>4. suddenly get an idea ___<br/>5. think about something constantly ___<br/>6. try very hard to remember ___','A. rack your brains<br/>B. have a brainwave<br/>C. be the brains behind it<br/>D. brainstorm ideas<br/>E. be brainy<br/>F. have it on the brain']],[255,255]),gap(),P('<b>C / The useful-phrase shelf.</b> Match a phrase to each mini-scene. Use every phrase once.'),box('read body language · see the big picture · take something for granted · make eye contact · put something to good use · have an effect on someone'),P('1. You use your language skills to help a new student. ______________________<br/>2. You notice what a person’s gestures communicate. ______________________<br/>3. You look directly into someone’s eyes. ______________________<br/>4. You understand the whole situation, beyond tiny details. ______________________<br/>5. You forget how lucky you are to have reliable support. ______________________<br/>6. An encouraging comment changes how someone feels. ______________________'),P('Which phrase uses “picture” figuratively? ______________________________','small'),P('<b>D / Word associations.</b> Draw a line to the meaning. Use the feature on page 8 if you need it.'),table([
['Word','Meaning bank'],
['1. texture ___<br/>2. lumpy ___<br/>3. trace ___<br/>4. grief ___<br/>5. long (verb) ___<br/>6. contradiction ___','A. want something very much<br/>B. deep sadness after a loss<br/>C. copy a picture by following its lines<br/>D. two ideas that cannot both be true<br/>E. how a surface feels<br/>F. containing small solid bumps']],[255,255]),P('Choose the best noun: <b>consciousness / creativity / intelligence</b>.<br/>7. the state of being awake and aware: __________________<br/>8. the ability to produce original ideas: __________________<br/>9. the ability to understand and learn: __________________'),P('Create one caption using a brain expression and one phrase from part C.'),lines(2))
# PAGE 11
page();add(H(13,'Watch closely: The room of ideas'),media('VIDEO · Animated visual memory challenge','video'),P('Watch the first two desk scenes. Some information appears <b>only on screen</b>. Pause whenever useful. Record what you actually see.'),table([
['Visual clue','Two years ago','Now'],
['Lessons: which days are marked attended or skipped?','',''],
['Exam result (pass mark = 50)','',''],
['Phone: on or off? Where is it?','','']],[184,163,163],heights=[32,47,40,44]),gap(),P('<b>Turn evidence into language.</b> Complete with your own details from the video.'),P('1. Alex used to ________________________________________________<br/><br/>2. These days, Alex _____________________________________________<br/><br/>3. Alex only just __________________ the old exam, but now ___________'),gap(),P('<b>The memory route.</b> Watch the room with eight objects. Use the route, then pause when the objects disappear. Write two objects at each stop. Replay to check.'),Route(),P('Which technique did you use: a place route, a story, or both? Explain one association. Do not judge your memory by one attempt.'),lines(2),P('<b>Second viewing:</b> describe one old habit with <b>would</b> and one current habit with <b>will</b>. Use actions, not states.','small'))
# PAGE 12
page();add(H(14,'Your page in the next issue'),P('Write a <b>100-130-word reader’s column</b>: <i>“How I learned to learn”</i>. It can be true or fictional. Or give a 90-second spoken column and use this space for notes.'),box('<b>Include these six ingredients:</b><br/>1. A former state with <b>used to</b> or <b>didn’t use to</b>.<br/>2. A repeated past action with <b>would</b>.<br/>3. A present routine with <b>Present Simple</b> or habitual <b>will</b>.<br/>4. An annoying present or past habit with <b>continuous + always</b>.<br/>5. A memory strategy and <b>two</b> memory expressions.<br/>6. <b>Two</b> education collocations, one phrasal verb and one expression with <b>brain</b>.'),P('Headline: ____________________________________________________'),lines(15),gap(),P('<b>Editor’s check</b> / □ Clear time references  □ Forms match meanings<br/>□ Collocations are complete  □ Ideas are connected  □ I checked alternatives','small'),P('<b>One phrase I can now use confidently:</b> ______________________________<br/><b>One point I want to revisit:</b> _________________________________________','small'),P('Independent supplementary material for Focus 4 Second Edition. Original tasks, fictional stories and newly synthesised media by English with Asya. No publisher pages or recordings are reproduced.','tiny'))
build('student-magazine.pdf',s,'The Learning Edit · Focus 4 1.1-1.4 · Student magazine')

# TEACHER KEY - explicit, compact pages with explanations and model answers.
k=[]
def ka(*a):k.extend(a)
def kp():ka(PageBreak())
ka(P('The Learning Edit / key','h1'),P('Для Аси · ответы, объяснения, допустимые варианты','call'),box('<b>Границы:</b> Focus 4 Second Edition, только 1.1-1.4. SB pp. 4-9; WB pp. 4-9; Word Store 1A-1E и связанная лексика. 14 заданий, ученический PDF - 12 страниц. На весь комплект: ориентировочно 2-3 урока по 50-60 минут. Медиа новые, голоса синтезированы; это не записи Pearson.'),P('Как проводить','h3'),P('Печатать A4, масштаб 100% или «по размеру страницы», можно двусторонне. Цвет помогает ориентироваться, но ответы не зависят от цвета. Аудио A: сначала общее понимание, затем детали; B: слушать и распределять слова. В видео разрешены остановки и повтор. Варианты для свободных ответов ниже - образцы, а не единственный ключ. Не оценивать память или личный опыт ученика баллами.'),H(1,'Choose your next chapter'),P('<b>1 A; 2 C; 3 B.</b> Noor: languages + city’s past/music. Max: calculating + models/practical problems. Eva: design + communities. Четвёртый курс - любой логичный вариант, например: <i>Ethical Business: Economics, Philosophy and Business Administration. Students examine how companies make decisions and develop communication and people skills.</i>'),H(2,'The collocation menu'),P('<b>1</b> university, bachelor’s, master’s; <b>2</b> higher, private, further; <b>3</b> long, successful, rewarding; <b>4</b> attend, have, skip; <b>5</b> take, pass, fail, sit; <b>6</b> language, communication, people.'),P('<b>Small print:</b> 1 B enrol; 2 G attend/give; 3 C deepen; 4 H/I get; 5 J sit; 6 D have; 7 A write; 8 E work; 9 F be; 10 H/I get. Два get взаимозаменяемы по буквам. Attend = слушать/посещать; give = читать лекцию. Enrol <b>on</b> a course, have a passion <b>for</b>, work <b>in the field of</b>. Get expelled = быть исключённым, не получить диплом.'),H(3,'Seven moves forward'),P('<b>1 settle down; 2 fall behind; 3 give up on; 4 scrape through; 5 go on to; 6 major in; 7 go into.</b> После could not, begin to, did not, managed to, hope to, would like to здесь исходные формы. Вставка 5 даёт “go on to a degree course”. Turning point: tutor did not give up on the learner. Вариант: <i>The tutor helped the student catch up instead of giving up on them.</i>'))
kp();ka(H(4,'People, not labels'),P('<b>A self-disciplined</b> - поведение/самоорганизация. <b>B lenient</b> - отношение к правилам. <b>C dyslexic</b> - особенность обучения. <b>D gifted</b> - способность. <b>E disruptive</b> - поведение. <b>F a bully</b> - поведение по отношению к другому. <b>G strict</b> - отношение к правилам. <b>H a swot</b> - неодобрительный ярлык на основе учебного поведения. Допускать аргументированное пересечение категорий.'),P('Вариант полезного комментария: <i>She has missed three assignments and is finding the reading difficult. Shorter reading sections and a clear study plan may help.</i> Не делать вывод о диагнозе, интеллекте или характере по поведению.'),H(5,'Then / now / once'),table([
['№','Принимать','Почему'],
['1','used to be; was','Оба подходят для прошлого состояния; would для данного значения состояния не берём.'],
['2','swapped; used to swap; would swap','Все три описывают повторение в заданном прошлом контексте. Used to дополнительно подразумевает изменение.'],
['3','took','Один завершённый экзамен в конкретную дату.'],
['4','reviews; will review','Настоящая рутина или характерное действие. Здесь will не обязательно будущее.'],
['5','Did you use to','После did форма use.'],
['6','didn’t use to like','Состояние: раньше не нравилось. Wouldn’t здесь меняет значение.'],
['7','was always copying','Временная рамка в прошлом.'],
['8','are always interrupting','Специально подчёркнутая раздражающая повторяемость.']],[28,190,292]),gap(),P('<b>Нюанс:</b> Simple + always также может передавать раздражение; continuous делает повторение особенно заметным. Если ученик сам предложит <i>You always interrupt me</i>, это верная фраза. Would be может описывать повторяющиеся ситуации в другом контексте; здесь проверяется бывшее постоянное состояние.'),H(6,'Copy editor’s desk'),P('<b>A</b> Did you <b>use</b> to attend every lecture?<br/><b>B</b> Без исправления: habitual would + регулярное действие в прошлом.<br/><b>C</b> I didn’t <b>use</b> to enjoy writing essays.<br/><b>D</b> Без исправления: Present Simple + always - корректная настоящая привычка. Не обязательно заменять на is always checking.'))
kp();ka(H(7,'An interview across time'),P('<b>1</b> Did you use to like exams at primary school?<br/><b>2</b> Did your teachers use to give lots of homework in those days?<br/><b>3</b> What subject did you choose on your course application last Monday?<br/><b>4</b> Did you use to have a favourite teacher when you were ten?<br/><b>5</b> Did you get a scholarship in June 2025?'),P('Допускать перестановку обстоятельств. “Did your teachers give ...?” само по себе грамматично, но здесь инструкция просит used to для практики формы. Неполное выполнение формата не равно грамматической ошибке.'),P('<b>Captions:</b> <i>Back then, I would swap notes with a friend. These days, I’ll review my notes after dinner. My classmate is always checking her phone. At school, my friend was always losing his pens.</i> Другие логичные действия подходят. Не применять привычечное will/would к have в значении обладания, be, like.'),H(8,'The memory column'),P('<b>Matching: 1 B; 2 A; 3 D; 4 C. Extra E.</b><br/>1. He gave a short talk without notes last Friday; he forgot a researcher’s name.<br/>2. Good memory for colours; terrible memory for dates.<br/>3. A giant key and a cup of coffee (the key was swimming through it).<br/>4. The photograph shows a blue door, not red; her sister says the tree belonged to their second school.'),P('<b>Caption check:</b> vivid = 2; vague = 4; photographic = <b>not claimed</b>; sieve = 1. Speaker 2 reports an assumption and corrects it. Не засчитывать 2 как подтверждение photographic memory.'),P('Открытая часть: <i>I imagine entering a lecture hall, finding a degree on a chair, a scholarship letter on the desk and a dissertation by the window.</i> Любая связная цепочка/маршрут; качество реального запоминания не оценивается.'),H(9,'Messages from a forgetful editor'),P('<b>1 D; 2 B; 3 F; 4 E; 5 A; 6 G; 7 C.</b> Expressions: rings a bell; slipped my mind; think back to; learn by heart; bear in mind; escapes me; drew a blank.'),P('<b>Scale:</b> few details = vague/distant; many = clear/vivid. Distant может обозначать и давность; vivid - отчётливость, а не доказанную точность. <b>for; for; earliest; jog.</b> Первое воспоминание может оставаться vague. “Good memory for”, но “a memory of an event”.'))
kp();ka(H(10,'One spelling, six sounds'),P('<b>need → mean /iː/; here → clear /ɪə/; turn → learn /ɜː/; egg → bread /e/; pay → steak /eɪ/; pair → wear /eə/.</b><br/>Part 2: 1 bread; 2 clear; 3 learn; 4 mean; 5 steak; 6 wear.'),P('British English - опорная модель из 1.3. В современных и региональных акцентах clear/wear могут звучать иначе; не штрафовать за нормальную акцентную вариативность. Цель: ea не имеет единственного произношения.'),H(11,'The skills wall'),P('<b>1 B:</b> she did not work alone → several classmates → together/the group.<br/><b>2 C:</b> природная способность и карьерный план → Yet he still needs practice → Each week/workshop.<br/><b>3 A:</b> texture/sensory experience → rough surface/new word → These sensory clues.<br/><b>4 D:</b> become a genius overnight → such a large claim → умеренная цель выставки. <b>Extra E</b> не поддерживается соседними предложениями.'),P('<b>Inference:</b> 1 C - “Each week he attends a workshop” / “still needs practice”. 2 S - sensory clues help her remember vocabulary. 3 N - про scholarship для Maya ничего нет. Отсутствие сведений не означает отрицание.'),P('Текст художественный. Он закрепляет лексику необычных способностей, но не повторяет устаревшие научные обобщения или утверждения о травме как полезном способе развития таланта.'),H(12,'The language laboratory · A'),P('<b>1</b> acquire a skill; <b>2</b> sharpen a skill; <b>3</b> be left unconscious; <b>4</b> be found unconscious; <b>5</b> fall into a coma; <b>6</b> come out of a coma; <b>7</b> lose consciousness; <b>8</b> regain consciousness; <b>9</b> remain a mystery; <b>10</b> solve a mystery; <b>11</b> suffer an injury; <b>12</b> recover from an injury.'),P('<b>13</b> The tree was <b>hit</b> by lightning. Struck/hit - допустимые синонимы в этом контексте.<br/><b>14</b> I suddenly <b>got an urge</b> to paint. Felt/got - ощущение/возникновение желания; смысл близок.<br/><b>Sequence:</b> B → C → A. Сначала кома, затем выход из неё, затем восстановление после травмы.'),P('Be left unconscious описывает результат события, не обязательно сознательное оставление человека без помощи. Recover <b>from</b>, suffer an injury без from; lightning без a, consciousness без артикля. Lose your memory = потерять память; lose consciousness = потерять сознание.'))
kp();ka(H(12,'The language laboratory · B-D'),P('<b>B:</b> 1 C; 2 D; 3 E; 4 B; 5 F; 6 A.<br/><b>C:</b> 1 put something to good use; 2 read body language; 3 make eye contact; 4 see the big picture; 5 take something for granted; 6 have an effect on someone. Figurative picture: <b>see the big picture</b>.'),P('<b>D:</b> 1 E; 2 F; 3 C; 4 B; 5 A; 6 D; 7 consciousness; 8 creativity; 9 intelligence.<br/>Caption model: <i>The brains behind the club helped us put our language skills to good use.</i> Другие сочетания возможны. Racking your brains - искать решение/вспоминать, brainstorm - предлагать идеи; они не взаимозаменяемы во всех случаях.'),H(13,'The room of ideas'),table([
['Clue','Two years ago','Now'],
['Lessons','Monday, Wednesday, Friday skipped; Tuesday and Thursday attended.','Monday to Friday attended.'],
['Result','51/100, pass mark 50: only just passed.','88/100, pass mark 50: did well.'],
['Phone','On, on the desk.','Off, inside a box.']],[82,214,214]),gap(),P('<b>Models:</b> Alex used to skip lessons three days a week. These days, Alex attends lessons every weekday / will put the phone in a box before studying. Alex only just <b>scraped through</b> the old exam, but now <b>gets good marks / has done well in this exam</b>. Произвольное утверждение, что раньше он провалил экзамен, неверно: 51 выше проходного 50.'),P('<b>Route:</b> door = bread + key; desk = coffee + eggs; window = yoghurt + onion; shelf = orange juice + olives. Принимать cup of coffee, a carton of yoghurt, a jar of olives, orange juice carton и другие точные описания. Порядок двух объектов в одной точке не важен.'),P('Видео: 90 секунд, шесть сцен; ответы о числах, днях и предметах не произносятся голосом. Их необходимо увидеть. После исчезновения предметов ученик останавливает ролик. Нет ограничения на количество просмотров. Маршрут и словесная история - равно допустимые способы.'),P('<b>Extra models:</b> Back then, Alex would skip lessons on Mondays. Now, Alex will put the phone away before studying. Не требовать именно этих фраз, если другой ответ соответствует экрану.'))
kp();ka(H(14,'Your page in the next issue'),P('Проверять смысл, связность и шесть ингредиентов из инструкции. Отмечать удачные сочетания. Если отсутствует требуемая форма, предложить дополнить; не называть другой грамматически верный способ выражения ошибкой.'),box('<b>Образец · 104 слова</b><br/><br/><b>A different kind of revision</b><br/>I didn’t use to be confident about exams. At school, I would read the same page again and again, but I often drew a blank in class. My friend was always interrupting me, so studying together was difficult. Now I review my notes in a quiet room and use a familiar-place route. A strange image can jog my memory. I had a brainwave: why not put each new phrase in an imaginary room? This helps me deepen my knowledge. I want to enrol on a language course and go on to university. I still forget things, but I know which methods help me learn.'),P('В тексте: former state; would action; Present Simple; past continuous + always; draw a blank/jog memory; deepen knowledge/enrol on a course; go on to; have a brainwave. Можно использовать и своё содержание, и опыт вымышленных героев.'),P('Карта покрытия','h3'),table([
['Источник','Где закрепляется'],
['1.1 / SB 4-5, WB 4-5; WS1A-1C','1-4, 7, 11, 13-14: образование, направления, phrasal verbs, все группы сочетаний и 8 характеристик.'],
['1.2 / SB 6, WB 6; reference 148','5-7, 8, 13-14: привычки и состояния, отрицание, вопрос, once vs repeated, will/would, continuous + always.'],
['1.3 / SB 7, WB 7; WS1D','8-10, 13-14: память, два метода, все 7 дополнительных идиом WB, слушание, 6 звуков ea.'],
['1.4 / SB 8-9, WB 8-9; WS1E','11-14: gapped reading, inference, 8 пар WS1E, 6 brain expressions, 6 WB collocations, словарь чтения.']],[172,338]),gap(),P('Полный поэлементный реестр: <link href="'+BASE+'coverage.md" color="#25635e"><u>coverage.md</u></link>. Скрипты аудио и видео - на следующих страницах. Материалы 1.4-1.6 на платформе сохранены. Темы verb patterns (1.5) и speaking strategies (1.6) здесь не проверяются.','small'))
C=json.loads((Path(__file__).parent/'content.json').read_text())
kp();ka(P('Audio A / transcript','h1'),P('Сначала слушать без текста; затем открывать для проверки. Текст новый, истории вымышлены.','small'))
for seg in C['audioA']:ka(P(seg['name'],'h3'),P(seg['text']))
kp();ka(P('Audio B + video / transcripts','h1'))
for seg in C['audioB']:ka(P(seg['name'],'h3'),P(seg['text']))
ka(P('The room of ideas · video narration','h2'))
start=0
for seg in C['video']:
 ka(P(f"{start:02d}-{start+seg['duration']:02d} sec / {seg['scene']}",'h3'),P(seg['text'],'small'));start+=seg['duration']
ka(P('В narration намеренно нет ответов по визуальным объектам, датам и баллам. Описание этих экранных данных приведено в ключе к заданию 13.','tiny'))
build('teacher-key.pdf',k,'The Learning Edit · Teacher key and transcripts')
shutil.copy2(Path(__file__).parent/'coverage.md',OUT/'coverage.md')
for n in ['student-magazine.pdf','teacher-key.pdf','coverage.md']:
 target=ROOT/'output/pdf/focus4-review'/n;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(OUT/n,target)
print('Built PDFs in',OUT)
