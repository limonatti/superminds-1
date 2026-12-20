"""Focus 3 Second Edition, 1.3 Listening. SB 7, Word Store 3, TB 7 and 180."""
# Coordinates on the 1080 x 1528 reference rendering of the student page.
BOUNDS = {
    1: (70, 575, 480, 722), 2: (70, 723, 480, 854),
    3: (70, 857, 480, 943), 4: (70, 944, 480, 1327),
    5: (70, 1329, 480, 1449), 6: (499, 575, 1026, 785),
    7: (499, 788, 1026, 1001), 8: (499, 1002, 1026, 1062),
    9: (499, 1063, 1026, 1348), 10: (499, 1349, 1026, 1444),
}
TRACKS = {2: '1.08', 4: '1.08', 5: '1.09', 6: '1.10', 9: '1.11'}
NUMBERS = ['2', '16', '17', '5 or 6', '313', '3 or 4']
# Meanings heard in the radio programme, arranged by topic rather than question order.
MEANINGS = ['Jenny’s online friends', 'Jenny’s real age', 'The young people on the programme',
            'Fraser’s friends of the opposite sex', 'Jenny’s age according to the presenter',
            'Jenny’s close friends']
STATEMENTS = [
    'Jenny has a good relationship with all her online friends.',
    'Jenny thinks it takes time to slowly find out about somebody.',
    'Jenny says friends sometimes stop seeing each other when they’ve had an argument.',
    'Fraser has similar interests to his close friends.',
    'Fraser doesn’t think a good friend is always reliable in a crisis.',
    'Fraser socialises with both boys and girls.',
]
DESCRIPTIONS = ['They get along really well together.', 'They’ve lost touch.',
                'They’re always there for each other.', 'They’ve fallen out.',
                'They’re getting to know each other.']
# Word Store 1D, with the highlighted phrases in SB 7 exercise 4 in their base forms.
PHRASES = ['have a good relationship with', 'slowly find out about', 'stop seeing each other',
           'have an argument', 'be always reliable']
EXPRESSIONS = ['lose touch with', 'get to know', 'be always there for', 'fall out with', 'get along with']
QUESTIONS = [
    'How easy was it to get to _____ your best friend?',
    'Why do you _____ along so well together?',
    'Have you ever _____ out?',
    'What sort of places do you usually _____ out in?',
    'Will you always _____ there for your best friend?',
    'Do you think you’ll ever _____ touch with each other?',
]
# Verb forms in Word Store 1D and SB 7 exercise 6, including the participle in d.
VERBS = ['hang', 'lose', 'get', 'know', 'be', 'fallen']
NUMBER_LINES = [
    ('214 – two hundred _____ fourteen', 'two hundred and fourteen'),
    ('3,330 – three thousand, _____ hundred _____ thirty', 'three thousand, three hundred and thirty'),
    ('901 – nine _____ _____ _____', 'nine hundred and one'),
    ('7,880 – _____ thousand, _____ _____ _____ eighty', 'seven thousand, eight hundred and eighty'),
    ('4,416 – four _____, _____ _____ _____ _____', 'four thousand, four hundred and sixteen'),
]

RADIO = """P = Presenter J = Jenny F = Fraser
P: Welcome to That’s Life. Our topic for today is friendship, and we’re gonna talk to two young people, and ask them what their friendships mean to them. So hello Jenny and Fraser.
J: Hello.
F: Hi.
P: Jenny, let’s talk to you first. You’re sixteen.
J: Seventeen.
P: Oh sorry, seventeen. Jenny, how many friends do you have?
J: Well, if you mean close friends, about five or six. But I’ve got 313 online friends.
P: Let’s talk about the online friends first, shall we? 313! That’s a lot of friends. How well do you know them?
J: Some of them I know pretty well, but I look at some of the names and think ‘Who are these people?!’
P: Hahaha. It’s so easy to make new online friends, isn’t it? They ask to be your friend, and you accept. It’s not as easy to make real life friends, is it?
J: That’s right. Making friends online takes a few minutes. But a real friend is somebody you get to know over a long period of time. You meet, you spend time together, you get to know one another – it takes a long time to become close friends.
P: That’s right. But some friendships don’t last forever. Fortunately, in the online world, when you don’t want to continue a friendship, you can simply de-friend people, can’t you?
J: I’m not sure I agree with that actually. I find it really hard to de-friend online friends. It seems really mean. I suppose that’s why I’ve got over 300 online friends. In real life, if you fall out with a friend, you don’t see them anymore. Or sometimes you decide that you no longer have much in common. You no longer like the same things or you’ve changed. Then you lose touch. You don’t have to make the decision – it just happens naturally.
P: Yes, I see what you mean. Fraser, what do you think? What’s the difference between close friends and online friends?
F: Well, all my close friends are also online friends. When we don’t see one another, we chat online. But I’d say my closest friends are the ones I socialise with. We all have a lot in common – we support the same football team, we listen to the same music, and we go hiking and camping at the weekend. We get along really well together.
P: Do you think there’s any difference between friendship between girls, and friendship between boys?
F: I don’t know really. I don’t go shopping with my friends and we don’t paint one another’s nails! But I think the important things are the same. I know I can rely on my friends in a crisis. A good friend is always there for you.
P: Yes, I suppose that’s right. What about friendship between girls and boys? Are any of your close friends female, Fraser?
F: Um, yeah of course. There are three or four girls as well as boys in the group of friends I hang out with.
P: What about you, Jenny?
J: Yes, I get on well with boys. But I think it’s different – girls understand one another better. And you’re never sure if boys really want to be friends, or if they just fancy you."""

