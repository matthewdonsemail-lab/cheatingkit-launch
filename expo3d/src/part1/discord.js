// Discord, laid out on the pixels of reference/discord_SbiuXXktUko.mp4 (ported from scripts/discord.jsx), with Discord's own
// icons. Coordinates are the recording's; H = height of the app (911 in the recording). Set G.K, G.DX, G.DY first.
// Returns every layer, so the caller can time them.
import { G, WHITE, rect, dot, text, icon, masked, foot } from './api.js'
export const DC = { base: [0.071, 0.071, 0.078], chat: [0.102, 0.102, 0.118], line: [0.153, 0.153, 0.169], tile: [0.125, 0.125, 0.137], sel: [0.173, 0.173, 0.188], panel: [0.125, 0.125, 0.141], input: [0.133, 0.137, 0.153], white: [0.984, 0.984, 0.984], body: [0.937, 0.937, 0.945], grey: [0.58, 0.584, 0.612], dim: [0.42, 0.424, 0.463], blurple: [0.345, 0.396, 0.949], green: [0.263, 0.635, 0.353], red: [0.824, 0.176, 0.224] }
export const DF = 'NotoSans-Regular', DB = 'NotoSans-Bold'
// Noto Sans squeezed to the width of Discord's own font (measured on the recording)
export function narrow(L) { L.text.hscale = L.text.font === DB ? 0.885 : 0.94; return L }
export const SERVERS = ['1442518050527248436', '1053877538025386074', '1391832426048651334', '1359579021108842617', '1019350475847499849', '1456350064065904867', '1556595354999332884', '1290725749543927941']
export const PEOPLE = [['InferenceSaver Boys', 'InferenceSaverBoys'], ['kewlkid', 'kewlkid'], ['cow boy', 'cowboy'], ['beining', 'beining'], ['Luke', 'Luke'], ['sethtam', 'sethtam']]
const ICONS = ['Clyde_grey', 'Clyde_white', 'Inbox_grey', 'CircleQuestion_grey', 'User_white', 'CirclePlus_white', 'Compass_white', 'Download_white', 'Friends_grey', 'NitroWheel_grey', 'Shop_grey', 'Quests_grey', 'PlusSmall_grey',
  'Waveform_grey', 'HangUp_grey', 'Video_green', 'ScreenX_green', 'ScreenArrow_white', 'Apps_white', 'Soundboard_white', 'Microphone_grey', 'ChevronSmallDown_grey', 'Headphones_grey', 'Settings_grey', 'PhoneCall_grey', 'Video_grey',
  'Pin_grey', 'GroupPlus_grey', 'UserCircle_grey', 'UserCircle_white', 'MagnifyingGlass_grey', 'Microphone_white', 'ChevronSmallDown_white', 'MoreHorizontal_white', 'HangUp_white', 'ChevronLargeDown_grey', 'WindowLaunch_grey',
  'FullscreenEnter_grey', 'Handset_dgreen', 'PlusLarge_grey', 'Gift_grey', 'Gif_grey', 'Sticker_grey', 'EmojiSlightlySmilingFace_grey', 'Apps_grey']
export const DISCORD_ASSETS = [...ICONS.map((n) => `assets/discord/${n}.svg`), ...SERVERS.map((n) => `assets/servers/${n}.png`), ...PEOPLE.map((p) => `assets/people/${p[1]}.png`), 'assets/team/matthew_avatar.jpg', 'assets/team/mandeep_avatar.jpg']

