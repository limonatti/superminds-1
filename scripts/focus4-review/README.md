# The Learning Edit · Focus 4 Second Edition 1.1–1.4

Original owner-authorised review magazine: 14 activities, 12 learner pages, eight teacher pages, two synthetic audio recordings, one 90-second animated visual lesson and a companion page.

The explicit request for newly generated audio overrides the older human-recording preference for this release. No paid generation services are used. Never play media audibly during QA.

- `content.json`: exact original scripts and video scene timings.
- `coverage.md`: source pages and item-level topic coverage.
- `build_pdf.py`: ReportLab authoring; macOS Arial/Georgia fonts.
- `build_media.py`: local macOS `say`, Pillow drawing/animation and ffmpeg. Requires the system voice service; must output to files, never speakers. Valid audio files can be reused when only visuals change.
- `build_page.py`: companion page and three owner-supplied course resource cards; preserves existing course exercises and materials.

Build from repository root using Python with ReportLab/Pillow:

```
python3 scripts/focus4-review/build_pdf.py
python3 scripts/focus4-review/build_media.py
python3 scripts/focus4-review/build_page.py
python3 focus-4-active-teach/stamp.py
python3 check.py
```

Publish only `focus-4-active-teach/resources/review-1-1-1-4/`, these source scripts, the course resource metadata/cache stamps, and the release audit. The temporary rendering/ASR files under `tmp/` and duplicate PDFs under `output/` are local work products.

Final verification includes all 20 rendered PDF pages, QR decoding, silent browser playback/seek/restart, mobile layout, ffmpeg decoding, local speech recognition against scripts, and the existing Focus 4 regression suite. The companion exposes transcripts on request; the teacher catalogue is role-filtered but static direct URLs are public, as for existing course PDFs.
