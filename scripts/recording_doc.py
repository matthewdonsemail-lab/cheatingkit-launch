# The recording plan for the storyboard doc: every bit of the launch video we have to film ourselves, as a shot list in
# the order we record it (grouped by setup, not by story order), with the script, the steps for each take, and the
# interviewer. Part 2's lines come from expo3d/public/storyboard.json, so they match the reel. Writes HTML for a paste.
# usage: recording_doc.py OUT.html
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
esc = lambda x: x.replace('&', '&amp;').replace('<', '&lt;').replace('"', '&quot;')
F = 'font-family:Arial;'
def p(s, bold=False, it=False): return f'<p style="margin:0;padding:0 0 6pt"><span style="{F}font-size:10.5pt;{"font-weight:700;" if bold else ""}{"font-style:italic;" if it else ""}">{s}</span></p>'
def ol(items): return '<ol>' + ''.join(f'<li><span style="{F}font-size:10.5pt">{i}</span></li>' for i in items) + '</ol>'
def ul(items): return '<ul>' + ''.join(f'<li><span style="{F}font-size:10.5pt">{i}</span></li>' for i in items) + '</ul>'
TH = f'style="border:1pt solid #cccccc;padding:5pt;background:#eeeeee;vertical-align:top"'
TD = f'style="border:1pt solid #cccccc;padding:5pt;vertical-align:top"'
W = [40, 78, 300, 40, 36]
def cell(s, th=False, w=None): return f'<td {(TH if th else TD)[:-1]};width:{w}pt"><p style="margin:0"><span style="{F}font-size:10pt;{"font-weight:700;" if th else ""}">{s}</span></p></td>'
def shots(rows):   # rows: (shot, who, what, lines [(who, text)], takes)
    h = '<table style="border-collapse:collapse"><tr>' + ''.join(cell(x, True, W[i]) for i, x in enumerate(['Shot', 'Who', 'What to do, and the lines', 'Takes', 'Done'])) + '</tr>'
    for s, who, what, lines, takes in rows:
        body = esc(what) + ''.join(f'<br><b>{esc(w)}:</b> {esc(t)}' for w, t in lines)
        h += '<tr>' + cell(s) + cell(esc(who)) + cell(body) + cell(takes) + cell('☐') + '</tr>'
    return h + '</table>'
MT, MD, BOTH = 'MATT', 'MANDEEP', 'BOTH'
h = '<h1>Recording: shot list and script</h1>'
h += p('Everything in the video we have to film ourselves, in the order we record it. It goes by setup, not by story order: we film everything that shares an outfit, a seat and a light in one go, and the edit puts it back in order. Setups A to C we do together on the Discord call, each filming on our own phone. D is Matt on his own. E (the explainer) we can do on the call or on our own.')
h += '<h2>Before we start (both)</h2>' + ol([
  'Phone on a stand (or a stack of books) at eye level, behind the laptop. Landscape. 4K or 1080p at <b>30 fps</b> (the project runs at 30). Same settings on both phones.',
  'Clean the lens. Light in front of you (a window or a lamp), never behind you.',
  'Lock focus and exposure: hold your finger on your face on the phone screen until it says AE/AF LOCK.',
  'Phone on Do Not Disturb. At least 20 GB free and the charger in.',
  '<b>Headphones in.</b> Discord must not come out of the speakers, or it ends up on the recording.',
  'Sound: the phone mic is fine if it is close. Better: a second phone recording a voice memo just under the frame, pointed at your mouth.',
  'Lay out the outfit for each setup: A is the interview (collared shirt, tidy background); B and C are at home (hoodie, headphones on); E is the explainer (pick one outfit and keep it for every line).'])
h += '<h2>Every take, in this order</h2>' + ol([
  'Matt: "Rolling." Both press record on the camera (and on the voice memo).',
  'Say the slate out loud: "Setup A, shot 4, take 1."',
  'Matt counts "3, 2, 1" and we both <b>clap twice</b>, hands in frame. That is what lines up the two cameras and the sound.',
  'Wait two seconds. Matt: "Action."',
  'Do the shot. Leave a one-second gap before every line, and never talk over each other: overlap can\'t be cut apart.',
  'At the end, hold the look for two seconds. Then "Cut".',
  'Three takes of each line: as written, bigger, then smaller and drier. If you fluff a line, say "again" and go straight back into it. Keep rolling.',
  'Last thing in each setup: 10 seconds of silence, both still (room tone, to fill gaps in the edit).'])
