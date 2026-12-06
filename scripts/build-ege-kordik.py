"""Original practice across the topic/grammar areas in Kordik's 2021 matrix.
No textbook exercise text or the author's matrix is reproduced.
"""
from pathlib import Path
import json

ROOT=Path(__file__).resolve().parents[1]
modules=[]
def choice(prompt, options, answer, why):
    assert answer in options
    return dict(type='choice',prompt=prompt,options=options,answer=answer,explanation=why)
def order(prompt, tokens, answer, why):
    return dict(type='order',prompt=prompt,tokens=tokens.split('|'),answer=answer,explanation=why)
def speak(prompts,models):
    return dict(type='speak',title='Скажи своими словами',prompts=prompts,models=models,checklist=['Ответила именно на вопрос','Добавила причину или конкретную деталь','Сказала без чтения готового текста'])
def writing(prompt,model,minimum=40,maximum=60):
    return dict(type='write',prompt=prompt,model=model,minWords=minimum,maxWords=maximum,checklist=['Ответила на все пункты','Проверила формы глаголов','Проверила порядок слов','Прочитала и исправила текст'])
def add(id,title,group,level,covers,intro,activities,goal=''):
    m=dict(id=id,title=title,group=group,level=level,covers=covers,intro=intro,goal=goal,activities=activities)
    for i,a in enumerate(activities,1):a['id']=id+'-'+str(i)
    modules.append(m)

