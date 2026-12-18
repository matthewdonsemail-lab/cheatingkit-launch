// The site's own 3D objects (CheatingKit-frontend/src/components/Solid.jsx), unchanged, as signed-distance shapes.
// Each returns a distance and sets `green` when the nearest part is the accent.
let green = false
const { abs, hypot, max, min, sin, cos, sqrt } = Math
// These run millions of times a second, so no arrays and no Math.hypot.
const box = (x, y, z, a, b, c) => {
  const p = abs(x) - a
  const q = abs(y) - b
  const r = abs(z) - c
  if (p <= 0 && q <= 0 && r <= 0) return p > q ? (p > r ? p : r) : q > r ? q : r
  const i = p > 0 ? p : 0
  const j = q > 0 ? q : 0
  const k = r > 0 ? r : 0
  return sqrt(i * i + j * j + k * k)
}
const ball = (x, y, z, r) => sqrt(x * x + y * y + z * z) - r
const ring = (x, y, z, R, r) => {
  const q = sqrt(x * x + z * z) - R
  return sqrt(q * q + y * y) - r
}
const disc = (x, y, z, r, h) => {
  const p = sqrt(x * x + z * z) - r
  const q = abs(y) - h
  if (p <= 0 || q <= 0) return p > q ? p : q
  return sqrt(p * p + q * q)
}
const rod = (x, y, z, ax, ay, bx, by, r) => {
  const [dx, dy] = [bx - ax, by - ay]
  const k = min(1, max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
  return hypot(x - ax - dx * k, y - ay - dy * k, z) - r
}
const pick = (plain, accent) => { green = accent < plain; return min(plain, accent) }

const shapes = {
  lock: (x, y, z) => pick(
    min(box(x, y + 0.38, z, 0.78, 0.58, 0.36), hypot(hypot(x, max(abs(y - 0.3) - 0.25, 0)) - 0.46, z) - 0.13),
    min(ball(x, y + 0.3, abs(z) - 0.36, 0.17), box(x, y + 0.5, abs(z) - 0.36, 0.06, 0.2, 0.06)),
  ),
  cubes: (x, y, z, t) => {
    const gap = 0.5 + 0.14 * sin(t * 1.2)
    return pick(box(abs(x) - gap, abs(y) - gap, abs(z) - gap, 0.31, 0.31, 0.31), ball(x, y, z, 0.34))
  },
  model: (x, y, z) => pick(max(abs(ball(x, y, z, 1.12)) - 0.07, -box(x - 0.8, y - 0.8, z + 0.8, 0.8, 0.8, 0.8)), ball(x, y, z, 0.56)),
  network: (x, y, z) => pick(
    min(ball(x + 0.95, y + 0.55, z, 0.34), ball(x - 0.95, y + 0.55, z, 0.34), rod(x, y, z, -0.95, -0.55, 0.95, -0.55, 0.09), rod(x, y, z, -0.95, -0.55, 0, 0.8, 0.09), rod(x, y, z, 0.95, -0.55, 0, 0.8, 0.09)),
    ball(x, y - 0.8, z, 0.46),
  ),
  stack: (x, y, z) => pick(disc(x, abs(y) - 0.68, z, 0.95, 0.2), disc(x, y, z, 0.95, 0.2)),
  links: (x, y, z) => pick(ring(x + 0.48, y, z, 0.72, 0.19), ring(x - 0.48, z, y, 0.72, 0.19)),
  orbit: (x, y, z) => pick(ball(x, y, z, 0.66), ring(x, y + x * 0.3, z, 1.15, 0.1) * 0.9),
  gate: (x, y, z, t) => pick(max(box(x, y, z, 1.05, 1.05, 0.2), -box(x, y, z, 0.74, 0.74, 1)), ball(x, y, z - sin(t) * 1.05, 0.36)),
  terminal: (x, y, z) => pick(
    min(max(box(x, y, z, 1.2, 0.85, 0.16), -box(x, y + 0.08, abs(z) - 0.16, 1.06, 0.64, 0.07)), rod(x, y, abs(z) - 0.13, -0.8, 0.3, -0.5, 0.05, 0.07), rod(x, y, abs(z) - 0.13, -0.5, 0.05, -0.8, -0.2, 0.07)),
    box(x - 0.05, y + 0.2, abs(z) - 0.13, 0.32, 0.07, 0.06),
  ),
  slabs: (x, y, z) => pick(box(x, abs(y) - 0.62, z, 0.9, 0.16, 0.9), box(x, y, z, 0.9, 0.16, 0.9)),
  gyro: (x, y, z) => pick(min(ring(x, y, z, 1.1, 0.1), ring(x, z, y, 1.1, 0.1), ring(y, x, z, 1.1, 0.1)), ball(x, y, z, 0.45)),
  split: (x, y, z) => { green = false; return max(ball(x, y, z, 1.2), -box(x, y, z, 0.12, 2, 2)) },
  bars: (x, y, z) => {
    green = false
    const i = max(-2, min(2, Math.round(x / 0.5)))
    const tall = [0.4, 0.9, 0.6, 1.1, 0.75][i + 2]
    return box(x - i * 0.5, y + 1.1 - tall, z, 0.17, tall, 0.3) * 0.8
  },
  lens: (x, y, z) => { green = false; return min(hypot(hypot(x + 0.25, y - 0.25) - 0.75, z) - 0.17, rod(x, y, z, 0.32, -0.32, 1.1, -1.1, 0.18)) },
  steps: (x, y, z) => { green = false; return min(box(x + 0.4, y - 0.45, z - 0.25, 0.7, 0.34, 0.2), box(x - 0.4, y + 0.45, z + 0.25, 0.7, 0.34, 0.2)) },
}


export { shapes }
export const isGreen = () => green