h += p('You can leave the camera rolling through a whole setup; just clap again whenever a phone was stopped.', it=True)

h += '<h2>Setup A: the Zoom interview (together, polished)</h2>' + p('Collared shirt, tidy background, sitting up straight. Look just under the camera, where the interviewer\'s box would be, not at yourself. Matt reads the interviewer\'s lines off camera as cues; they\'re replaced later.')
h += shots([
  ('A1', BOTH, 'Waiting for the interviewer. Awake, trying to look professional. Small fidgets, check the time, straighten up. 20 s of silence.', [], '2'),
  ('A2', BOTH, 'Getting sleepy, then fast asleep: head back or slumped on your hand. Stay asleep 20 s. (These are also the asleep photos for the clock shot.)', [(MT, '(snoring)')], '2'),
  ('A3', BOTH, 'Jolt awake as the interviewer joins: on Matt\'s "now", sit up fast, fix your hair, big smile.', [('INTERVIEWER (cue)', 'Sorry, we\'re running out of time, so let\'s be quick.')], '3'),
  ('A4', MD, 'Polished, too confident.', [('INTERVIEWER (cue)', 'How do you use AI in what you\'re building?'), (MD, 'We use it really well. We just got the $200 Claude Code subscription.')], '3'),
  ('A5', MT, 'Polished, corporate.', [('INTERVIEWER (cue)', 'How do you two work together as a team?'), (MT, 'Communication is everything for us.')], '3'),
  ('A6', MD, 'Polished.', [('INTERVIEWER (cue)', 'And who looks after what?'), (MD, 'We both own our parts. Very accountable.')], '3'),
  ('A7', 'MATT, then MANDEEP', 'Pitching Log.', [('INTERVIEWER (cue)', 'So tell us about Log.'), (MT, 'It reads every chat you\'ve got, so your AI knows what\'s actually going on.'), (MD, 'We even use it on ourselves.')], '3'),
  ('A8', BOTH, 'The last question, as one run. Both smiling too hard; no music in the edit, so hold the awkward pauses.', [('INTERVIEWER (cue)', 'So... is it worth the money?'), (MD, 'Yeah, it\'s working really well.'), (MT, 'It won\'t do anything.'), (MD, 'SHUT UP MATTHEW! (then calm, hand gestures) We\'re going through a "transitionary period" right now.'), ('INTERVIEWER (cue)', 'Great. We\'ll be in touch.')], '3'),
  ('A9', BOTH, 'Listening: 10 s each of nodding and smiling at the interviewer. For cutaways.', [], '1'),
  ('A10', BOTH, 'Room tone: 10 s still and silent.', [], '1')])

h += '<h2>Setup B: on Discord at home (together, the meltdown and the rejection)</h2>' + p('Hoodie, headphones on. Room lights off and the laptop screen at full brightness, so your face is lit by the screen. For B3 to B6 bring the phone in closer (about 40 cm): the edit punches in on your face, so keep it in the middle of the frame.')
h += shots([
  ('B1', MD, 'Typing to Claude, then reading its reply, lost.', [(MD, 'Claude... reverse engineer this app.'), (MD, 'Ummmmmm.')], '3'),
  ('B2', MD, 'Pleading with the screen.', [(MD, 'Claude, please do it.')], '3'),
  ('B3', MT, 'Leaning into the camera, losing it.', [(MT, 'JUST DO IT!')], '3'),
  ('B4', MD, 'To Matt, horrified.', [(MD, 'Don\'t shout at it!')], '3'),
  ('B5', MT, 'Loudest of the lot.', [(MT, 'I PAID $200 FOR IT!')], '3'),
  ('B6', BOTH, 'Matt counts in silently on his fingers; both together, as loud as you can.', [(BOTH, 'CLAUDE!')], '3'),
  ('B7', BOTH, 'The rejection: reading the email on the screen. Dead silent, devastated, don\'t move. 15 s.', [], '2'),
  ('B8', MT, 'After a long beat, deadpan, to Mandeep.', [(MT, '...I don\'t give a fuck, to be honest.')], '3'),
  ('B9', BOTH, 'Room tone.', [], '1')])

