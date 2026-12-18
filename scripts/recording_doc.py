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
# --- the run sheet: tonight, both on the Discord call, one continuous take per section
GAPC = 'style="border:1pt solid #cccccc;padding:4pt;background:#eeeeee;vertical-align:top"'
def run(rows):
    """rows: ('gap', seconds, note) | (who, says_or_does, direction)"""
    h = '<table style="border-collapse:collapse"><tr>' + ''.join(cell(x, True, w) for x, w in [('Who', 70), ('Says / does', 250), ('Direction', 180)]) + '</tr>'
    for r in rows:
        if r[0] == 'gap':
            h += f'<tr><td {GAPC} colspan="3"><p style="margin:0"><span style="{F}font-size:9.5pt;font-weight:700">GAP {r[1]} s</span><span style="{F}font-size:9.5pt">  {esc(r[2])}</span></p></td></tr>'
        else:
            h += '<tr>' + cell(f'<b>{esc(r[0])}</b>', False, 70) + cell(esc(r[1]), False, 250) + cell(f'<i>{esc(r[2])}</i>', False, 180) + '</tr>'
    return h + '</table>'
def take(n, title, setup, rows):
    return f'<h2>Take {n}: {title}</h2>' + p(setup) + run(START(n, title) + rows + END)
START = lambda n, t: [('MATT', f'"Rolling. Take {n}, {t}."', 'Both of you: camera record, Soundcraft record. Then Matt says the slate.'),
                      ('BOTH', '(clap) (clap)', 'On Matt\'s "3, 2, 1". Hands up in front of your face, in frame.'),
                      ('gap', 3, 'nobody moves or talks.')]
END = [('gap', 3, 'hold your last look, still in character.'), ('BOTH', '(room tone)', '5 seconds dead silent and still. Then Matt: "Cut." Stop the camera and Soundcraft.')]
INT = 'MATT as INTERVIEWER'
h = '<h1>Recording: shot list and script</h1>'
h += p('<b>Tonight:</b> both on the Discord call, each filming yourself on your own phone and recording sound in Soundcraft. Every section below is <b>one continuous take</b>: roll, clap, play the whole thing through with the gaps, cut. The edit lines the two phones up from the claps and cuts the gaps out, so <b>never talk inside a gap</b> and never talk over each other. Matt runs the session and plays the interviewer.')
h += '<h2>Before take 1 (both, 5 minutes)</h2>' + ol([
  '<b>Headphones in</b>, so Discord never comes out of a speaker and onto the recording.',
  'Phone on a stand at eye level behind the laptop, <b>sideways</b>, 4K or 1080p at <b>30 fps</b>. Hold a finger on your face until it says AE/AF LOCK.',
  'Light in front of you, never behind. Phone on Do Not Disturb, charger in.',
  'Soundcraft: record from the mic closest to your mouth. Check the level peaks around two thirds when you talk loudly.',
  'Test: roll 10 seconds, say your name, clap, play it back with headphones. Then go.',
  'If you fluff a line: stop, leave a 2-second gap, say "again", and do it from the start of that line. Don\'t stop the take.'])
h += take(1, 'FaceTime', 'Hoodie, at home. <b>Mandeep:</b> hold the phone up yourself, upright, front camera, like a real FaceTime (prop the laptop camera so it doesn\'t matter). <b>Matt:</b> at the Mac, phone behind the laptop. Do the whole run 3 times in this one take, with a 5-second gap between runs.', [
  ('MATT', '"Yo, did you see? We got a YC interview."', 'Can\'t sit still. Grinning. Straight into it.'),
  ('gap', 1, ''),
  ('MANDEEP', '"For Log?"', 'Half asleep, then waking up to it.'),
  ('gap', 1, ''),
  ('MATT', '"Yeah. What do you reckon they\'ll ask?"', 'Leaning in.'),
  ('gap', 1, ''),
  ('MANDEEP', '"Probably how we use AI."', 'Think about it first: look away, then back.'),
  ('gap', 1, ''),
  ('MATT', '"Easy. We use it really well."', 'Far too confident. Hold the smile.'),
  ('gap', 5, 'then go again from the top: run 2 as written, run 3 bigger.')])
