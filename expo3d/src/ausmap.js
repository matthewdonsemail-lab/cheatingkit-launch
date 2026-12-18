// The layered Australia map (after the map shots in the ctOS trailers: reference/yt_scyA9cnbja4 0:03, 0:08, 0:29, 0:30,
// 0:34, 0:39 and reference/yt_Qs4OcQNOM34 0:13, 0:16): a flat map tilted in perspective on black, stacked with layers -
//   a lat/long grid, the land filled with squares (a dot matrix sized by how built-up it is), roads, the coast and state
//   borders as hairlines, hatching over the south-east, a broken low-poly mesh that swaps every half second, a network of
//   hairlines between the towns with starbursts on the hubs, tags, rings and place names lying on the map;
// and on top, in screen space, long hairlines that cross the whole frame through the hubs.
// Data: Natural Earth (public domain): land, admin-1 state lines, populated places, roads (public/geo/au_layers.json).
import * as THREE from 'three/webgpu'
import Delaunator from 'delaunator'
import { hash, clamp01 } from './look.js'

const GREEN = '#54d483', PAPER = '#fafafa', MUTED = '#8c8c8c', INK = '#0c0c0c'
const seg = (t, a, b) => clamp01((t - a) / (b - a)), ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))
const back = (u, s = 2.2) => { u = clamp01(u); return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2) }
// map frame: lon 108..160, lat -47..-8; world units: 90 per degree of longitude, 100 per degree of latitude
const L0 = 108, L1 = 160, A0 = -47, A1 = -8, KX = 90, KY = 100, CW = 4096, CH = Math.round(CW * ((A1 - A0) * KY) / ((L1 - L0) * KX))
export const mapXY = (lon, lat) => [(lon - 134) * KX, (lat + 27.5) * KY]
const cx = (lon) => ((lon - L0) / (L1 - L0)) * CW, cy = (lat) => ((A1 - lat) / (A1 - A0)) * CH

// hubs: the breached organisations' home cities, with what was hit there (reference/news/sources.md)
export const HUBS = [[151.21, -33.87, 'SYDNEY', 'Woolworths', '14.0M'], [144.96, -37.81, 'MELBOURNE', 'Australia Post', '5.0M'], [153.03, -27.47, 'BRISBANE', 'Qld Justice', ''],
  [149.13, -35.28, 'CANBERRA', 'ASD', ''], [147.33, -42.88, 'HOBART', 'Tas Gov', ''], [115.86, -31.95, 'PERTH', '', ''], [138.6, -34.93, 'ADELAIDE', '', '']]

