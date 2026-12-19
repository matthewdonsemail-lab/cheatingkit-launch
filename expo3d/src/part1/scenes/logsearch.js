// Cutaway 3: Log on ourselves, over Mandeep's "We even use it on ourselves". The picture is Log's real map app (logClean
// src/memory/map/app, its liquid glass and card reveals), served by tools/logmap.vite.config.ts with our own DMs as its cards
// (public/part1/logmap/film/cards.json), laid over the frame by player.js logOverlay() and driven from this timeline:
// liquid flashes (the background black / white / black under the glass), Discord opened (the DM cards reveal in), then close
// ups on single cards with Part 2's exponential push-ins and a focus pull, and a pull back out. This comp carries the sound.
// (the old hand-built map and card pictures: logsearch_map_old.js)
import { whoosh, comp, rect, sfx, synthSfx } from '../api.js'
export const ASSETS = []
export const DUR = 6.6
// the moves: [at, kind, ...] kind 'flash' (seconds), 'open' (platform), 'cam' (card text or null for the full frame, scale, move s)
export const LOGFILM = [[0, 'flash', 0.18], [0.85, 'flash', 0.14], [0.9, 'open', 'Discord'],
  [2.3, 'cam', 'physical log product', 2.1, 0.55], [3.45, 'cam', 'Hermes-log', 1.6, 0.5], [4.55, 'cam', 'who broke the database', 2.5, 0.5],
  [5.75, 'flash', 0.12], [5.8, 'cam', null, 1, 0.6]]
export function build() {
  const M = comp('LOG SEARCH · master', 1920, 1080, DUR, [0, 0, 0]); rect(M, 'under the app', 960, 540, 1920, 1080, [0, 0, 0])
  // the sound: a glitch on each flash, the click into Discord and the cards' pops, a whoosh fitted to each camera move
  for (const [at, kind, a, , mv] of LOGFILM) {
    if (kind === 'flash') synthSfx(M, 'glitch:0.15', at, 0.6)
    else if (kind === 'open') { sfx(M, 'click', at, 0.32, 0, 0.9); for (let i = 0; i < 6; i++) synthSfx(M, 'pop', at + 0.35 + i * 0.07, 0.35, { pan: (i % 3 - 1) * 0.5 }) }
    else whoosh(M, at + mv * 0.5, mv, 0.5) }
  return M
}
