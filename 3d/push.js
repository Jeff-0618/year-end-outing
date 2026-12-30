// "Push them off": a round island in the sky that gets smaller. Everybody has a push button. First minute: who falls comes back. Second minute: who falls is out and floats in the sea.
import { beat } from '/3d/beat.js?v=4';
export const LEAD = 12, HALF = 60, LONG = 120;
const EDGE = [11, 9.7, 8.4, 7.2, 6, 4.9, 3.9, 3, 2.2, 1.5], DROP = [16, 30, 43, 56, 68, 79, 90, 101, 111], WARN = 3, SEA = -5.5, SHIFT = 6.3; // SHIFT: seen from the camera the sea lies this much further back than the island
// ring i (from EDGE[i] to EDGE[i + 1]) falls at DROP[i]
const foam = [];
export default function push(kit) {
  const { T, P, scene, beans, R, G, STEP, paint, toy, bake, spark, rnd, puff, stars, thud, tone, pop, fanfare, shout, send, label, ease, show, sun, ink, fists, $ } = kit, now = () => kit.now;
  scene.background = new T.Color('#140d3c'); scene.fog = new T.Fog('#140d3c', 40, 95); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 }); sun.shadow.camera.updateProjectionMatrix();

  // ---------- the island: rings of stones ----------
  const TONE = ['#3f45b4', '#30378f', '#5243bd', '#30378f', '#3f45b4', '#30378f', '#5243bd', '#30378f', '#6a4fd0', '#ffb347'];
  function stone(r0, r1, a0, a1, color) { const s = new T.Shape(), gap = .03; s.absarc(0, 0, r0 - gap, a0 + gap / r0, a1 - gap / r0, false); if (r1 > 0) s.absarc(0, 0, r1 + gap, a1 - gap / r1, a0 + gap / r1, true); const g = new T.ExtrudeGeometry(s, { depth: .9, bevelEnabled: false, curveSegments: 5 }); g.rotateX(Math.PI / 2); g.deleteAttribute('uv'); return toy(g, color, .045); } // angle = atan2(z, x), top at y = 0
  const rings = EDGE.map((r0, i) => {
    const r1 = EDGE[i + 1] || 0; if (!r1) { const g = new T.CylinderGeometry(r0, r0 * .92, .9, 40); g.translate(0, -.45, 0); const rock = new T.ConeGeometry(r0 * .92, 7, 9); rock.rotateX(Math.PI); rock.translate(0, -4.3, 0); const all = new T.Group(); all.add(toy(g, TONE[i], .045), toy(rock, '#2b2470', .06)); const whole = bake([all]); scene.add(whole); return { r0, r1, n: 1, up: [true], whole, parts: null }; }
    const n = Math.max(6, Math.round(Math.PI * 2 * r0 / 2.6)), w = Math.PI * 2 / n, off = i * .4, make = () => Array.from({ length: n }, (_, k) => stone(r0, r1, off + k * w, off + (k + 1) * w, k % 2 ? TONE[i] : '#363d9f'));
    const whole = bake(make()); scene.add(whole); return { r0, r1, n, w, off, up: Array(n).fill(true), whole, parts: null, make, state: 0 };
  });
  { // the floor far below, with rings
    const sea = new T.Mesh(new T.CircleGeometry(150, 48), new T.MeshBasicMaterial({ color: '#2a1562' })); sea.rotation.x = -Math.PI / 2; sea.position.y = SEA; scene.add(sea);
    for (const [r, o] of [[3.2, .5], [6.8, .28], [11.5, .18], [18, .12]]) { const m = new T.Mesh(new T.RingGeometry(r, r + .35, 64), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: o })); m.rotation.x = -Math.PI / 2; m.position.set(0, SEA + .03, 0); scene.add(m); foam.push(m); }
  }
  // ---------- the place around it: an arena at night, with lamps, people who cheer and a ring of light on the edge that still stands ----------
  const plain = (c, o) => new T.MeshBasicMaterial({ color: c, fog: false, ...o }), fansUp = [], rim = { r: EDGE[0], g: new T.Group(), a: plain('#ff9a3c'), b: plain('#ff5a2a') };
  {
    const bx = new T.BoxGeometry(1, 1, 1), M = new T.Matrix4(), Q = new T.Quaternion(), U = new T.Vector3(0, 1, 0), C = new T.Color(), F = ['#ff7a3c', '#49dcff', '#ffd93d', '#ff5ac8', '#8b6bff', '#5dffbb'], bars = new T.InstancedMesh(bx, plain('#fff'), 200), body = new T.CapsuleGeometry(.5, .6, 3, 8), many = [0, 1].map(() => new T.InstancedMesh(body, new T.MeshToonMaterial({ gradientMap: kit.steps, fog: false }), 90)); let q = 0; const n = [0, 0];
    for (let r = 0; r < 4; r++) {
      const D = 25 + r * 4, y = -4 + r * 3.1, wall = new T.Mesh(new T.CylinderGeometry(D + 1, D + 1, 2.9, 60, 1, true, Math.PI * .42, Math.PI * 1.16), plain(['#140d3a', '#1a1148', '#201556', '#251a62'][r], { side: T.DoubleSide })); wall.position.y = y - .4; scene.add(wall);
      for (let i = 0, m = 30 + r * 4; i < m; i++) { const a = Math.PI * (-.06 + 1.12 * (i + .5) / m); bars.setMatrixAt(q, M.compose(new T.Vector3(Math.cos(a) * D, y, -Math.sin(a) * D), Q.setFromAxisAngle(U, a - Math.PI / 2), new T.Vector3(3.2, .3, .2))); bars.setColorAt(q++, C.set(i % 5 === 2 ? '#ff9a4a' : i % 7 === 3 ? '#2a4a8c' : '#49dcff')); }
      for (let i = 0, m = 34 + r * 3; i < m; i++) { const a = Math.PI * (-.05 + 1.1 * (i + .5) / m), k = i % 2; many[k].setMatrixAt(n[k], M.compose(new T.Vector3(Math.cos(a) * (D + 1.6), y + 1.5, -Math.sin(a) * (D + 1.6)), Q.identity(), new T.Vector3(1.05, 1.05, 1.05))); many[k].setColorAt(n[k]++, C.set(F[(i * 7 + r) % 6])); }
    }
    bars.count = q; bars.frustumCulled = false; scene.add(bars); many.forEach((m, k) => { m.count = n[k]; m.frustumCulled = false; scene.add(m); fansUp.push(m); });
    const lamps = new T.InstancedMesh(bx, plain('#fff'), 64), g = rim.g; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2; lamps.setMatrixAt(i, M.compose(new T.Vector3(Math.cos(a) * 10.75, .03, Math.sin(a) * 10.75), Q.setFromAxisAngle(U, -a), new T.Vector3(.26, .08, .55))); } lamps.frustumCulled = false; g.add(lamps); rim.lamps = lamps;
    for (const [r, y, w, m] of [[11.06, -.12, .13, rim.a], [10.9, -.92, .1, rim.b]]) { const e = new T.Mesh(new T.TorusGeometry(r, w, 8, 96), m); e.rotation.x = Math.PI / 2; e.position.y = y; g.add(e); } scene.add(g);
  }
  function light() { // the ring of light goes in with the island; it blinks red before a part of the floor falls
    const on = rings.find(r => !r.state || r.state === 1), to = on ? on.r0 : EDGE[EDGE.length - 1]; rim.r += (to - rim.r) * .16; if (Math.abs(to - rim.r) < .01) rim.r = to; const k = rim.r / EDGE[0]; rim.g.scale.set(k, 1, k);
    const hot = on && on.state === 1 && Math.sin(now() * 18) > 0; rim.a.color.set(hot ? '#ff2a3c' : '#ff9a3c'); rim.b.color.set(hot ? '#ff2a3c' : '#ff5a2a'); rim.lamps.material.color.set(hot ? '#ff8a8a' : '#ffffff');
    fansUp.forEach((m, i) => { m.position.y = Math.abs(Math.sin(now() * (over ? 7 : 3.2) + i * 1.57)) * (over ? .9 : .28); });
  }
  const red = new T.MeshToonMaterial({ color: '#ff3d2e', gradientMap: kit.steps });
  const buoyG = new T.TorusGeometry(.62, .2, 8, 20); buoyG.rotateX(Math.PI / 2); const buoys = new T.InstancedMesh(buoyG, paint('#ff644d'), 60), mm = new T.Matrix4(); buoys.count = 0; buoys.frustumCulled = false; scene.add(buoys);

  // ---------- words on the screen ----------
  const css = document.createElement('style'); css.textContent = `.game #score{display:none}.hud{position:fixed;left:50%;top:18px;transform:translateX(-50%);display:flex;gap:12px;align-items:center;font-weight:900;font-variant-numeric:tabular-nums}.hud b{background:var(--cream);border:3px solid var(--ink);border-radius:18px;box-shadow:0 5px 0 var(--ink);padding:8px 22px;font-size:34px;line-height:1.15}.hud b:first-child{background:var(--gold);min-width:112px;text-align:center}.hud .hot{background:#ff644d;color:#fff}
.feed{position:fixed;right:22px;top:100px;display:grid;gap:7px;justify-items:end;font-weight:800;font-size:21px}.feed p{margin:0;background:#1b1922d9;color:#fffaf0;border-radius:12px;padding:6px 14px;animation:in3 .25s}.game:not(.show) .feed{top:300px}.feed em{font-style:normal;color:#ffda40}@keyframes in3{from{transform:translateX(40px);opacity:0}}
.banner{position:fixed;left:50%;bottom:34px;transform:translateX(-50%);background:var(--cream);border:3px solid var(--ink);border-radius:18px;box-shadow:0 5px 0 var(--ink);padding:10px 26px;font-size:27px;font-weight:900;white-space:nowrap}.banner:empty{display:none}`; document.head.append(css);
  const hud = document.createElement('div'), feed = document.createElement('div'), banner = document.createElement('div'); hud.className = 'hud'; feed.className = 'feed'; banner.className = 'banner'; hud.innerHTML = '<b></b><b></b>'; document.body.append(hud, feed, banner);
  const news = html => { const p = document.createElement('p'); p.innerHTML = html; feed.append(p); while (feed.children.length > 5) feed.firstChild.remove(); setTimeout(() => p.remove(), 5000); }, esc = s => String(s).replace(/[<>&]/g, '');
  const text = (e, t) => { if (e.textContent !== t) e.textContent = t; };

  // ---------- rules ----------
  let t = -LEAD, begun = !!show, over = false, half = false, wasSec = -1, outs = 0, quake = 0, view = 34, dirty = 0, winner = null, near1 = 0; const spot = { x: 0, z: 0 }; const players = () => [...beans.values()].filter(p => p.in3), alive = () => players().filter(p => !p.out && !p.gone);
  const edge = () => { for (const r of rings) if (r.up.some(Boolean)) return r.r0; return 0; };
  function solid(x, z) { const d = Math.hypot(x, z); for (const r of rings) if (d <= r.r0 && d > r.r1) { if (!r.r1) return true; let a = (Math.atan2(z, x) - r.off) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return r.up[Math.min(r.n - 1, Math.floor(a / r.w))]; } return false; }
  const near = (x, z) => solid(x, z) || solid(x * .985, z * .985);
  function back(p, y = 8) { const a = Math.random() * 6.28, d = Math.random() * Math.max(.4, edge() - 2.4); p.b.position.set(Math.cos(a) * d, y, Math.sin(a) * d); p.b.velocity.setZero(); p.b.previousPosition.copy(p.b.position); p.b.interpolatedPosition.copy(p.b.position); p.wet = 0; p.safe = now() + 2; p.air = true; p.by = null; }
  function float(p) { fists.let_go(p); p.out = true; p.wet = 0; p.act = 0; p.b.collisionResponse = false; label(p, 'out'); }
  function fell(p) {
    for (let i = 0; i < 16; i++) spark({ x: p.b.position.x, y: SEA + .3, z: p.b.position.z }, rnd(7), 4 + Math.random() * 5, rnd(7), .8, 1.7, i % 3 ? '#ffffff' : '#bfeaff', 14); tone(420, .25, 90, 'sine', .16);
    const by = p.by && now() - p.byAt < 5 && p.by !== p && beans.has(p.by.id) ? p.by : null; if (t < 0) { p.wet = now() + 1; return; }
    p.falls++; if (by) { by.pushes++; news(`<em>${esc(by.name)}</em> 把 ${esc(p.name)} 推下去了`); } else news(`${esc(p.name)} 自己掉下去了`); dirty = 1; p.by = null;
    if (t < HALF) p.wet = now() + 1.3; else { p.outAt = ++outs; float(p); send({ t: 'buzz', p: p.id }); const l = alive(); if (l.length === 3 || l.length === 2) shout('剩下 ' + l.length + ' 个！'); if (l.length <= 1 && players().length > 1) end(); }
  }
  const score = () => { const l = players(), key = p => p.out ? p.outAt || 0 : 1000 + (p.gone ? -500 : 0); l.sort((a, b) => key(b) - key(a) || b.pushes - a.pushes || a.falls - b.falls); return l.map((p, i) => ({ key: p.id, name: p.name, n: i + 1, pushes: p.pushes, falls: p.falls, up: !p.out })); };
  function end() { if (over) return; over = true; const l = score(), w = winner = l[0] && beans.get(l[0].key); fanfare(); text(banner, ''); if (w) { shout(w.name + ' 赢了！'); for (let i = 0; i < 90; i++) spark({ x: w.b.position.x, y: 3, z: w.b.position.z }, rnd(12), 5 + Math.random() * 8, rnd(12), 2.4, 1.2, kit.COLORS[i % 12], 11); } if (show) setTimeout(() => show.done(l), 2600); else { $('#go').hidden = false; } }
  function drop(r, i, quick) { // the ring goes: shaking first, then stone by stone
    if (quick) { r.state = 3; r.up.fill(false); scene.remove(r.whole); return; }
    if (r.state === 1) { r.state = 2; scene.remove(r.whole); r.parts = r.make().map((m, k) => { const g = new T.Group(); g.add(m); scene.add(g); return { g, at: now() + Math.random() * .7, v: 0, k, spin: rnd(2.5) }; }); quake = .5; tone(90, .6, 34, 'sine', .3); }
  }
  function restart() { for (const r of rings) if (r.r1) { r.parts?.forEach(o => scene.remove(o.g)); r.parts = null; r.up.fill(true); r.state = 0; r.whole.position.set(0, 0, 0); scene.add(r.whole); } for (const p of beans.values()) { Object.assign(p, { out: false, outAt: 0, falls: 0, pushes: 0 }); p.b.collisionResponse = true; back(p); } outs = 0; winner = null; over = half = false; begun = true; t = -4; }
  if (!show) { const b = document.createElement('button'); b.id = 'go'; b.textContent = '▶ 开始（两分钟）'; b.className = 'on'; b.onclick = () => { b.blur(); b.hidden = true; restart(); }; $('#bar').prepend(b); $('#reset').hidden = true; }
  const music = beat(() => kit.show && !(kit.show.tune && kit.show.tune()) ? kit.show.sound() : null);

  return {
    join(p) { const w = p.was || {}; Object.assign(p, { in3: true, out: false, falls: w.falls || 0, pushes: w.pushes || 0, wet: 0, reach: 0 }); label(p, 'hit'); if (w.outAt) { p.outAt = w.outAt; outs = Math.max(outs, w.outAt); float(p); } else if (show && t > HALF && !w.on) { p.in3 = false; float(p); } else back(p, 5 + Math.random() * 3); if (p.out) p.b.position.set(rnd(16), SEA, 14 + Math.random() * 3); },
    leave() { }, open: b => b.y < 0 || !near(b.x, b.z),
    pre() {
      if (!over) fists.pre(); const e = edge(); for (const p of beans.values()) {
        const q = p.b.position, v = p.b.velocity;
        if (p.out || p.wet) { // in the water: a slow swim around the island
          const i = p.in, y = SEA + .25 + Math.sin(now() * 2.2 + p.tone) * .09; v.x += (i.x * 3 - v.x) * .06; v.z += (i.y * 3 - v.z) * .06; if (q.y > y + .4) { v.y = Math.min(v.y, 0); } else { v.y = G * STEP + (y - q.y) * 4; p.ground = now(); p.air = false; if (now() - p.jump < .2) { v.y = 6; p.jump = -9; } } const z = q.z - SHIFT, d = Math.hypot(q.x, z), lo = e + 1.9, hi = e + 5; if (p.out && (d > hi || d < lo)) { const k = 1 + ((d > hi ? hi : lo) / (d || 1) - 1) * .12; q.x = q.x * k + (d < .1 ? .3 : 0); q.z = z * k + SHIFT; } if (p.wet && now() > p.wet) { back(p); pop(500, .15); } continue;
        }
        if (p.held) { p.air = true; continue; }
        if (q.y <= R + .02 && q.y > -.3 && v.y <= .5 && near(q.x, q.z)) { if (p.air && now() - p.ground > .12) { const f = Math.min(9, p.fall || 0); p.sv = -f * .9; if (f > 5) puff(q, 6); } p.air = false; p.fly = false; q.y = R; v.y = G * STEP; p.ground = now(); }
        else if (q.y < -.2 && q.y > -1.6) { const d = Math.hypot(q.x, q.z), m = e + R + .1; if (d < m && d > .1 && near(q.x, q.z)) { q.x *= m / d; q.z *= m / d; } }
      }
    },
    post() { fists.post(); for (const p of [...beans.values()]) if (!p.out && !p.wet && p.b.position.y < SEA + .4) fell(p); },
    think(p) { // a pretend player: stays away from the edge and pushes whoever stands further out
      if (p.out || p.wet || now() < (p.next || 0)) return; p.next = now() + .12 + Math.random() * .3; const q = p.b.position, r = Math.hypot(q.x, q.z), e = edge(), soon = rings.find(o => o.state === 1), safe = (soon ? soon.r1 : e) - 1.1, m = { h: 1, j: p.in.j }; let x, z, close = null;
      if (p.hug && p.lifted) { x = q.x; z = q.z; if (r > e - 2.2) p.keep = 1; } else if (r > safe) { x = -q.x; z = -q.z; } else { let best = null, bd = 99; for (const o of beans.values()) if (o !== p && !o.out && !o.wet) { const d = Math.hypot(o.b.position.x - q.x, o.b.position.z - q.z) - (Math.hypot(o.b.position.x, o.b.position.z) > r ? 1.5 : 0); if (d < bd) { bd = d; best = o; } } if (best && Math.random() < .8) { x = best.b.position.x - q.x; z = best.b.position.z - q.z; close = { o: best, d: Math.hypot(x, z) }; } else { x = rnd(2); z = rnd(2); } }
      const l = Math.hypot(x, z) || 1, k = .55 + Math.random() * .4; m.x = x / l * k; m.y = z / l * k; if (Math.random() < .04) m.j = (m.j || 0) + 1; fists.think(p, m, close, .42); kit.push(p, m); p.in.a = m.a;
    },
    frame(dt) {
      if (show) { const s = show.time() - LEAD; t = s < t - 2 ? s : Math.max(t, s); if (!show.ready3) { show.ready3 = true; rings.forEach((r, i) => { if (r.r1 && t > DROP[i]) drop(r, i, true); }); half = t > HALF; } } else if (begun && !over) t += dt; else if (!begun) t = -LEAD;
      if (!over) rings.forEach((r, i) => { if (!r.r1) return; if (!r.state && t > DROP[i] - WARN) { r.state = 1; r.beep = 0; } if (r.state === 1) { const u = t - DROP[i] + WARN; r.whole.position.set(rnd(.09), rnd(.08), rnd(.09)); const on = Math.sin(u * (8 + u * 5)) > 0; r.whole.children[0].material = on ? red : r.mat || (r.mat = r.whole.children[0].material); if (Math.floor(u * 2) !== r.beep) { r.beep = Math.floor(u * 2); tone(880, .07, 880, 'square', .035); } if (t > DROP[i]) drop(r, i); } });
      for (const r of rings) if (r.parts) { let left = 0; for (const o of r.parts) if (o.g) { if (now() > o.at) { r.up[o.k] = false; o.v += 26 * dt; o.g.position.y -= o.v * dt; o.g.rotation.z += o.spin * dt * .3; if (o.g.position.y < SEA - 3) { scene.remove(o.g); o.g = null; continue; } } left++; } if (!left) { r.parts = null; r.state = 3; } }
      if (begun && !half && t > HALF) { half = true; shout('掉下去就出局！'); fanfare(); }
      if (begun && !over && t >= LONG) end(); if (begun && !over && t > HALF && players().length > 1 && alive().length <= 1) end();
      const sec = Math.ceil(t < 0 ? -t : LONG - t), a = alive().length; if (sec !== wasSec) { wasSec = sec; if (begun && t < 0 && sec <= 3) { shout(String(sec)); tone(520, .12, 520, 'square', .07); } if (begun && t >= 0 && t < 1) { shout('开始！'); tone(784, .35, 784, 'square', .08); } }
      text(hud.children[0], !begun ? '准备' : t < 0 ? '试玩' : Math.floor(Math.max(0, sec) / 60) + ':' + String(Math.max(0, sec) % 60).padStart(2, '0')); hud.children[0].classList.toggle('hot', t > LONG - 15); text(hud.children[1], '台上 ' + a + ' 人');
      text(banner, over ? '' : t < 0 ? '轻点＝打，按住＝抓人，放手＝丢出去' : t < 9 ? '现在掉下去，还会回来' : t > HALF && t < HALF + 6 ? '最后一个站着的人赢' : ''); if (!show || !show.paused()) music(over || !begun ? 0 : t < 0 ? 104 : t < HALF ? 118 : 132 + Math.max(0, t - 90), .8, t > HALF);
      let k = 0; for (const p of beans.values()) { if (p.out || p.wet) { const q = p.b.interpolatedPosition; if (q.y < SEA + 1.2) buoys.setMatrixAt(k++, mm.makeTranslation(q.x, q.y - .05, q.z)); } } buoys.count = k; buoys.instanceMatrix.needsUpdate = true;
      light(); foam.forEach((m, i) => m.scale.setScalar(1 + Math.sin(now() * .9 + i) * .03)); quake = Math.max(0, quake - dt);
      if (show && now() - (this.told || 0) > 1 && dirty) { this.told = now(); dirty = 0; show.save([...beans.values()].filter(p => p.in3).map(p => ({ key: p.id, falls: p.falls, pushes: p.pushes, outAt: p.outAt || 0, on: 1 }))); }
    },
    camera(cam, dt) { this.far = view * 1.006; const e = edge(), want = Math.max(20, (e * 2 + 11) / (.573 * Math.min(1.78, cam.aspect)) + 4); view = ease(view, want, 1.2, dt); const s = quake * .5; const w = over && winner && beans.has(winner.id) ? winner.b.interpolatedPosition : null; near1 = ease(near1, w ? 1 : 0, 2, dt); if (w) { spot.x = w.x; spot.z = w.z; } const d = view + (13 - view) * near1; cam.position.set(rnd(s) + spot.x * near1, d * .66 + rnd(s) - near1 * 3, d * .76 + spot.z * near1); cam.lookAt(spot.x * near1, .3 + near1 * .6, -.2 + (spot.z + .2) * near1); },
    result: score, get t() { return t; }, set t(v) { t = v; }, edge, restart, get over() { return over; }, get outs() { return outs; }
  };
}