h += take(2, 'Zoom, waiting', 'Change into the interview clothes: collared shirt, tidy background, sit up. <b>No headphones visible</b> (use earbuds, or tuck the cable). Look just under the lens, where the interviewer\'s box would be. All silent; Matt calls each change quietly.', [
  ('BOTH', '(waiting, awake)', '20 s. Trying to look professional: straighten up, fix your collar, check the time, smile at nothing.'),
  ('MATT', '"Sleepy."', 'Said quietly. Then both: slow blinks, slumping, 15 s.'),
  ('MATT', '"Asleep."', 'Both: properly asleep, head back or on your hand, 20 s. Matt snores. (This is also the asleep photo.)'),
  ('gap', 2, 'stay asleep.'),
  ('MATT', '"Now."', 'Both: jolt awake as if the interviewer just joined. Sit up fast, fix your hair, big fake smile. Hold 3 s.'),
  ('gap', 5, 'settle back to asleep, then Matt says "Now" again. Do the jolt 3 times.')])
h += take(3, 'Zoom, the interview', 'Same clothes and seat as take 2. Matt reads the interviewer\'s lines in a flat, different voice while <b>looking down</b> (that bit of Matt\'s video isn\'t used, only the cue; take 8 films the interviewer properly). Answers go to the spot just under the lens. One full run, then a second run.', [
  (INT, '"Sorry, we\'re running out of time, so let\'s be quick."', 'Looking down, flat, in a hurry.'),
  ('gap', 2, 'Mandeep and Matt: polite nod, smile.'),
  (INT, '"How do you use AI in what you\'re building?"', 'Flat.'),
  ('gap', 1, ''),
  ('MANDEEP', '"We use it really well. We just got the $200 Claude Code subscription."', 'Polished, corporate, too confident. Proud of the $200.'),
  ('gap', 2, 'Matt: nod along, eyes to the lens.'),
  (INT, '"How do you two work together as a team?"', 'Flat.'),
  ('gap', 1, ''),
  ('MATT', '"Communication is everything for us."', 'Eyes up to the lens. Polished. Total lie.'),
  ('gap', 2, ''),
  (INT, '"And who looks after what?"', 'Flat.'),
  ('gap', 1, ''),
  ('MANDEEP', '"We both own our parts. Very accountable."', 'Straight face.'),
  ('gap', 2, ''),
  (INT, '"So tell us about Log."', 'Flat.'),
  ('gap', 1, ''),
  ('MATT', '"It reads every chat you\'ve got, so your AI knows what\'s actually going on."', 'A proper pitch. This is the product, sell it.'),
  ('gap', 1, ''),
  ('MANDEEP', '"We even use it on ourselves."', 'Proud.'),
  ('gap', 3, 'both: smiling too hard. From here no music in the edit, so the pauses are the joke.'),
  (INT, '"So... is it worth the money?"', 'Doubtful. Slow.'),
  ('gap', 2, 'both: frozen smiles.'),
  ('MANDEEP', '"Yeah, it\'s working really well."', 'Smiling too hard.'),
  ('gap', 1, ''),
  ('MATT', '"It won\'t do anything."', 'Blurts it out, still smiling.'),
  ('gap', 1, ''),
  ('MANDEEP', '"SHUT UP MATTHEW!"', 'Snap at Matt, full volume (lean back from the mic).'),
  ('gap', 1, 'Mandeep: instantly calm, hands out.'),
  ('MANDEEP', '"We\'re going through a \'transitionary period\' right now."', 'Calm, slow, hand gestures like a CEO.'),
  ('gap', 2, ''),
  (INT, '"Great. We\'ll be in touch."', 'Polite. Clearly a no.'),
  ('gap', 3, 'both: hold the smiles. Then 10 s of just listening and nodding, for cutaways.')])
