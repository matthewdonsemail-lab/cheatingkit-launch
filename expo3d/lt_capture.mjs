// Captures the lower thirds with alpha: footage/expo3d/lt_<who>.mov (ProRes 4444, keeps transparency for the edit).
//   node lt_capture.mjs            both lower thirds      node lt_capture.mjs matt,mandeep prof   the profilers
import { createRequire } from 'module'
import fs from 'fs'
import { execFileSync } from 'child_process'
const require = createRequire(process.env.APPDATA.replace(/\\/g, '/') + '/npm/node_modules/')
const { chromium } = require('playwright')
const OUT = 'C:/Users/0/Videos/launch/relate/claudeCode/footage/expo3d/', FPS = 30
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
const ui = process.argv[3] || 'lt'
for (const who of (process.argv[2] || 'matt,mandeep').split(',')) {
  await page.goto(`http://127.0.0.1:5190/lt.html?who=${who}&ui=${ui}&play=0`); await page.waitForFunction(() => window.__ready)
  const dur = await page.evaluate(() => window.__dur), dir = `${OUT}${ui}_${who}/`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true })
  for (let f = 0; f < Math.round(dur * FPS); f++) { await page.evaluate((t) => window.__seek(t), f / FPS); await page.locator('canvas').screenshot({ path: `${dir}f${String(f).padStart(4, '0')}.png`, omitBackground: true }) }
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', `${dir}f%04d.png`, '-c:v', 'prores_ks', '-profile:v', '4444', '-pix_fmt', 'yuva444p10le', `${OUT}${ui}_${who}.mov`])
  fs.rmSync(dir, { recursive: true, force: true }); console.log(who, '->', `${OUT}${ui}_${who}.mov`)
}
await browser.close()
