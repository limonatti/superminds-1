# Local pronunciation hints

The worker loads after a learner requests a check. It receives a decoded 16 kHz mono take and the expected text from this page. Only static resources are requested. No microphone data, reference text, or assessment is sent to a speech service or stored with homework by this module. The legacy speech recognition option in the sounds tab is separate.

- [ONNX Runtime Web 1.22.0](https://www.npmjs.com/package/onnxruntime-web/v/1.22.0) runs on one WebAssembly thread. The three ort files are from its dist directory. See [MIT license](ort-license).
- [CMU Pronouncing Dictionary](https://github.com/cmusphinx/cmudict) provides US pronunciation variants and stress markers. See [license](cmudict-license).
- The [HuBERT phoneme recognizer](https://huggingface.co/ron-jo/hubert-base-phoneme-en-onnx) is fetched at a pinned revision, checked against SHA-256 and cached when storage permits. The weights are not bundled. See the upstream model card for the Apache 2.0 license and the [token labels](https://huggingface.co/Peacockery/hubert-base-phoneme-en/blob/main/vocab.json).

The CTC output is a phoneme hypothesis. It has no stress marks. Alignment can miss errors or confuse accents. The UI suppresses short or low-confidence mismatches. The syllable hint compares local energy near vowel predictions to dictionary stress. The final pitch hint describes the measured contour and one possible way to practise. These are practice prompts and are not used as grades or progress measurements.

Run `node tests/shadowing.cjs` from the site root to check alignment, variant pronunciations, confidence gates and video metadata.

## Spoken tutor feedback

Only a submitted local check can show the tutor. The listener chooses to play the comments. The browser fetches a single static MP3 for that language on demand and selects intervals locally from review.js. The recordings, entered words and feedback categories never form part of a fetch. Stop, new take, original playback, language change and page visibility cancel the spoken review.

The two packs contain synthesized readings of original teaching tips. Russian uses the F voice from [tiny-voca-ru](https://huggingface.co/egnch/tiny-voca-ru) (Apache 2.0). English uses [Cori, high quality](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_GB/cori/high) (Piper, public domain training data). The voices are for commentary only. The original source player plays every timed exercise.

word-times.js lists estimated internal word boundaries in milliseconds relative to the start of each caption. They come from word alignment of the existing local lessons and automatic VOA subtitles. Regenerate the affected rows when replacing a caption track or media. Unaligned streams use clearly marked time windows. User-supplied caption files use approximate word splits.
