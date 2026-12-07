# Английский к ЕГЭ

Current access behaviour is documented in [ege-kordik-teacher-access.md](ege-kordik-teacher-access.md). The historical build and public-answer descriptions below are superseded: generators are retired, answer keys and teacher downloads are private, and learner attempts are saved for teacher review. Start the prepared week at `ege-kordik/week1.html`.

Entry: `ege-kordik/index.html`. Course id: `ege-kordik`.

Book-based entry: `ege-kordik/route.html` (added 2026-12-06 after the user
clarified that the route must follow the actual books listed by Kordik).
The route has 25 weeks, three 60-minute lessons and five 25–30-minute homework
blocks per week. Its JSON is `ege-kordik/assets/book-route.json`.
`book-audit.json` records the audit of the 18 user-supplied archives against
the 46 bibliography entries. This is an inventory/selected-page check, not a
full-page audit of every supplied book.

Four book-based introductory lessons add 51 activities (59 modules / 526
activities overall). They use selected MyGrammarLab Elementary Units 35–38
and Gateway B1 Unit 1 exercises, with source/page/exercise references and
separately labelled teacher-created diagnostic/transfer tasks. Original
Gateway Unit 1 track 02 is a human recording extracted from the supplied
archive. No complete textbooks are published. Gateway SB/WB scans include
handwritten answers, some incorrect; SB 6 ex.7 also differs from the supplied
teacher key. New exercise keys were checked against the specific source
instructions and transcript. The new family tree is redrawn from WB 4 ex.3.

Existing ids and numeric units 1–55 are retained for saved work; book lessons
use units 56–59 and are displayed first. Rebuild with the same command below;
`scripts/build-ege-books.py` is included by the main generator. Later weeks
have book/unit homework plans, not fully digitised book exercises. Earlier
original exercises remain supplementary and are labelled accordingly.

Validation for this addition: all 526 steps render, new multi-choice quiz
state survives reload, incorrect/correct feedback and keyboard operation
work, 25 weeks/125 homework blocks and 46 inventory entries render, 320/390/
820/1440px layouts have no horizontal overflow, and original audio metadata
and playback were checked with browser/player muted. Account isolation and
homework selection regressions pass. `tests/ege-books-browser.cjs` contains
the additional browser checks. PDF teacher notes and weekly route have
editable Markdown copies in `ege-kordik/downloads/`.

Additional materials audit (2026-12-06, second batch): 12 unique archives,
30 overall; seven repeated Gateway attachment paths were deduplicated.
Gateway B1+ SB/WB/TB are 2nd edition 2016. Teacher's Book is a separate
186-page book with all ten units, scripts and keys. Selected tasks and
script/key references were checked at SB 18 (travel), 44 (food), 122
(shopping). The route now uses these concrete fragments in weeks 5 and 22;
other B1+ topics remain optional. No full textbook or new audio was uploaded.

The four new Cambridge books have different editions from the bibliography:
Collocations Advanced, Idioms Intermediate and Phrasal Verbs Intermediate
are second edition 2017; Vocabulary in Use Advanced is third edition 2017.
The catalogue now exposes received edition and checked differences and has
a different-edition filter. In particular Idioms sports/nature/technology
are 36/43/45 and Vocabulary Advanced technology is 55–58. Do not blindly
copy the old unit references. The previously received Grammar for First
Certificate is still first edition 2003, printing 2006; second edition 2008
is the edition in the bibliography. After Asya could not find it, the replacement was removed from required downloads: keep the available first edition as an optional source, checking its own pages/exercises; MyGrammarLab remains the main grammar book. No page-by-page completeness claim.

Second-batch validation: `tests/ege-book-editions.cjs` covers 46 catalogue
entries, 14 received title/level entries (five different editions), both
Gateway levels, exact changed week references, PDF download and responsive
layout. Original exercise content and stored response identifiers unchanged.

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
