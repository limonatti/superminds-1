# Английский к ЕГЭ

Entry: `ege-kordik/index.html`. Course id: `ege-kordik`.

55 original practice modules, 475 activities: 4 introductory 60-minute lessons,
19 thematic directions, 12 syntax modules, 10 morphology modules, 6 lexical
modules, pronunciation and 3 exam-skills modules. Coverage codes T1–T19,
S1–S12, M1–M10, L1 subfamilies, L2, L3 and P follow the topic areas in the
user-supplied Polina Kordik 2021 programme. The source matrix and textbook
exercises are not republished. This is introductory practice across all
sections, not an exhaustive digitisation of the two-year reading list.

Generate authored content and the homework index with:

    python3 scripts/build-ege-kordik.py

The three build scripts contain all exercise text, keys and explanations.
`resources.json` catalogues 46 individual titles/levels, with edition and
availability caveats. Twenty entries have a digital book/course route,
including different editions; this is not twenty free PDFs. The library also
links 17 official publisher excerpts/TOCs/introduction PDFs. Purchases and
licence activation are not verified or performed.

Teacher and student PDFs contain the first four complete lessons. FIPI's
2027 speaking demo and human audio come from its official download:
https://doc.fipi.ru/ege/demoversii-specifikacii-kodifikatory/2027/aya_11_2027.zip
No TTS or speech synthesis is used. Teacher-read listening scripts are clearly
labelled; there is no pretend audio button for those texts.

Practice uses CourseWorkStore under `ege-kordik`, with local guest drafts and
signed-in account sync, the existing homework selector and submission/report
flow. No database migrations. Speaking completion is self-reported; writing
and paraphrases need teacher review. No automatic EGE score prediction.
The first checked attempt is retained in each record as `firstAttempt`.
Answers can be exported by the learner. No recording or microphone capture.

Validation:
- `python3 check.py`: platform checks and cache versions.
- `node --check ege-kordik/assets/course.js`.
- `tests/ege-kordik-browser.cjs`: all 475 steps render, closed-answer feedback,
  keyboard matching, sentence building, typed answers, reload persistence,
  resource filters, human audio presence, 320/390/820/1440px overflow checks.
- `tests/ege-kordik-sync.cjs`: mocked account A/B isolation, sync, offline drafts
  and recovery. No writes to real student accounts.
- `tests/ege-kordik-homework.cjs`: selection, links and teacher report.
- Shared store/durability/auto-retry tests pass.

Browser tests launch Chrome headless with `--mute-audio`. Set
`PLAYWRIGHT_MODULE` to the installed Playwright module path if needed.
