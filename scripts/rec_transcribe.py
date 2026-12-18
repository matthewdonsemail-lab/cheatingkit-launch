# Transcribes each recording (footage/rec/wav/*.wav) with word times, and finds the claps (sharp, short peaks) so the
# takes can be found by their slates ("Take 3, ...") and lined up. Writes footage/rec/<name>.json.
import glob, json, os, sys
import numpy as np, wave
from faster_whisper import WhisperModel
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REC = os.path.join(ROOT, 'footage', 'rec')
model = WhisperModel(os.environ.get('WM', 'small.en'), device='cuda', compute_type='float16')
def claps(path):
    w = wave.open(path); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    hop = sr // 100; n = len(x) // hop; e = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, 1))
    med = np.median(e) + 1e-4; out = []
    for i in range(5, n - 5):   # a clap: much louder than the 100 ms before it, and gone again within ~80 ms
        if e[i] > 0.12 and e[i] >= e[i - 1] and e[i] >= e[i + 1] and e[i] > 6 * e[i - 10:i - 2].mean() + 1e-3 and e[i + 8] < 0.35 * e[i]:
            if not out or i / 100 - out[-1][0] > 0.12: out.append((round(i / 100, 2), round(float(e[i]), 3)))
    return out
for wav in sorted(glob.glob(os.path.join(REC, 'wav', '*.wav'))):
    name = os.path.basename(wav)[:-4]; out = os.path.join(REC, name + '.json')
    if os.path.exists(out) and '--again' not in sys.argv: continue
    w0 = wave.open(wav); arr = np.frombuffer(w0.readframes(w0.getnframes()), np.int16).astype(np.float32) / 32768
    segs, info = model.transcribe(arr, language='en', word_timestamps=True, vad_filter=True, beam_size=1)
    S = [{'a': round(s.start, 2), 'b': round(s.end, 2), 't': s.text.strip(), 'w': [[round(w.start, 2), round(w.end, 2), w.word.strip()] for w in (s.words or [])]} for s in segs]
    json.dump({'name': name, 'dur': info.duration, 'claps': claps(wav), 'segs': S}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(name, round(info.duration), 's,', len(S), 'segments', flush=True)