DIALOGUES = """J = Janet R = Rachel
1
J: Hi Rachel.
R: Oh, hello Janet.
J: Um, I haven’t seen you since that party.
R: Yeah, that’s right. You were really rude.
J: I know, I’m really sorry. I was just …
R: Listen, I’m not going to forgive you, so forget it.
J: Oh, right. Okay, well I suppose …
R: Goodbye Janet.
2
A = Amy S = Sarah
A: Anyway I was just watching this thing on TV and the phone rang and …
S: It was him!
A: Yes. It was him!
S: Nooooo! What did you say?
A: Well, you know me.
S: Oh no, you didn’t …
A: I did, I was so nervous!
S: Oh you always do that. I’ve told you, take a deep breath and …
A: I know. But I was so excited … Anyway …
3
M = Max S = Suzy
M: Hi Suzanna!
S: Hi Max. You can call me Suzy if you want – that’s what all my friends called me at my last school.
M: Oh right. Yeah, Suzy suits you better. Is that your bike?
S: Yes – it’s getting a bit old now, but I’ve won a few races on it.
M: Really? I didn’t know you were into cycling. I’m a member of the school cycling club. You should join.
S: I’d love that. What other clubs do you belong to?
M: That’s the only club, but I play guitar in a band.
S: Wow, I play drums. When are you rehearsing next – I’d love to come and listen.
M: That would be great. It’s a grunge metal band.
S: Oh. I’m not even sure what that is. I’m more of an indie rock fan myself.
4
A = Annie S = Sal
A: Hi Sal, coming to the party tonight?
S: Um, no, I don’t think so.
A: What’s up? You don’t look very happy.
S: Sorry, I just … well, I um. Things aren’t very good at the moment.
A: Has something happened?
S: No. Well, yes. Not exactly.
A: Come on, let’s go and get a cola and have a chat.
S: Oh thanks. I’d really like that. I’m afraid I’m not very good company at the moment.
A: Listen, it doesn’t matter. I’m too tired to go to the party tonight anyway. Let’s stay in and watch something online."""

def clip(bounds):
    x, y, right, bottom = bounds
    return [round(x / 1080, 6), round(y / 1528, 6),
            round((right - x) / 1080, 6), round((bottom - y) / 1528, 6)]


def fields(ex, prompts, options, instruction):
    assert len(prompts) == len(ex['answerSpec'] or ex['responseFields'])
    ex['interaction'] = {'type': 'fields', 'alternatives': [
        {'prompt': text, 'options': options} for text in prompts]}
    ex['nativeInteraction'] = True
    ex['marking'] = dict(ex['marking'], instruction=instruction)


