#!/usr/bin/env python3
"""The interviewer's swapped clips (Google Flow, on a chroma-key green backdrop) put in front of a backdrop photo, and
conformed to their source clip: same length, 30 fps, 1280x720, so each drops into the film frame for frame in place of the
source range it was cut from (footage/swap/interviewer/manifest.json).

  python3 expo3d/tools/swap_composite.py [name ...]      (from the repo root; every swapped clip by default)

In:  footage/swap/interviewer/swapped/<name>.mp4   (Flow's 720p download)
     assets/backdrops/golden_gate_battery_east.jpg   (or BACKDROP=...)
Out: footage/swap/interviewer/final/<name>.mp4
The green is keyed out (a green-dominance matte, with the spill pulled down), the photo is softly blurred as a webcam's background would be, the clip is
retimed to the source's exact frame count, and the source clip's sound is kept.
"""
import json, os, subprocess, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
D = os.path.join(ROOT, 'footage', 'swap', 'interviewer')
BACK = os.environ.get('BACKDROP', os.path.join(ROOT, 'assets', 'backdrops', 'golden_gate_battery_east.jpg'))


def probe(p, what):
    return subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', what, '-of', 'csv=p=0', p], capture_output=True, text=True).stdout.strip()


def comp(name):
    swapped, src, out = os.path.join(D, 'swapped', name + '.mp4'), os.path.join(D, name + '.mp4'), os.path.join(D, 'final', name + '.mp4')
    if not os.path.exists(swapped):
        print(f'{name}: no swapped clip yet'); return
    os.makedirs(os.path.dirname(out), exist_ok=True)
    frames = int(float(probe(src, 'format=duration') or subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout) * 30 + 0.5)
    sdur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', swapped], capture_output=True, text=True).stdout)
    target = frames / 30
    # the swapped clip stretched (or squeezed) to the source's exact length, then to 30 fps
    speed = target / sdur
    # the matte: how much greener than its red and blue a pixel is (a chroma key in YUV took his black shirt with it, an RGB
    # colour key his skin and glasses); green spill pulled down to the larger of red and blue
    matte = "format=rgba,geq=r='r(X,Y)':g='min(g(X,Y),max(r(X,Y),b(X,Y))+4)':b='b(X,Y)':a='255-clip((g(X,Y)-max(r(X,Y),b(X,Y))-8)*14,0,255)'"
    fg = f"[1:v]setpts={speed:.6f}*PTS,fps=30,scale=1280:720,{matte}[fg]"
    bg = "[0:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,gblur=sigma=4,eq=brightness=-0.03:saturation=0.9,fps=30[bg]"
    cmd = ['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-framerate', '30', '-i', BACK, '-i', swapped, '-i', src,
           '-filter_complex', f'{bg};{fg};[bg][fg]overlay=0:0:shortest=0,trim=end_frame={frames},setpts=PTS-STARTPTS[v]',
           '-map', '[v]', '-map', '2:a?', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '30',
           '-frames:v', str(frames), '-c:a', 'aac', '-b:a', '192k', '-shortest', out]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: print(f'{name}: FAILED\n{r.stderr[-800:]}'); return
    print(f'{name}: {sdur:.2f} s -> {target:.3f} s ({frames} frames) -> {out}')


if __name__ == '__main__':
    names = sys.argv[1:] or [c['key'] if c['key'] != 'listen' else 'listen_loop' for c in json.load(open(os.path.join(D, 'manifest.json')))['clips']]
    for n in names: comp(n)
