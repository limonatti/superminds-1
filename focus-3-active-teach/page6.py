"""Reviewed source for Focus 3 Second Edition, SB 6 and TB PDF 27."""
# Each pair varies the supplied verb in the two tenses being studied.
# The first gap is the printed example and has no response slot.
FORMS = [
    ('Tom: Yes, I _____ (have) a really good time.', ['have', '’m having']),
    ('Jo: I _____ (love) your T-shirt.', ['love', '’m loving']),
    ('Jo: Oh, it _____ (look) great.', ['’s looking', 'looks']),
    ('But why _____ (you/wear) jeans? It’s so hot!', ['are you wearing', 'do you wear']),
    ('Tom: My legs are very skinny and so I _____ (never/wear) shorts, even in summer.', ['’m never wearing', 'never wear']),
    ('In fact, I _____ (not have) any shorts!', ['don’t have', '’m not having']),
    ('Jo: So which bands _____ (you/want) to see today?', ['do you want', 'are you wanting']),
    ('Tom: I _____ (like) Foo Fighters, but …', ['’m liking', 'like']),
    ('… I _____ (not know) when they’re on.', ['don’t know', '’m not knowing']),
    ('I _____ (look) for a festival programme.', ['look', '’m looking']),
    ('Jo: I have one here – oh, they _____ (play) now.', ['’re playing', 'play']),
]
EVIDENCE = [
    ('Who does she work for?', ['Radiohead', 'Hip magazine', 'Coachella']),
    ('Where is she now?', ['At the Coachella music festival in California.', 'At Hip magazine.', 'At a Radiohead concert.']),
    ('What is she doing there?', ['She’s watching Radiohead.', 'She’s listening to music.', 'She’s talking to people about what they’re wearing and why.']),
]
TOM = """Jo: Hi! I’m reporting on festival fashion for Hip magazine. Are you enjoying the festival?
Tom: Yes, I’m having a really good time.
Jo: I love your T-shirt.
Tom: Oh, thanks! It’s my festival T-shirt!
Jo: Oh, it looks great. But why are you wearing jeans? It’s so hot!
Tom: My legs are very skinny and so I never wear shorts, even in summer. In fact, I don’t have any shorts!
Jo: So which bands do you want to see today?
Tom: I like Foo Fighters, but I don’t know when they’re on. I’m looking for a festival programme.
Jo: I have one here – oh, they’re playing now.
Tom: Oh right – thanks! See you."""
# Normalised rectangles on the original 1600 x 2264 SB image.
REGIONS = {
    1: [.053, .153, .434, .036], 2: [.030, .195, .454, .390],
    3: [.050, .590, .436, .355], 4: [.502, .044, .494, .257],
    5: [.502, .308, .494, .351], 6: [.502, .667, .465, .049],
    7: [.502, .721, .463, .137], 8: [.502, .862, .465, .054]
}

def apply_page6(pages, sources):
    page = next(p for p in pages if p['id'] == 'sb-6')
    assert page['tracks'] == ['1.05', '1.06', '1.07']
    exercises = {int(e['label']): e for e in page['exercises']}
    assert set(exercises) == set(REGIONS)
    for number, ex in exercises.items():
        ex['audioTracks'] = {2: ['1.05'], 4: ['1.06'], 5: ['1.07']}.get(number, [])
        ex['box'] = REGIONS[number]
        item = sources[ex['id']]
        main = dict(item['sources'][0], box=ex['box'])
        views = [main]
        if number in (3, 6, 8):
            # The referenced paragraph, blank interview or personal prompts stay
            # beside the instruction. The full-page view is still available.
            box = {3: [.032, .441, .452, .144], 6: [.502, .358, .494, .301],
                   8: [.523, .768, .445, .090]}[number]
            views.append(dict(main, box=box))
        item['sources'] = views + [v for v in item['sources'] if v.get('context')]
    exercises[4]['instruction'] = ('Read and listen to Jo’s interview with Anna. Decide which of the '
                                    'underlined verb phrases are state verbs and which are dynamic verbs.')
    exercises[7]['instruction'] = ('Write true sentences about yourself with the affirmative or negative '
                                    'form of the verbs in brackets in an appropriate present tense.')
    for number, rows in ((2, EVIDENCE), (5, FORMS)):
        ex = exercises[number]
        assert len(ex.get('answerSpec') or ex['responseFields']) == len(rows)
        ex['interaction'] = {'type': 'fields', 'alternatives': [
            {'prompt': prompt, 'options': options} for prompt, options in rows]}
        ex['nativeInteraction'] = True
    for number in (2, 6, 7):
        exercises[number]['reviewAfterSave'] = True
    exercises[2]['marking']['instruction'] = 'Выбери ответ или напиши свой. Сохрани ответы и сравни их с примером.'
    exercises[5]['marking']['instruction'] = 'Пункт 1 дан в учебнике. Выбери форму или впиши свою. После проверки сравни интервью с записью.'
    exercises[5]['checkedTranscript'] = TOM
