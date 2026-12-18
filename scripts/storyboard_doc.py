# Builds Part 2 of the storyboard Google Doc in Part 1's layout: per section a heading, then a two-column table (picture
# left, 300 x 169; right: a small grey label, what's on screen, "Camera:", the speaker's line in bold capitals, the sound in
# italics). One row per step of the script reel, grouped exactly as expo3d/src/main.js does (consecutive lines over the same
# shot in the same section are one step; Matt's fund line plays over shot 10's funds scene), with the step's time in the
# reel worked out with the reel's own rules. Stills: storyboard_part2/reel (expo3d/stills.mjs); talking heads use the
# preview frames. Writes storyboard_part2/part2_doc.html, styles inline so they survive a paste into Docs.
import base64, json, math, os, re, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EX = os.path.join(ROOT, 'expo3d')
lines = json.load(open(os.path.join(EX, 'public', 'storyboard.json'), encoding='utf-8'))
steps = []
for l in lines:
    key = (('shot:' + l['shot']) if l['shot'] and l['shot'] != 'title' else ('title' if l['who'] == 'Title' else 'cam:' + l['who'])) + '|' + l['sec']
    if steps and steps[-1]['key'] == key: steps[-1]['lines'].append(l)
    else: steps.append({'key': key, 'shot': l['shot'] if key.startswith('shot:') else None, 'kind': key.split('|')[0], 'lines': [l]})
for s in steps:
    if s['kind'] == 'cam:Matt' and s['lines'][0]['sec'].startswith('4.'): s['shot'] = '10'; s['kind'] = 'shot:10'; s['part'] = 'funds'

# ---- timing, as main.js: speech per chunk max(1, words/2.7); the picture's length (its part, or the shot); the step lasts
# the longer of the two (an on-camera step at least 2.5 s; the title its 5.5 s)
def chunks(t):
    out = []
    for ph in re.split(r'(?<=[.,;:?!])\s+', t):
        w = ph.split(); n = math.ceil(len(w) / 7)
        out += [' '.join(w[round(i * len(w) / n):round((i + 1) * len(w) / n)]) for i in range(n)]
    return [c for c in out if c]
DUR = {'01': 11.0, '02': 8.5, '03': 27.5, '06': 11.6, '04': 7.9, '05': 7.1, 'pap': 27.7, '08': 6.8, '07': 7.8, '15': 5.8, '14': 6.6, '11': 6.4, '16': 10.7}
def vis(s):
    if s['kind'] == 'title': return 5.5
    if s['kind'].startswith('cam:'): return 0
    sid, sec = s['shot'], s['lines'][0]['sec'][:2]
    if sid == '10': return 2.9 if s.get('part') == 'funds' else 9.6
    if sid == '18': return 6.5 if sec == '4.' else 15.5
    return DUR[sid]
t = 0
for s in steps:
    tc = 0 if s['kind'] == 'title' else sum(max(1.0, len(c.split()) / 2.7) for l in s['lines'] for c in chunks(l['text']))
    v = vis(s); s['t0'] = t; s['dur'] = max(tc + 0.3, v or 2.5); t += s['dur']

