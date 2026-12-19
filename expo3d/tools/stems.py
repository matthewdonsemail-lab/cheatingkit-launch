"""
The raw voice of each speaker as its own track, the full length of the film, every line at the exact time it plays.
No sound effects, no music, no bleeps: only each person's line recordings (expo3d/public/part1/lines), with the same
in and out points and the short edge fades the player uses so nothing clicks.

  node expo3d/tools/stems_list.mjs        (dev server on 5190: writes out/stems/sounds.json from the player)
  python3 expo3d/tools/stems.py           (from the repo root: writes out/stems/<speaker>.wav)
"""
import array, json, os, subprocess, wave

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'out', 'stems')
PUB = os.path.join(ROOT, 'expo3d', 'public')
NAMES = {'Matt': 'matthew', 'Mandeep': 'mandeep', 'Interviewer': 'interviewer'}

d = json.load(open(os.path.join(OUT, 'sounds.json'), encoding='utf-8'))
DUR = d['duration']
SR = 48000
N = int(round(DUR * SR))


def seg(s, d):
    """one line's piece as 16-bit mono samples: trimmed, edge-faded, at its gain"""
    off = s['from'] - s['at']; start = s['src0'] + off * s['rate']; dur = s['to'] - s['from']
    fi = d['fadeIn'] if off < d['fadeIn'] else 0
    end = s['end'] if s['end'] is not None else s['to']
    fo = 0.004 if s['to'] < end - 1e-3 else (s.get('fadeOut') or d['fadeOut'])
    f = f"atrim=start={start:.4f}:duration={dur:.4f},asetpts=PTS-STARTPTS"
    if fi: f += f",afade=t=in:st=0:d={fi - off:.4f}"
    f += f",afade=t=out:st={max(0, dur - fo):.4f}:d={fo:.4f},volume={s['gain']}"
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(PUB, s['url'].lstrip('/')), '-af', f, '-ar', str(SR), '-ac', '1', '-f', 's16le', '-'], capture_output=True, check=True).stdout
    a = array.array('h'); a.frombytes(raw); return a


for who, name in NAMES.items():
    segs = [s for s in d['sounds'] if not s['sfx'] and s['who'] == who and s['to'] - s['from'] > 0.02]
    buf = array.array('i', bytes(4 * N))
    for s in segs:
        a, at = seg(s, d), int(round(s['from'] * SR))
        for j in range(min(len(a), N - at)): buf[at + j] += a[j]
    out = os.path.join(OUT, name + '.wav')
    with wave.open(out, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(array.array('h', (max(-32768, min(32767, v)) for v in buf)).tobytes())
    print(name, f'{len(segs)} lines ->', out)
