// The Part 1 editor (part1.html) reads footage and assets from the project folder above (/@fs/...).
// /logmap/ and the app's /api/cards, /api/x calls go to Log's map app (tools/logmap.vite.config.ts, port 5191), so the player
// and the app share an origin and the timeline can drive it.
const toMap = { target: 'http://localhost:5191', changeOrigin: true, ws: true }
export default { server: { fs: { allow: ['..'] }, proxy: {
  '/logmap': toMap,
  '/api/cards': { ...toMap, rewrite: (p) => '/logmap' + p },
  '/api/x': { ...toMap, rewrite: (p) => '/logmap' + p } } } }