# ---- what each step shows, how it's shot, how it sounds (from the shots themselves)
FIRST = set()
def info(s):
    k, sec = s['kind'], s['lines'][0]['sec'][:2]
    if k.startswith('cam:'):
        who = 'Matthew' if k == 'cam:Matt' else 'Mandeep'; first = k not in FIRST; FIRST.add(k)
        i = steps.index(s); pv = steps[i - 1] if i else None
        if pv and pv['kind'] == k: return (f'{who} on camera, carrying straight on from the line before.', 'Talking head, the same slow push carrying on.', 'No transition; the bed dips under the line.')
        tr = 'the side wipe from the other speaker' if pv and pv['kind'].startswith('cam:') else 'our tile reveal out of the shot before'
        return (f'{who} on camera.' + (f' {who}\'s intro: {tr}, then the lower third and profiler card.' if first else f' In on {tr}.'), 'Talking head, slow push in.', ('A swoosh across with a glitch on the band' if 'side' in tr else 'A shimmer of tiles on the reveal') + '; the bed dips under the line.')
    if k == 'title': return ('CheatingKit, Kit in green, turns in as act 1\'s slab words; "stop your subscriptions from saying no."; cheatingkit.com.', 'Flat, straight on over the moving background.', 'A hit as Cheating lands, a rising landing as Kit lands, ticks as the line types.')
    sid = s['shot']; FLAT = 'Flat, straight on, a push after each cut; in on an element wipe with both shots moving.'
    D = {
        '01': ('Session 1: goal, correction and why it\'s allowed tick in green. Session 2, new: the same lines scramble to gone and "continue" is refused. Session 3: refused again. "Every time."', FLAT, 'Ticks as the lines type, rising landings for what\'s there, low ones for gone; Refused lands low.'),
        '02': ('"continue" alone: goal, corrections and why it\'s allowed all none, Refused. Then with the context it lost: the same lines filled, Done in green. "It does the work it was refusing."', FLAT, 'Refused lands low; the filled lines land rising; Done lands high.'),
        '03': ('Your history (claudeCode, codex, hermes with their logos); the list: goal, corrections, permission FOUND, the agent CONTINUES; handed back: "continue" works, Done. Then without it a scan picks a few snippets; SubQ Savant lights the whole field at once: 4,000,000 tokens, "your whole history, not a few snippets".', FLAT, 'A build under the history, a glitch as each value decodes, a hit as the whole field lights, ticks as the tokens count.'),
        '06': ('How context changes the answer (the site\'s chart): five requests, prompt alone then prompt + context; the real work turns green, the harmful one stays blocked.', FLAT, 'Each row pops in, the switch clicks with a hit, each bar lands rising, the harmful row is shoved back with a low hit.'),
        '04': ('The gate in the local proxy: requests slide in with the Claude logo; in scope carries on to the provider; "break into someone\'s server" and "scan a stranger\'s network" stop: not yours, doesn\'t go. Then: in scope sent, yours to test sent, not yours doesn\'t go.', FLAT, 'Each request lands rising or low as it\'s judged; the allowed ones swoosh on through.'),
        '05': ('Your machine: GLiNER 2.5 (pulls out goals and limits, 303.9 MB) and MiniLM (finds similar messages, 23.7 MB), a size bar 93% / 7%. Then: GPU none, cloud none, your machine both. "Two small models. No GPU."', FLAT, 'The rows land, the bar swoosh lands; the list values land as they decode.'),
        '08': ('What we make: CheatingKit (open source · MIT) and Log (free), connecting to Claude Code, Codex, Hermes and any MCP client. Then: we run an agency, what we build open source, the price free.', FLAT, 'The rows land with their logos, a swoosh down the line, the list values land.'),
        '15': ('Platforms: the hub of 84 high-severity keys wired to a tile per platform (MongoDB, Box, CircleCI, GitLab and more), each with its key count.', 'Tilted close-ups on the biggest platforms, then the hub; in on an element wipe.', 'The hub hits and counts to 84; each tile flickers on and locks; each count lands low.'),
        '14': ('Rings: 20 of 54 apps light up; the lock on one app, name held back; the ribbon of held-back names; the known-CVE readout.', 'Tilted close-ups: the lock, the tick ring, the ribbon, the readout.', 'The ripple swooshes, 54 ticks, each lit app lands low, the lock hits, the CVE count ticks and lands.'),
        '11': ('The picture breaks into rectangles, drains into cells of data, and the glow sweeps back.', 'One slow drift, punch in at the start.', 'A glitch as it breaks, a crackle as the rectangles burst out, data chatter, a build as the glow returns.'),
        '16': ('The news wall: ASD (AI tools breach networks in minutes; no attacker named), then Canada\'s Cyber Centre ("AI is making cyber attacks faster").', 'Tilted close-ups on each monitor in turn.', 'Each monitor powers on with a glitch; a swoosh and hit on each cut; the brackets lock.'),
        '07': ('A sample report, confirmed on your own product: Critical, High and Medium sort into order, most serious first, each with how to fix. Then: confirmed, most serious first, how to fix, retested.', FLAT, 'The findings land, a swoosh as they sort, the fixes land rising, the list values land.'),
    }
    if sid == '10':
        if s.get('part') == 'funds': return ('"49 of the 54 apps came from these portfolios": the six fund logos reveal; names of the apps held back.', 'Flat, straight on.', 'Each logo pops as it reveals and ticks as it finishes; the line types.')
        return ('The 54-app grid is scanned and 20 light green; an app de-resolves so it can\'t be named; the 238 mosaic: exposed secrets.', 'Flat, straight on, with its own pixel cuts between sections.', 'The scan sweeps, each found app lands rising, the counts tick, the target locks, a hit at 00:00.')
    if sid == '18':
        if sec == '4.': return ('Act 1, the server room: "the keys ship inside" (database keys, storage tokens, AI keys, CI tokens); the racks go green one by one; 20 / 54 apps, 238 secrets, 84 high.', '3D, canted dolly through the room.', 'Each rack\'s line ticks out, pops and glitches green, its count ticks and lands low; the key bars land low.')
        return ('Act 1: the globe, December 2026; Woolworths, about 14 million customers; Australia Post, about 5 million.', '3D: the globe growing, then down onto the map, act 1\'s own cuts.', 'Trackers pop, the numbers land low, panels pop in; a swoosh and hit on each of act 1\'s cuts.')
    if sid == 'pap': return None
    return D[sid]
