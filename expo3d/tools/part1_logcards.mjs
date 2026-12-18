// Real Log Map cards (logMapProfile/cards/conversation.html, the log Map card kit) with our own DMs as their data, dark theme.
// Writes public/part1/logmap/ours/<name>.html; tools/part1_logcards_png.mjs renders them to PNGs for shot 12.
import { readFileSync, writeFileSync } from 'node:fs'
const DIR = new URL('../public/part1/logmap/', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')
const base = readFileSync(DIR + 'cards/conversation.html', 'utf8')
const conv = (id, name, turns) => ({ id, family: 'note', head: { title: name, subtitle: [] }, parts: [], buttons: [], item: { face: 'conversation', platform: 'discord', person: { name }, turns: turns.map(([mine, text]) => ({ mine, text })) } })
const CARDS = {   // the kit shows the last two turns of a conversation card
  usage: conv('c1', 'deepman', [[false, 'why is my claude usage at 100%'], [true, 'i used it like twice']]),
  msgs: conv('c2', 'deepman', [[false, 'it says 847 messages'], [true, 'some of them were short']]),
  diss: conv('c3', 'deepman', [[false, 'you asked it to write a diss track about me'], [true, 'and it refused so that one doesnt count']]),
  buzz: conv('c4', 'deepman', [[false, 'have u been using a lot of it inside buzz'], [true, 'no one is using ur buzz']]),
  ran: conv('c5', 'deepman', [[false, 'i gave u ai AND U ran out of it'], [true, 'dunno']]),
  db: conv('c6', 'deepman', [[false, 'who broke the database'], [true, 'claude did it']]),
}
for (const [name, card] of Object.entries(CARDS)) {
  const data = { url: 'http://127.0.0.1/?log=cards&rev=ours-' + name, rev: 'cards:ours-' + name, ask: {}, still: true, search: '?log=cards&rev=ours-' + name, data: { cards: { rev: 'ours-' + name, cards: [card] } } }
  let html = base.replace(/(<script type="application\/json" id="log:logMapData">)[\s\S]*?(<\/script>)/, (_, a, b) => a + JSON.stringify(data) + b)
  writeFileSync(DIR + 'ours/' + name + '.html', html); console.log(name)
}