h += take(4, 'Discord, the meltdown', 'Back in the hoodie, <b>headphones on and visible</b>. Room lights off, laptop screen at full brightness, so your face is lit by the screen. Phone a bit closer, face in the middle of the frame (the edit punches in). It builds: each line louder than the last.', [
  ('MANDEEP', '"Claude... reverse engineer this app."', 'Typing it as you say it. Hopeful.'),
  ('gap', 2, 'Mandeep: reading the reply on screen, face dropping.'),
  ('MANDEEP', '"Ummmmmm."', 'Lost.'),
  ('gap', 2, ''),
  ('MANDEEP', '"Claude, please do it."', 'Begging the screen.'),
  ('gap', 1, ''),
  ('MATT', '"JUST DO IT!"', 'Leaning into the camera, losing it. Lean back from the mic.'),
  ('gap', 1, ''),
  ('MANDEEP', '"Don\'t shout at it!"', 'At Matt, horrified.'),
  ('gap', 1, ''),
  ('MATT', '"I PAID $200 FOR IT!"', 'The loudest moment in the video. It also opens the video.'),
  ('gap', 1, 'Matt counts 3, 2, 1 on his fingers, silently.'),
  ('BOTH', '"CLAUDE!"', 'Together, as loud as you can.'),
  ('gap', 5, 'then do it all again: run 2 bigger, run 3 even bigger.')])
h += take(5, 'CLAUDE close-up', 'Same as take 4, but <b>Mandeep</b> moves the phone right in on his mouth (don\'t zoom). Matt films himself the same way.', [
  ('BOTH', '"CLAUDE!"', 'On Matt\'s silent finger count.'),
  ('gap', 3, ''),
  ('BOTH', '"CLAUDE!"', 'Again.'),
  ('gap', 3, ''),
  ('BOTH', '"CLAUDE!"', 'Last one, loudest.')])
h += take(6, 'Discord, the rejection', 'Hoodie, lights off, lit by the screen, like take 4. Open the rejection email on your screen so you\'re actually reading it. Phone back to normal distance.', [
  ('BOTH', '(reading the email)', '15 s dead silent. Devastated. Don\'t move, don\'t react big. Eyes on the screen.'),
  ('gap', 3, 'still frozen.'),
  ('MATT', '"...I don\'t give a fuck, to be honest."', 'After a long beat. Deadpan, to Mandeep. Not angry.'),
  ('gap', 3, 'Mandeep: tiny reaction.'),
  ('BOTH', '(reading again)', 'Phone closer this time, 10 s, for the tighter cuts.'),
  ('gap', 2, ''),
  ('MATT', '"...I don\'t give a fuck, to be honest."', 'Again, even flatter.')])
h += take(7, 'Voice only (Mandeep)', 'Camera can stay off. Mandeep, phone or mic a hand\'s width from your mouth.', [
  ('MANDEEP', '"Everyone says it\'s like..."', 'Casual, like it\'s obvious.'),
  ('gap', 1, 'the pause is in the line: it runs over two shots.'),
  ('MANDEEP', '"...super worth the money."', ''),
  ('gap', 3, 'then twice more.')])
h += take(8, 'Matt as the interviewer', '<b>Matt changes:</b> collared shirt in a different colour, no headphones, hair off your face, a different corner of the room that looks like an office (plain wall or a shelf). Face the camera straight on, lit evenly from the front, head fairly still, hands away from your face: that\'s what makes the face swap work. Eyes just under the lens. <b>Mandeep</b> reads his and Matt\'s answers quietly as cues so the timing is real (only the interviewer\'s video is used).', [
  (INT, '"Sorry, we\'re running out of time, so let\'s be quick."', 'Joins 47 minutes late and doesn\'t care. Busy.'),
  ('gap', 2, ''),
  (INT, '"How do you use AI in what you\'re building?"', 'Neutral.'),
  ('MANDEEP (cue)', 'We use it really well. We just got the $200 Claude Code subscription.', 'Quietly.'),
  ('gap', 1, 'interviewer: a small, unimpressed nod.'),
  (INT, '"How do you two work together as a team?"', 'Neutral.'),
  ('MANDEEP (cue)', 'Communication is everything for us.', ''),
  ('gap', 1, ''),
  (INT, '"And who looks after what?"', 'Neutral.'),
  ('MANDEEP (cue)', 'We both own our parts. Very accountable.', ''),
  ('gap', 1, ''),
  (INT, '"So tell us about Log."', 'Neutral.'),
  ('MANDEEP (cue)', 'It reads every chat... We even use it on ourselves.', ''),
  ('gap', 2, 'interviewer: glance at a watch.'),
  (INT, '"So... is it worth the money?"', 'Doubtful.'),
  ('MANDEEP (cue)', 'Yeah... It won\'t do anything... SHUT UP MATTHEW!... transitionary period.', 'Interviewer: deadpan through all of it, one slow blink.'),
  ('gap', 2, ''),
  (INT, '"Great. We\'ll be in touch."', 'Polite. Clearly a no.'),
  ('gap', 3, ''),
  (INT, '(listening)', '30 s: nodding, looking at the screen, checking a watch, writing a note.')])
