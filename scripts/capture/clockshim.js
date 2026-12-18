(function clockShim() {
  let now = 0, id = 1
  const timers = new Map(), rafs = new Map()
  const base = 1.75e12
  performance.now = () => now
  Date.now = () => base + now
  window.setTimeout = (fn, ms = 0, ...a) => { const i = id++; timers.set(i, { fn, at: now + Math.max(0, +ms || 0), a }); return i }
  window.setInterval = (fn, ms = 0, ...a) => { const e = Math.max(1, +ms || 0), i = id++; timers.set(i, { fn, at: now + e, every: e, a }); return i }
  window.clearTimeout = window.clearInterval = (i) => { timers.delete(i) }
  window.requestAnimationFrame = (fn) => { const i = id++; rafs.set(i, fn); return i }
  window.cancelAnimationFrame = (i) => { rafs.delete(i) }
  const run = (fn, a) => { try { typeof fn === 'function' ? fn(...a) : 0 } catch (e) { console.error(e) } }
  window.__sync = () => {
    for (const an of document.getAnimations()) {
      if (an.__v0 === undefined) { an.__v0 = now; an.pause() }
      an.currentTime = Math.max(0, now - an.__v0)
    }
  }
  window.__advance = (ms) => {
    const end = now + ms
    for (;;) {
      let best = null
      for (const [i, t] of timers) if (t.at <= end && (!best || t.at < best[1].at)) best = [i, t]
      if (!best) break
      const [i, t] = best
      now = t.at
      if (t.every) t.at += t.every; else timers.delete(i)
      run(t.fn, t.a)
    }
    now = end
    const due = [...rafs.values()]; rafs.clear()
    for (const f of due) run(f, [now])
  }
  window.__now = () => now
})()
