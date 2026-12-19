// Cutaway 3: Log on ourselves, over Mandeep's "We even use it on ourselves". The picture is Log's real map app (logClean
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
export const LOGFILM = [[0, 'home'], [0, 'flash', 0.16], [0.6, 'move', 'Discord'], [1.2, 'open', 'Discord'], [1.25, 'flash', 0.12],
  [2.2, 'tap', 'claude did it'], [2.6, 'orbit', 3.0], [3.5, 'cam', null, 1.45, 0.6], [4.9, 'cam', null, 1, 0.5],
  [5.8, 'home'], [5.85, 'flash', 0.12], [6.3, 'open', 'X'], [7.3, 'cam', 'physical log product', 1.9, 0.55],
  [8.35, 'flash', 0.12], [8.4, 'cam', null, 1, 0.5]]
export function build() {
  const M = comp('LOG SEARCH · master', 1920, 1080, DUR, [0, 0, 0]); rect(M, 'under the app', 960, 540, 1920, 1080, [0, 0, 0])
  // the sound: a glitch on each flash, the clicks and the cards' pops as they reveal, a whoosh fitted to each move and drag
  for (const [at, kind, a, b2, c2, mv] of LOGFILM) {
    if (kind === 'flash') synthSfx(M, 'glitch:0.15', at, 0.6)
    else if (kind === 'open' || kind === 'tap') { sfx(M, 'click', at, 0.32, 0, 0.9); if (kind === 'open') for (let i = 0; i < 6; i++) synthSfx(M, 'pop', at + 0.35 + i * 0.07, 0.35, { pan: (i % 3 - 1) * 0.5 }) }
    else if (kind === 'home') for (let i = 0; i < 4; i++) synthSfx(M, 'pop', at + 0.1 + i * 0.06, 0.3, { pan: (i % 2 ? 0.4 : -0.4) })
    else if (kind === 'drag') whoosh(M, at + mv * 0.5, mv, 0.4, { pan: -0.4, panTo: 0.4 })
    else if (kind === 'orbit') { whoosh(M, at + 0.4, 0.8, 0.45, { pan: -0.5, panTo: 0.5 }); whoosh(M, at + a - 0.4, 0.8, 0.4, { pan: 0.5, panTo: -0.5 }) }
    else if (kind === 'over') { whoosh(M, at + 0.25, 0.5, 0.4, { pan: -0.4, panTo: 0.3 }); synthSfx(M, 'glitch:0.15', at + c2 - 0.1, 0.4) }
    else if (kind === 'cam') whoosh(M, at + c2 * 0.5, c2, 0.5) }
  return M
}
