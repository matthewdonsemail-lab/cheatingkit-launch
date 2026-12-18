# Subtitles for Part 1, in Part 2's style: what was actually said (ad-libs kept, the transcript's mishearings fixed by the
# script), split into chunks of up to 7 words at punctuation, each timed to the real word times in footage/rec/*.json.
# Writes src/part1/captions.json: { key: { who, chunks: [[t0, t1, text]] } }, times from the start of the line's sound file.
# Run: python tools/part1_captions.py   (after changing a line's text, times or room)
import json, re, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
I, M, D = 'Interviewer', 'Matt', 'Mandeep'
SAID = {   # key: (who, text). Lines marked ? are a best guess where the recording is unclear
 'inv1': (M, 'Thanks for applying to Y Combinator.'), 'inv2': (M, '...invite you to an interview.'), 'noway': (M, 'No way, lad!'),
 'mRing': (M, 'Mandeep... Mandeep... Fucking answer your fucking thing!'),
 'mdYo': (D, "Yo, what's up?"), 'ft1': (M, 'Yo, here, did you see that? We got the interview there for the YC team!'), 'ftLog': (D, 'Log?'),
 'ft2': (M, "Fuckin' fine, fuckin' rightly so, we fuckin' did that. What do you think they're gonna be asking us here, lad?"),
 'ftAI': (D, 'Oh, how we use AI.'), 'ft3': (M, "Easy. We use AI... very fuckin' well."),   # ?
 'int1': (I, "Sorry, we're running out of time. Let's be quick here."), 'intQ1': (I, "How do you use AI in what you're building?"),
 'mdA1': (D, 'We use it really well. We just got the $200 Claude Code subscription, and we are very proud of it.'),
 'intQ2': (I, 'Okay, and how do you two work together?'), 'mA2': (M, 'Communication is everything for us. But communication is key.'),
 'intQ3': (I, 'Who looks after what?'), 'mdA3': (D, 'We both do our own parts. We are very accountable.'),
 'intQ4': (I, 'So tell us about Log. What does that do?'), 'mA4': (M, "It reads every chat you've got, so your fucking robot, Claude Code, knows what..."),   # ?
 'mdA4': (D, 'We even use it on ourselves.'), 'intQ5': (I, 'So, is it worth the money?'), 'mdA5': (D, "Yeah, it's working really well."),
 'mBasic': (M, "Uh, basically it's, uh... I mean, it's kind of good."), 'mdShut': (D, 'Shut up, Matthew!'), 'mdTrans': (D, "We are going through a transitionary period right now. Let's say that, you know."),
 'intBye': (I, "Okay. Great. We'll definitely be in touch."), 'mdRev': (D, 'Claude, reverse engineer this.'),
 'mdPlease': (D, "Won't do... oh my god. Claude, please just do it. Please..."), 'mJust': (M, 'Just do it!'), 'mdShout': (D, "Don't shout at it!"),
 'mPaid': (M, 'I paid 200 quid for it! So it remains my money.'), 'mClaude': (M, 'CLAUDE!'), 'mdClaude': (D, 'CLAUDE!'), 'mClaudeC': (M, 'CLAUDE!'), 'mdClaudeC': (D, 'CLAUDE!'),
 'mFuck': (M, "Fuck 'em. Fuck 'em. I don't give a fuck, me."),   # ?
 'mdWorth': (D, "Everyone says it's like... super worth the money.")}
# Part 2's lines (p2_<n>, the line number in public/storyboard.json): the script's words, or what was said where the take differs
SB = json.load(open(os.path.join(HERE, '..', 'public', 'storyboard.json'), encoding='utf-8'))
P2SAID = {0: "So we didn't get in, and honestly, it doesn't matter. We're not the first people to get rejected, and we definitely won't be the last.",
  1: "The whole point was never to get funding. The whole point is actually about building something that's actually worth building.",
  2: "So we built our own open-source tool called Log, and the whole time we were building it, the model we were working with, Claude Opus 5.5, kept saying no for no reason.",
  3: "It kept saying no so much that we're kind of the right people, and the only people who probably know about this problem to the extent that we do, because it was doing it for no reason.",
  27: 'Good offence is often good defence.'}
for n, l in enumerate(SB):
  if l['who'] in (M, D): SAID['p2_%d' % n] = (l['who'], P2SAID.get(n, l['text']))
src = open(os.path.join(HERE, '..', 'src', 'part1', 'takes.js'), encoding='utf-8').read()
TK = {k: (('footage/rec/matt/WIN_20261218_' if fn == 'M' else 'footage/rec/mandeep/MD_WIN_202612') + f + '_Pro', float(a), float(b)) for k, fn, f, a, b in re.findall(r"(\w+): \[(M|D)\('([\d_]+)'\), ([\d.]+), ([\d.]+)\]", src)}
ROOM = {k: (float(a), float(b)) for k, a, b in re.findall(r'(\w+): \[([\d.]+), ([\d.]+)\]', src.split('export const ROOM')[1].split('}')[0])}
def chunks(text):   # phrases grouped up to 8 words; a new chunk after a sentence ends (once it has 3+ words)
  out, cur = [], []
  for ph in re.split(r'(?<=[.,;:?!])\s+', text):
    w = ph.split()
    if cur and (len(cur) + len(w) > 8 or (len(cur) >= 3 and re.search(r'[.?!]$', cur[-1]))): out.append(' '.join(cur)); cur = []
    while len(w) > 7: out.append(' '.join(w[:7])); w = w[7:]
    cur += w
  if cur: out.append(' '.join(cur))
  return out
out = {}
for k, (who, text) in SAID.items():
  if k not in TK: continue
  file, a, b = TK[k]; pre, post = ROOM.get(k, (0.25, 0.35)); z = a - pre
  J = json.load(open(os.path.join(ROOT, 'footage', 'rec', os.path.basename(file) + '.json'), encoding='utf-8'))
  W = sorted([w for s in J['segs'] for w in s['w'] if w[1] - w[0] < 3 and w[1] > a - 0.05 and w[0] < b + 0.05], key=lambda w: w[0]) or [[a, b, '']]
  cs = chunks(text); n = sum(len(c.split()) for c in cs); res = []; i = 0
  for c in cs:   # each chunk starts on the transcript word at the same share of the line
    j = min(len(W) - 1, round(i * len(W) / n)); res.append([round(W[j][0] - z, 2), c]); i += len(c.split())
  for q in range(len(res)): res[q].insert(1, round((res[q + 1][0] if q + 1 < len(res) else W[-1][1] - z + 0.45), 2))
  # the line's words start at its lead-in (pre): if the old transcript puts the first chunk later, slide them all back
  sh = res[0][0] - pre
  if sh > 0.25: res = [[round(a - sh, 2), round(b - sh, 2), c] for a, b, c in res]
  out[k] = {'who': who, 'chunks': res}
open(os.path.join(HERE, '..', 'src', 'part1', 'captions.json'), 'w', encoding='utf-8', newline='\n').write(json.dumps(out, indent=1, ensure_ascii=False))
print(len(out), 'lines'); [print(k, v['chunks']) for k, v in list(out.items())[:4]]
