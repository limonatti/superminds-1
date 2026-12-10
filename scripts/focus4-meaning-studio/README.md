# Meaning Studio and 1.6–1.7 teacher companion

Public directory: `focus-4-active-teach/resources/meaning-studio/`.

`content.json` is the authoritative source for the 14 activities, accepted choices, explanations, maps and coverage. `speaking.md` contains the reviewed 1.6 analysis; `register.md` contains 1.7 and the source index; `glossary.txt` contains 287 additional lexical rows. `build.py` compiles these into HTML and three A4 PDFs with embedded Arial/Georgia Cyrillic fonts, navigable outlines and three QR codes. `style.css` is the design source. Trainer behavior lives directly in the public `trainer.js`; no framework or bundle.

Build on the owner’s Mac with Python + reportlab:

```sh
cp scripts/focus4-meaning-studio/style.css focus-4-active-teach/resources/meaning-studio/style.css
python3 scripts/focus4-meaning-studio/build.py
```

The script also writes printable copies under `output/pdf/focus4-meaning-studio/`. It uses the original human recording and reviewed transcript from `quests/focus4-pattern-workshop/listening.json`. The audio files themselves are the existing `media/sb-1.17.mp3`, `sb-1.18.mp3`, `sb-1.19.mp3`. They are not generated or modified.

Verification performed: all 55 final PDF pages rendered and visually reviewed, text bounds/A4/font/QR checks; 75 closed answer cases, all activity controls, unanswered/wrong feedback, guest persistence, clear/undo, keyboard word assembly, responsive 390px layout and silent playback. Existing account CourseWorkStore is reused with a unique `practice:focus4-meaning-studio:` prefix inside course `focus-4`. No database/schema or existing student-answer changes.

The complete publication record is `docs/material-releases/focus4-meaning-studio.json`. Raw local QA reports and rendered pages are under `tmp/pdfs/focus4-meaning-studio/`; public verification is saved under `output/pdf/focus4-meaning-studio/` after deployment.
