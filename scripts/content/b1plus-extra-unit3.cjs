const {choice,cards,sequence,dialogue,writing}=require('./b1plus-extra-helpers.cjs');
const picture='../assets/b1plus-extra/unit3.png';
const pictureAlt='Four working-life scenes: A, a woman puts her phone in a desk drawer; B, a man connects his laptop to a wall socket; C, an organiser compares plans on a calendar; D, a candidate and interviewer talk across a desk.';
module.exports=[
{code:'3A',title:'The Focus Plan',pages:[32,33,34],gb:111,story:'Maya has one afternoon to prepare an exhibition proposal. Help her protect her concentration, make a backup plan and explain which decisions are firm.',outcomes:['I can distinguish a condition, an exception, a precaution and an unchanged decision.','I can use unless, even if, in case and in case of with the right structure.','I can discuss a realistic work or study routine.'],stations:['Read the situation','Test the plan','Make it work'],tasks:[
cards('A working routine','Use the picture and the extra facts to complete the notes. There is one extra card. Each answer is used once.',['deal with a challenge','avoid distractions','meet the deadline','fall behind schedule','lose concentration'],[
['Scene A: Maya puts her phone away to ____.','avoid distractions','Removing the phone removes a possible interruption.'],
['Scene B: the laptop battery is almost empty. Connecting it helps Leo ____ without abandoning his work.','deal with a challenge','The battery problem is a challenge he responds to.'],
['Scene C: the organiser has promised to send the plan by five. She wants to ____.','meet the deadline','A deadline is the latest agreed completion time.'],
['Extra fact: loud music makes Maya unable to focus. It makes her ____.','lose concentration','Lose concentration means become unable to focus.']
],{image:picture,imageAlt:pictureAlt,hint:'The image shows actions. The extra facts supply the purpose and timing; do not guess someone’s personality from a picture.'}),
choice('Four different meanings','Choose the expression that keeps the meaning in brackets.',[
['I will not open my messages ____ I finish this paragraph. (Finishing is the condition.)','unless','Unless means if not: if I do not finish, I will not open them.',['in case','even if','unless']],
['I will take my break at three ____ I still have work to do. (My decision will not change.)','even if','Even if introduces a condition that does not change the decision.',['unless','even if','in case of']],
['I will save a copy now ____ the laptop crashes later. (A precaution.)','in case','The saving happens before the possible problem, as a precaution.',['in case','unless','in case of']],
['____ a power cut, use the printed contact list. (A formal instruction followed by a noun phrase.)','In case of','In case of is followed by a noun phrase: a power cut.',['Even if','Unless','In case of']],
['I will not send the proposal unless Jo ____ the figures.','checks','Use a present form after unless for this future condition.',['will check','checks','checking']],
['Take the charger in case the battery ____ low.','gets','The possible future situation uses a present form after in case.',['gets','will get','getting']]
],{hint:'Ask: only if, regardless, prepare beforehand, or formal instruction + noun?'}),
sequence('Explain the backup plan',[
['A precaution before a possible delay.',['in case','I will leave early','there is a delay.'],'I will leave early in case there is a delay.','In case introduces the possible problem we prepare for.'],
['An unchanged decision.',['we will open the exhibition.','Even if','it rains,'],'Even if it rains, we will open the exhibition.','The rain will not change the decision.'],
['A condition for sending.',['I will not send the file','Jo approves it.','unless'],'I will not send the file unless Jo approves it.','Without approval, the file will not be sent.']
]),
choice('The afternoon briefing','Watch the visual briefing or read its accessible transcript. Choose the plan that preserves Maya’s meaning.',[
['At 2.00, should Maya wait for a computer problem before saving the backup?','No, she saves it before a possible problem.','The backup is a precaution, not an action delayed until the problem happens.',['Yes, she must wait.','No, she saves it before a possible problem.','She has decided not to save it.']],
['Jo has not approved the figures. What should Maya do?','Keep the proposal as a draft.','Approval is a necessary condition for sending it.',['Send it immediately.','Delete the figures.','Keep the proposal as a draft.']],
['At 3.00, Maya still has work. What happens to her break?','She still takes it.','Even if means the unfinished work does not change this decision.',['She still takes it.','She must cancel it.','Jo chooses a new time.']]
],{video:true,passage:'Briefing: At two, save a backup in case the computer stops working. Do not send the proposal unless Jo approves the figures. At three, take a short break even if the proposal is unfinished. In case of a power cut, use the printed contact list.',hint:'Compare what happens now with what might happen later. The plan gives different kinds of conditions.'}),
choice('Listen for the practical consequence','Listen to the original course conversations, then answer these new questions. The speakers are real people from SB audio 3.01.',[
['Conversation 1: which two activities are both mentioned?','an online seminar and tennis','The speaker lists an essay, lunch, a seminar and tennis.',['a meeting and swimming','an online seminar and tennis','shopping and a film']],
['Conversation 3: when should the café expect lunch?','1.15','The group is fifteen minutes behind schedule, so lunch is at quarter past one.',['12.45','1.00','1.15']],
['Conversation 5: which activity comes after getting up?','swimming','The routine is getting up at six and swimming at six thirty.',['swimming','writing a report','watching television']],
['Conversation 8: how much time is left for the report?','two days','The first speaker says that they have only two days.',['two hours','two days','two weeks']]
],{audio:'3.01',hint:'Listen for actions, times and the consequence. You can pause and repeat; the transcript is available.'}),
dialogue('Negotiate a workable afternoon','Use Maya’s situation or your own work/study task. Agree a routine with a partner; you can practise orally and keep only optional notes.',[
'A: name the task and one distraction. Ask for a practical suggestion.',
'B: suggest a precaution using in case; explain what it prepares for.',
'A: state one necessary condition with unless and one firm decision with even if.',
'B: check the plan, suggest a break and agree the first action. Then swap roles.'
],['We distinguish a precaution from a condition.','We include unless, even if and in case meaningfully.','Our plan is realistic and we respond to each other.'],"A: I need to prepare a report, but my phone distracts me. B: Put it away, and save your work in case the laptop crashes. A: I will not send it unless I check the figures. I will take a break even if I am not finished. B: Good. Shall we start with the figures and review the plan at three?")
]},
{code:'3B',title:'A Gig Worth Taking?',pages:[35,36,37],gb:112,story:'An arts centre offers Eli a one-day event job. Help Eli separate rules from choices, check the conditions and write an honest application.',outcomes:['I can explain permission, obligation and lack of necessity.','I can discuss benefits and limitations of gig work.','I can write a clear covering email using relevant evidence.'],stations:['Read the offer','Clarify the rules','Make an informed choice'],tasks:[
cards('What the offer really says','Complete the organiser’s notes. There is one extra card. The pictures provide the setting; the notes provide the facts.',['take responsibility','be your own boss','gain experience','a steady job','handle the ups and downs'],[
['A one-day event is temporary; it is not ____.','a steady job','A steady job continues regularly; a one-day job does not establish that.'],
['Eli has not run an event before. Assisting an experienced organiser can help him ____.','gain experience','Gain experience means learn by doing real work.'],
['The organiser expects Eli to check the guest list and ____ for keeping it accurate.','take responsibility','Take responsibility for means accept a duty or be accountable.'],
['Some weeks have many jobs, others have none. Eli needs to ____.','handle the ups and downs','The phrase refers to coping with good and difficult periods.']
],{image:picture,imageAlt:pictureAlt,hint:'Temporary work is not automatically good or bad. Separate what the offer promises from what you hope it will provide.'}),
choice('Required, optional or prohibited?','Choose the form that matches the rule in brackets.',[
['All staff ____ wear an event badge. (This is the expected rule.)','are supposed to','Be supposed to describes an expected duty or rule.',['are supposed to','are allowed to','do not need to']],
['You ____ bring your own lunch; the centre provides it. (It is optional.)','do not need to','Lack of necessity is different from prohibition.',['are not allowed to','have got to','do not need to']],
['Visitors ____ enter the staff office. (Entry is prohibited.)','are not permitted to','Not permitted means prohibited; not necessary means optional.',['are permitted to','are not permitted to','do not need to']],
['The guest list needs to be ____ before the doors open.','checked','Needs to be + past participle focuses on the action required.',['checked','check','checking']],
['It is essential ____ the agreed finish time.','to confirm','Essential is followed here by a to-infinitive.',['confirming','confirm','to confirm']],
['Yesterday Eli ____ leave early to catch his bus. (Past necessity.)','had to','Had to expresses past necessity; have got to is not used as had got to here.',['has got to','had to','is supposed to']]
],{hint:'First decide whether the rule requires, allows, forbids or leaves a choice. Then check the verb pattern.'}),
sequence('Ask before accepting',[
['Ask about permission.',['to take photos?','Are we','allowed'],'Are we allowed to take photos?','Be allowed to + infinitive asks about permission.'],
['Ask for a deadline.',['When does','need to be','the list','finished?'],'When does the list need to be finished?','Need to be + past participle asks when the action must be completed.'],
['Confirm an obligation.',['to arrive','at eight.','We are supposed'],'We are supposed to arrive at eight.','Be supposed to expresses the agreed expectation.']
]),
choice('Read the revised job card','Watch the visual job briefing or read it below. Separate explicit conditions from assumptions.',[
['Which condition is stated clearly?','The shift ends at six.','The briefing gives both start and end times.',['Future weekly work is guaranteed.','The shift ends at six.','Travel costs will be repaid.']],
['Does “lunch is provided” mean Eli is forbidden to bring food?','No. It removes the need to bring lunch.','Not needing to do something does not mean being forbidden to do it.',['No. It removes the need to bring lunch.','Yes. Food from home is forbidden.','Only the manager can eat.']],
['What needs clarification before accepting?','whether travel costs are included','The card says nothing about travel costs; that cannot be inferred.',['where the badge is collected','when the shift starts','whether travel costs are included']]
],{video:true,passage:'Job card: Saturday, 10 a.m.–6 p.m., at the arts centre. A fixed fee is agreed before work begins. Collect a badge at reception. Staff are allowed to use the break room. Lunch is provided. Check the guest list before 11 a.m. This is a single event; further work is not guaranteed.',hint:'Use only the written conditions. An attractive offer can still leave useful questions unanswered.'}),
choice('Two people, different priorities','Listen to the original webinar, SB audio 3.03. These new questions compare Paul and Cybil; they do not present either experience as universal.',[
['Why did Paul start delivering orders?','He had lost his marketing job.','He explains that he could not find another job after losing his marketing role.',['He had lost his marketing job.','He wanted to become an artist.','He already owned a supermarket.']],
['Which pressure does Paul describe?','feeling that he must accept every offer','Although he can choose his hours, he feels pressure to say yes.',['being unable to drive','feeling that he must accept every offer','having too much paid leave']],
['What activity does Cybil especially want time for?','painting','She identifies painting as her real passion.',['marketing','driving','painting']],
['Why are savings important in Cybil’s account?','She has unpaid periods without work or when ill.','She describes no work/no pay and no paid holidays.',['She has unpaid periods without work or when ill.','She is buying the arts centre.','Her clients pay a fixed salary every month.']]
],{audio:'3.03',hint:'Notice the difference between flexibility and financial security. Their accounts describe two individuals, not every gig worker.'}),
writing('Write Eli’s covering email','Write 70–100 words to the arts centre. Use the facts below, with no invented qualifications. Ask one relevant question before accepting.', 'Facts: Eli helped at two college exhibitions; he kept a guest list and welcomed visitors; he can work this Saturday; he wants event experience. Mention the advertised role, connect two strengths to evidence, confirm availability and ask about travel costs.',['My reason for writing and the role are clear.','I support my strengths with the supplied experience.','I ask a relevant question and close politely.'], 'Dear Events Team, I am writing to apply for the assistant role at your Saturday event. I helped at two college exhibitions, where I welcomed visitors and kept the guest list accurate. These experiences taught me to stay organised and communicate clearly with different people. I am available this Saturday and would welcome the chance to gain more event experience. Before confirming the arrangement, could you tell me whether travel costs are included in the fee? Thank you for considering my application. Kind regards, Eli')
]},
{code:'3C',title:'Show the Strength, Not the Label',pages:[38,39],gb:113,story:'Nadia wants a role in a community arts team. Help her turn vague claims into evidence, ask for clarification and answer an interview question honestly.',outcomes:['I can describe strengths with specific evidence.','I can use negative prefixes without changing the intended meaning.','I can clarify an interview question and respond with a relevant example.'],stations:['Find the evidence','Refine the answer','Practise the interview'],tasks:[
cards('Evidence before adjectives','Complete the interview notes using the extra facts. The picture shows the setting; it cannot prove a person’s strengths. One card is extra.',['responsible','flexible','enthusiastic','independent','insensitive'],[
['Nadia checks the guest list carefully and owns any mistakes. She is ____.','responsible','Her actions show that she takes her duties seriously.'],
['When the room changes, she adapts her plan calmly. She is ____.','flexible','Flexibility means adapting to a different situation.'],
['She can prepare a display without constant supervision. She is ____.','independent','Independent describes working without continuous help.'],
['She enjoys the project and eagerly suggests useful ideas. She is ____.','enthusiastic','Enthusiasm is positive interest and energy.']
],{image:picture,imageAlt:pictureAlt,hint:'Look at the specific behaviour in each note. A confident appearance is not evidence of every professional skill.'}),
choice('Negative prefixes, precise meanings','Choose the word that describes the behaviour, without making a broader judgement about the person.',[
['A reply makes fun of a colleague’s difficulty and ignores their feelings. The reply is ____.','insensitive','Insensitive means not considering other people’s feelings.',['inflexible','insensitive','independent']],
['Someone refuses every change to an agreed plan. In this situation they are ____.','inflexible','The issue is unwillingness to adapt.',['unemployed','unenthusiastic','inflexible']],
['A meeting starts at a different time every week, with no pattern. Its timing is ____.','irregular','Irregular means not following a consistent pattern.',['irregular','unnecessary','unprofessional']],
['The applicant says she is ____ to work on Sundays: she does not want to do that.','unwilling','Unwilling means not wanting or agreeing to do something.',['irresponsible','unwilling','uncertain']],
['The instructions do not make the task understandable. They are ____.','unclear','Unclear describes the instructions, not the ability of the reader.',['unlucky','unpopular','unclear']]
],{hint:'in-, ir- and un- are not interchangeable. Learn each word with its meaning, not only its prefix.'}),
sequence('Ask a useful clarification',[
['Check the meaning of a phrase.',['by “flexible hours”?','What do you mean'],'What do you mean by “flexible hours”?','What do you mean by + phrase asks for clarification.'],
['Check whether a university example is relevant.',['an example','Can I use','from university?'],'Can I use an example from university?','The question checks relevance before giving a long answer.'],
['Introduce a strength.',['is that I stay calm.','One of my','main strengths'],'One of my main strengths is that I stay calm.','One of my main strengths is that introduces a specific quality.']
]),
choice('Choose the stronger evidence','Watch Nadia’s preparation notes or read them below. Choose what is supported; do not invent achievements.',[
['Which answer demonstrates responsibility?','I spotted an error, told the team and corrected the list.','It describes a specific action and follow-through.',['I am perfect at everything.','I spotted an error, told the team and corrected the list.','People always like confident applicants.']],
['What should Nadia clarify before answering the second question?','whether the interviewer means hours or tasks','Flexible can refer to different things in this interview context.',['the company’s logo colours','the interviewer’s age','whether the interviewer means hours or tasks']],
['Which limitation is honest and relevant?','She has not managed paid staff yet.','Her volunteering experience does not prove experience managing paid staff.',['She has not managed paid staff yet.','She has never helped at an event.','She cannot work with anyone.']]
],{video:true,passage:'Nadia’s notes: At a volunteer exhibition I spotted a mistake in our guest list, told the team and corrected it before opening. I have worked with volunteers, but I have not managed paid staff yet. The interviewer may ask whether I am flexible. I should check whether they mean working hours or taking on different tasks.'}),
choice('Hear the word, choose the meaning','Listen to the eight adjectives in the original human recording 3.06. Use the word’s position in the list to identify its meaning.',[
['Word 3: which behaviour fits?','adapting when a plan changes','Word 3 is flexible.',['avoiding every change','adapting when a plan changes','ignoring a deadline']],
['Word 4: which behaviour fits?','working without constant supervision','Word 4 is independent.',['working without constant supervision','never accepting any advice','always working alone by choice']],
['Word 6: which behaviour fits?','taking duties seriously','Word 6 is responsible.',['being interested in everything','wanting a different job','taking duties seriously']],
['Word 8: which meaning fits?','ready to do something','Word 8 is willing.',['ready to do something','certain of success','never feeling nervous']]
],{audio:'3.06',hint:'The recording lists adjectives, not people. Match the meanings, then repeat a word if you want to practise its stress.'}),
dialogue('An interview with room to clarify','Role-play an interview for an arts-team assistant. Use Nadia’s evidence or true examples of your own. Do not invent qualifications.',[
'A: ask about one strength relevant to welcoming visitors.',
'B: name a strength and give a specific action that demonstrates it.',
'A: ask whether the applicant is flexible. B: clarify whether this means hours or tasks.',
'A: clarify your question. B: answer honestly, name one limitation and ask a relevant question. Swap roles.'
],['My strength is supported by an example.','I check an unclear question before answering.','I answer honestly and ask a relevant question.'], 'A: What would you bring to the team? B: One of my strengths is that I am responsible. At a volunteer event, I found a mistake in the guest list and corrected it before opening. A: Are you flexible? B: Do you mean working hours or different tasks? A: Different tasks. B: Yes, I am willing to help with displays or reception. I have not managed paid staff yet. What training is available?')
]},
{code:'3D',title:'This Job or That One?',pages:[40,41],gb:114,story:'Three friends are considering different ways of working. Compare their reasons, make a respectful recommendation and explain your own preferences.',outcomes:['I can use would rather, would prefer and prefer with the right verb forms.','I can separate a stated preference from an assumption.','I can explain a preference and respond to someone else’s choice.'],stations:['Compare the reasons','Choose the wording','Make your recommendation'],tasks:[
choice('Same scene, different preferences','Read the friends’ statements alongside the pictures. Choose the statement supported by their words.',[
['Maya, scene A: “I prefer working at home because it is quiet.” Which conclusion is justified?','Quiet helps her choose a workplace.','She gives quiet as a reason; she says nothing about disliking people.',['She dislikes all her colleagues.','Quiet helps her choose a workplace.','She never works in an office.']],
['Leo, scene B: “Today I would prefer to work at the café; the connection here is unreliable.” Is this necessarily his usual preference?','No, he is choosing for today.','Today makes this a particular situation.',['Yes, he always prefers cafés.','Yes, he has left his job.','No, he is choosing for today.']],
['Nadia, scene D: “I would rather ask a question than pretend I understand.” What does she prefer?','clarifying uncertainty','She compares asking with pretending; she does not reject the interview.',['clarifying uncertainty','ending the interview','avoiding all questions']]
],{image:picture,imageAlt:pictureAlt,hint:'A stated reason is evidence. Clothes, a facial expression or one decision cannot tell you a person’s entire personality.'}),
choice('Preferences that sound natural','Choose the form that completes each preference.',[
['I would rather ____ with a small team than work alone.','work','Would rather takes a bare infinitive.',['to work','working','work']],
['In general, I prefer working outdoors ____ sitting in an office.','to','Prefer -ing to -ing compares general preferences.',['than','to','from']],
['Today I would prefer ____ after lunch.','to meet','Would prefer is followed by a to-infinitive.',['to meet','meeting','meet']],
['I would rather ____ the salary today.','not discuss','The negative is would rather not + bare infinitive.',['not to discuss','to not discuss','not discuss']],
['I would prefer ____ a decision until Friday.','not to make','The negative is would prefer not to + infinitive.',['not make','not to make','not making']],
['For a strong preference: I would ____ rather take the train.','much','Much/far rather emphasises a preference.',['much','more','very']]
],{hint:'Would rather + verb; would prefer + to + verb; prefer + -ing + to + -ing.'}),
cards('Same choice, different reasons','Watch the original BBC street interviews. Match the stated reason with the job chosen by that speaker. Each job card is used once; one is extra.',['a farmer','an author','a politician','a teacher','an engineer'],[
['Dara likes children and is used to working with them. She chooses ____.','a teacher','Dara connects her preference with her experience of children.'],
['Des wants to reach people through books and work from home. He chooses ____.','an author','Des gives these reasons for preferring writing to engineering.'],
['Eva changes her first answer because she does not enjoy arguing. Her final choice is ____.','a farmer','Eva corrects politician to farmer; listening to the final decision matters.'],
['Tian gives the opposite reason: she likes arguing. She chooses ____.','a politician','Tian and Eva respond differently to the same pair of options.']
],{sourceVideo:'3D',hint:'The speakers express personal preferences, not facts about every person in a job. Listen for corrections as well as first answers.'}),
choice('A recommendation with a condition','Watch the choice briefing or read the profiles. Recommend according to the stated priorities, not your own preferences.',[
['Which role best matches Mina’s stated priority?','the library workshop assistant','It involves explaining activities to visitors; Mina prefers helping people learn.',['the library workshop assistant','the overnight stock checker','the solo archive scanner']],
['Which role best matches Tom’s stated priority?','the solo archive scanner','The brief says the scanning role has predictable tasks and independent work.',['the busiest reception desk','the solo archive scanner','the library workshop assistant']],
['Which question remains useful for both?','What are the hours and training arrangements?','A preference is not enough to accept a job; those details are not supplied.',['Why do you dislike all people?','Why do you never read?','What are the hours and training arrangements?']]
],{video:true,passage:'Choice briefing: Mina would rather help people learn than spend the whole day on her own. Tom prefers predictable tasks and independent work. A library workshop assistant explains activities to visitors. A solo archive scanner follows a regular scanning routine. An overnight stock checker works through the night. Hours and training details for the first two roles still need checking.'}),
sequence('Disagree without dismissing',[
['Explain a general preference.',['to working alone.','I prefer','working with people'],'I prefer working with people to working alone.','Prefer + -ing + to + -ing compares two activities.'],
['Politely avoid an immediate decision.',['not to decide','I would prefer','today.'],'I would prefer not to decide today.','Would prefer not to + infinitive makes the negative.'],
['A specific choice.',['the first role.','I would','go for'],'I would go for the first role.','Would go for can mean would choose.']
]),
dialogue('A choice you can explain','Compare two jobs or two study arrangements. Different personal preferences are valid. Ask a follow-up question rather than trying to win an argument.',[
'A: offer two options and ask which your partner would rather choose.',
'B: choose using would rather or would prefer and give a reason.',
'A: respond respectfully, give your own preference and ask one follow-up question.',
'B: answer the question, mention one drawback and state what you would need to know before deciding. Swap roles.'
],['We use two different preference structures accurately.','We support choices with reasons and acknowledge a drawback.','We respond respectfully and ask a useful follow-up question.'], 'A: Would you rather lead a workshop or prepare its materials? B: I would prefer to lead it because I enjoy explaining things. A: That makes sense. I prefer preparing materials to speaking to a group. How would you handle a difficult question? B: I would ask for clarification and check the answer if necessary. Leading a workshop could be tiring, so I would want to know how long it lasts.')
]}
];
