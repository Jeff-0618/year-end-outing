// The controls on a phone: left thumb walks, right thumb jumps, both at the same time; tilting instead of the stick if the phone can.
// In the games there is a big button for the right thumb as well; the big screen says what it does at this moment (push, take, chop...).
// Used by the test page (/3d) and by the Game tab during the show (play.js puts it there as YEC.hall3).
import { enter } from '/3d/net.js?v=5';
const WORDS = {
  zh: { jump: '跳', tilt: '倾斜手机来走', tilting: '倾斜中，按这里关', wide: '⤢ 打横全屏', narrow: '✕ 退出全屏', noTilt: '这支手机不能用倾斜', asked: '没有允许，请用摇杆', wait: '连线中…', gone: '大荧幕还没打开，或代码不对', slow: '直连不到，先绕网上，会慢一点', direct: '直连 {n} 毫秒', web: '绕网上 {n} 毫秒', web0: '绕网上，会慢一点', act: { do: '动作', hit: ['打', '按住＝抓人'], toss: ['丢！', '放手＝丢 · 跳＝举高'], fling: ['丢！', '放手＝丢'], free: ['挣脱！', '快快按'], swing: ['敲！', '大锤子'], push: '推', rest: '…', out: '出局', take: '拿', put: '放', chop: '切', pot: '下锅', bowl: '捞', serve: '上菜', dump: '倒掉', none: '·' } },
  en: { jump: 'JUMP', tilt: 'Tilt to walk', tilting: 'Tilting. Tap to stop', wide: '⤢ Full screen', narrow: '✕ Exit', noTilt: 'This phone cannot tilt', asked: 'Not allowed. Use the stick', wait: 'Connecting…', gone: 'The screen is not open, or the code is wrong', slow: 'No direct line, a bit slower now', direct: 'Direct, {n} ms', web: 'Online, {n} ms', web0: 'Online, a bit slower', act: { do: 'ACT', hit: ['HIT', 'hold = grab'], toss: ['THROW', 'let go · jump = lift'], fling: ['THROW', 'let go'], free: ['BREAK FREE', 'tap fast'], swing: ['SMASH', 'hammer'], push: 'PUSH', rest: '…', out: 'OUT', take: 'TAKE', put: 'PUT', chop: 'CHOP', pot: 'COOK', bowl: 'SCOOP', serve: 'SERVE', dump: 'CLEAN', none: '·' } }
};
const CSS = `.p3{position:fixed;inset:0;z-index:65;overflow:hidden;touch-action:none;background:var(--me,#ff644d);color:#1b1922;font-family:"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;--low:0px;--w:100vw;--h:100vh;--st:env(safe-area-inset-top);--sr:env(safe-area-inset-right);--sb:env(safe-area-inset-bottom);--sl:env(safe-area-inset-left)}
/* the whole phone, held sideways: over the tab bar; turn = the phone does not turn the page by itself, so the page is drawn turned */
.p3.wide{z-index:75;--low:0px!important}.p3.turn{inset:0 auto auto 0;width:var(--w);height:var(--h);transform-origin:0 0;transform:translateX(var(--h)) rotate(90deg);--st:env(safe-area-inset-right);--sr:env(safe-area-inset-bottom);--sb:env(safe-area-inset-left);--sl:env(safe-area-inset-top)}
.p3 *{box-sizing:border-box}.p3 button{font:inherit;color:inherit;margin:0;cursor:pointer}.p3 p{margin:0}.p3 [hidden]{display:none!important}
.p3-left{position:absolute;inset:64px 42% 0 0;touch-action:none}
.p3 .p3-jump{position:absolute;right:max(18px,var(--sr));bottom:calc(var(--low) + max(26px,var(--sb)));width:min(var(--w)*.37,var(--h)*.40,190px);aspect-ratio:1;border-radius:50%;border:4px solid #1b1922;background:#ffda40;box-shadow:0 9px 0 #1b1922;font-size:32px;font-weight:900;touch-action:none;padding:0}.p3 .p3-jump.on{transform:translateY(9px);box-shadow:none}
.p3 .p3-act{display:none}.p3.act .p3-act{display:block;position:absolute;right:max(18px,var(--sr));bottom:calc(var(--low) + max(26px,var(--sb)));width:min(var(--w)*.40,var(--h)*.42,200px);aspect-ratio:1;border-radius:50%;border:4px solid #1b1922;background:#ffda40;box-shadow:0 9px 0 #1b1922;font-size:36px;font-weight:900;touch-action:none;padding:0}.p3.act .p3-act.on{transform:translateY(9px);box-shadow:none}.p3-act small{display:block;font-size:14px;line-height:1.2;font-weight:800;pointer-events:none}.p3.act .p3-act.long{font-size:24px;line-height:1.05}.p3.act .p3-act.no{background:#fffaf099;color:#1b192288}
.p3.act .p3-jump{width:min(var(--w)*.23,var(--h)*.24,104px);font-size:22px;background:#fffaf0;box-shadow:0 6px 0 #1b1922;bottom:calc(var(--low) + max(26px,var(--sb)) + min(var(--w)*.40,var(--h)*.42,200px) + 26px)}.p3.act .p3-jump.on{transform:translateY(6px);box-shadow:none}
.p3-ring,.p3-knob{position:absolute;border-radius:50%;border:4px solid #1b1922;pointer-events:none;transform:translate(-50%,-50%)}.p3-ring{width:150px;height:150px;background:#fffaf055;border-style:dashed}.p3-knob{width:78px;height:78px;background:#fffaf0;box-shadow:0 5px 0 #1b1922}
.p3-top{position:absolute;left:0;right:0;top:0;height:calc(60px + var(--st));padding:var(--st) max(12px,var(--sr)) 0 max(12px,var(--sl));display:flex;align-items:center;gap:8px;background:#fffaf0;border-bottom:3px solid #1b1922}.p3-top div{flex:1;min-width:0}
.p3-who{font-weight:900;font-size:17px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.p3-net{font-size:12px;line-height:1.3;color:#69625e;font-weight:700;font-variant-numeric:tabular-nums}
.p3-top button{width:44px;height:44px;font-size:23px;line-height:1;border:2px solid #1b1922;border-radius:13px;background:#fff;padding:0;flex:none;touch-action:none}.p3-top button:active{background:#ffda40}
.p3 .p3-tilt{position:absolute;right:max(18px,var(--sr));top:calc(76px + var(--st));padding:12px 16px;font-size:15px;font-weight:800;border:2px solid #1b1922;border-radius:13px;background:#fffaf0;box-shadow:0 3px 0 #1b1922}.p3 .p3-tilt.on{background:#ffda40}
.p3-off{position:absolute;left:50%;top:calc(136px + var(--st));transform:translateX(-50%);background:#1b1922;color:#fff;font-weight:800;padding:10px 18px;border-radius:14px;white-space:nowrap}
.p3.flat.act .p3-jump{right:calc(max(18px,var(--sr)) + min(var(--w)*.40,var(--h)*.42,200px) + 20px);bottom:calc(var(--low) + max(26px,var(--sb)))}.p3.flat.act .p3-left{right:52%}.p3.flat .p3-tilt{right:calc(max(18px,var(--sr)) + min(var(--w)*.37,var(--h)*.40,190px) + 22px)}
.p3 .p3-wide{position:absolute;left:max(18px,var(--sl));top:calc(76px + var(--st));padding:12px 16px;font-size:15px;font-weight:800;border:2px solid #1b1922;border-radius:13px;background:#ffda40;box-shadow:0 3px 0 #1b1922;white-space:nowrap}.p3-top .p3-wide{position:static;width:auto;height:44px;padding:0 14px;font-size:15px;box-shadow:none;touch-action:manipulation}`;

