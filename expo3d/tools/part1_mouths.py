# Tracks Matt's mouth through every curse (MediaPipe Face Landmarker on the original takes, every frame), for the slabs.
# Writes src/part1/mouths.json: { "<line>|<word start>": [[t, x, y, w], ...] } with t in seconds from the start of the
# line's sound file, x/y the centre of the mouth and w its width, in take pixels.
# Run with a Python that has mediapipe + opencv:  python tools/part1_mouths.py <face_landmarker.task>
import json, sys, os, subprocess
import numpy as np
import mediapipe as mp

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
MODEL = sys.argv[1]
# [line, take, where the line's sound file starts in the take, [[word from, word to], ...]] (from src/part1/slabs.js)
CURSES = [
  ['mRing', 'footage/rec/matt/WIN_20261218_14_52_35_Pro.mp4', 24.13, [[2.96, 3.08], [3.484, 3.678]]],
  ['ft2', 'footage/rec/matt/WIN_20261218_14_23_08_Pro.mp4', 127.13, [[0.42, 0.94], [1.255, 1.67], [2.36, 2.638]]],
  ['ft3', 'footage/rec/matt/WIN_20261218_14_23_08_Pro.mp4', 135.73, [[4.579, 5.546]]],
  ['mA4', 'footage/rec/matt/WIN_20261218_14_35_06_Pro.mp4', 106.36, [[3.206, 3.73]]],
  ['mFuck', 'footage/rec/matt/WIN_20261218_14_46_00_Pro.mp4', 92.28, [[0.53, 0.737], [1.35, 1.478], [2.24, 2.628]]],
]
opts = mp.tasks.vision.FaceLandmarkerOptions(base_options=mp.tasks.BaseOptions(model_asset_path=MODEL), running_mode=mp.tasks.vision.RunningMode.IMAGE, num_faces=1)
out = {}
with mp.tasks.vision.FaceLandmarker.create_from_options(opts) as fl:
  for line, take, start, words in CURSES:
    # the player shows the proxies (half size), whose timing differs a little from the originals (these webcam files run at a
    # variable frame rate): track on the proxy, the frames that are actually on screen, and scale back to take pixels
    take = take.replace('footage/rec/matt/', 'footage/proxies/').replace('.mp4', '_proxy.mp4'); W, H, UP = 640, 360, 2
    for w0, w1 in words:
      # frames decoded by ffmpeg at their container times (as the browser shows them; OpenCV's timing differs on these files)
      a0, end = w0 - 0.15, max(w1, w0 + 0.32) + 0.3
      raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{start + a0:.3f}', '-i', os.path.join(ROOT, take), '-t', f'{end - a0:.3f}', '-vf', 'fps=30', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
      n = len(raw) // (W * H * 3); track = []
      for i in range(n):
        t = a0 + i / 30; img = np.frombuffer(raw[i * W * H * 3:(i + 1) * W * H * 3], dtype=np.uint8).reshape(H, W, 3)
        r = fl.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(img)))
        if r.face_landmarks:
          L = r.face_landmarks[0]; P = lambda i: (L[i].x * W * UP, L[i].y * H * UP)
          (ux, uy), (lx, ly), (ax, ay), (bx, by) = P(13), P(14), P(61), P(291)   # inner lips top/bottom, mouth corners
          track.append([round(t, 3), round((ux + lx + ax + bx) / 4, 1), round((uy + ly + ay + by) / 4, 1), round(((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5, 1)])
      out[f'{line}|{w0}'] = track; print(line, w0, len(track), 'frames', track[len(track) // 2] if track else 'NO FACE')
json.dump(out, open(os.path.join(ROOT, 'expo3d/src/part1/mouths.json'), 'w'), indent=0)
