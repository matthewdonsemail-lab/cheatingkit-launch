// Frame-exact capture of the expo shots: seeks each frame (window.__seek renders exactly time t) and saves PNGs,
// then encodes footage/expo3d/<shot>.mp4. Needs the dev server: npm run dev (port 5190).
//   node capture.mjs            all shots      node capture.mjs 02,04   some      'intro' = the talking-head intro (lt.html?ui=intro)
// Frames are deleted once each shot is encoded, so a full run needs only one shot's PNGs on disk at a time.
import { createRequire } from 'module'
import fs from 'fs'
import { execFileSync } from 'child_process'
const require = createRequire(process.env.APPDATA.replace(/\\/g, '/') + '/npm/node_modules/')
const { chromium } = require('playwright')
const OUT = 'C:/Users/0/Videos/launch/relate/claudeCode/footage/expo3d/', FPS = 30
const browser = await chromium.launch({ args: ['--enable-unsafe-webgpu', '--enable-features=Vulkan,WebGPU', '--ignore-gpu-blocklist', '--use-angle=d3d11'] })
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
await page.goto('http://127.0.0.1:5190/?play=0&t=0', { waitUntil: 'networkidle' }); await page.waitForFunction(() => window.__ready)
const all = await page.evaluate(() => window.__shots)
const want = process.argv[2] ? process.argv[2].split(',') : all
for (const id of want) {
  const url = id === 'intro' ? 'http://127.0.0.1:5190/lt.html?ui=intro&play=0&t=0' : `http://127.0.0.1:5190/?shot=${id}&play=0&t=0`
  await page.goto(url, { waitUntil: 'networkidle' }); await page.waitForFunction(() => window.__ready)
  const dur = await page.evaluate(() => window.__dur), backend = await page.evaluate(() => window.__backend || '2d')
  const dir = `${OUT}${id}/`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true })
  const canvas = page.locator('canvas')
  for (let f = 0; f < Math.round(dur * FPS); f++) { await page.evaluate((t) => window.__seek(t), f / FPS); await canvas.screenshot({ path: `${dir}f${String(f).padStart(4, '0')}.png` }) }
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', `${dir}f%04d.png`, '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', `${OUT}${id}.mp4`])
  fs.rmSync(dir, { recursive: true, force: true })
  console.log(id, backend, Math.round(dur * FPS), 'frames ->', `${OUT}${id}.mp4`)
}
await browser.close()