def apply_page7(pages, sources):
    page = next(p for p in pages if p['id'] == 'sb-7')
    tasks = {int(e['label']): e for e in page['exercises']}
    assert set(tasks) == set(BOUNDS) and set(page['tracks']) == set(TRACKS.values())
    page['tracks'] = sorted(page['tracks'])
    for n, ex in tasks.items():
        ex['audioTracks'] = [TRACKS[n]] if n in TRACKS else []
        item = sources[ex['id']]
        sb = next(r for r in item['sources'] if r['page'] == 7 and not r.get('context'))
        ex['box'] = clip(BOUNDS[n])
        views = [dict(sb, box=ex['box'])]
        if n == 1:
            views.append(dict(sb, box=clip((66, 244, 665, 562))))
        if n == 5:
            ws = next(r for r in item['sources'] if r['page'] == 3 and not r.get('context'))
            views.extend([ws, dict(sb, box=clip(BOUNDS[4]))])
        if n == 8:
            views.append(dict(sb, box=clip(BOUNDS[7])))
        item['sources'] = views + [r for r in item['sources'] if r.get('context')]

    instructions = {
        1: 'Read sayings A–C about friendship and discuss the questions.',
        2: 'Listen to a radio programme about friendship. What do the numbers in the box refer to?',
        3: 'Discuss how many friends you have. Talk about online friends, close friends and friends of the opposite sex.',
        4: 'Listen to the radio programme again. Are statements 1–6 true (T) or false (F)?',
        5: 'Complete WORD STORE 1D with the phrases in green in Exercise 4. Then listen, check and repeat.',
        6: 'Listen to dialogues 1–4 and match them with descriptions a–e. There is one extra description.',
        7: 'Complete the questions with an appropriate verb from WORD STORE 1D.',
        8: 'Think about your best friend. Ask and answer the questions in Exercise 7 with a partner.',
        9: 'Write the numbers in full. Then listen, check and repeat.',
        10: 'Write down three long numbers. Dictate the numbers to your partner. Check that your partner has written the same numbers as you.',
    }
    for n, instruction in instructions.items():
        tasks[n]['instruction'] = instruction
    ex = tasks[2]
    assert [f['label'] for f in ex['responseFields']] == ['2','16','17','5','3']
    ex['responseFields'] = [{'label': s} for s in NUMBERS]
    ex['legacySlotOrder'] = [0, 1, 2, 3, None, 4]
    ex['reviewAfterSave'] = True
    ex['reviewAllFields'] = True
    fields(ex, ['What does this number refer to?'] * 6, MEANINGS,
           'Выбери значение каждого числа или напиши свой ответ. Сохрани все шесть ответов и сравни их с текстом программы.')
    ex['key'] = '\n'.join(['2 – Two people', '16 – Jenny’s age according to the presenter',
                           '17 – Jenny’s real age', '5 or 6 – Jenny’s close friends',
                           '313 – Jenny’s online friends', '3 or 4 – Fraser’s friends of the opposite sex'])
    for n, text, title in [(2, RADIO, 'Радиопрограмма'), (4, RADIO, 'Радиопрограмма'),
                           (6, DIALOGUES, 'Диалоги')]:
        tasks[n]['checkedTranscript'] = text
        tasks[n]['transcriptTitle'] = title
    for i, row in enumerate(tasks[4]['interaction']['rows']):
        row['prompt'] = f'{i + 1}. {STATEMENTS[i]}'
    for i, row in enumerate(tasks[6]['interaction']['rows']):
        row['prompt'] = f'Dialogue {i + 1}'
        assert [o['value'] for o in row['options']] == list('ABCDE')
        for option, desc in zip(row['options'], DESCRIPTIONS):
            option['label'] = option['value'].lower() + '. ' + desc
    fields(tasks[5], [p + ' = _____' for p in EXPRESSIONS], PHRASES,
           'Пункт 1 дан как пример. Подбери выражения из № 4 к пунктам 2–6 в Word Store 1D. Затем послушай и повтори.')
    tasks[5]['transcriptTitle'] = 'Текст упражнения для сверки'
    tasks[5]['checkedTranscript'] = '\n'.join([
        '1 hang out with = socialise with', '2 lose touch with = stop seeing each other',
        '3 get to know = slowly find out about', '4 be always there for = be always reliable',
        '5 fall out with = have an argument', '6 get along with = have a good relationship with'])
    fields(tasks[7], QUESTIONS, VERBS, 'Выбери глагол из Word Store 1D в нужной форме или впиши свой ответ.')
    fields(tasks[9], [line for line, _ in NUMBER_LINES], [],
           'Пункт 1 дан как пример. Пиши пропущенные слова по порядку через пробел или запиши всё число словами.')
    for field, (_, full) in zip(tasks[9]['answerSpec'], NUMBER_LINES):
        field['accepted'].append(full)
    tasks[9]['checkedTranscript'] = '\n'.join(['1 five hundred and fifteen'] + [
        f'{n} {full}' for n, (_, full) in enumerate(NUMBER_LINES, 2)])
    tasks[9]['transcriptTitle'] = 'Числа из упражнения для сверки'
    tasks[10]['marking']['instruction'] = 'Запиши три длинных числа, каждое с новой строки. Продиктуй их партнёру и сравни записи.'
