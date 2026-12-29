// Hands, the same in the hall, on the island and on the obstacle course. One button: a tap hits (three hits and you see stars), holding it grabs whoever or whatever is in front,
// letting go throws. Jump while holding somebody: up over the head. Who is held presses fast to get free, or is free by himself after a while.
// Things to play with (only where the floor is real, so only in the hall): a big soft hammer, cream pies, water balloons.
export function hands(kit, { power = 1, rest = .5 } = {}) {
  const { T, P, R, G, STEP, beans, toys, spark, rnd, stars, thud, tone, pop, send, label, ease, toy, box, world, at, many, loose } = kit, now = () => kit.now, HOLD = 3.4;
  const free = p => !p.out && !p.wet, buzz = p => send({ t: 'buzz', p: p.id }), way = p => { const i = p.in, m = Math.hypot(i.x, i.y); if (m > .3) p.yaw = Math.atan2(i.x, i.y); return [Math.sin(p.yaw), Math.cos(p.yaw)]; };
  const blame = (o, p) => { o.by = p; o.byAt = now(); };
  function join(p) { Object.assign(p, { hug: null, held: null, item: null, arm: null, up: 0, lifted: false, ko: 0, lie: 0, hits: 0, hitAt: -9, wig: 0, free: 0, press: 0, grab: false, reach: 0, swing: 9, cream: 0, slow: 1 }); }
  function let_go(p) { // nobody holds anybody any more, no throw
    if (p.hug) { p.hug.held = null; p.hug = null; } if (p.held) { p.held.hold = null; p.held.slow = 1; p.held.lifted = false; p.held = null; }
    if (p.item) { const t = p.item; p.item = t.held = null; t.b.collisionResponse = true; if (t.b.world) t.b.wakeUp(); } if (p.arm) { p.arm.held = null; p.arm.b.collisionResponse = true; back(p.arm, 2); p.arm = null; } p.lifted = p.grab = false; p.press = 0; p.slow = 1;
  }
  function down(p, s) { p.ko = Math.max(p.ko, now() + s); p.hits = 0; if (p.hug || p.item || p.arm) let_go(p); }

  // ---------- a tap ----------
  function hit(p) {
    if (now() - (p.shoved ?? -9) < (p.arm ? .55 : rest) || now() < p.ko) return; const [fx, fz] = way(p), q = p.b.position, v = p.b.velocity, run = v.x * fx + v.z * fz > 4.6, big = !!p.arm; p.shoved = now(); p.reach = 1; if (big) p.swing = 0; else { v.x += fx * 4; v.z += fz * 4; }
    tone(big ? 150 : 240, .1, big ? 420 : 520, 'triangle', .07); let n = 0;
    for (const o of beans.values()) {
      if (o === p || !free(o) || o.held === p || now() < (o.safe || 0) || now() - (o.shook ?? -9) < .3) continue; const dx = o.b.position.x - q.x, dz = o.b.position.z - q.z, d = Math.hypot(dx, dz) || .01; if (d > (big ? 2.7 : 2.05) || Math.abs(o.b.position.y - q.y) > 1.5 || (dx * fx + dz * fz) / d < (big ? 0 : .35)) continue;
      let x = fx * .65 + dx / d * .35, z = fz * .65 + dz / d * .35; const l = Math.hypot(x, z) || 1; o.hits = now() - o.hitAt < 4 ? o.hits + 1 : 1; o.hitAt = now(); const out = big || o.hits >= 3, F = (big ? 13 : run ? 9.6 : out ? 8 : 6) * power * (1.12 - d * .1);
      if (o.held) let_go(o); if (o.hug) let_go(o); o.b.velocity.set(x / l * F, big ? 7.5 : out ? 5.6 : 3.9, z / l * F); o.stop = now() + (run ? .42 : .3); o.shook = o.hit = now(); blame(o, p); o.sv = -6; o.air = o.fly = true; stars(q, o.b.position); buzz(o); if (out) down(o, big ? 1.1 : 1.5); n++;
    }
    for (const t of toys) if (!t.held) { const dx = t.b.position.x - q.x, dz = t.b.position.z - q.z, d = Math.hypot(dx, dz) || .01; if (d < 2 && (dx * fx + dz * fz) / d > .3) { const f = big ? 13 : 7; t.b.wakeUp(); t.b.velocity.set(t.b.velocity.x + fx * f, t.b.velocity.y + f * .5, t.b.velocity.z + fz * f); t.b.angularVelocity.set(rnd(9), rnd(9), rnd(9)); n++; } }
    if (n) { thud(big ? 12 : 8); buzz(p); } if (big && ++p.arm.used >= 7) { const t = p.arm; p.arm = null; t.held = null; back(t, 5); pop(200, .2, 90); }
  }

  // ---------- holding the button ----------
  function reach(p) {
    const q = p.b.position, fx = Math.sin(p.yaw), fz = Math.cos(p.yaw); let best = null, bd = 9; const see = (o, x, y, z, far, bonus) => { const dx = x - q.x, dz = z - q.z, d = Math.hypot(dx, dz) || .01; if (d > far || Math.abs(y - q.y) > 1.5 || d > .95 && (dx * fx + dz * fz) / d < .3) return; if (d - bonus < bd) { bd = d - bonus; best = o; } };
    for (const o of beans.values()) if (o !== p && free(o) && !o.held && o !== p.held && now() > o.free && now() > (o.safe || 0)) see(o, o.b.position.x, o.b.position.y, o.b.position.z, 1.75, .25);
    for (const t of toys) if (!t.held && !t.gone && !(t.ball > 1) && now() > (t.lock || 0)) see(t, t.b.position.x, t.b.position.y, t.b.position.z, 1.25 + (t.size || .5), t.kind ? .5 : 0);
    if (!best) return; p.grab = false; buzz(p); p.reach = 1; pop(430, .08);
    if (best.b.toy) { const t = best; t.held = p; t.shot = null; t.b.collisionResponse = false; t.b.wakeUp(); if (t.kind === 'hammer') { p.arm = t; t.used = 0; p.press = 0; } else { p.item = t; p.lifted = true; p.slow = .85; } return; }
    const o = best; let_go(o); p.hug = o; o.held = p; o.wig = 0; o.heldAt = now(); o.jumped = o.jump; o.act = 0; p.lifted = false; p.slow = .62; o.sv = 5; blame(o, p); buzz(o); thud(5);
  }
  function toss(p) { // let go of the button: it flies
    const [fx, fz] = way(p), v = p.b.velocity, q = p.b.position; p.press = 0; p.reach = 1; p.shoved = now(); p.slow = 1;
    if (p.hug) { const o = p.hug, up = p.lifted, F = (up ? 12.5 : 8.8) * power; o.held = p.hug = null; p.lifted = false; o.b.velocity.set(fx * F + v.x * .3, up ? 6.6 : 4.4, fz * F + v.z * .3); o.stop = now() + .5; o.free = now() + .8; o.hit = now(); blame(o, p); o.air = o.fly = true; o.sv = -5; if (up) o.ko = now() + 1; buzz(o); tone(260, .25, 700, 'triangle', .1); }
    else if (p.item) { const t = p.item, k = t.kind === 'pie' ? [16, 3] : t.kind === 'water' ? [13, 6] : [14, 4.5]; p.item = t.held = null; p.lifted = false; t.b.collisionResponse = true; t.b.position.set(q.x + fx * (.75 + (t.size || .5)), q.y + 1.05, q.z + fz * (.75 + (t.size || .5))); t.b.velocity.set(fx * k[0] + v.x * .4, k[1], fz * k[0] + v.z * .4); t.b.angularVelocity.set(fz * 6, 0, -fx * 6); if (t.kind === 'pie') { t.b.quaternion.setFromEuler(Math.PI / 2, 0, 0); t.b.angularVelocity.setZero(); } t.shot = { by: p, at: now() }; t.lock = now() + .25; tone(300, .2, 760, 'triangle', .09); }
  }

  // ---------- 60 times a second ----------
  function pre() {
    for (const p of beans.values()) {
      if (!free(p)) { if (p.hug || p.held || p.item || p.arm) let_go(p); p.act = 0; p.press = 0; p.grab = false; continue; }
      const q = p.b.position, i = p.in, quiet = p.kind === 'phone' && performance.now() - i.at > 1500, on = i.g && !quiet; let tap = 0;
      if (p.act) { if (on) { p.press = now(); tap = p.act - 1; } else tap = p.act; p.act = 0; if (p.held) { p.wig += .17 * (tap + (on ? 1 : 0)); p.sv = 4; tap = 0; p.press = 0; } }
      if (p.held) { // press to get free
        const h = p.held; if (p.jump > p.jumped) { p.jumped = p.jump; p.wig += .17; p.sv = 5; } p.jump = -9; p.wig = Math.max(0, p.wig - STEP * .1); if (!beans.has(h.id) || !free(h)) let_go(p);
        else if (p.wig >= 1 || now() - p.heldAt > HOLD) { const dx = q.x - h.b.position.x, dz = q.z - h.b.position.z, l = Math.hypot(dx, dz) || 1; let_go(p); p.free = now() + 1.6; p.b.velocity.set(dx / l * 5, 6, dz / l * 5); p.air = p.fly = true; h.stop = now() + .5; h.hit = now(); h.sv = -5; h.b.velocity.x -= dx / l * 4; h.b.velocity.z -= dz / l * 4; stars(q, h.b.position); pop(520, .14); buzz(h); }
        label(p, 'free'); continue;
      }
      if (now() < p.ko) { p.press = 0; p.grab = false; label(p, 'rest'); if (Math.random() < .12) spark({ x: q.x + rnd(.7), y: q.y + .9, z: q.z + rnd(.7) }, rnd(1.5), 1.2, rnd(1.5), .5, .8, '#ffda40', 0); continue; }
      if (p.hug || p.item) {
        if (!on) { if (quiet) let_go(p); else toss(p); }
        else if (p.hug && !p.lifted && now() - p.jump < .14) { p.lifted = true; p.jump = -9; p.sv = 6; pop(360, .12); }
      } else {
        if (p.press && !on) { if (now() - p.press < .3) tap++; p.press = 0; p.grab = false; } else if (p.press && now() - p.press > (p.arm ? 9 : .17)) { p.grab = true; reach(p); if (p.grab && now() - p.press > 2.5) { p.press = 0; p.grab = false; } }
        if (p.arm && p.press) { p.press = 0; tap++; } if (tap) hit(p);
      }
      p.up = Math.max(0, Math.min(1, p.up + (p.lifted ? 7 : -7) * STEP)); const o = p.hug;
      if (o) { // the one who is held hangs in front, or lies over the head
        const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), u = p.up, far = 1.02 - u * .95, v = o.b.velocity, a = o.b.position, k = 17; let x = (q.x + fx * far - a.x) * k, y = (q.y + .1 + u * 1.62 - a.y) * k, z = (q.z + fz * far - a.z) * k; const l = Math.hypot(x, y, z), m = l > 17 ? 17 / l : 1;
        v.set(x * m + p.b.velocity.x, y * m + G * STEP, z * m + p.b.velocity.z); o.yaw = p.yaw + (u > .5 ? Math.PI / 2 : Math.PI); o.ground = now(); if (!u) { p.b.velocity.x += o.in.x * 13 * STEP; p.b.velocity.z += o.in.y * 13 * STEP; } if (Math.hypot(a.x - q.x, a.z - q.z) > 3) let_go(p);
      }
      const t = p.item; if (t) { t.b.position.set(q.x, q.y + 1.5 + (t.size || .5), q.z); t.b.velocity.set(0, 0, 0); t.b.angularVelocity.setZero(); t.b.wakeUp(); }
      if (p.arm) { p.arm.b.position.set(q.x, q.y + 1.2, q.z); p.arm.b.velocity.setZero(); p.arm.b.angularVelocity.setZero(); p.arm.b.wakeUp(); }
      label(p, o ? p.lifted ? 'fling' : 'toss' : t ? 'fling' : p.arm ? 'swing' : now() - (p.shoved ?? -9) < rest && rest > .7 ? 'rest' : 'hit');
    }
    for (const t of toys) if (t.gone && now() > t.gone) { t.gone = 0; place(t); }
  }
  function frame(dt) { // the picture of what is carried
    for (const p of beans.values()) { p.reach = p.grab || p.hug && !p.lifted ? 1 : Math.max(0, (p.reach || 0) - dt * 4); p.lie = ease(p.lie || 0, now() < p.ko || p.held && p.held.up > .5 ? 1 : 0, 12, dt); p.swing += dt; }
    for (const t of toys) { t.view.visible = !t.gone; const p = t.held; if (!p) continue; const q = p.b.interpolatedPosition;
      if (t.kind === 'hammer') { const s = p.swing < .3 ? Math.sin(p.swing / .3 * Math.PI) * 1.75 : 0; t.view.rotation.set(0, 0, 0); t.view.quaternion.setFromEuler(E.set(.35 + s, p.yaw, 0, 'YXZ')); V.set(.62, .55, .2).applyAxisAngle(Y, p.yaw); t.view.position.set(q.x + V.x, q.y + V.y - .35, q.z + V.z); V.set(0, .75, 0).applyQuaternion(t.view.quaternion); t.view.position.add(V); }
      else { t.view.position.set(q.x, q.y + 1.5 + (t.size || .5) + Math.sin(p.phase * 2) * .04, q.z); t.view.rotation.set(0, p.yaw, 0); } }
  }
  const E = new T.Euler(), V = new T.Vector3(), Y = new T.Vector3(0, 1, 0);

  // ---------- things ----------
  const bursts = [];
  function place(t) { let x, z, k = 0; do { x = rnd(20); z = rnd(12) + .5; } while (++k < 12 && [...beans.values()].some(p => Math.hypot(p.b.position.x - x, p.b.position.z - z) < 1.6)); t.home = [x, 5, z, 0]; t.shot = null; t.held = null; t.b.collisionResponse = true; t.b.position.set(x, 5, z); t.b.quaternion.set(0, 0, 0, 1); t.b.velocity.setZero(); t.b.angularVelocity.setZero(); t.b.previousPosition.copy(t.b.position); t.b.interpolatedPosition.copy(t.b.position); t.b.updateAABB(); t.b.wakeUp(); }
  function back(t, s) { t.shot = null; t.held = null; t.gone = now() + s; t.b.position.set(0, -40, 0); t.b.velocity.setZero(); t.b.previousPosition.copy(t.b.position); t.b.interpolatedPosition.copy(t.b.position); t.b.collisionResponse = false; }
  function things() { // hammers, pies, balloons
    const make = (kind, size, parts, mass, view, n, o) => { for (let i = 0; i < n; i++) { const t = loose(parts, mass, 0, 5, 0, { view: view(i), ...o }); t.kind = kind; t.size = size; t.b.addEventListener('collide', e => { if (t.shot && kind !== 'hammer' && e.body.bean !== t.shot.by) bursts.push([t, e.body.bean]); }); place(t); } };
    const c = (a, b, h, k) => new T.CylinderGeometry(a, b, h, k); make('hammer', .5, [[.16, 1.5, .16, 0, -.1], [.75, .7, 1.15, 0, .75]], .5, i => { const head = c(.42, .42, 1.2, 20); head.rotateX(Math.PI / 2); const rim = c(.47, .47, .16, 20); rim.rotateX(Math.PI / 2); return many(at(toy(c(.09, .11, 1.5, 10), '#fffaf0', .03), 0, -.1), at(toy(head, i ? '#4aa8ff' : '#ff644d', .045), 0, .75), at(toy(rim, '#ffda40', .035), 0, .75, .56), at(toy(rim, '#ffda40', .035), 0, .75, -.56)); }, 2);
    const cream = new T.IcosahedronGeometry(.19, 1); make('pie', .3, [[.8, .24, .8]], .35, () => many(toy(c(.46, .36, .22, 18), '#e2a35c', .035), at(toy(c(.4, .42, .12, 18), '#fffaf0', 0), 0, .14), ...[0, 1, 2, 3, 4].map(k => at(toy(cream, '#fffef9', .02), Math.cos(k * 1.257) * .24, .24, Math.sin(k * 1.257) * .24)), at(toy(new T.SphereGeometry(.1, 10, 8), '#ff3d5e', .02), 0, .4)), 4);
    make('water', .36, [], .4, i => many(toy(new T.SphereGeometry(.36, 18, 14), ['#38b6ff', '#8f7bff', '#23d0b4'][i % 3], .035), at(toy(new T.ConeGeometry(.1, .16, 8), ['#38b6ff', '#8f7bff', '#23d0b4'][i % 3], .02), 0, .4)), 3, { ball: .36 });
  }
  function post() {
    for (const [t, o] of bursts) { if (!t.shot) continue; const q = t.b.position, by = t.shot.by;
      if (t.kind === 'pie') { if (o && free(o)) { o.cream = now() + 5; o.b.velocity.x += t.b.velocity.x * .35; o.b.velocity.z += t.b.velocity.z * .35; o.b.velocity.y += 3; o.hit = now(); o.sv = -7; blame(o, by); buzz(o); } for (let i = 0; i < 16; i++) spark(q, rnd(7), 2 + Math.random() * 4, rnd(7), .7, 1.5, i % 4 ? '#fffef9' : '#e2a35c', 13); tone(210, .16, 70, 'sine', .2); back(t, 5); }
      else if (t.kind === 'water') { for (let i = 0; i < 34; i++) spark(q, rnd(13), 3 + Math.random() * 6, rnd(13), .8, 1.4, i % 3 ? '#6fd0ff' : '#ffffff', 15); for (const p of beans.values()) { const dx = p.b.position.x - q.x, dz = p.b.position.z - q.z, d = Math.hypot(dx, dz) || .01; if (d < 2.7 && free(p) && p !== by) { let_go(p); const F = 9 * (1.2 - d / 2.7); p.b.velocity.set(dx / d * F, 5, dz / d * F); p.stop = now() + .35; p.hit = now(); p.sv = -5; blame(p, by); buzz(p); } } tone(900, .22, 200, 'sine', .14); back(t, 5); }
      else { if (o && free(o)) { const v = t.b.velocity, l = Math.hypot(v.x, v.z) || 1; if (now() - (o.shook ?? -9) > .3 && now() - t.shot.at < 1.6) { o.shook = o.hit = now(); o.b.velocity.set(v.x / l * 7, 4.5, v.z / l * 7); o.stop = now() + .35; o.sv = -6; blame(o, by); stars(q, o.b.position); buzz(o); if (t.b.mass > 2) down(o, 1.2); thud(9); } } t.shot = null; } }
    bursts.length = 0;
  }
  for (const t of toys) { if (!t.size) { let r = t.ball || 0; if (!r) for (const s of t.b.shapes) r = Math.max(r, s.halfExtents ? s.halfExtents.y : .5); t.size = Math.min(1.35, r); } t.b.addEventListener('collide', e => { if (t.shot && e.body.bean && e.body.bean !== t.shot.by) bursts.push([t, e.body.bean]); }); }

  // ---------- a pretend player: { x, y, act } on top of where it wants to go ----------
  function think(p, m, near, mood = .5) { // m: what it is about to send; near: the closest person { o, d } or null
    const i = p.in; m.a = i.a || 0; m.h = (m.h ? 1 : 0) | (i.g ? 2 : 0); if (p.held) { m.a++; m.h &= 1; if (Math.random() < .4) m.j = (i.j || 0) + 1; return; }
    if (p.hug || p.item) { p.keep = p.keep || now() + .7 + Math.random() * 1.6; m.h |= 2; if (p.hug && !p.lifted && Math.random() < .25) m.j = (i.j || 0) + 1; if (now() > p.keep) { m.h &= 1; p.keep = 0; } return; }
    p.keep = 0; if (i.g) { if (now() > (p.tired || 0)) m.h &= 1; return; } if (near && near.d < 1.9 && Math.random() < mood || p.want && Math.random() < .6) { m.a++; if (Math.random() < .5 || p.want) { m.h |= 2; p.tired = now() + 1; } else m.h &= 1; }
  }
  return { join, pre, post, frame, let_go, down, things, think, hit, toss, buzz, blame };
}
