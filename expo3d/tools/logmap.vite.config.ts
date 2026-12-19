// Log's map app (~/.buzz/REPOS/logClean/src/memory/map/app), served for the launch video: the same app, mounted under /logmap/
// (expo3d's server proxies it, so the player and the app share an origin and the timeline can drive it), with its card API
// answered from our own DMs (public/part1/logmap/film/cards.json) instead of log.db. Nothing in logClean is changed.
//   cd ~/.buzz/REPOS/logClean/src/memory/map/app && node node_modules/vite/bin/vite.js --config <this file>
import { defineConfig, type Plugin } from "vite";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const APP = "C:/Users/0/.buzz/REPOS/logClean/src/memory/map/app/";
const repoRoot = "C:/Users/0/.buzz/REPOS/logClean/";
const liquidDom = (path: string) => repoRoot + "vendor/liquidDom/packages/" + path;
const CARDS = fileURLToPath(new URL("../public/part1/logmap/film/cards.json", import.meta.url));

function filmCards(): Plugin {
  return { name: "filmCards", configureServer(server) {
    const json = (res: any, body: unknown) => { res.setHeader("content-type", "application/json"); res.end(JSON.stringify(body)) };
    // the cards each platform opens to, as the app asks for them: chats and people per platform, and X's own list
    const all = () => JSON.parse(readFileSync(CARDS, "utf8")) as { cards: any[]; source: string };
    const of = (req: any, type: (c: any) => boolean) => { const q = new URL(req.url ?? "", "http://map").searchParams, a = all(); return { cards: a.cards.filter((c) => type(c) && (!q.get("platform") || c.platform === q.get("platform"))), source: a.source } };
    server.middlewares.use("/logmap/api/cards/chats", (req, res) => json(res, of(req, (c) => c.type === "chatMessage")));
    server.middlewares.use("/logmap/api/cards/people", (req, res) => json(res, of(req, (c) => c.type === "personContext")));
    server.middlewares.use("/logmap/api/cards/twitter", (_q, res) => { const a = all(); json(res, { cards: a.cards.filter((c) => String(c.type).startsWith("twitterLike")), source: a.source }) });
    server.middlewares.use("/logmap/api/cards/person", (_q, res) => json(res, { card: null }));
    server.middlewares.use("/logmap/api/x/link", (_q, res) => json(res, { preview: null }));
  } };
}

export default defineConfig({
  root: APP, base: "/logmap/", plugins: [filmCards()],
  resolve: { dedupe: ["three"], alias: [
    { find: /^@liquid-dom\/layout\/(.+)$/, replacement: liquidDom("layout/src/$1.ts") },
    { find: /^@liquid-dom\/layout$/, replacement: liquidDom("layout/src/index.ts") },
    { find: /^@liquid-dom\/core\/layout$/, replacement: liquidDom("core/src/layout.ts") },
    { find: /^@liquid-dom\/core$/, replacement: liquidDom("core/src/index.ts") },
    { find: /^@liquid-dom\/three$/, replacement: liquidDom("three/src/index.ts") } ] },
  optimizeDeps: { entries: ["index.html"], esbuildOptions: { target: "es2022" } },
  server: { port: 5191, strictPort: true, hmr: false, fs: { allow: [repoRoot, "C:/Users/0/Videos/launch/relate/claudeCode/"] },  },
});
