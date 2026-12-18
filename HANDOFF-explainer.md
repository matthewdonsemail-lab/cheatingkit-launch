# Handoff: CheatingKit launch video — Part 2 (the explainer)

Paste this into a new session to resume. Part 1 (the funny skit) is already storyboarded and built; this handoff is only about **Part 2, the explainer**.

## Where everything already is

- **Storyboard / script (Google Doc):** "The Cheating Kit: launch video storyboard" — https://docs.google.com/document/d/1rtEeRUhRA_2GlpC-O4IsHaqvh7fGB4NDody1W3Mi1Hs/edit (shared with Mandeep). Part 1 skit is in order; Part 2 explainer is drafted at the bottom and needs the rewrite below.
- **CheatingKit website (our already-made design):** the `CheatingKit-frontend` repo (React + Vite, branch `redesign/hedra-layout`). It lives in a session-scoped scratch folder, so at the start of the new session give the assistant the absolute path again (it was under `...\scratch-workspaces\...\CheatingKit-frontend`). The sections and copy are real:
  - Landing sections in `src/components/` (Contacted, WorkFeatures, Compare, OpenSource, VaultScene, FundLogos, Founders) and visuals in `src/components/visuals/` (Bento, BinaryExplorer, Engagement, JobChart, ModelChart, ReportView).
  - Copy in `src/data/team.js` (landing) and `src/data/product.js` (the CheatingKit product page).
  - The real product docs in `src/components/docs/content/*.mdx` (intro, how-it-works, context-pipeline, gate, models). Read these for the mechanism.
  - Style in `src/site.css`: near-black #0c0c0c, paper #fafafa, one accent green #54d483, mono display type, ordered dither.
- **CyberKit repo** (`C:\Users\0\.buzz\REPOS\CyberKit`): the real security data used only as the demonstration (figures live in `data/cyberkit.db`).
- **Effectcraft project:** `C:\Users\0\Videos\launch\relate\claudeCode\claudeCode.ecproj` (open it with `effectcraft.exe --control 9877 <project>` and drive it with `effectcraft-cli.exe --bridge 9877`).

## The key framing (don't get this wrong again)

- **CheatingKit is THE PRODUCT** — the CLI (`ck`) that gives coding agents memory so they get past refusals on *legitimate* work. It reads your own local Claude Code / Codex / Hermes history, finds the earlier goal + your later corrections + past warnings, and hands them to the agent with each new prompt (with message IDs, bounded, your words unchanged), plus an optional local gate that checks scope before anything is sent. Two small local models, no GPU. Built on Morluto's Reverse Engineer Anything.
- **CyberKit is only the DEMONSTRATION** — proof of what you can do once the model stops refusing legitimate security work. Shown as responsible disclosure: we show THAT we found issues, never HOW, and never name companies.

## What to do

**Use the design we already made — do not rebuild the website in Effectcraft.** Take the sections and visuals that already exist on the CheatingKit site (the components and `visuals/` listed above) and use those as the exposition shots: screen-record / export the real site sections, or drop them in directly. Same look, because it *is* the site.

**Rewrite Part 2 of the storyboard** so it is the product explanation, told by **Matt and Mandeep cutting between those exposition shots**, driven by the long dictation (below). Drop any "who we are" intro — Part 1 already covered that.

## The outline I was describing (use my dictation as the voiceover)

It picks up straight out of the skit (rejection → "I don't give a fuck" → the cinematic CheatingKit reveal, "stop your subscriptions from saying no"), then:

1. **It doesn't matter / the journey.** We didn't get in, it doesn't matter, we're not the first or last. The point is building something worthwhile. We beat the system while building our own open-source tool, Log — and the whole time the model kept saying no for no reason. Because it says no so much, we're placed to talk about it.
2. **The product — CheatingKit — explained over the exposition shots.** We noticed we could get the model to do the work it was refusing by giving it the context it had lost. So we made an automated system that restores that context (and can rewrite the wording) before it reaches the model. This is the SubQ competition tool. Cut between the site's own scenes (how it works, recall, context, the gate, the local models) while we narrate what each does.
3. **Why us.** We got good at reverse engineering — social media clients, making the agent call social APIs like a tool. We run an agency, everything open source and free. We hit this problem, so others do too.
4. **The demonstration (CyberKit).** We turned the same system on real targets: reverse engineering and finding security issues in VC-backed companies, including the fund that rejected us. We found live exposed keys. We show THAT, not HOW, and don't name them — that restraint is the point.
5. **The philosophy.** Good offence = good defence. A model that says no stops you finding the real problems in your own systems. The people cheating the system can already hurt you more than you can defend. This lets you do the things the model says you can't — for good.
6. **The stakes (serious, direct-to-camera + yt-dlp footage).** Recent CVEs, agent swarms, foreign actors attacking Western systems (Ireland, UK, Canada). Mandeep works for the government in Merritt, BC and sees it on the front line. Unbreakable systems becoming breakable as more people get these models.
7. **The model.** Not a SaaS — a boutique service, aimed at VC-backed companies (the main targets). We open-source the framework that makes the frontier model stop saying no.
8. **The name / close.** It's cheating — the same cheats used against you, turned to defence. "You've already paid the $200. Now get the work out of it." → CheatingKit — stop your subscriptions from saying no.

Format: a mix of full-frame direct-to-camera (Matt, and Mandeep) and the existing site sections as animated exposition. Keep the voiceover honest to the real docs (it restores lost context for legitimate work; it can't promise a provider won't refuse).
