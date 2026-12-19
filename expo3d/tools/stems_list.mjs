// Writes out/stems/sounds.json: every sound on the film's timeline with who speaks it, read from the player
// (window.__sounds). Needs the dev server on 5190, puppeteer-core and Chrome, as render.mjs does.
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const require = createRequire(import.meta.url)
const puppeteer = require('puppeteer-core')
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'out', 'stems')
const b = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.goto(process.env.URL || 'http://127.0.0.1:5190/part1.html?export=1', { waitUntil: 'networkidle2', timeout: 0 })
await p.waitForFunction(() => typeof window.__sounds === 'function', { timeout: 0 })
const d = await p.evaluate(() => { const d = window.__sounds(); d.sounds = d.sounds.map((s) => ({ ...s, url: decodeURIComponent(s.url) })); return d })
fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(path.join(OUT, 'sounds.json'), JSON.stringify(d, null, 1))
console.log(d.sounds.length, 'sounds,', d.sounds.filter((s) => !s.sfx).length, 'spoken'); await b.close()
