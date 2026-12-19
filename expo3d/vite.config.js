// The Part 1 editor (part1.html) reads footage and assets from the project folder above (/@fs/...).
// @liquid-dom/*: Log's liquid-glass library, copied in with Log's card code (src/logkit, from logClean) for the Log cutaway.
// /logmap/ and the app's /api/cards, /api/x calls go to Log's own map app (tools/logmap.vite.config.ts, port 5191), kept for
// reference; the cutaway no longer needs it.
import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'
const kit = (p) => fileURLToPath(new URL('./src/logkit/vendor/liquidDom/packages/' + p, import.meta.url))
const toMap = { target: 'http://localhost:5191', changeOrigin: true, ws: true }
// Media URLs in the code and data were written on the original Windows machine as /@fs/C:/Users/0/Videos/launch/relate/
// claudeCode/<path>. On any machine, that prefix is served from this checkout's root (the folder above expo3d), so the
// project renders wherever it is cloned.
const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/\\/g, '/').replace(/\/$/, '')
const OLD = '/@fs/C:/Users/0/Videos/launch/relate/claudeCode/'
const portable = { name: 'portable-project-root', configureServer(server) { server.middlewares.use((req, _res, next) => {
  const u = decodeURIComponent(req.url || '')
  if (u.startsWith(OLD)) req.url = '/@fs' + (ROOT.startsWith('/') ? '' : '/') + ROOT + '/' + encodeURI(u.slice(OLD.length))
  next() }) } }
// --mode strobe or STROBE_VP9=1 (the server Strobe renders from, port 5193, tools/strobe/serve.sh): Strobe's Chromium cannot decode H.264, so a video
// with a VP9 copy beside it (<name>.vp9.webm, made by tools/strobe/transcode.sh) is served from that copy instead
const PUBLIC = fileURLToPath(new URL('./public', import.meta.url)).replace(/\\/g, '/')
const vp9 = { name: 'strobe-vp9', configureServer(server) { if (!process.env.STROBE_VP9 && server.config.mode !== 'strobe') return; server.middlewares.use((req, _res, next) => {
  const [path, query] = (req.url || '').split('?'), file = decodeURIComponent(path)
  if (/\.(mp4|mov|m4v)$/i.test(file)) {
    const disk = file.startsWith('/@fs/') ? file.slice(5).replace(/^\/(?=[A-Za-z]:)/, '') : PUBLIC + file
    const alt = disk.replace(/\.[^.]+$/, '.vp9.webm')
    if (existsSync(alt)) req.url = path.replace(/\.[^./]+$/, '.vp9.webm') + (query ? '?' + query : '')
  }
  next() }) } }
export default {
  plugins: [portable, vp9],
  resolve: { dedupe: ['three'], alias: [
    { find: /^@liquid-dom\/layout\/(.+)$/, replacement: kit('layout/src/$1.ts') },
    { find: /^@liquid-dom\/layout$/, replacement: kit('layout/src/index.ts') },
    { find: /^@liquid-dom\/core\/layout$/, replacement: kit('core/src/layout.ts') },
    { find: /^@liquid-dom\/core$/, replacement: kit('core/src/index.ts') },
    { find: /^@liquid-dom\/three$/, replacement: kit('three/src/index.ts') } ] },
  server: { fs: { allow: ['..'] }, proxy: { '/logmap': toMap, '/api/cards': { ...toMap, rewrite: (p) => '/logmap' + p }, '/api/x': { ...toMap, rewrite: (p) => '/logmap' + p } } } }
