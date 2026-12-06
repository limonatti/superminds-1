def grammar(id,title,code,level,rule,questions,builder,oral,model):
    acts=[dict(type='explain',title='Пойми закономерность',text=rule)]
    acts += [choice(p,opts.split('|'),a,w) for p,opts,a,w in questions]
    if builder:acts.append(order('Собери предложение',*builder))
    acts.append(speak([oral],[model]))
    add(id,title,'Грамматика',level,[code],rule,acts,'Выбрать форму по смыслу и использовать её в своём предложении.')

grammar('g-sentences','Предложения и порядок слов','S1','A1-A2',
'В английском утверждении обычно сначала человек или предмет, затем глагол. Be переставляется перед подлежащим в вопросе; обычному глаголу в Present Simple помогают do/does. В просьбе-побуждении можно начать с глагола: Open the window, please.',[
('My brother ___ fifteen.','am|is|are','is','My brother = he; нужен is.'),
('___ your sister like music?','Is|Do|Does','Does','Смысловой like: Does + she + like.'),
('We ___ watch TV in the morning.','not|don’t|doesn’t','don’t','Отрицание Present Simple с we: don’t + watch.'),
('Попроси открыть книгу.','Open your book, please.|You opening book.|Do your book open.','Open your book, please.','Повелительное предложение начинается с начальной формы глагола.')],
('What|do|you|usually|do|after|school','What do you usually do after school?','What + вспомогательное do + you + usually + смысловое do.'),
'What do you usually do after school?','I usually do my homework after school. Then I listen to music.')
grammar('g-it-there','It и there is / are','S2','A1-A2',
'There is/are вводит информацию о наличии: There is a park nearby. It может заменять уже названный предмет или обозначать погоду, время, расстояние: It is cold. В этих случаях русскому безличному предложению всё равно нужен английский субъект.',[
('___ is a library near my house.','There|It|They','There','Мы сообщаем о наличии библиотеки.'),
('___ is cold today.','There|It|These','It','Для погоды используем формальное it.'),
('There ___ two chairs in the kitchen.','is|are|am','are','Два стула - множественное число.'),
('I have a new phone. ___ is very useful.','There|It|He','It','It заменяет уже упомянутый phone.')],
('Is|there|a|café|near|your|school','Is there a café near your school?','В вопросе be ставится перед there.'),
'What is there near your home?','There is a small park near my home. It is quiet in the morning.')
grammar('g-linkers','Связываем мысли: союзы и придаточные','S3','A2-B2',
'And добавляет, but противопоставляет, or предлагает выбор. Because вводит причину, so - результат. Who относится к людям, which - к вещам. During - предлог перед существительным, while - союз перед предложением. Выбор связи определяется смыслом.',[
('I was tired, ___ I went to bed early.','because|so|or','so','Ранний сон - результат усталости.'),
('I stayed home ___ I was tired.','because|but|than','because','После because названа причина.'),
('Would you like tea ___ water?','or|so|since','or','Это выбор между двумя напитками.'),
('I like the teacher ___ helps our class.','which|who|what','who','Teacher - человек; относительное who.'),
('This is the bag ___ I bought yesterday.','what|which|who','which','Which относится к bag.'),
('Tell me ___ you need.','what|which|because','what','What you need = то, что тебе нужно.'),
('I listened carefully ___ the lesson.','while|during|because','during','During + существительное lesson.'),
('She spoke slowly ___ everyone could understand.','so that|than|during','so that','So that вводит цель.')],
('I|like|English|because|it|is|useful','I like English because it is useful.','Основная мысль + because + причина.'),
'What school subject do you like, and why?','I like English because it is useful. I can use it to understand films.')
grammar('g-reported','Косвенная речь и вопросы','S4','B1-B2',
'После said/told в прошедшем время часто сдвигается назад: am → was, have done → had done, will → would. Told требует адресата: told me; said - нет. В косвенном вопросе порядок утвердительный: She asked where I lived.',[
('Yesterday Anna said, “I am tired.” → Anna said she ___ tired.','is|was|has','was','В обычном рассказе о вчерашней реплике am → was.'),
('He ___ me that he was busy.','said|told|spoke','told','Told + адресат me. Said me неверно.'),
('“I will call you.” → He said he ___ call me.','would|will to|had','would','Will при согласовании времён → would.'),
('Choose an indirect question.','She asked where I lived.|She asked where did I live.|She asked where lived I.','She asked where I lived.','В косвенном вопросе нет инверсии did I.')],
('She|asked|me|what|I|wanted','She asked me what I wanted.','Asked + адресат + what + утвердительный порядок.'),
'Report one thing a friend told you recently.','My friend told me that she was busy. She said she would call me later.')
grammar('g-comparison-patterns','As…as, either…or, neither…nor','S5','B1-B2',
'As + начальная форма + as показывает равенство. Not as/so…as - неравенство. Either…or предлагает один из вариантов; neither…nor отрицает оба. Не добавляй второе not к neither.',[
('This bag is as ___ as that one.','heavy|heavier|heaviest','heavy','Между as и as ставим начальную форму.'),
('The bus is not as fast ___ the train.','than|as|that','as','Шаблон not as…as.'),
('We can either walk ___ take a bus.','nor|or|and','or','Either…or - два варианта.'),
('Neither Tom ___ Mia was late.','or|and|nor','nor','Neither…nor отрицает оба варианта.')],
('My|room|is|not|as|big|as|yours','My room is not as big as yours.','Not as + big + as.'),
'Compare two ways of travelling that you know.','A bus is not as fast as a train on this route. However, the bus stop is closer to my home.')
grammar('g-conditionals','Условия: реальные и воображаемые','S6','B1-B2',
'Реальное будущее: If + Present Simple, will + глагол. Воображаемое настоящее: If + Past Simple, would + глагол. В школьном формальном варианте If I were you… Не ставим will в придаточном условия обычного первого типа.',[
('If it rains tomorrow, we ___ at home.','stay yesterday|will stay|would stayed','will stay','Реальная возможность в будущем: will stay.'),
('If I ___ more free time, I would join a club.','have|had|will have','had','Воображаемое условие: Past Simple + would.'),
('If I were you, I ___ ask for help.','will|would|had','would','Совет через Second Conditional.'),
('Unless you leave now, you ___ the bus.','will miss|missed|would missed','will miss','Unless = if…not; результат в будущем.')],
('If|I|finish|early|I|will|call|you','If I finish early I will call you.','If + Present Simple; главная часть will.'),
'What would you do if you had a free afternoon?','If I had a free afternoon, I would meet my friends. We could go for a walk.')
grammar('g-wish','Желания и сожаления с wish','S7','B2',
'Wish + Past Simple выражает желание изменить настоящее: I wish I knew. Wish + could - нехватку способности или возможности. Wish + Past Perfect - сожаление о прошлом. Это грамматическое прошлое не всегда означает прошлое время по смыслу.',[
('I don’t know the answer. I wish I ___ it.','know|knew|will know','knew','Желание изменить настоящее: wish + Past Simple.'),
('I can’t swim. I wish I ___ swim.','could|can|will','could','Wish + could для отсутствующей способности.'),
('I missed the train yesterday. I wish I ___ earlier.','leave|had left|will leave','had left','Сожаление о прошлом: Past Perfect.')],
('I|wish|I|had|more|free|time','I wish I had more free time.','Had здесь относится к желаемой ситуации сейчас.'),
'What would you like to change about your daily routine?','I wish I had more free time in the evening. I would like to read more books.')
grammar('g-so-such','So и such','S8','B1-B2',
'So усиливает прилагательное или наречие: so cold, so quickly. Such относится к группе с существительным: such a cold day. С many/much/few/little обычно используем so.',[
('The film was ___ interesting that I watched it twice.','so|such|such a','so','So + adjective interesting.'),
('It was ___ interesting film.','so|such an|such','such an','Such + an + adjective + singular noun.'),
('There were ___ many people at the concert.','such|so|such a','so','So many + множественное число.'),
('They are ___ friendly people.','such|so|such a','such','Such + adjective + plural noun без a.')],
('It|was|such|a|beautiful|day','It was such a beautiful day.','Such + a + adjective + noun.'),
'Describe something you really enjoyed recently.','The film was so funny that I laughed a lot. It was such a good evening.')
grammar('g-emphasis','Выделение мысли: it is…who, it’s time','S9','B2-C1',
'It was Anna who helped me выделяет человека. It’s time + субъект + Past Simple означает «пора»: It’s time we left. Do/does/did может усиливать утверждение: I do agree. После усилительного did смысловой глагол в начальной форме.',[
('It was my sister ___ helped me.','who|what|where','who','Выделение человека: it was…who.'),
('It’s time we ___ home.','go yesterday|went|will go','went','После it’s time + субъект: Past Simple, но смысл «пора сейчас».'),
('I ___ enjoy the trip yesterday, despite the rain.','did|does|am','did','Did усиливает утверждение в прошлом; enjoy без -ed.')],
('It|was|Anna|who|organised|the|event','It was Anna who organised the event.','Выделена Anna; остальная часть объясняет действие.'),
'Who helped you with something difficult? Emphasise that person.','It was my teacher who helped me prepare. She explained the difficult points clearly.')
grammar('g-ing','Глагол + -ing или infinitive','S10','B1-B2',
'Enjoy/avoid/finish обычно требуют -ing. Decide/want/hope - to + глагол. Stop doing - перестать делать; stop to do - остановить другое действие, чтобы сделать что-то. Like/love могут сочетаться и с -ing, и с to-infinitive; здесь отрабатываем -ing.',[
('I enjoy ___ photos.','take|taking|to taking','taking','Enjoy + -ing.'),
('We decided ___ at home.','stay|staying|to stay','to stay','Decide + to-infinitive.'),
('Please stop ___; I need to hear the instructions.','talking|to talk|talk','talking','Stop talking = прекратить разговор.'),
('We stopped walking ___ a photo.','taking|to take|take','to take','Остановились, чтобы сделать фото.'),
('She avoided ___ about the problem.','to speak|speaking|speak','speaking','Avoid + -ing.')],
('I|love|spending|time|with|my|friends','I love spending time with my friends.','Love + -ing в этой модели.'),
'What do you enjoy doing, and what do you want to learn?','I enjoy drawing people. I want to learn to take better photos.')
grammar('g-patterns','It takes, look, feel, be','S11','A2-B1',
'It takes me twenty minutes to walk there - сколько занимает действие. После look/feel/be для описания состояния или впечатления используем прилагательное: feel tired, look happy. Не подменяй его наречием.',[
('It ___ me an hour to do my homework.','takes|spends|does','takes','It takes someone time to do something.'),
('She looks ___.','happily|happy|happiness','happy','Looks + adjective, описание человека.'),
('I feel ___ after the walk.','good|wellness|happily','good','Feel good - описание самочувствия.'),
('It takes me ten minutes ___ to school.','walk|walking|to walk','to walk','После указанной длительности: to-infinitive.')],
('It|takes|me|twenty|minutes|to|get|ready','It takes me twenty minutes to get ready.','It takes + адресат + время + to + действие.'),
'How long does it take you to get to school?','It takes me fifteen minutes to walk to school. I usually go with my friend.')
grammar('g-cohesion','Связность текста','S12','B1-B2',
'Firstly/secondly организуют пункты. However противопоставляет отдельные мысли. Finally вводит последний пункт или действие. In the end - окончательный результат событий; at the end of + названное событие или период.',[
('The trip was expensive. ___, we enjoyed it.','However|Because|During','However','Противопоставление расходов и удовольствия.'),
('We discussed many places. ___, we chose the park.','At the end of|In the end|Firstly of','In the end','Итог обсуждения - окончательный выбор.'),
('We checked the answers ___ the lesson.','at the end of|in the end of|finally of','at the end of','At the end of + the lesson.'),
('Firstly, plan your work. ___, collect the information.','Secondly|Although|Despite','Secondly','Следующий шаг в последовательности.')],
('First|we|planned|the|trip|then|we|booked|tickets','First we planned the trip then we booked tickets.','First и then помогают выстроить последовательность; в письме добавь запятую между частями.'),
'Explain two steps you take when preparing for a test.','Firstly, I check which topics I need to revise. Then I practise questions without looking at the answers.')