/* The whole phone, held sideways. A phone that can do it (Android) goes to full screen and turns the page; an iPhone lets no page do that, so there the controls are drawn turned.
   The choice holds for the next controls as well (hall, then a game) and is kept on the phone. Only a finger may ask for full screen: after a pause the first one lifted does it. */
const WIDE = { want: false, mine: false, pads: 0, late: 0 }, page = document.documentElement, isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
try { WIDE.want = localStorage['yec26-wide'] === '1'; } catch { /* private window */ }
const keepWide = v => { WIDE.want = v; try { if (v) localStorage['yec26-wide'] = '1'; else delete localStorage['yec26-wide']; } catch { /* private window */ } };
async function goWide() { try { if (!isFull()) { WIDE.mine = true; await (page.requestFullscreen ? page.requestFullscreen({ navigationUI: 'hide' }) : page.webkitRequestFullscreen()); } await screen.orientation.lock('landscape'); } catch { /* this phone cannot: the page is drawn turned */ } if (!isFull()) WIDE.mine = false; }
function goBack() { try { screen.orientation.unlock(); } catch { /* was not locked */ } if (WIDE.mine && isFull()) (document.exitFullscreen || document.webkitExitFullscreen).call(document)?.catch?.(() => { }); WIDE.mine = false; }

