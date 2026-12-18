// ctOS adaptation, act 1 (reference 0:03-0:33; beat map docs/ctos-adaptation-beatmap.md): the globe turns onto Australia's
// lights and dates it, peels to the attack map, the line map, "WHO?", the field of installers, the AI framework card,
// SECRET with the key, EXPOSED built of data. Facts: reference/news/sources.md and cyberkit.db.
// Map data: Natural Earth 1:110m land (public domain), public/geo.
import * as THREE from 'three/webgpu'
import { uniform as tuni, texture, uv, vec3, float, normalView, dot, max as tmax, min as tmin, pow, smoothstep, normalize } from 'three/tsl'
import Delaunator from 'delaunator'
import { FlatShot } from './flat.js'
import { buildMap, drawMapLayer, mapXY, HUBS } from './ausmap.js'
import { hash, clamp01 } from './look.js'
import { ENV } from './news_env.js'

const W = 1920, H = 1080, GREEN = '#54d483', PAPER = '#fafafa', SOFT = '#aeaeae', MUTED = '#8c8c8c', INK = '#0c0c0c'
const seg = (t, a, b) => clamp01((t - a) / (b - a))
const ease = (u) => { u = clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2 }
const ex = (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, u)))
const back = (u, s = 2.2) => { u = clamp01(u); return 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2) }
const lerp = (a, b, u) => a + (b - a) * u
const R = Math.PI / 180
// Australian cities (lon, lat) and the breached organisations' home cities, from the December 2026 coverage
const CITIES = [[151.21, -33.87, 'Sydney'], [144.96, -37.81, 'Melbourne'], [153.03, -27.47, 'Brisbane'], [115.86, -31.95, 'Perth'], [138.6, -34.93, 'Adelaide'],
  [149.13, -35.28, 'Canberra'], [147.33, -42.88, 'Hobart'], [130.84, -12.46, 'Darwin'], [153.4, -28.0, 'Gold Coast'], [151.78, -32.93, 'Newcastle']]
const HITS = [[151.21, -33.87, 9], [144.96, -37.81, 11], [153.03, -27.47, 6], [147.33, -42.88, 3], [149.13, -35.28, 2], [115.86, -31.95, 2], [138.6, -34.93, 1]]
// trackers pinned to real places, and the media panels that pop off three of them: [lon, lat, code, label]
const TRACK = [[151.21, -33.87, 'SYD', 'Woolworths'], [144.96, -37.81, 'MEL', 'Australia Post'], [153.03, -27.47, 'BNE', 'Qld Justice'], [115.86, -31.95, 'PER', ''], [149.13, -35.28, 'CBR', 'ASD'],
  [147.33, -42.88, 'HBA', 'Tas Gov'], [138.6, -34.93, 'ADL', ''], [130.84, -12.46, 'DRW', ''], [106.85, -6.2, 'JKT', ''], [103.82, 1.35, 'SIN', ''], [174.76, -36.85, 'AKL', ''], [139.69, 35.69, 'TYO', '']]
// [clip, tracker index, header, start (s into the section), panel x, panel y]
// globe: [clip, tracker, header, start, screen x, screen y, width px, depth (fraction of the camera distance)] - panels held in
// 3D in front of the globe around the screen quadrants, each led to its city; before the cut they push past the camera
const MEDIA = { globe: [['au_sign', 0, 'ABC NEWS · WOOLWORTHS', 2.6, 250, 210, 320, 0.55], ['au_asd', 4, 'ABC NEWS · ASD', 3.1, 1670, 300, 320, 0.5], ['au_access', 1, 'ABC NEWS · AUSTRALIA', 3.6, 230, 650, 290, 0.62],
    ['au_keys', 2, 'ABC NEWS · AI TOOLS', 4.1, 1690, 700, 300, 0.58], ['au_store', 3, 'ABC NEWS · WOOLWORTHS', 4.6, 590, 110, 250, 0.7], ['au_bradshaw', 5, 'ABC NEWS · TASMANIA', 5.1, 1370, 860, 260, 0.66], ['au_logo', 6, 'ABC NEWS', 5.6, 1330, 120, 230, 0.74]],
  // field: [clip, -, header, start, x, y, z, turn] - panels held in space, linked by the web
  field: [['au_store', 0, 'WOOLWORTHS', 0.0, -950, 330, -3000, 0.25], ['au_asd', 0, 'ASD', 0.15, 300, 420, -3500, -0.1], ['ca_assessment', 0, 'CYBER CENTRE', 0.3, 1050, -120, -2700, -0.3],
    ['au_keys', 0, 'AI TOOLS', 0.45, -350, -380, -2500, 0.15], ['au_sign', 0, 'WOOLWORTHS', 0.6, 650, -520, -3300, -0.2], ['ca_cash', 0, 'CANADA', 0.75, -1500, -300, -3600, 0.35], ['au_access', 0, 'AUSTRALIA', 0.9, -100, 120, -4000, 0]],
  // ARTEX: [clip, -, header, start, x, y, z] - Canadian footage around the framework's network, facing the camera
  card: [['ca_assessment', 0, 'CYBER CENTRE', 0.1, -470, 250, 160], ['ca_minister', 0, 'MINISTER', 0.3, 430, 270, -180], ['ca_g20', 0, 'CARNEY · G20', 0.5, -450, -60, -220], ['ca_cash', 0, 'CANADA', 0.7, 470, -40, 200], ['ca_commons', 0, 'HOUSE OF COMMONS', 0.9, 0, 400, -360]],
  // map sections: [clip, hub, header, start, panel lon, panel lat, height, width] - footage held above the map, facing the camera
  peel: [['au_store', 0, 'ABC NEWS · WOOLWORTHS', 0.5, 160.5, -24, 520, 980], ['au_access', 1, 'ABC NEWS · AUSTRALIA POST', 0.9, 122, -43, 300, 860], ['au_sign', 5, 'ABC NEWS · WOOLWORTHS', 1.3, 110, -19, 500, 860], ['au_keys', 2, 'ABC NEWS · AI TOOLS', 1.7, 151, -15, 300, 780]],
  line: [['au_access', 1, 'ABC NEWS · AUSTRALIA POST', 0.3, 140.5, -40.5, 360, 560], ['au_asd', 3, 'ABC NEWS · ASD', 0.7, 152.5, -33, 380, 520], ['au_bradshaw', 4, 'ABC NEWS · TASMANIA', 1.1, 151, -43, 340, 520]] }
const S = { globe: 0, peel: 8.5, line: 12, who: 15.5, field: 19, card: 21, secret: 24, exposed: 27.5, end: 30.5 }

