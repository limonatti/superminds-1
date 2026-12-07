# Intensive EGE week: 9 and 11 December 2026

The first lesson was easier than expected. The visible week now keeps Monday's original lesson and replaces the later slow be-only route with two 60-minute sessions covering Present Simple/Continuous, Family and Friends, listening, writing and speaking. Five homework cards include the already-assigned Monday topic; the four remaining sessions take 25/27/25/27 minutes.

New activities use stable `w1i-` IDs. Previous sessions and `w1-` records remain available through their old links. No learner data is migrated or deleted. The week uses the existing account-scoped CourseWorkStore and original recordings.

`LanguageWorkbench.mount` is a reusable, public renderer for sorting, sentence assembly, matching, token repair, listening with evidence, recall and roleplay. It receives public conditions and learner state only; it contains no keys or correctness logic. Keyboard/tap alternatives cover dragging. Sorting keeps category controls within reach on small screens; desktop shows buckets beside the phrase bank. Teacher read-only review permits local navigation/revealing notes without changing saved answers.

All intensive blocks show the complete task rather than the generic one-item stepper. Sources are folded; six clean source pages can be opened/printed. Session/task print views use public conditions and omit learner responses and teacher material. Audio labels and scripts follow their actual track.

Private resource: `ege-kordik-intensive-20261209` in the existing RLS-protected `course_teacher_materials`. It includes the new keys, explanations, scripts and teacher PDF, plus historical block keys for preserved deep links. The old resource is unchanged. Open writing/speaking is reviewed by the teacher; closed-item RPC returns status only.

## Validation

- `python3 check.py`: 97 repository checks passed.
- `tests/ege-intensive-browser.cjs`: 8 visible sessions, 47 blocks, 20 workbench blocks, all seven mechanics; autosave/reload; namespace-safe DOM IDs; grading request isolation; three audio blocks; fake microphone upload; student/teacher printing; read-only review; guest draft; 320/390/1360 widths.
- Separate sort cycle: 27 distributions across 320/390/1360 widths, tap and Enter/Space, return-to-bank and reload, dock inside viewport.
- Local copy with all external requests blocked: explicit guest mode, 3 lesson/5 homework cards, seven printable sessions, two new recordings played silently, draft restored, no private reads or browser errors.
- Existing SQL security suite passed in a rollback transaction. A second rollback check against the real new resource confirmed student denial, teacher read and status-only grading. No real learner records/accounts were changed by tests.
- Source exercises/keys independently checked against supplied MyGrammarLab/Gateway/Vocabulary PDFs. Student pages visually checked without handwritten answers or answer-key pages.

## Delivery constraints

GitHub Pages previously timed out deploying the approximately 7.55 GB artifact twice. No media has been deleted. Publication must be confirmed by the workflow result and public version; a pushed commit alone is not proof of deployment. A self-contained localhost lesson copy and separate teacher PDF are prepared outside the repository for teaching if hosting remains blocked. The local HTTP root excludes teacher materials. Offline guest answers stay local and do not silently become account answers.

The component can be reused for suitable future exercises. Existing other courses and the shared CourseFocus player were not rewritten.
