# Expo shots (Three.js, WebGPU)

The Part 2 exposition shots as code. No text. Structure taken from the reference clip (`../reference/cobi/cobi.mp4`,
stepped at 0.25–0.5 s), look taken from the CheatingKit site (`src/site.css` palette, its 3D dither objects).

- `src/shapes.js`: the site's own 3D shapes (copied unchanged from `Solid.jsx`)
- `src/glyphfield.js`: ray-marches a shape every frame onto a grid; each cell's light picks a 1-bit glyph (one instanced mesh, TSL material)
- `src/shot.js`: one shot: seed scramble → burst → pull-back into the site panel → satellites → drift. Pure function of `t`.
- `src/main.js`: the `SHOTS` table (one per beat: hero shape, tile shape, thumbnail shape)

Run: `npm run dev`, then open http://127.0.0.1:5190/?shot=04 (`&t=2.5` holds a frame, space replays).
Video: `node capture.mjs` (or `node capture.mjs 02,04`) writes `../footage/expo3d/<shot>.mp4`, 1920x1080, 30 fps, frame-exact.
