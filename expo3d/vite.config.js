// The Part 1 editor (part1.html) reads footage and assets from the project folder above (/@fs/...).
// @liquid-dom/*: Log's liquid-glass library, copied in with Log's card code (src/logkit, from logClean) for the Log cutaway.
// /logmap/ and the app's /api/cards, /api/x calls go to Log's own map app (tools/logmap.vite.config.ts, port 5191), kept for
// reference; the cutaway no longer needs it.
import { fileURLToPath } from 'node:url'
const kit = (p) => fileURLToPath(new URL('./src/logkit/vendor/liquidDom/packages/' + p, import.meta.url))
const toMap = { target: 'http://localhost:5191', changeOrigin: true, ws: true }
export default {
  resolve: { dedupe: ['three'], alias: [
    { find: /^@liquid-dom\/layout\/(.+)$/, replacement: kit('layout/src/$1.ts') },
    { find: /^@liquid-dom\/layout$/, replacement: kit('layout/src/index.ts') },
    { find: /^@liquid-dom\/core\/layout$/, replacement: kit('core/src/layout.ts') },
    { find: /^@liquid-dom\/core$/, replacement: kit('core/src/index.ts') },
    { find: /^@liquid-dom\/three$/, replacement: kit('three/src/index.ts') } ] },
  server: { fs: { allow: ['..'] }, proxy: { '/logmap': toMap, '/api/cards': { ...toMap, rewrite: (p) => '/logmap' + p }, '/api/x': { ...toMap, rewrite: (p) => '/logmap' + p } } } }
