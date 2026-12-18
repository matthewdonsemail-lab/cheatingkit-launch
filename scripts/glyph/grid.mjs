// Renders one of the site's dithered 3D objects (Solid.jsx shapes + its ray-march and light) onto a coarse cell grid
// and picks a 1-bit glyph per cell from its light level, so the hero icon of a shot is built from glyph tiles.
// node grid.mjs <shape> <cells> <yaw> [pitch] [t] -> ../../reference/glyph/<shape>.json  { n, cells: [[i, j, glyph, accent]] }
import fs from 'fs'
const src = fs.readFileSync(new URL('./shapes.part.js', import.meta.url), 'utf8')
const { shapes, getGreen } = new Function(src + '\nreturn { shapes, getGreen: () => green }')()
const [, , id, cellsArg, yawArg, pitchArg, tArg] = process.argv
const N = +cellsArg || 44, yaw = +(yawArg ?? -0.55), pitch = +(pitchArg ?? 0.42), t = +(tArg ?? 2)
const shape = shapes[id]; if (!shape) throw new Error('no shape ' + id)
const { sin, cos, hypot, max, min } = Math
const [sy, cy, sp, cp] = [sin(yaw), cos(yaw), sin(pitch), cos(pitch)]
const unit = N / 3.3
const at = (u, v, d) => { const y = v * cp - d * sp, z = v * sp + d * cp; return shape(u * cy + z * sy, y, z * cy - u * sy, t) }
// glyph by light: 0 none, 1 dot, 2 outline, 3 slash, 4 cross-box, 5 checker (dither), 6 solid
const pick = (l) => (l > 0.86 ? 6 : l > 0.72 ? 5 : l > 0.58 ? 4 : l > 0.44 ? 3 : l > 0.3 ? 2 : l > 0.16 ? 1 : 0)
const cells = []
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const u = (i + 0.5 - N / 2) / unit, v = (N / 2 - j - 0.5) / unit
  if (u * u + v * v > 3.6) continue
  let d = 2, hit = false
  for (let k = 0; k < 60 && d > -2; k++) { const gap = at(u, v, d); if (gap < 0.01) { hit = true; break } d -= gap * 0.9 }
  if (!hit) continue
  const base = at(u, v, d), accent = getGreen()
  const nx = at(u + 0.02, v, d) - base, ny = at(u, v + 0.02, d) - base, nz = at(u, v, d + 0.02) - base
  const lit = max(0, (nx * -0.5 + ny * 0.68 + nz * 0.54) / (hypot(nx, ny, nz) || 1))
  const level = accent ? 0.62 + lit * 0.4 : 0.12 + lit * 0.8
  const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453, jit = (n - Math.floor(n) - 0.5) * 0.26   // the site's hash, as glyph variety
  const g = pick(min(1, max(0.17, level + jit))); if (g) cells.push([i, j, g, accent ? 1 : 0])
}
fs.mkdirSync(new URL('../../reference/glyph/', import.meta.url), { recursive: true })
fs.writeFileSync(new URL(`../../reference/glyph/${id}.json`, import.meta.url), JSON.stringify({ n: N, cells }))
// a quick text preview
const grid = Array.from({ length: N }, () => Array(N).fill(' ')); for (const [i, j, g, a] of cells) grid[j][i] = a ? ' .:/x#@'[g] : ' .,-+%&'[g]
console.log(id, cells.length, 'cells'); if (process.env.SHOW) console.log(grid.map((r) => r.join('')).join('\n'))
