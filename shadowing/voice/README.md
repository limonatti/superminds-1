# Local pronunciation hints

The worker loads after a learner requests a check. It receives a decoded 16 kHz mono take and the expected text from this page. Recognition uses static resources. The platform loads one prepared clip after recognition. The loopback preview also supports local synthesis. The legacy speech recognition option in the sounds tab is separate.

- [ONNX Runtime Web 1.22.0](https://www.npmjs.com/package/onnxruntime-web/v/1.22.0) runs on one WebAssembly thread. The three ort files are from its dist directory. See [MIT license](ort-license).
- [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict) provides US pronunciation variants and stress markers. See [license](cmudict-license).
- The [HuBERT phoneme recognizer](https://huggingface.co/ron-jo/hubert-base-phoneme-en-onnx) is fetched at a pinned revision, checked against SHA-256 and cached when storage permits. The weights are not bundled. See the upstream model card for the Apache 2.0 license and the [token labels](https://huggingface.co/Peacockery/hubert-base-phoneme-en/blob/main/vocab.json).

The CTC output is a phoneme hypothesis. It has no stress marks. Alignment can miss errors or confuse accents. The UI suppresses short or low-confidence mismatches. The syllable hint compares local energy near vowel predictions to dictionary stress. The final pitch hint describes the measured contour and one possible way to practise. These are practice prompts and are not used as grades or progress measurements.

Run `node tests/shadowing.cjs` from the site root to check alignment, variant pronunciations, confidence gates and video metadata.

## Loading and word evidence

A check first reports trimmed duration and, for a sufficiently voiced ending, pitch direction. A duration difference alone cannot establish which words were spoken. Phoneme hints appear only after the recognizer returns. The dictionary, WASM and pinned weights are cached locally after digest verification. Multiple attempts share the download and run inference in order. Responses have attempt IDs. Progress resets the 180-second stall timer. An idle recognizer releases its memory after five minutes.

For a proposed substitution, the aligned word must have contiguous evidence and a sustained, confident candidate. When the licensed original is available, the same recognizer must also find the target sound in the source word. No audio is extracted from embedded players. The replay control plays an approximate interval in the student's own take. A local recognizer can miss real differences or mishear an accent. The confidence gates have regression tests, not a validated accuracy rate.

## Spoken tutor feedback

A completed, learner-initiated check automatically starts one video. Replays are manual. Changing language, starting another take, playing the original or hiding the page stops playback. The player selects a prepared word and contrast if available, then falls back to the target sound. Its static catalog covers 18 phonemes in both languages and separate stress, pacing, pitch, recording and retry prompts. The browser fetches only the matched clip and its depth map. If autoplay is blocked the learner can tap play. No speech synthesis endpoint is required for the static site.

The private loopback preview can prepare a second response containing an unfamiliar word in parallel. Only this preview sends the word, phoneme pair and language to the local endpoint. The recording and full sentence stay in the browser. A new take cancels the client request. An already running local render may finish and enter the private cache.

The renderer uses nine takes from the same shoot. It fits opening, spread and jaw motion to the original performance and times the new speech against phoneme estimates. The mouth and chin update at 50 fps while the eyes keep the original 25 fps camera timing. The frontal view plays the MP4 directly. During a small turn, WebGL selects the surface for the current decoded video timestamp. Reduced motion uses the portrait. No Wav2Lip model or output is used by this catalog.

The static site needs only the finished media and catalog. The source footage and synthesis tools stay private. Test with `node tests/shadowing.cjs` and `node tests/shadowing-browser.cjs` against a local site.

word-times.js lists estimated internal word boundaries in milliseconds relative to the start of each caption. They come from word alignment of the existing local lessons and automatic VOA subtitles. Regenerate the affected rows when replacing a caption track or media. Unaligned streams use clearly marked time windows. User-supplied caption files use approximate word splits.