/* o: { name, color, lang, low (space for the tab bar), hello: { w, c } sent now and then, act = what the big button does at the start (games only), slow(m) = the way round when there is no direct line } */
export function pad(parent, o) {
  if (!document.getElementById('p3css')) { const s = document.createElement('style'); s.id = 'p3css'; s.textContent = CSS; document.head.append(s); }
  const W = WORDS[o.lang] || WORDS.zh, root = document.createElement('div'), $ = s => root.querySelector(s), end = new AbortController(), on = (el, n, f, opt) => el.addEventListener(n, f, { ...opt, signal: end.signal });
  root.className = 'p3'; root.style.setProperty('--me', o.color); if (o.low) root.style.setProperty('--low', o.low);
  root.innerHTML = '<div class="p3-left"></div><div class="p3-ring"></div><div class="p3-knob"></div><button type="button" class="p3-jump"></button><button type="button" class="p3-act"></button><div class="p3-top"><div><p class="p3-who"></p><p class="p3-net"></p></div>' + ['😂', '❤️', '👋', '😮'].map((e, i) => `<button type="button" data-e="${i}">${e}</button>`).join('') + '</div><button type="button" class="p3-wide"></button><button type="button" class="p3-tilt"></button><div class="p3-off" hidden></div>';
  $('.p3-jump').textContent = W.jump; $('.p3-tilt').textContent = W.tilt; $('.p3-who').textContent = o.name; parent.append(root);
  let line = null, x = 0, y = 0, held = 0, grip = 0, jumps = 0, acts = 0, does = '', num = 0, sent = 0, dirty = false, delay = [], ask = -1e9, face = 0, how = '', there = null, hide;
  const mid = () => Math.round([...delay].sort((a, b) => a - b)[delay.length >> 1] || 0), net = $('.p3-net'), off = $('.p3-off');
  function tellHow() { const t = there === false ? W.gone : how === '' ? W.wait : how === 'web' ? W.slow : ''; off.textContent = t; off.hidden = !t; clearTimeout(hide); if (how === 'web') hide = setTimeout(() => { off.hidden = true; }, 5000); if (how !== 'direct') net.textContent = how ? W.web0 : W.wait; }
  function doing(b) { if (!b || b === does) return; does = b; root.classList.add('act'); const e = $('.p3-act'); const w = W.act[b] || W.act.do, [big, sub] = Array.isArray(w) ? w : [w]; e.textContent = big; e.classList.toggle('long', big.length > 5); if (sub) { const s = document.createElement('small'); s.textContent = sub; e.append(s); } e.classList.toggle('no', /^(rest|out|none)$/.test(b)); }
  function tell() { // at once when something changed (at most 40 a second), otherwise a sign of life
    if (!line || !how && !o.slow) return; if ((x || y || held || grip) && !root.getClientRects().length) return stop(); // another tab of the page is open
    const t = performance.now(), [change, hold, idle, every] = line.pace(); if (t - sent < (dirty ? change : x || y || held || grip ? hold : idle)) return;
    const m = { t: 's', n: num = Math.max(num + 1, Math.round(performance.timeOrigin + t)), x: +x.toFixed(2), y: +y.toFixed(2), h: held | grip, j: jumps, e: face }; if (does) m.a = acts; if (t - ask > every) { ask = t; m.q = +t.toFixed(1); m.d = mid(); Object.assign(m, o.hello); } line.send(m); sent = t; dirty = false;
  }
  const now = () => { dirty = true; tell(); }, at = () => { sent = -1e9; now(); };
  // left: a stick that appears where the thumb lands. right: jump. Two thumbs at the same time.
  const ring = $('.p3-ring'), knob = $('.p3-knob'), L = $('.p3-left'); let stick = null, ox = 0, oy = 0; const put = (e, a, b) => { e.style.left = a + 'px'; e.style.top = b + 'px'; };
  let vw = 0, vh = 0, turned = false, trying = false; const loc = e => turned ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY], Z = $('.p3-wide');
  function lay() { // how the controls lie on the phone
    const w = innerWidth, h = innerHeight, c = root.classList; turned = WIDE.want && !trying && h > w; vw = turned ? h : w; vh = turned ? w : h; root.style.setProperty('--w', vw + 'px'); root.style.setProperty('--h', vh + 'px');
    c.toggle('wide', WIDE.want); c.toggle('turn', turned); c.toggle('flat', vh <= 460); Z.textContent = WIDE.want ? W.narrow : W.wide; const bar = vw > vh ? $('.p3-top') : root; if (Z.parentNode !== bar) bar.insertBefore(Z, bar === root ? T : bar.children[1]); if (stick === null) rest();
  }
  async function wide(v) { keepWide(v); stop(); if (v) { trying = true; const late = setTimeout(() => { trying = false; lay(); }, 1200); await goWide(); clearTimeout(late); await new Promise(r => setTimeout(r, innerHeight > innerWidth && isFull() ? 350 : 0)); trying = false; } else goBack(); if (!end.signal.aborted) lay(); }
  on(Z, 'click', () => wide(!WIDE.want));
  on(root, 'pointerup', e => { if (WIDE.want && !WIDE.mine && !isFull() && !trying && !WIDE.no && !e.target.closest('.p3-wide')) goWide().then(() => { if (!isFull()) WIDE.no = true; lay(); }); }); // again after a pause; a phone that cannot is asked once
  for (const n of ['fullscreenchange', 'webkitfullscreenchange']) on(document, n, () => { if (!isFull() && WIDE.mine) { WIDE.mine = false; keepWide(false); } lay(); }); // left with the phone's own back button
  WIDE.pads++; clearTimeout(WIDE.late);
  function rest() { const h = vh, w = vw, low = parseFloat(getComputedStyle($('.p3-jump')).bottom) || 0; ox = Math.min(w * .27, 150); oy = h - Math.max(low + 70, Math.min(h * .3, 150)); put(ring, ox, oy); put(knob, ox, oy); }
  on(window, 'resize', lay);
  on(L, 'pointerdown', e => { if (stick !== null) return; stick = e.pointerId; L.setPointerCapture(stick); [ox, oy] = loc(e); put(ring, ox, oy); put(knob, ox, oy); });
  on(L, 'pointermove', e => { if (e.pointerId !== stick) return; const [cx, cy] = loc(e); let dx = cx - ox, dy = cy - oy, l = Math.hypot(dx, dy); const R = 56; if (l > R * 1.5) { ox += dx * (1 - R * 1.5 / l); oy += dy * (1 - R * 1.5 / l); put(ring, ox, oy); dx = cx - ox; dy = cy - oy; l = R * 1.5; } go(l ? dx / l : 0, l ? dy / l : 0, l / R, .16); });
  function go(a, b, f, dead) { f = Math.min(1, f); const k = f < dead ? 0 : (f - dead) / (1 - dead); x = a * k; y = b * k; put(knob, ox + a * f * 56, oy + b * f * 56); now(); }
  const B = $('.p3-act'); on(B, 'pointerdown', e => { B.setPointerCapture(e.pointerId); B.classList.add('on'); acts++; grip = 2; if (how === 'direct') ask = Math.min(ask, performance.now() - 400); at(); navigator.vibrate?.(18); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) on(B, n, () => { if (!grip) return; B.classList.remove('on'); grip = 0; at(); });
  const drop = e => { if (e.pointerId !== stick) return; stick = null; x = y = 0; rest(); at(); }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) on(L, n, drop);
  const J = $('.p3-jump'); on(J, 'pointerdown', e => { J.setPointerCapture(e.pointerId); J.classList.add('on'); held = 1; jumps++; if (how === 'direct') ask = Math.min(ask, performance.now() - 400); at(); navigator.vibrate?.(12); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) on(J, n, () => { if (!held) return; J.classList.remove('on'); held = 0; at(); });
  root.querySelectorAll('[data-e]').forEach(b => on(b, 'pointerdown', () => { face = ((face >> 2) + 1) * 4 + +b.dataset.e; at(); }));
  // tilting instead of the stick: only if the phone has it and the person allows it. The stick always wins
  let zero = null, tilting = false, felt = 0; const T = $('.p3-tilt');
  function lean(e) { if (e.beta === null) return; felt = performance.now(); if (stick !== null) return; const a = ((screen.orientation?.angle ?? window.orientation ?? 0) + (turned ? 450 : 360)) % 360, [u, v] = a === 90 ? [e.beta, -e.gamma] : a === 270 ? [-e.beta, e.gamma] : a === 180 ? [-e.gamma, -e.beta] : [e.gamma, e.beta]; if (!zero || zero[2] !== a) zero = [u, v, a]; const dx = u - zero[0], dy = v - zero[1], l = Math.hypot(dx, dy); if (l > 80) { zero = null; return; } go(l ? dx / l : 0, l ? dy / l : 0, l / 20, .2); }
  function level(v) { tilting = v; zero = null; T.classList.toggle('on', v); T.textContent = v ? W.tilting : W.tilt; removeEventListener('deviceorientation', lean); if (v) addEventListener('deviceorientation', lean); else { x = y = 0; rest(); at(); } }
  on(T, 'click', async () => { if (tilting) return level(false); try { if (window.DeviceOrientationEvent?.requestPermission && await DeviceOrientationEvent.requestPermission() !== 'granted') throw 0; felt = 0; level(true); setTimeout(() => { if (tilting && !felt) { level(false); T.textContent = W.noTilt; } }, 1200); } catch { T.textContent = W.asked; } });
  for (const n of ['touchstart', 'touchmove', 'contextmenu', 'gesturestart', 'dblclick']) on(root, n, e => { if (!e.target.closest('.p3-tilt, .p3-wide')) e.preventDefault(); }, { passive: false });
  function stop() { stick = null; x = y = held = grip = 0; J.classList.remove('on'); B.classList.remove('on'); rest(); at(); } on(window, 'blur', stop); on(document, 'visibilitychange', stop);
  const clock = setInterval(tell, 8); if (o.act) doing(o.act); lay(); tellHow();
  return {
    root, get how() { return how; },
    link(room, id) { if (line) return; line = enter(room, id, { slow: o.slow, screen: v => { there = v; tellHow(); }, mode: h => { how = h; delay = []; ask = -1e9; dirty = true; tellHow(); }, hear: m => { if (m.t === 'a') { delay.push(performance.now() - m.q); if (delay.length > 9) delay.shift(); doing(m.b); net.textContent = (how === 'web' ? W.web : W.direct).replace('{n}', mid()); } else if (m.t === 'b') doing(m.b); else if (m.t === 'buzz') navigator.vibrate?.(35); } }); },
    close() { clearInterval(clock); clearTimeout(hide); removeEventListener('deviceorientation', lean); end.abort(); line?.close(); line = null; root.remove(); if (!--WIDE.pads) WIDE.late = setTimeout(() => { if (!WIDE.pads) goBack(); }, 2500); } // no controls any more: the page as it was
  };
}

// the Game tab of the members' page: the big screen's private note says { id, seat, color, go: { r: room, k: own key } }; r is empty until the hall stands
if (window.YEC) {
  let cur = null;
  const stop = () => { if (cur) { cur.pad.close(); cur = null; } };
  window.YEC.hall3 = {
    stop,
    draw(box, h, o) {
      const key = [h.id, h.go.k, o.lang].join(); if (cur && (cur.key !== key || cur.room && h.go.r && cur.room !== h.go.r || !cur.pad.root.isConnected)) stop();
      if (!cur) { box.className = 'wrap game'; box.innerHTML = ''; cur = { key, room: '', pad: pad(box, { name: o.name, color: h.color, lang: o.lang, act: h.go.act || h.go.hit && 'hit', low: 'calc(72px + env(safe-area-inset-bottom))', slow: m => o.send([h.id, m.n, m.x, m.y, m.h, m.j, m.e, m.a]) }) }; }
      if (!cur.room && h.go.r) { cur.room = h.go.r; cur.pad.link(h.go.r, h.go.k); }
    }
  };
  window.dispatchEvent(new Event('yec-hall3'));
}
