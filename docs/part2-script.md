# CheatingKit launch video · Part 2 script: why we built it

Picks up straight out of the skit (the rejection, "I don't give a fuck", the CheatingKit reveal). Every line is spoken by
Matt or Mandeep, either on camera or over a shot. Who speaks follows who knows it:
- **Matt:** the journey, Log and CheatingKit (he built them), the business, the close.
- **Mandeep:** reverse engineering, the security findings, the gate's scope check, offence and defence, the front line.

Lines follow Matt's outline (HANDOFF-explainer.md); facts from reference/news/sources.md and CyberKit's data/cyberkit.db.
Shots are the expo3d shots (footage/expo3d/<shot>.mp4).

Rules this script keeps: we show THAT we found issues, never HOW; no company names; never "live" keys (nothing proves a key
works); CheatingKit restores lost context for legitimate work and can't promise a provider won't refuse.

## Who is over which shot

| Shot | Speaker | Section |
|---|---|---|
| intro (reveal, Matt's lower third and profiler) | Matt | 1 |
| 01 the session forgets | Matt | 2 |
| 02 capture | Matt | 2 |
| 03 context restored (and the SubQ Savant line) | Matt | 2 |
| 06 with context it answers | Matt | 2 |
| 04 the gate | Mandeep | 2 |
| 05 local models | Matt | 2 |
| paper cards: XSTest, Beyond Over-Refusal | Mandeep | 2b |
| paper cards: POSIX, contextual retrieval | Matt | 2b |
| intro (wipe to Mandeep, his lower third and profiler) | Mandeep | 3 |
| 08 the team | Matt | 3 |
| 18 the keys ship inside (server room) | Mandeep | 4 |
| 10 findings: 238 mosaic, fund logos | Mandeep | 4 |
| 15 platforms | Mandeep | 4 |
| 14 rings: name held back | Mandeep | 4 |
| 11 the weak cell lights green | Mandeep | 5 |
| 18 act 1: the attacks | Matt | 6 |
| 16 news montage | Mandeep | 6 |
| 07 the report | Matt | 7 |
| 17 SECRETS (spare cutaway) | Mandeep | 4 or 5 |

---

## 1. It doesn't matter (the journey) · Matt

ON SCREEN: intro (transition into Matt, lower third "Matthew Don", profiler), then Matt on camera.

**MATT:** So we didn't get in. And honestly, it doesn't matter. We're not the first people to get rejected and we won't be the last.

**MATT:** The point was never the funding. The point is building something worth building.

**MATT:** We built our own open-source tool, Log. And the whole time we were building it, the model kept saying no. For no reason.

**MATT:** It said no so much that we're kind of the right people to talk about it.

## 2. What we noticed (CheatingKit) · Matt, Mandeep on the gate

**MATT (over 01):** Every new session, the agent forgets what you were building. The goal, your corrections, why you're allowed to do it. Gone. So "continue" gets refused.

**MATT (over 02):** We noticed something. If you give the model back the context it lost, it does the work it was refusing.

**MATT (over 03):** So we built a system that does that automatically. It reads your own history, finds the earlier goal and your corrections, and hands them back with your prompt. Your words, unchanged.

**MATT (over 03):** And to crunch all that history we run it through SubQ Savant under the hood. It reads up to 4 million tokens in one go, so it sees your whole history at once instead of guessing from a few snippets.

**MATT (over 06):** With the context back, the model can help.

**MANDEEP (over 04):** Before anything gets sent, a local gate checks it's in scope. If it isn't yours to test, it doesn't go.

**MATT (over 05):** The gate and the search index run on two small models on your own machine. No GPU.

**MATT (on camera):** That's CheatingKit.

## 2b. What it's based on · Matt and Mandeep

The four papers on the CheatingKit site (docs, "Research basis"). They measure the problem; they don't test CheatingKit,
and the script says so.

ON SCREEN: new shot needed, a paper card for each (title and arXiv number in ctOS type), cut on each line.

**MATT (on camera):** And this isn't us guessing. There's research on exactly this.

**MANDEEP (over the XSTest card, arXiv 2308.01263):** XSTest measured it. Models turn down safe prompts that only look unsafe. Every security question looks unsafe.

**MATT (over the POSIX card, arXiv 2410.02185):** POSIX showed that just the wording and format of a prompt change what the model gives you back.

**MANDEEP (over the Beyond Over-Refusal card, arXiv 2510.08158):** Beyond Over-Refusal looked at whole conversations. What you said earlier changes whether a safe request gets refused.

**MATT (over the contextual retrieval card, arXiv 2509.19700):** And retrieval that follows what you meant across the conversation, not just your last message. That's how CheatingKit finds your earlier goal.

**MATT (on camera):** Those papers measure the problem. They don't test CheatingKit. That's what we built it for.

## 3. Why us · Mandeep, then Matt

ON SCREEN: wipe to Mandeep (lower third "Mandeep Singh", profiler), Mandeep on camera, then 08 under Matt.

**MANDEEP (on camera):** We got good at reverse engineering. Social media clients, then getting the agent to call those APIs like they were tools.

**MATT (over 08):** We run an agency and everything we make is open source and free.

**MANDEEP (on camera):** We hit this problem every day. So other people are hitting it too.

## 4. The proof (CyberKit) · Mandeep, with Matt on the rejection

**MATT (on camera):** So we turned the same system on real targets. Including companies backed by the fund that rejected us.

**MANDEEP (over 18, the server room):** We reverse engineered the apps venture-backed companies actually ship. And the keys were inside.

**MANDEEP (over 10):** Across 54 apps we found 238 exposed secrets in 20 of them.

**MANDEEP (over 15):** Database keys, storage tokens, AI keys, CI tokens.

**MANDEEP (over 14):** We're showing you that we found them. We're not showing you how, and we're not naming anyone.

**MANDEEP (on camera):** That goes to the teams who can fix it.

## 5. Good offence is good defence · Mandeep

**MANDEEP (on camera):** Good offence is good defence.

**MANDEEP (over 11):** A model that says no stops you finding the real problems in your own systems.

**MANDEEP (on camera):** And the people cheating the system can already hurt you more than you can defend. This lets you do the things the model says you can't. For good.

## 6. The stakes · Matt sets it up, Mandeep from the front line

**MATT (over 18, act 1):** In December, a wave of attacks hit Australian companies. Woolworths, about 14 million customers. Australia Post, about 5 million.

**MANDEEP (over 16):** Australia's own intelligence agency said attackers are using AI to get in within minutes. Canada's Cyber Centre said the same: what used to take weeks now takes minutes.

**MANDEEP (on camera):** I work for the government here in Canada. I see it on the front line.

**MANDEEP (on camera):** Systems that used to be unbreakable are becoming breakable, because more people have these models.

## 7. How we work · Matt, then Mandeep

**MATT (on camera):** We're not a SaaS. We're a boutique service, and we work with venture-backed companies, because they're who's getting targeted.

**MATT (over 07):** You get a report confirmed on your own product, most serious first, with how to fix each one.

**MANDEEP (on camera):** And we open-source the framework that makes the frontier model stop saying no.

## 8. The name, and the close · Matt

**MATT (on camera):** It's cheating. The same cheats used against you, turned around to defend you.

**MATT (on camera):** You've already paid the $200. Now get the work out of it.

**TITLE:** CheatingKit · stop your subscriptions from saying no.