h += '<h2>After the call (each on your own)</h2>' + p('Same steps for each take (roll, clap, gaps). These don\'t need the other person.')
h += '<h3>D: the invite (Matt)</h3>' + p('At the Mac with the YC email open in Gmail, room lights low so the screen lights your face. Camera tight on your face.')
h += shots([
  ('D1', MT, 'Reading, quietly.', [(MT, 'Thanks for applying to Y Combinator...')], '3'),
  ('D2', MT, 'Reading, slowing down.', [(MT, '...invite you to an interview.')], '3'),
  ('D3', MT, 'A slow grin.', [(MT, 'No way.')], '3'),
  ('D4', MT, 'Grabbing the phone off the desk.', [(MT, 'Mandeep. MANDEEP.')], '3')])

h += '<h3>Claude\'s voice (no recording)</h3>' + p('"As a large language model, I\'m unable to fulfill this request." is a text-to-speech voice, not one of us.')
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
h += '<h3>E: the explainer (Part 2)</h3>' + p('Most of the explainer plays over the 3D shots, so most of it is <b>voice only</b>. Only the lines below are on camera. Shot numbers and lengths are the reel\'s (the "SHOT n" in Part 2): try to fit each line inside its length.')
for who, name in ((MT, 'Matt'), (MD, 'Mandeep')):
    h += f'<h4>{name}: to camera</h4>' + p('Chest up, plain background, eyes into the lens, the same outfit for every line. Leave a little space on one side for the name card.')
    h += shots([(r[0], who, r[2], [(who, t) for _, t in r[3]], '3') for r in block(cam[who], 'E', 'One take for the whole shot.')])
    h += f'<h4>{name}: voice only</h4>' + p('Phone a hand\'s width from your mouth, in a wardrobe full of clothes or under a duvet (it kills the echo). No camera needed.')
    h += shots([(r[0], who, r[2], [(who, t) for _, t in r[3]], '3') for r in block(vo[who], 'V', 'Clear and even.')])
h += '<h2>Making the interviewer (Matt, in the edit)</h2>' + p('From take 8. <b>Never a real person\'s face</b> (not Garry Tan, no one from YC): a made-up person.') + ol([
  'Generate a made-up person in Higgsfield from a text prompt (for example "investor in his 40s, plain office, webcam"), not from a photo of anyone real.',
  'Face swap take 8 onto it in Higgsfield. Check every line: the mouth has to match the words.',
  'Change the voice: run take 8\'s Soundcraft audio through a voice changer (ElevenLabs Speech to Speech) into a stock voice, not a clone of anyone.',
  'Put it in the Zoom box that\'s already built and cut each question in before its answer from take 3.'])
h += '<h2>After</h2>' + ol(['Stop every recording. Don\'t send the clips over Discord or WhatsApp (they get compressed).',
  'Upload the originals to the shared Drive folder, one folder per person, with the voice memos next to them. Name each file person_shot_take, for example mandeep_A4_take2.mp4. Keep the bad takes too.',
  'Write down the best take of each shot in the Done column (for example "A4 take 2").',
  'Matt drops them into the FACE and interview comps in Effectcraft; the claps line up the cameras and the sound.'])
open(sys.argv[1], 'w', encoding='utf-8').write(h)
print(sum(len(v) for v in cam.values()), 'to camera,', sum(len(v) for v in vo.values()), 'voice only,', h.count('<tr>') - h.count('<table'), 'shots,', len(h) // 1024, 'KB')
