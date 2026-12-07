# EGE week 1 private backend security review

## Deployment and destination evidence

- Supabase project: `kdzpmbuohfjbtjpqrdfx`, already configured by the platform in `sm-auth.js` (also referenced by existing app files).
- Existing platform CNAME: `english-with-asya.com`.
- Approved additive DDL applied using Supabase `apply_migration`: `ege_week1_private_materials`, version `20261207052914`.
- Reproducible SQL: `sql/ege-week1-private-materials.sql`. Approved external copy: `/private/tmp/ege-week1-security.sql`.
- Supabase CLI and psql are unavailable on this host; the descriptive SQL file is deliberately not represented as a CLI-generated migration.
- NO actual lesson answer keys, explanations, guides or PDF payloads were uploaded by this task. The table contained zero rows after testing. Root reported automatic review rejected the proposed real-payload upload; that restriction remains in place.

## Private materials

`public.course_teacher_materials(resource_id text PRIMARY KEY, data jsonb NOT NULL)` has ENABLE and FORCE RLS. Authenticated clients have SELECT only. Its sole policy requires the current `auth.uid()` to have `profiles.role IN ('teacher','admin')`. Anonymous clients have no table privileges. Only database/service-role writers can mutate the table.

The existing profile grants prohibit client INSERT/UPDATE of `role` and `is_owner`. `set_role` checks the database-backed platform owner. Signup/profile creation does not authorize through user-editable user metadata. The migration only revoked the unused TRUNCATE, REFERENCES and TRIGGER privileges from anon/authenticated on profiles; existing normal name/course profile edits were preserved.

Existing `materials` and `book_content` were not reused because their policies allow student reads. A teacher PDF must remain outside public assets/Git: render from the protected guide after an authorized SELECT, or separately implement a private teacher-only download. This migration does not create a PDF Storage bucket or upload files.

## Exact application API

Teacher fetch:

```js
const { data, error } = await supabase
  .from('course_teacher_materials')
  .select('data')
  .eq('resource_id', resourceId)
  .maybeSingle();
```

Grading:

```js
const { data, error } = await supabase.rpc('coursework_grade_private', {
  p_resource_id: resourceId,
  p_activity_id: canonicalBlockId,
  p_answers: { fieldId: 'student response' }
});
// data: { results: { fieldId: 'correct'|'incorrect'|'blank'|'review' },
//         score: { correct: number, total: number } }
```

Private JSON: `{blocks:{blockId:{answers:{fieldId:[acceptedStrings]},manualReview?,diagnostic?,explanations?,notes?,models?}},guideMarkdown?}`. Empty accepted arrays mark open fields. Unregistered submitted fields receive review (blank if empty) and cannot inflate scores. Legacy resources without a grader also produce review and score 0/0.

- Exact accepted answer: correct. Nonmatch: incorrect, or review when `block.manualReview === true`.
- With pending review, `score` counts automatic matches over keyed fields; it is not a final mark and review must not be displayed as incorrect.
- With `block.diagnostic === true`, a student receives only review/blank and score 0/0. Database-authorized teacher/admin gets normal grading.
- Only the public SECURITY INVOKER wrapper is added to the existing API schema. The implementation is SECURITY DEFINER in `private`, with empty search_path, fully qualified relations, no dynamic SQL, current auth.uid plus live non-anonymous auth-user guard. PUBLIC/anon EXECUTE is revoked; authenticated receives only the required calls. Even direct implementation calls cannot skip the same guard.
- Missing resource: `42501 COURSEWORK_NOT_AVAILABLE`; missing/deleted/anonymous Auth account: `42501 COURSEWORK_LOGIN_REQUIRED`; invalid inputs: `22023` with a fixed generic error. No answer values are included in error messages.
- Input limits: 128 submitted fields, 64 KiB JSON, 2,000 characters per answer. No frontend-supplied key/score is trusted by the grader.

Normalization lowercases, collapses whitespace, converts NBSP to a space, normalizes curly/full-width apostrophes, and ignores terminal `.?!`. Internal apostrophes and hyphens are preserved. Contractions/full forms must be explicitly listed as alternatives; missing apostrophes are not silently corrected.

## Verification

`tests/ege-week1-access.sql` completed successfully in the real project using BEGIN/ROLLBACK and synthetic accounts/content only. No existing people or lesson data were read or changed. It covers:

- Material SELECT: teacher/admin allowed; student and anon denied.
- Client material INSERT/UPDATE/DELETE forbidden; service writer allowed.
- Profile escalation by role/is_owner UPDATE, explicit role INSERT and set_role rejected; fake user_metadata does not authorize.
- Normal profile creation still defaults to student and normal name/course editing grants remain.
- Private schema/function ACL, RLS and empty search_path assertions.
- Status-only grading, no secret/input echo, apostrophe/space/case/terminal punctuation normalization, meaningful internal punctuation retained.
- Manual review, student diagnostic suppression, teacher/admin diagnostic scoring, blank/open/extra fields, legacy content, invalid JSON and oversized input.
- Anonymous Auth and missing JWT subject denied.

Post-test counts: material rows 0, synthetic resources 0, synthetic QA profiles 0. No permanent test accounts were created.

The security advisor returned no findings naming the new table or functions. It still reports unrelated existing objects: `public.leaderboard` security-definer view, old public definer RPC grants, board_members without policies, and disabled leaked-password protection. These were not changed; this is not a whole-platform security clearance.

The grader is stateless. `progress.data` is learner-writable, so a saved score is not authoritative: teacher views should recompute from submitted answers if an authoritative automatic result is needed. Like any feedback checker, repeated guesses may infer accepted responses; no attempt limit is implemented.

## Separate check: voice homework

Existing `chat-recordings` is private. INSERT requires path `teacherId/studentId/uploaderUid/file`, uploader UID equal to the current user, and a matching enrolments pair. SELECT allows the teacher/student identified by the first two path segments. No messages row is required. Existing `SM.recordingUpload` matches this contract; existing `my_students` reads the linked pupils' progress.

Store only `chat-recordings:<path>` in progress. Resolve a fresh signed playback URL through `SM.recordingUrl` when playing; its one-hour bearer URL should not be persisted as the canonical recording reference. No Storage policies or objects were changed.

## Documentation checked

- https://supabase.com/changelog.md
- https://supabase.com/docs/guides/database/postgres/row-level-security.md
- https://supabase.com/docs/guides/database/functions.md
- https://supabase.com/docs/guides/api/securing-your-api.md
- https://supabase.com/docs/guides/storage/security/access-control.md