grammar('g-nouns','Существительные и артикли','M1','A1-B2',
'Обычно множественное число имеет -s/-es; child → children, person → people. A/an используется с одним исчисляемым предметом; выбор зависит от звука. The указывает на известный предмет. Неисчисляемые advice/information не имеют обычного множественного числа.',[
('There are three ___ in the room.','child|children|childs','children','Child имеет неправильное множественное число.'),
('My uncle is ___ engineer.','a|an|the an','an','Engineer начинается с гласного звука.'),
('She studies at ___ university.','an|a|a the','a','University начинается со звука /j/, как согласный.'),
('I bought a book. ___ book is about travel.','A|The|An','The','Книга уже упомянута и известна.'),
('We need some useful ___.','informations|information|an information','information','Information неисчисляемое.'),
('___ music helps me relax.','The a|A|—','—','О музыке в общем говорим без артикля.')],
('There|are|two|children|in|the|garden','There are two children in the garden.','Two + plural children; the garden - конкретное место.'),
'Describe three things in your room.','There is a desk near the window. There are two chairs and a small lamp.')
grammar('g-pronouns','Местоимения','M2','A1-B2',
'I/he/she выполняют роль подлежащего; me/him/her - дополнения. My/her/our стоят перед существительным; mine/hers/ours заменяют его. This/that - единственное число, these/those - множественное. Someone/anyone/nobody согласуются как единственное число.',[
('This is Anna. ___ is my friend.','Her|She|Hers','She','Перед is нужно подлежащее.'),
('I often help ___.','he|his|him','him','После help - объектное him.'),
('This is ___ bag.','my|mine|me','my','My перед существительным.'),
('The red bag is ___.','my|mine|me','mine','Mine заменяет my bag.'),
('___ books here are new.','This|These|That','These','Books - множественное число; here - рядом.'),
('I can’t see ___ in the room.','anyone|no one|everyone not','anyone','После can’t не добавляем второе отрицание no one.'),
('___ jacket is this?','Whose|Who|Who’s','Whose','Whose спрашивает о принадлежности.')],
('She|gave|me|her|phone|number','She gave me her phone number.','She - субъект; me - получатель; her - чьё число.'),
'Whose advice do you find useful?','I find my teacher’s advice useful. She knows my strengths and helps me practise.')
grammar('g-adjectives','Сравнение, наречия и количество','M3','A2-B2',
'Короткие прилагательные: small → smaller → the smallest. Длинные: more/most interesting. Good → better → best. Наречие описывает действие: speaks clearly. Few/little означает мало, a few/a little - некоторое количество. Many - исчисляемое, much - неисчисляемое.',[
('This bag is ___ than mine.','cheap|cheaper|cheapest','cheaper','Than указывает на сравнение двух вещей.'),
('This is the ___ book I have read.','more interesting|most interesting|interesting than','most interesting','The + превосходная степень.'),
('Today I feel ___ than yesterday.','good|better|best','better','Good → better.'),
('Please speak ___.','clear|clearly|clearness','clearly','Наречие описывает speak.'),
('There isn’t ___ water left.','many|much|few','much','Water неисчисляемое.'),
('I have ___ friends here, so I am not alone.','a few|few|little','a few','Положительный смысл: несколько друзей.'),
('There is ___ time left; we must hurry.','little|a few|many','little','Time неисчисляемое; мало времени, поэтому спешим.')],
('This|film|is|more|interesting|than|that|one','This film is more interesting than that one.','More interesting + than.'),
'Compare two school subjects for you.','For me, English is more interesting than maths. Maths is easier for my friend, though.')
grammar('g-numbers','Числительные, даты и доли','M4','A2-B1',
'Cardinal numbers обозначают количество: twenty. Ordinal numbers - порядок: twentieth. Исключения: first, second, third. В составных порядковых меняется последний элемент: twenty-first. После точного числа hundred/thousand без -s; hundreds of - без точного количества.',[
('21st is written ___.','twenty-one|twenty-first|twentieth-one','twenty-first','Порядковый элемент - последний.'),
('There are two ___ students.','hundreds|hundred|hundreds of','hundred','После точного two слово hundred не получает -s.'),
('3rd means ___.','three|third|thirteen','third','Third - третий.'),
('One quarter of 100 is ___.','25|40|75','25','A quarter = одна четвёртая.')],
('My|birthday|is|on|the|twenty-first|of|May','My birthday is on the twenty-first of May.','В дате порядковое числительное и on.'),
'Say a date that is important to you and explain why.','The first of September is important to me. It is the start of a new school year.')
grammar('g-prepositions','Предлоги места, направления и времени','M5','A1-B2',
'At - точка/точное время; on - поверхность/день; in - внутри/месяц, год. To - направление к месту; into - движение внутрь. For - длительность; since - начальная точка периода.',[
('The class starts ___ six.','in|on|at','at','At + точное время.'),
('We meet ___ Mondays.','on|in|at','on','On + день недели.'),
('My birthday is ___ June.','on|at|in','in','In + месяц.'),
('The keys are ___ the table.','on|to|into','on','On указывает на поверхность.'),
('She walked ___ the room and sat down.','into|in to|at','into','Движение внутрь: into.'),
('I have lived here ___ three years.','since|for|during of','for','For + длительность.'),
('I have known her ___ 2020.','for|since|during','since','Since + начальный момент.')],
('The|café|is|opposite|the|library','The café is opposite the library.','Opposite означает напротив, дополнительный to не нужен.'),
'Where is your favourite place in your town?','My favourite café is opposite the library. I often go there on Saturdays.')
grammar('g-active-tenses','Времена действительного залога','M6','A2-B2',
'Сначала определи время и характер действия: привычка, процесс, завершённый результат или действие раньше другого. Маркер помогает, но решает контекст. Continuous = be + -ing; Perfect = have + V3; Perfect Continuous = have been + -ing.',[
('She ___ to school every day.','walks|is walking yesterday|walk','walks','Привычка: Present Simple, she + -s.'),
('Look! The children ___ outside.','play yesterday|are playing|plays','are playing','Процесс сейчас: Present Continuous.'),
('We ___ a film last night.','watch|have watched tomorrow|watched','watched','Законченное прошлое: Past Simple.'),
('At eight yesterday, I ___ dinner.','was cooking|cook|am cooking','was cooking','Процесс в заданный момент прошлого: Past Continuous.'),
('I can’t find my key. I ___ it.','have lost|lose yesterday|will lost','have lost','Текущий результат: ключ сейчас отсутствует, Present Perfect.'),
('When I arrived, the film ___ already ___.','had / started|has / starts|did / starting','had / started','Фильм начался раньше моего прибытия: Past Perfect.'),
('I think people ___ use this device in the future.','will|did|have been','will','Предположение о будущем: will + глагол.'),
('I started at two and I am still studying. I ___ for two hours.','have been studying|had study|studied tomorrow','have been studying','Длительность до настоящего: Present Perfect Continuous.'),
('I was tired because I ___ all morning before the guests arrived.','had been cooking|have cook|will be cooking','had been cooking','Длительный процесс до момента в прошлом: Past Perfect Continuous.'),
('I will call you when I ___ home tomorrow.','get|will get|got','get','После when в придаточном времени будущего используем Present Simple.')],
('I|have|been|learning|English|for|two|years','I have been learning English for two years.','Процесс начался раньше и продолжается сейчас.'),
'Say what you usually do, what you did yesterday and what you are doing now.','I usually study after school. Yesterday I visited a friend. Now I am practising English.')
grammar('g-passive','Страдательный залог и неличные формы','M7','B1-B2',
'Passive = нужная форма be + V3. Субъект получает действие: The room is cleaned. Continuous Passive: is/was being + V3. Perfect Passive: has/had/will have been + V3. To be done и being done - пассивные неличные формы.',[
('This room ___ every day.','cleans|is cleaned|is cleaning','is cleaned','Present Simple Passive: is + V3.'),
('The bridge ___ last year.','was built|is building|has build','was built','Past Simple Passive: was + built.'),
('The results ___ tomorrow.','will publish|will be published|will have publishing','will be published','Future Simple Passive.'),
('The windows are clean now. They ___.','have been washed|have washing|were wash','have been washed','Present Perfect Passive - текущий результат.'),
('The house ___ before we moved in.','had been painted|had painting|was paint','had been painted','Past Perfect Passive - раньше другого прошлого действия.'),
('By next Friday, the work ___.','will have been completed|will has completed|has been completing','will have been completed','Future Perfect Passive - завершится к будущему сроку.'),
('Please use another room: this one ___ at the moment.','is being cleaned|is clean yesterday|has cleaning','is being cleaned','Present Continuous Passive.'),
('When I arrived yesterday, the road ___.','was being repaired|is repaired tomorrow|had repairing','was being repaired','Past Continuous Passive.'),
('This form needs ___.','to be signed|to signing|be sign','to be signed','Пассивный infinitive to be + V3.'),
('She dislikes ___ during a conversation.','being interrupted|be interrupted|to being interrupt','being interrupted','После dislikes возможен gerund; пассивное being + V3.')],
('The|tickets|have|already|been|sold','The tickets have already been sold.','Have + been + V3 - Present Perfect Passive.'),
'Describe how something is made or used.','This room is used for music lessons. The instruments are kept in a cupboard.')
grammar('g-phrasal','Фразовые глаголы','M8','A2-B2',
'Учи глагол с частицей и контекстом: look for a key, look after a child. Некоторые сочетания разделяются: turn the light off / turn it off. С коротким местоимением нельзя turn off it. Look after не разделяется.',[
('I can’t find my phone. I am looking ___ it.','after|for|up','for','Look for - искать.'),
('My aunt looks ___ my little cousin.','after|for|out','after','Look after - присматривать.'),
('The light is on. Please ___.','turn off it|turn it off|turn it on','turn it off','Местоимение it между turn и off.'),
('We had to put ___ the trip until next week.','off|on|up','off','Put off - отложить.'),
('I need to look ___ this word in a dictionary.','up|after|down','up','Look up - найти сведения в справочнике.')],
('Please|turn|the|music|down','Please turn the music down.','Turn down - сделать тише.'),
'What do you do when you meet an unfamiliar word?','I look it up in a dictionary. Then I try to use it in a sentence.')
grammar('g-modals','Модальные глаголы и эквиваленты','M9','A2-B2',
'Can/could - способность или просьба; may/might - возможность; must/have to - необходимость. Mustn’t = запрещено; don’t have to = не обязательно. Should - совет. После модального глагола нет to, кроме сочетаний типа have to/be able to.',[
('My sister can ___ very well.','swim|to swim|swims','swim','После can - начальная форма без to.'),
('You ___ use your phone during the exam. It is forbidden.','mustn’t|don’t have to|might','mustn’t','Запрет, а не отсутствие необходимости.'),
('It is optional. You ___ bring a printed copy.','mustn’t|don’t have to|can’t','don’t have to','Не обязательно, но можно.'),
('The sky is dark. It ___ rain later.','might|mustn’t|has to not','might','Возможность без уверенности.'),
('After more practice, I will be ___ to swim.','able|can|could','able','После will используем be able to, не will can.'),
('You look tired. You ___ take a break.','should|mustn’t|can to','should','Мягкий совет: should.')],
('You|should|ask|your|teacher|for|help','You should ask your teacher for help.','Should + начальная форма ask.'),
'Give advice to a friend who is worried about an English test.','You should revise one topic at a time. You can also ask your teacher for help.')
grammar('g-future','Будущее: планы, решения, расписание','M10','A2-B1',
'Will часто передаёт решение сейчас или прогноз. Going to - намерение или прогноз по признакам. Present Continuous - договорённость. Present Simple - расписание. Выбирай по контексту, а не по слову tomorrow в одиночку.',[
('The phone is ringing. “I ___ answer it!”','will|am going yesterday|did','will','Решение в момент речи.'),
('I have decided: I ___ learn to drive this summer.','am going to|was|have','am going to','Заранее принятое намерение.'),
('We have booked a table. We ___ our friends at seven.','are meeting|met|meet yesterday','are meeting','Договорённость на конкретное время.'),
('According to the timetable, the train ___ at six tomorrow.','leaves|left|has leave','leaves','Расписание: Present Simple.'),
('Look at those black clouds. It ___ rain.','is going to|was|has to been','is going to','Прогноз по видимым признакам.')],
('I|am|going|to|revise|English|tonight','I am going to revise English tonight.','Be going to + начальная форма.'),
'What are your plans for next weekend?','I am going to visit my cousin next weekend. We are planning to watch a film.')

