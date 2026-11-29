# Course quests: publishing standard

Asya requested a distinct, colourful quest after **every actual subsection** of every course, plus a broader connected quest after every complete unit (26 November 2026). This is an authoring and publishing programme, not completion by adding a generic template.

## Updated teaching sequence — 28 November 2026

Asya explicitly prioritised **complete-unit quests across every course first**, followed by short subsection reviews. Add a separate cumulative **progress check after each pair of units** (1–2, 3–4, etc.). Preserve the existing subsection quests. A unit quest does not count as the two-unit progress check.

- Mini review: approximately 8–12 minutes, one subsection, retrieval plus a small application; hints and retries.
- Unit quest: approximately 25–40 minutes, one coherent practical problem, varied tasks covering that unit’s actual vocabulary, grammar and skills. Some longer speaking/writing work may be completed separately.
- Progress check: approximately 40–60 minutes or two shorter sessions, new situations mixing the two units. Alternate **Case File** (reconstruct events from evidence) and **Real-life Mission** (make a plan, compare conditions, negotiate and communicate a result). Adapt the story, reading load and controls to the actual level.
- Record the first independent closed response separately from later practice and hint use. Show skill-level evidence rather than allowing a final corrected score to hide initial difficulties. Do not infer spoken or written competence from a self-check box.
- Closed tasks need automatic checking, accepted variants, explanations and a review route. Open speaking/writing needs saved responses, an exemplar, a teacher rubric and honest review status, not a fabricated exact grade.
- Web and PDF share objectives, item IDs and content. Provide a separate teacher answer/criteria resource through the existing teacher workflow. Never expose that resource unconditionally on a learner route.
- No compulsory timer or penalty. Human audio only; original course recordings plus transcripts. Each generated picture must support an actual task.

Track the current release state in `quest-coverage.json`, `progress-check-coverage.json` and `quest-releases/`. Continue complete-unit quests across the verified course inventory and distinct checks after each pair; short subsection reviews follow. Existing subsection quests are preserved. The separate all-course video audit remains outstanding; prior video fixes by other work must be inspected before changing them.

## Release requirements

- Identify the exact course, edition, level, unit, subsection, source pages and studied objectives before authoring. Preserve existing textbook exercises and student answers.
- Write original situations and meaningful challenges using that source scope. A unit finale combines the studied skills in a coherent story. Do not relabel a vocabulary-only subsection quest as a full-unit review.
- Publish a real interactive web quest and a separate printable PDF on `english-with-asya.com`. Provide explicit **Start quest**, **Open / print PDF**, and **Download PDF** actions from the course. A PDF embed is not the web version.
- Use Asya's burgundy and beige style. Include generated illustrations that carry clues, evidence or choices. Keep the approved Focus 4 English PDF unchanged; its approved palette is an exception for that existing artifact.
- B1+/B2 learner text is entirely English, including hints, controls, feedback, transcript labels and outcomes. Adapt other levels to their learners. Teacher notes may be Russian.
- Prefer varied click/keyboard interactions: matching, choices, cards, sequencing, contextual reading and personal responses. No compulsory dragging. Use typing when writing/spelling or a genuinely personal response is the objective. Candidate banks must come from the studied source, with authored distractors, never automatically from answer keys. Never preselect correct responses.
- Check closed answers and accepted variants. Keep open dialogue, speaking and writing answers with explicit criteria and honest teacher-review status. Do not assign a fake automatic mark.
- Provide helpful hints, visible previous/next controls, a station map, recovery from errors and no countdown, penalties or compulsory scores.
- Provide human recordings only, with controls, repeat and a transcript. Reuse the exact original course recording. Do not use TTS, cloned voices, speechSynthesis or generated voices. An optional source recording may support the same tasks without changing their numbering. If the verified subsection assigns no recording, state this in its source notes; do not invent a listening objective or add an unrelated track.
- Preserve account-scoped progress with `CourseWorkStore` and existing server-side rules. Prefix records `quest:<stable-quest-id>:<task-id>` inside the parent course, rather than writing textbook exercise IDs. Guest drafts stay in the guest namespace. An unknown authentication state must not be treated as guest.
- Keep a separate teacher key in the existing teacher resource workflow. Do not place its PDF unconditionally on the learner route. The Future Academy teacher PDF remains the separate source resource supplied by Asya; it is not uploaded with the learner files.
- Verify all tasks, wrong/blank/correct cases, accepted variants, hints, keyboard access, reload, offline recovery, account changes, mobile widths, PDF links and printing. Run `check.py` before any push. Tests must mute media and verify `muted` or zero volume **before** Play. Never play an unmuted QA recording.
- Verify the GitHub Pages deployment and the live content, including the PDF SHA-256. Report exact published links and exact coverage. Keep planned or blocked records in the coverage documentation; never publish empty learner placeholders.

## Implementation

`quests/catalog.js` contains only actual reviewed web/PDF pairs. `quests/course-entry.js` inserts the relevant entry after its source page in the course's activity list and adds a visible Start quest / Open or print PDF shortcut at the top of the current unit. The shortcut stays visible when page 4 is selected; it is not shown in another unit or Word Store. `quests/assets/quest-player.js` provides the shared account-scoped player. Each quest owns its content, illustrations, PDF and source evidence.

The Future Academy is **Focus 4 Second Edition, Unit 1.1 Vocabulary, Live and learn, SB pp. 4–5**. Its insertion point is after `sb-5`, before `sb-6` (Unit 1.2). It is not Word Store 1A and not textbook exercises 10–15: it has twelve new authored challenges. Its optional human conversation is SB track 1.02, with transcript from Teacher's Book printed p. 197 (PDF p. 219).

Track pedagogical coverage and interaction coverage separately. A usable reusable player does not mean any unfilled course or unit is complete.


## Quest library navigation · 2026-11-29

The generated library supports course, activity type and free-text filters. Shareable parameters are `?course=outcomes-beginner`, `type=unit|progress-check|review` and `q=...`. Course entries keep their existing visible unit shortcuts. Cards retain separate Start quest, Open / print PDF and Download PDF actions. Filters only change visibility, never learner records or permissions. Without JavaScript all available cards and PDF links remain visible. Invalid course/type values fall back to all. Tests: `tests/quest-library-browser.cjs`; evidence: `docs/quest-releases/library-navigation.json`. A catalogue entry is not proof of publication: the per-quest release must separately record a successful deployment and live verification.
