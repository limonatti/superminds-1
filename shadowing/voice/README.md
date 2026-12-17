# Pronunciation hints

By default, the recording stays on the device. A separate optional SpeechSuper check requires an eligible session and the learner's explicit consent for each take. A status request contains no recording or text. One assessment sends 16 kHz mono PCM and the English reference text to the platform for the selected UK or US evaluation. Supported takes contain 2–36 words, up to 180 characters and 12 seconds. The choice of dialect affects scoring, not the tutor's own voice.

Replaying feedback and changing the display language reuse the same result. If an external assessment fails, the page identifies the local fallback. The server counts a request before contacting the provider. A failed request can use a slot. It keeps aggregate counts, a teacher account binding, and a short in-memory duplicate check. The service has no access to the voice model. Run `node tests/shadowing-speechsuper.cjs` and `node tests/shadowing-speechsuper-browser.cjs` to check consent and sample feedback offline.

## On-device checks

The worker loads after a learner requests a check. It receives a decoded 16 kHz mono take and the expected text from this page. Recognition uses static resources. The platform plays a prepared coaching tip after recognition and can follow it with a newly generated English example. The loopback preview also supports local synthesis. The legacy speech recognition option in the sounds tab is separate.

- [ONNX Runtime Web 1.22.0](https://www.npmjs.com/package/onnxruntime-web/v/1.22.0) runs on one WebAssembly thread. The three ort files are from its dist directory. See [MIT license](ort-license).
- [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict) provides US pronunciation variants and stress markers. See [license](cmudict-license).
- The [HuBERT phoneme recognizer](https://huggingface.co/ron-jo/hubert-base-phoneme-en-onnx) is fetched at a pinned revision, checked against SHA-256 and cached when storage permits. The weights are not bundled. See the upstream model card for the Apache 2.0 license and the [token labels](https://huggingface.co/Peacockery/hubert-base-phoneme-en/blob/main/vocab.json).

The CTC output is a phoneme hypothesis. It has no stress marks. Alignment can miss errors or confuse accents. The UI suppresses short or low-confidence mismatches. The syllable hint compares local energy near vowel predictions to dictionary stress. The final pitch hint describes the measured contour and one possible way to practise. These are practice prompts and are not used as grades or progress measurements.

Run `node tests/shadowing.cjs` from the site root to check alignment, variant pronunciations, confidence gates and video metadata.

## Loading and word evidence

A check first reports trimmed duration and, for a sufficiently voiced ending, pitch direction. A duration difference alone cannot establish which words were spoken. Phoneme hints appear only after the recognizer returns. The dictionary, WASM and pinned weights are cached locally after digest verification. Multiple attempts share the download and run inference in order. Responses have attempt IDs. Progress resets the 180-second stall timer. An idle recognizer releases its memory after five minutes.

For a proposed substitution, the aligned word must have contiguous evidence and a sustained, confident candidate. When the licensed original is available, the same recognizer must also find the target sound in the source word. No audio is extracted from embedded players. The replay control plays an approximate interval in the student's own take. A local recognizer can miss real differences or mishear an accent. The confidence gates have regression tests, not a validated accuracy rate.

## Spoken tutor feedback

Each submitted take chooses one focus. Confident contrasts take priority. When the evidence is inconclusive, practice suggestions explicitly describe a sound, stress pattern, word ending or link in the text. They are not assessments of an unobserved mistake. The language switch and replay use the same analysis. New takes rotate suitable exercises.

On production the signed-in client requests a short English model from the platform using the target word, a group of up to five words and a focus code. The example route verifies the session and checks dictionary membership. It never requests the pupil's audio. The private renderer on the instructor’s VPS independently validates the request and returns a finished model only after checking the target phones. Custom text outside the lesson corpus uses at most a short pair or the target word. Unavailable or late results leave the local cue and text usable. Stop, a new take or leaving the page cancels follow-up playback.

English model examples use [Pocket TTS by Kyutai](https://huggingface.co/kyutai/pocket-tts) with the [ONNX conversion by lookbe](https://huggingface.co/lookbe/pocket-tts-onnx) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The weights are unchanged. Voice conditioning and video generation run privately with the instructor's permission.

The renderer uses nine takes from the same shoot. It fits opening, spread and jaw motion to the original performance and times the new speech against phoneme estimates. The mouth and chin update at 50 fps while the eyes keep the original 25 fps camera timing. The frontal view plays the MP4 directly. During a small turn, WebGL selects the surface for the current decoded video timestamp. Reduced motion uses the portrait. No Wav2Lip model or output is used by this catalog.

Entries with a cue identifier are served privately after session verification. Their titles and identifiers are the only catalog data in Git. The server issues temporary media links for these tips and the generated examples. The source footage, private video files, voice profile and synthesis tools stay outside the public site. Test with `node tests/shadowing.cjs`, `node tests/shadowing-example.cjs` and `node tests/shadowing-browser.cjs` against a local site.

word-times.js lists estimated internal word boundaries in milliseconds relative to the start of each caption. They come from word alignment of the existing local lessons and automatic VOA subtitles. Regenerate the affected rows when replacing a caption track or media. Unaligned streams use clearly marked time windows. User-supplied caption files use approximate word splits.
