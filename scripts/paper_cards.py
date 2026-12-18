# Stills for the Part 2 storyboard lines that have no 3D shot yet: one ctOS-style card per paper (arXiv number, title,
# the finding) and the CheatingKit title card. Same look as the shots: near-black, paper white, one green, a white label
# box with black type. Writes storyboard_part2/doc/paper_<id>.jpg and title.jpg (1920x1080, then 480 px for the doc).
#   py -I scripts/paper_cards.py
import os
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'storyboard_part2', 'doc'); FULL = os.path.join(ROOT, 'storyboard_part2', 'stills_full')
INK, PAPER, GREEN, GREY = (12, 12, 12), (250, 250, 250), (84, 212, 131), (140, 140, 140)
F = lambda s, b=False: ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf' if b else 'C:/Windows/Fonts/arial.ttf', s)

PAPERS = [
  ('xstest', '2308.01263', 'XSTest', 'Models turn down safe prompts', 'that only look unsafe.'),
  ('posix', '2410.02185', 'POSIX', 'The wording and format of a prompt', 'change what the model gives back.'),
  ('overrefusal', '2510.08158', 'Beyond Over-Refusal', 'Earlier turns change whether a safe', 'request gets refused.'),
  ('retrieval', '2509.19700', 'Learning Contextual Retrieval for Robust Conversational Search', 'Retrieval that follows what you meant', 'across the conversation.'),
]

def base():
  im = Image.new('RGB', (1920, 1080), INK); d = ImageDraw.Draw(im)
  for x in range(0, 1920, 48):   # the faint dot grid the shots sit on
    for y in range(0, 1080, 48): d.rectangle([x, y, x + 2, y + 2], fill=(34, 34, 34))
  return im, d

def label(d, x, y, text, size, fill=PAPER, ink=INK):   # a white label box with black type, like act 1's
  f = F(size, True); w = d.textlength(text, font=f); pad = size * 0.3
  d.rectangle([x, y, x + w + pad * 2, y + size * 1.35], fill=fill); d.text((x + pad, y + size * 0.12), text, font=f, fill=ink); return w + pad * 2

for pid, arx, title, l1, l2 in PAPERS:
  im, d = base()
  d.text((160, 250), 'RESEARCH', font=F(40, True), fill=GREEN)
  d.rectangle([160, 310, 160 + 8, 310 + 520], fill=GREEN)
  label(d, 200, 320, 'arXiv ' + arx, 52)
  if len(title) < 24: d.text((200, 420), title, font=F(130, True), fill=PAPER)
  else:   # a long title goes on two lines
    w = title.split(' '); h = len(w) // 2; d.text((200, 410), ' '.join(w[:h]), font=F(76, True), fill=PAPER); d.text((200, 500), ' '.join(w[h:]), font=F(76, True), fill=PAPER)
  label(d, 200, 600, l1, 66, fill=GREEN); label(d, 200, 700, l2, 66, fill=GREEN)
  d.text((200, 830), 'measures the problem · does not test CheatingKit', font=F(36), fill=GREY)
  im.save(os.path.join(FULL, f'paper_{pid}.png')); im.resize((480, 270), Image.LANCZOS).save(os.path.join(OUT, f'paper_{pid}.jpg'), quality=85)

im, d = base()
f = F(150, True); w = d.textlength('CheatingKit', font=f); d.text(((1920 - w) / 2, 380), 'CheatingKit', font=f, fill=PAPER)
f2 = F(48, True); t = 'stop your subscriptions from saying no'; w2 = d.textlength(t, font=f2) + 36
d.rectangle([(1920 - w2) / 2, 600, (1920 + w2) / 2, 600 + 68], fill=GREEN); d.text(((1920 - w2) / 2 + 18, 608), t, font=f2, fill=INK)
im.save(os.path.join(FULL, 'title.png')); im.resize((480, 270), Image.LANCZOS).save(os.path.join(OUT, 'title.jpg'), quality=85)
print('ok')
