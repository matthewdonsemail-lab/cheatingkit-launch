#!/usr/bin/env python3
"""Swaps the interviewer in each clip for the character photo, through Openjutsu's own job API (the app box_setup.sh
starts on :3000), with the app's own defaults: simple motion transfer, the H3 pruned int8 model with the DMAD 4-step speed
LoRA at 6 steps, the Qwen3-VL 32B int4 encoder, the 8B describer, seed 0, 6 s clips, motion reference 512.

  python3 swap.py intQ3         one clip (the smoke test)
  python3 swap.py               every clip, shortest first, skipping any already done
  RES=736p python3 swap.py int1 a re-render at another resolution (480p is the first pass)

Needs only the standard library. Reads clips/ and character.jpg next to it; writes out/<clip>.mp4 and out/manifest.json.
"""
import json, mimetypes, os, sys, time, uuid, urllib.request, urllib.error, subprocess

APP = os.environ.get('APP', 'http://127.0.0.1:3000')
HERE = os.path.dirname(os.path.abspath(__file__))
RES = os.environ.get('RES', '480p')
ORDER = ['intQ3', 'listen_loop', 'int1', 'intQ2', 'intQ1', 'intQ4', 'intQ5', 'intBye']   # shortest first
FIELDS = {
    'mode': 'simple', 'hat_fix': 'false', 'no_lip_sync': 'false', 'margin': 'normal', 'target': 'person', 'role': '',
    'resolution': RES, 'seed': '0', 'clip_seconds': '6', 'motion': '512', 'steps': '6',
    'model': 'minimax_h3_ref2va_pruned_int8_convrot.safetensors',
    'text_encoder': 'qwen3vl_32b_minimax_h3_int4_convrot.safetensors',
    'video_vae': 'minimax_h3_video_vae_int8_convrot.safetensors', 'audio_vae': 'minimax_h3_audio_vae_fp32.safetensors',
    'acceleration': 'none', 'describer': 'qwen3vl_8b_int8_convrot.safetensors',
    'lora': 'minimax_h3_DMAD_4step_full_lora_avg_rank_39_bf16.safetensors', 'lora_strength': '1', 'lora_speed': 'true',
}

def multipart(fields, files):
    b = uuid.uuid4().hex; out = []
    for k, v in fields.items(): out += [f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()]
    for k, p in files.items():
        ct = mimetypes.guess_type(p)[0] or 'application/octet-stream'
        out += [f'--{b}\r\nContent-Disposition: form-data; name="{k}"; filename="{os.path.basename(p)}"\r\nContent-Type: {ct}\r\n\r\n'.encode(), open(p, 'rb').read(), b'\r\n']
    out += [f'--{b}--\r\n'.encode()]
    return b''.join(out), f'multipart/form-data; boundary={b}'

def call(path, data=None, ctype=None):
    req = urllib.request.Request(APP + path, data=data, headers={'Content-Type': ctype} if ctype else {})
    try:
        with urllib.request.urlopen(req, timeout=600) as r: return json.loads(r.read() or b'{}')
    except urllib.error.HTTPError as e: return {'error': f'HTTP {e.code}: {e.read().decode(errors="replace")[:800]}'}

def probe(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height', '-of', 'json', p], capture_output=True, text=True)
    try:
        d = json.loads(r.stdout); v = next(s for s in d['streams'] if s['codec_type'] == 'video')
        return {'seconds': round(float(d['format']['duration']), 2), 'size': f"{v['width']}x{v['height']}", 'audio': any(s['codec_type'] == 'audio' for s in d['streams'])}
    except Exception: return {}

def swap(name, man):
    src, out = os.path.join(HERE, 'clips', name + '.mp4'), os.path.join(HERE, 'out', name + ('' if RES == '480p' else '_' + RES) + '.mp4')
    if os.path.exists(out): print(f'{name}: already done'); return True
    body, ct = multipart(FIELDS, {'video': src, 'picture': os.path.join(HERE, 'character.jpg')})
    t0 = time.time(); job = call('/api/jobs', body, ct)
    if job.get('error') or not job.get('id'): man['failed'][name] = job.get('error', job); print(f'{name}: FAILED to submit: {job.get("error")}'); return False
    print(f'{name}: job {job["id"]}', flush=True); last = ''
    while True:
        time.sleep(10); j = call(f'/api/jobs/{job["id"]}')
        if j.get('error'): man['failed'][name] = j['error']; print(f'{name}: FAILED: {j["error"]}'); return False
        st = f"{j.get('status')} {j.get('queuePosition') or ''}".strip()
        if st != last: print(f'  {name}: {st}  ({time.time() - t0:.0f} s)', flush=True); last = st
        if j.get('video'):
            os.makedirs(os.path.dirname(out), exist_ok=True)
            urllib.request.urlretrieve(APP + j['video']['url'], out)
            man['clips'][name + ('' if RES == '480p' else '_' + RES)] = {'source': probe(src), 'output': probe(out), 'wall_seconds': round(time.time() - t0), 'resolution': RES, 'job': job['id']}
            print(f'{name}: done in {time.time() - t0:.0f} s -> {out}  {man["clips"][name + ("" if RES == "480p" else "_" + RES)]["output"]}'); return True
        if j.get('status') in ('failed', 'cancelled', 'error'): man['failed'][name] = j; print(f'{name}: FAILED: {j}'); return False

if __name__ == '__main__':
    mp = os.path.join(HERE, 'out', 'manifest.json'); os.makedirs(os.path.dirname(mp), exist_ok=True)
    man = json.load(open(mp)) if os.path.exists(mp) else {'settings': {k: v for k, v in FIELDS.items()}, 'clips': {}, 'failed': {}}
    man['settings']['resolution'] = RES
    names = sys.argv[1:] or ORDER
    for n in names:
        ok = swap(n, man); json.dump(man, open(mp, 'w'), indent=1)
        if not ok and n == names[0] and len(names) > 1: print('first clip failed: stopping so the hour is not burnt'); break
    print('\nmanifest:', mp)
