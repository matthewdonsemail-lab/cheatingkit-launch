// Renders the film (part1.html: Part 1 and Part 2 on one timeline) to an MP4, on any machine with Chrome and ffmpeg.
//   1. npm run dev   (in expo3d; serves http://127.0.0.1:5190)
//   2. node tools/render.mjs [--out film.mp4] [--from 0] [--to <end>] [--fps 30] [--workers 4] [--chrome <path>]
// Two passes, in headless Chrome at 1920x1080:
//   audio: the film plays once in real time from 0 and the final mix is recorded (player.js __exportAudio)
//   video: every frame is sought exactly (player.js __frame: the footage and the overlays settle first) and captured from the
//          page, so Part 2's shots and the Log cutaway (iframes over the canvas) are in the picture; split across workers
// Then ffmpeg joins the parts and the mix. Needs: puppeteer-core (npm i puppeteer-core), ffmpeg on PATH, Chrome (or --chrome).
import { createRequire } from 'node:module'
import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
const require = createRequire(import.meta.url)
const puppeteer = require('puppeteer-core')
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d }
const URL0 = arg('url', 'http://127.0.0.1:5190/part1.html?export=1'), FPS = +arg('fps', 30), WORKERS = +arg('workers', 4)
const OUT = path.resolve(arg('out', 'film.mp4')), TMP = path.resolve(arg('tmp', 'render_tmp')), AUDIO = !process.argv.includes('--no-audio')
const CHROME = arg('chrome', process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => fs.existsSync(p)))
const ARGS = ['--autoplay-policy=no-user-gesture-required', '--enable-unsafe-webgpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--hide-scrollbars',
  ...(process.platform === 'linux' ? ['--enable-features=Vulkan,VulkanFromANGLE,DefaultANGLEVulkan', '--use-angle=vulkan', '--no-sandbox'] : [])]
fs.mkdirSync(TMP, { recursive: true })
const launch = () => puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ARGS, protocolTimeout: 0 })
async function open(browser) {
  const page = await browser.newPage(); await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 })
  page.on('pageerror', (e) => console.log('  page error:', String(e).slice(0, 200)))
  await page.goto(URL0, { waitUntil: 'networkidle2', timeout: 0 }); await page.waitForFunction(() => typeof window.__frame === 'function' && typeof window.__duration === 'function', { timeout: 0 })
  return page
}
const browser = await launch(), first = await open(browser), DUR = await first.evaluate(() => window.__duration())
const FROM = +arg('from', 0), TO = Math.min(+arg('to', DUR), DUR), N = Math.round((TO - FROM) * FPS)
console.log(`film ${DUR.toFixed(2)} s; rendering ${FROM}–${TO.toFixed(2)} s = ${N} frames at ${FPS} fps on ${WORKERS} workers`)

// --- audio: the mix, played once in real time
let audioFile = null
if (AUDIO) {
  console.log('audio: playing the film through once (real time)…'); const t0 = Date.now()
  const b64 = await first.evaluate(() => window.__exportAudio()); audioFile = path.join(TMP, 'mix.webm'); fs.writeFileSync(audioFile, Buffer.from(b64, 'base64'))
  console.log(`audio: done in ${((Date.now() - t0) / 1000).toFixed(0)} s -> ${audioFile}`)
}
await first.close()

// --- video: workers, each a range of frames piped as JPEGs into its own ffmpeg
async function part(w, a, b) {
  const page = await open(browser), file = path.join(TMP, `part_${String(w).padStart(2, '0')}.mp4`)
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(FPS), file], { stdio: ['pipe', 'inherit', 'inherit'] })
  const t0 = Date.now()
  for (let i = a; i < b; i++) {
    await page.evaluate((x) => window.__frame(x), FROM + i / FPS)
    const jpg = await page.screenshot({ type: 'jpeg', quality: 95, clip: { x: 0, y: 0, width: 1920, height: 1080 } })
    if (!ff.stdin.write(jpg)) await new Promise((ok) => ff.stdin.once('drain', ok))
    if ((i - a) % 150 === 0) console.log(`  worker ${w}: frame ${i - a}/${b - a} (${((Date.now() - t0) / 1000 / Math.max(1, i - a)).toFixed(2)} s/frame)`)
  }
  ff.stdin.end(); await new Promise((ok) => ff.on('close', ok)); await page.close(); return file
}
const per = Math.ceil(N / WORKERS), parts = await Promise.all(Array.from({ length: WORKERS }, (_, w) => part(w, w * per, Math.min(N, (w + 1) * per))).filter(Boolean))
await browser.close()
fs.writeFileSync(path.join(TMP, 'parts.txt'), parts.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n'))
const mux = ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(TMP, 'parts.txt'), ...(audioFile ? ['-ss', String(FROM), '-t', String(TO - FROM), '-i', audioFile, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '320k', '-shortest'] : []), '-c:v', 'copy', '-movflags', '+faststart', OUT]
const r = spawnSync('ffmpeg', mux, { stdio: 'inherit' }); console.log(r.status ? 'ffmpeg failed' : `done -> ${OUT}`)
