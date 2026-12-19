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

## Layout

| Path | What |
|---|---|
| `expo3d/src/part1/` | the film: engine, player, scenes (`scenes/*.js`), takes and timings (`takes.js`) |
| `expo3d/src/logkit/` | the Log cutaway (Log's map-app cards in liquid glass) |
| `expo3d/public/` | sounds, lines, fonts, cards, Part 2's data |
| `assets/` | logos, team photos, the macOS look (wallpaper, icons, window plates) |
| `footage/` | camera footage, from the release (`fetch_media.sh`) |
| `expo3d/vendor/` | PuruVJ/macos-web and Renovamen/playground-macos (MIT), vendored |
