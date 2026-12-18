# Builds the Part 2 storyboard from the rendered shots: the script's beats in order (text from the storyboard Google Doc,
# Part 2), each with its shots under it as three stills and the playable render, plus one stitched video in script order.
#   py -I scripts/storyboard_part2.py      (after node expo3d/capture.mjs has written footage/expo3d/<id>.mp4)
# Writes storyboard_part2/index.html, storyboard_part2/stills/*.jpg and footage/expo3d/part2_storyboard.mp4.
import html, json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FOOT, OUT = os.path.join(ROOT, 'footage', 'expo3d'), os.path.join(ROOT, 'storyboard_part2')
STILLS = os.path.join(OUT, 'stills')

NAMES = {'intro': 'Talking heads intro: reveal, lower thirds, profilers, wipe to Mandeep', '09': 'The lesson (lock)', '07': 'Report',
  '11': 'Rectangles: the weak cell lights green', '10s': 'Scan', '12': 'Orbit diagram', '01': 'The session forgets', '01b': 'Refused, then context',
  '02': 'Capture', '03': 'Context restored', '06': 'With context it answers', '04': 'The gate', '05': 'Local models', '17': 'SECRETS shapes',
  '10': 'Findings: fund logos, 238 secrets', '13': 'Records', '14': 'Rings', '15': 'Platforms', '08': 'The team', '18': 'Act 1: the ctOS intro',
  '16': 'News montage', '10c': 'ctOS first version (spare)'}

# the beats, in order: title, the script's words (from the doc), the shots under it
BEATS = [
  ('Intro', 'Matt and Mandeep on camera: the reveal into Matt, his lower third and profiler, the wipe to Mandeep, his.', ['intro']),
  ('1. Who we are', 'V.O.: We find the issues. You fix them first. We’re an open-source cybersecurity team. We look for security problems in software people use, tell the company privately, and help them fix it.', ['09']),
  ('2. Did we contact you?', 'V.O.: If you got a message from us, we think we found a security problem in your software. This isn’t an attack. We’re telling you so it can be fixed — and we can help you fix it.', ['07']),
  ('3a. Red team & pentest', 'Find the weak spot first. Every block is a part of a product: sign-in, payments, files. We find the one that’s weak, your team fixes it, we test again.', ['11']),
  ('3b. Decompile', 'See what you really shipped. We take the finished app apart, read each piece, and find the piece that shouldn’t be there.', ['10s', '12']),
  ('3c. Frontier models', 'Learn why AI says no. We ask an ordinary security question. The model refuses. We add what was missing — who’s asking, what the work is for, who it protects — and the model can help.', ['01', '01b', '02', '03', '06', '04']),
  ('4. The proof', 'Across the software we reviewed, we found credentials left exposed in what companies shipped. We show that we found them. We don’t show how, and we don’t name the companies.', ['17', '10', '13', '14', '15']),
  ('5. Why we work in the open', 'V.O.: You’re trusting us with your product, so you should see how we work. CheatingKit’s code is public for anyone to read.', ['05']),
  ('6. A report your team can use', 'Confirmed on your own product, most serious first, with steps to fix each one — and we re-test afterwards. (Shot 07, if not used in beat 2.)', []),
  ('7. Who we work with', 'Mostly venture-backed companies. You work with the two of us directly, not a sales team.', ['08']),
  ('8. The stakes', 'Attacks are getting easier and more common. Mandeep sees it on the front line. Good defence needs good offence.', ['18', '16']),
  ('9. The name, and the close', 'It’s cheating: the same cheats used against you, turned to defence. That’s CheatingKit. (Spare shot below.)', ['10c']),
]

def dur(p):
  r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True)
  return float(r.stdout.strip() or 0)

def main():
  os.makedirs(STILLS, exist_ok=True); missing, order = [], []
  for _, _, shots in BEATS:
    for sid in shots:
      mp4 = os.path.join(FOOT, sid + '.mp4')
      if not os.path.exists(mp4): missing.append(sid); continue
      d = dur(mp4); order.append(sid)
      for k, f in enumerate((0.2, 0.5, 0.8)):
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{d * f:.2f}', '-i', mp4, '-frames:v', '1', '-vf', 'scale=640:-1', '-q:v', '3', os.path.join(STILLS, f'{sid}_{k}.jpg')], check=True)
  # the page
  css = ('body{margin:0;background:#0c0c0c;color:#fafafa;font:16px/1.5 "Helvetica Neue",Helvetica,Arial,sans-serif}main{max-width:1400px;margin:0 auto;padding:48px 32px}'
         'h1{font-size:34px;margin:0 0 6px}p.sub{color:#8c8c8c;margin:0 0 40px}section{border-top:1px solid #303030;padding:28px 0}h2{font-size:22px;margin:0 0 8px}'
         'p.vo{color:#cfcfcf;max-width:900px;margin:0 0 18px}.shot{margin:0 0 22px}.shot h3{font-size:15px;margin:0 0 8px;color:#54d483;font-weight:700}'
         '.row{display:grid;grid-template-columns:repeat(3,1fr) 1.4fr;gap:8px;align-items:start}.row img,.row video{width:100%;display:block;background:#000}.none{color:#8c8c8c;font-style:italic}')
  out = [f'<!doctype html><html><head><meta charset="utf-8"><title>CheatingKit Part 2: storyboard from the shots</title><style>{css}</style></head><body><main>',
         '<h1>CheatingKit Part 2: storyboard from the shots</h1><p class="sub">The script’s beats in order (storyboard doc, Part 2), each with the rendered 3D shots under it: three stills and the playable render. The stitched run is footage/expo3d/part2_storyboard.mp4.</p>']
  for title, vo, shots in BEATS:
    out.append(f'<section><h2>{html.escape(title)}</h2><p class="vo">{html.escape(vo)}</p>')
    if not shots: out.append('<p class="none">No shot of its own.</p>')
    for sid in shots:
      out.append(f'<div class="shot"><h3>{html.escape(sid)} · {html.escape(NAMES.get(sid, ""))}</h3>')
      if sid in missing: out.append('<p class="none">Not rendered yet.</p></div>'); continue
      imgs = ''.join(f'<img src="stills/{sid}_{k}.jpg" loading="lazy">' for k in range(3))
      out.append(f'<div class="row">{imgs}<video src="../footage/expo3d/{sid}.mp4" controls preload="metadata" muted></video></div></div>')
    out.append('</section>')
  out.append('</main></body></html>')
  open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write('\n'.join(out))
  # one stitched video in script order
  lst = os.path.join(OUT, 'concat.txt'); open(lst, 'w', encoding='utf-8').write(''.join(f"file '{os.path.join(FOOT, s + '.mp4').replace(chr(92), '/')}'\n" for s in order))
  subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-an', os.path.join(FOOT, 'part2_storyboard.mp4')], check=True)
  print(json.dumps({'shots': len(order), 'missing': missing, 'page': os.path.join(OUT, 'index.html')}))

if __name__ == '__main__': main()