export class Act1Shot extends FlatShot {
  constructor() { super(); this.dur = S.end
    // the globe: a real sphere, NASA-derived textures from the three.js examples (night lights, relief), through a shader:
    // grey relief land, the lights added on top, a soft rim. The HUD canvas plane sits in front of it, transparent.
    this.camera = new THREE.PerspectiveCamera(4, W / H, 10, 90000); this.D0 = (H / 2) / Math.tan(2 * R); this.camera.position.set(0, 0, this.D0)
    // the HUD canvas is composited in screen space after the depth of field (post.js reads scene.userData.overlay)
    const plane = this.scene.children[0]; this.scene.remove(plane); this.hud = new THREE.Object3D(); this.scene.add(this.camera); this.scene.userData.overlay = this.tex
    this.prevCv = document.createElement('canvas'); this.prevCv.width = W; this.prevCv.height = H; this.prevG = this.prevCv.getContext('2d')
    { const ph = new THREE.CanvasTexture(this.prevCv); ph.colorSpace = THREE.SRGBColorSpace; this.prev = { rt: new THREE.RenderTarget(W, H), hud: ph, on: tuni(0) }; this.scene.userData.prev = this.prev }
    this.build3D()
    const tl = new THREE.TextureLoader(), lights = tl.load('/geo/earth_night_4096.jpg'), day = tl.load('/geo/earth_day_4096.jpg'), nrm = tl.load('/geo/earth_normal_2048.jpg'); day.colorSpace = THREE.SRGBColorSpace
    const mat = new THREE.MeshBasicNodeMaterial(), d = texture(day, uv()), l = texture(lights, uv()), lum = d.r.mul(0.3).add(d.g.mul(0.59)).add(d.b.mul(0.11))
    // land vs ocean from the relief map's colour (ocean is blue), ice clamped so it doesn't glow; lit from the upper left, dark limb
    const landMask = smoothstep(float(-0.02), float(0.06), d.r.add(d.g).mul(0.5).sub(d.b)), diff = tmax(dot(normalView, normalize(vec3(-0.45, 0.55, 0.7))), 0).mul(0.85).add(0.15)
    this.uLand = tuni(1); this.uLights = tuni(1)
    const land = tmin(lum, float(0.45)).mul(0.4).mul(this.uLand).mul(landMask).add(float(0.004)).mul(diff), lit = l.r.mul(2.6).mul(this.uLights).mul(smoothstep(float(0.0), float(0.35), diff))
    // embossed relief: the terrain normal map's slope lit from the upper left, on land and sea floor alike
    const nm = texture(nrm, uv()), relief = nm.r.sub(0.5).mul(-0.6).add(nm.g.sub(0.5).mul(0.7)).mul(0.22).mul(diff)
    mat.colorNode = vec3(land.add(relief.mul(landMask.mul(0.8).add(0.2))).max(0.0)).add(vec3(lit, lit, lit.mul(0.95)))
    this.globeMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), mat); this.globeTilt = new THREE.Group(); this.globeTilt.add(this.globeMesh);
    // hairlines: a graticule every 10 degrees and a fine triangle mesh, riding on the globe
    { const pts = [], P = (lon, lat, r) => { const ph = (lon + 180) * R, th = (90 - lat) * R; return new THREE.Vector3(-Math.cos(ph) * Math.sin(th) * r, Math.cos(th) * r, Math.sin(ph) * Math.sin(th) * r) }
      for (let lat = -80; lat <= 80; lat += 10) for (let lon = -180; lon < 180; lon += 2) pts.push(P(lon, lat, 1.003), P(lon + 2, lat, 1.003))
      for (let lon = -180; lon < 180; lon += 10) for (let lat = -88; lat < 88; lat += 2) pts.push(P(lon, lat, 1.003), P(lon, lat + 2, 1.003))
      this.grat = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xfafafa, transparent: true, opacity: 0.055 }))
      this.wire = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.006, 7)), new THREE.LineBasicMaterial({ color: 0x54d483, transparent: true, opacity: 0.07 }))
      this.wire.visible = false; this.globeMesh.add(this.grat, this.wire); this.geoP = P } this.scene.add(this.globeTilt); this.buildGeoLabels()
    this.ready = Promise.all([this.ready, fetch('/geo/land.geojson').then((r) => r.json()).then((d) => { this.land = d.features.flatMap((f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates))
      this.au = this.land.find((p) => this.inside([134, -25], p[0]))
      // city lights: points inside Australia, dense near cities and the coast
      this.lights = []; for (let i = 0; this.lights.length < 1600 && i < 60000; i++) { const lon = 113 + hash(i, 1) * 41, lat = -44 + hash(i, 2) * 34; if (!this.inside([lon, lat], this.au[0])) continue
        const d = Math.min(...CITIES.map(([x, y]) => Math.hypot(x - lon, y - lat))); if (hash(i, 3) < Math.exp(-d / 1.1) * 0.9 + 0.02) this.lights.push([lon, lat, Math.exp(-d / 0.6)]) }
      this.buildMeshes(); this.mapReady = buildMap(this)
      // crisp city lights for the close-ups: small squares on the surface (the night texture breaks up that close)
      { const pts = this.lights, im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), pts.length), M = new THREE.Matrix4(), col = new THREE.Color()
        pts.forEach(([lon, lat, k], i) => { const P = this.geoP, p = P(lon, lat, 1.0025), n = p.clone().normalize(), e = P(lon + 0.5, lat, 1).sub(P(lon, lat, 1)).normalize(), nn = new THREE.Vector3().crossVectors(n, e), sz = 0.0009 + k * 0.0022
          M.makeBasis(e.multiplyScalar(sz), nn.multiplyScalar(sz), n).setPosition(p); im.setMatrixAt(i, M); im.setColorAt(i, col.setScalar(0.45 + 0.55 * k)) })
        im.visible = false; this.globeMesh.add(im); this.cityPts = im } })])
    // news footage for the media panels (excerpts in public/news), seeked exactly per frame
    this.vid = {}; this.ready = Promise.all([this.ready, new Promise((res) => { const w = () => (this.mapReady ? this.mapReady.then(res) : setTimeout(w, 30)); w() }), ...['au_sign', 'au_asd', 'au_keys', 'au_store', 'au_access', 'au_logo', 'au_bradshaw', 'ca_assessment', 'ca_cash', 'ca_minister', 'ca_g20', 'ca_commons'].map((c) => new Promise((res) => { const v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.src = `/news/${c}.mp4`; v.addEventListener('loadeddata', res, { once: true }); v.addEventListener('error', res, { once: true }); this.vid[c] = v; v.load() }))]); this.buildPanels() }
  // place names printed on the globe itself, at their real coordinates (as ctOS lays "GREATER SAN FRANCISCO BAY AREA" on its
  // map): thin letter-spaced capitals on a plane tangent to the sphere, east along the text, so they turn and tilt with it.
  // [text, lon, lat, width in radians, rotation in degrees, sections it shows in, outlined?]
  buildGeoLabels() { const L = [['AUSTRALIA', 133.5, -24.5, 0.42, -8, 'globe peel', true], ['NEW SOUTH WALES', 146.6, -31.8, 0.17, -14, 'peel line', true], ['VICTORIA', 144.2, -36.9, 0.085, -10, 'line', true],
      ['QUEENSLAND', 144.5, -21.5, 0.16, -12, 'peel', true], ['TASMAN SEA', 158, -38, 0.14, 0, 'peel line', false], ['INDIAN OCEAN', 98, -30, 0.3, 0, 'globe', false], ['CORAL SEA', 155, -17, 0.12, 0, 'peel', false],
      ['SYDNEY', 151.21, -33.87, 0.05, 0, 'globe peel line', false], ['MELBOURNE', 144.96, -37.81, 0.065, 0, 'peel line', false], ['CANBERRA', 149.13, -35.28, 0.055, 0, 'line', false], ['BRISBANE', 153.03, -27.47, 0.06, 0, 'peel', false]]
    this.geoLabels = L.map(([txt, lon, lat, wid, rot, secs, outline]) => { const c = document.createElement('canvas'), x = c.getContext('2d'), fs = 120, f = `${outline ? 300 : 500} ${fs}px "Helvetica Neue", Helvetica, Arial, sans-serif`
      x.font = f; x.letterSpacing = `${fs * 0.3}px`; const tw = Math.ceil(x.measureText(txt).width) + 40; c.width = tw; c.height = 180; const y = c.getContext('2d'); y.font = f; y.letterSpacing = `${fs * 0.3}px`; y.textBaseline = 'middle'
      const city = !outline && /^[A-Z]+$/.test(txt) && ['SYDNEY', 'MELBOURNE', 'CANBERRA', 'BRISBANE'].includes(txt); if (outline) { y.strokeStyle = '#fafafa'; y.lineWidth = 3; y.strokeText(txt, 20, 90) } else { y.fillStyle = city ? '#fafafa' : 'rgba(250,250,250,0.55)'; y.fillText(txt, 20, 90) }
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const hgt = wid * c.height / c.width
      const m = new THREE.Mesh(new THREE.PlaneGeometry(wid, hgt), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0 }))
      // tangent frame at (lon, lat): normal out, east along the text (turned by rot), north up the page; cities sit just east of their point
      const P = this.geoP, pos = P(lon, lat, 1.004), n = pos.clone().normalize(), east = P(lon + 0.5, lat, 1).sub(P(lon, lat, 1)).normalize(), north = new THREE.Vector3().crossVectors(n, east).normalize()
      const r = rot * R, ex2 = east.clone().multiplyScalar(Math.cos(r)).addScaledVector(north, Math.sin(r)), ny = new THREE.Vector3().crossVectors(n, ex2).normalize()
      const at = city ? pos.clone().addScaledVector(ex2, wid / 2 + 0.006) : pos; m.matrixAutoUpdate = false; m.matrix.makeBasis(ex2, ny, n).setPosition(at); this.globeMesh.add(m); return { m, secs: secs.split(' '), outline } }) }
  // low-poly wireframes, several variants that swap on small cuts; edges dropped and broken so it reads as a rough outline
  //  - Australia: the real coastline (decimated) plus scattered inner points, Delaunay-triangulated, inner triangles only
  //  - the hemisphere: a jittered icosphere, sparse, across sea and every country
  buildMeshes() { const P = this.geoP, mk = (edges, col, op, rad) => { const pts = []
      for (const [a, b, keep] of edges) { const A = P(a[0], a[1], rad), B = P(b[0], b[1], rad), n = 4; for (let k = 0; k < n * keep; k++) { const u0 = k / n, u1 = Math.min(keep, (k + 1) / n); pts.push(A.clone().lerp(B, u0).setLength(rad), A.clone().lerp(B, u1).setLength(rad)) } }
      const m = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op })); m.visible = false; this.globeMesh.add(m); return m }
    const ring = this.au[0].filter((_, i) => i % 3 === 0)
    this.auMesh = []; this.worldMesh = []
    for (let v = 0; v < 6; v++) { const pts = ring.map((p) => [p[0], p[1]]); for (let i = 0; pts.length < ring.length + 34 && i < 4000; i++) { const lon = 113 + hash(i + v * 977, 1) * 41, lat = -44 + hash(i + v * 977, 2) * 34; if (this.inside([lon, lat], this.au[0])) pts.push([lon, lat]) }
      const dl = Delaunator.from(pts), seen = new Set(), edges = []
      for (let k = 0; k < dl.triangles.length; k += 3) { const tri = [dl.triangles[k], dl.triangles[k + 1], dl.triangles[k + 2]], c = tri.reduce((acc, j) => [acc[0] + pts[j][0] / 3, acc[1] + pts[j][1] / 3], [0, 0]); if (!this.inside(c, this.au[0])) continue
        for (let e = 0; e < 3; e++) { const i0 = Math.min(tri[e], tri[(e + 1) % 3]), i1 = Math.max(tri[e], tri[(e + 1) % 3]), key = i0 * 9999 + i1; if (seen.has(key)) continue; seen.add(key); const h = hash(key, v + 3); if (h < 0.38) continue; edges.push([pts[i0], pts[i1], h < 0.58 ? 0.3 + h * 0.6 : 1]) } }
      this.auMesh.push(mk(edges, 0xfafafa, 0.5, 1.007))
      // the hemisphere mesh: icosphere vertices jittered per variant, as lon/lat
      const ico = new THREE.IcosahedronGeometry(1, 3), pos = ico.attributes.position, wedges = [], ll = (x, y, z) => { const l = Math.hypot(x, y, z); return [Math.atan2(z, -x) / R - 180, 90 - Math.acos(y / l) / R] }
      for (let k = 0; k < pos.count; k += 3) for (let e = 0; e < 3; e++) { const a = k + e, b = k + (e + 1) % 3, h = hash(a * 7 + b, v + 11); if (h < 0.66) continue
        const ja = (q) => [pos.getX(q) + (hash(Math.round(pos.getX(q) * 999), v) - 0.5) * 0.06, pos.getY(q) + (hash(Math.round(pos.getY(q) * 999), v + 1) - 0.5) * 0.06, pos.getZ(q) + (hash(Math.round(pos.getZ(q) * 999), v + 2) - 0.5) * 0.06]
        wedges.push([ll(...ja(a)), ll(...ja(b)), h < 0.8 ? 0.3 + h * 0.6 : 1]) }
      this.worldMesh.push(mk(wedges, 0x54d483, 0.16, 1.012)) } }
  async prepare(t) { const sec = this.secAt(t); if (!MEDIA[sec]) return; const a = t - S[sec]; await Promise.all(MEDIA[sec].map(([c, , , t0]) => { const v = this.vid[c], lt = Math.max(0, Math.min((v && v.duration ? v.duration : 3) - 0.05, (a - t0) % Math.max(1, (v && v.duration ? v.duration : 3) - 0.1))); if (!v || Math.abs(v.currentTime - lt) < 0.005) return null
      return new Promise((res) => { v.addEventListener('seeked', res, { once: true }); v.currentTime = lt; setTimeout(res, 500) }) })) }
  inside([x, y], ring) { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i], [xj, yj] = ring[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c } return c }
  // orthographic globe projection
  ortho(lon, lat, l0, p0, r, cx, cy) { const cl = Math.cos(lat * R), x = cl * Math.sin((lon - l0) * R), y = Math.cos(p0 * R) * Math.sin(lat * R) - Math.sin(p0 * R) * cl * Math.cos((lon - l0) * R)
    const vis = Math.sin(p0 * R) * Math.sin(lat * R) + Math.cos(p0 * R) * cl * Math.cos((lon - l0) * R); return [cx + x * r, cy - y * r, vis] }
  // flat map of Australia
  mp(lon, lat, s = 1, ox = 0, oy = 0) { return [960 + ox + (lon - 134) * 34 * s, 560 + oy - (lat + 26) * 40 * s] }
  tag(s, x, y, t0, t, px = 16) { this.labelBox(s, x, y, px * 1.7, t0, t, 'left', 700, 40) }
  // the globe section, timed to the reference (0:03-0:11.5): fade up, grow 225 -> 450 px radius while drifting up,
  // slow turn; the date tag types on at 4.0 s with a leader line to the lights; HUD lines, crosses, a target square
  // the shared globe scene: places the sphere (any size, so it also does the close-ups), fills the background, swaps the
  // low-poly meshes on small cuts, pins the trackers and pops the media. cfg: r, cx, cy, lon, lat, fade, sec, a, close
  world(t, cfg) { const g = this.g, { r, cx, cy, a, fade, sec } = cfg
    this.globeOn = cfg; this.placeGlobe(); const cen = this.globeTilt.position
    this.uLights.value = cfg.close ? 0.35 : 1; this.uLand.value = cfg.close ? 0.7 : 1; if (this.cityPts) this.cityPts.visible = !!cfg.close
    const cam = this.camera.position, proj = (lon, lat) => { const q = this.globeMesh.localToWorld(this.geoP(lon, lat, 1)), vis = q.clone().sub(cen).dot(cam.clone().sub(q)) > 0, v = q.clone().project(this.camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, vis] }
    g.clearRect(-400, -400, W + 800, H + 800); g.globalAlpha = fade
    // fill the dark: a faint dot grid, slow dashed rings (globe only), a sparse drifting hairline network
    g.fillStyle = '#1c1c1c'; for (let y = 20; y < H; y += 36) for (let x = 20; x < W; x += 36) g.fillRect(x, y, 2, 2)
    if (!cfg.close) for (let k = 0; k < 3; k++) { g.save(); g.setLineDash([2, 10 + k * 6]); g.lineDashOffset = a * (12 + k * 7) * (k % 2 ? -1 : 1); g.strokeStyle = 'rgba(250,250,250,0.12)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, r * (1.12 + k * 0.16), 0, 7); g.stroke(); g.restore() }
    const net = Array.from({ length: 16 }, (_, k) => [hash(k, 41) * W + Math.sin(a * 0.4 + k) * 40, hash(k, 42) * H + Math.cos(a * 0.33 + k * 2) * 30]).filter(([x, y]) => cfg.close || Math.hypot(x - cx, y - cy) > r * 1.05)
    g.strokeStyle = 'rgba(84,212,131,0.14)'; g.lineWidth = 1; for (let i = 0; i < net.length; i++) for (let j = i + 1; j < net.length; j++) { const dd = Math.hypot(net[i][0] - net[j][0], net[i][1] - net[j][1]); if (dd < 220) { g.beginPath(); g.moveTo(...net[i]); g.lineTo(...net[j]); g.stroke() } }
    net.forEach(([x, y], k) => { g.fillStyle = k % 4 ? 'rgba(250,250,250,0.5)' : GREEN; g.fillRect(x - 1.5, y - 1.5, 3, 3) })
    // background trackers drifting through the space, with ids
    for (let k = 0; k < 5; k++) { const x = (hash(k, 61) * W + a * (20 + 30 * hash(k, 62))) % W, y = hash(k, 63) * H, s = 14 + 10 * hash(k, 64); if (!cfg.close && Math.hypot(x - cx, y - cy) < r * 1.08) continue
      g.strokeStyle = 'rgba(250,250,250,0.45)'; g.lineWidth = 1; g.strokeRect(x - s / 2, y - s / 2, s, s); g.beginPath(); g.moveTo(x - s, y); g.lineTo(x - s / 2, y); g.moveTo(x + s / 2, y); g.lineTo(x + s, y); g.stroke(); this.text(`TRK_${String(k * 13 + 7).padStart(3, '0')}`, x + s, y - s / 2 - 6, 11, MUTED) }
    // the low-poly meshes swap variant every half second (small cuts)
    (this.geoLabels || []).forEach(({ m, secs }, i) => { m.material.opacity = secs.includes(sec) ? ex(seg(a, 0.6 + i * 0.12, 1.1 + i * 0.12)) * 0.95 : 0 })
    const vi = Math.floor(t / 0.5) % 6; (this.auMesh || []).forEach((m, i) => { m.visible = i === vi && (cfg.close || a > 1.2) }); (this.worldMesh || []).forEach((m, i) => { m.visible = i === (vi + 2) % 6 && (cfg.close || a > 0.8) })
    // trackers pinned to cities: a square, a tick out, the code and what was hit there
    const tp = TRACK.map(([lon, lat]) => proj(lon, lat)), big = cfg.close ? 1.5 : 1, few = !cfg.close
    TRACK.forEach(([, , code, lab], k) => { const [x, y, v] = tp[k], t0 = (cfg.close ? 0.2 : 3.0) + k * (cfg.close ? 0.08 : 0.22); if ((few && k > 5) || !v || a < t0 || x < -40 || x > W + 40 || y < -40 || y > H + 40) return; const u = back(seg(a, t0, t0 + 0.3), 2.4), s = (k < 6 ? 16 : 11) * u * big
      g.strokeStyle = 'rgba(250,250,250,0.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 * big, y - 16 * big); g.stroke()
      const NUM = { SYD: '14.0M', MEL: '5.0M', CBR: '', BNE: '', HBA: '' }; this.ctTag(x + 26 * big, y - 20 * big, lab && a > t0 + 0.3 ? `${code} · ${lab}` : code, a > t0 + 0.5 ? NUM[code] || '' : '', k < 2) })
    // media panels: the news footage popping off its city, joined by a leader line
    ;(sec === 'globe' ? [] : MEDIA[sec] || []).forEach(([c, ti, label, t0, side, oy]) => { if (a < t0) return; const [x, y, v] = tp[ti]; if (!v) return; const u = back(seg(a, t0, t0 + 0.35), 2), pw = 330 * u, ph = 186 * u
      const px = side < 0 ? Math.max(40, (cfg.close ? 120 : cx - r - 380)) : Math.min(W - 380, cfg.close ? W - 440 : cx + r + 50), py = Math.max(60, Math.min(H - 240, (cfg.close ? H / 2 : cy) + oy * (cfg.close ? 600 : r)))
      g.strokeStyle = 'rgba(250,250,250,0.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(px + (side < 0 ? pw : 0), py + ph / 2); g.stroke(); const vv = this.vid[c]
      g.fillStyle = '#000'; g.fillRect(px, py, pw, ph); if (vv && vv.readyState >= 2) { g.filter = 'saturate(0.2) contrast(1.1) brightness(0.85)'; g.drawImage(vv, px, py, pw, ph); g.filter = 'none' }
      g.fillStyle = 'rgba(0,0,0,0.2)'; for (let sy = py; sy < py + ph; sy += 4) g.fillRect(px, sy, pw, 1.4); g.strokeStyle = PAPER; g.lineWidth = 1.5; g.strokeRect(px, py, pw, ph)
      if (u > 0.8) { g.fillStyle = PAPER; g.fillRect(px, py - 22, pw, 22); this.text(label, px + 8, py - 11, 12, INK, 700) } })
    g.globalAlpha = 1; return { tp, proj } }
  // section 1 (ref 0:03-0:11.5): the whole globe, growing and drifting up, the date tag, the coastal target
  globe(t) { const g = this.g, a = t - S.globe, gr = seg(a, 0.6, 7.6), r = lerp(250, 520, 1 - Math.pow(1 - gr, 1.4)), cx = 965, cy = lerp(440, 336, gr), fade = ex(seg(a, 0, 1.0))
    const { tp } = this.world(t, { r, cx, cy, lon: 126 + a * 1.4, lat: -2 + a * 0.3, fade, sec: 'globe', a }), [sx, sy, vis] = tp[0]
    // the panels: popping in at their quadrant, drifting, then pushing towards the camera in the last second before the cut
    const push = Math.pow(seg(a, S.peel - 1.3, S.peel), 2.2)
    ;(this.globePanels || []).forEach((p, i) => { const u = back(seg(a, p.t0, p.t0 + 0.4), 1.8); p.m.visible = u > 0; if (u <= 0) return; const d = p.d * (1 - 0.93 * push * (0.8 + 0.2 * hash(i, 9)))
      const sx = p.sx + Math.sin(a * 0.5 + i) * 14, sy = p.sy + Math.cos(a * 0.4 + i * 2) * 10, kk = (2 * d * Math.tan(2 * R)) / H
      p.m.position.set((sx - W / 2) * kk, (H / 2 - sy) * kk, this.D0 - d); p.m.scale.setScalar(Math.max(0.001, u)); p.m.rotation.set(0, (sx < W / 2 ? 0.18 : -0.18) * (1 - push), 0); this.drawPanel(p, seg(a, p.t0, p.t0 + 0.9))
      p.m.updateMatrixWorld(); const q = p.m.localToWorld(new THREE.Vector3((sx < W / 2 ? 0.5 : -0.5) * p.m.geometry.parameters.width, 0, 0)).project(this.camera), [x, y, v] = tp[MEDIA.globe[i][1]]; if (!v || push > 0.3) return
      const dd = ex(seg(a, p.t0 + 0.1, p.t0 + 0.6)), qx = (q.x + 1) / 2 * W, qy = (1 - q.y) / 2 * H; g.globalAlpha = fade * 0.8; g.strokeStyle = i < 2 ? GREEN : PAPER; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (qx - x) * dd, y + (qy - y) * dd); g.stroke(); g.globalAlpha = 1 })
    g.globalAlpha = fade; g.strokeStyle = 'rgba(250,250,250,0.55)'; g.lineWidth = 1.2
    const dx0 = 1400 + a * 22, dy0 = 90 - a * 4, dx1 = 1260 + a * 30, dy1 = 900; g.beginPath(); g.moveTo(dx0, dy0); g.lineTo(dx1, dy1); g.stroke(); this.text('10', dx0 + 8, dy0, 12, SOFT); this.text('9', dx1 + 8, dy1, 12, SOFT)
    g.beginPath(); g.moveTo(330, 210); g.lineTo(470, 90); g.moveTo(330, 210); g.lineTo(300, 300); g.stroke(); g.fillStyle = PAPER; g.fillRect(298, 298, 5, 5); this.text('5', 310, 302, 12, SOFT)
    for (let k = 0; k < 18; k++) { const x = hash(k, 11) * W, y = hash(k, 12) * H, s = 5; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x + s, y); g.moveTo(x, y - s); g.lineTo(x, y + s); g.stroke() }
    if (a > 5.5 && vis) { const u = ex(seg(a, 5.5, 5.9)), tx = sx + 18, ty = sy - 20; g.strokeRect(tx - 22 * u, ty - 22 * u, 44 * u, 44 * u); g.beginPath(); g.moveTo(tx + 22, ty - 22); g.lineTo(cx + r + 90, ty - 80); g.stroke(); g.strokeRect(cx + r + 90, ty - 96, 18, 18) }
    if (a > 4) { const sc = r / 432, px = 40 * sc, bw = 516 * sc, bh = 76 * sc, bx = cx - bw / 2 + 5 * sc, by = cy + r * 0.95, n = Math.floor(seg(a, 4.0, 4.55) * 13)
      g.beginPath(); g.moveTo(bx + bw * 0.08, by); g.lineTo(sx, sy); g.stroke(); g.fillStyle = PAPER; g.fillRect(bx, by, bw, bh)
      g.font = `500 ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`; g.letterSpacing = `${px * 0.1}px`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = INK
      const full = 'DECEMBER 2026', fw = g.measureText(full).width; g.fillText(full.slice(0, n), bx + (bw - fw) / 2, by + bh / 2 + 2); g.letterSpacing = '0px' }
    g.globalAlpha = 1 }
  // section 2 (ref 0:11.5-0:15): close on Australia on the same globe; the attack clusters grow on the breached cities
  // the map camera: tilted over the flat map, looking at tgt from dist at tilt (radians from straight down)
  mapCam(tgt, dist, tilt, yaw, roll) { const cp = [tgt[0] + Math.sin(yaw) * dist * Math.sin(tilt), tgt[1] - Math.cos(yaw) * dist * Math.sin(tilt), dist * Math.cos(tilt)]
    this.setCam(38, cp, tgt, 1000, roll) }
  projMap(lon, lat) { const [x, y] = mapXY(lon, lat), v = new THREE.Vector3(x, y, 3).project(this.camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z < 1] }
  // long hairlines across the whole frame, each through a hub, at its own angle, drawing on from the hub outwards
  mapFootage(sec, t, a) { const g = this.g, L = this.mapList[sec], out = []; this.mapPanels.visible = true; this.mapPanels.children.forEach((m) => { m.visible = false })
    L.forEach((p) => { const u = back(seg(a, p.t0, p.t0 + 0.4), 1.6); p.m.visible = u > 0; if (u <= 0) return; p.m.scale.setScalar(Math.max(0.001, u)); p.m.quaternion.copy(this.camera.quaternion); this.drawPanel(p, seg(a, p.t0, p.t0 + 0.9)); p.m.updateMatrixWorld()
      const [hx, hy] = mapXY(HUBS[p.hub][0], HUBS[p.hub][1]), h = new THREE.Vector3(hx, hy, 130).project(this.camera), hw = p.w / 2, hh = hw * 340 / 512
      const cs = [[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh]].map(([x, y]) => p.m.localToWorld(new THREE.Vector3(x, y, 0))), cp = cs.map((v) => { const q = v.clone().project(this.camera); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H] })
      const HX = (h.x + 1) / 2 * W, HY = (1 - h.y) / 2 * H; cp.forEach(([x, y], k) => { const d = ex(seg(a, p.t0 + 0.1 + k * 0.08, p.t0 + 0.6 + k * 0.08)); if (d <= 0) return; g.strokeStyle = p.hub < 2 ? 'rgba(84,212,131,0.75)' : 'rgba(250,250,250,0.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(HX, HY); g.lineTo(HX + (x - HX) * d, HY + (y - HY) * d); g.stroke() })
      cs.forEach((v) => out.push([v, '', false, p.t0 + 0.2])) }); return out }
  mapWeb(t, t0, extra = []) { const A = HUBS.map(([lon, lat, name, hit], h) => { const [x, y] = mapXY(lon, lat); return [new THREE.Vector3(x, y, 130), hit ? hit.toUpperCase() : '', h < 2] })
    for (let k = 0; k < 10; k++) { const [x, y] = mapXY(118 + hash(k, 71) * 34, -40 + hash(k, 72) * 26); A.push([new THREE.Vector3(x + Math.sin(t * 0.6 + k) * 80, y + Math.cos(t * 0.5 + k) * 60, 130 + hash(k, 73) * 260), '']) }
    this.web(A.concat(extra.map(([v, l, h, b]) => [v, l, h, b - 0.2])), t, t0) }
  crossLines(t, a, sec) { const g = this.g; this.mapWeb(t, t - a + 0.2, this.mapFootage(sec, t, a)); HUBS.forEach(([lon, lat], h) => { const [x, y, v] = this.projMap(lon, lat); if (!v) return; const ang = hash(h, 91) * Math.PI + a * 0.04 * (h % 2 ? 1 : -1), u = ex(seg(a, 0.2 + h * 0.1, 0.9 + h * 0.1)), L = 2600 * u
      g.strokeStyle = h < 2 ? 'rgba(84,212,131,0.55)' : 'rgba(250,250,250,0.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - Math.cos(ang) * L, y - Math.sin(ang) * L); g.lineTo(x + Math.cos(ang) * L, y + Math.sin(ang) * L); g.stroke() })
    for (let k = 0; k < 3; k++) { const y = H * (0.2 + 0.3 * k) + Math.sin(t * 0.3 + k) * 30, u = ex(seg(a, 0.1 + k * 0.15, 0.8 + k * 0.15)); this.g.strokeStyle = 'rgba(250,250,250,0.14)'; this.g.beginPath(); this.g.moveTo(0, y); this.g.lineTo(W * u, y - 120 + k * 80); this.g.stroke() } }
  // section 2 (ref 0:11.5-0:15): the whole continent, tilted, the attack clusters growing on the hit cities
  peel(t) { const g = this.g, a = t - S.peel; this.map.group.visible = true; drawMapLayer(this, t, a, 'attack')
    const [tx, ty] = mapXY(135, -28); this.mapCam([tx + a * 70, ty, 0], 5600 - a * 280, 0.6, -0.12 + a * 0.03, -0.03); this.crossLines(t, a, 'peel')
    const title = '2026 Attacks'; g.font = '700 64px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = PAPER; g.fillText(title.slice(0, Math.floor(seg(a, 0.2, 0.8) * title.length)), 120, 120); g.fillStyle = SOFT; g.fillRect(120, 162, 720 * ex(seg(a, 0.2, 0.7)), 2)
    const [sx, sy] = this.projMap(151.21, -33.87); this.labelBox('Woolworths', sx + 40, sy - 34, 34, S.peel + 1.0, t, 'left', 700, 30); this.labelBox('14,000,000 customers', sx + 40, sy + 12, 24, S.peel + 1.3, t, 'left', 500, 34) }
  // section 3 (ref 0:15-0:18.5): close and steep over the south-east; Australia Post's label at Melbourne
  line(t) { const g = this.g, a = t - S.line; this.map.group.visible = true; drawMapLayer(this, t, a + 2, 'post')
    const [tx, ty] = mapXY(146.5, -36.2); this.mapCam([tx - a * 90, ty + a * 40, 0], 2300 - a * 120, 0.9, 0.35 - a * 0.05, 0.04); this.crossLines(t, a, 'line')
    const [mx, my] = this.projMap(144.96, -37.81); this.labelBox('AUSTRALIA POST', mx + 40, my - 30, 40, S.line + 0.6, t, 'left', 700, 30); this.labelBox('5,000,000 customers', mx + 40, my + 22, 26, S.line + 0.9, t, 'left', 500, 34) }
  // news panels as 3D planes: a canvas per panel (white header bar with black type, the footage greyed, scanlines, frame)
  makePanel(clip, header, w) { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 340; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 340 / 512), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.visible = false; return { m, cv, tx, clip, header } }
  drawPanel(p, u) { const c = p.cv.getContext('2d'), v = this.vid[p.clip]; c.clearRect(0, 0, 512, 340); if (u <= 0) return; const hh = 52, vh = Math.round((340 - hh) * Math.min(1, u * 1.4))
    c.fillStyle = '#000'; c.fillRect(0, hh, 512, vh); if (v && v.readyState >= 2) { c.filter = 'grayscale(0.85) contrast(1.25) brightness(0.9)'; c.drawImage(v, 0, hh, 512, 340 - hh); c.filter = 'none'; c.clearRect(0, hh + vh, 512, 340) }
    c.fillStyle = 'rgba(0,0,0,0.28)'; for (let y = hh; y < hh + vh; y += 4) c.fillRect(0, y, 512, 1.5)
    c.fillStyle = PAPER; c.fillRect(0, 0, 512 * Math.min(1, u * 2), hh); c.font = '700 28px "Helvetica Neue", Helvetica, Arial, sans-serif'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText(p.header.slice(0, Math.floor(seg(u, 0.3, 0.8) * p.header.length)), 14, hh / 2 + 1)
    c.strokeStyle = PAPER; c.lineWidth = 3; c.strokeRect(1.5, hh, 509, vh - 1.5); p.tx.needsUpdate = true }
  buildPanels() { const P = this.geoP
    this.globePanels = MEDIA.globe.map(([clip, , header, t0, sx, sy, pw, f]) => { const d = this.D0 * f, k = (2 * d * Math.tan(2 * R)) / H, p = this.makePanel(clip, header, pw * k); Object.assign(p, { t0, sx, sy, d, k }); this.scene.add(p.m); return p })
    this.mapPanels = new THREE.Group(); this.mapList = {}; for (const sec of ['peel', 'line']) this.mapList[sec] = MEDIA[sec].map(([clip, hub, header, t0, lon, lat, z, w]) => { const p = this.makePanel(clip, header, w), [x, y] = mapXY(lon, lat); p.m.position.set(x, y, z); Object.assign(p, { t0, hub, w }); this.mapPanels.add(p.m); return p })
    this.mapPanels.visible = false; this.scene.add(this.mapPanels)
    this.buildUnpack(); this.buildOffice()
    this.cardPanels = new THREE.Group(); this.cardList = MEDIA.card.map(([clip, , header, t0, x, y, z]) => { const p = this.makePanel(clip, header, 330); p.m.position.set(x, y, z); p.t0 = t0; this.cardPanels.add(p.m); return p }); this.cardPanels.visible = false; this.scene.add(this.cardPanels)
    this.fieldPanels = new THREE.Group(); this.fieldList = MEDIA.field.map(([clip, , header, t0, x, y, z, rot]) => { const p = this.makePanel(clip, header, 640); p.m.position.set(x, y, z); p.m.rotation.y = rot; p.t0 = t0; this.fieldPanels.add(p.m); return p })
    // the dots of the web: corners and centres of the panels plus free points through the space
    this.fieldDots = []; for (let k = 0; k < 22; k++) this.fieldDots.push(new THREE.Vector3((hash(k, 51) - 0.5) * 3600, (hash(k, 52) - 0.5) * 1700, -2200 - hash(k, 53) * 2200))
    this.fieldPanels.visible = false; this.scene.add(this.fieldPanels) }
  // the installer, unpacked: its layers as slices (installer, folders, archive, bundle, config, env file); the last holds the
  // key line. Names only, every value masked.
  buildUnpack() { const F = '"Helvetica Neue", Helvetica, Arial, sans-serif', SL = [
      ['Setup-2.4.1.exe', 'installer', ['Windows installer · 148.2 MB', 'signed · 14 Nov 2026', '', 'unpacks to:', '  resources/', '  app.asar', '  node_modules/']],
      ['resources/', 'folder', ['app.asar', 'app-update.yml', 'icons/', 'locales/', 'elevate.exe', 'licenses.json']],
      ['app.asar', 'archive', ['package.json', 'dist/main.js', 'dist/preload.js', 'dist/renderer/', 'dist/config.js', 'node_modules/', '.env.production']],
      ['dist/main.js', 'bundle', ['const{app:e,BrowserWindow:t}=require("electron")', 'function n(){return new t({width:1280,height:800})}', 'e.whenReady().then(()=>{n();r()})', 'const r=()=>fetch(c.API+"/v1/sync",{headers:h})', 'const h={Authorization:"Bearer "+c.TOKEN}', 'module.exports={start:n}']],
      ['dist/config.js', 'config', ['module.exports = {', '  API: "https://api.••••••.com",', '  REGION: "ap-southeast-2",', '  TOKEN: process.env.APP_TOKEN,', '  DEBUG: false', '}']],
      ['.env.production', 'secrets', ['NODE_ENV=production', 'MONGODB_URI=mongodb+srv://••••••••', 'BOX_CLIENT_SECRET=••••••••••••', 'GEMINI_API_KEY=AIza••••••••••••••••', 'CIRCLECI_TOKEN=••••••••••••', 'APP_TOKEN=••••••••']]]
    this.unpack = new THREE.Group(); this.slices = SL.map(([name, kind, lines], i) => { const c = document.createElement('canvas'); c.width = 1100; c.height = 680; const g = c.getContext('2d'), last = i === SL.length - 1
      g.fillStyle = 'rgba(12,12,12,0.92)'; g.fillRect(0, 0, 1100, 680); g.strokeStyle = last ? GREEN : PAPER; g.lineWidth = 4; g.strokeRect(2, 2, 1096, 676)
      g.fillStyle = PAPER; g.fillRect(0, 0, 1100, 78); g.fillStyle = INK; g.font = `700 44px ${F}`; g.textBaseline = 'middle'; g.fillText(name, 28, 41); g.font = `500 24px ${F}`; g.textAlign = 'right'; g.fillText(kind.toUpperCase(), 1072, 42); g.textAlign = 'left'
      g.fillStyle = 'rgba(250,250,250,0.12)'; for (let y = 100; y < 680; y += 54) g.fillRect(28, y + 46, 1044, 1)
      lines.forEach((l, k) => { const y = 128 + k * 54, hot = last && l.startsWith('GEMINI'); if (hot) { g.fillStyle = GREEN; g.fillRect(16, y - 26, 1068, 52) } g.fillStyle = hot ? INK : last && l.includes('•') ? PAPER : 'rgba(250,250,250,0.7)'; g.font = `${hot ? 700 : 400} 32px ${F}`; g.fillText(l, 30, y) })
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1100, 680), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 30 - i; this.unpack.add(m); return m })
    // a green scan plane that runs back through the layers
    this.scanPlane = new THREE.Mesh(new THREE.PlaneGeometry(1180, 4), new THREE.MeshBasicMaterial({ color: 0x54d483 })); this.unpack.add(this.scanPlane)
    const dq = new THREE.InstancedMesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ color: 0xfafafa, transparent: true, opacity: 0.7, depthWrite: false }), 420), M4 = new THREE.Matrix4()
    this.bgDots = []; for (let k = 0; k < 420; k++) { const v = new THREE.Vector3((hash(k, 81) - 0.5) * 5200, (hash(k, 82) - 0.5) * 3000, 900 - hash(k, 83) * 4200); this.bgDots.push(v); M4.makeTranslation(v.x, v.y, v.z); dq.setMatrixAt(k, M4) } this.unpack.add(dq)
    this.unpack.visible = false; this.scene.add(this.unpack) }
  // the server room, after the wireframe interiors in Watch Dogs 2's ctOS introduction (0:58-1:05): white hairline edges,
  // a fine point cloud on every surface, windows on the back wall; the installer build on a desk at the end of the aisle
  buildOffice() { const O = new THREE.Group(), LM = (op) => new THREE.LineBasicMaterial({ color: 0xfafafa, transparent: true, opacity: op, depthWrite: false }), pts = []
    const box = (w, h, d, x, y, z, op = 0.8) => { const geo = new THREE.BoxGeometry(w, h, d), e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), LM(op)); e.position.set(x, y + h / 2, z); O.add(e)
      const n = Math.round((w * h + h * d + w * d) / 900); for (let k = 0; k < n; k++) { const f = Math.floor(hash(k, x + z) * 3), u = hash(k, 7 + y) - 0.5, v = hash(k, 9 + z) - 0.5, sd = hash(k, 3) < 0.5 ? -0.5 : 0.5
        pts.push(f === 0 ? [x + sd * w, y + h / 2 + u * h, z + v * d] : f === 1 ? [x + u * w, y + h / 2 + sd * h, z + v * d] : [x + u * w, y + h / 2 + v * h, z + sd * d]) } return e }
    const lines = (arr, op = 0.6) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr.flat(), 3)); const l = new THREE.LineSegments(g, LM(op)); O.add(l); return l }
    // the room: floor tiles, walls' edges, the back wall's windows, ceiling trays
    const fl = []; for (let x = -1200; x <= 1200; x += 120) fl.push([x, 0, -1700], [x, 0, 500]); for (let z = -1700; z <= 500; z += 120) fl.push([-1200, 0, z], [1200, 0, z]); lines(fl, 0.14)
    lines([[-1200, 0, -1700], [-1200, 640, -1700], [1200, 0, -1700], [1200, 640, -1700], [-1200, 640, -1700], [1200, 640, -1700], [-1200, 640, -1700], [-1200, 640, 500], [1200, 640, -1700], [1200, 640, 500]], 0.5)
    for (let k = 0; k < 4; k++) { const x0 = -1050 + k * 540; box(420, 340, 6, x0 + 210, 170, -1697, 0.55); lines([[x0 + 140, 170, -1694], [x0 + 140, 510, -1694], [x0 + 280, 170, -1694], [x0 + 280, 510, -1694], [x0, 340, -1694], [x0 + 420, 340, -1694]], 0.4) }
    for (const x of [-350, 350]) { box(60, 18, 2000, x, 560, -600, 0.4); for (let z = -1500; z < 400; z += 100) lines([[x - 30, 560, z], [x - 30, 578, z]], 0.3) }
    // the racks, two rows facing the aisle, rack units ruled across their fronts
    this.racks = []; for (let k = 0; k < 10; k++) { const side = k < 5 ? -1 : 1, z = -1250 + (k % 5) * 270, x = side * 380; (this.rackEdges = this.rackEdges || []).push(box(110, 420, 220, x, 0, z, 0.85))
      const ru = []; for (let y = 30; y < 410; y += 22) ru.push([x - side * 55, y, z - 105], [x - side * 55, y, z + 105]); lines(ru, 0.35); this.racks.push(new THREE.Vector3(x - side * 56, 420, z)) }
    // the desk at the end of the aisle: monitors, the laptop with the installer build; a camera on the ceiling
    box(520, 8, 180, 0, 150, -1480, 0.8); for (const x of [-240, 240]) box(8, 150, 170, x, 0, -1480, 0.6); box(180, 110, 10, -120, 158, -1540, 0.8); box(180, 110, 10, 120, 158, -1540, 0.8); box(120, 6, 80, 0, 158, -1450, 0.9); box(120, 76, 4, 0, 164, -1490, 0.9)
    this.laptop = new THREE.Vector3(0, 170, -1450); box(40, 30, 50, -1100, 590, 300, 0.8); lines([[-1100, 590, 325], [-1060, 540, 420], [-1100, 590, 325], [-1140, 540, 420]], 0.6); this.camAt = new THREE.Vector3(-1100, 610, 300)
    // the point cloud
    for (let k = 0; k < 2500; k++) pts.push([(hash(k, 61) - 0.5) * 2400, 0, -1700 + hash(k, 62) * 2200]); const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3))
    O.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xfafafa, transparent: true, opacity: 0.75, depthWrite: false })))
    O.visible = false; this.office = O; this.scene.add(O) }
  // the ctOS tag of the original trailer (0:46-0:50): a white box, letter-spaced small caps in black, a tail down to the thing
  boxTag(x, y, label, u, hot) { this.sfxOnce('bt|' + String(label).split(' · ')[0], u > 0, (S) => S.pop(hot ? 1 : 0.7, (x - 960) / 1400)); if (u <= 0) return; const g = this.g; g.font = '600 15px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.letterSpacing = '3px'; const w = (g.measureText(label).width + 20) * Math.min(1, u * 1.6), bx = x + 6, by = y - 44
    g.strokeStyle = hot ? GREEN : PAPER; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(bx, by + 26); g.stroke(); g.fillStyle = hot ? GREEN : PAPER; g.fillRect(bx, by, w, 26); g.beginPath(); g.moveTo(bx, by + 26); g.lineTo(bx + 10, by + 26); g.lineTo(bx, by + 34); g.fill()
    if (u > 0.5) { g.fillStyle = INK; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(label.slice(0, Math.floor(seg(u, 0.5, 1) * label.length)), bx + 10, by + 14) } g.letterSpacing = '0px' }
  // the cuts: a big element passes the lens, motion-blurred, and the cut happens while it covers the frame; the frame
  // flashes out of focus around it. Three elements in turn: a giant ctOS card, a stack of stripe bars, tiles rushing in.
  // Returns how close to the cut (0..0.25) for the depth-of-field flash.
  wipe(t) { const CUTS = [S.peel, S.line, S.who, S.field, S.card, S.secret, S.exposed], k = CUTS.findIndex((c) => Math.abs(t - c) < 0.25); if (k < 0) return 0
    const ct = CUTS[k], q = (t - ct) / 0.25, g = this.g, bump = 1 - Math.abs(q), kind = k % 3, NEXT = ['2026 ATTACKS', 'AUSTRALIA POST', 'WHO', 'THE FIELD', 'ARTEX', 'INSIDE', 'EXPOSED'][k]
    // blur what is on the HUD already, then draw the element on top
    const tg = this.prevG, bl = 14 * bump * bump; if (bl > 0.5) { tg.clearRect(0, 0, W, H); tg.filter = `blur(${bl}px)`; tg.drawImage(this.cv, 0, 0); tg.filter = 'none'; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.drawImage(this.prevCv, 0, 0) }
    const mb = 4 + 26 * bump; g.save(); g.filter = `blur(${mb}px)`
    if (kind === 0) { // the card: a slab wider than the frame with a white header bar, tilted, sweeping left to right
      const c = W / 2 + q * 2.1 * W; g.translate(c, H / 2); g.rotate(-0.07); const w2 = 1.35 * W, h2 = 0.85 * H
      g.fillStyle = '#101010'; g.fillRect(-w2, -h2, 2 * w2, 2 * h2); g.fillStyle = PAPER; g.fillRect(-w2, -h2, 2 * w2, 150); g.fillStyle = 'rgba(250,250,250,0.1)'; for (let y = -h2 + 200; y < h2; y += 60) g.fillRect(-w2, y, 2 * w2, 2)
      g.strokeStyle = PAPER; g.lineWidth = 6; g.strokeRect(-w2, -h2, 2 * w2, 2 * h2); g.fillStyle = INK; g.font = '700 110px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.textBaseline = 'middle'; g.fillText(NEXT, -W * 0.45, -h2 + 78) }
    else if (kind === 1) { // stripe bars, staggered, paper / ink / green
      const n = 9, bh = H / n + 6; for (let i = 0; i < n; i++) { const qi = q + (i - 4) * 0.035 * (k % 2 ? 1 : -1), c = W / 2 + qi * 2.2 * W; g.fillStyle = i % 3 === 0 ? PAPER : i % 3 === 1 ? '#0e0e0e' : GREEN; g.fillRect(c - 1.3 * W, i * (H / n) - 3, 2.6 * W, bh) } }
    else { // tiles rushing in: squares grow from their centres to cover, then shrink away
      const cx = 8, cy = 5, cs = W / cx; for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) { const d = Math.hypot(i - 3.5, j - 2) / 4.3, sc = clamp01((1 - Math.abs(q) * 1.25) * 1.25 - d * 0.25) * 1.08; if (sc <= 0) continue
        const x = (i + 0.5) * cs, y = (j + 0.5) * (H / cy), w = cs * sc, h = (H / cy) * sc; g.fillStyle = hash(i, j + k) < 0.15 ? GREEN : '#0e0e0e'; g.fillRect(x - w / 2, y - h / 2, w, h); g.strokeStyle = 'rgba(250,250,250,0.7)'; g.lineWidth = 2; g.strokeRect(x - w / 2, y - h / 2, w, h) } }
    g.restore(); this.tex.needsUpdate = true; return 0.25 - Math.abs(t - ct) }
  // the ctOS HUD (after Watch Dogs 2's ctOS introduction, reference/yt_scyA9cnbja4): the narration as a lower-third subtitle,
  // bottom centre at 90% down, small white sans, no box, on every shot; a segmented badge top right with a white bar of tiny
  // lines and leader lines into the scene. Captions are written from the verified facts; swap in the voice-over lines.
  hudLayer(t, sec) { const g = this.g, CAP = { globe: 'In December 2026, a wave of cyber attacks hit Australian companies.', peel: 'At Woolworths alone, about 14 million customers.',
      line: 'Australia Post: about 5 million customers.', who: 'No attacker has been named.', field: 'The software people install can carry the keys with it.',
      card: "Canada's Cyber Centre: AI tools now do in minutes what took weeks.", secret: 'We found keys shipped inside desktop installers.', exposed: '238 secrets across 20 of 54 apps. We held them back.' }
    const cap = window.__noCap ? null : (this.CAP || CAP)[sec]; if (cap) { g.font = '500 24px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillText(cap, 961, 971); g.fillStyle = PAPER; g.fillText(cap, 960, 969) }
    const bx = 1560, by = 54, cw = 46, ch = 58, L = ['c', 'K'], u = ex(seg(t, 0.3, 0.8)); if (u <= 0) return
    g.globalAlpha = u; L.forEach((c, i) => { g.fillStyle = GREEN; g.fillRect(bx + i * (cw + 3), by, cw, ch); g.font = '800 52px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.textAlign = 'center'; g.fillStyle = INK; g.fillText(c, bx + i * (cw + 3) + cw / 2, by + ch / 2 + 3) })
    g.fillStyle = PAPER; g.fillRect(bx, by + ch + 4, 2 * cw + 3, 5); g.fillStyle = 'rgba(250,250,250,0.55)'; for (let k = 0; k < 5; k++) g.fillRect(bx, by + ch + 14 + k * 7, 40 + hash(k, 3) * 50, 2)
    this.text(this.brand || 'cyberKit', bx + 2 * cw + 12, by + 16, 15, PAPER, 700); this.text(this.brandSub || '2.0', bx + 2 * cw + 12, by + 36, 15, GREEN, 700)
    g.strokeStyle = 'rgba(250,250,250,0.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx + 20, by + ch + 50); g.lineTo(bx - 420 + Math.sin(t * 0.4) * 60, 420); g.moveTo(bx + 60, by + ch + 50); g.lineTo(bx - 120 + Math.cos(t * 0.3) * 50, 560); g.stroke(); g.globalAlpha = 1 }
  // a ctOS map tag: a tiny white square icon, an uppercase label, an optional number with its own square
  ctTag(x, y, label, num, hot) { const g = this.g; g.fillStyle = hot ? GREEN : PAPER; g.fillRect(x - 5, y - 5, 10, 10); g.fillStyle = INK; g.fillRect(x - 2, y - 2, 4, 4)
    this.text(label.toUpperCase(), x + 12, y + 1, 15, hot ? GREEN : PAPER, 700); if (num) { const nx = x + 18 + this.tw(label.toUpperCase(), 15, 700); g.strokeStyle = PAPER; g.lineWidth = 1.2; g.strokeRect(nx, y - 5, 10, 10); this.text(num, nx + 15, y + 1, 18, PAPER, 500) } }
  // ctOS type throughout this act: Helvetica-style sans, black on white highlighter boxes; no mono
  font(px, w = 400) { this.g.font = `${w} ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif` }
  // ---- the 3D sections, after Mattias Peresini's Watch Dogs "H_IDE" (reference/peresini_hide): cards floating in depth,
  // hairline networks in space, a point-cloud figure, a 3D waveform, titles assembling from pixel blocks; depth of field.
  setCam(fov, pos, look, dp, roll = 0) { const c = this.camera; c.fov = fov; c.updateProjectionMatrix(); c.position.set(...pos); c.up.set(Math.sin(roll), Math.cos(roll), 0); c.lookAt(...look)
    this.hud.position.set(0, 0, -dp); const sc = 2 * dp * Math.tan((fov / 2) * R) / H; this.hud.scale.set(sc, sc, 1) }
  atlasCard(i) { const c = this.atlas.getContext('2d'), cw = 512, ch = 320, x = (i % 4) * cw, y = Math.floor(i / 4) * ch
    c.save(); c.translate(x, y); c.fillStyle = '#0e1110'; c.fillRect(0, 0, cw, ch); c.strokeStyle = 'rgba(250,250,250,0.55)'; c.lineWidth = 3; c.strokeRect(2, 2, cw - 4, ch - 4)
    const T = (s, tx, ty, px, col, w = 400) => { c.font = `${w} ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`; c.fillStyle = col; c.textBaseline = 'middle'; c.fillText(s, tx, ty) }
    if (i < 8) { // an installer / app window, name blocked out
      c.fillStyle = '#1d2220'; c.fillRect(2, 2, cw - 4, 40); T(`APP_${String(i * 7 + 3).padStart(2, '0')} / 54`, 16, 22, 20, PAPER, 700); c.fillStyle = '#6b6b6b'; c.fillRect(250, 14, 150 + hash(i, 1) * 80, 16)
      for (let k = 0; k < 6; k++) { c.fillStyle = k === 2 ? GREEN : '#3a3f3d'; c.fillRect(20, 64 + k * 36, 90 + hash(i, k) * 110, 12) } for (let k = 0; k < 9; k++) { const h = 30 + hash(k, i) * 140; c.fillStyle = k === 5 ? GREEN : '#4a4f4d'; c.fillRect(260 + k * 24, 300 - h, 14, h) }
      T('installer · static analysis', 20, 294, 16, MUTED) }
    else if (i < 16) { // a masked secret line, as found in an installer (kinds from cyberkit.db, no values)
      const L = [['MONGODB_URI', 'mongodb+srv://••••:••••@••••'], ['BOX_CLIENT_SECRET', '••••••••••••••••'], ['GEMINI_API_KEY', 'AIza••••••••••••••'], ['CIRCLECI_TOKEN', '••••••••••••••••'],
        ['GITHUB_CLIENT_SECRET', '••••••••••••'], ['DOCKERHUB_PASSWORD', '••••••••'], ['GITLAB_TOKEN', 'glpat-••••••••••'], ['DATABASE_URL', 'postgres://••••:••••@••••']][i - 8]
      T('found in installer · held back', 20, 34, 18, MUTED); T(L[0], 20, 110, 30, PAPER, 700); c.fillStyle = '#1b2a22'; c.fillRect(16, 150, cw - 32, 56); T(L[1], 28, 178, 26, GREEN, 700)
      T(i % 3 ? 'severity: high' : 'severity: high', 20, 262, 20, SOFT); c.fillStyle = GREEN; c.fillRect(20, 286, 120, 4) }
    else if (i < 20) { const v = this.vid[['au_store', 'au_asd', 'au_keys', 'au_access'][i - 16]]; c.fillStyle = '#000'; c.fillRect(4, 4, cw - 8, ch - 8); if (v && v.readyState >= 2) { c.filter = 'saturate(0.25) contrast(1.1)'; c.drawImage(v, 4, 4, cw - 8, ch - 8); c.filter = 'none' }
      c.fillStyle = PAPER; c.fillRect(4, 4, 250, 30); T('ABC NEWS · AU', 14, 19, 16, INK, 700) }
    else { const Q = [['ASD', 'AI tools breach networks', 'within minutes'], ['Canadian Cyber Centre', 'keep some emergency cash', 'on hand'], ['Woolworths', 'online shopping offline', 'into 2027'], ['PM Mark Carney', 'attacks up', '"probably another tenfold"']][i - 20]
      c.fillStyle = PAPER; c.fillRect(20, 26, 40, 40); T(Q[0], 76, 46, 24, PAPER, 700); T(Q[1], 20, 140, 30, PAPER); T(Q[2], 20, 186, 30, GREEN, 700); c.fillStyle = '#3a3f3d'; c.fillRect(20, 250, 300, 10); c.fillRect(20, 272, 220, 10) }
    c.restore() }
  build3D() { const cardMat = (i) => { const tx = this.atlasTex.clone(); tx.repeat.set(1 / 4, 1 / 6); tx.offset.set((i % 4) / 4, 1 - (Math.floor(i / 4) + 1) / 6); tx.needsUpdate = true; return new THREE.MeshBasicMaterial({ map: tx, transparent: true, side: THREE.DoubleSide }) }
    this.atlas = document.createElement('canvas'); this.atlas.width = 2048; this.atlas.height = 1920; this.atlasTex = new THREE.CanvasTexture(this.atlas); this.atlasTex.colorSpace = THREE.SRGBColorSpace
    this.mats = Array.from({ length: 24 }, (_, i) => cardMat(i)); const geo = new THREE.PlaneGeometry(320, 200)
    // space: cards scattered in depth along the camera's path, and a hairline network between points in the volume
    this.space = new THREE.Group(); for (let k = 0; k < 64; k++) { const m = new THREE.Mesh(geo, this.mats[[16, 17, 18, 19, 20, 21, 22, 23, 0, 3, 5, 9, 12][k % 13]]), z = 1500 - k * 130
      m.position.set((hash(k, 1) - 0.5) * 2600, (hash(k, 2) - 0.5) * 1500, z); m.rotation.set((hash(k, 3) - 0.5) * 0.5, (hash(k, 4) - 0.5) * 0.9, (hash(k, 5) - 0.5) * 0.25); const sc = 0.7 + hash(k, 6) * 0.9; m.scale.setScalar(sc); this.space.add(m) }
    const np = Array.from({ length: 140 }, (_, k) => new THREE.Vector3((hash(k, 21) - 0.5) * 3400, (hash(k, 22) - 0.5) * 2000, 1800 - hash(k, 23) * 9000)), lp = []
    np.forEach((p, i) => np.forEach((q, j) => { if (j > i && p.distanceTo(q) < 820) lp.push(p, q) })); this.space.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lp), new THREE.LineBasicMaterial({ color: 0xfafafa, transparent: true, opacity: 0.13 })))
    // the wall of installers: 54 cards, 9 x 6
    this.wall = new THREE.Group(); this.wallCards = []; for (let k = 0; k < 54; k++) { const m = new THREE.Mesh(geo, this.mats[k % 8]); m.position.set(((k % 9) - 4) * 360, (2.5 - Math.floor(k / 9)) * 230, -hash(k, 9) * 120); this.wall.add(m); this.wallCards.push(m) }
    this.wall.position.set(0, 0, -4200); this.wall.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(np.slice(0, 60).flatMap((p, i) => [p.clone().multiplyScalar(0.6), np[(i + 7) % 60].clone().multiplyScalar(0.6)])), new THREE.LineBasicMaterial({ color: 0x54d483, transparent: true, opacity: 0.12 })))
    // ARTEX as an attack framework: nodes on and inside a sphere, joined to their nearest neighbours; packets race along the
    // edges; a broken low-poly shell turns around it
    { const N = 260, pts = []; for (let i = 0; i < N; i++) { const k = i + 0.5, ph = Math.acos(1 - 2 * k / N), th = Math.PI * (1 + Math.sqrt(5)) * k, r = i % 5 === 0 ? 120 + hash(i, 1) * 260 : 470 + (hash(i, 2) - 0.5) * 60
        pts.push(new THREE.Vector3(Math.sin(ph) * Math.cos(th) * r, Math.cos(ph) * r * 0.85, Math.sin(ph) * Math.sin(th) * r)) }
      const edges = []; pts.forEach((p, i) => { const near = pts.map((q, j) => [p.distanceTo(q), j]).filter(([d, j]) => j !== i).sort((x, y) => x[0] - y[0]).slice(0, 3); near.forEach(([d, j]) => { if (j > i && d < 260) edges.push([i, j]) }) })
      this.netPts = pts; this.netEdges = edges; this.cloud = new THREE.Group()
      this.cloud.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(edges.flatMap(([i, j]) => [pts[i], pts[j]])), new THREE.LineBasicMaterial({ color: 0xfafafa, transparent: true, opacity: 0.32 })))
      const nodes = new THREE.InstancedMesh(new THREE.BoxGeometry(7, 7, 7), new THREE.MeshBasicMaterial({ color: 0xfafafa }), N), M = new THREE.Matrix4(); pts.forEach((p, i) => { M.makeTranslation(p.x, p.y, p.z); nodes.setMatrixAt(i, M) }); this.cloud.add(nodes)
      this.packets = new THREE.InstancedMesh(new THREE.BoxGeometry(10, 10, 10), new THREE.MeshBasicMaterial({ color: 0x54d483 }), 90); this.cloud.add(this.packets)
      const shell = new THREE.IcosahedronGeometry(640, 1), sp = shell.attributes.position, sl = []; for (let k = 0; k < sp.count; k += 3) for (let e = 0; e < 3; e++) { if (hash(k + e, 77) < 0.4) continue; const A = new THREE.Vector3().fromBufferAttribute(sp, k + e), B = new THREE.Vector3().fromBufferAttribute(sp, k + (e + 1) % 3); sl.push(A, A.clone().lerp(B, hash(k, e) < 0.5 ? 1 : 0.55)) }
      this.shell = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(sl), new THREE.LineBasicMaterial({ color: 0x54d483, transparent: true, opacity: 0.35 })); this.cloud.add(this.shell) }
    // the secrets: masked key lines on cards, tilted in a slanted stack
    this.secrets = new THREE.Group(); for (let k = 0; k < 16; k++) { const m = new THREE.Mesh(geo, this.mats[8 + (k % 8)]); m.position.set(((k % 4) - 1.5) * 420 + (Math.floor(k / 4) % 2) * 120, (1.5 - Math.floor(k / 4)) * 260, -k * 70); m.rotation.set(-0.15, 0.35, 0.04); this.secrets.add(m) }
    this.secrets.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(np.slice(60, 120).flatMap((p, i) => [p.clone().multiplyScalar(0.5), np[60 + ((i + 5) % 60)].clone().multiplyScalar(0.5)])), new THREE.LineBasicMaterial({ color: 0xfafafa, transparent: true, opacity: 0.12 })))
    // the waveform: 3 rows of bars driven by the ASD chief's speech loudness (news_env.js), white to green
    this.wave = new THREE.Group(); this.waveMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(9, 1, 9), new THREE.MeshBasicMaterial({ color: 0xffffff }), 3 * 150); this.wave.add(this.waveMesh)
    for (const k of ['space', 'wall', 'cloud', 'secrets', 'wave']) { this[k].visible = false; this.scene.add(this[k]) } }
  // the web that links the key pieces: 3D anchors projected each frame, triangulated on screen; faint filled triangles that
  // flicker, hairline edges drawing on, a tracker square on each anchor with its label. It moves with the camera.
  web(anchors, t, t0) { const g = this.g, a = t - t0; if (a < 0) return; const P = []
    anchors.forEach(([v, lab, hot, born], i) => { const q = v.clone().project(this.camera); if (q.z > 1 || q.z < -1) return; const x = (q.x + 1) / 2 * W, y = (1 - q.y) / 2 * H; if (x < -200 || x > W + 200 || y < -200 || y > H + 200) return; P.push([x, y, lab, hot, i, born || 0]) })
    if (P.length >= 3) { const dl = Delaunator.from(P.map((p) => [p[0], p[1]])), tr = dl.triangles
      for (let k = 0; k < tr.length; k += 3) { const [A, B, C] = [P[tr[k]], P[tr[k + 1]], P[tr[k + 2]]], h = hash(tr[k] * 31 + tr[k + 1], tr[k + 2]); if (h < 0.35) continue; const b0 = Math.max(h * 0.8, A[5], B[5], C[5]), on = seg(a, b0, b0 + 0.4); if (on <= 0) continue
        if (hash(k, Math.floor(t * 6)) < 0.5 && Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) < 60000 && Math.max(Math.hypot(B[0] - A[0], B[1] - A[1]), Math.hypot(C[0] - B[0], C[1] - B[1]), Math.hypot(A[0] - C[0], A[1] - C[1])) < 420) { g.fillStyle = `rgba(84,212,131,${0.05 + 0.05 * h})`; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(C[0], C[1]); g.closePath(); g.fill() }
        g.strokeStyle = `rgba(250,250,250,${0.22 + 0.2 * h})`; g.lineWidth = 1; for (const [U, V] of [[A, B], [B, C], [C, A]]) { const e = ease(on); g.beginPath(); g.moveTo(U[0], U[1]); g.lineTo(U[0] + (V[0] - U[0]) * e, U[1] + (V[1] - U[1]) * e); g.stroke() } } }
    P.forEach(([x, y, lab, hot, i, born]) => { const u = back(seg(a, born + 0.1 + hash(i, 7) * 0.5, born + 0.4 + hash(i, 7) * 0.5), 2.4); this.sfxOnce('wb|' + i + '|' + t0, u > 0, (S) => S.pop(hot ? 0.9 : 0.5, (x - 960) / 1400)); if (u <= 0) return; const s = (hot ? 22 : 14) * u
      g.strokeStyle = hot ? GREEN : PAPER; g.lineWidth = hot ? 2 : 1.3; g.strokeRect(x - s / 2, y - s / 2, s, s); g.beginPath(); g.moveTo(x + s / 2, y - s / 2); g.lineTo(x + s / 2 + 22, y - s / 2 - 16); g.stroke()
      if (lab && u > 0.8) { this.text(lab, x + s / 2 + 26, y - s / 2 - 20, hot ? 20 : 15, hot ? GREEN : PAPER, 700) } }) }
  // kinetic type, after @Adityaa_fx's "You built it" (reference/adityaa_youbuiltit, stepped at 0.1 s): the first word hits on a
  // one-frame full-bleed green; each word lands horizontally squashed, extra heavy and motion-blurred, and springs out to
  // its width with a slight overshoot; the accent word lands green and settles to white; UI cards slot in between words;
  // on the way out the line shears to an italic and whips left with a directional blur.
  // words: [text, accent?] or { card: [line1, line2] }
  kinetic(words, cx, cy, px, t0, t1, t) { const g = this.g, a = t - t0; if (a < 0) return; const F = (w) => `${w} ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`
    if (a < 0.07 && !this.noFlash) { g.fillStyle = GREEN; g.fillRect(0, 0, W, H) }
    // measure with the font each item is drawn in: words in the grotesk, labels in mono
    const lp = px * 0.3, items = words.map((w) => { if (w.card) return { card: w.card, w: this.tw(w.card[0], lp, 700) + lp * 0.56 }; g.font = F(700); return { s: w[0], acc: w[1], w: g.measureText(w[0]).width + px * 0.24 } })
    const gap = px * 0.26, total = items.reduce((acc, it) => acc + it.w, 0) + gap * (items.length - 1); let x = cx - total / 2
    const out = seg(t, t1 - 0.28, t1), sh = -0.32 * ease(out), dxOut = -900 * Math.pow(out, 2.2)
    items.forEach((it, i) => { const ti = i * 0.13 + (i === 0 ? 0 : 0.05), u = seg(a, ti, ti + 0.4), km = this._kn || (this._kn = new Set()), kk = (it.s || it.card[0]) + '|' + t0
      if (u <= 0) { km.delete(kk); x += it.w + gap; return } if (window.__sfxLive && window.__sfx && !km.has(kk)) { km.add(kk); i === 0 ? window.__sfx.impact(0.55) : window.__sfx.land(it.acc ? (/^(minutes|exposed|that\.?)$/i.test(it.s || '') ? 'bad' : 'good') : 'neutral') }
      this.sfxOnce && this.sfxOnce('kx|' + t0, seg(t, t1 - 0.28, t1) > 0, (S) => S.whoosh(0.3, 0.6, -0.8, 0.6))
      g.save(); g.translate(dxOut, 0); g.transform(1, 0, sh, 1, -sh * cy, 0)
      if (it.card) { // a ctOS label in the line: white highlighter box, black mono type writing in, hatched box ahead of it
        this.labelBox(it.card[0], x, cy, lp, t0 + ti, t, 'left', 700, 38); if (a > ti + 0.4) this.text(it.card[1], x, cy + lp * 1.15, lp * 0.55, MUTED, 400) }
      else { // a ctOS word box turning flat: white (green for the accent) box, black type; behind it the extruded slab
        const box = it.acc ? GREEN : PAPER, side = it.acc ? '#1f6b3f' : '#7a7a7a', k = 1 - ex(u), depth = k * px * 0.42, turn = 0.38 + 0.62 * (1 - k * k), mid = x + it.w / 2, bw = it.w + px * 0.24, bh = px * 1.08
        g.save(); g.translate(mid, cy); g.scale(turn, 1); const N = Math.ceil(depth / 2.2)
        for (let n = N; n >= 1; n--) { g.fillStyle = side; g.fillRect(-bw / 2 + (n / N) * depth * 0.9, -bh / 2 + (n / N) * depth * 0.35, bw, bh) }
        if (out > 0.05) for (let n = 3; n >= 1; n--) { g.globalAlpha = 0.25 * out; g.fillStyle = box; g.fillRect(-bw / 2 + n * px * 0.12 * out, -bh / 2, bw, bh) }
        g.globalAlpha = 1; g.fillStyle = box; g.fillRect(-bw / 2, -bh / 2, bw, bh); g.font = `${u < 0.55 ? 800 : 700} ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = INK; g.fillText(it.s, 0, px * 0.04); g.restore() }
      g.restore(); x += it.w + gap }) }
  // titles that assemble from pixel blocks, jittering in sideways and flickering, as H_IDE's does
  glitchTitle(str, cx, cy, px, t0, t) { if (t < t0) return; const key = str + px; if (this.gtKey !== key) { const c = this.gtc || (this.gtc = document.createElement('canvas')), x = c.getContext('2d'); x.font = `700 ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`
      c.width = Math.ceil(x.measureText(str).width) + 20; c.height = Math.ceil(px * 1.2); const y = c.getContext('2d'); y.font = `700 ${px}px "Helvetica Neue", Helvetica, Arial, sans-serif`; y.fillStyle = '#fff'; y.textBaseline = 'middle'; y.fillText(str, 10, c.height / 2); this.gtKey = key }
    const c = this.gtc, g = this.g, b = Math.max(4, Math.round(px / 10)), ox = cx - c.width / 2, oy = cy - c.height / 2, a = t - t0
    for (let by = 0; by < c.height; by += b) for (let bx = 0; bx < c.width; bx += b) { const h = hash(bx * 3 + by, px), tb = h * 0.5; if (a < tb) continue; const u = seg(a, tb, tb + 0.3), jit = (1 - ex(u)) * (hash(by, bx) - 0.5) * px * 2 + (a > 1 && hash(bx, Math.floor(t * 14)) < 0.012 ? (hash(by, 9) - 0.5) * px : 0)
      if (u < 1 && hash(bx + by, Math.floor(t * 30)) < 0.3) continue; g.drawImage(c, bx, by, b, b, ox + bx + jit, oy + by, b, b) } }
  // WHO? (ref 0:18.5-0:22): fly through the cards and hairlines fast, with a roll; the web ties the nearest cards together
  who(t) { const a = t - S.who; if (!this.atlasDrawn) { for (let i = 0; i < 24; i++) this.atlasCard(i); this.atlasTex.needsUpdate = true; this.atlasDrawn = true }
    this.space.visible = true; const punch = 1 - Math.exp(-a / 0.2), z = 2600 - a * 1700 - punch * 250, cp = [Math.sin(a * 0.9) * 260, Math.cos(a * 0.7) * 110, z]; this.setCam(44, cp, [cp[0] * 0.3 + 80, -40, z - 1000], 900, Math.sin(a * 0.8) * 0.06); this.focus = [900, 420, 0.75]
    const LAB = { 16: 'ABC NEWS', 17: 'ASD', 18: 'AI TOOLS', 19: 'ABC NEWS', 20: 'ASD · minutes', 21: 'Cyber Centre', 22: 'Woolworths', 23: 'Carney · tenfold' }
    const near = this.space.children.filter((m) => m.isMesh && m.position.z < z - 250 && m.position.z > z - 2600).slice(0, 9)
    this.web(near.map((m) => { const k = this.mats.indexOf(m.material); return [m.getWorldPosition(new THREE.Vector3()), LAB[k] || (k < 8 ? `APP_${String(k * 7 + 3).padStart(2, '0')}` : ''), k === 23 || k === 17] }), t, S.who + 0.2)
    this.kinetic([["Who's"], ['behind', true], ['it?']], 960, 500, 150, S.who + 0.35, S.field, t); if (a > 1.4) { this.labelBox('no attacker named', 960 - 200, 640, 34, S.who + 1.4, t, 'left', 700, 40); this.text('Albanese, 10 Dec', 960 - 200, 690, 20, MUTED) } }
  // the wall of 54 installers (ref 0:22-0:24): a sweeping push across it; the tracker locks onto one; the web links its neighbours
  // the field: the news footage held in space at different depths, linked by a web of dots and polygons that stays up
  // the whole shot; the camera drifts through it
  field(t) { const g = this.g, a = t - S.field; this.fieldPanels.visible = true; const punch = 1 - Math.exp(-a / 0.2), cp = [-420 + a * 360, 120 - a * 60, -500 - a * 380 - punch * 160]
    this.setCam(42, cp, [a * 160 - 80, -20, -3200], 900, -0.04 + a * 0.03)
    this.fieldList.forEach((p) => { const u = back(seg(a, p.t0 * 0.6, p.t0 * 0.6 + 0.35), 1.6); p.m.visible = u > 0; p.m.scale.setScalar(Math.max(0.001, u)); this.drawPanel(p, seg(a, p.t0 * 0.6, p.t0 * 0.6 + 0.8)) })
    const anchors = []; this.fieldList.forEach((p, i) => { const m = p.m; m.updateMatrixWorld(); const w2 = 320, h2 = 213
      const b = p.t0 * 0.6 + 0.3; anchors.push([m.localToWorld(new THREE.Vector3(-w2, h2, 0)), p.header, i === 0, b], [m.localToWorld(new THREE.Vector3(w2, -h2, 0)), '', false, b], [m.localToWorld(new THREE.Vector3(w2, h2, 0)), '', false, b]) })
    this.fieldDots.forEach((v, k) => anchors.push([v.clone().add(new THREE.Vector3(Math.sin(t * 0.7 + k) * 60, Math.cos(t * 0.5 + k * 2) * 40, 0)), k % 6 === 0 ? `NODE_${String(k * 7 + 3).padStart(2, '0')}` : '']))
    this.web(anchors, t, S.field - 0.1) }
  // ARTEX (ref 0:24-0:27): the framework's network turns, the camera orbits and pushes in; packets race along its edges;
  // trackers on its nodes name the stages the Cyber Centre describes
  card(t) { const a = t - S.card; this.cloud.visible = true; const punch = 1 - Math.exp(-a / 0.2), ang = -0.7 + a * 0.45, rr = 1500 - a * 160 - punch * 120, cp = [Math.sin(ang) * rr, 140 - a * 40, Math.cos(ang) * rr]
    this.setCam(40, cp, [0, 0, 0], rr, Math.sin(a) * 0.05); this.focus = [rr, 520, 0.55]; this.cloud.rotation.y = a * 0.25; this.shell.rotation.set(a * 0.2, -a * 0.35, 0)
    const M = new THREE.Matrix4(), P = this.netPts, E = this.netEdges; for (let k = 0; k < 90; k++) { const [i, j] = E[Math.floor(hash(k, 3) * E.length)], u = (a * (0.8 + hash(k, 4) * 1.6) + hash(k, 5)) % 1, p = P[i].clone().lerp(P[j], u); M.makeTranslation(p.x, p.y, p.z); this.packets.setMatrixAt(k, M) } this.packets.instanceMatrix.needsUpdate = true
    const wp = (i) => this.cloud.localToWorld(P[i].clone()), STG = [[5, 'recon', true], [40, 'exploitation'], [95, 'privileged access', true], [150, 'persistence'], [200, 'servers in Canada'], [10, ''], [60, ''], [120, ''], [230, '']]
    this.cloud.scale.setScalar(0.62); this.cloud.updateMatrixWorld(true); this.cardPanels.visible = true; const anc = STG.map(([i, l, h]) => [wp(i), l, h]), g = this.g, sp = (v) => { const q = v.clone().project(this.camera); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H] }
    this.cardList.forEach((p) => { const u = back(seg(a, p.t0, p.t0 + 0.35), 1.6); p.m.visible = u > 0; p.m.scale.setScalar(Math.max(0.001, u)); p.m.quaternion.copy(this.camera.quaternion); this.drawPanel(p, seg(a, p.t0, p.t0 + 0.8)); p.m.updateMatrixWorld()
      if (u <= 0) return; const corners = [[-165, 110], [165, 110], [-165, -110], [165, -110]].map(([x, y]) => p.m.localToWorld(new THREE.Vector3(x, y, 0))); anc.push([corners[0], '', false, p.t0 + 0.3], [corners[3], '', false, p.t0 + 0.3])
      const near = P.map((v, i) => [wp(i).distanceTo(p.m.position), i]).sort((x, y) => x[0] - y[0]).slice(0, 5)
      near.forEach(([, ni], k) => { const [nx, ny] = sp(wp(ni)), [cx2, cy2] = sp(corners[k % 4]), d = ex(seg(a, p.t0 + 0.15 + k * 0.07, p.t0 + 0.6 + k * 0.07)); if (d <= 0) return
        g.strokeStyle = k < 2 ? 'rgba(84,212,131,0.8)' : 'rgba(250,250,250,0.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(nx, ny); g.lineTo(nx + (cx2 - nx) * d, ny + (cy2 - ny) * d); g.stroke()
        if (d >= 1) { const f = (a * 1.4 + hash(ni, k)) % 1; g.fillStyle = GREEN; g.fillRect(nx + (cx2 - nx) * f - 3, ny + (cy2 - ny) * f - 3, 6, 6) } }) })
    this.web(anc, t, S.card + 0.1)
    this.kinetic([['Attacks'], { card: ['ARTEX · AI attack framework', 'Canadian Cyber Centre, 21 Nov 2026'] }, ['in'], ['minutes', true]], 960, 860, 110, S.card + 0.3, S.secret, t) }
  // SECRET (ref 0:27-0:30.5): the camera slides and banks along the tilted stack; trackers name each platform and its key count
  // SECRET: inside the company - the server room in wireframe; green lines run from the installer build on the desk out
  // to every rack it holds keys for; ctOS tags on the racks; the headline and its highlight bars on the right
  secret(t) { const a = t - S.secret, g = this.g; this.office.visible = true; const punch = 1 - Math.exp(-a / 0.25), dz = ease(seg(a, 0, 3.5))
    const cp = [130 + Math.sin(a * 0.6) * 60, 300 - dz * 90, 820 - dz * 1100 - punch * 120]; this.setCam(48, cp, [-60 + a * 30, 170, -1500], 1000, -0.02 + a * 0.008); this.focus = [900, 1400, 0.5]
    const sp = (v) => { const q = v.clone().project(this.camera); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H, q.z < 1 && q.z > -1] }
    // the lines out from the laptop along the floor and up each rack
    // the racks are the apps: the ten with the most secrets found (cyberkit.db: 54, 38, 32, 27, 19, 19, 10, 8, 8, 6), anonymous
    const NS = [54, 38, 32, 27, 19, 19, 10, 8, 8, 6], tops = []
    this.racks.forEach((r, k) => { const t0 = 0.5 + k * 0.14, u = ex(seg(a, t0, t0 + 0.6)); if (u <= 0) return; const L = this.laptop, path = [L, new THREE.Vector3(L.x, 2, L.z + 60), new THREE.Vector3(r.x * 0.6, 2, L.z + 60), new THREE.Vector3(r.x * 0.6, 2, r.z), new THREE.Vector3(r.x, 2, r.z), new THREE.Vector3(r.x, r.y, r.z)]
      const P = path.map(sp); if (P.some((p) => !p[2])) return; let len = 0; const sl = []; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); sl.push(d); len += d }
      let rem = len * u; g.strokeStyle = k < 5 ? 'rgba(84,212,131,0.9)' : 'rgba(84,212,131,0.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length && rem > 0; i++) { const f = Math.min(1, rem / sl[i - 1]); g.lineTo(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f); rem -= sl[i - 1] } g.stroke()
      // packets running out along the line
      for (let q = 0; q < 3; q++) { const f = ((a * 0.9 + q / 3 + hash(k, q)) % 1) * u; let r2 = len * f; for (let i = 1; i < P.length; i++) { if (r2 <= sl[i - 1]) { const ff = r2 / sl[i - 1]; g.fillStyle = PAPER; g.fillRect(P[i - 1][0] + (P[i][0] - P[i - 1][0]) * ff - 3, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * ff - 3, 6, 6); break } r2 -= sl[i - 1] } }
      // the take-over: a broken low-poly mesh floods the rack's aisle face (new variant every half second), edges go green
      const tk = seg(a, t0 + 0.6, t0 + 1.3), edgeM = this.rackEdges[k].material; edgeM.color.set(tk > 0 ? 0x54d483 : 0xfafafa); edgeM.opacity = tk > 0 ? 0.95 : 0.85
      if (tk > 0) { const vv = Math.floor(t / 0.5), fp = [[r.x, 4, r.z - 108], [r.x, 416, r.z - 108], [r.x, 416, r.z + 108], [r.x, 4, r.z + 108]]
        for (let q = 0; q < 14; q++) fp.push([r.x, 10 + hash(q + k * 31, vv) * 400, r.z + (hash(q + k * 17, vv + 3) - 0.5) * 210])
        const PP = fp.map((p) => sp(new THREE.Vector3(...p))); if (PP.every((p) => p[2])) { const dl = Delaunator.from(PP.map((p) => [p[0], p[1]])), tr = dl.triangles
          for (let m = 0; m < tr.length; m += 3) { const h = hash(tr[m] * 7 + tr[m + 1], tr[m + 2] + vv); if (h < 0.25 || h > 0.25 + tk) continue; const [A, B, C] = [PP[tr[m]], PP[tr[m + 1]], PP[tr[m + 2]]]
            g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(C[0], C[1]); g.closePath(); if (h > 0.82 && Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) < 30000) { g.fillStyle = 'rgba(84,212,131,0.3)'; g.fill() } g.strokeStyle = 'rgba(84,212,131,0.85)'; g.lineWidth = 1; g.stroke() } } }
      if (u >= 1) { const [x, y] = P[P.length - 1]; g.fillStyle = GREEN; g.fillRect(x - 4, y - 4, 8, 8); tops.push([new THREE.Vector3(r.x, r.y + 30, r.z), '', k < 3, t0 + 1.0 - S.secret + S.secret - S.secret])
        const cnt = Math.round(NS[k] * ease(seg(a, t0 + 0.6, t0 + 1.4))); this.boxTag(x, y - 6, `APP_${String(k + 1).padStart(2, '0')} · ${cnt} SECRETS`, seg(a, t0 + 0.6, t0 + 1.0), tk >= 1) } })
    // the web linking the exposed apps, the installer and points through the room
    tops.push([this.laptop.clone(), '', true, 0.3]); for (let q = 0; q < 8; q++) tops.push([new THREE.Vector3((hash(q, 71) - 0.5) * 1800, 460 + hash(q, 72) * 140, -1500 + hash(q, 73) * 1500), '', false, 0.8])
    this.web(tops.map(([v, l, h, b]) => [v, l, h, b - 0.4]), t, S.secret + 0.4)
    // running totals, bottom left: what the scan found
    ;[['APPS EXPOSED', 20, ' / 54'], ['SECRETS FOUND', 238, ''], ['HIGH SEVERITY', 84, '']].forEach(([lab, N, suf], k) => { const t0 = 0.8 + k * 0.25; if (a < t0) return; const v = Math.round(N * ease(seg(a, t0, t0 + 1.6))), y = 700 + k * 74
      g.fillStyle = PAPER; g.fillRect(110, y, 360 * ex(seg(a, t0, t0 + 0.25)), 2); this.text(lab, 110, y + 18, 15, MUTED, 600); g.font = '600 40px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = k === 0 ? GREEN : PAPER; g.fillText(v + suf, 110, y + 50) })
    { const [x, y, v] = sp(this.laptop); if (v) { g.strokeStyle = GREEN; g.lineWidth = 2; const s2 = 30 + 10 * Math.sin(t * 6); g.strokeRect(x - s2, y - s2 * 0.7, s2 * 2, s2 * 1.4); this.boxTag(x + s2, y - s2 * 0.7, 'INSTALLER BUILD · Setup-2.4.1.exe', seg(a, 0.2, 0.6), true) } }
    { const [x, y, v] = sp(this.camAt); if (v) this.boxTag(x, y, 'CAMERAS', seg(a, 0.9, 1.3), false) }
    // tiny readouts floating in the room, as in the reference
    for (let k = 0; k < 14; k++) { const v = new THREE.Vector3((hash(k, 91) - 0.5) * 2000, 120 + hash(k, 92) * 420, -1500 + hash(k, 93) * 1600), [x, y, ok] = sp(v); if (!ok || a < 0.3 + k * 0.08) continue; g.fillStyle = 'rgba(250,250,250,0.7)'; g.fillRect(x - 2, y - 2, 4, 4); this.text(`△ -${(24000 + Math.floor(hash(k, 94) * 900))}  ${(hash(k, 95) * 99).toFixed(2)}`, x + 8, y, 11, 'rgba(250,250,250,0.7)', 500) }
    // the headline and its bars (original trailer 0:48): white headline, then each line on a green bar, right aligned
    const R = 1780, H1 = 'the keys ship inside', n1 = Math.floor(seg(a, 0.3, 0.9) * H1.length); g.font = '500 60px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = PAPER; g.fillText(H1.slice(0, n1), R, 560)
    ;['database keys', 'storage tokens', 'AI keys', 'CI tokens'].forEach((l, k) => { const t0 = 1.0 + k * 0.3; if (a < t0) return; g.font = '500 46px "Helvetica Neue", Helvetica, Arial, sans-serif'; const w = g.measureText(l).width + 24, u = ex(seg(a, t0, t0 + 0.25))
      g.fillStyle = GREEN; g.fillRect(R + 12 - w * u, 600 + k * 56, w * u, 52); if (u > 0.6) { g.fillStyle = INK; g.fillText(l, R, 627 + k * 56) } })
    g.fillStyle = GREEN; g.fillRect(R + 16, 600, 3, 4 * 56 * ex(seg(a, 1.0, 2.2))); g.textAlign = 'left' }
  // EXPOSED (ref 0:30-0:33): the camera tracks low along the waveform and climbs; trackers ride the peaks
  exposed(t) { const a = t - S.exposed; this.wave.visible = true; const punch = 1 - Math.exp(-a / 0.2), cp = [-900 + a * 420, 120 + a * 50, 820 - punch * 140], env = ENV.au_bradshaw; this.setCam(40, cp, [a * 160, 20, -60], 820, -0.06 + a * 0.03); this.focus = [850, 500, 0.65]
    const M = new THREE.Matrix4(), col = new THREE.Color(), grow = ex(seg(a, 0, 0.7)), peaks = []
    for (let r = 0; r < 3; r++) for (let i = 0; i < 150; i++) { const k = r * 150 + i, v = env[Math.floor(i * 1.1 + a * 30 + r * 9) % env.length] * (1 - Math.abs(i - 75) / 95), h = (6 + v * 560) * grow * (r === 1 ? 1 : 0.55)
      M.compose(new THREE.Vector3((i - 75) * 14, 0, -r * 70), new THREE.Quaternion(), new THREE.Vector3(1, h, 1)); this.waveMesh.setMatrixAt(k, M); this.waveMesh.setColorAt(k, v > 0.62 && r === 1 ? col.set(0x54d483) : col.set(r === 1 ? 0xfafafa : 0x8c8c8c)); if (r === 1 && v > 0.55 && i % 6 === 0) peaks.push(new THREE.Vector3((i - 75) * 14, h / 2, 0)) }
    this.waveMesh.instanceMatrix.needsUpdate = true; if (this.waveMesh.instanceColor) this.waveMesh.instanceColor.needsUpdate = true
    this.web(peaks.slice(0, 8).map((p, k) => [p, ['MongoDB 30', 'Box 18', 'Gemini 11', 'CircleCI 5', 'GitHub 4', '', '', ''][k], k < 2]), t, S.exposed + 0.4)
    this.kinetic([['238'], ['secrets'], { card: ['20 of 54 apps', 'keys and names held back'] }, ['exposed', true]], 960, 280, 130, S.exposed + 0.4, S.end + 1, t) }
  // act 1's own sound schedule per section (the section on screen only), for what's drawn straight onto the canvas
  secSounds(sec, a, t) { const K = (k) => sec + '|' + k
    if (sec === 'globe') { for (let k = 0; k < 6; k++) this.sfxOnce(K('trk' + k), a > 3.0 + k * 0.22, (S) => S.pop(0.8)); this.sfxOnce(K('n0'), a > 3.5, (S) => S.land('bad')); this.sfxOnce(K('n1'), a > 3.72, (S) => S.land('bad'))
      ;[2.6, 3.1, 3.6, 4.1, 4.6, 5.1, 5.6].forEach((d, i) => { this.sfxOnce(K('p' + i), a > d, (S) => S.pop(0.9, i % 2 ? 0.5 : -0.5)); this.sfxOnce(K('pl' + i), a > d + 0.4, (S) => S.tick()) })
      this.sfxOnce(K('date'), a > 4, (S) => S.pop(1)); if (a > 4 && a < 4.6) this.sfxCount(K('dt'), Math.floor(seg(a, 4.0, 4.55) * 13)); this.sfxOnce(K('dd'), a > 4.55, (S) => S.land('neutral'))
      this.sfxOnce(K('tgt'), a > 5.5, (S) => S.pop(1)); this.sfxOnce(K('push'), a > 7.2, (S) => S.riser(1.2)) }
    if (sec === 'peel') { if (a < 0.9) this.sfxCount(K('title'), Math.floor(seg(a, 0.2, 0.8) * 12)); this.sfxOnce(K('ul'), a > 0.2, (S) => S.whoosh(0.5, -0.8, 0.2, 0.5))
      ;[0.1, 0.25, 0.4].forEach((d, k) => this.sfxOnce(K('hl' + k), a > d, (S) => S.whoosh(0.7, -0.9, 0.9, 0.35))); if (a > 0.3 && a < 1.8) this.sfxCount(K('cl'), Math.floor(a * 18))
      this.sfxOnce(K('n0'), a > 0.8, (S) => S.land('bad')); this.sfxOnce(K('n1'), a > 0.95, (S) => S.land('bad')); [0.5, 0.9, 1.3, 1.7].forEach((d, i) => this.sfxOnce(K('p' + i), a > d, (S) => S.pop(0.9))) }
    if (sec === 'line') [0.3, 0.7, 1.1].forEach((d, i) => this.sfxOnce(K('p' + i), a > d, (S) => S.pop(0.9)))
    if (sec === 'who') { this.sfxOnce(K('fly'), a > 0.2, (S) => S.whoosh(1.4, 0, 0, 0.5)); this.sfxOnce(K('nan'), a > 1.98, (S) => S.land('bad')); this.sfxOnce(K('alb'), a > 1.4, (S) => S.pop(0.6)) }
    if (sec === 'field') for (let i = 0; i < 7; i++) this.sfxOnce(K('p' + i), a > i * 0.09, (S) => S.pop(0.8))
    if (sec === 'card') [0.1, 0.3, 0.5, 0.7, 0.9].forEach((d, i) => { this.sfxOnce(K('p' + i), a > d, (S) => S.pop(0.8)); this.sfxOnce(K('ln' + i), a > d + 0.6, (S) => S.tick()) })
    if (sec === 'secret') { for (let k = 0; k < 10; k++) { const t0 = 0.5 + k * 0.14; this.sfxOnce(K('r' + k), a > t0, (S) => S.tick()); this.sfxOnce(K('rr' + k), a > t0 + 0.6, (S) => { S.pop(0.8); S.glitch(0.08, 0.5) }); this.sfxOnce(K('rd' + k), a > t0 + 1.4, (S) => S.land('bad')) }
      ;[0.8, 1.05, 1.3].forEach((d, k) => { this.sfxOnce(K('tu' + k), a > d, (S) => S.pop(0.8, -0.6)); if (a > d && a < d + 1.6) this.sfxCount(K('tc' + k), Math.floor(a * 12)); this.sfxOnce(K('td' + k), a > d + 1.6, (S) => S.land('bad', -0.6)) })
      for (let k = 0; k < 14; k++) this.sfxOnce(K('ro' + k), a > 0.3 + k * 0.08, (S) => S.tick(0.6)); if (a < 1.0) this.sfxCount(K('hd'), Math.floor(seg(a, 0.3, 0.9) * 20))
      ;[1.0, 1.3, 1.6, 1.9].forEach((d, k) => this.sfxOnce(K('kb' + k), a > d, (S) => S.land('bad', 0.6))); this.sfxOnce(K('rule'), a > 1.0, (S) => S.whoosh(1.0, 0.6, 0.6, 0.3)) }
    if (sec === 'exposed') { this.sfxOnce(K('wave'), a > 0, (S) => S.riser(0.7)); this.sfxOnce(K('hb'), a > 1.11, (S) => S.land('bad')) }
    this.sfxOnce('end', t > this.dur - 0.6, (S) => S.glitch(0.4, 0.8)) }
  // a subclass can give its own sections: this.SEC = [[name, start], ...] (in order), this.dur, this.CAP
  secStart(sec) { return this.SEC ? this.SEC.find((x) => x[0] === sec)[1] : S[sec] }
  secAt(t) { if (this.SEC) { let n = this.SEC[0][0]; for (const [k, st] of this.SEC) if (t >= st) n = k; return n } return t < S.peel ? 'globe' : t < S.line ? 'peel' : t < S.who ? 'line' : t < S.field ? 'who' : t < S.card ? 'field' : t < S.secret ? 'card' : t < S.exposed ? 'secret' : 'exposed' }
  // draw one section at time t: the scene set up for it and its HUD on the overlay canvas
  drawSec(sec, t) { const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); this.globeOn = null; this.focus = null
    for (const k of ['space', 'wall', 'cloud', 'secrets', 'wave']) this[k].visible = false; if (this.unpack) this.unpack.visible = false; if (this.office) this.office.visible = false; if (this.map) this.map.group.visible = false; if (this.fieldPanels) this.fieldPanels.visible = false; if (this.cardPanels) this.cardPanels.visible = false; if (this.mapPanels) this.mapPanels.visible = false; (this.globePanels || []).forEach((p) => { p.m.visible = false })
    if (this.cityPts) this.cityPts.visible = false; (this.auMesh || []).forEach((m) => { m.visible = false }); (this.worldMesh || []).forEach((m) => { m.visible = false })
    this.setCam(4, [0, 0, this.D0], [0, 0, 0], 1000); this[sec](t); g.setTransform(1, 0, 0, 1, 0, 0); this.hudLayer(t, sec)
    this.globeTilt.visible = !!this.globeOn; this.tex.needsUpdate = true }
  // the cut transitions, one per cut, 0.22 s before to 0.28 s after (as shot 10): pixelize, dither, squares, snake, stretch
  trAt(t) { const CUTT = this.SEC ? this.SEC.slice(1).map(([, st], i) => [st, 5]) : [[S.peel, 1], [S.line, 2], [S.who, 3], [S.field, 4], [S.card, 5], [S.secret, 1], [S.exposed, 3]]
    const HW = this.SEC ? this.SEC.slice(1).map((_, i) => [0.26, 0.11, 0.2, 0.09][i % 4]) : [0.32, 0.12, 0.22, 0.09, 0.28, 0.14, 0.2]
    for (let k = 0; k < CUTT.length; k++) { const [ct, ty] = CUTT[k], hw = HW[k]; if (Math.abs(t - ct) < hw) { const x = (t - ct) / hw, r = Math.sign(x) * (1 - Math.pow(1 - Math.abs(x), 4)); return { ct, ty, k, hw, p: 0.5 + 0.5 * r } } } return null }
  // during a cut the section on the other side is drawn and rendered into its own buffer (scene + HUD), so the transition
  // mixes the two shots, as shot 10's do
  preRender(t, renderer) { const tr = this.trAt(t); this.prev.on.value = tr ? 1 : 0; if (!tr) return
    const other = t < tr.ct ? this.secAt(tr.ct + 0.01) : this.secAt(tr.ct - 0.01); this.drawSec(other, t)
    this.prevG.clearRect(0, 0, W, H); this.prevG.drawImage(this.cv, 0, 0); this.prev.hud.needsUpdate = true
    renderer.setRenderTarget(this.prev.rt); renderer.render(this.scene, this.camera); renderer.setRenderTarget(null) }
  update(t) {
    const sec = this.secAt(t), st = this.secStart(sec); this.drawSec(sec, t)
    if (!this.SEC) this.secSounds(sec, t - st, t)
    const since = t - st, tr = this.trAt(t), bump = tr ? 1 - Math.abs(t - tr.ct) / tr.hw : 0
    if (window.__sfxLive && window.__sfx) { if (tr && this._trF !== tr.k) { window.__sfx.whoosh(0.5); window.__sfx.glitch(0.2, 0.7) } if (tr && t >= tr.ct && this._trI !== tr.k) { this._trI = tr.k; window.__sfx.impact(0.6) } this._trF = tr ? tr.k : -1 }   // its own section cuts: whoosh in, impact on the cut
    const f = this.focus
    return { focus: f ? f[0] : 10, range: f ? f[1] : 1e6, bokeh: f ? f[2] * 0.25 : 0, flare: 0, cutAge: since, cutIndex: 0, invert: 0, tear: 0, trType: tr ? 5 : 0, trP: tr ? tr.p : 0, trSide: tr && t >= tr.ct ? 1 : 0, trDir: tr ? tr.k % 4 : 0, grainUp: 0.3 * bump * bump, bloomUp: 1.6 * Math.pow(Math.max(0, bump), 3), final: false, expo: 0.9 * Math.pow(Math.max(0, bump), 4), block: clamp01((t - (this.dur - 0.6)) / 0.5) }
  }
  placeGlobe() { const o = this.globeOn; if (o) { const D = this.D0, r = o.r, Rw = (r * r + r * Math.sqrt(r * r + D * D)) / D, k = (D + Rw) / D; this.Rw = Rw
    this.globeTilt.position.set((o.cx - W / 2) * k, (H / 2 - o.cy) * k, -Rw); this.globeTilt.scale.setScalar(Rw); this.globeTilt.rotation.set(o.lat * R, 0, 0); this.globeMesh.rotation.set(0, -Math.PI / 2 - o.lon * R, 0); this.globeMesh.material.opacity = o.fade; this.globeMesh.material.transparent = o.fade < 1; this.globeTilt.updateMatrixWorld(true) } }
}
