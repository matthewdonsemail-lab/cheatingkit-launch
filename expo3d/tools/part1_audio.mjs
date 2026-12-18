// Cuts every recorded line (src/part1/takes.js) out of the original takes into public/part1/lines/<key>.m4a, with its room
// before and after. Rerun after changing a line's times or room: node tools/part1_audio.mjs [key ...]
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { TK, tkPre, tkPost } from '../src/part1/takes.js'
const ROOT = new URL('../../', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'), OUT = new URL('../public/part1/lines/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')
mkdirSync(OUT, { recursive: true })
const LEVEL = -23
const keys = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(TK)
for (const k of keys) {
  const [file, a, b] = TK[k], from = a - tkPre(k), to = b + tkPost(k)
  // Part 2's lines (p2_*) are levelled: each brought to LEVEL LUFS (Part 1's lines sit there), a limiter on the peaks. The two
  // recordings, and the voice-overs against the on-camera takes, were up to 8 dB apart
  let af = []
  if (k.startsWith('p2_')) { const m = spawnSync('ffmpeg', ['-nostdin', '-ss', from.toFixed(3), '-i', ROOT + file, '-t', (to - from).toFixed(3), '-vn', '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr
    af = ['-af', `volume=${(LEVEL - +m.match(/I:\s+(-?[\d.]+) LUFS\s*\n\s*Threshold[\s\S]*$/)?.[1] || 0).toFixed(2)}dB,alimiter=limit=0.89:level=false`] }
  execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-ss', from.toFixed(3), '-i', ROOT + file, '-t', (to - from).toFixed(3), '-vn', ...af, '-ac', '1', '-ar', '48000', '-c:a', 'aac', '-b:a', '160k', OUT + k + '.m4a'])
  console.log(k, (to - from).toFixed(2) + 's', af[1] || '')
}