export async function buildMap(shot) {
  const d = await fetch('/geo/au_layers.json').then((r) => r.json()), ring = shot.au[0], inside = (p) => shot.inside(p, ring)
  const towns = d.places.filter(([lon, lat]) => lon > L0 && lon < L1 && lat > A0 && lat < A1)
  // ---- the static base: grid, square fill, roads, hatching, coast, state borders
  const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
  // the grid: its own plane well below the map and twice as wide, so its lines run past the land to the frame edges
  const grid = mkc(2048, Math.round(2048 * CH / CW)), gg = grid.getContext('2d'), gx = (lon) => ((lon - (L0 - 26)) / ((L1 - L0) * 2)) * 2048, gy = (lat) => ((A1 + 19.5 - lat) / ((A1 - A0) * 2)) * grid.height
  gg.strokeStyle = 'rgba(250,250,250,0.09)'; gg.lineWidth = 1; for (let lon = 82; lon <= 186; lon += 2) { gg.beginPath(); gg.moveTo(gx(lon), 0); gg.lineTo(gx(lon), grid.height); gg.stroke() } for (let lat = -66; lat <= 12; lat += 2) { gg.beginPath(); gg.moveTo(0, gy(lat)); gg.lineTo(2048, gy(lat)); gg.stroke() }
  gg.strokeStyle = 'rgba(250,250,250,0.2)'; gg.lineWidth = 2; for (let lon = 90; lon <= 180; lon += 10) { gg.beginPath(); gg.moveTo(gx(lon), 0); gg.lineTo(gx(lon), grid.height); gg.stroke() }
  gg.fillStyle = 'rgba(250,250,250,0.5)'; for (let lon = 90; lon <= 180; lon += 10) for (let lat = -60; lat <= 10; lat += 10) gg.fillRect(gx(lon) - 3, gy(lat) - 3, 6, 6)
  const base = mkc(CW, CH), g = base.getContext('2d'), lines = mkc(CW, CH), gl = lines.getContext('2d')
  // the square fill: a dot matrix over the land, each square sized by how close the towns and lights are
  const dens = (lon, lat) => { let v = 0; for (const [x, y, , pop] of towns) { const dd = Math.hypot(x - lon, y - lat); v += Math.log10(10 + (pop || 1e4)) * Math.exp(-dd / 0.55) } return v }
  for (let lat = -44; lat < -10; lat += 0.42) for (let lon = 112; lon < 155; lon += 0.42) { if (!inside([lon, lat])) continue; const v = Math.min(1, dens(lon, lat) / 9), s = 5 + v * 22, x = cx(lon), y = cy(lat)
    g.fillStyle = v > 0.6 ? 'rgba(250,250,250,0.85)' : v > 0.2 ? `rgba(220,220,220,${0.25 + v * 0.6})` : 'rgba(160,160,160,0.18)'; g.fillRect(x - s / 2, y - s / 2, s, s) }
  // roads
  { const g = gl; g.strokeStyle = 'rgba(210,210,210,0.4)'; g.lineWidth = 2; for (const line of d.roads) { const segs = typeof line[0][0] === 'number' ? [line] : line; for (const sgm of segs) { g.beginPath(); sgm.forEach(([lon, lat], i) => { i ? g.lineTo(cx(lon), cy(lat)) : g.moveTo(cx(lon), cy(lat)) }); g.stroke() } } }
  // hatching over the south-east, clipped to the land
  g.save(); g.beginPath(); ring.forEach(([lon, lat], i) => { i ? g.lineTo(cx(lon), cy(lat)) : g.moveTo(cx(lon), cy(lat)) }); g.clip(); g.beginPath(); g.rect(cx(140), cy(-30), cx(154) - cx(140), cy(-44) - cy(-30)); g.clip()
  g.strokeStyle = 'rgba(250,250,250,0.18)'; g.lineWidth = 2; for (let k = -CH; k < CW; k += 22) { g.beginPath(); g.moveTo(k, CH); g.lineTo(k + CH, 0); g.stroke() } g.restore()
  { const g = gl
  // the coast and the state borders
  g.strokeStyle = 'rgba(250,250,250,0.85)'; g.lineWidth = 3; g.beginPath(); ring.forEach(([lon, lat], i) => { i ? g.lineTo(cx(lon), cy(lat)) : g.moveTo(cx(lon), cy(lat)) }); g.closePath(); g.stroke()
  for (const poly of shot.land) { const r0 = poly[0]; if (r0 === ring) continue; if (!r0.some(([lon, lat]) => lon > L0 && lon < L1 && lat > A0 && lat < A1)) continue; g.beginPath(); r0.forEach(([lon, lat], i) => { i ? g.lineTo(cx(lon), cy(lat)) : g.moveTo(cx(lon), cy(lat)) }); g.stroke() }
  g.strokeStyle = 'rgba(250,250,250,0.45)'; g.lineWidth = 2; g.setLineDash([14, 10]); for (const line of d.states) { const segs = typeof line[0][0] === 'number' ? [line] : line; for (const sgm of segs) { g.beginPath(); sgm.forEach(([lon, lat], i) => { i ? g.lineTo(cx(lon), cy(lat)) : g.moveTo(cx(lon), cy(lat)) }); g.stroke() } } g.setLineDash([]) }
  // ---- the meshes: low-poly triangulations of towns + coast points, six variants
  const pts0 = ring.filter((_, i) => i % 3 === 0).map((p) => [p[0], p[1]]), meshes = []
  for (let v = 0; v < 6; v++) { const pts = pts0.concat(towns.filter((_, i) => hash(i, v + 5) < 0.45).map(([x, y]) => [x, y])), dl = Delaunator.from(pts), seen = new Set(), edges = []
    for (let k = 0; k < dl.triangles.length; k += 3) { const tri = [dl.triangles[k], dl.triangles[k + 1], dl.triangles[k + 2]], c = tri.reduce((acc, j) => [acc[0] + pts[j][0] / 3, acc[1] + pts[j][1] / 3], [0, 0]); if (!inside(c)) continue
      for (let e = 0; e < 3; e++) { const i0 = Math.min(tri[e], tri[(e + 1) % 3]), i1 = Math.max(tri[e], tri[(e + 1) % 3]), key = i0 * 9999 + i1; if (seen.has(key)) continue; seen.add(key); const h = hash(key, v + 3); if (h < 0.35) continue; edges.push([pts[i0], pts[i1], h < 0.55 ? 0.3 + h : 1]) } }
    meshes.push(edges) }
  // ---- planes, stacked at different heights so the camera move pulls them apart: the grid (z -160), the land squares and
  // hatching (0), roads, coast and borders (30), the mesh and moving polygons (70), the network, tags and names (130)
  const W = (L1 - L0) * KX, H = (A1 - A0) * KY, mk = (cv, z, sc = 1) => { const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 16
      const m = new THREE.Mesh(new THREE.PlaneGeometry(W * sc, H * sc), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); m.position.set(((L0 + L1) / 2 - 134) * KX, ((A0 + A1) / 2 + 27.5) * KY, z); m.renderOrder = z; return m }
  const dynA = mkc(CW / 2, Math.round(CH / 2)), dynB = mkc(CW / 2, Math.round(CH / 2)), group = new THREE.Group(), pA = mk(dynA, 70), pB = mk(dynB, 130)
  const gp = mk(grid, -160, 2); gp.position.x = (((L0 - 26) + (L1 + 26)) / 2 - 134) * KX; gp.position.y = (((A0 - 19.5) + (A1 + 19.5)) / 2 + 27.5) * KY
  group.add(gp, mk(base, 0), mk(lines, 30), pA, pB)
  // vertical leaders from each hub on the land up to its tag layer
  const lg = new THREE.BufferGeometry(), lp = []; HUBS.forEach(([lon, lat]) => { const [x, y] = mapXY(lon, lat); lp.push(x, y, 0, x, y, 130) }); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3))
  const leaders = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xfafafa, transparent: true, opacity: 0.6, depthWrite: false })); group.add(leaders)
  group.visible = false; shot.scene.add(group)
  shot.map = { group, dynA, dynB, texA: pA.material.map, texB: pB.material.map, meshes, towns, leaders }
}

