"""Cuts vs the speaker, checked with a second speech-to-text (faster-whisper medium, Urdu, word timestamps; Scribe made
the timeline). The track has a constant bed under the voice (5th-percentile level -27 dBFS), so plain energy onsets
cannot separate speech. Prints, for every cut in src/config/iman.json, the gap to the nearest whisper word start.
python scripts/check_sync.py   (caches the words in audio/ref/whisper_words.json)"""
import json, pathlib
import numpy as np
R = pathlib.Path(__file__).resolve().parents[1]
cache = R / 'audio/ref/whisper_words.json'
if not cache.exists():
    from faster_whisper import WhisperModel
    m = WhisperModel('medium', device='cpu', compute_type='int8')
    import wave
    from scipy.signal import resample_poly
    with wave.open(str(R / 'audio/ref/ref.wav')) as w:   # PyAV here is too new for faster-whisper's decoder: pass samples
        sr, ch = w.getframerate(), w.getnchannels()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32).reshape(-1, ch).mean(1) / 32768
    x = resample_poly(x, 160, sr // 100).astype(np.float32)
    seg, _ = m.transcribe(x, language='ur', word_timestamps=True, vad_filter=False, beam_size=5)
    cache.write_text(json.dumps([{'w': w.word, 't0': w.start, 't1': w.end} for s in seg for w in s.words], ensure_ascii=False), encoding='utf-8')
W = json.loads(cache.read_text(encoding='utf-8'))
st = np.array([w['t0'] for w in W])
D = json.loads((R / 'src/config/iman.json').read_text(encoding='utf-8'))
cuts = [(s['start'], s['id']) for s in D['shots'][1:]] + [(D['punch'], 'punch')]
gaps = []
for c, name in cuts:
    k = np.abs(st - c).argmin(); gaps.append(st[k] - c)
    print(f'cut {c:6.2f} {name:13s} whisper word "{W[k]["w"].strip()}" at {st[k]:6.2f}  word - cut {1000 * (st[k] - c):+5.0f} ms')
g = np.abs(np.array(gaps))
print(f'{len(W)} whisper words; {len(cuts)} cuts; median |gap| {1000 * np.median(g):.0f} ms, max {1000 * g.max():.0f} ms, within 150 ms: {(g <= 0.15).sum()}/{len(cuts)}')
