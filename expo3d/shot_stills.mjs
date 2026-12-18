// Two stills per shot (30% and 65% through), for the storyboard: node shot_stills.mjs <id,id,...> <outDir>   (needs the dev server)
// 'intro' is the talking-head intro (lt.html?ui=intro). Writes <outDir>/<id>_0.png and <id>_1.png.
import { createRequire } from 'module'
import fs from 'fs'
const require = createRequire(process.env.APPDATA.replace(/\\/g, '/') + '/npm/node_modules/')
const { chromium } = require('playwright')
const [, , ids, out] = process.argv
fs.mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ args: ['--enable-unsafe-webgpu', '--ignore-gpu-blocklist'] })
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
for (const id of ids.split(',')) {
  const url = id === 'intro' ? 'http://127.0.0.1:5190/lt.html?ui=intro&play=0&t=0' : `http://127.0.0.1:5190/?shot=${id}&play=0&t=0`
  await page.goto(url, { waitUntil: 'networkidle' }); await page.waitForFunction(() => window.__ready)
  const dur = await page.evaluate(() => window.__dur)
  for (const [k, f] of [[0, 0.3], [1, 0.65]]) { await page.evaluate((x) => window.__seek(x), dur * f); await page.locator('canvas').screenshot({ path: `${out}/${id}_${k}.png` }) }
  console.log('ok', id, dur.toFixed(1))
}
await browser.close()
