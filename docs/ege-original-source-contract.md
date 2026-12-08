# EGE: original textbook exercises

Asya's correction of 8 December 2026 replaces the previous author-created
week-one task format. The visible textbook material is the lesson, not a
collapsed citation below a different task.

## Required source relationship

- Select books and units by their purpose in Kordik's programme, checking the
  received edition. The programme is a matrix of alternatives and levels, not
  an instruction to finish every advanced book with an A1–A2 pupil.
- Show the original page or an unaltered crop containing the complete printed
  instruction, items and any reading/image needed to answer them.
- Preserve book title, edition, printed page, PDF page and exercise number.
- Match interactive controls to the printed task. Do not substitute a new
  sentence builder, sorting game or rewritten question for that exercise.
- Attach the matching original audio; do not silently use an audio track from
  another exercise or edition. Speaking does not automatically imply an audio
  recording exists in the book.
- Keep any short teacher-led revision and already assigned speaking check
  clearly identified as such; never attribute those to a textbook exercise.
- Support classroom presentation, an accessible exercise selector, zoom,
  saved answers and printing original exercises or the selected whole page.

## Student and teacher material

Only clean student pages/crops belong in public assets. Inspect scans for
handwritten answers, teacher annotations and printed keys before publishing.
Cropping can select an original region; it must not rewrite the source.
Do not claim an incomplete or cropped scan is a complete clean page.

Keys, explanations, scripts and the teacher guide belong in protected
`course_teacher_materials`. Public JSON contains no answer keys, and the
grading RPC returns status without revealing a key. Retain the established
database authorization checks.

## History and scope

New source-based sessions have new IDs. Keep old response records and deep
links: the already taught Monday lesson must not be recorded as completed
again. Three lesson sessions are 60 minutes each; five homework sessions
remain 25–30 minutes. Mark completion of digitization accurately: a catalogue
entry or a route to a unit does not mean every exercise of that book is ready.

## Acceptance checks

1. Open each new lesson and homework from the real course navigation.
2. Compare every displayed task against its original source crop and numbered
   fields, including dependent text and audio references.
3. Verify source images and original audio load, answer input survives reload,
   keyboard and mobile controls work, and original crops print legibly.
4. Check student/guest private-data denial and teacher access; use synthetic
   rollback tests rather than modifying a real pupil's account.
5. Run `python3 check.py` and source-course regression checks before publishing.
6. Verify the deployed version and actual asset URLs before calling it live.