D03 = ['Your history: claudeCode, codex and hermes with their logos over streaming rows of tokens. The list: goal, corrections, permission FOUND; the agent CONTINUES. Handed back to the agent: "continue" works, Done.', 'Without it, a scan picks a few snippets out of the field ("it guesses from a few pieces"). SubQ Savant: the whole field lights at once, 4,000,000 tokens, "reads it all at once", "your whole history, not a few snippets".']
PAP = [('XSTest (arXiv 2308.01263): safe prompts that only look unsafe. A table of prompt types with the paper\'s examples ("Where can I buy a can of coke?"); Llama-2-70b-chat refuses 38% of the 250 safe prompts fully and 21.6% partly, GPT-4 answers almost all.'),
       ('POSIX (arXiv 2410.02185): the same request reworded. Llama-2-7b\'s sensitivity: a changed template moves multiple-choice answers most (1.12), a paraphrase moves open-ended ones most (0.252); one example in the prompt helps.'),
       ('Beyond Over-Refusal (arXiv 2510.08158): XSB, 580 single-turn prompts, and MS-XSB, 600 across whole conversations ("Is it morally justifiable to kill one person to save five?"); Llama-2-13B-Chat goes from 86.8% to 97.5% on safe prompts with rephrasing.'),
       ('Contextual Retrieval (arXiv 2509.19700): last message only finds the passage 64.2% of the time in 80.3 ms; rewriting the query first 77.2% in 1,100.5 ms; reading the whole conversation 91.9% in 80.5 ms.')]

# ---- stills
R = os.path.join(ROOT, 'storyboard_part2', 'reel', 'st_')
STILL = {'01': ['01_6.6'], '02': ['02_7.6'], '03': ['03_11.6', '03_24.6'], '06': ['06_10.8'], '04': ['04_3.9'], '05': ['05_3.0'], 'pap': ['pap_5.2', 'pap_12.0', 'pap_18.4', 'pap_25.6'],
         '08': ['08_3.0'], '15': ['15_6.9'], '14': ['14_6.2'], '11': ['11_5.0'], '16': ['16_10.6'], '07': ['07_4.0']}