def lexical(id,title,code,rule,items):
    acts=[dict(type='explain',title='Как выбирать слово',text=rule)]
    for p,opts,a,why in items:acts.append(choice(p,opts.split('|'),a,why))
    acts.append(dict(type='write',prompt='Напиши 3 собственных предложения с тремя разными словами из этого раздела.',model='',minWords=15,maxWords=60,checklist=['Выбрала правильную часть речи','Проверила значение и отрицание','Использовала слова в контексте']))
    add(id,title,'Лексика','B1-B2',[code],rule,acts,'Определить часть речи, значение и форму по контексту.')
lexical('v-verbs','Словообразование: глаголы','L1-verbs','Re- часто означает повтор, dis- отрицание или противоположное действие, mis- ошибку. -ise/-ize образует глаголы. Сначала определи смысл: нужно ли действие повторить, отменить или сделать неправильно.',[
('Please write it again: ___.','rewrite|miswrite|writer','rewrite','Re- = снова.'),('I don’t share your opinion. I ___.','disagree|agreement|agreeable','disagree','Dis- меняет agree на противоположное значение.'),('I understood the instructions incorrectly. I ___ them.','misunderstood|understanding|reunderstand','misunderstood','Mis- = ошибочно; understand → understood в прошлом.'),('We need to ___ the information.','summary|summarise|summarily','summarise','После need to нужен глагол. Summarize - допустимый вариант написания.')])
lexical('v-nouns','Словообразование: существительные','L1-nouns','После артикля или прилагательного часто требуется существительное. Суффиксы: -er/-or, -ness, -ist, -ship, -ing, -sion/-tion, -ance/-ence, -ment, -ity. Не образуй форму механически: проверяй значение и написание.',[
('A person who teaches is a ___.','teacher|teachingly|teachful','teacher','Teach + -er: человек по действию.'),('A person who acts in films is an ___.','actor|actionly|actful','actor','Act + -or.'),('Thank you for your ___. (KIND)','kindly|kindness|kindest','kindness','После your нужно существительное kindness.'),('A person who makes art is an ___.','artist|artful|artistic','artist','Art + -ist - название человека.'),('Their ___ lasted for years. (FRIEND)','friendly|friendship|befriend','friendship','Friendship - отношения между друзьями.'),('___ is my favourite activity. (READ)','Reader|Reading|Readly','Reading','-ing может называть занятие.'),('We made a ___. (DECIDE)','decisive|decision|decide','decision','Decide → decision; существительное после a.'),('The form asks for personal ___. (INFORM)','information|informative|inform','information','Inform → information, неисчисляемое.'),('Regular ___ is important at school. (ATTEND)','attendance|attendantly|attend','attendance','Attend → attendance.'),('I have more ___ now. (CONFIDENT)','confidently|confidence|confident','confidence','Confident → confidence.'),('There has been an ___. (IMPROVE)','improvement|improve|improvingly','improvement','Improve → improvement.'),('This task needs ___. (CREATE)','creative|creativity|creatively','creativity','Create → creativity: качество или способность.')])
lexical('v-adjectives','Словообразование: прилагательные','L1-adjectives','Перед существительным или после be/look/feel часто требуется прилагательное. Суффиксы имеют значение: -ful «с», -less «без», -able/-ible возможность, -ing характеристика. Friendly с -ly - прилагательное, не обычное наречие.',[
('It is a ___ day. (RAIN)','rainy|rainily|rainedly','rainy','Rain → rainy.'),('The country has an ___ problem. (ECONOMY)','economic|economy|economically','economic','Economy → economic перед noun.'),('This guide is very ___. (USE)','useful|usefully|use','useful','Use + -ful.'),('We discussed a ___ issue. (NATION)','national|nation|nationally','national','Nation + -al.'),('Our neighbours are ___. (FRIEND)','friendly|friendship|friendshiply','friendly','Friendly - прилагательное.'),('She is a ___ artist. (RUSSIA)','Russian|Russia|Russialy','Russian','Russia → Russian.'),('The film was ___. (INTEREST)','interesting|interestingly|interest','interesting','Interesting описывает источник интереса.'),('The path is ___. (DANGER)','dangerous|dangerously|danger','dangerous','Danger → dangerous.'),('The chair is ___. (COMFORT)','comfortable|comfortably|comfort','comfortable','Comfort → comfortable.'),('The instructions are ___. (ACCESS)','accessible|accessibly|access','accessible','Access → accessible.'),('The mistake was ___. (CARE)','careless|carelessly|care','careless','Careless = невнимательный, без должного внимания.'),('She has a ___ approach. (CREATE)','creative|creativity|creatively','creative','Create → creative.'),('They joined an ___ project. (NATION)','international|nationally|nationless','international','Inter- + national: между странами.')])
lexical('v-adverbs-negative','Наречия и отрицательные префиксы','L1-adverbs-negation','-ly часто образует наречие: clear → clearly. Un-/in-/im- могут менять смысл на противоположный. Выбор префикса нужно запоминать вместе со словом. Не добавляй отрицание, если контекст его не требует.',[
('Please explain it ___. (CLEAR)','clearly|clear|clearness','clearly','Наречие описывает explain.'),('She answered ___. (HAPPY)','happily|happyly|happiness','happily','Consonant + y → i перед -ly.'),('The answer is wrong: it is ___. (CORRECT)','incorrect|uncorrect|correctly','incorrect','Correct → incorrect.'),('It can’t happen. It is ___. (POSSIBLE)','impossible|unpossible|inpossible','impossible','Possible → impossible.'),('The result was not fair. It was ___.','unfair|infair|imfair','unfair','Fair → unfair.')])
lexical('v-meaning','Многозначность, синонимы, антонимы','L2','Смотри на предложение, а не на первое словарное значение. Синонимы близки по смыслу, но не всегда взаимозаменяемы. Антонимы должны относиться к той же части речи.',[
('The room is light. Here light means ___.','not dark|not heavy|a lamp','not dark','В контексте комнаты речь об освещённости.'),('The bag is light. Here light means ___.','bright|not heavy|a colour','not heavy','В контексте сумки речь о весе.'),('Choose a synonym of begin.','start|finish|avoid','start','Begin и start близки по смыслу.'),('Choose an antonym of generous.','stingy|helpful|kind','stingy','Generous — щедрый; stingy — скупой.'),('I missed the bus means ___.','I was too late for it.|I lost my bus.|I forgot what a bus is.','I was too late for it.','Miss a bus - не успеть, не потерять.')])
lexical('v-collocations','Сочетаемость и устойчивые выражения','L3','Учи не одно слово, а связку: make a decision, do homework, heavy rain. Проверяй предлог и окружение: interested in, depend on. Карточка полезнее, если на ней есть целая фраза.',[
('I need to ___ my homework.','make|do|take','do','Do homework - устойчивое сочетание.'),('We must ___ a decision.','make|do|have to','make','Make a decision.'),('There was ___ rain all night.','heavy|strong|big','heavy','С дождём употребляется heavy.'),('I am interested ___ science.','on|in|at','in','Interested in.'),('The result depends ___ our preparation.','of|on|at','on','Depend on.'),('Can you ___ me some advice?','give|say|do','give','Give someone advice; advice неисчисляемое.')])
