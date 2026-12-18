// Cuts every recorded line (src/part1/takes.js) out of the original takes into public/part1/lines/<key>.m4a, with its room
// before and after. Rerun after changing a line's times or room: node tools/part1_audio.mjs [key ...]
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { TK, tkPre, tkPost } from '../src/part1/takes.js'
const ROOT = new URL('../../', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'), OUT = new URL('../public/part1/lines/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')
mkdirSync(OUT, { recursive: true })
const keys = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(TK)
for (const k of keys) {
  const [file, a, b] = TK[k], from = a - tkPre(k), to = b + tkPost(k)
  execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', '-ss', from.toFixed(3), '-i', ROOT + file, '-t', (to - from).toFixed(3), '-vn', '-ac', '1', '-ar', '48000', '-c:a', 'aac', '-b:a', '160k', OUT + k + '.m4a'])
  console.log(k, (to - from).toFixed(2) + 's')
}
