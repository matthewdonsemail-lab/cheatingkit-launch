// The film's full audio mix on its own (in a visible window: headless, the page's clock barely ticks and it never sees the end) (voices, effects, music, after the limiter): plays the film once in real time
// in headless Chrome and records the master output (player.js __exportAudio), then ffmpeg makes out/mix/film_mix.wav
// and .m4a. Needs the dev server on 5190, puppeteer-core, Chrome and ffmpeg.
//   node expo3d/tools/mix_audio.mjs
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const require = createRequire(import.meta.url)
const puppeteer = require('puppeteer-core')
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'out', 'mix')
const b = await puppeteer.launch({ executablePath: CHROME, headless: false, protocolTimeout: 0, args: ['--autoplay-policy=no-user-gesture-required', '--window-size=640,400', '--window-position=-3000,-3000', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] })
const p = await b.newPage(); await p.goto(process.env.URL || 'http://127.0.0.1:5190/part1.html?export=1&t=0', { waitUntil: 'networkidle2', timeout: 0 })
await p.waitForFunction(() => typeof window.__exportAudio === 'function', { timeout: 0 })
const t0 = Date.now(); const b64 = await p.evaluate(() => window.__exportAudio()); await b.close()
fs.mkdirSync(OUT, { recursive: true }); const webm = path.join(OUT, 'film_mix.webm'); fs.writeFileSync(webm, Buffer.from(b64, 'base64'))
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', webm, '-c:a', 'pcm_s16le', '-ar', '48000', path.join(OUT, 'film_mix.wav')])
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', webm, '-c:a', 'aac', '-b:a', '320k', path.join(OUT, 'film_mix.m4a')])
console.log('mix recorded in', Math.round((Date.now() - t0) / 1000), 's ->', OUT)