export function discord(c, H, call, me, them, faces, share) {
  const n0 = c.layers.length, q = H - 911, b = (y) => y + q, ic = (f, x, y, s) => icon(c, 'discord/' + f + '.svg', 'dc ' + f, x, y, s)
  const tx = (s, x, y, z, col, f, j) => narrow(text(c, 'dc ' + s, s, x, y, z, col, f || DF, j))
  const mid = 109 + H / 2
  rect(c, 'dc base', 960, mid, 1920, H, DC.base, null, 14); rect(c, 'dc chat', 1195, 109 + 41 + (H - 41) / 2, 1450, H - 41, DC.chat, null, 10); rect(c, 'dc chat left', 480, 109 + 41 + (H - 41) / 2, 20, H - 41, DC.chat)
  rect(c, 'dc line top', 1005, 150, 1830, 1.5, DC.line); rect(c, 'dc line side', 90.5, 109 + 41 + (H - 41) / 2 - 40, 1.5, H - 121, DC.line); rect(c, 'dc line find', 280, 210.5, 378, 1.5, DC.line)
  ic('Clyde_grey', 893, 129, 24); tx('Direct Messages', 914, 136, 17, DC.white, DB); ic('Inbox_grey', 1845, 129, 24); ic('CircleQuestion_grey', 1890, 129, 24)
  // the server rail
  const y0 = call ? 60 : 0; rect(c, 'dc home pill', 1, 174, 8, 50, WHITE, null, 4); rect(c, 'dc home', 45, 174, 50, 50, DC.blurple, null, 15); ic('Clyde_white', 45, 174, 34)
  if (call) { masked(c, them, 'dc call rail', 45, 234, 50, 50, 25); dot(c, 'dc call badge', 60, 220, 21, DC.green, DC.base, 3); ic('User_white', 60, 220, 13) }
  rect(c, 'dc rail line', 45, 209.5 + y0, 40, 1.5, DC.line); const ns = SERVERS.length; for (let i = 0; i < ns; i++) masked(c, foot('assets/servers/' + SERVERS[i] + '.png'), 'dc server ' + i, 45, 245 + y0 + i * 60, 50, 50, 15)
  ;['CirclePlus_white', 'Compass_white', 'Download_white'].forEach((r, i) => { rect(c, 'dc rail ' + i, 45, 245 + y0 + (ns + i) * 60, 50, 50, DC.tile, null, 15); ic(r, 45, 245 + y0 + (ns + i) * 60, 26) })
  // the direct messages list
  rect(c, 'dc find', 280, 180, 358, 40, DC.tile, DC.line, 10, 1); tx('Find or start a conversation', 280, 186, 17, DC.white, DB, 'c')
  ;[['Friends_grey', 'Friends'], ['NitroWheel_grey', 'Nitro'], ['Shop_grey', 'Shop'], ['Quests_grey', 'Quests']].forEach((m, i) => { ic(m[0], 124, 246 + i * 50, 25); tx(m[1], 151, 253 + i * 50, 20, DC.grey) })
  rect(c, 'dc line dms', 280, 437, 358, 1.5, DC.line); tx('Direct Messages', 111, 471, 17, DC.grey); ic('PlusSmall_grey', 439, 465, 26)
  rect(c, 'dc selected', 280, 510, 358, 52, DC.sel, null, 10); masked(c, them, 'dc dm avatar', 131, 510, 40, 40, 20); dot(c, 'dc dm online', 145, 524, 17, DC.green, DC.sel, 4); tx('Mandeep', 166, 517, 20, DC.white, DB)
  PEOPLE.forEach((p, i) => { const py = 565 + i * 55; masked(c, foot('assets/people/' + p[1] + '.png'), 'dc person ' + i, 131, py, 40, 40, 20); if (i % 3 !== 1) dot(c, 'dc person on ' + i, 145, py + 14, 17, DC.green, DC.base, 4); tx(p[0], 166, py + 7, 20, DC.grey) })
  // you, bottom left
  if (call) { rect(c, 'dc you', 234.5, b(912), 449, 198, DC.panel, DC.line, 12, 1.5); tx('Voice Connected', 25, b(845), 19, DC.green, DB); tx('Mandeep', 25, b(865), 14, DC.grey); ic('Waveform_grey', 377, b(849), 25); ic('HangUp_grey', 422, b(849), 25)
    const vb = ['Video_green', share ? 'ScreenX_green' : 'ScreenArrow_white', 'Apps_white', 'Soundboard_white']; vb.forEach((v, i) => { rect(c, 'dc voice ' + i, 73.5 + i * 107, b(904), 97, 40, i > (share ? 1 : 0) ? [0.16, 0.16, 0.176] : [0.07, 0.18, 0.12], null, 10); ic(v, 73.5 + i * 107, b(904), 25) }) }
  else rect(c, 'dc you', 234.5, b(975), 449, 72, DC.panel, DC.line, 12, 1.5)
  masked(c, me, 'dc my avatar', 45, b(975), 40, 40, 20); dot(c, 'dc my online', 59, b(989), 17, DC.green, DC.panel, 4); tx('Matt', 75, b(972), 19, DC.white, DB); tx(call ? 'In a call' : 'Online', 75, b(992), 14, DC.grey)
  ic('Microphone_grey', 281, b(975), 25); ic('ChevronSmallDown_grey', 311, b(975), 22); ic('Headphones_grey', 351, b(975), 25); ic('ChevronSmallDown_grey', 383, b(975), 22); ic('Settings_grey', 422, b(975), 26)
  // the header
  const right = call ? 1910 : 1510; let cy = share ? b(1021) - 82 : 535
  if (share) { rect(c, 'dc call', 1195, 109 + 41 + (H - 41) / 2, 1450, H - 41, [0, 0, 0]); cy = b(1020) - 26; masked(c, share, 'dc shared screen', 1195, cy - 538, 1190, 669, 10)
    for (let i = 0; i < 2; i++) { const sx = 1088 + i * 214, sy = cy - 134; masked(c, faces[i], i ? 'dc cam mandeep' : 'dc cam matt', sx, sy, 208, 117, 8); if (!i) rect(c, 'dc speaking', sx, sy, 207, 116, null, DC.green, 8, 2.5) }
    rect(c, 'dc quality', 1335, 180, 108, 21, [0.3, 0.3, 0.32], null, 10); tx('720p 30FPS', 1332, 185.5, 14.5, DC.white, DB, 'c'); rect(c, 'dc live', 1415, 180, 48, 21, DC.red, null, 10); tx('LIVE', 1415, 185.5, 14.5, DC.white, DB, 'c') }
  else if (call) { rect(c, 'dc call', 1195, 368, 1450, 436, [0, 0, 0]); for (let i = 0; i < 2; i++) { let cx = 841 + i * 708; masked(c, faces[i], i ? 'dc cam mandeep' : 'dc cam matt', cx, 368, 700, 394, 10); if (!i) rect(c, 'dc speaking', cx, 368, 698, 392, null, DC.green, 10, 3)
      const nm = i ? 'Mandeep' : 'Matt', nw = i ? 104 : 66; cx += i ? 0 : 42; const nb = rect(c, 'dc cam name ' + i, cx - 336 + nw / 2, 540, nw, 36, [0.03, 0.03, 0.04], null, 8); nb.opacity.setValue(72); tx(nm, cx - 336 + nw / 2, 547, 19, DC.white, DF, 'c') } }
  if (call && !share) { const fd = [rect(c, 'dc fade top', 1195, 168, 1440, 70, [0, 0, 0]), rect(c, 'dc fade bottom', 1195, 556, 1440, 60, [0, 0, 0])]; fd.forEach((f, i) => { f.blur = 26 * G.K; f.opacity.setValue(i ? 60 : 85) })
    rect(c, 'dc call edge', 1195, 590, 1450, 8, DC.chat); rect(c, 'dc title back', 960, 129, 1920, 41, DC.base); ic('Clyde_grey', 893, 129, 24); tx('Direct Messages', 914, 136, 17, DC.white, DB); ic('Inbox_grey', 1845, 129, 24); ic('CircleQuestion_grey', 1890, 129, 24) }
  masked(c, them, 'dc head avatar', 502, 180, 25, 25, 12.5); tx('Mandeep', 524, 187, 19, DC.white, DB)
  if (!call) { rect(c, 'dc line head', 1195, 210.5, 1450, 1.5, DC.line); ic('PhoneCall_grey', 1371, 180, 25); ic('Video_grey', 1421, 180, 25) } ic('Pin_grey', 1471, 180, 25); ic('GroupPlus_grey', 1521, 180, 25); ic(call ? 'UserCircle_grey' : 'UserCircle_white', 1571, 180, 25)
  rect(c, 'dc search', 1757.5, 180, 305, 39, call ? [0.02, 0.02, 0.02] : DC.chat, DC.line, 10, 1.5); tx('Search Mandeep', 1616, 186, 17, DC.grey); ic('MagnifyingGlass_grey', 1893, 180, 22)
  // the call controls
  if (call) { rect(c, 'dc ctl 1', 1017.5, cy, 174, 61, [0.045, 0.045, 0.05], DC.line, 15, 1.5); ic('Microphone_white', 961, cy, 25); ic('ChevronSmallDown_white', 1000, cy, 22); rect(c, 'dc cam on', 1061, cy, 78, 50, [0.035, 0.14, 0.085], null, 10); ic('Video_green', 1047, cy, 26); ic('ChevronSmallDown_white', 1086, cy, 22)
    rect(c, 'dc ctl 2', 1240.5, cy, 241, 61, [0.045, 0.045, 0.05], DC.line, 15, 1.5); if (share) rect(c, 'dc share on', 1152, cy, 60, 50, [0.035, 0.14, 0.085], null, 10)
    ;[share ? 'ScreenX_green' : 'ScreenArrow_white', 'Apps_white', 'Soundboard_white', 'MoreHorizontal_white'].forEach((n, i) => ic(n, 1151 + i * 60, cy, 26)); rect(c, 'dc leave', 1418, cy, 82, 62, DC.red, null, 15); ic('HangUp_white', 1418, cy, 27); ic('ChevronLargeDown_grey', 504, cy, 24); ic('WindowLaunch_grey', 1830, cy, 28); ic('FullscreenEnter_grey', 1885, cy, 28) }
  const mine = () => c.layers.slice(0, c.layers.length - n0).filter((l) => l.enabled)
  if (share) return mine()
  // the chat
  const d = call ? 59 : 0
  if (!call) { masked(c, them, 'dc big avatar', 539, 456, 100, 100, 50); tx('Mandeep', 489, 555, 36, DC.white, DB); tx('deepman', 489, 607, 26, DC.white)
    tx('This is the beginning of your direct message history with Mandeep.', 489, 660, 19.5, DC.body); rect(c, 'dc remove', 561, 696, 141, 40, DC.tile, null, 10); tx('Remove Friend', 561, 702, 17, DC.white, DB, 'c'); rect(c, 'dc block', 680, 696, 76, 40, DC.tile, null, 10); tx('Block', 680, 702, 17, DC.white, DB, 'c') }
  const dw = right - 500; rect(c, 'dc date line', 490 + dw / 2, 746 - d, dw, 1.5, DC.line); rect(c, 'dc date gap', 490 + dw / 2, 746 - d, 170, 20, DC.chat); tx('December 17, 2026', 490 + dw / 2, 751 - d, 13.5, DC.grey, DB, 'c')
  if (call) { masked(c, me, 'dc said avatar', 514, 739, 50, 50, 25); tx('Matt', 559, 732, 19.5, DC.white, DB); tx('2:19 PM', 609, 732, 14, DC.dim); tx('yo join this', 559, 759, 19.5, DC.body); ic('Handset_dgreen', 514, 890, 24); tx('Matt', 559, 897, 19.5, DC.white, DB); tx('started a call.', 609, 897, 19.5, DC.grey); tx('2:22 PM', 738, 897, 14, DC.dim) }
  // the message box
  const iw = right - 480; rect(c, 'dc input', 480 + iw / 2, b(975), iw, 71, DC.input, DC.line, 12, 1.5); ic('PlusLarge_grey', 513, b(975), 25); ['Gift_grey', 'Gif_grey', 'Sticker_grey', 'EmojiSlightlySmilingFace_grey', 'Apps_grey'].forEach((n, i) => ic(n, right - 236 + i * 50, b(975), 26))
  if (call) tx('Message @Mandeep', 559, b(981), 20, DC.dim)
  // their profile, on the right
  if (!call) { rect(c, 'dc profile', 1720, 109 + 111 + (H - 120) / 2, 382, H - 120, DC.panel, DC.line, 12, 1.5); rect(c, 'dc banner', 1720.5, 290, 375, 131, [0.35, 0.3, 0.25], null, 8); dot(c, 'dc profile ring', 1603, 345, 114, DC.panel); masked(c, them, 'dc profile avatar', 1603, 345, 100, 100, 50)
    dot(c, 'dc profile online', 1638, 380, 27, DC.green, DC.panel, 6); dot(c, 'dc more', 1878, 254, 40, [0.13, 0.12, 0.11]); ic('MoreHorizontal_white', 1878, 254, 22); tx('Mandeep', 1553, 437, 23, DC.white, DB); tx('deepman', 1553, 465, 16, DC.body); rect(c, 'dc view', 1720.5, b(963), 335, 49, [0.165, 0.165, 0.18], null, 10); tx('View Full Profile', 1720.5, b(970), 18.5, DC.white, DB, 'c') }
  return mine()
}