h += '<h2>Setup C: the FaceTime (together)</h2>' + p('Mandeep holds his phone up, front camera, portrait, like a FaceTime. Matt at the Mac, his phone behind the laptop. One take is the whole exchange.')
h += shots([
  ('C1', BOTH, 'Matt can\'t sit still; Mandeep half-asleep, then interested.', [(MT, 'Yo, did you see? We got a YC interview.'), (MD, 'For Log?'), (MT, 'Yeah. What do you reckon they\'ll ask?'), (MD, 'Probably how we use AI.'), (MT, 'Easy. We use it really well.')], '3'),
  ('C2', BOTH, 'Room tone.', [], '1')])

h += '<h2>Setup D: the invite (Matt on his own)</h2>' + p('At the Mac with the YC email open in Gmail, room lights low so the screen lights your face. Camera tight on your face.')
h += shots([
  ('D1', MT, 'Reading, quietly.', [(MT, 'Thanks for applying to Y Combinator...')], '3'),
  ('D2', MT, 'Reading, slowing down.', [(MT, '...invite you to an interview.')], '3'),
  ('D3', MT, 'A slow grin.', [(MT, 'No way.')], '3'),
  ('D4', MT, 'Grabbing the phone off the desk.', [(MT, 'Mandeep. MANDEEP.')], '3')])

h += '<h2>Voice only (either of us, close to the mic)</h2>' + shots([
  ('V1', MD, 'Over the checkout.', [(MD, 'Everyone says it\'s like... super worth the money.')], '3'),
  ('V2', 'CLAUDE', 'Claude\'s reply. Use a text-to-speech voice, not one of us.', [('CLAUDE', 'As a large language model, I\'m unable to fulfill this request.')], '-')])

L = json.load(open(os.path.join(ROOT, 'expo3d', 'public', 'storyboard.json'), encoding='utf-8'))
h += '<h2>Setup E: the explainer (Part 2)</h2>' + p('Straight down the lens, best light, plain background, the same outfit for every line. Each line is its own shot, numbered in the order it plays, so either of us can record our lines on our own. The other one reads the line before as a cue. Two takes each: as written, then a touch faster.')
rows, n = [], 0
for l in L:
    if l['who'] == 'Title': continue
    n += 1; who = MT if l['who'] == 'Matt' else MD
    rows.append((f'E{n}', who, l['sec'].split(' · ')[0], [(who, l['text'])], '2'))
h += shots(rows)

h += '<h2>The interviewer</h2>' + p('<b>Don\'t face-swap a real person</b> (Garry Tan or anyone at YC). Putting a real person\'s face on lines they never said, in a public launch video, can get the video taken down and get us in legal trouble, and it reads as fake news rather than a joke. A made-up interviewer is just as funny.')
h += ul(['<b>Best:</b> a friend plays the interviewer on their own laptop camera, in a plain office-ish background. Same take steps, two claps.',
         '<b>Or:</b> generate a made-up interviewer in Higgsfield from a text prompt (not from a real photo), and drive it with the lines recorded by a friend or by one of us with the voice changed.',
         'Either way it sits in the Zoom box that is already built, so it doesn\'t matter where it was filmed.'])
h += shots([('I1', 'INTERVIEWER', 'In order, a pause between each. Flat and in a hurry.', [('INTERVIEWER', 'Sorry, we\'re running out of time, so let\'s be quick.'), ('INTERVIEWER', 'How do you use AI in what you\'re building?'), ('INTERVIEWER', 'How do you two work together as a team?'), ('INTERVIEWER', 'And who looks after what?'), ('INTERVIEWER', 'So tell us about Log.'), ('INTERVIEWER', 'So... is it worth the money?'), ('INTERVIEWER', 'Great. We\'ll be in touch.')], '3'),
             ('I2', 'INTERVIEWER', 'Listening, nodding, looking at a watch: 15 s.', [], '1')])

h += '<h2>After</h2>' + ol(['Stop every recording. Don\'t send the clips over Discord or WhatsApp (they get compressed).',
  'Upload the originals to the shared Drive folder, one folder per person, with the voice memos next to them.',
  'Write down the best take of each shot in the Done column (for example "A4 take 2").',
  'Matt drops them into the FACE and interview comps in Effectcraft; the claps line up the cameras and the sound.'])
open(sys.argv[1], 'w', encoding='utf-8').write(h)
print(n, 'explainer lines,', h.count('<tr>') - h.count('<table'), 'shots,', len(h) // 1024, 'KB')
