/* The TV page saves every film whole before it plays it. Played straight from the web, a slow line cuts picture and sound to pieces.
   The programme itself stays private; this only changes the part of it that fetches and starts the films. Nothing about the show is in here.
   Each change: [line, how many lines go, how the first of them begins, the new lines]. If one does not fit, nothing is changed. */
window.FILM32 = (function () {
  'use strict';
  var CHANGES = [
    [33, 1, "function behind(name, box)", [
      "function behind(name, box) { const all = window.TV_FILMS; if (all && !all[name] || !box.isConnected) return; if (!saved(name)) return void setTimeout(behind, 1000, name, box); const v = document.createElement('video'); v.src = filmUrl(name); v.playsInline = true; v.loop = true; v.volume = .35; v.muted = speed > 2; v.onplaying = () => box.classList.add('has'); v.onerror = () => v.remove(); box.append(v); v.play().catch(() => { }) }"]],
    [55, 2, "let filmStep = '', filmT =", [
      "let filmStep = '', filmT = 0, filmMark = -1, filmWait = 0, filmBad = 0, filmSeek = 0, wasT = 0, hold = null, filmOn = false, filmTick = 0; const held = new Set()",
      "FV.addEventListener('error', () => { if (filmStep && filmOn) filmBad = 1 })"]],
    [59, 1, "function filmReady() { FV.", [
      "const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='",
      "function filmReady() { FV.src = saved('01') ? filmUrl('01') : SILENT; FV.muted = false; const p = FV.play(); if (p) p.then(() => { if (!filmStep && !cam) FV.pause() }, () => { }); stock() }"]],
    [63, 3, "function filmLoop() {", [
      "function filmLoop() { requestAnimationFrame(filmLoop); filmStepOn() }",
      "setInterval(() => { if (performance.now() - filmTick > 400) filmStepOn() }, 250) // another window lies over the TV: the browser stops drawing, but the next film must still begin",
      "function filmStepOn() {",
      "  filmTick = performance.now(); const st = started && !lost ? ST() : null",
      "  if (!st || !st.film) { if (filmStep) { filmStep = ''; STOCK.wait = ''; FV.pause(); CUT.clear && CUT.clear() } if (lost) pipPlay(scene, false); camLoop(); return }"]],
    [69, 2, "    filmStep = S.step; fil", [
      "    filmStep = S.step; filmSeek = gone(); filmT = wasT = filmSeek > 1.5 ? filmSeek : 0; filmMark = -1; filmWait = performance.now(); filmBad = 0; hold = null; held.clear(); for (const x of f.stop || []) if (x[0] < filmSeek) held.add(x[0]); filmOn = false; FV.pause(); CUT.clear && CUT.clear()",
      "  }",
      "  if (!filmOn) {",
      "    if (!saved(st.film) && !filmBad) { // still coming in: say so, and hold the programme here",
      "      const e = now() + Math.max(0, f.secs - filmT) * 1000 / speed; if (!S.paused && !S.soon && Math.abs(S.ends - e) > 300) S.ends = e; pipPlay(box, false); coming(box, st.film)",
      "      if (!S.paused && performance.now() - Math.max(filmWait, STOCK.at) > 15000) { filmBad = 1; FV.src = SILENT } else return // nothing arrives any more: go on without the picture",
      "    }",
      "    filmOn = true; coming(box, ''); filmWait = performance.now()",
      "    if (!filmBad) { FV.src = filmUrl(st.film); FV.muted = speed > 2; FV.playbackRate = FV.defaultPlaybackRate = Math.min(16, speed); if (!S.paused) FV.play().catch(e => { if (e.name === 'NotAllowedError') filmBad = 2 }) }"]],
    [73, 1, "  if (S.paused) { if (!FV.", [
      "  if (S.paused) { if (!FV.paused) FV.pause(); filmWait = performance.now(); pipPlay(box, false); return } pipPlay(box, true); if (FV.paused && !hold && !FV.ended && filmBad !== 2) FV.play().catch(() => { })"]],
    [102, 1, "  const c = SAYS[k]; if (!", [
      "  const c = SAYS[k]; if (!c || lost || S.paused || speed > 3 || (window.TV_FILMS && !window.TV_FILMS[c[0]]) || !saved(c[0])) return; camOff(true)"]],
    [115, 2, "/* ---------- the films ar", [
      "/* ---------- the films are saved on this computer before they are needed (only on the web page; in the spare plan they are on the disk) ---------- */",
      "/* One at a time, so the films never fight over the line: first the one on the screen, then the others of this programme, then the rest of the evening.",
      "   When a nearer one is needed, the one that was coming in stops and goes on later from the same place. Nothing is kept after the page is closed. */",
      "const STOCK = window.STOCK = { all: 0, got: 0, at: 0, wait: '', part: 0 }, pieces = {}, misses = {}, pauseFor = ms => new Promise(r => setTimeout(r, ms))",
      "function saved(n) { const f = window.TV_FILMS; return !f || !f[n] || speed > 1 || String(f[n]).startsWith('blob:') }",
      "function nearest() { if (!started || lost) return ''; const s = ST(); return s.film && !saved(s.film) && filmBad !== 1 ? s.film : Object.values(G().stages).map(x => x.film).find(n => n && !saved(n) && !(misses[n] > 3)) || '' }"]],
    [118, 5, "  const f = window.TV_FILM", [
      "  const f = window.TV_FILMS; if (!f || STOCK.all || speed > 1) return; const names = Object.keys(f).sort(); STOCK.all = names.length; countSaved()",
      "  for (let n; n = nearest() || names.filter(x => !saved(x)).sort((a, b) => (misses[a] || 0) - (misses[b] || 0))[0];) try { await fetchFilm(f, n); misses[n] = 0 } catch { misses[n] = (misses[n] || 0) + 1; await pauseFor(filming() ? 1500 : Math.min(30000, 3000 * misses[n])) } // one that cannot be had goes to the back"]],
    [124, 0, "", [
      "const filming = () => started && !lost && !!ST().film",
      "async function fetchFilm(f, n) {",
      "  const p = pieces[n] || (pieces[n] = { list: [], have: 0, size: 0, bad: 0 }), stop = new AbortController(); let quiet; const alive = () => { clearTimeout(quiet); quiet = setTimeout(() => stop.abort(), 12000) }; alive()",
      "  try {",
      "    const r = await fetch(f[n], { cache: 'no-store', signal: stop.signal, ...(p.have ? { headers: { Range: `bytes=${p.have}-` } } : {}) }); if (!r.ok) throw Error(r.status)",
      "    if (p.have && r.status !== 206) { p.list = []; p.have = 0 } if (!p.have) p.size = +r.headers.get('content-length') || 0",
      "    for (const body = r.body.getReader(); ;) {",
      "      const { done, value } = await body.read(); if (done) break; alive(); p.list.push(value); p.have += value.length; STOCK.at = performance.now(); STOCK.now = n; STOCK.part = p.size ? p.have / p.size : 0",
      "      const u = nearest(); if (u && u !== n && p.have < p.size) { stop.abort(); return }",
      "    }",
      "    if (p.have < p.size) throw Error('short'); f[n] = URL.createObjectURL(new Blob(p.list, { type: 'video/mp4' })); delete pieces[n]; countSaved()",
      "  } catch (e) { if (++p.bad > 3) delete pieces[n]; throw e } finally { clearTimeout(quiet) }",
      "}",
      "/* how far it is: on the START page, on the screen while a film is still coming in, and as a hint on the organiser's desk */",
      "function countSaved() { STOCK.got = Object.keys(window.TV_FILMS).filter(saved).length }",
      "const partOf = n => Math.floor(100 * (pieces[n] && pieces[n].size ? pieces[n].have / pieces[n].size : 0))",
      "function coming(box, n) {",
      "  let e = $('.coming', box); STOCK.wait = n; if (!n) { if (e) e.remove(); return } if (!e) { e = document.createElement('div'); e.className = 'coming'; e.innerHTML = '<b>信号接收中</b><i><s></s></i><span></span>'; box.append(e) }",
      "  const p = partOf(n), t = `${p}%　影片正在存进这台电脑，存好马上播`; if ($('span', e).textContent !== t) { $('span', e).textContent = t; $('s', e).style.width = p + '%' }",
      "}",
      "if (window.TV_FILMS) { const e = document.createElement('p'); e.id = 'gatef'; $('#gatep').after(e); const t = setInterval(() => { const all = STOCK.got >= STOCK.all; e.textContent = !STOCK.all ? '' : all ? `影片都存好了（${STOCK.got} / ${STOCK.all}）` : `正在把影片存进这台电脑：${STOCK.got} / ${STOCK.all}，全部存好再开始最顺`; if (all && STOCK.all) clearInterval(t) }, 500); addEventListener('load', stock) }"]]
  ];
  function film(text) {
    if (text.indexOf('function saved(n)') >= 0) return text; /* the private copy has it already */
    var l = text.replace(/\r/g, '').split('\n');
    if (!CHANGES.every(function (c) { return !c[1] || (l[c[0]] || '').indexOf(c[2]) === 0; })) { console.warn('film: other file, left as it is'); return text; }
    CHANGES.slice().reverse().forEach(function (c) { l.splice.apply(l, [c[0], c[1]].concat(c[3])); });
    return l.join('\n');
  }
  /* on the organiser's desk: say that a film is still coming in */
  function tv(text) { return text.replace("l.push(`影片存到这台电脑：${STOCK.got} / ${STOCK.all}。`)", "l.push(STOCK.wait ? '这段影片还在存进电脑，存好会自己播。不想等，按「跳过这段影片」。' : `影片存到这台电脑：${STOCK.got} / ${STOCK.all}。`)"); }
  var css = ".coming { position: absolute; left: 50%; top: 50%; z-index: 4; display: grid; justify-items: center; gap: 16px; padding: 30px 54px; border: 5px solid var(--ink); border-radius: 26px; background: var(--paper); box-shadow: 0 10px 0 var(--ink); color: var(--ink); translate: -50% -50%; } .film #scene > .coming { inset: auto; left: 50%; top: 50%; } .coming b { font-size: 46px; font-weight: 900; } .coming i { width: 520px; height: 26px; border: 4px solid var(--ink); border-radius: 99px; overflow: hidden; } .coming s { display: block; width: 0; height: 100%; background: var(--red); transition: width .3s; } .coming span { font-size: 24px; font-weight: 700; } #gatef { font-size: 22px; font-weight: 800; }";
  return { film: film, tv: tv, css: css };
})();
