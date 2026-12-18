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
h += p('Everything in the video we have to film ourselves, in the order we record it. It goes by setup, not by story order: we film everything that shares an outfit, a seat and a light in one go, and the edit puts it back in order. Setups A to C we do together on the Discord call, each filming on our own phone. After that each of us works alone: D (Matt), E (the explainer: a few lines to camera, the rest voice only) and the interviewer (Mandeep). Matt has the edit and the reel on his computer, so everyone sends their files to Matt.')
h += '<h2>Before we start (both)</h2>' + ol([
  'Phone on a stand (or a stack of books) at eye level, behind the laptop. Landscape. 4K or 1080p at <b>30 fps</b> (the project runs at 30). Same settings on both phones.',
  'Clean the lens. Light in front of you (a window or a lamp), never behind you.',
  'Lock focus and exposure: hold your finger on your face on the phone screen until it says AE/AF LOCK.',
  'Phone on Do Not Disturb. At least 20 GB free and the charger in.',
  '<b>Headphones in.</b> Discord must not come out of the speakers, or it ends up on the recording.',
  'Sound: the phone mic is fine if it is close. Better: a second phone recording a voice memo just under the frame, pointed at your mouth.',
  'Film a 10-second test and play it back with headphones before the real takes.',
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
h += ul(['Learn one sentence at a time and say it to the lens. Reading off a screen shows in your eyes.', 'When you shout, lean back from the mic so it doesn\'t distort.'])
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
  ('B6b', MD, 'Again, as a tight close-up of your mouth: move the phone right in, don\'t zoom. The hook cuts to it.', [(MD, 'CLAUDE!')], '3'),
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

src = open(os.path.join(ROOT, 'scripts', 'storyboard_doc.py'), encoding='utf-8').read()
g = {'__file__': os.path.join(ROOT, 'scripts', 'storyboard_doc.py')}; exec(src[:src.index('# ---- what each step shows')], g)   # the reel's steps and lengths
cam = {MT: [], MD: []}; vo = {MT: [], MD: []}; n = 0
for k, st in enumerate(g['steps'], 1):
    if st['kind'] == 'title': continue
    for l in st['lines']:
        who = MT if l['who'] == 'Matt' else MD
        (cam if st['kind'].startswith('cam:') else vo)[who].append((k, st['dur'], l['text']))
def block(items, pre, how):
    rows, last = [], None
    for k, d, t in items:
        if rows and last == k: rows[-1] = (rows[-1][0], rows[-1][1], rows[-1][2], rows[-1][3] + [(rows[-1][1], t)], rows[-1][4]); continue
        rows.append((f'{pre}{k}', '', f'Reel shot {k}, about {d:.0f} s. {how}', [(None, t)], '2' if pre == 'E' else '3')); last = k
    return [(r[0], r[1], r[2], [(w2 or '', t) for w2, t in r[3]], r[4]) for r in rows]
h += '<h2>Setup E: the explainer (Part 2), on our own</h2>' + p('Most of the explainer plays over the 3D shots, so most of it is <b>voice only</b>. Only the lines below are on camera. Shot numbers and lengths are the reel\'s (the "SHOT n" in Part 2): try to fit each line inside its length.')
for who, name in ((MT, 'Matt'), (MD, 'Mandeep')):
    h += f'<h3>{name}: to camera</h3>' + p('Chest up, plain background, eyes into the lens, the same outfit for every line. Leave a little space on one side for the name card.')
    h += shots([(r[0], who, r[2], [(who, t) for _, t in r[3]], '3') for r in block(cam[who], 'E', 'One take for the whole shot.')])
    h += f'<h3>{name}: voice only</h3>' + p('Phone a hand\'s width from your mouth, in a wardrobe full of clothes or under a duvet (it kills the echo). No camera needed.')
    h += shots([(r[0], who, r[2], [(who, t) for _, t in r[3]], '3') for r in block(vo[who], 'V', 'Clear and even.')])
h += '<h2>The interviewer: Mandeep, on his own</h2>' + p('Mandeep plays the interviewer, filmed on his own after the main session. Higgsfield swaps his face for a made-up person and a voice changer makes him sound like someone else. <b>Never a real person\'s face</b> (not Garry Tan, no one from YC).')
h += '<h3>Recording it so the swap works</h3>' + ol([
  '<b>Look different:</b> collared shirt in a plain colour, no bandana, <b>no headphones</b>, hair off your face. Sit somewhere that looks like an office: a plain wall or a bookshelf, not the room from setups A and B.',
  '<b>Help the face swap:</b> face the camera straight on, lit evenly from the front (window or lamp behind the phone). Keep your hands away from your face and your head fairly still; small nods are fine, big turns aren\'t.',
  '<b>Camera:</b> sideways, 30 fps, chest up, eyes just under the lens, like on a Zoom call. Same steps as every take (slate, two claps).',
  '<b>Sound:</b> a voice memo close to your mouth, in a quiet room, separate from the camera. The voice changer works much better on clean sound.',
  '<b>Delivery:</b> flat, busy and a bit bored, a pause between every line. Then 30 seconds of just listening: nodding, looking at the screen, checking a watch.',
  '<b>Send Matt the originals</b> (the clip and the voice memo).'])
h += '<h3>What Matt does with it</h3>' + ol([
  'Make the face: generate a made-up person in Higgsfield from a text prompt (for example "investor in his 40s, plain office, webcam"). Not from a photo of anyone real.',
  'Face swap Mandeep\'s clip onto it in Higgsfield. Check every line: the mouth has to match the words.',
  'Change the voice: run the voice memo through a voice changer (ElevenLabs, Speech to Speech) into a stock voice. Not a clone of anyone real.',
  'Put the clip in the Zoom box that is already built, and cut the lines in before each answer from setup A.'])
h += shots([('I1', 'MANDEEP as INTERVIEWER', 'In order, a pause between each. Flat and in a hurry.', [('INTERVIEWER', 'Sorry, we\'re running out of time, so let\'s be quick.'), ('INTERVIEWER', 'How do you use AI in what you\'re building?'), ('INTERVIEWER', 'How do you two work together as a team?'), ('INTERVIEWER', 'And who looks after what?'), ('INTERVIEWER', 'So tell us about Log.'), ('INTERVIEWER', 'So... is it worth the money?'), ('INTERVIEWER', 'Great. We\'ll be in touch.')], '3'),
             ('I2', 'MANDEEP as INTERVIEWER', 'Listening, nodding, looking at the screen and a watch: 30 s.', [], '1')])
h += '<h2>After</h2>' + ol(['Stop every recording. Don\'t send the clips over Discord or WhatsApp (they get compressed).',
  'Upload the originals to the shared Drive folder, one folder per person, with the voice memos next to them. Name each file person_shot_take, for example mandeep_A4_take2.mp4. Keep the bad takes too.',
  'Write down the best take of each shot in the Done column (for example "A4 take 2").',
  'Matt drops them into the FACE and interview comps in Effectcraft; the claps line up the cameras and the sound.'])
open(sys.argv[1], 'w', encoding='utf-8').write(h)
print(sum(len(v) for v in cam.values()), 'to camera,', sum(len(v) for v in vo.values()), 'voice only,', h.count('<tr>') - h.count('<table'), 'shots,', len(h) // 1024, 'KB')
