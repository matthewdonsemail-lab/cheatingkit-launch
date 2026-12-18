// Part 2's post pass (src/post.js), as one WebGL shader for Part 1's 2D frames:
// - band tears: rows of the picture slide sideways, strongest on cuts
// - pixelize at a cut: the frame blocks up to big pixels and back
// - the light leak: soft green and warm blobs drifting in from the edges, brighter on a cut
// - grain, then the grade: an S-curve that crushes the blacks and lifts the highlights, and more saturation
// - one-frame inversions
// No colour fringing (no RGB split).
import * as THREE from 'three'

const FS = `precision highp float; varying vec2 vUv; uniform sampler2D tex; uniform float time, frame, tear, inv, grain, leak, flare, pix;
float h1(float x) { return fract(sin(x * 127.1) * 43758.5453); }
void main() { vec2 uv = vUv;
  if (pix > 0.001) { float b = pix * 0.05; vec2 bxy = vec2(b / 1.78, b); uv = (floor(uv / bxy) + 0.5) * bxy; }
  float band = floor(uv.y * 38.0 + h1(frame * 1.7) * 9.0), on = step(1.0 - tear * 0.3, h1(band + frame * 13.1));
  uv.x = fract(uv.x + (h1(band * 3.3 + frame) - 0.5) * tear * 0.08 * on);
  vec3 c = texture2D(tex, uv).rgb;
  vec2 p = (vUv - 0.5) * vec2(1.78, 1.0); float t = time;
  float b1 = smoothstep(0.9, 0.0, length(p - vec2(sin(t * 0.37) * 0.9 + 0.55, cos(t * 0.29) * 0.35 - 0.25)));
  float b2 = smoothstep(0.75, 0.0, length(p - vec2(cos(t * 0.23) * -0.8 - 0.6, sin(t * 0.41) * 0.3 + 0.3)));
  float b3 = smoothstep(0.5, 0.0, length(p - vec2(sin(t * 0.61) * 0.5, 0.62)));
  vec3 green = vec3(0.329, 0.831, 0.514), warm = vec3(1.0, 0.93, 0.78);
  c += (green * b1 * b1 * 0.22 + warm * b2 * b2 * 0.12 + green * b3 * b3 * 0.1) * (1.0 + flare * 3.5) * leak;
  vec2 px = floor(vUv * vec2(1920.0, 1080.0)); c += (h1(dot(px, vec2(0.0127, 0.0313)) + frame * 0.71) - 0.5) * grain;
  vec3 sc = pow(clamp(c, 0.0, 1.0), vec3(1.08)); vec3 cv = sc * sc * (3.0 - 2.0 * sc) * 0.55 + sc * 0.45;
  float l = dot(cv, vec3(0.2126, 0.7152, 0.0722)); vec3 s = clamp(mix(vec3(l), cv, 1.22), 0.0, 1.0);
  gl_FragColor = vec4(mix(s, 1.0 - s, inv), 1.0); }`

let R = null, scene, cam, mat, tex
export function post(src, u) {
  if (!R) { R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(1920, 1080, false); R.outputColorSpace = THREE.LinearSRGBColorSpace
    tex = new THREE.CanvasTexture(src); tex.colorSpace = THREE.NoColorSpace; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false
    mat = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: FS,
      uniforms: { tex: { value: tex }, time: { value: 0 }, frame: { value: 0 }, tear: { value: 0 }, inv: { value: 0 }, grain: { value: 0 }, leak: { value: 1 }, flare: { value: 0 }, pix: { value: 0 } }, depthTest: false, depthWrite: false })
    scene = new THREE.Scene(); scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)); cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) }
  if (tex.image !== src) tex.image = src
  tex.needsUpdate = true; for (const k in u) mat.uniforms[k].value = u[k]
  R.render(scene, cam); return R.domElement
}
