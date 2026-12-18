// Post: the scene pass -> bokeh depth of field (close-ups only) -> bloom -> an animated light leak (flares on cuts).
import * as THREE from 'three/webgpu'
import { texture, abs, clamp, max as tmax2, mod, pass, uniform, uv, vec2, vec3, vec4, float, length, smoothstep, sin, cos, mix, Fn, floor, fract, dot, convertToTexture, step } from 'three/tsl'
import { gaussianBlur } from 'three/addons/tsl/display/GaussianBlurNode.js'
import { bloom } from 'three/addons/tsl/display/BloomNode.js'
import { lensflare } from 'three/addons/tsl/display/LensflareNode.js'
import { gaussianBlur as gblur } from 'three/addons/tsl/display/GaussianBlurNode.js'

export function makePost(renderer, scene, camera) {
  const u = { time: uniform(0), flare: uniform(0), focus: uniform(2000), range: uniform(1e6), bokeh: uniform(0), frame: uniform(0), tear: uniform(0), invert: uniform(0), grain: uniform(0), sphAmt: uniform(0), sphRad: uniform(0.8), sphX: uniform(0), sphY: uniform(0), prism: uniform(0), expo: uniform(0), block: uniform(0), leakAmt: uniform(1), bloomAmt: uniform(1), trType: uniform(0), trP: uniform(0), trSide: uniform(0), trDir: uniform(0), oled: uniform(0), crt: uniform(0) }
  const scenePass = pass(scene, camera)
  const color = scenePass.getTextureNode('output'), viewZ = scenePass.getViewZNode()
  // depth of field: a blurred copy mixed in by distance from the focal plane (close-ups only; range 1e6 = all sharp)
  const blurred = gaussianBlur(color, 1, 7)
  const coc = smoothstep(float(0), u.range, viewZ.negate().sub(u.focus).abs()).mul(u.bokeh.min(1))
  const heavy = gaussianBlur(color, 1, 26)                                   // for things far from focus (the lens-close foreground)
  const focused0 = mix(mix(color, blurred, smoothstep(float(0), float(0.45), coc)), heavy, smoothstep(float(0.45), float(1), coc))
  // a screen-space HUD composited after the depth of field (scene.userData.overlay, a canvas texture): it never blurs
  // and is never hidden by the scene, but still goes through the glow, grade and grain
  const ovT = scene.userData && scene.userData.overlay, ov = ovT ? texture(ovT, vec2(uv().x, float(1).sub(uv().y))) : null
  const focused = ov ? mix(focused0, vec4(ov.rgb, 1), ov.a) : focused0
  const glow = bloom(focused0, 0.75, 0.45, 0.18)   // the HUD stays out of the glow, so its type stays crisp
  // lens flare: ghosts and a halo thrown from the bright greens and paper, tinted to the site's green/paper, softened
  const flare = gblur(lensflare(glow, { ghostTint: vec3(0.55, 1.0, 0.75), threshold: float(0.42), ghostSamples: float(4), ghostSpacing: float(0.3), ghostAttenuationFactor: float(26), downSampleRatio: 4 }), 1, 4)
  // light leak: three soft blobs drifting in from the edges, the site's green and a warm paper; brighter on a cut
  const leak = Fn(() => {
    const p = uv().sub(0.5).mul(vec2(1.78, 1)), t = u.time
    const b1 = smoothstep(float(0.9), float(0.0), length(p.sub(vec2(sin(t.mul(0.37)).mul(0.9).add(0.55), cos(t.mul(0.29)).mul(0.35).sub(0.25)))))
    const b2 = smoothstep(float(0.75), float(0.0), length(p.sub(vec2(cos(t.mul(0.23)).mul(-0.8).sub(0.6), sin(t.mul(0.41)).mul(0.3).add(0.3)))))
    const b3 = smoothstep(float(0.5), float(0.0), length(p.sub(vec2(sin(t.mul(0.61)).mul(0.5), float(0.62)))))
    const green = vec3(0.329, 0.831, 0.514), warm = vec3(1.0, 0.93, 0.78)
    const base = green.mul(b1.mul(b1)).mul(0.22).add(warm.mul(b2.mul(b2)).mul(0.12)).add(green.mul(b3.mul(b3)).mul(0.1))
    return base.mul(float(1).add(u.flare.mul(3.5)))
  })()
  const pipeline = new THREE.RenderPipeline(renderer)
  // ?post=raw | dof | bloom | full (default) to check each stage
  const mode = new URLSearchParams(location.search).get('post') || 'full'
  // tears: horizontal bands of the finished frame slide sideways (new bands every frame), strongest on cuts
  const h1 = (x) => fract(sin(x.mul(127.1)).mul(43758.5453))
  const graded = convertToTexture(focused.add(glow.mul(u.bloomAmt)).add(flare.mul(float(0.16).add(u.flare.mul(0.5))).mul(u.bloomAmt)))
  // spherize + prism refraction + tears, all in one lookup of the finished frame:
  //   the bulge (radius sphRad around sphX/sphY) swells the picture; red, green and blue are bent by different
  //   amounts, so the frame edges and the rim of the bulge split into colour fringes (strongest on cuts);
  //   then horizontal bands tear sideways.
  const torn = Fn(() => {
    const asp = vec2(1.78, 1), ctr = vec2(u.sphX, u.sphY)
    const q0 = uv().sub(0.5).mul(asp).sub(ctr), rr = length(q0).div(u.sphRad)
    const k = smoothstep(float(1), float(0), rr).mul(u.sphAmt).mul(float(1).sub(rr.mul(rr)))
    const edge = length(uv().sub(0.5).mul(asp)).div(1.02)                           // 0 centre .. 1 corners
    const rim = smoothstep(float(0.55), float(1), rr).mul(smoothstep(float(1.25), float(0.9), rr))   // the bulge's rim
    const disp = edge.mul(edge).mul(u.prism).add(rim.mul(u.prism).mul(0.8))
    const lens = (amt) => q0.mul(float(1).sub(k.mul(amt))).add(ctr).div(asp).add(0.5)
    const pr = lens(float(0.9).add(disp)), pg = lens(float(0.9)), pb = lens(float(0.9).sub(disp))
    const band = floor(pg.y.mul(38).add(h1(u.frame.mul(1.7)).mul(9))), rnd = h1(band.add(u.frame.mul(13.1)))
    const on = step(float(1).sub(u.tear.mul(0.3)), rnd)
    const dx = h1(band.mul(3.3).add(u.frame)).sub(0.5).mul(u.tear).mul(0.08).mul(on)
    // cut transitions (after shot 10's, as frame effects so they also work across 3D): trP runs 0..1 over the window,
    // 0.5 at the cut. 1 pixelize: the frame blocks up to big pixels at the cut and back down. 5 stretch: a line sweeps
    // across and rows behind it smear out into streaks.
    const isT = (n) => step(abs(u.trType.sub(n)), float(0.5)), dd = float(1).sub(abs(u.trP.mul(2).sub(1)))
    const blk = dd.mul(0.06).add(0.00001), bxy = vec2(blk.div(1.78), blk), pon = isT(1).mul(step(float(0.001), dd))
    const lx = u.trP, row = floor(uv().y.mul(160)), len = h1(row.add(3.1)).mul(0.5).add(0.08).mul(sin(u.trP.mul(3.14159))), streak = step(lx.sub(len), uv().x).mul(step(uv().x, lx)).mul(isT(5))
    const warp = (pp) => { const q = mix(pp, floor(pp.div(bxy)).add(0.5).mul(bxy), pon); return vec2(mix(q.x, lx, streak), q.y) }
    const at = (pp0, extra) => { const pp = warp(pp0); return vec2(fract(pp.x.add(dx).add(extra)), pp.y.clamp(0, 1)) }
    const R = graded.sample(at(pr, on.mul(u.tear).mul(0.003))).r, G = graded.sample(at(pg, float(0))).g, B = graded.sample(at(pb, on.mul(u.tear).mul(-0.002))).b
    return vec3(R, G, B)
  })()
  // camera noise (grain), growing over the shot, then the leak, then the one-frame inversions
  const grain = Fn(() => { const p = uv().mul(vec2(1920, 1080)).floor(); return h1(dot(p, vec2(0.0127, 0.0313)).add(u.frame.mul(0.71))).sub(0.5).mul(u.grain) })()
  const graded2 = torn.add(leak.mul(u.leakAmt)).add(vec3(grain, grain, grain))
  // grade: an S-curve that crushes the blacks and lifts the highlights, then more saturation (greens pop)
  const sc = graded2.clamp(0, 1).pow(vec3(1.18)), curve = sc.mul(sc).mul(vec3(3).sub(sc.mul(2))).mul(0.55).add(sc.mul(0.45))
  const luma = dot(curve, vec3(0.2126, 0.7152, 0.0722)), sat = mix(vec3(luma, luma, luma), curve, float(1.22)).clamp(0, 1)
  const inv = mix(sat, vec3(1).sub(sat), u.invert)
  // exposure ramp on the outro cuts
  const exposed = inv.mul(float(1).add(u.expo)).add(u.expo.mul(0.25)).clamp(0, 1)
  // block reveal out: a 16x9 grid of blocks switches to ink in random stepped order, each with a one-frame green edge
  const cell = floor(uv().mul(vec2(16, 9))), rr2 = h1(cell.x.mul(13.7).add(cell.y.mul(91.3)))
  const live = step(float(0.001), u.block), gone = step(rr2, u.block.mul(1.12).sub(0.06)).mul(live), edge = step(rr2, u.block.mul(1.12).sub(0.06).add(0.07)).mul(live).sub(gone)
  const finalC = mix(mix(exposed, vec3(0.088, 0.651, 0.227), edge), vec3(0.0037, 0.0037, 0.0037), gone)   // linear values of #54d483 / #0c0c0c
  // cut transitions that mix the two shots: the other side of the cut comes from scene.userData.prev (its scene rendered
  // into a buffer plus its HUD canvas), graded the same way, sampled through the same pixelize/stretch warp. B (the
  // incoming shot) shows where the mask says: 1 pixelize crossfade, 2 dither cells (green edge on the newest), 3 squares
  // grow on a diagonal, 4 snake blocks (green head), 5 stretch (the line sweeps, B behind it, A streaking).
  const isT2 = (n) => step(abs(u.trType.sub(n)), float(0.5)), pT = u.trP, PV = scene.userData && scene.userData.prev
  let finalT = finalC
  if (PV) {
    // the stretch runs in one of four directions: 0 left to right, 1 right to left, 2 and 3 the same down and up the frame
    const isD = (n) => step(abs(u.trDir.sub(n)), float(0.5)), swp = isD(2).add(isD(3)), mir = isD(1).add(isD(3))
    const D = (pp) => { const b = mix(pp, vec2(pp.y, pp.x), swp); return vec2(mix(b.x, float(1).sub(b.x), mir), b.y) }
    const Di = (r) => { const b = vec2(mix(r.x, float(1).sub(r.x), mir), r.y); return mix(b, vec2(b.y, b.x), swp) }
    const wUV = (pp) => { const blk2 = float(1).sub(abs(pT.mul(2).sub(1))).mul(0.06).add(0.00001), bxy2 = vec2(blk2.div(1.78), blk2), q = mix(pp, floor(pp.div(bxy2)).add(0.5).mul(bxy2), isT2(1))
      const row2 = floor(pp.y.mul(160)), len2 = h1(row2.add(3.1)).mul(0.5).add(0.08).mul(sin(pT.mul(3.14159))), rd = D(pp), rw = floor(rd.y.mul(160)), ln = h1(rw.add(3.1)).mul(0.5).add(0.08).mul(sin(pT.mul(3.14159))), sd = step(pT.sub(ln), rd.x).mul(step(rd.x, pT)); return mix(q, Di(vec2(mix(rd.x, pT, sd), rd.y)), isT2(5)) }
    const wu = wUV(uv()), oS = texture(PV.rt.texture, wu), oH = texture(PV.hud, vec2(wu.x, float(1).sub(wu.y)))
    const oC = mix(oS.rgb, oH.rgb, oH.a), oc = oC.clamp(0, 1).pow(vec3(1.18)), ocv = oc.mul(oc).mul(vec3(3).sub(oc.mul(2))).mul(0.55).add(oc.mul(0.45))
    const oL = dot(ocv, vec3(0.2126, 0.7152, 0.0722)), other = mix(vec3(oL, oL, oL), ocv, float(1.22)).clamp(0, 1)
    const A = mix(finalC, other, u.trSide), B = mix(other, finalC, u.trSide)
    const c80 = floor(uv().mul(vec2(80, 45))), th = h1(c80.x.mul(7.13).add(c80.y.mul(31.7)))
    const c16 = uv().mul(vec2(16, 9)), fr = fract(c16), cid = floor(c16), diag = cid.x.div(16).mul(0.7).add(cid.y.div(9).mul(0.3))
    const sq = clamp(pT.mul(1.8).sub(diag.mul(0.8)), 0, 1), inSq = step(tmax2(abs(fr.x.sub(0.5)), abs(fr.y.sub(0.5))), sq.mul(0.5))
    const pos = mix(cid.x, float(15).sub(cid.x), mod(cid.y, 2)), ord = cid.y.mul(16).add(pos).div(144)
    const du = D(uv()), row3 = floor(du.y.mul(160)), len3 = h1(row3.add(3.1)).mul(0.5).add(0.08).mul(sin(pT.mul(3.14159)))
    const showB = isT2(1).mul(pT).add(isT2(2).mul(step(th, pT))).add(isT2(3).mul(inSq)).add(isT2(4).mul(step(ord, pT))).add(isT2(5).mul(step(du.x, pT.sub(len3))))
    const edge = isT2(2).mul(step(pT.sub(0.035), th).sub(step(pT, th))).add(isT2(4).mul(step(pT.sub(1 / 144), ord).sub(step(pT, ord)))).mul(step(float(0.001), pT)).mul(step(pT, float(0.999)))
    const near = isT2(5).mul(float(1).sub(clamp(abs(du.x.sub(pT)).div(0.07), 0, 1))), nz = h1(floor(uv().x.mul(960)).add(floor(uv().y.mul(540)).mul(1.7)).add(u.frame.mul(13.1))).mul(near).mul(0.45)
    const line = isT2(5).mul(step(abs(du.x.sub(pT)), float(0.0012))).add(nz)
    const mixed = mix(mix(A, B, clamp(showB, 0, 1)), vec3(0.088, 0.651, 0.227), clamp(edge, 0, 1)).add(vec3(line, line, line))
    finalT = mix(finalC, mixed, step(float(0.5), PV.on).mul(step(float(0.5), u.trType)))
  } else {
    // no second shot available: the old one-shot masks, through ink
    const away = abs(pT.mul(2).sub(1)), c80 = floor(uv().mul(vec2(80, 45))), th = h1(c80.x.mul(7.13).add(c80.y.mul(31.7)))
    const hide = isT2(2).mul(step(away, th)).add(isT2(4).mul(step(away, floor(uv().y.mul(9)).mul(16).add(floor(uv().x.mul(16))).div(144))))
    finalT = mix(finalC, vec3(0.0037, 0.0037, 0.0037), clamp(hide, 0, 1))
  }
  // the screen look, per shot (Kinahan EFFECTS.md "OLED screen" and the CRT emulator):
  //  OLED: a subpixel grid multiplied over the frame, each 6 px cell three 2 px R / G / B bars (the bar's colour at 255,
  //  the other two at 90) with a grey (150) gap row; then a levels lift (input white 0.62) so the subpixels read lit
  //  CRT: scanlines every 2 px and a soft vignette, on top of the spherize and prism already in the chain
  const oPx = uv().mul(vec2(1920, 1080)).floor(), oCell = mod(oPx.x, float(6)), oRow = mod(oPx.y, float(6)), oLo = float(90 / 255)
  const oR = step(oCell, float(1.5)), oB = step(float(3.5), oCell), oG = float(1).sub(oR).sub(oB)
  const oBars = vec3(mix(oLo, float(1), oR), mix(oLo, float(1), oG), mix(oLo, float(1), oB)), oGap = step(float(4.5), oRow), oSub = mix(oBars, vec3(150 / 255, 150 / 255, 150 / 255), oGap)
  const oledC = finalT.mul(mix(vec3(1, 1, 1), oSub, u.oled)).div(mix(float(1), float(0.62), u.oled)).clamp(0, 1)
  const oScan = float(1).sub(u.crt.mul(0.22).mul(step(float(0.5), mod(oPx.y, float(2))))), oVig = float(1).sub(u.crt.mul(0.45).mul(length(uv().sub(0.5).mul(vec2(1.2, 1))).pow(2.2)))
  finalT = oledC.mul(oScan).mul(oVig)
  pipeline.outputNode = mode === 'raw' ? color : mode === 'dof' ? focused : mode === 'bloom' ? color.add(bloom(color, 0.75, 0.45, 0.18)) : vec4(finalT, 1)
  return { pipeline, u }
}
