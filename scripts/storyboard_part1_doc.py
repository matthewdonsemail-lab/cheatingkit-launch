# Part 1's storyboard from "Cutaway 2" to the reveal, now that those shots are built in Effectcraft (DMS 1-3, LOG SEARCH,
# REJECT, REVEAL · master): Part 1's table layout, with stills from storyboard_part1/new (rendered from the open project).
# The interview rows keep their pictures (passed in as files). Writes the HTML that replaces the doc from the Cutaway 2
# heading to the end, so Part 2 (storyboard_part2/part2_doc.html) follows it unchanged.
# usage: storyboard_part1_doc.py IV0 IV1 IV2 OUT.html
import base64, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NEW = os.path.join(ROOT, 'storyboard_part1', 'new')
IV = sys.argv[1:4]
def jpg(src):
    if not os.path.isabs(src): src = os.path.join(NEW, src + '.png')
    out = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-vf', 'scale=600:-2', '-q:v', '5', '-f', 'mjpeg', '-'], capture_output=True).stdout
    assert out, src
    return 'data:image/jpeg;base64,' + base64.b64encode(out).decode()
esc = lambda x: x.replace('&', '&amp;').replace('<', '&lt;').replace('"', '&quot;')
F = 'font-family:Arial;'
LAB = f'<p style="padding:9pt 0;margin:0"><span style="{F}color:#888888;font-size:9pt">%s</span></p>'
P = f'<p style="padding:11pt 0 0;margin:0"><span style="{F}color:#000000;font-size:10.5pt">%s</span></p>'
B = f'<p style="padding:11pt 0 0;margin:0"><span style="{F}font-size:10.5pt;font-weight:700">%s</span><span style="{F}font-size:10.5pt">%s</span></p>'
I = f'<p style="padding:11pt 0 11pt;margin:0"><span style="{F}font-size:10.5pt;font-style:italic">%s</span></p>'
TD = 'style="border:1pt solid #cccccc;padding:5pt;vertical-align:top;width:236.6pt"'
H2 = lambda s: f'<h2>{esc(s)}</h2>'
def row(img, label, desc, cam, spoken=(), sound=''):
    return (f'<tr><td {TD}><p style="margin:0"><img src="{jpg(img)}" width="300" height="169"></p></td><td {TD}>' + LAB % esc(label) + P % esc(desc)
            + B % ('Camera:', ' ' + esc(cam)) + ''.join(B % (esc(w) + ': ', esc(x)) for w, x in spoken) + (I % esc(sound) if sound else '') + '</td></tr>')
table = lambda rows: '<table style="border-collapse:collapse">' + ''.join(rows) + '</table>'
MD, MT, MA = 'MANDEEP', 'MATT', 'INTERVIEWER'
h = H2('Cutaway 2: our real DMs') + P % 'Discord, one message per beat, like the YC email cuts. DMS 1 · master and DMS 2 · master: our real messages land on the Discord window on Matt\'s desktop.'
h += table([
  row('dms1_0', 'DMS 1 · master, 0 to 1.1 s', 'Discord open on Matt\'s desktop, our DM with Mandeep.', 'Wide on the window, slow push.'),
  row('dms1_1', 'DMS 1 · master, 1.1 to 2.15 s', 'Mandeep\'s first message lands.', 'Exposure cut into a macro on the message, drifting along it.', [(MD, 'why is my claude usage so high')], 'Discord message sound.'),
  row('dms1_2', 'DMS 1 · master, 2.15 to 3.2 s', 'The next one lands under it.', 'Cut, a little tighter, drifting the other way.', [(MD, 'have u been using a lot of it inside buzz')], 'Message sound.'),
  row('dms1_3', 'DMS 1 · master, 3.2 to 4.25 s', 'Matt\'s reply.', 'Cut, tighter.', [(MT, 'no one is using ur buzz')], 'Message sound.'),
  row('dms1_4', 'DMS 1 · master, 4.25 to 6.7 s', 'Mandeep\'s answer, held.', 'Cut, tightest, slow drift.', [(MD, 'i gave u ai AND U ran out of it')], 'Message sound.'),
  row(IV[0], 'Interview (still to film)', 'Back on Zoom.', 'Cut wide.', [(MA, 'And who looks after what?'), (MD, 'We both own our parts. Very accountable.')]),
  row('dms2_1', 'DMS 2 · master, 1.1 to 2.15 s', 'More real DMs, the same window later in the day.', 'Same macro cuts.', [(MD, 'They worked before I don\'t know how I broke them')], 'Message sound.'),
  row('dms2_2', 'DMS 2 · master, 2.15 to 3.2 s', 'Matt\'s reply.', 'Cut, tighter.', [(MT, 'no rush!')], 'Message sound.'),
  row('dms2_3', 'DMS 2 · master, 3.2 to 5.65 s', 'Mandeep, held.', 'Cut, tightest, slow drift.', [(MD, 'Yeah so convex is down because we got the rage limit')], 'Message sound.')])