// draw the dynamic layer for this moment; mode 'attack' (clusters) or 'post' (Australia Post close-up)
export function drawMapLayer(shot, t, a, mode) {
  const M = shot.map, s = 0.5, X = (lon) => cx(lon) * s, Y = (lat) => cy(lat) * s, gA = M.dynA.getContext('2d'); let g = gA; gA.clearRect(0, 0, M.dynA.width, M.dynA.height)
  // the mesh: this half-second's variant, edges drawing on, some broken short
  const edges = M.meshes[Math.floor(t / 0.5) % 6]; g.strokeStyle = 'rgba(250,250,250,0.5)'; g.lineWidth = 1.4
  edges.forEach(([A, B, keep], i) => { const u = Math.min(keep, ex(seg(a, 0.1 + hash(i, 4) * 0.5, 0.5 + hash(i, 4) * 0.5))); if (u <= 0) return; g.beginPath(); g.moveTo(X(A[0]), Y(A[1])); g.lineTo(X(A[0] + (B[0] - A[0]) * u), Y(A[1] + (B[1] - A[1]) * u)); g.stroke() })
  // moving polygons: points drifting around the hubs, re-triangulated every frame; some faces filled, flickering on small cuts
  const mp = []; HUBS.forEach(([lon, lat], h) => { for (let k = 0; k < 4; k++) { const ph = hash(h * 9 + k, 21) * 6.28, rr = 1.2 + hash(h, k + 30) * 3.2; mp.push([lon + Math.cos(ph + t * (0.25 + 0.2 * hash(k, h))) * rr, lat + Math.sin(ph * 1.3 + t * (0.2 + 0.2 * hash(h, k))) * rr * 0.8]) } })
  const pu = ex(seg(a, 0.2, 0.9)), dl = Delaunator.from(mp), tri = dl.triangles
  for (let k = 0; k < tri.length; k += 3) { const P3 = [mp[tri[k]], mp[tri[k + 1]], mp[tri[k + 2]]], h = hash(tri[k] * 37 + tri[k + 1], tri[k + 2]); if (h < 0.3) continue
    g.beginPath(); P3.forEach(([lon, lat], i) => { i ? g.lineTo(X(lon), Y(lat)) : g.moveTo(X(lon), Y(lat)) }); g.closePath()
    if (hash(k, Math.floor(t * 4)) < 0.3) { g.fillStyle = h > 0.8 ? `rgba(84,212,131,${0.22 * pu})` : `rgba(250,250,250,${0.1 * pu})`; g.fill() }
    g.strokeStyle = `rgba(250,250,250,${(0.3 + 0.3 * h) * pu})`; g.lineWidth = 1.5; g.stroke() }
  mp.forEach(([lon, lat], i) => { g.fillStyle = `rgba(250,250,250,${pu})`; g.fillRect(X(lon) - 3, Y(lat) - 3, 6, 6) })
  M.texA.needsUpdate = true; g = M.dynB.getContext('2d'); g.clearRect(0, 0, M.dynB.width, M.dynB.height)
  // the network: from each hub to its nearest towns (a starburst), and long lines between the hubs
  HUBS.forEach(([lon, lat], h) => { const near = M.towns.map((p) => [Math.hypot(p[0] - lon, p[1] - lat), p]).sort((x, y) => x[0] - y[0]).slice(1, 14), u = ex(seg(a, 0.3 + h * 0.12, 1.0 + h * 0.12))
    g.strokeStyle = h < 2 ? 'rgba(84,212,131,0.7)' : 'rgba(250,250,250,0.35)'; g.lineWidth = 1.2; near.forEach(([, p]) => { g.beginPath(); g.moveTo(X(lon), Y(lat)); g.lineTo(X(lon + (p[0] - lon) * u), Y(lat + (p[1] - lat) * u)); g.stroke() }) })
  g.strokeStyle = 'rgba(84,212,131,0.45)'; g.lineWidth = 1.5; g.setLineDash([10, 8]); g.lineDashOffset = -t * 40
  for (let i = 0; i < HUBS.length; i++) for (let j = i + 1; j < HUBS.length; j++) { if (hash(i, j) < 0.45) continue; const u = ex(seg(a, 0.6 + (i + j) * 0.05, 1.3 + (i + j) * 0.05)); g.beginPath(); g.moveTo(X(HUBS[i][0]), Y(HUBS[i][1])); g.lineTo(X(HUBS[i][0] + (HUBS[j][0] - HUBS[i][0]) * u), Y(HUBS[i][1] + (HUBS[j][1] - HUBS[i][1]) * u)); g.stroke() } g.setLineDash([])
  // towns as small squares
  M.towns.forEach(([lon, lat], i) => { if (a < 0.2 + hash(i, 8) * 0.8) return; g.fillStyle = 'rgba(250,250,250,0.8)'; g.fillRect(X(lon) - 2.5, Y(lat) - 2.5, 5, 5) })
  // the attack clusters (blackout style): bubbles growing on the hit cities
  if (mode === 'attack') HUBS.forEach(([lon, lat], h) => { const n = [9, 11, 6, 2, 3, 2, 1][h]; for (let k = 0; k < n * 3; k++) { const t0 = 0.3 + hash(h * 31 + k, 5) * 1.4, u = back(seg(a, t0, t0 + 0.3), 2.6); if (u <= 0) continue
    const r = (5 + hash(k, h + 9) * 16) * u, qx = X(lon + (hash(k, h) - 0.5) * 2.6), qy = Y(lat + (hash(h, k) - 0.5) * 2.4); if (hash(k, 5) < 0.4) { g.fillStyle = GREEN; g.fillRect(qx - r / 2, qy - r / 2, r, r) } else { g.strokeStyle = GREEN; g.lineWidth = 2; g.strokeRect(qx - r / 2, qy - r / 2, r, r) } } })
  // rings pulsing on the hubs, tags and place names lying on the map
  HUBS.forEach(([lon, lat, name, hit, num], h) => { const t0 = 0.4 + h * 0.15; if (a < t0) return; const x = X(lon), y = Y(lat), ph = (t * 0.9 + h * 0.3) % 1
    g.strokeStyle = `rgba(250,250,250,${(1 - ph) * 0.8})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 8 + ph * 40, 0, 7); g.stroke(); g.fillStyle = h < 2 ? GREEN : PAPER; g.fillRect(x - 5, y - 5, 10, 10)
    g.font = '300 34px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.letterSpacing = '12px'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = 'rgba(250,250,250,0.9)'; g.fillText(name.slice(0, Math.floor(seg(a, t0, t0 + 0.5) * name.length)), x + 22, y - 6); g.letterSpacing = '0px'
    if (num && a > t0 + 0.4) { g.strokeStyle = PAPER; g.lineWidth = 2; g.strokeRect(x + 22, y + 20, 14, 14); g.font = '500 26px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.fillStyle = PAPER; g.fillText(num, x + 44, y + 28) } })
  // number tags scattered on the land
  for (let k = 0; k < 16; k++) { if (a < 0.5 + k * 0.06) continue; const p = M.towns[Math.floor(hash(k, 77) * M.towns.length)]; const x = X(p[0]), y = Y(p[1]); g.strokeStyle = 'rgba(250,250,250,0.6)'; g.lineWidth = 1.5; g.strokeRect(x + 8, y - 7, 11, 11)
    g.font = '400 20px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.fillStyle = 'rgba(250,250,250,0.65)'; g.fillText((100 + hash(k, 3) * 900).toFixed(2), x + 24, y) }
  M.texB.needsUpdate = true; { const pa = M.leaders.geometry.attributes.position; HUBS.forEach((_, h) => pa.setZ(h * 2 + 1, 130 * ex(seg(a, 0.3 + h * 0.1, 0.8 + h * 0.1)))); pa.needsUpdate = true }
}