# The nineteen thematic directions are identified with the source's topic numbers.
# Texts, vocabulary choices, questions and examples here are new.
topics=[
('home','Дом и повседневные дела',1,
 [('do the washing-up','мыть посуду'),('share chores','делить домашние дела'),('tidy a room','прибирать комнату'),('set the table','накрывать на стол'),('save money','экономить деньги'),('buy groceries','покупать продукты')],
 [('We ___ chores so that everyone has some free time.',['share','spend','earn'],'share','share chores = делить обязанности.'),('I want to ___ money for a new bike.',['borrow','save','waste'],'save','save money = копить или экономить деньги.'),('Please ___ the table before dinner.',['do','make','set'],'set','set the table - устойчивое сочетание.')],
 'We|share|the|housework|at|home','We share the housework at home.',
 ['What do you usually do to help at home?','Is it useful for teenagers to have pocket money? Why?'],
 ['I usually wash the dishes after dinner. It helps my parents have a rest.','I think pocket money is useful because teenagers can learn to plan their spending. For example, they can save for something they need.'],
 'Напиши 50-70 слов: какие дела ты делаешь дома, какое дело тебе не нравится и как семья может справедливо распределить обязанности.'),
('city','Город и сельская местность',2,
 [('public transport','общественный транспорт'),('traffic jam','пробка'),('green space','зелёная зона'),('local facilities','местная инфраструктура'),('peaceful village','тихая деревня'),('crowded street','многолюдная улица')],
 [('Our bus was late because of a ___.',['traffic jam','green space','village'],'traffic jam','Пробка задерживает транспорт.'),('The village is quiet and ___.',['crowded','peaceful','noisy'],'peaceful','quiet and peaceful описывают спокойное место.'),('A library and a sports centre are local ___.',['facilities','weather','population'],'facilities','Facilities - места и службы, которыми пользуются жители.')],
 'There|are|two|parks|near|my|home','There are two parks near my home.',
 ['What do you like about the place where you live?','What would you improve in your town or village?'],
 ['I like the park near my home because it is quiet. I often walk there after school.','I would improve public transport. More buses would help people get to school and work on time.'],
 'Напиши 50-70 слов: где ты живёшь, два преимущества этого места и одну вещь, которую хотела бы улучшить.'),
('friends','Семья, друзья и отношения',3,
 [('keep in touch','поддерживать связь'),('get on well','хорошо ладить'),('support a friend','поддержать друга'),('have an argument','поспорить'),('trust someone','доверять кому-то'),('spend time together','проводить время вместе')],
 [('We live far apart, but we keep in ___.',['touch','work','place'],'touch','keep in touch = поддерживать связь.'),('I ___ her because she always tells the truth.',['trust','miss','avoid'],'trust','Правдивость даёт основание доверять.'),('We get ___ well with our cousins.',['at','on','to'],'on','get on well with someone = хорошо ладить с кем-то.')],
 'My|friend|always|listens|to|me','My friend always listens to me.',
 ['What qualities are important in a friend?','How do you keep in touch with relatives who live far away?'],
 ['I think kindness is important in a friend. A kind person supports you when you have a problem.','We usually have video calls at weekends. We talk about school, work and our plans.'],
 'Напиши 50-70 слов: опиши друга, приведи пример его хорошего качества и расскажи, что вы делаете вместе.'),
('health','Самочувствие и здоровые привычки',4,
 [('balanced diet','сбалансированное питание'),('get enough sleep','высыпаться'),('feel unwell','плохо себя чувствовать'),('make an appointment','записаться на приём'),('keep fit','поддерживать форму'),('take a break','сделать перерыв')],
 [('After two hours of study, I take a ___.',['break','diet','sleep'],'break','take a break = прерваться на отдых.'),('I feel ___ today, so I am staying at home.',['unwell','fit','balanced'],'unwell','feel unwell означает плохо себя чувствовать.'),('Could I make an ___ with the doctor?',['advice','appointment','exercise'],'appointment','make an appointment = записаться на приём.')],
 'I|try|to|get|enough|sleep','I try to get enough sleep.',
 ['What helps you relax after a busy day?','What healthy habit would you like to develop?'],
 ['A short walk helps me relax after a busy day. I also like listening to quiet music.','I would like to go to bed at a regular time. I often stay up too late doing homework.'],
 'Напиши 50-70 слов о своём обычном дне: отдых, сон и активность. Выбери одну привычку, которую хотела бы изменить.'),
('youth','Интересы молодёжи и общество',5,
 [('volunteer','работать волонтёром'),('take part','участвовать'),('raise awareness','повышать осведомлённость'),('make a difference','менять что-то к лучшему'),('share an interest','иметь общий интерес'),('local community','местное сообщество')],
 [('Many teenagers ___ in local projects.',['take part','take place','take off'],'take part','take part in = участвовать в; take place = происходить.'),('The campaign aims to raise ___ of the problem.',['awareness','advice','attention'],'awareness','raise awareness of something - обратить внимание общества на проблему.'),('She helps at the animal centre as a ___.',['customer','volunteer','tourist'],'volunteer','Volunteer помогает добровольно.')],
 'Young|people|can|make|a|difference','Young people can make a difference.',
 ['What interests are popular with teenagers you know?','Would you like to take part in a volunteer project? Why?'],
 ['Many teenagers I know enjoy music and sport. They often share videos or play games together.','I would like to help at an animal centre because I like animals. I could help clean the rooms and prepare food.'],
 'Напиши 50-70 слов: какой проект могли бы организовать школьники, кому он поможет и что ты можешь сделать.'),
('leisure','Досуг, кружки, спорт и переписка',6,
 [('join a club','вступить в кружок'),('take up a hobby','начать заниматься хобби'),('train regularly','регулярно тренироваться'),('send a message','отправить сообщение'),('team sport','командный спорт'),('free time','свободное время')],
 [('I want to take ___ photography.',['up','off','away'],'up','take up a hobby = начать новое занятие.'),('Basketball is a ___ sport.',['team','private','single'],'team','В баскетбол играют команды.'),('Please ___ me a message after practice.',['say','send','tell'],'send','send someone a message, не say a message.')],
 'How|often|do|you|train','How often do you train?',
 ['What do you usually do in your free time?','Would you prefer a team sport or an individual sport? Why?'],
 ['I usually draw or meet my friends in my free time. Drawing helps me relax.','I would prefer a team sport because I enjoy working with other people. It is also a good way to make friends.'],
 'Напиши 50-70 слов другу: какой кружок ты посещаешь, когда проходят занятия и почему советуешь попробовать.'),
('countries','Родная страна и страны английского языка',7,
 [('capital city','столица'),('population','население'),('coast','побережье'),('climate','климат'),('landmark','достопримечательность'),('region','регион')],
 [('The number of people in a country is its ___.',['population','climate','coast'],'population','Population - число жителей.'),('A famous building can be a ___.',['language','landmark','weather'],'landmark','Landmark - узнаваемый объект или достопримечательность.'),('The town is by the sea, on the ___.',['border','centre','coast'],'coast','Coast - линия суши у моря.')],
 'What|is|your|region|famous|for','What is your region famous for?',
 ['What place in your country would you show a visitor?','What would you like to learn about another country?'],
 ['I would show a visitor a museum in my city. It has interesting objects from local history.','I would like to learn about everyday life in another country. School life and family traditions are especially interesting to me.'],
 'Напиши 50-70 слов о месте, которое знаешь лично: расположение, погода в любимый сезон и что там можно увидеть.'),
('travel','Путешествия и достопримечательности',8,
 [('book a ticket','забронировать билет'),('accommodation','жильё в поездке'),('go sightseeing','осматривать достопримечательности'),('pack a suitcase','собрать чемодан'),('guided tour','экскурсия с гидом'),('miss a train','опоздать на поезд')],
 [('We need to book our ___ before the trip.',['tickets','weather','sightseeing'],'tickets','book tickets - бронировать билеты.'),('A hostel is a type of ___.',['transport','accommodation','luggage'],'accommodation','Accommodation - место проживания.'),('We arrived too late and ___ the train.',['lost','missed','forgot'],'missed','miss a train - не успеть на поезд; lose - потерять вещь.')],
 'We|are|going|to|travel|by|train','We are going to travel by train.',
 ['Do you prefer travelling with family or friends? Why?','What do you usually prepare before a trip?'],
 ['I prefer travelling with my family because we can spend time together. We usually choose places that everyone likes.','I usually check my tickets and pack a small suitcase. I also look at a map of the place.'],
 'Напиши 50-70 слов о короткой поездке: куда, с кем, каким транспортом и что планируешь посмотреть.'),
('ecology','Природа и экологические проблемы',9,
 [('reduce waste','сокращать отходы'),('reuse a bag','использовать сумку повторно'),('recycle paper','сдавать бумагу на переработку'),('protect wildlife','защищать диких животных'),('save energy','экономить энергию'),('air pollution','загрязнение воздуха')],
 [('I use the same bag again to ___ it.',['reuse','replace','remove'],'reuse','Reuse означает использовать повторно.'),('Turning off unused lights can save ___.',['energy','species','litter'],'energy','save energy - экономить энергию.'),('Dirty air is an example of ___.',['recycling','pollution','protection'],'pollution','Pollution - загрязнение.')],
 'We|can|reduce|waste|at|school','We can reduce waste at school.',
 ['What can students do to reduce waste at school?','Why are green spaces important in towns?'],
 ['Students can use reusable bottles and sort paper for recycling. Our class could organise a collection box.','Green spaces give people a place to walk and relax. They are also habitats for birds and insects.'],
 'Напиши 50-70 слов: одна экологическая проблема в твоём районе и два реалистичных действия школьников.'),
('culture','Культура, история и традиции',10,
 [('cultural heritage','культурное наследие'),('local tradition','местная традиция'),('historical event','историческое событие'),('museum exhibition','музейная выставка'),('preserve','сохранять'),('learn about the past','узнавать о прошлом')],
 [('Old buildings can be part of our cultural ___.',['heritage','habit','schedule'],'heritage','Cultural heritage - наследие культуры.'),('We visited a new ___ at the museum.',['exhibition','lesson','performance'],'exhibition','Exhibition - выставка; performance - выступление.'),('We should ___ important historical places.',['preserve','prevent','prepare'],'preserve','Preserve = сохранять; prevent = предотвращать.')],
 'Museums|help|us|learn|about|the|past','Museums help us learn about the past.',
 ['Do you enjoy visiting museums? Why or why not?','What tradition would you explain to a foreign visitor?'],
 ['I enjoy museums when the exhibitions are interactive. I like learning through real objects and activities.','I would explain how my family celebrates New Year. We cook together and exchange small presents.'],
 'Напиши 50-70 слов о семейной или местной традиции: что происходит, кто участвует и почему её стоит сохранять.'),
('achievement','Люди, наука и вклад в культуру',11,
 [('make a discovery','совершить открытие'),('invent','изобрести'),('achievement','достижение'),('influence','влиять'),('creative work','творческая работа'),('inspire someone','вдохновлять кого-то')],
 [('Scientists sometimes make an important ___.',['discovery','homework','advice'],'discovery','make a discovery - совершить открытие.'),('A new machine is ___, while an unknown fact is discovered.',['invented','visited','performed'],'invented','Invent - создать изобретение; discover - обнаружить существующее.'),('Her story can ___ young people to work hard.',['inspire','borrow','depend'],'inspire','inspire someone to do something.')],
 'Creative|people|can|inspire|others','Creative people can inspire others.',
 ['What person do you admire, and why?','What achievement would you like to learn more about?'],
 ['I admire my art teacher because she is patient and creative. She encourages everyone to try new ideas.','I would like to learn more about the development of photography. It changed how people recorded everyday life.'],
 'Напиши 50-70 слов о человеке, чью работу знаешь: чем занимается, пример результата и почему ты его ценишь.'),
('career','Профессии и работа',12,
 [('apply for a job','подать заявление на работу'),('work experience','опыт работы'),('job interview','собеседование'),('earn a salary','получать зарплату'),('working conditions','условия труда'),('part-time job','неполная занятость')],
 [('You can apply ___ a job online.',['for','to','at'],'for','apply for a job; apply to a company.'),('At a job ___, you answer questions about your skills.',['interview','salary','holiday'],'interview','Job interview - собеседование.'),('A job for a few hours a week is ___.',['full-time','part-time','overtime'],'part-time','Part-time - работа неполный рабочий день.')],
 'I|would|like|to|gain|work|experience','I would like to gain work experience.',
 ['What is important when choosing a job?','Would you like a part-time job while studying? Why?'],
 ['Interesting work and friendly colleagues are important to me. I would also like enough time for my family.','I would like a small part-time job in the holidays. It could help me gain experience without missing lessons.'],
 'Напиши 50-70 слов: какую работу хотела бы попробовать, какие навыки у тебя есть и чему ещё нужно научиться.'),
('university','Продолжение образования',13,
 [('entrance exam','вступительный экзамен'),('degree','университетская степень'),('scholarship','стипендия или грант на обучение'),('tuition fees','плата за обучение'),('campus','университетский кампус'),('attend a lecture','посещать лекцию')],
 [('Students pay ___ fees for their studies.',['tuition','traffic','travel'],'tuition','Tuition fees - оплата обучения.'),('Financial support for study can be a ___.',['scholarship','campus','lecture'],'scholarship','Scholarship помогает оплачивать обучение или проживание.'),('Students ___ lectures at university.',['visit','attend','arrive'],'attend','attend a lecture без предлога; arrive at a place.')],
 'I|want|to|study|a|subject|I|enjoy','I want to study a subject I enjoy.',
 ['What would you consider when choosing a university?','Would you prefer to study near home or in another city? Why?'],
 ['I would look at the course and the cost of living. I would also talk to current students.','I would prefer to study near home at first. I could live with my family and save money.'],
 'Напиши 50-70 слов: что хочешь изучать после школы, почему и какие два вопроса задала бы университету.'),
('plans','Планы и выбор профессии',14,
 [('set a goal','поставить цель'),('make a decision','принять решение'),('develop skills','развивать навыки'),('consider options','рассматривать варианты'),('future career','будущая карьера'),('personal strength','сильная сторона')],
 [('Before choosing a course, consider your ___.',['options','chores','tickets'],'options','Consider options - обдумать возможные варианты.'),('I need time to make a ___.',['decision','progress','homework'],'decision','make a decision, но make progress без a.'),('A language course helps you develop ___.',['skills','salaries','traffic'],'skills','Develop skills - развивать навыки.')],
 'My|plans|may|change|in|the|future','My plans may change in the future.',
 ['What would you like to do after finishing school?','Who can help teenagers choose a career?'],
 ['I would like to continue my education and learn a useful skill. I am still choosing the best course for me.','Teachers can help teenagers understand their strengths. People working in different jobs can explain what the work is really like.'],
 'Напиши 50-70 слов: цель на ближайший год, два шага к ней и кто может помочь.'),
('languages','Иностранные языки',15,
 [('communicate','общаться'),('make progress','продвигаться в учёбе'),('practise regularly','регулярно практиковаться'),('language barrier','языковой барьер'),('native speaker','носитель языка'),('understand a message','понять сообщение')],
 [('Short daily practice helps me make ___.',['progress','a homework','a vocabulary'],'progress','Make progress - без артикля a.'),('I want to ___ with people from other countries.',['communicate','translate','pronounce'],'communicate','Communicate with people - общаться с людьми.'),('A language ___ can make a conversation difficult.',['barrier','benefit','choice'],'barrier','Barrier - препятствие, benefit - преимущество.')],
 'I|learn|English|because|I|want|to|travel','I learn English because I want to travel.',
 ['Why are you learning English?','What helps you remember new words?'],
 ['I am learning English because I want to travel and understand films. It can also help me with future studies.','I remember words better when I use them in my own sentences. I also revise them on different days.'],
 'Напиши 50-70 слов: зачем тебе английский, что пока трудно и как будешь практиковаться на этой неделе.'),
('school','Школа, предметы и каникулы',16,
 [('school subject','школьный предмет'),('meet a deadline','сдать работу в срок'),('revise for an exam','повторять к экзамену'),('take notes','делать записи'),('school rules','школьные правила'),('school holidays','школьные каникулы')],
 [('I take ___ during a lesson.',['notes','marks','exams'],'notes','Take notes - записывать основные мысли.'),('I need to revise ___ my English exam.',['for','at','with'],'for','Revise for an exam.'),('If I finish on time, I meet the ___.',['subject','deadline','holiday'],'deadline','Meet a deadline - соблюсти срок.')],
 'What|is|your|favourite|school|subject','What is your favourite school subject?',
 ['What is your favourite subject, and why?','How do you prepare for an important test?'],
 ['My favourite subject is history because I like learning about the past. Our teacher uses interesting pictures and stories.','I make a short plan and revise one topic at a time. Then I test myself without looking at my notes.'],
 'Напиши 50-70 слов: любимый предмет, как ты к нему готовишься и что хотела бы изменить в школьном дне.'),
('science','Наука и технический прогресс',17,
 [('carry out an experiment','провести эксперимент'),('scientific research','научное исследование'),('evidence','доказательства, данные'),('develop technology','развивать технологию'),('space exploration','исследование космоса'),('solve a problem','решить проблему')],
 [('Scientists carry ___ experiments.',['out','up','off'],'out','carry out = проводить, выполнять.'),('A scientific claim needs ___.',['evidence','advertising','a rumour'],'evidence','Evidence помогает проверять утверждения.'),('Engineers develop technology to ___ problems.',['solve','spend','earn'],'solve','Solve a problem - решить проблему.')],
 'New|technology|can|change|everyday|life','New technology can change everyday life.',
 ['What invention is useful in your everyday life?','Would you enjoy taking part in a science project? Why?'],
 ['The refrigerator is useful because it helps us store food. It makes everyday shopping and cooking easier.','I would enjoy a project about plants because I could observe changes myself. I would keep notes and compare the results.'],
 'Напиши 50-70 слов о полезном изобретении: какую задачу решает, как ты им пользуешься и какой недостаток у него есть.'),
('celebrations','Праздники и памятные даты',18,
 [('celebrate an occasion','отмечать событие'),('exchange gifts','обмениваться подарками'),('invite guests','приглашать гостей'),('decorate a room','украшать комнату'),('special meal','праздничная еда'),('remember an event','помнить событие')],
 [('We ___ gifts on this holiday.',['exchange','change','replace'],'exchange','Exchange gifts - дарить подарки друг другу.'),('We invite ___ to the celebration.',['guests','hosts','guides'],'guests','Guests - приглашённые; host - принимающая сторона.'),('Some holidays help people remember an important ___.',['event','appointment','routine'],'event','Event - событие, routine - повседневный порядок.')],
 'We|usually|celebrate|at|home|together','We usually celebrate at home together.',
 ['How do you usually celebrate your birthday?','Is spending time together more important than buying gifts? Why?'],
 ['I usually have a small party at home. My friends come, and we cook something together.','For me, spending time together is more important. A conversation or a shared activity can be more memorable than a present.'],
 'Напиши 50-70 слов о празднике: когда и с кем отмечаешь, что вы делаете и почему он важен для тебя.'),
('digital','Интернет и цифровые технологии',19,
 [('protect personal data','защищать личные данные'),('reliable source','надёжный источник'),('screen time','время у экрана'),('download a file','скачать файл'),('stay connected','оставаться на связи'),('online service','онлайн-сервис')],
 [('Before sharing a story, check that the source is ___.',['reliable','crowded','comfortable'],'reliable','Reliable source - источник, которому можно доверять.'),('Your address is personal ___.',['data','device','screen'],'data','Personal data - личные сведения.'),('I want to reduce my screen ___.',['time','place','hour'],'time','Screen time - время использования устройств.')],
 'I|use|the|internet|to|learn|new|things','I use the internet to learn new things.',
 ['How do you use the internet for your studies?','What is one disadvantage of spending too much time online?'],
 ['I use the internet to find explanations and practise English. I try to choose reliable sources.','Spending too much time online can leave less time for sleep and friends. I try to put my phone away before bed.'],
 'Напиши 50-70 слов: для чего используешь интернет, что полезно для учёбы и какое правило помогает тебе распределять время.')
]
for id,title,n,pairs,qs,tokens,answer,prompts,models,wp in topics:
    acts=[dict(type='flash',title='Слова в сочетаниях',pairs=pairs),dict(type='match',prompt='Сопоставь выражения и значения. Сначала выбери выражение, затем перевод.',pairs=pairs)]
    acts.extend(choice(*q) for q in qs)
    acts.append(order('Собери предложение или вопрос',tokens,answer,'Проверь порядок слов и форму глагола.'))
    acts.append(speak(prompts,models))
    acts.append(writing(wp,'',50,70))
    add('topic-'+id,title,'Темы','A2-B2',['T'+str(n)],'Сначала вспомни выражения, затем используй их в собственных ответах. Более сложный вопрос можно обсудить с преподавателем.',acts,'Объяснить свою мысль и привести пример по теме.')

