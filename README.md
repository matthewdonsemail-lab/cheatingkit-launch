# CheatingKit launch video

The whole launch film as code: Part 1 (the skit) and Part 2 (the explainer) on one timeline, built in `expo3d/`
(Three.js, Canvas 2D, WebGPU, Log's liquid-glass cards). Every asset the film uses is here or in the
[`media` release](https://github.com/matthewdonsemail-lab/cheatingkit-launch/releases/tag/media).

## Watch it, scrub it

```sh
bash fetch_media.sh          # the footage and clips (4.2 GB) into the paths media_manifest.txt lists
cd expo3d && npm ci && npm run dev
# open http://127.0.0.1:5190/part1.html   (space play/pause, , . a frame, arrows a shot, ?t=<seconds> opens at a time)
```

## Render it, upscale the footage (any Linux GPU box)

```sh
git clone https://github.com/matthewdonsemail-lab/cheatingkit-launch && cd cheatingkit-launch
bash run_on_box.sh           # deps, media, Real-ESRGAN upscale of the camera footage, then film.mp4
```

- **Upscale**: `expo3d/tools/upscale/upscale.py`. Real-ESRGAN (`realesrgan-x4plus`, always 4x then Lanczos to 1920x1080)
  only on the ranges the film shows (`used_ranges.json`, 561.7 s across 20 takes); every other frame Lanczos, so each file
  stays frame-exact. Output `footage/upscaled/`; the film plays it with `part1.html?upscaled=1`.
- **Render**: `expo3d/tools/render.mjs`. Headless Chrome at 1920x1080: the mix recorded once in real time, then every frame
  sought exactly (overlays included) and captured, split across workers, muxed by ffmpeg. About 2 s a frame on a laptop iGPU.
- **Interviewer swap** (Openjutsu, MiniMax H3): `expo3d/tools/openjutsu/` (`box_setup.sh`, then `swap.py`); the clips to
  swap are cut by the film's own ranges.

## Part 2, scene by scene

One frame from each step of Part 2 (5:02.2), taken from the film itself: `part1.html?export=1`, each frame drawn exactly
with `window.__frame(t)` 45% of the way into its step, captions included, with its lines from [the script](docs/part2-script.md).
Times are from the start of Part 2. Shots are the expo3d shots (numbers as in the script).

#### 1. It doesn't matter (the journey) · Matt

<img src="docs/frames/film/17.jpg" width="640" alt="Matt on camera">

**0:00.0 · Matt on camera**

> **MATT:** So we didn't get in. And honestly, it doesn't matter. We're not the first people to get rejected and we won't be the last.  
> **MATT:** The point was never the funding. The point is building something worth building.  
> **MATT:** We built our own open-source tool, Log. And the whole time we were building it, the model kept saying no. For no reason.  
> **MATT:** It said no so much that we're kind of the right people to talk about it.  

#### 2. What we noticed (CheatingKit) · Matt, Mandeep on the gate

<img src="docs/frames/film/18.jpg" width="640" alt="shot 01 · the session forgets">

**0:34.1 · shot 01 · the session forgets**

> **MATT:** Every new session, the agent forgets what you were building. The goal, your corrections, why you're allowed to do it. Gone. So "continue" gets refused.  

<img src="docs/frames/film/19.jpg" width="640" alt="shot 02 · capture">

**0:45.3 · shot 02 · capture**

> **MATT:** We noticed something. If you give the model back the context it lost, it does the work it was refusing.  

<img src="docs/frames/film/20.jpg" width="640" alt="shot 03 · context restored">

**0:52.7 · shot 03 · context restored**

> **MATT:** So we built a system that does that automatically. It reads your own history, finds the earlier goal and your corrections, and hands them back with your prompt. Your words, unchanged.  
> **MATT:** And to crunch all that history we run it through SubQ Savant under the hood. It reads up to 4 million tokens in one go, so it sees your whole history at once instead of guessing from a few snippets.  

<img src="docs/frames/film/21.jpg" width="640" alt="shot 06 · with context it answers">

**1:20.9 · shot 06 · with context it answers**

> **MATT:** With the context back, the model can help.  

<img src="docs/frames/film/22.jpg" width="640" alt="shot 04 · the gate">

**1:30.2 · shot 04 · the gate**

> **MANDEEP:** Before anything gets sent, a local gate checks it's in scope. If it isn't yours to test, it doesn't go.  

<img src="docs/frames/film/23.jpg" width="640" alt="shot 05 · local models">

**1:37.1 · shot 05 · local models**

> **MATT:** The gate and the search index run on two small models on your own machine. No GPU.  

#### 2b. What it's based on · Matt and Mandeep

**1:43.1 · Matt on camera**

> **MATT:** And this isn't us guessing. There's research on exactly this.  

**1:48.1 · shot pap**

> **MANDEEP:** XSTest measured it. Models turn down safe prompts that only look unsafe. Every security question looks unsafe.  
> **MATT:** POSIX showed that just the wording and format of a prompt change what the model gives you back.  
> **MANDEEP:** Beyond Over-Refusal looked at whole conversations. What you said earlier changes whether a safe request gets refused.  
> **MATT:** And retrieval that follows what you meant across the conversation, not just your last message. That's how CheatingKit finds your earlier goal.  

**2:17.7 · Matt on camera**

> **MATT:** Those papers measure the problem. They don't test CheatingKit. That's what we built it for.  

#### 3. Why us · Mandeep, then Matt

**2:24.2 · Mandeep on camera**

> **MANDEEP:** We got good at reverse engineering. Social media clients, then getting the agent to call those APIs like they were tools.  

**2:32.2 · shot 08**

> **MATT:** We run an agency and everything we make is open source and free.  

**2:38.0 · Mandeep on camera**

> **MANDEEP:** We hit this problem every day. So other people are hitting it too.  

#### 4. The proof (CyberKit) · Mandeep, with Matt on the rejection

<img src="docs/frames/shots/10.jpg" width="640" alt="shot 10 · findings: 238, fund logos">

**2:42.4 · shot 10 · findings: 238, fund logos**

> **MATT:** So we turned the same system on real targets. Including companies backed by the fund that rejected us.  

**2:49.8 · shot 18**

> **MANDEEP:** We reverse engineered the apps venture-backed companies actually ship. And the keys were inside.  

<img src="docs/frames/shots/10.jpg" width="640" alt="shot 10 · findings: 238, fund logos">

**2:56.8 · shot 10 · findings: 238, fund logos**

> **MANDEEP:** Across 54 apps we found 238 exposed secrets in 20 of them.  

**3:04.7 · shot 15**

> **MANDEEP:** Database keys, storage tokens, AI keys, CI tokens.  

**3:13.5 · shot 14**

> **MANDEEP:** We're showing you that we found them. We're not showing you how, and we're not naming anyone.  

**3:21.5 · Mandeep on camera**

> **MANDEEP:** That goes to the teams who can fix it.  

#### 5. Good offence is good defence · Mandeep

**3:24.0 · Mandeep on camera**

> **MANDEEP:** Good offence is good defence.  

<img src="docs/frames/shots/11.jpg" width="640" alt="shot 11 · the weak cell lights green">

**3:27.4 · shot 11 · the weak cell lights green**

> **MANDEEP:** A model that says no stops you finding the real problems in your own systems.  

**3:36.1 · Mandeep on camera**

> **MANDEEP:** And the people cheating the system can already hurt you more than you can defend. This lets you do the things the model says you can't. For good.  

#### 6. The stakes · Matt sets it up, Mandeep from the front line

**3:45.9 · shot 18**

> **MATT:** In December, a wave of attacks hit Australian companies. Woolworths, about 14 million customers. Australia Post, about 5 million.  

**3:58.1 · shot 16**

> **MANDEEP:** Australia's own intelligence agency said attackers are using AI to get in within minutes. Canada's Cyber Centre said the same: what used to take weeks now takes minutes.  

**4:11.7 · Mandeep on camera**

> **MANDEEP:** I work for the government here in Canada. I see it on the front line.  
> **MANDEEP:** Systems that used to be unbreakable are becoming breakable, because more people have these models.  

#### 7. How we work · Matt, then Mandeep

**4:22.7 · Matt on camera**

> **MATT:** We're not a SaaS. We're a boutique service, and we work with venture-backed companies, because they're who's getting targeted.  

<img src="docs/frames/shots/07.jpg" width="640" alt="shot 07 · the report">

**4:29.7 · shot 07 · the report**

> **MATT:** You get a report confirmed on your own product, most serious first, with how to fix each one.  

**4:36.3 · Mandeep on camera**

> **MANDEEP:** And we open-source the framework that makes the frontier model stop saying no.  

#### 8. The name, and the close · Matt

**4:41.1 · Matt on camera**

> **MATT:** It's cheating. The same cheats used against you, turned around to defend you.  
> **MATT:** You've already paid the $200. Now get the work out of it.  

**4:50.8 · Title**

> **TITLE:** CheatingKit · stop your subscriptions from saying no.  

### The exposition shots

The rendered shots (`footage/expo3d/<shot>.mp4`, `node expo3d/capture.mjs`), each at 20%, 50% and 80% of its length,
so the strip shows the animation moving. Shots not in the current cut are marked spare.

**01 · the session forgets**

<img src="docs/frames/shots/01.jpg" alt="shot 01">

**01b · orbit: the refused question, details added** (spare, not in the cut)

<img src="docs/frames/shots/01b.jpg" alt="shot 01b">

**02 · capture**

<img src="docs/frames/shots/02.jpg" alt="shot 02">

**03 · context restored**

<img src="docs/frames/shots/03.jpg" alt="shot 03">

**04 · the gate**

<img src="docs/frames/shots/04.jpg" alt="shot 04">

**05 · local models**

<img src="docs/frames/shots/05.jpg" alt="shot 05">

**06 · with context it answers**

<img src="docs/frames/shots/06.jpg" alt="shot 06">

**07 · the report**

<img src="docs/frames/shots/07.jpg" alt="shot 07">

**09 · lock: what we keep private** (spare, not in the cut)

<img src="docs/frames/shots/09.jpg" alt="shot 09">

**10 · findings: 238, fund logos**

<img src="docs/frames/shots/10.jpg" alt="shot 10">

**10s · scan: 238 secrets, 54 apps** (spare, not in the cut)

<img src="docs/frames/shots/10s.jpg" alt="shot 10s">

**11 · the weak cell lights green**

<img src="docs/frames/shots/11.jpg" alt="shot 11">

**12 · orbit** (spare, not in the cut)

<img src="docs/frames/shots/12.jpg" alt="shot 12">

**17 · SECRETS (spare cutaway)** (spare, not in the cut)

<img src="docs/frames/shots/17.jpg" alt="shot 17">

## Layout

| Path | What |
|---|---|
| `expo3d/src/part1/` | the film: engine, player, scenes (`scenes/*.js`), takes and timings (`takes.js`) |
| `expo3d/src/logkit/` | the Log cutaway (Log's map-app cards in liquid glass) |
| `expo3d/public/` | sounds, lines, fonts, cards, Part 2's data |
| `assets/` | logos, team photos, the macOS look (wallpaper, icons, window plates) |
| `footage/` | camera footage, from the release (`fetch_media.sh`) |
| `expo3d/vendor/` | PuruVJ/macos-web and Renovamen/playground-macos (MIT), vendored |