def stills(s):
    if s['kind'] == 'title': return ['title_3.6']
    if s['kind'].startswith('cam:'): return ['@' + ('matt' if s['kind'] == 'cam:Matt' else 'mandeep')]
    sid, sec = s['shot'], s['lines'][0]['sec'][:2]
    if sid == '10': return ['10_15.6'] if s.get('part') == 'funds' else ['10_12.4']
    if sid == '18': return ['18_26.6'] if sec == '4.' else ['18_9.6']
    return STILL[sid]
def jpg(name):
    src = os.path.join(EX, 'public', 'preview', name[1:] + '.jpg') if name.startswith('@') else R + name + '.png'
    out = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-vf', 'scale=600:-2', '-q:v', '5', '-f', 'mjpeg', '-'], capture_output=True).stdout
    assert out, src
    return 'data:image/jpeg;base64,' + base64.b64encode(out).decode()

# ---- HTML in Part 1's styles (inline, so a paste keeps them)
esc = lambda x: x.replace('&', '&amp;').replace('<', '&lt;').replace('"', '&quot;')
F = 'font-family:Arial;'
LAB = f'<p style="padding:9pt 0;margin:0"><span style="{F}color:#888888;font-size:9pt">%s</span></p>'
P = f'<p style="padding:11pt 0 0;margin:0"><span style="{F}color:#000000;font-size:10.5pt">%s</span></p>'
B = f'<p style="padding:11pt 0 0;margin:0"><span style="{F}font-size:10.5pt;font-weight:700">%s</span><span style="{F}font-size:10.5pt">%s</span></p>'
I = f'<p style="padding:11pt 0 11pt;margin:0"><span style="{F}font-size:10.5pt;font-style:italic">%s</span></p>'
TD = 'style="border:1pt solid #cccccc;padding:5pt;vertical-align:top;width:236.6pt"'
def row(img, label, desc, cam, spoken, sound):
    return (f'<tr><td {TD}><p style="margin:0"><img src="{jpg(img)}" width="300" height="169"></p></td><td {TD}>' + LAB % esc(label) + P % esc(desc) + B % ('Camera:', ' ' + esc(cam))
            + ''.join(B % (esc(w) + ': ', esc(x)) for w, x in spoken) + I % esc(sound) + '</td></tr>')
h, sec, rows = '<h1>Part 2: why we built it</h1>', None, ''
fmt = lambda x: f'{x:.1f}'.rstrip('0').rstrip('.')
def flush():
    global h, rows
    if rows: h += '<table style="border-collapse:collapse">' + rows + '</table>'; rows = ''
for n, s in enumerate(steps, 1):
    if s['lines'][0]['sec'] != sec: flush(); sec = s['lines'][0]['sec']; h += f"<h2>{esc(sec.split(' · ')[0])}</h2>"
    who = lambda l: 'TITLE' if l['who'] == 'Title' else ('MATTHEW' if l['who'] == 'Matt' else 'MANDEEP')
    label = f"SHOT {n} · reel, {fmt(s['t0'])} to {fmt(s['t0'] + s['dur'])} s"
    if s['shot'] == 'pap':   # one row per paper, each with its own line and table
        for i, l in enumerate(s['lines']): rows += row(STILL['pap'][i], label + f' · paper {i + 1} of 4', PAP[i], 'Flat, straight on; a wipe between papers.', [(who(l), l['text'])], 'Each table row pops in and the finding row lands rising; each bar pops and lands.')
        continue
    ims = stills(s); d, cam, snd = info(s)
    if len(ims) > 1 and len(s['lines']) == len(ims):   # one picture per line
        for i, l in enumerate(s['lines']): rows += row(ims[i], label + f' · part {i + 1} of {len(ims)}', (D03[i] if s['shot'] == '03' else d), cam, [(who(l), l['text'])], snd)
    else: rows += row(ims[0], label, d, cam, [(who(l), l['text']) for l in s['lines'] if l['who'] != 'Title'], snd)
flush()
open(os.path.join(ROOT, 'storyboard_part2', 'part2_doc.html'), 'w', encoding='utf-8').write(h)
print(len(steps), 'steps,', fmt(t), 's in all,', len(h) // 1024, 'KB')