# Grammar sections are appended by build-ege-grammar.py.
exec((ROOT/'scripts/build-ege-grammar.py').read_text(),globals())
exec((ROOT/'scripts/build-ege-start.py').read_text(),globals())
modules.sort(key=lambda m: {'Первые уроки':0,'Темы':1,'Грамматика':2,'Лексика':3,'Произношение':4,'Экзамен':5}[m['group']])
for i,m in enumerate(modules,1):m['unit']=str(i)
# Keep all existing units/ids stable when adding the book-based lessons.
exec((ROOT/'scripts/build-ege-books.py').read_text(),globals())
modules.sort(key=lambda m: 0 if m['id'].startswith('book-lesson-') else 1)
for m in modules:
    if m['group']=='Первые уроки':m['group']='Дополнительный старт'
data=dict(version=1,title='Английский к ЕГЭ',modules=modules,source={'title':'Тематические направления программы Полины Кордик, 2021','url':'https://polinaenglish.ru/ege_free','note':'Маршрут и выбранные упражнения из присланных книг плюс авторские практикумы по тематическим направлениям. Не официальный курс Полины Кордик; не полные цифровые копии учебников.'})
(ROOT/'ege-kordik/assets/content.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
items=[]
for m in modules:
    for i,a in enumerate(m['activities'],1):
        items.append(dict(id=a['id'],kind='practice',unit=m['unit'],unitTitle=m['title'],book='sb',section=m['title'],page=m['unit'],label=str(i),prompt=a.get('prompt',a.get('title',m['title'])),href=f'ege-kordik/index.html?module={m["id"]}&ex={a["id"]}'))
(ROOT/'homework-catalog-ege-kordik.json').write_text(json.dumps(dict(course='ege-kordik',key='textbookExercises',items=items),ensure_ascii=False,indent=2))
print(len(modules),'modules;',len(items),'activities')
