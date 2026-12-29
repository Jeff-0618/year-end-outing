// The hot pot kitchen in 3D: two teams, two kitchens side by side. Take, cut, cook, scoop, serve; one big button does whatever fits the table in front of you.
// Own shapes, own rules, no files of anybody else.
import { beat } from '/3d/beat.js?v=4';
export const LEAD = 16, LONG = 180;
const KIND = [{ e: '🥩', cut: true }, { e: '🥬', cut: true }, { e: '🍄' }, { e: '🦐' }], CHOPS = 4, COOK = 7, MORE = 2.5, KEEP = 13, LIFE = 60, TEAM = [['红队', '#ff644d', '#ffd9cf'], ['蓝队', '#4aa8ff', '#cfe6ff']];
export default function cook(kit) {
  const { T, P, scene, world, beans, R, paint, toy, box, bake, still, words, spark, rnd, stars, puff, thud, tone, pop, fanfare, shout, send, label, emote, push, show, sun, ink, $ } = kit, now = () => kit.now, W = 15, D = 9.5;
  scene.background = new T.Color('#ffe3b0'); scene.fog = new T.Fog('#ffe3b0', 55, 110);
  const at = (m, x, y, z) => { m.position.set(x, y, z); return m; }, cyl = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n);

  // ---------- the food ----------
  const part = (g, c, x = 0, y = 0, z = 0, r = [0, 0, 0], line = .03) => { const m = at(toy(g, c, line), x, y, z); m.rotation.set(...r); return m; }, ball = (r, n = 10) => new T.SphereGeometry(r, n, 8);
  const slab = box(.72, .2, .46), fatty = box(.74, .1, .1), leaf = new T.ConeGeometry(.24, .62, 7), stalk = cyl(.1, .13, .34, 8), cap = new T.SphereGeometry(.34, 14, 8, 0, 6.3, 0, 1.6), stem = cyl(.12, .15, .32, 10), curl = new T.TorusGeometry(.24, .11, 8, 14, 4.1), tail = new T.ConeGeometry(.13, .24, 6), slice = box(.3, .08, .34), bit = ball(.15, 7);
  const RAW = [[part(slab, '#e5484d', 0, .1), part(fatty, '#ffe9e2', 0, .13, .06, [0, 0, 0], 0), part(fatty, '#ffe9e2', 0, .13, -.12, [0, 0, 0], 0)], [part(stalk, '#f4ffe6', 0, .1, .22, [1.5, 0, 0]), part(leaf, '#4cc26b', -.13, .16, -.14, [-1.4, 0, .35]), part(leaf, '#3fae5d', .13, .16, -.14, [-1.4, 0, -.35]), part(leaf, '#6bd884', 0, .24, -.12, [-1.35, 0, 0])], [part(stem, '#fff3d9', 0, .16), part(cap, '#c98a5a', 0, .28)], [part(curl, '#ff9a5c', 0, .28, 0, [0, 0, .5]), part(tail, '#ff644d', .2, .05, 0, [0, 0, 2])]].map(l => bake(l));
  const CUT = [[-.2, .05, .22].map((x, i) => part(slice, i % 2 ? '#ff7a78' : '#e5484d', x, .06 + i * .03, (i - 1) * .1, [0, .4 * i, .15])), [-.18, 0, .18, .04].map((x, i) => part(bit, i % 2 ? '#6bd884' : '#3fae5d', x, .1, (i % 3 - 1) * .13))].map(l => bake(l));
  const bowlG = new T.LatheGeometry([[0, 0], [.22, 0], [.24, .06], [.5, .32], [.46, .34], [.2, .1], [0, .1]].map(p => new T.Vector2(...p)), 22), BOWL = bake([part(bowlG, '#fffaf0'), part(cyl(.43, .43, .02), '#ff8b4a', 0, .28, 0, [0, 0, 0], 0)]);
  function mesh(it) { let g; if (it.bowl) { g = BOWL.clone(); it.bowl.forEach((k, i) => { const m = (CUT[k] || RAW[k]).clone(); m.scale.setScalar(.55); m.position.set(Math.cos(i * 2.1) * .2, .28, Math.sin(i * 2.1) * .2); g.add(m); }); } else g = (it.cut && CUT[it.k] || RAW[it.k]).clone(); scene.add(g); it.g = g; return it; }
  const gone = it => { if (it && it.g) { scene.remove(it.g); it.g = null; } }, ready = it => !it.bowl && (it.cut || !KIND[it.k].cut);

  // ---------- pictures that float over the tables ----------
  function sign(w, h, size) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false })); s.scale.set(size * w / h, size, 1); s.renderOrder = 6; scene.add(s); return { s, c, g: c.getContext('2d'), t, was: '' }; }
  const plate = (g, x, y, w, h, r, fill) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); g.lineWidth = 6; g.strokeStyle = '#1b1922'; g.stroke(); };
  function show1(o, key, draw) { if (o.was === key) return; o.was = key; o.g.clearRect(0, 0, o.c.width, o.c.height); draw(o.g); o.t.needsUpdate = true; }
  const EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';

  // ---------- the two kitchens ----------
  const fixed = [], tables = [], top = 1;
  { // floor, walls
    const c = document.createElement('canvas'); c.width = 1200; c.height = 760; const g = c.getContext('2d'); for (let x = 0; x < 30; x++) for (let y = 0; y < 19; y++) { g.fillStyle = x < 15 ? (x + y) % 2 ? '#fff1ea' : '#ffd9cf' : (x + y) % 2 ? '#eef6ff' : '#cfe6ff'; g.fillRect(x * 40, y * 40, 41, 41); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const f = new T.Mesh(new T.PlaneGeometry(W * 2, D * 2), new T.MeshToonMaterial({ map: t, gradientMap: kit.steps })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f);
    fixed.push(at(toy(box(W * 2 + 1.2, 1.2, D * 2 + 1.2), '#cf7f50', .06), 0, -.62, 0), at(toy(box(.5, .9, D * 2), '#fffaf0', .05), 0, .45, 0)); for (const s of [-1, 1]) fixed.push(at(toy(box(W, 2, .5), TEAM[s < 0 ? 0 : 1][1], .05), s * W / 2, 1, -D - .25), at(toy(box(.5, .9, D * 2 + .5), TEAM[s < 0 ? 0 : 1][1], .05), s * (W + .25), .45, 0)); fixed.push(at(toy(box(W * 2 + 1, .3, .5), '#fffaf0', .05), 0, .15, D + .25));
    still(new P.Plane(), 0, 0, 0, new P.Quaternion().setFromEuler(-Math.PI / 2, 0, 0)); for (const [x, z, a] of [[0, -D, 0], [0, D, Math.PI], [-W, 0, Math.PI / 2], [W, 0, -Math.PI / 2]]) still(new P.Plane(), x, 0, z, new P.Quaternion().setFromEuler(0, a, 0)); still(new P.Box(new P.Vec3(.25, 9, D)), 0, 9, 0);
  }
  const table = (team, kind, x, z, w, d, more = {}) => { const s = team ? 1 : -1, t = { team, kind, x: s * x, z, w: w / 2, d: d / 2, item: null, bump: 0, ...more }; still(new P.Box(new P.Vec3(w / 2, top / 2, d / 2)), t.x, top / 2, z); tables.push(t); return t; };
  for (const team of [0, 1]) {
    const s = team ? 1 : -1, wood = '#e0a368', put = (m, x, y, z) => fixed.push(at(m, s * x, y, z));
    KIND.forEach((k, i) => { const x = 2.4 + i * 2.8; table(team, 'crate', x, -7.7, 1.9, 1.5, { k: i }); put(toy(box(1.9, .9, 1.5), '#c98a5a', .05), x, .45, -7.7); put(toy(box(1.6, .1, 1.2), '#7a5236', 0), x, .9, -7.7); for (const [a, b, r] of [[-.4, .15, .4], [.42, .2, -.5], [0, -.25, 1.2]]) { const m = RAW[i].clone(); m.position.set(s * x + a, .95, -7.7 + b); m.rotation.y = r; m.scale.setScalar(1.15); fixed.push(m); } const o = sign(150, 150, 1.5); o.s.position.set(s * x, 2.35, -8.2); show1(o, 'x', g => { plate(g, 8, 8, 134, 134, 30, '#fffaf0'); g.font = '86px ' + EMOJI; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k.e, 72, 80); if (k.cut) { g.font = '44px ' + EMOJI; g.fillText('🔪', 118, 118); } }); });
    table(team, 'bin', 13.6, -7.7, 1.4, 1.4); put(toy(cyl(.7, .6, 1), '#8b93a5', .05), 13.6, .5, -7.7); put(toy(cyl(.6, .6, .06), '#1b1922', 0), 13.6, 1, -7.7);
    for (let i = 0; i < 4; i++) { const x = 3 + i * 3.3; const b = table(team, 'board', x, -2.7, 1.9, 1.4, { cut: 0 }); put(toy(box(1.9, .9, 1.4), wood, .05), x, .45, -2.7); put(toy(box(1.3, .1, .95), '#fff3d9', .03), x - .1 * s, .95, -2.7); put(toy(box(.5, .03, .14), '#dfe6ee', .02), x + .72 * s, .95, -2.6); put(toy(box(.22, .07, .09), '#5b63d9', .02), x + .72 * s, .96, -2.95); b.sign = sign(160, 50, .5); b.sign.s.visible = false; b.sign.s.position.set(b.x, 2.1, b.z);
      const p = table(team, 'pot', x, 2.6, 1.9, 1.6, { list: [], left: 0, state: '', since: 0, sign: sign(300, 130, 1.25) }); put(toy(box(1.9, .7, 1.6), '#5d6478', .05), x, .35, 2.6); put(toy(cyl(.82, .7, .5, 24), '#ffc62e', .045), x, .95, 2.6); for (const a of [-1, 1]) put(toy(box(.26, .1, .3), '#1b1922', 0), x + a * .93, 1.08, 2.6); p.soup = new T.Mesh(cyl(.7, .7, .04, 24), new T.MeshToonMaterial({ color: '#ff7a3d', gradientMap: kit.steps })); p.soup.position.set(p.x, 1.22, p.z); scene.add(p.soup); p.sign.s.position.set(p.x, 2.75, p.z); }
    for (const x of [5, 10.6]) { const t = table(team, 'serve', x, 7.6, 4.6, 1.3); put(toy(box(4.6, .85, 1.3), TEAM[team][1], .05), x, .43, 7.6); put(toy(box(4.7, .12, 1.4), '#fffaf0', .04), x, .92, 7.6); put(toy(new T.SphereGeometry(.24, 14, 8, 0, 6.3, 0, 1.57), '#ffda40', .03), x + 1.7, 1, 7.6); const o = sign(230, 80, .85); o.s.position.set(t.x, 1.75, 7.9); show1(o, 'x', g => { plate(g, 6, 6, 218, 68, 22, '#ffda40'); g.font = '900 42px "Segoe UI","Microsoft YaHei",sans-serif'; g.fillStyle = '#1b1922'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🔔 上菜', 114, 42); }); }
  }
  scene.add(bake(fixed));
  const ringG = new T.RingGeometry(1, 1.13, 28); ringG.rotateX(-Math.PI / 2); const rings = new T.InstancedMesh(ringG, new T.MeshBasicMaterial({ transparent: true, depthTest: false }), 60); rings.frustumCulled = false; rings.count = 0; rings.renderOrder = 4; scene.add(rings); const mm = new T.Matrix4(), cc = new T.Color(); rings.setColorAt(0, cc);

  // ---------- the words around ----------
  const css = document.createElement('style'); css.textContent = `.game #score{display:none}.kt{position:fixed;top:14px;display:flex;flex-direction:column;gap:8px;width:560px;align-items:flex-start}.kt.a{left:16px}.kt.b{right:16px;align-items:flex-end}.kt h2{margin:0;display:flex;align-items:center;gap:12px;font-size:21px;font-weight:900;border:3px solid var(--ink);border-radius:14px;box-shadow:0 4px 0 var(--ink);padding:1px 16px;color:#fff}.kt h2 b{font-size:31px;font-variant-numeric:tabular-nums;line-height:1.1}.kt.a h2{background:#ff644d}.kt.b h2{background:#2b7fe0}.kt h2.up{animation:up3 .4s}@keyframes up3{40%{transform:scale(1.18)}}
.kt ul{list-style:none;margin:0;padding:0;display:flex;gap:8px}.kt.b ul{flex-direction:row-reverse}.kt li{background:var(--cream);border:3px solid var(--ink);border-radius:12px;padding:2px 6px 5px;font-size:22px;line-height:1.15;display:grid;gap:3px;animation:up3 .3s;white-space:nowrap;letter-spacing:-1px}.kt li i{display:block;height:6px;border-radius:9px;background:#3fcf9b;transform-origin:left}.kt li.hot i{background:#ff3d2e}
.clock{position:fixed;left:50%;top:18px;transform:translateX(-50%);background:var(--gold);border:3px solid var(--ink);border-radius:18px;box-shadow:0 5px 0 var(--ink);padding:6px 22px;font-size:36px;font-weight:900;font-variant-numeric:tabular-nums;line-height:1.15}.clock.hot{background:#ff644d;color:#fff}
.steps{position:fixed;left:50%;bottom:8px;transform:translateX(-50%);background:var(--cream);border:3px solid var(--ink);border-radius:18px;box-shadow:0 5px 0 var(--ink);padding:10px 24px;font-size:26px;font-weight:900;white-space:nowrap}.steps:empty{display:none}.kt{top:73px!important}.game:not(.show) .clock{top:70px}`; document.head.append(css);
  const add = (tag, cls) => { const e = document.createElement(tag); e.className = cls; document.body.append(e); return e; }, sides = ['a', 'b'].map((c, i) => { const e = add('div', 'kt ' + c); e.innerHTML = `<h2>${TEAM[i][0]} <b>0</b></h2><ul></ul>`; return e; }), clock = add('div', 'clock'), stepsE = add('div', 'steps'), text = (e, s) => { if (e.textContent !== s) e.textContent = s; };

  // ---------- orders ----------
  const saved = show && show.was || {}, menu = []; { let s = saved.seed || 1 + Math.random() * 1e6 | 0; menu.seed = s; const next = () => (s = s * 48271 % 2147483647) / 2147483647; for (let i = 0; i < 80; i++) { const n = i < 2 ? 2 : next() < .55 ? 2 : 3, l = []; while (l.length < n) { const k = next() * 4 | 0; if (l.filter(x => x === k).length < 1) l.push(k); } menu.push(l.sort()); } }
  const teams = [0, 1].map(i => ({ score: saved.score ? saved.score[i] : 0, served: saved.served ? saved.served[i] : 0, next: saved.next ? saved.next[i] : 0, orders: [], due: 0 })); let t = -LEAD, begun = !!show, over = false, last = false, wasSec = -1, told = 0, dirty = false; const floats = [];
  const size = i => Math.max(1, [...beans.values()].filter(p => p.team === i).length), pace = i => Math.max(5, 17 - size(i) * 1.05);
  function order(i) { const o = teams[i]; const li = document.createElement('li'), need = menu[o.next++ % menu.length]; li.innerHTML = need.map(k => KIND[k].e).join('') + '<i></i>'; sides[i].lastChild.append(li); o.orders.push({ need, left: LIFE, li }); o.due = pace(i); }
  const plus = (x, z, s, c) => { const w = words(s, c); w.position.set(x, 2.4, z); w.scale.set(6, 1.5, 1); scene.add(w); floats.push([w, 1.4]); };
  function points(i, n, x, z) { if (over) return; const o = teams[i]; o.score += n; const h = sides[i].firstChild; h.lastChild.textContent = o.score; h.classList.remove('up'); void h.offsetWidth; h.classList.add('up'); plus(x, z, '+' + n); dirty = true; }
  sides.forEach((e, i) => { e.firstChild.lastChild.textContent = teams[i].score; });

  // ---------- one button ----------
  const fits = (list, want) => { const l = [...want]; for (const k of list) { const i = l.indexOf(k); if (i < 0) return false; l.splice(i, 1); } return true; };
  function what(p, s = p.near3) { // what the button would do now
    const h = p.hold; if (!s) return 'none';
    if (s.kind === 'crate') return h ? h.k === s.k && !h.cut && !h.bowl ? 'put' : 'none' : 'take';
    if (s.kind === 'board') return h ? !s.item && !h.bowl ? 'put' : 'none' : s.item ? !s.item.cut && KIND[s.item.k].cut ? 'chop' : 'take' : 'none';
    if (s.kind === 'pot') return h ? ready(h) && s.list.length < 3 && s.state !== 'burnt' ? 'pot' : 'none' : s.state === 'ready' ? 'bowl' : s.state === 'burnt' ? 'dump' : 'none';
    if (s.kind === 'serve') return h && h.bowl ? 'serve' : 'none'; return h ? 'dump' : 'none';
  }
  const hold = (p, it) => { p.hold = mesh(it); p.sv = 4; pop(480, .06); }, free = p => { gone(p.hold); p.hold = null; }, busy = (p, n) => { p.work = (p.work || 0) + n; dirty = true; };
  function act(p) {
    p.act = 0; if (over) return; const s = p.near3, w = what(p), h = p.hold; if (s) s.bump = 1;
    if (w === 'take') { if (s.kind === 'crate') hold(p, { k: s.k }); else { const it = s.item; gone(it); s.item = null; hold(p, { k: it.k, cut: it.cut }); } }
    else if (w === 'put') { free(p); if (s.kind === 'board') { s.item = mesh({ k: h.k, cut: h.cut }); s.cut = 0; s.item.g.position.set(s.x, 1.02, s.z); } pop(300, .06); }
    else if (w === 'chop') { p.chop = now(); tone(900 + rnd(200), .05, 300, 'square', .06); for (let i = 0; i < 3; i++) spark({ x: s.x, y: 1.2, z: s.z }, rnd(5), 2 + Math.random() * 2, rnd(5), .4, .7, s.item.k ? '#6bd884' : '#ff7a78', 12); if (++s.cut >= CHOPS) { const k = s.item.k; gone(s.item); s.item = mesh({ k, cut: true }); s.item.g.position.set(s.x, 1.02, s.z); pop(700, .08); busy(p, 1); } }
    else if (w === 'pot') { free(p); s.list.push(h.k); s.left = s.state === 'cook' ? s.left + MORE : s.list.length === 1 ? COOK : MORE; s.state = 'cook'; tone(240, .25, 90, 'sine', .12); for (let i = 0; i < 6; i++) spark({ x: s.x, y: 1.3, z: s.z }, rnd(4), 3 + Math.random() * 2, rnd(4), .4, .9, '#ffb25c', 14); busy(p, 1); }
    else if (w === 'bowl') { hold(p, { bowl: s.list }); clear(s); busy(p, 1); }
    else if (w === 'dump') { if (s.kind === 'pot') { clear(s); puff({ x: s.x, y: 1.4, z: s.z }, 10); } else free(p); pop(180, .12, 80); }
    else if (w === 'serve') {
      const o = teams[p.team], mine = [...h.bowl].sort().join(), i = o.orders.findIndex(q => q.need.join() === mine), twice = t > LONG - 60 ? 2 : 1; free(p); busy(p, 2);
      if (i >= 0) { const q = o.orders.splice(i, 1)[0]; q.li.remove(); o.served++; points(p.team, twice * (q.need.length * 10 + Math.round(q.left / LIFE * 10)), s.x, 7); [784, 988, 1175].forEach((f, k) => setTimeout(() => tone(f, .12, f, 'triangle', .1), k * 70)); for (let k = 0; k < 16; k++) spark({ x: s.x, y: 1.4, z: s.z }, rnd(8), 4 + Math.random() * 4, rnd(5), .9, 1, k % 2 ? '#ffda40' : TEAM[p.team][1], 12); if (o.orders.length < 2) o.due = Math.min(o.due, .8); }
      else { points(p.team, twice * 5, s.x, 7); emote(p, '😅'); }
    } else if (h && s) { emote(p, s.kind === 'pot' && !ready(h) && !h.bowl ? '🔪' : s.kind === 'pot' && s.list.length > 2 ? '🈵' : '❓'); }
  }
  function clear(s) { s.list = []; s.state = ''; s.left = 0; }
  function spawn(p) { p.b.position.set((p.team ? 1 : -1) * (3 + Math.random() * 9), 3 + Math.random() * 3, rnd(2)); p.b.velocity.setZero(); p.b.previousPosition.copy(p.b.position); p.b.interpolatedPosition.copy(p.b.position); }

  // ---------- pretend players ----------
  const ROWS = [-2.7, 2.6], GAPS = [1.35, 4.65, 7.95, 11.25, 14.1];
  function think(p) {
    if (over || now() < (p.next || 0)) return; p.next = now() + .1 + Math.random() * .12; const s = p.team ? 1 : -1, q = p.b.position, x = q.x * s, z = q.z, h = p.hold, mine = tables.filter(o => o.team === p.team), o = teams[p.team], idle = l => l.filter(a => !(a.by && a.by !== p.id && now() < a.byT)), near = l => l.sort((a, b) => Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(b.x - q.x, b.z - q.z))[0], of = k => mine.filter(a => a.kind === k);
    if (!p.goal || now() > p.goalT || what(p, p.goal) === 'none') { let g;
      if (h) g = h.bowl ? near(of('serve')) : !ready(h) ? near(idle(of('board').filter(a => !a.item))) : near(of('pot').filter(a => a.list.length && a.list.length < 3 && a.state !== 'burnt' && o.orders.some(r => fits([...a.list, h.k], r.need)))) || near(idle(of('pot').filter(a => !a.list.length))) || (now() > (p.stuck || (p.stuck = now() + 6)) ? near(of('bin')) : null);
      else { p.stuck = 0; const full = a => a.state === 'ready' && (o.orders.some(r => r.need.join() === [...a.list].sort().join()) || now() - a.since > 5); g = near(idle(of('pot').filter(a => full(a) || a.state === 'burnt'))) || Math.random() < .75 && near(idle(of('board').filter(a => a.item))); if (!g && [...beans.values()].filter(a => a.team === p.team && (a.hold ? !a.hold.bowl : a !== p && a.goal && a.goal.kind === 'crate')).length < 5) { const r = o.orders[Math.random() * Math.min(4, o.orders.length) | 0]; if (r) g = of('crate')[r.need[Math.random() * r.need.length | 0]]; } }
      p.goal = g || null; p.goalT = now() + 7; }
    const g = p.goal, m = { h: 0, j: p.in.j, a: p.in.a || 0 }; if (!g) { m.x = rnd(.5); m.y = Math.max(-.5, Math.min(.5, (p.tone % 3 ? 5 : 0) - z)) + rnd(.3); if (ROWS.some(r => Math.abs(z - r) < 1.7)) m.y = Math.sign(z - ROWS.reduce((a, b) => Math.abs(b - z) < Math.abs(a - z) ? b : a)) * .5; push(p, m); return; } if (g.kind !== 'crate' && g.kind !== 'serve') { g.by = p.id; g.byT = now() + 1.5; }
    if (p.near3 === g) { m.a++; push(p, { ...m, x: 0, y: 0 }); p.in.a = m.a; p.next = now() + (g.kind === 'board' ? .2 : .35) + Math.random() * .2; return; }
    let gx = g.x * s, gz = g.z + (g.kind === 'crate' || g.kind === 'bin' ? 1.4 : g.kind === 'serve' ? -1.4 : z < g.z ? -1.4 : 1.4); const row = ROWS.find(r => (z - r) * (gz - r) < 0);
    if (row !== undefined) { const gap = GAPS.reduce((a, b) => Math.abs(b - x) + Math.abs(b - gx) < Math.abs(a - x) + Math.abs(a - gx) ? b : a), side = Math.sign(z - row) || 1; if (Math.abs(x - gap) > .3 && Math.abs(z - row) < 2.4) { gx = gap; gz = Math.abs(z - row) < 1.25 ? row + side * 1.6 : z; } else { gx = gap; gz = row - side * 1.8; } }
    const dx = gx - x, dz = gz - z, l = Math.hypot(dx, dz) || 1, k = Math.min(.85, .35 + l * .4); m.x = dx / l * k * s; m.y = dz / l * k; if (now() - (p.moved || 0) > .8) { const d = Math.hypot(q.x - (p.ox || 0), q.z - (p.oz || 0)); p.ox = q.x; p.oz = q.z; p.moved = now(); p.slip = d < .35 ? now() + .5 : 0; } if (now() < (p.slip || 0)) { m.x += rnd(1.6); m.y += rnd(1.6); } push(p, m);
  }

  function restart() { for (const s of tables) { gone(s.item); s.item = null; if (s.list) clear(s); } for (const p of beans.values()) { free(p); p.work = 0; } teams.forEach((o, i) => { o.orders.forEach(q => q.li.remove()); Object.assign(o, { score: 0, served: 0, next: 0, orders: [], due: 0 }); sides[i].firstChild.lastChild.textContent = 0; }); over = last = false; begun = true; t = -5; }
  if (!show) { const b = document.createElement('button'); b.id = 'go'; b.textContent = '▶ 开始（三分钟）'; b.className = 'on'; b.onclick = () => { b.blur(); b.hidden = true; restart(); }; $('#bar').prepend(b); $('#reset').hidden = true; }
  const result = () => [...beans.values()].filter(p => p.team !== undefined).map(p => ({ key: p.id, name: p.name, team: p.team, work: p.work || 0 })).sort((a, b) => b.work - a.work), more = () => ({ seed: menu.seed, score: teams.map(o => o.score), served: teams.map(o => o.served), next: teams.map(o => Math.max(0, o.next - o.orders.length)) });
  function end() { if (over) return; over = true; const [a, b] = teams.map(o => o.score); fanfare(); shout(a === b ? '平手！' : TEAM[a > b ? 0 : 1][0] + '赢了！'); const x = a === b ? 0 : a > b ? -7 : 7; for (let i = 0; i < 110; i++) spark({ x: x + rnd(8), y: 3, z: rnd(8) }, rnd(12), 6 + Math.random() * 8, rnd(12), 2.4, 1.2, kit.COLORS[i % 12], 11); if (show) setTimeout(() => show.done(result(), more()), 3000); else $('#go').hidden = false; }
  const music = beat(() => kit.show && !(kit.show.tune && kit.show.tune()) ? kit.show.sound() : null); let far = 40;
  return {
    join(p) { p.work = p.was && p.was.work || 0; if (p.team === undefined) { const n = [0, 1].map(i => [...beans.values()].filter(o => o !== p && o.team === i).length); p.team = n[0] <= n[1] ? 0 : 1; } p.hold = null; p.near3 = null; spawn(p); label(p, 'none'); },
    leave(p) { free(p); },
    think,
    pre() {
      for (const p of beans.values()) {
        const q = p.b.position, fx = Math.sin(p.yaw), fz = Math.cos(p.yaw); let best = null, bs = .95; for (const s of tables) { if (s.team !== p.team) continue; const ax = s.x - q.x, az = s.z - q.z, dx = Math.max(0, Math.abs(ax) - s.w), dz = Math.max(0, Math.abs(az) - s.d), d = Math.hypot(dx, dz); if (d > 1.05) continue; const l = Math.hypot(ax, az) || 1, k = d - .5 * (ax * fx + az * fz) / l; if (k < bs) { bs = k; best = s; } } p.near3 = best;
        if (p.act) { p.act--; const n = p.act; act(p); p.act = n; } if (p.kind === 'phone') label(p, over ? 'none' : what(p)); p.reach = p.hold ? .5 : now() - (p.chop ?? -9) < .12 ? .7 : 0;
      }
    },
    post() { for (const p of beans.values()) { const q = p.b.position; if (!(q.y > -1 && Math.abs(q.x) < W + .5 && Math.abs(q.z) < D + .5) || (p.team ? q.x < -.2 : q.x > .2)) spawn(p); } },
    frame(dt) {
      const still3 = show && show.paused(); if (show) { const s = show.time() - LEAD; t = s < t - 2 ? s : Math.max(t, s); } else if (begun && !over) t += dt;
      if (!still3 && begun && !over) teams.forEach((o, i) => {
        if (t > -LEAD + 1 && (o.due -= dt) <= 0) { if (o.orders.length < Math.min(5, 3 + Math.ceil(size(i) / 4)) && t < LONG - 6) order(i); else o.due = 1; }
        for (const q of [...o.orders]) { if (t > 0) q.left -= dt; q.li.lastChild.style.transform = `scaleX(${Math.max(0, q.left / LIFE)})`; q.li.classList.toggle('hot', q.left < 15); if (q.left <= 0) { q.li.remove(); o.orders.splice(o.orders.indexOf(q), 1); tone(200, .3, 110, 'sawtooth', .04); } }
      });
      for (const s of tables) {
        s.bump = Math.max(0, s.bump - dt * 5); if (s.item && s.item.g) s.item.g.scale.setScalar(1.25 + s.bump * .2);
        if (s.kind === 'board') { const on = s.item && KIND[s.item.k].cut && !s.item.cut; s.sign.s.visible = !!on; if (on) show1(s.sign, 'c' + s.cut, g => { plate(g, 4, 4, 152, 42, 18, '#fffaf0'); for (let i = 0; i < CHOPS; i++) { g.fillStyle = i < s.cut ? '#3fcf9b' : '#d9cfbd'; g.beginPath(); g.arc(28 + i * 35, 25, 11, 0, 7); g.fill(); } }); }
        if (s.kind !== 'pot') continue;
        if (!still3 && !over) { if (s.state === 'cook') { if ((s.left -= dt) <= 0) { s.state = 'ready'; s.since = now(); tone(1320, .18, 1320, 'triangle', .09); } if (Math.random() < dt * 5) spark({ x: s.x + rnd(.8), y: 1.3, z: s.z + rnd(.8) }, rnd(1), 1.6, rnd(1), .8, 1.1, '#ffffff', -1); } else if (s.state === 'ready') { const a = now() - s.since; if (a > KEEP) { s.state = 'burnt'; tone(160, .5, 60, 'sawtooth', .07); } else if (a > KEEP - 5 && Math.floor(a * 2) !== s.beep) { s.beep = Math.floor(a * 2); tone(980, .06, 980, 'square', .025); } } else if (s.state === 'burnt' && Math.random() < dt * 9) spark({ x: s.x + rnd(.8), y: 1.4, z: s.z + rnd(.8) }, rnd(1), 2.2, rnd(1), 1.1, 1.8, '#4a4552', -1); }
        s.soup.material.color.set(s.state === 'burnt' ? '#3b3540' : s.state === 'ready' ? '#ffb02e' : '#ff7a3d'); s.soup.position.y = 1.22 + (s.state === 'cook' ? Math.sin(now() * 14) * .015 : 0);
        const warn = s.state === 'ready' && now() - s.since > KEEP - 5 && Math.floor(now() * 4) % 2, bar = s.state === 'cook' ? Math.round((1 - s.left / (COOK + MORE)) * 20) : 20; s.sign.s.visible = s.list.length > 0;
        if (s.list.length) show1(s.sign, [s.state, s.list.join(''), bar, warn].join(), g => { plate(g, 6, 6, 288, 112, 26, s.state === 'burnt' ? '#4a4552' : warn ? '#ff644d' : s.state === 'ready' ? '#8ff0c0' : '#fffaf0'); g.font = '62px ' + EMOJI; g.textAlign = 'center'; g.textBaseline = 'middle'; if (s.state === 'burnt') { g.fillText('🔥', 105, 66); g.fillText('🧽', 195, 66); return; } for (let i = 0; i < 3; i++) if (s.list[i] !== undefined) g.fillText(KIND[s.list[i]].e, 62 + i * 88, 50); else { g.beginPath(); g.arc(62 + i * 88, 48, 22, 0, 7); g.lineWidth = 4; g.strokeStyle = '#1b192244'; g.stroke(); } g.fillStyle = '#1b192233'; g.fillRect(26, 90, 248, 14); g.fillStyle = s.state === 'ready' ? '#12a86b' : '#ff9a3d'; g.fillRect(26, 90, 248 * bar / 20, 14); });
      }
      let n = 0; const use = new Map(); for (const p of beans.values()) {
        const q = p.b.interpolatedPosition; if (p.hold && p.hold.g) { p.hold.g.position.set(q.x + Math.sin(p.yaw) * .74, q.y - R + .72 + (p.sq - 1) * .3, q.z + Math.cos(p.yaw) * .74); p.hold.g.rotation.y = p.yaw; }
        const s = p.near3; if (s && !over && n < 60 && what(p) !== 'none') { const k = use.get(s) || 0; use.set(s, k + 1); const r = Math.min(s.w, s.d + .35) * (1.12 + k * .17); mm.makeScale(r, 1, r).setPosition(s.kind === 'serve' ? Math.max(s.x - 1.6, Math.min(s.x + 1.6, q.x)) : s.x, 1.05, s.z); rings.setMatrixAt(n, mm); rings.setColorAt(n++, cc.set(p.c)); }
      } rings.count = n; rings.instanceMatrix.needsUpdate = true; if (rings.instanceColor) rings.instanceColor.needsUpdate = true;
      for (const f of [...floats]) { f[1] -= dt; f[0].position.y += dt * 1.4; f[0].material.opacity = Math.min(1, f[1] * 2); if (f[1] <= 0) { scene.remove(f[0]); f[0].material.map.dispose(); f[0].material.dispose(); floats.splice(floats.indexOf(f), 1); } }
      const sec = Math.ceil(t < 0 ? -t : LONG - t); if (sec !== wasSec) { wasSec = sec; if (begun && t < 0 && sec <= 3 && sec > 0) { shout(String(sec)); tone(520, .12, 520, 'square', .07); } if (begun && t >= 0 && t < 1) { shout('开工！'); tone(784, .35, 784, 'square', .08); } if (!over && t > LONG - 10 && sec > 0) tone(880, .05, 880, 'square', .05); }
      if (begun && !last && t > LONG - 60) { last = true; if (t < LONG - 55) { shout('分数加倍！'); fanfare(); } }
      text(clock, !begun ? '准备' : t < 0 ? '准备' : Math.floor(Math.max(0, sec) / 60) + ':' + String(Math.max(0, sec) % 60).padStart(2, '0')); clock.classList.toggle('hot', t > LONG - 15); text(stepsE, over || t > 14 ? '' : '拿菜 ➜ 🥩🥬先切 ➜ 下锅 ➜ 熟了捞起来 ➜ 🔔 上菜');
      if (!still3) music(over || !begun ? 0 : t < 0 ? 100 : t < LONG - 60 ? 116 : 136, .7, t > LONG - 60); if (begun && !over && t >= LONG) end();
      if (show && dirty && now() - told > 2) { told = now(); dirty = false; show.save(result().map(({ key, work, team }) => ({ key, work, team })), more()); }
    },
    camera(cam) { far = 39 * Math.max(1, 1.78 / cam.aspect); cam.position.set(0, far * .7, far * .72 - 1.5); cam.lookAt(0, 0, -2.5); }, get far() { return far; },
    result, get t() { return t; }, set t(v) { t = v; }, get over() { return over; }, tables, teams, what, info: () => teams.map(o => [o.score, o.served, o.orders.length].join('/')).join(' ')
  };
}
