// Headless stills of a shot at given times: node stills.mjs 02 3.1,3.2,4.0 [outDir]  (needs the dev server)
import { createRequire } from 'module'
const require = createRequire(process.env.APPDATA.replace(/\\/g, '/') + '/npm/node_modules/')
const { chromium } = require('playwright')
const [, , id, times, out = 'C:/Users/0/AppData/Local/Temp/claude/s/733799985626/scratchpad/st'] = process.argv
const browser = await chromium.launch({ args: ['--enable-unsafe-webgpu', '--ignore-gpu-blocklist'] })
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
page.on('pageerror', (e) => console.log('ERR', e.message))
await page.goto(`http://127.0.0.1:5190/?shot=${id}&play=0&t=0`, { waitUntil: 'networkidle' }); await page.waitForFunction(() => window.__ready)
for (const t of times.split(',')) { await page.evaluate((x) => window.__seek(x), +t); await page.locator('canvas[data-engine]').screenshot({ path: `${out}_${id}_${t}.png` }); console.log('ok', t) }
await browser.close()
