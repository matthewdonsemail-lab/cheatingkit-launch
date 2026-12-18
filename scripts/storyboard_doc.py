# Builds the Part 2 storyboard for the Google Doc from the reel itself: the script (expo3d/public/storyboard.json, from
# docs/part2-script.md) grouped into the reel's steps exactly as main.js does (consecutive lines over the same shot in the
# same section are one step; Matt's fund line plays over shot 10's funds scene), each line with its SHOT number, speaker
# and a still of what plays under it (storyboard_part2/reel, rendered with expo3d/stills.mjs; talking heads use the
# preview frames). Writes storyboard_part2/part2_doc.html with the stills inlined as small JPEGs.
import base64, io, json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EX = os.path.join(ROOT, 'expo3d')
lines = json.load(open(os.path.join(EX, 'public', 'storyboard.json'), encoding='utf-8'))
steps = []
for l in lines:
    key = (('shot:' + l['shot']) if l['shot'] and l['shot'] != 'title' else ('title' if l['who'] == 'Title' else 'cam:' + l['who'])) + '|' + l['sec']
    if steps and steps[-1]['key'] == key: steps[-1]['lines'].append(l)
    else: steps.append({'key': key, 'shot': l['shot'] if key.startswith('shot:') else None, 'kind': key.split('|')[0], 'lines': [l]})
for s in steps:   # the fund that rejected us: over the funds scene
    if s['kind'] == 'cam:Matt' and s['lines'][0]['sec'].startswith('4.'): s['shot'] = '10'; s['kind'] = 'shot:10'; s['part'] = 'funds'
R = os.path.join(ROOT, 'storyboard_part2', 'reel', 'st_')
STILL = {'01': ['01_6.6'], '02': ['02_7.6'], '03': ['03_11.6', '03_24.6'], '06': ['06_10.8'], '04': ['04_3.9'], '05': ['05_3.0'],
         'pap': ['pap_5.2', 'pap_12.0', 'pap_18.4', 'pap_25.6'], '08': ['08_3.0'], '15': ['15_6.9'], '14': ['14_6.2'], '11': ['11_5.0'],
         '16': ['16_10.6'], '07': ['07_4.0'], 'title': ['title_3.6']}
def still_for(s):
    if s['kind'] == 'title': return ['title_3.6']
    if s['kind'].startswith('cam:'): return ['@' + ('matt' if s['lines'][0]['who'] == 'Matt' else 'mandeep')]
    sid, sec = s['shot'], s['lines'][0]['sec'][:2]
    if sid == '10': return ['10_15.6'] if s.get('part') == 'funds' else ['10_12.4']
    if sid == '18': return ['18_26.6'] if sec == '4.' else ['18_9.6']
    return STILL[sid]
def jpg(name):   # a small JPEG, as a data URL (ffmpeg scales and encodes)
    src = os.path.join(EX, 'public', 'preview', name[1:] + '.jpg') if name.startswith('@') else R + name + '.png'
    out = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-vf', 'scale=768:-2', '-q:v', '5', '-f', 'mjpeg', '-'], capture_output=True).stdout
    return 'data:image/jpeg;base64,' + base64.b64encode(out).decode()
esc = lambda s: s.replace('&', '&amp;').replace('<', '&lt;')
h, sec = '<h1>Part 2: why we built it</h1>', None
for n, s in enumerate(steps, 1):
    if s['lines'][0]['sec'] != sec: sec = s['lines'][0]['sec']; h += f"<h2>{esc(sec.split(' · ')[0])}</h2>"
    ims = still_for(s)
    for i, l in enumerate(s['lines']):
        who = 'TITLE' if l['who'] == 'Title' else ('Matthew' if l['who'] == 'Matt' else 'Mandeep')
        cam = ' · on camera' if s['kind'].startswith('cam:') else ''
        h += f"<p><b>SHOT {n}</b> · <b>{who}</b>{cam}: {esc(l['text'])}</p>"
        if i < len(ims) and (i == 0 or len(ims) > 1): h += f'<p><img src="{jpg(ims[i])}" width="384" height="216"></p>'
open(os.path.join(ROOT, 'storyboard_part2', 'part2_doc.html'), 'w', encoding='utf-8').write(h)
print(len(steps), 'steps,', len(h) // 1024, 'KB')