h += H2('Cutaway 3: Log on ourselves') + P % 'LOG SEARCH · master. Log searching our own chats in the terminal and pulling up the DMs we just saw. The results are Log\'s real output for this search, cut to three hits. It works as a joke and doubles as the product demo.'
h += table([
  row(IV[1], 'Interview (still to film)', 'The interviewer, then the two of you.', 'Close on each box.', [(MA, 'So tell us about Log.'), (MT, 'It reads every chat you\'ve got, so your AI knows what\'s actually going on.'), (MD, 'We even use it on ourselves.')]),
  row('log_0', 'LOG SEARCH · master, 0 to 0.9 s', 'The Terminal open on Matt\'s desktop.', 'Wide on the window, pushing in.'),
  row('log_1', 'LOG SEARCH · master, 0.9 to 3.4 s', 'Matt types log search "claude usage so high" and hits enter. "searching keyword + meaning ..."', 'Exposure cut into a macro sliding with the caret.', (), 'Typing, then enter.'),
  row('log_2', 'LOG SEARCH · master, 3.4 to 4.3 s', 'The hits stream in a line at a time. Hit 1: our DM, "why is my claude usage so high" in green.', 'Exposure cut, macro on the results as they come in.', (), 'A tick on every line.'),
  row('log_3', 'LOG SEARCH · master, 4.3 to 4.6 s', 'The matched line.', 'Hard cut, tight on it.'),
  row('log_4', 'LOG SEARCH · master, 4.6 to 5.1 s', 'Hit 2: "no one is using ur buzz", the same DMs we just saw.', 'Cut, macro on the reply lines.'),
  row('log_5', 'LOG SEARCH · master, 5.1 to 8 s', 'All three hits up.', 'Pull back wide on the terminal, slow push.')])
h += H2('The last question') + P % 'Interview (still to film).'
h += table([row(IV[2], 'Interview (still to film)', 'Both of you smiling too hard.', 'Hold wide, no music. Cut to whoever is talking.',
  [(MA, 'So... is it worth the money?'), (MD, 'Yeah, it\'s working really well.'), (MT, 'It won\'t do anything.'), (MD, 'SHUT UP MATTHEW! (calm, hand gestures) We\'re going through a "transitionary period" right now.'), (MA, 'Great. We\'ll be in touch.')], 'Cut to the explainer.')])
h += H2('7. The rejection (the tension riser)') + P % 'A few days after the interview. Same look as the invite, but this time it is the rejection, built as a slow burn into the reveal. DMS 3 · master, then REJECT · master. The email is the invite\'s Gmail with the rejection in it.'
h += table([
  row('dms3_1', 'DMS 3 · master, 1.1 to 2.15 s', 'Matt messages Mandeep on Discord, Monday morning.', 'Macro on each message as it lands, like the cutaways.', [(MT, 'Yo Mandy, we got a response after the interview.')], 'Message sound.'),
  row('dms3_2', 'DMS 3 · master, 2.15 to 3.2 s', 'The next one under it.', 'Cut, tighter.', [(MT, 'We definitely didn’t get in.')], 'Message sound.'),
  row('dms3_3', 'DMS 3 · master, 3.2 to 4.25 s', 'Mandeep\'s reply.', 'Cut, tighter.', [(MD, 'Yeah... probably not.')], 'Message sound.'),
  row('dms3_4', 'DMS 3 · master, 4.25 to 6.7 s', 'Matt\'s, held.', 'Cut, tightest, slow drift.', [(MT, 'Want to get on a call and open it together?')], 'Message sound.'),
  row('rej_0', 'REJECT · master, 0 to 3.2 s', 'Both of us on the Discord call, Matt\'s screen shared: Gmail open on the email from Y Combinator.', 'Slow zoom into the call, then into the shared screen.', (), 'A low riser starts underneath.'),
  row('rej_1', 'REJECT · master, 3.2 to 4.7 s', 'The email.', 'Exposure cut into a macro on the line, on the beat of the riser.', [('EMAIL', 'Unfortunately, you were not accepted.')], 'The riser climbs.'),
  row('rej_2', 'REJECT · master, 4.7 to 5.9 s', 'The next line.', 'Hard cut, tighter.', [('EMAIL', 'We’re unable to tell you why.')], 'The riser climbs.'),
  row('rej_3', 'REJECT · master, 5.9 to 7.9 s', 'Our faces, lit by the email, with it reflected on us. Dead silent.', 'Cuts between the two of us, each closer: Matt, Mandeep, Matt, Mandeep.', (), 'The riser peaks. Then it drops.'),
  row('rej_4', 'REJECT · master, 7.9 to 10.2 s', 'Matt.', 'Exposure cut, slow pull back.', [(MT, '...I don’t give a fuck, to be honest.')], 'Silence.')])
h += H2('8. The reveal: CheatingKit') + P % 'REVEAL · master. The riser drops straight into a cinematic logo reveal, in the website’s style: the site\'s own wordmark (OpenTUI Mono Bold, paper on ink), its green square and its hero title. This is the turn out of the skit and into the real thing.'
h += table([
  row('rev_0', 'REVEAL · master, 0 to 1.75 s', 'Black. The wordmark builds letter by letter out of 1-bit glyph tiles, scrambling before each letter lands; glyphs flicker round it.', 'Locked off, straight on.', (), 'Glitchy ticks as the letters land.'),
  row('rev_1', 'REVEAL · master, 1.75 to 2.45 s', 'cheatingkit, with the site\'s green square. The glyphs clear.', 'Exposure flash and a jolt on the hit.', (), 'One hard musical hit.'),
  row('rev_2', 'REVEAL · master, 2.45 to 4.9 s', 'The wordmark steps up and shrinks; the title rises in under it.', 'Locked off.', [('TITLE', 'Stop your subscriptions from saying no.')]),
  row('rev_3', 'REVEAL · master, 4.9 to 7.2 s', 'The wordmark across the whole width, as in the site\'s footer.', 'Hard cut with an exposure flash, slow push.', [('TITLE', 'CheatingKit')], 'Into the explainer.')])
h += open(os.path.join(ROOT, 'storyboard_part2', 'part2_doc.html'), encoding='utf-8').read()
open(sys.argv[4], 'w', encoding='utf-8').write(h)
print(h.count('<tr>'), 'rows,', h.count('<img'), 'pictures,', len(h) // 1024, 'KB')
