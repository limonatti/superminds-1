# Teacher-only answer material

As of the first-week publication, the current public course assets no longer
contain answer keys, feedback explanations, response models or teacher-read
listening scripts. The public `content.json` preserves activity/module IDs,
prompts, source references, independent answer options and learning rules.

The full legacy activities and three teacher downloads are prepared for the
protected `ege-kordik-legacy` backend resource. Seed it before publishing
(see the current release status in `ege-week1.md`). `SM.teacherCourseMaterial(resourceId)`
performs authenticated access; the backend must allow only teachers/admins.
The browser starts in learner view, even for a teacher. A mode switch becomes
available only after a successful private-resource response. Leaving that
mode removes the keys from the rendered view. Signing out/account switching
clears private data and reloads the account-scoped work area. Private keys
must never be persisted in CourseWorkStore/localStorage.

Legacy learner exercises now save attempts for teacher review; they do not
compare against a hidden client-side key. Match tasks expose independent
options, not aligned pairs. Order tasks publish a shuffled word bank.
Vocabulary flashcards remain learning material and can reveal translations.
The first saved attempt is retained as `firstAttempt`; old activity IDs and
account-scoped draft storage remain unchanged.

Removed public teacher files:
- downloads/teacher.pdf
- downloads/first-four-lessons-by-books.pdf
- downloads/first-four-lessons-by-books.md

The four old build-ege generators embedded complete keys. They are retired
and replaced with a fail-closed message. Do not regenerate public assets
from an old generator. Author public tasks without keys; submit private keys
and teacher documents directly to the protected backend. The public repo
must contain no generated private payload, credential or teacher-PDF copy.

This closes the current published paths. Previously downloaded copies,
Git history and already cached older responses cannot be recalled by these
changes. The historical Git repository was not rewritten. Exercise keys
are educational material, not credentials; this document does not claim
that historical copies have been erased from the internet.

The family SVG was corrected: Ian, Sandra and Daniel are John/Natasha's
children; Susan is Ian's wife. Student PDF and route PDF were retained:
they do not contain the exercise keys removed above.

Validation: legacy guest submissions/persistence, every activity renderer,
keyboard choices, audio controls, teacher-mode gating, sign-out, absence of
private fields in public JSON, and removed teacher download paths.
