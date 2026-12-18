# Tracks the face in each recording (footage/rec/matt/*.mp4, 30 fps) with OpenCV, 10 times a second, and writes
# footage/rec/<name>.faces.json: [t, cx, cy, size] in source pixels, gaps filled and smoothed, so a scene can keep the face
# where it wants it (the close-ups keep it on (960, 480)).
import glob, json, os, sys
import cv2, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REC = os.path.join(ROOT, 'footage', 'rec')
cas = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
for who in sys.argv[1:] or ['matt']:
    for f in sorted(glob.glob(os.path.join(REC, who, '*.mp4'))):
        out = os.path.join(REC, os.path.basename(f)[:-4] + '.faces.json')
        if os.path.exists(out): continue
        cap = cv2.VideoCapture(f); fps = cap.get(cv2.CAP_PROP_FPS) or 30; i = 0; pts = []
        while True:
            ok = cap.grab()
            if not ok: break
            if i % 3 == 0:
                _, im = cap.retrieve(); g = cv2.equalizeHist(cv2.cvtColor(cv2.resize(im, None, fx=0.5, fy=0.5), cv2.COLOR_BGR2GRAY))
                fs = cas.detectMultiScale(g, 1.1, 6, minSize=(50, 50))
                if len(fs): x, y, w, h = max(fs, key=lambda r: r[2] * r[3]); pts.append([i / fps, (x + w / 2) * 2, (y + h / 2) * 2, w * 2])
                else: pts.append([i / fps, None, None, None])
            i += 1
        t = np.array([p[0] for p in pts]); A = np.array([[np.nan if v is None else v for v in p[1:]] for p in pts], float)
        for k in range(3):   # fill gaps, then a 0.7 s moving median and mean
            ok = ~np.isnan(A[:, k]); A[:, k] = np.interp(t, t[ok], A[ok, k]) if ok.any() else 0
            m = np.array([np.median(A[max(0, j - 3):j + 4, k]) for j in range(len(A))]); A[:, k] = np.convolve(np.pad(m, 3, mode='edge'), np.ones(7) / 7, 'valid')
        json.dump({'fps': fps, 'found': float(np.mean([p[1] is not None for p in pts])), 'pts': [[round(a, 2)] + [round(float(v), 1) for v in b] for a, b in zip(t, A)]}, open(out, 'w'))
        print(os.path.basename(f), round(t[-1]), 's, face found', round(100 * np.mean([p[1] is not None for p in pts])), '%', flush=True)
