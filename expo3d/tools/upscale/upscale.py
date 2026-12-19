#!/usr/bin/env python3
"""Upscales the camera footage the film shows (Matt's and Mandeep's webcam takes) to 1920x1080, the way
listeningkit-templates' upscale.py does it ("full" mode): Real-ESRGAN (realesrgan-ncnn-vulkan, model realesrgan-x4plus, Vulkan)
ALWAYS at 4x, then Lanczos down to the target; only the ranges the film uses (used_ranges.json, read from the built film) get
Real-ESRGAN, every other frame is Lanczos-scaled, so each output is frame-exact with its source and drops in for it.
Resumable: each range is its own part file, skipped when done.

  python3 tools/upscale/upscale.py                      every file in used_ranges.json
  python3 tools/upscale/upscale.py WIN_LISTEN_int       only files whose name contains this
  RE=/path/to/realesrgan-ncnn-vulkan python3 ...        the binary (default: tools/upscale/bin/realesrgan-ncnn-vulkan)

Writes footage/upscaled/<name>.mp4 (1920x1080, 30 fps, x264 CRF 14, the source's audio). The film plays them with
part1.html?upscaled=1 (render: tools/render.mjs --url 'http://127.0.0.1:5190/part1.html?export=1&upscaled=1').
Needs ffmpeg, ffprobe and Vulkan (vulkaninfo --summary should list the GPU). Run from the repo root.
"""
import json, os, shutil, subprocess, sys, glob, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
RE = os.environ.get('RE', os.path.join(HERE, 'bin', 'realesrgan-ncnn-vulkan'))
MODEL = os.environ.get('MODEL', 'realesrgan-x4plus')
W, H, FPS, PAD = 1920, 1080, 30, 0.5          # target size, frame rate, seconds of margin round each used range
WORK = os.path.join(ROOT, 'footage', 'upscale_work')
OUT = os.path.join(ROOT, 'footage', 'upscaled')


def run(*a, **k):
    r = subprocess.run(a, capture_output=True, text=True, **k)
    if r.returncode:
        raise SystemExit(f'failed: {" ".join(map(str, a))[:300]}\n{r.stderr[-1500:]}')
    return r.stdout


def duration(p):
    return float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p).strip())


def scale_to_fill():
    # fill 1920x1080 keeping the shape (the sources are 16:9), Lanczos
    return f'scale={W}:{H}:flags=lanczos:force_original_aspect_ratio=increase,crop={W}:{H},setsar=1'


def upscale_range(src, a, b, tag):
    """Real-ESRGAN 4x on the frames from a to b, then Lanczos to the target; returns the part's path."""
    part = os.path.join(WORK, f'{tag}_{a:09.3f}.mp4')
    if os.path.exists(part):
        return part
    fr_in, fr_out = os.path.join(WORK, tag + '_in'), os.path.join(WORK, tag + '_out')
    for d in (fr_in, fr_out):
        shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    run('ffmpeg', '-v', 'error', '-ss', f'{a:.3f}', '-i', src, '-t', f'{b - a:.3f}', '-vf', f'fps={FPS}', '-start_number', '0', os.path.join(fr_in, '%06d.png'))
    n = len(glob.glob(os.path.join(fr_in, '*.png'))); t0 = time.time()
    run(RE, '-i', fr_in, '-o', fr_out, '-n', MODEL, '-s', '4', '-f', 'png')
    print(f'    {n} frames upscaled in {time.time() - t0:.0f} s', flush=True)
    run('ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', os.path.join(fr_out, '%06d.png'), '-vf', scale_to_fill(),
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', str(FPS), part)
    shutil.rmtree(fr_in); shutil.rmtree(fr_out)
    return part


def do_file(rel, ranges):
    src = os.path.join(ROOT, rel); name = os.path.splitext(os.path.basename(rel))[0]; out = os.path.join(OUT, name + '.mp4')
    if os.path.exists(out):
        print(f'{name}: done already'); return
    dur = duration(src); rs = []
    for a, b in ranges:                                       # the used ranges, with margin, merged
        a, b = max(0.0, a - PAD), min(dur, b + PAD)
        if rs and a <= rs[-1][1]: rs[-1][1] = max(rs[-1][1], b)
        else: rs.append([a, b])
    print(f'{name}: {dur:.1f} s, Real-ESRGAN on {sum(b - a for a, b in rs):.1f} s in {len(rs)} range(s)', flush=True)
    base = os.path.join(WORK, name + '_base.mp4')             # the whole take, Lanczos, frame-exact
    if not os.path.exists(base):
        run('ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', f'fps={FPS},' + scale_to_fill(), '-c:v', 'libx264', '-preset', 'fast',
            '-crf', '16', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', base)
    parts = [(a, b, upscale_range(src, a, b, name)) for a, b in rs]
    # lay each upscaled range over the base at its own time
    args, chain, last = ['ffmpeg', '-v', 'error', '-y', '-i', base], '', '0:v'
    for i, (a, b, p) in enumerate(parts, 1):
        args += ['-i', p]
        chain += f'[{i}:v]setpts=PTS-STARTPTS+{a:.6f}/TB[u{i}];[{last}][u{i}]overlay=eof_action=pass:enable=\'between(t,{a:.6f},{b - 1 / FPS:.6f})\'[v{i}];'
        last = f'v{i}'
    args += ['-filter_complex', chain.rstrip(';'), '-map', f'[{last}]', '-map', '0:a?', '-c:v', 'libx264', '-preset', 'medium', '-crf', '14',
             '-pix_fmt', 'yuv420p', '-r', str(FPS), '-c:a', 'copy', out]
    run(*args)
    print(f'{name}: -> {out}', flush=True)


if __name__ == '__main__':
    if not os.path.exists(RE):
        raise SystemExit(f'no Real-ESRGAN binary at {RE} (bash tools/upscale/get_realesrgan.sh)')
    os.makedirs(WORK, exist_ok=True); os.makedirs(OUT, exist_ok=True)
    todo = json.load(open(os.path.join(HERE, 'used_ranges.json')))
    # the trimmed copies (footage/trim, tools/trim_footage.py) hold only what the film uses: upscale each whole, and the
    # film's ?upscaled=1 maps into them the same way it maps into the trimmed proxies
    trimmed = {}
    for rel in todo:
        t = 'footage/trim/' + os.path.basename(rel)[:-4] + '_trim.mp4'
        if os.path.exists(os.path.join(ROOT, t)): trimmed[t] = [[0, duration(os.path.join(ROOT, t))]]
        else: trimmed[rel] = todo[rel]
    todo = trimmed
    want = sys.argv[1:]
    for rel, ranges in sorted(todo.items(), key=lambda kv: sum(b - a for a, b in kv[1])):   # shortest first
        if want and not any(w in rel for w in want):
            continue
        do_file(rel, ranges)
