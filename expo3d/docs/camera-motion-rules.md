# Camera and motion rules (digest of reference repos)

Sources (MIT unless noted): sirioberati/ai-filmmaking-camera-control-seedance-2-5 (camera-language, physics-and-motion, engine),
kiselas/every-frame-is-code (11-threejs, 04-motion-easing, 05-transitions, 20-motion-design, 21-motion-review),
imMamdouhaboammar/motion-graphics-skills (continuous-shot-engine, canonical-motion-moves), Haseeburrahmann/3d-animator-skill (camera.ts).

## Moves
- Slow push-in: 3-8% over the whole hold; "look closer" push 10-25% of distance. Punch-in +15% in 0.25 s (expo out).
- Pan/tilt <= one frame width per 7 s. Orbit 90-180 deg over 5-8 s, peak <= 30 deg/s (inOutCubic peaks ~3x the average). "Slow" in practice: ~80 deg over 12 s.
- Every move: hold composed 0.5-1 s at start and end; ease 15-30% each end; one primary axis (second axis 10-30%); one move per beat; >= 2 s per shot.
- Dutch: 10-15 deg subtle, 15-25 deg noticeable; motivated, not as a transition.
- Keep slow shots alive with a seeded float on top of the exact path (never a lagging spring): steadicam ~0.006 m / 0.06 deg / 0.3 Hz. Incommensurate sines: a = k*(0.17 sin(0.8t) + 0.09 sin(1.9t+0.7)), bob = k*(0.12 sin(1.1t) + 0.05 sin(2.3t+1.3)), k = 0.25 during a main move.
- Parallax layer multipliers: bg 0.2, mid 1, fg 1.6. Keep the subject out of the bottom 25% / top 15%.

## Easing
- Camera: inOutCubic/inOutSine, long. Arrivals: outExpo/outQuart. Exits: inExpo. Character: outBack/spring. Linear only for constant processes.
- Durations: accent 0.1-0.25 s, appear 0.3-0.6 s, cross-frame 0.5-1.2 s, transition 0.4-1.0 s, read hold 0.3 s/word + 1 s. Stagger ~0.12 s/item.
- Code-made motion looks too modest: double amplitudes and re-check.

## Cuts
- Cut on action: drop ~4 frames (~180 ms) across a match cut; close->wide can drop more, wide->close little.
- Each cut changes angle >= 30 deg or size >= 2 steps; match cuts keep subject screen position; keep screen direction.
- Crash zoom: hold wide 0.4 s, zoom in 0.25 s while aiming, lock 1.35-2 s.
- Max 2-3 transition types, each with one meaning. Speed ramp via a separate eased world clock, camera on real t.

## Lens / DOF
- FOV 30-40 for object shots. DOF is per shot: deep (little blur) wherever glyphs/text must read; shallow only for brief detail inserts. Blur cap ~26 px. Racks need a reason (0.5-1.5 s look, 2-4 s reveal).

## Review
- One lead movement at a time; event table per shot (element, role, start/contact/hold/exit, anchor word).
- Stills at start/mid/end of every move; before/after pairs at every cut; no frozen frames; any t seeks to the same frame.
