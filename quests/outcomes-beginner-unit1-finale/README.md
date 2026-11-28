# The Welcome Café

Twelve newly authored challenges review Unit 1. There are 47 automatically checked responses, a saved speaking task with four turns, six English I can statements and a separate printable 10-page booklet. Release status is recorded in docs/quest-releases/outcomes-beginner-unit1-finale.json.

Exact source: Outcomes Beginner Student’s Book **with the Spark platform**, ISBN **979-8-214-17926-1**, copyright **2019**. Source copyright and CEFR information were read from imported SB pp. 1 and 168. Do not call this Third Edition merely because the supplied archive was named “3ed”. The source level is A0 progressing towards A1.

Unit 1 **Be**, SB pp. 6–13. Three lesson spreads: **Nice to meet you** pp. 8–9; **Where’s the party?** pp. 10–11; **Time for coffee** pp. 12–13. Actual unit goals: introduce yourself/others, understand questions with be, answer with one or two words, say prices/times, order in a coffee shop, say an order is wrong. Include people/family words, ’m/’s/’re, question words, his/her/our/their, short invitation reading and not.

Coherent finale: welcome friends to a café meeting; identify drinks, check names/relations/times, read an invitation, listen to an order and correct a problem. Beginner-level English and short responses; do not impose B2 writing lengths or introduce later-unit present simple grammar.

Verified original human sources:

- `media/sb-023.mp3`: ordering two large coffees (cappuccino, americano with milk), medium black tea, small orange juice and two chocolate cakes; total £22.15. Transcript in actual SB p. 149 / source page id 152. Teacher PDF p. 21 (printed p. 19) corroborates the text and answers.
- `media/sb-024.mp3`: the change is wrong (£17.85 from £50 after £22.15); the assistant returns £10 more. The problem is the change, not the coffee size. Transcript in actual SB p. 149.
- `resources/scripts.pdf` is **general teacher activity guidance**, not the actual unit transcripts. Do not cite it as the transcript source.

The navigation uses source page IDs in `?page=`, so printed SB p. 13 corresponds to page id **16**. `CourseFocus` groups by printed page, so the visible catalogue insertion should use `afterPage: 13`; the return link should use `?book=sb&unit=1&page=16`. Inspect the full live user path after integration.

Generated `assets/cafe-pictures.png`: black tea, coffee with milk, chocolate cake, orange juice. Meaningful matching/ordering evidence; no prices inferred from the image. Original generated image retained. No synthetic audio.

Web: `/quests/outcomes-beginner-unit1-finale/`. PDF: `/quests/outcomes-beginner-unit1-finale/outcomes-beginner-unit1-finale.pdf`. Teacher answers and criteria use the existing authenticated `/quests/teacher.html` route. No teacher PDF is published in the learner folder.

Matching, cards and choices work by click and keyboard. Typing is optional for the final spoken conversation. The model and criteria support review without automatically grading spoken English. Saved records use `quest:outcomes-beginner-unit1-finale:*` in the existing `outcomes-beginner` course store. The original textbook tasks, answers and access rules are preserved.

The original human tracks were tested muted with volume zero before playback: track 23 is 92.042449 seconds and track 24 is 58.684082 seconds. Full transcripts and repeat controls are available. All 10 PDF pages were visually reviewed. The generator uses an optional publisher label for the correct National Geographic Learning/Cengage credit; existing Pearson PDFs are not regenerated.

Tests: `outcomes-beginner-unit1-finale-browser.cjs` and `outcomes-quest-journey.cjs`. The latter follows the catalogue path, checks the source-page return URL, exercises the vocabulary/custom Workbook mode transition, and verifies preservation of a seeded guest textbook answer. It does not write to a real learner account.
