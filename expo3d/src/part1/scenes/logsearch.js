// Cutaway 3: Log on ourselves, over Mandeep's "We even use it on ourselves". The picture is logfilm.html (src/logkit/film.ts):
// Log's own cards and glass in a cut sequence of camera angles, over Part 2's tiles, with depth of field and bloom. Before: Log's real map app (logClean
// src/memory/map/app, its liquid glass and card reveals), served by tools/logmap.vite.config.ts with our own DMs as its cards
// (public/part1/logmap/film/cards.json), laid over the frame by player.js logOverlay() and driven from this timeline:
// liquid flashes (the background black / white / black under the glass), Discord opened (the DM cards reveal in), then close
// ups on single cards with Part 2's exponential push-ins and a focus pull, and a pull back out. This comp carries the sound.
// (the old hand-built map and card pictures: logsearch_map_old.js)
import { whoosh, comp, rect, sfx, synthSfx } from '../api.js'
export const ASSETS = []
export const DUR = 9.0
// the script, run on Log's real map app (its own glass, reveals, light ring, ripples and drag shear do the rest):
//   ['home'] back to the platform cards (their cinematic reveal); ['open', 'Discord'] press and click a platform card;
//   ['move', text] the pointer drifts onto a card (the light swings, the glass lifts); ['drag', text, dx, dy, s] drag a card
//   and let go (the liquid shear); ['orbit', s] the open cards lift out of their grid into a turning ring in 3D (the real
//   app's glass: front cards grow, side ones turn and foreshorten, the nearer draw over and bend the ones behind), and fold
//   back; ['over', text, onto, s] drag a card over another and move it about there: the glass on
//   top bends the card under it (the app's three.js glass shader), then let go; ['tap', text] press and click a card (the light ring, the ripple); ['flash', s];
//   ['cam', text or null, scale, s] Part 2's exponential push onto a card (or back out), with a focus pull
//   ['shot', kind, card?] a hard cut to another camera angle (src/logkit/film.ts: wide, follow, close, high, orbit, side, pull)
// the beats (src/logkit/film.ts has the motion; these are the flashes and the sound cues): 'pop' a card lands, 'push' / 'pull'
// a camera move (its length), 'land' a carry lands, 'flash'
export const LOGFILM = [[0, 'flash', 0.12], [0.1, 'pop'], [1.1, 'pop'], [1.4, 'pull', 0.25], [1.65, 'pop'], [1.9, 'pop'], [3.1, 'push', 0.3], [3.4, 'land'], [4.85, 'pull', 0.3], [5.1, 'pop'], [5.35, 'pop'], [5.6, 'pop'], [5.85, 'pull', 0.4], [6.0, 'pops'], [7.4, 'push', 0.3], [7.5, 'land'], [7.6, 'pull', 0.4], [7.75, 'pops'], [8.35, 'push', 0.4], [8.6, 'flash', 0.12]]
export function build() {
  const M = comp('LOG SEARCH · master', 1920, 1080, DUR, [0, 0, 0]); rect(M, 'under the app', 960, 540, 1920, 1080, [0, 0, 0])
  // the sound: a glitch on each flash, the clicks and the cards' pops as they reveal, a whoosh fitted to each move and drag
  for (const [at, kind, a] of LOGFILM) {
    if (kind === 'flash') synthSfx(M, 'glitch:0.15', at, 0.5)
    else if (kind === 'pop') synthSfx(M, 'pop', at + 0.12, 0.55)
    else if (kind === 'pops') for (let i = 0; i < 5; i++) synthSfx(M, 'pop', at + i * 0.09, 0.3, { pan: (i % 2 ? 0.4 : -0.4) })
    else if (kind === 'land') synthSfx(M, 'land:good', at, 0.6)
    else if (kind === 'push' || kind === 'pull') whoosh(M, at + a * 0.5, a, 0.45) }
  return M
}
