// The race in 3D, only the picture: a road over a bay in the evening, karts with faces, a camera that keeps everybody in view.
// It knows nothing about points. Whoever uses it calls paint(g, o) every frame: g = the state of the race (t, cars with seat, color, name, face, position, rank, locked, power, tier),
// o = { mode: wait | lap | count | run | end, count, hits }. The same shape as the flat picture of the show, so one can take the place of the other.
// Nothing is copied from another game: every shape, colour and picture is made here. No lamp is a real light (the same idea as night.js), so a laptop can draw it.
import * as T from 'three';
import { glow } from '/3d/glow.js?v=1';
import { stand3d } from '/3d/stand.js?v=1';

const TAU = Math.PI * 2, INK = '#1b1230', V = 30, ROAD = 8.6, LANES = 6, LANE = 2.72, SEA = -1.5, CAR = 3.95; // V: metres per second of the middle of the field
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, soft = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, near = (k, dt) => 1 - Math.exp(-k * dt);
const LEVELS = [[1, true], [.8, true], [.8, false], [.6, false], [.45, false]]; // dots, shadows

export function race3d(box, R, opt = {}) {
  let seed = 7; const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const k = seed / 2147483647; return b === undefined ? k * a : a + (b - a) * k; }, one = l => l[Math.floor(rnd() * l.length)];
  box.insertAdjacentHTML('beforeend', HUD); const root = box.lastElementChild, $ = s => root.querySelector(s), canvas = $('canvas');
  if (!document.getElementById('r3css')) { const s = document.createElement('style'); s.id = 'r3css'; s.textContent = CSS; document.head.append(s); }

  // ---------- picture ----------
  const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const CHIP = (() => { try { const g = gl.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''); } catch { return ''; } })();
  const WEAK = matchMedia('(pointer: coarse)').matches || /Intel|Radeon(\(TM\))? (Graphics|Vega|\d{3}M\b)|Basic Render|SwiftShader|llvmpipe/i.test(CHIP);
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(46, 16 / 9, .5, 700); scene.background = new T.Color('#1a1150'); scene.fog = new T.Fog('#1a1150', 60, 240);
  scene.add(new T.HemisphereLight('#a99cff', '#6a4ac0', 1.25)); const sun = new T.DirectionalLight('#efe4ff', 1.9); sun.castShadow = true; sun.shadow.mapSize.setScalar(WEAK ? 1024 : 2048); sun.shadow.bias = -.0008; sun.shadow.normalBias = .04;
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 90 }); scene.add(sun, sun.target);
  const steps = new T.DataTexture(new Uint8Array([120, 190, 255]), 3, 1, T.RedFormat); steps.minFilter = steps.magFilter = T.NearestFilter; steps.needsUpdate = true;
  const toon = new T.MeshToonMaterial({ vertexColors: true, gradientMap: steps }), ink = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
  const draw = (w, h, f, repeat) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };

  // ---------- the way: one long road, a real bend for every corner ----------
  const DS = 2, FIRST = -110, LAST = V * R.DUR + 260, N = Math.ceil((LAST - FIRST) / DS) + 1, X = new Float32Array(N), Y = new Float32Array(N), Z = new Float32Array(N), H = new Float32Array(N), K = new Float32Array(N);
  const corners = Array.from({ length: R.CORNERS }, (_, k) => { const s = R.section(k * R.LEN + .01), a = k * R.LEN + s.start, dir = k % 2 ? -1 : 1; return { k, from: V * a, to: V * (a + s.open), mid: V * (a + s.open / 2), half: V * s.p, dir, turn: dir * (.42 + .2 * Math.abs(Math.sin(k * 2.4 + .6))) }; });
  { const bend = 1.72 * V, h = s => { let a = .34 * Math.sin(s * .0017), was = -corners[0].turn * .35; a += was; for (const c of corners) { const k = (s - c.mid - .32 * V) / bend + .5; if (k <= 0) break; a += (c.turn - was) * soft(k); was = c.turn; } return a; };
    let x = 0, z = 0; for (let i = 0; i < N; i++) { const s = FIRST + i * DS; H[i] = h(s); x += Math.sin(H[i]) * DS; z -= Math.cos(H[i]) * DS; X[i] = x; Z[i] = z; Y[i] = 1.35 + .75 * Math.sin(s * .0115) + .55 * Math.sin(s * .027 + 1); }
    for (let i = 1; i < N - 1; i++) K[i] = (H[i + 1] - H[i - 1]) / (2 * DS); }
  const P = { x: 0, y: 0, z: 0, h: 0, b: 0, p: 0 }; // a point of the way: s along, l to the right
  function way(s, l = 0, up = 0, o = P) { const f = clamp((s - FIRST) / DS, 0, N - 1.001), i = Math.floor(f), k = f - i, h = mix(H[i], H[i + 1], k), b = clamp(mix(K[i], K[i + 1], k) * 3.4, -.13, .13); o.h = h; o.b = b; o.p = (Y[i + 1] - Y[i]) / DS; o.x = mix(X[i], X[i + 1], k) + Math.cos(h) * l; o.z = mix(Z[i], Z[i + 1], k) + Math.sin(h) * l; o.y = mix(Y[i], Y[i + 1], k) - l * b + up; return o; }
  function ribbon(s0, s1, list, { color, every = DS, uv } = {}) { // list: [side, up, colour, absolute height?]; a strip that follows the road
    const pos = [], col = [], tex = [], idx = [], n = Math.max(1, Math.ceil((s1 - s0) / every)), C = new T.Color(), m = list.length;
    for (let i = 0; i <= n; i++) { const s = mix(s0, s1, i / n); list.forEach(([l, up, c, abs], j) => { const q = way(s, typeof l === 'function' ? l(s) : l, up); pos.push(q.x, abs ? up : q.y, q.z); if (c) { C.set(c); col.push(C.r, C.g, C.b); } tex.push(j / (m - 1), s / (uv || 1)); if (i < n && j < m - 1) { const a = i * m + j; idx.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); } }); }
    if (color) { const p2 = [], c2 = [], t2 = []; for (let q = 0; q < idx.length; q++) { const v = idx[q], i = Math.floor(q / 6 / (m - 1)); p2.push(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); t2.push(tex[v * 2], tex[v * 2 + 1]); C.set(color(i)); c2.push(C.r, C.g, C.b); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p2, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c2, 3)); g.computeVertexNormals(); return g; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); if (col.length) g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(tex, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  const road = new T.MeshToonMaterial({ gradientMap: steps, map: draw(512, 256, (g, w, h) => {
    g.fillStyle = '#1b1a4e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.fillStyle = i % 2 ? '#22215c' : '#171544'; g.fillRect(Math.random() * w, Math.random() * h, 3, 7); }
    g.fillStyle = '#fff2d2'; g.fillRect(9, 0, 7, h); g.fillRect(w - 16, 0, 7, h); g.fillStyle = '#b9b2ea'; for (let i = 1; i < LANES; i++) g.fillRect(w / 2 + (i - LANES / 2) * LANE * w / ROAD / 2 - 2, 20, 4, h * .42);
  }, true) });
  const neon = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false }); // the edges of the road shine
  const wide = s => 17.5 + 2.2 * Math.sin(s * .05) + 1.4 * Math.sin(s * .13), chunks = [], CH = 120;
  for (let s = FIRST; s < LAST - 1; s += CH) {
    const e = Math.min(LAST - .5, s + CH), g = new T.Group(), add = (geo, mat, shade = true) => { const m = new T.Mesh(geo, mat); m.receiveShadow = shade; g.add(m); return m; };
    add(ribbon(s, e, [[-ROAD, 0], [0, 0], [ROAD, 0]], { uv: 11 }), road);
    for (const d of [-1, 1]) {
      const a = [[d * ROAD, .02], [d * (ROAD + .28), .17], [d * (ROAD + 1), .15], [d * (ROAD + 1.15), -.1]]; add(ribbon(s, e, d > 0 ? a : a.reverse(), { every: 3, color: i => i % 2 ? '#ff8a3c' : '#49dcff' }), neon, false);
      const b = [[d * (ROAD + 1), -.02, '#1d3a5c'], [d * 13.4, -.12, '#1a3054'], [x => d * (wide(x) - 1.7), -.5, '#4a2f6e'], [x => d * wide(x), SEA + .12, '#5a3a8a', true], [x => d * (wide(x) + 2.4), SEA - 1.4, '#241a55', true]]; add(ribbon(s, e, d > 0 ? b : b.reverse(), { every: 5 }), toon);
    }
    scene.add(g); chunks.push([s, e, g]);
  }
  const water = new T.Mesh(new T.PlaneGeometry(900, 900), new T.MeshBasicMaterial({ map: draw(512, 512, (g, w) => { g.fillStyle = '#150f45'; g.fillRect(0, 0, w, w); for (let i = 0; i < 90; i++) { const x = Math.random() * w, y = Math.random() * w, l = 14 + Math.random() * 40; g.fillStyle = ['#1f1a66', '#2a2380', '#120c3a', '#3a3aa0'][i % 4]; g.beginPath(); g.ellipse(x, y, l, 2.6, 0, 0, TAU); g.fill(); } }, true) }));
  water.rotation.x = -Math.PI / 2; water.position.y = SEA; water.material.map.repeat.set(26, 26); scene.add(water);
  // the sky with the moon, hills and the lights of a town far away; it goes along with the camera
  const sky = new T.Mesh(new T.CylinderGeometry(330, 330, 230, 40, 1, true), new T.MeshBasicMaterial({ side: T.BackSide, fog: false, depthWrite: false, map: draw(2048, 512, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h); [[0, '#07051a'], [.3, '#150d45'], [.46, '#2c1870'], [.55, '#4a2a9c'], [.6, '#3b5bd0'], [.62, '#1a1150'], [1, '#1a1150']].forEach(([k, c]) => s.addColorStop(k, c)); g.fillStyle = s; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,248,220,${.3 + Math.random() * .7})`; const r = Math.random() < .1 ? 2.2 : 1.1; g.beginPath(); g.arc(Math.random() * w, Math.random() * h * .42, r, 0, TAU); g.fill(); }
    for (const x of [560, 1584]) { const m = g.createRadialGradient(x, 170, 10, x, 170, 120); m.addColorStop(0, '#fff3cfcc'); m.addColorStop(.25, '#ffe0a855'); m.addColorStop(1, '#ffd08a00'); g.fillStyle = m; g.fillRect(x - 130, 40, 260, 260); g.fillStyle = '#fff6da'; g.beginPath(); g.arc(x, 170, 34, 0, TAU); g.fill(); g.fillStyle = '#f3dfb6'; for (const [a, b, r] of [[-10, -8, 7], [12, 6, 9], [-6, 14, 5]]) { g.beginPath(); g.arc(x + a, 170 + b, r, 0, TAU); g.fill(); } }
    for (const [c, y, a, f] of [['#5a3f94', 292, 34, .011], ['#463386', 304, 24, .023]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) { const u = x / w * TAU; g.lineTo(x, y - a * Math.abs(Math.sin(u * 5 + f * 90) * .7 + Math.sin(u * 11) * .3)); } g.lineTo(w, h); g.fill(); }
    for (let i = 0; i < 260; i++) { g.fillStyle = ['#ffd76a', '#ffb347', '#fff0b0'][i % 3]; const x = Math.random() * w, k = Math.random(); g.fillRect(x, 306 + k * 10, 2, 2); }
  }) })); sky.renderOrder = -5; sky.frustumCulled = false; scene.add(sky);

  // ---------- toy shapes: many small parts become one shape with colours and one ink line ----------
  const blocks = (w, h, d, r = .1) => { const b = Math.min(r, w / 3, h / 3, d / 3), x = w / 2 - b, y = h / 2 - b, s = new T.Shape([new T.Vector2(-x, -y), new T.Vector2(x, -y), new T.Vector2(x, y), new T.Vector2(-x, y)]), g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 1 }); g.center(); return g; };
  const at = (g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => ({ g: g.clone().applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz))), c });
  function weld(list, line = .05) {
    const pos = [], nor = [], col = [], out = [], C = new T.Color();
    for (const { g: g0, c } of list) {
      const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal, sum = {}; C.set(c); const key = i => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
      for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(C.r, C.g, C.b); const s = sum[key(i)] ||= [0, 0, 0]; s[0] += n.getX(i); s[1] += n.getY(i); s[2] += n.getZ(i); }
      if (line) for (let i = 0; i < p.count; i++) { const s = sum[key(i)], l = Math.hypot(...s) || 1; out.push(p.getX(i) + s[0] / l * line, p.getY(i) + s[1] / l * line, p.getZ(i) + s[2] / l * line); }
    }
    const make = (a, b, c) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); if (b) g.setAttribute('normal', new T.Float32BufferAttribute(b, 3)); if (c) g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g; };
    return { geo: make(pos, nor, col), ink: line ? make(out) : null };
  }
  const cyl = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n), cone = (r, h, n = 8) => new T.ConeGeometry(r, h, n), ball = (r, d = 1) => new T.IcosahedronGeometry(r, d), cube = (w, h, d) => new T.BoxGeometry(w, h, d);
  const many = (geo, mat, n, cast) => { const m = new T.InstancedMesh(geo, mat, n); m.count = 0; m.frustumCulled = false; m.castShadow = !!cast; m.receiveShadow = !!cast; scene.add(m); return m; };

  // ---------- what stands beside the road ----------
  const lit = '#ffd76a', leaf = i => at(new T.SphereGeometry(1, 6, 4), i % 2 ? '#4fa08f' : '#3d8c86', Math.sin(i * TAU / 7) * 1.35, 5.1 - (i % 2) * .15, Math.cos(i * TAU / 7) * 1.35, .5 * Math.cos(i * TAU / 7), 0, -.5 * Math.sin(i * TAU / 7), .34 + 1.15 * Math.abs(Math.sin(i * TAU / 7)), .13, .34 + 1.15 * Math.abs(Math.cos(i * TAU / 7)));
  const windows = (w, h, d, y, n, m) => { const l = []; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const x = (i - (n - 1) / 2) * w / n; if ((i * 7 + j * 5 + s) % 4) l.push(at(cube(w / n * .5, .62, .08), lit, x, y + j * 1.35, s * (d / 2 + .02))); if ((i + j) % 3) l.push(at(cube(.08, .62, d / n * .5), lit, s * (w / 2 + .02), y + j * 1.35, x * d / w)); } return l; };
  const arrow = d => { const l = [at(blocks(3.5, 1.9, .24, .1), '#2b2350', 0, 2.1, 0), at(cube(.18, 1.4, .18), '#2b2350', -1.1, .6, 0), at(cube(.18, 1.4, .18), '#2b2350', 1.1, .6, 0)]; for (const f of [-1, 1]) for (let i = -1; i < 2; i++) for (const u of [-1, 1]) l.push(at(cube(.3, .92, .06), '#ffcf3f', i * 1.05 + d * .02, 2.1 + u * .29, f * .15, 0, 0, u * d * .72)); return l; };
  const KIT = {
    palm: [weld([at(cyl(.2, .3, 2.6, 7), '#7d5570', .06, 1.2, 0, 0, 0, -.06), at(cyl(.15, .2, 2.7, 7), '#8a6078', .32, 3.7, 0, 0, 0, -.14), ...Array.from({ length: 7 }, (_, i) => leaf(i)).map(o => (o.g.translate(.5, 0, 0), o)), at(ball(.2, 0), '#c98a5a', .7, 4.85, .2), at(ball(.2, 0), '#c98a5a', .35, 4.8, -.2)]), 120],
    bush: [weld([at(ball(.95, 1), '#4b8a94', 0, .55, 0), at(ball(.65, 1), '#5b9b98', .85, .35, .2), at(ball(.6, 1), '#437f92', -.8, .32, -.1)]), 120],
    lamp: [weld([at(cyl(.09, .13, 4.6, 7), '#2f2a55', 0, 2.3, 0), at(cyl(.32, .38, .26, 8), '#2f2a55', 0, .1, 0), at(cyl(.3, .22, .62, 6), '#ffe39a', 0, 4.75, 0), at(cone(.46, .36, 6), '#2f2a55', 0, 5.22, 0)], .04), 60],
    house: [weld([at(blocks(4.6, 3.4, 4, .12), '#f2b4a4', 0, 1.6, 0), at(cone(3.7, 2.1, 4), '#a4508a', 0, 4.35, 0, 0, Math.PI / 4), at(cube(.95, 1.6, .1), '#5a3a6a', .9, .75, 2.04), at(cube(.6, 1.3, .6), '#c77a8a', -1.2, 4.6, .6), ...windows(4.6, 3.4, 4, 1.35, 3, 1).filter((_, i) => i % 5)]), 60],
    tower: [weld([at(blocks(3.7, 7.4, 3.7, .12), '#8f86cf', 0, 3.6, 0), at(blocks(4.1, .4, 4.1, .1), '#ffd1a0', 0, 7.45, 0), at(cone(1.1, 1.5, 6), '#d9628a', 0, 8.3, 0), ...windows(3.7, 7, 3.7, 1.4, 3, 4)]), 60],
    shop: [weld([at(blocks(5.4, 2.7, 3.4, .12), '#ffe0b0', 0, 1.3, 0), at(blocks(5.8, .4, 3.8, .1), '#5f56a8', 0, 2.85, 0), ...Array.from({ length: 6 }, (_, i) => at(cube(.92, .1, 1.3), i % 2 ? '#fff3da' : '#ff6a5a', (i - 2.5) * .92, 2.15, 2.2, .42)), at(cube(3.8, 1.05, .1), lit, 0, 1.15, 1.74)]), 60],
    boat: [weld([at(blocks(3.4, .8, 1.3, .2), '#c9566a', 0, .25, 0), at(cyl(.07, .07, 3.6, 6), '#3a2c55', .1, 2.1, 0), at(cone(1.35, 3, 3), '#fff0d8', -.35, 2.3, 0, 0, 0, 0, .7, 1, .12), at(cube(.5, .3, .02), '#ffcf3f', .35, 3.8, 0)]), 40],
    isle: [weld([at(ball(1, 2), '#4d8c94', 0, 0, 0, 0, 0, 0, 1, .34, 1), at(ball(1, 2), '#d3a08f', 0, -.1, 0, 0, 0, 0, 1.12, .2, 1.12)], .006), 60],
    rock: [weld([at(new T.DodecahedronGeometry(.8, 0), '#7a6fae', 0, .3, 0, .3, .4, 0), at(new T.DodecahedronGeometry(.5, 0), '#8a7fbe', .9, .15, .3)]), 90],
    left: [weld(arrow(-1), .035), 40], right: [weld(arrow(1), .035), 40],
    stud: [weld([at(cyl(.1, .13, .8, 6), '#2f2a55', 0, .4, 0)], .03), 180],
    light: [weld([at(cyl(1.7, 2.3, 10, 14), '#fff0dc', 0, 5, 0), at(cyl(2, 2.1, 1.6, 14), '#ff5a5a', 0, 3.2, 0), at(cyl(1.8, 1.9, 1.6, 14), '#ff5a5a', 0, 7, 0), at(cyl(2.3, 2.3, .4, 14), '#3a2c55', 0, 10.2, 0), at(cyl(1.2, 1.2, 1.9, 10), '#ffe88a', 0, 11.3, 0), at(cone(1.9, 1.7, 14), '#ff5a5a', 0, 13, 0)], .08), 8],
    wheel: [weld([at(new T.TorusGeometry(11, .3, 6, 40), '#ffb0c8', 0, 13.5, 0), at(new T.TorusGeometry(8.4, .18, 5, 32), '#c8b8ff', 0, 13.5, 0), ...Array.from({ length: 6 }, (_, i) => at(cube(22, .22, .22), '#e8d8ff', 0, 13.5, 0, 0, 0, i * Math.PI / 6)), at(cyl(1.1, 1.1, 1, 12), '#ff6a5a', 0, 13.5, 0, Math.PI / 2), ...[-1, 1].map(d => at(cube(.55, 15, .55), '#5a4a9a', d * 3.4, 6.6, d * .2, 0, 0, d * .26)), ...Array.from({ length: 12 }, (_, i) => at(blocks(1.7, 1.5, 1.3, .2), ['#ff6a5a', '#ffcf3f', '#4ac8d8', '#b78bff'][i % 4], Math.cos(i * TAU / 12) * 11, 12.5 + Math.sin(i * TAU / 12) * 11, 0))], .07), 8],
    stand: [weld([...Array.from({ length: 3 }, (_, i) => at(blocks(14, .8 + i * .9, 1.7, .08), ['#7b6fd0', '#6d62c4', '#5f56b4'][i], 0, (.8 + i * .9) / 2, -i * 1.7)), ...[-1, 1].map(d => at(cyl(.12, .12, 6, 6), '#2f2a55', d * 6.8, 3, -4.2)), at(blocks(14.6, .3, 5.4, .08), '#ff7a6a', 0, 6, -1.8, .1)], .05), 12]
  };
  const kinds = Object.fromEntries(Object.entries(KIT).map(([k, [s, n]]) => [k, { list: [], n, mesh: many(s.geo, toon, n, k !== 'isle' && k !== 'stud'), line: many(s.ink, ink, n) }])); kinds.isle.mesh.receiveShadow = true;
  const bulbs = [], glows = [], pools = [], fans = [], M = new T.Matrix4(), Q = new T.Quaternion(), S3 = new T.Vector3(), P3 = new T.Vector3(), UP = new T.Vector3(0, 1, 0), C3 = new T.Color();
  const free = (x, z, s, r) => { for (let i = Math.max(0, ((s - FIRST) / DS | 0) - 110); i < Math.min(N, ((s - FIRST) / DS | 0) + 110); i += 3) if ((X[i] - x) ** 2 + (Z[i] - z) ** 2 < r * r) return false; return true; };
  function put(kind, s, l, turn = 0, size = 1, y) { const q = way(s, l), r = Math.abs(l) > 12 ? ROAD + 3 + size * (kind === 'isle' ? 1.1 : 1.5) : 0; if (r && !free(q.x, q.z, s, r)) return null; const o = { s, x: q.x, y: y ?? q.y - .15, z: q.z, a: turn - q.h, k: size }; kinds[kind].list.push(o); return o; }
  const shine = (s, x, y, z, size, tint = '#ffd257') => glows.push({ s, x, y, z, size, tint }), bulb = (s, x, y, z, r = .13, size = 1.4, tint) => { bulbs.push({ s, x, y, z, r }); shine(s, x, y, z, size, tint); };
  const side = (s, l, d) => way(s, d * l);
  for (let s = FIRST + 20; s < LAST - 30; s += 7.5) for (const d of [-1, 1]) { const q = side(s, ROAD + 1.9, d), o = { s, x: q.x, y: q.y - .1, z: q.z, a: 0, k: 1 }; kinds.stud.list.push(o); bulb(s, o.x, o.y + .9, o.z, .17, 1.5, Math.round(s / 7.5) % 2 ? '#ffcf5a' : '#ff9a6a'); }
  for (let s = FIRST + 24, i = 0; s < LAST - 40; s += 34, i++) { const d = i % 2 ? 1 : -1, o = put('lamp', s, d * (ROAD + 3.1)); shine(s, o.x, o.y + 4.75, o.z, 4.6, '#ffca6a'); const q = side(s, ROAD - 1.6, d); pools.push({ s, x: q.x, y: q.y + .07, z: q.z, size: 13, tint: '#ffb95a' }); }
  for (const c of corners) for (let i = 0; i < 4; i++) { const s = c.mid - 14 + i * 9.5; put(c.dir > 0 ? 'right' : 'left', s, -c.dir * (ROAD + 3.4), 0, 1); }
  const seats = [-8, 14, V * R.DUR - 18, V * R.DUR + 8, V * R.DUR + 34];
  for (let s = FIRST + 10; s < LAST - 10; s += rnd(4, 9)) { if (seats.some(x => Math.abs(x - s) < 13)) continue; const d = one([-1, 1]), k = rnd(); put(k < .5 ? 'palm' : k < .84 ? 'bush' : 'rock', s, d * rnd(12.6, 15.2), rnd(TAU), rnd(.8, 1.25)); }
  for (let s = FIRST + 30, i = 0; s < LAST; s += rnd(26, 44), i++) { // islands with houses, boats between them
    const d = i % 2 ? 1 : -1, l = rnd(38, 66), r = rnd(11, 19), o = put('isle', s, d * l, 0, r, SEA); if (!o) { put('boat', s, d * rnd(24, 34), rnd(TAU), rnd(.9, 1.4), SEA); continue; }
    const top = (a, b) => SEA + .34 * r * Math.sqrt(Math.max(.05, 1 - (a * a + b * b) / r / r)) - .25;
    if (i % 9 === 4) { kinds.wheel.list.push({ s, x: o.x, y: top(0, 0), z: o.z, a: rnd(-.5, .5), k: 1 }); const a0 = kinds.wheel.list.at(-1).a; for (let j = 0; j < 30; j++) { const a = j * TAU / 30, u = Math.cos(a) * 11; shine(s, o.x + Math.cos(a0) * u, top(0, 0) + 13.5 + Math.sin(a) * 11, o.z - Math.sin(a0) * u, 2.4, ['#ffd257', '#ff8fb8', '#8fd8ff'][j % 3]); } continue; }
    if (i % 9 === 8) { kinds.light.list.push({ s, x: o.x, y: top(0, 0), z: o.z, a: 0, k: 1 }); shine(s, o.x, top(0, 0) + 11.3, o.z, 15, '#fff0a0'); continue; }
    for (let j = 0, n = 4 + rnd(4) | 0; j < n; j++) { const a = j * TAU / n + rnd(.5), q = r * rnd(.35, .72), x = Math.cos(a) * q, z = Math.sin(a) * q, k = one(['house', 'tower', 'shop', 'palm', 'house', 'tower']); kinds[k].list.push({ s, x: o.x + x, y: top(x, z), z: o.z + z, a: Math.round(rnd(4)) * Math.PI / 2 + rnd(.3), k: k === 'palm' ? 1.3 : rnd(.95, 1.35) }); if (k !== 'palm') shine(s, o.x + x, top(x, z) + 2.4, o.z + z, 8.5, '#ff9f50'); }
    glows.push({ s, x: o.x, y: SEA + .3, z: o.z, size: r * 2.6, tint: '#8a4a8a' });
  }
  for (let s = 40; s < LAST; s += rnd(30, 55)) { const q = way(s, one([-1, 1]) * rnd(26, 60)); bulb(s, q.x, rnd(9, 22), q.z, .34, 5, '#ff9a4a'); } // sky lanterns
  for (const s of seats) for (const d of [-1, 1]) { const q = side(s, 14.6, d), o = { s, x: q.x, y: q.y - .4, z: q.z, a: -q.h - d * Math.PI / 2, k: 1 }; kinds.stand.list.push(o); for (let i = 0; i < 3; i++) for (let j = 0; j < 11; j++) { const u = (j - 5) * 1.22, w = -i * 1.7; fans.push({ s, x: o.x + Math.cos(o.a) * u + Math.sin(o.a) * w, y: o.y + .8 + i * .9, z: o.z - Math.sin(o.a) * u + Math.cos(o.a) * w, k: rnd(TAU), c: one(['#ff644d', '#4aa8ff', '#ffc62e', '#3fcf9b', '#b78bff', '#ff8fc0', '#f4efe4']) }); } }
  for (const c of corners) for (let j = 0; j < 7; j++) { const q = way(c.mid + (j - 3) * 2.1 + 6, -c.dir * rnd(12.6, 14.4)); fans.push({ s: c.mid, x: q.x, y: q.y - .1, z: q.z, k: rnd(TAU), c: one(['#ff644d', '#4aa8ff', '#ffc62e', '#3fcf9b', '#b78bff', '#ff8fc0']) }); }
  for (const l of [...Object.values(kinds).map(k => k.list), bulbs, glows, pools, fans]) l.sort((a, b) => a.s - b.s);
  for (const k of Object.values(kinds)) for (const o of k.list) o.m = new T.Matrix4().compose(P3.set(o.x, o.y, o.z), Q.setFromAxisAngle(UP, o.a), S3.setScalar(o.k));
  const halo = draw(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [.1, .86], [.22, .5], [.42, .2], [.7, .05], [1, 0]].forEach(([k, a]) => r.addColorStop(k, `rgba(255,255,255,${a})`)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const bright = o => new T.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, ...o }), flat = new T.PlaneGeometry(1, 1); flat.rotateX(-Math.PI / 2);
  const balls = many(ball(1, 1), new T.MeshBasicMaterial({ color: '#fff2b8', fog: false }), 420), shines = many(new T.PlaneGeometry(1, 1), bright(), 620), spots = many(flat, bright({ opacity: .5 }), 40);
  const crowd = many(weld([at(new T.CapsuleGeometry(.36, .5, 3, 8), '#ffffff', 0, .6, 0), at(ball(.06, 0), '#1b1230', -.13, .95, -.33), at(ball(.06, 0), '#1b1230', .13, .95, -.33)], 0).geo, toon, 260), crowdInk = many(weld([at(new T.CapsuleGeometry(.36, .5, 3, 8), '#ffffff', 0, .6, 0)], .05).ink, ink, 260); shines.renderOrder = 6; spots.renderOrder = 2;
  const cut = (l, a, b) => { let i = 0, j = l.length; while (i < j) { const m = i + j >> 1; l[m].s < a ? i = m + 1 : j = m; } const from = i; while (i < l.length && l[i].s <= b) i++; return [from, i]; };
  let filled = -1e9, seen = [0, 0];
  function fill(s) { // only what is near is given to the graphics card
    filled = s; const a = s - 75, b = s + 285;
    for (const k of Object.values(kinds)) { const [i, j] = cut(k.list, a, b); let n = 0; for (let q = i; q < j && n < k.n; q++, n++) { k.mesh.setMatrixAt(n, k.list[q].m); k.line.setMatrixAt(n, k.list[q].m); } k.mesh.count = k.line.count = n; k.mesh.instanceMatrix.needsUpdate = k.line.instanceMatrix.needsUpdate = true; }
    { const [i, j] = cut(bulbs, a, b); let n = 0; for (let q = i; q < j && n < 420; q++, n++) { const o = bulbs[q]; balls.setMatrixAt(n, M.compose(P3.set(o.x, o.y, o.z), Q.identity(), S3.setScalar(o.r))); } balls.count = n; balls.instanceMatrix.needsUpdate = true; }
    { const [i, j] = cut(pools, a, b); let n = 0; for (let q = i; q < j && n < 40; q++, n++) { const o = pools[q]; spots.setMatrixAt(n, M.compose(P3.set(o.x, o.y, o.z), Q.identity(), S3.setScalar(o.size))); spots.setColorAt(n, C3.set(o.tint)); } spots.count = n; spots.instanceMatrix.needsUpdate = true; if (spots.instanceColor) spots.instanceColor.needsUpdate = true; }
    seen = cut(glows, a, b); for (const [f, e, g] of chunks) g.visible = e > a && f < b;
  }

  // ---------- the green light of every corner, painted on the road ----------
  const lamp = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const c of corners) {
    const w = ROAD - .35, half = Math.max(.45, c.half); c.zone = new T.Mesh(ribbon(c.from, c.to, [[-w, .05], [0, .05], [w, .05]], { every: 1.5 }), lamp('#ffb347', .3)); c.gold = new T.Mesh(ribbon(c.mid - half, c.mid + half, [[-w, .07], [0, .07], [w, .07]], { every: 1 }), lamp('#ffd93d', .5)); c.zone.renderOrder = 1; c.gold.renderOrder = 2;
    c.posts = [-1, 1].map(d => { const q = way(c.from, d * (ROAD + 2.4)); return [q.x, q.y, q.z]; }); scene.add(c.zone, c.gold);
  }
  const tower = weld([at(blocks(.9, 6.4, .9, .12), '#2b2350', 0, 3.1, 0), ...Array.from({ length: 5 }, (_, i) => at(cyl(.38, .38, .1, 12), '#0f0a24', 0, 1.3 + i * 1.12, .47, Math.PI / 2))]), towers = many(tower.geo, toon, 4, true), towerInk = many(tower.ink, ink, 4), eyes = many(new T.CircleGeometry(.36, 14), new T.MeshBasicMaterial({ fog: false }), 20);
  const board = draw(512, 64, (g, w, h) => { for (let i = 0; i < 32; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#fff6df' : '#1b1230'; g.fillRect(i * 16, j * 16, 16, 16); } });
  for (const s of [0, V * R.DUR]) { const m = new T.Mesh(ribbon(s + 5.5, s + 8.5, [[-ROAD + .3, .06], [0, .06], [ROAD - .3, .06]], { every: 1 }), new T.MeshBasicMaterial({ map: board, polygonOffset: true, polygonOffsetFactor: -2 })); const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, (i / 3 | 0) / (uv.count / 3 - 1)); scene.add(m); }
  { // the big gate at the start and at the finish
    const sign = (text, c) => draw(1024, 160, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let i = 0; i < 64; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#fff6df' : '#1b1230'; g.fillRect(i * 16, j * 11, 16, 11); g.fillRect(i * 16, h - 22 + j * 11, 16, 11); } g.fillStyle = '#fff6df'; g.strokeStyle = '#1b1230'; g.lineWidth = 16; g.lineJoin = 'round'; g.font = 'italic 900 92px Arial Black, Microsoft YaHei, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText(text, w / 2, h / 2 + 4); g.fillText(text, w / 2, h / 2 + 4); });
    for (const [s, text, c] of [[22, 'ADEN GP', '#ff5a4a'], [V * R.DUR + 24, '终点 FINISH', '#7b5cff']]) { const q = way(s), g = new T.Group(), k = weld([...[-1, 1].map(d => at(blocks(1.3, 12.4, 1.3, .15), '#5a4ab0', d * 11.4, 5.6, 0)), at(blocks(24.4, 3.7, 1, .15), '#2b2350', 0, 11.6, 0)], .07), a = new T.Mesh(k.geo, toon), f = new T.Mesh(new T.PlaneGeometry(23.4, 3.2), new T.MeshBasicMaterial({ map: sign(text, c), fog: false })); a.castShadow = true; f.position.set(0, 11.6, .54); g.add(a, new T.Mesh(k.ink, ink), f); g.position.set(q.x, q.y, q.z); g.rotation.y = -q.h; scene.add(g); for (let i = 0; i < 13; i++) { const u = (i - 6) * 1.9; shine(s, q.x + Math.cos(q.h) * u, q.y + 13.7, q.z + Math.sin(q.h) * u, 2.6, i % 2 ? '#ffd257' : '#ff8fb8'); } }
    glows.sort((a, b) => a.s - b.s);
  }

  // ---------- the karts ----------
  const MAX = 25, side2 = pts => { const g = new T.ExtrudeGeometry(new T.Shape(pts.map(p => new T.Vector2(...p))), { depth: .84, bevelThickness: .13, bevelSize: .1, bevelSegments: 2, curveSegments: 1 }); g.translate(0, 0, -.42); g.rotateY(Math.PI / 2); return g; }; // drawn from the side, nose to the front (-z)
  const body = weld([ // these parts take the colour of the kart
    at(side2([[-1.38, .36], [-1.42, .86], [-.82, 1], [-.56, .7], [.1, .64], [.4, .84], [1.2, .62], [1.66, .4], [1.6, .3], [-1.3, .28]]), '#ffffff'),
    ...[-1, 1].map(d => at(blocks(.5, .46, 1.5, .14), '#e6e6ee', d * .78, .46, .12)), at(blocks(2.3, .16, .62, .07), '#ffffff', 0, 1.5, 1.42), at(blocks(2.1, .14, .5, .06), '#ffffff', 0, .26, -1.72)]);
  const parts = weld([
    at(blocks(1.9, .2, 3, .08), '#241d44', 0, .22, 0), ...[-1, 1].map(d => at(cube(.12, .72, .3), '#241d44', d * .6, 1.14, 1.4)), ...[-1, 1].map(d => at(blocks(.12, .5, .72, .05), '#fff6df', d * 1.17, 1.52, 1.42)), ...[-1, 1].map(d => at(blocks(.12, .34, .56, .05), '#fff6df', d * 1.07, .34, -1.72)),
    at(cube(.34, .05, 1.0), '#fff6df', 0, .79, -.98, .23), at(cyl(.17, .2, .5, 10), '#8f8ab8', -.34, .5, 1.62, Math.PI / 2), at(cyl(.17, .2, .5, 10), '#8f8ab8', .34, .5, 1.62, Math.PI / 2), at(cube(.4, .13, .06), '#ff3b4a', -.66, .72, 1.53), at(cube(.4, .13, .06), '#ff3b4a', .66, .72, 1.53),
    at(new T.CapsuleGeometry(.36, .3, 3, 10), '#fff6df', 0, 1.02, .3), at(new T.TorusGeometry(.26, .06, 6, 14), '#241d44', 0, 1.02, -.28, -.5), ...[-1, 1].map(d => at(new T.CapsuleGeometry(.1, .42, 3, 6), '#fff6df', d * .34, 1.04, -.02, 1.25, d * .32))]);
  const tyre = weld([at(cyl(.46, .46, .44, 16), '#241d38', 0, 0, 0, 0, 0, Math.PI / 2), at(cyl(.26, .26, .46, 12), '#fff0cf', 0, 0, 0, 0, 0, Math.PI / 2), at(cube(.47, .1, .46), '#ff6a5a'), at(cube(.47, .46, .1), '#ff6a5a')], .045);
  const karts = many(body.geo, toon, MAX, true), kartInk = many(body.ink, ink, MAX), rest = many(parts.geo, toon, MAX, true), restInk = many(parts.ink, ink, MAX), tyres = many(tyre.geo, toon, MAX * 4, true), tyreInk = many(tyre.ink, ink, MAX * 4);
  const under = many(flat, bright({ opacity: .85 }), MAX), beamGeo = new T.PlaneGeometry(1, 1); beamGeo.rotateX(-Math.PI / 2); beamGeo.translate(0, 0, -.5);
  const beams = many(beamGeo, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .3, fog: false, map: draw(64, 128, (g, w, h) => { const r = g.createLinearGradient(0, h, 0, 0); r.addColorStop(0, '#ffe9b0'); r.addColorStop(1, '#000000'); g.fillStyle = r; g.beginPath(); g.moveTo(w * .3, h); g.lineTo(w * .7, h); g.lineTo(w, 0); g.lineTo(0, 0); g.fill(); }) }), MAX); under.renderOrder = 2; beams.renderOrder = 3;
  const flameGeo = cone(.27, 1, 8); flameGeo.rotateX(Math.PI / 2); flameGeo.translate(0, 0, .5); const flames = many(flameGeo, new T.MeshBasicMaterial({ fog: false }), MAX * 4);
  const crown = new T.Sprite(new T.SpriteMaterial({ fog: false, map: draw(128, 96, g => { g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#1b1230'; g.fillStyle = '#ffd93d'; g.beginPath(); g.moveTo(16, 82); g.lineTo(8, 26); g.lineTo(38, 50); g.lineTo(64, 12); g.lineTo(90, 50); g.lineTo(120, 26); g.lineTo(112, 82); g.closePath(); g.stroke(); g.fill(); g.fillStyle = '#ff5a5a'; for (const x of [36, 64, 92]) { g.beginPath(); g.arc(x, 66, 7, 0, TAU); g.fill(); } }) })); crown.scale.set(1.35, 1, 1); crown.renderOrder = 9; crown.visible = false; scene.add(crown);
  // smoke, sparks and paper: one pool, solid little shapes that shrink
  const B = 520, bitGeo = ball(1, 0), puffs = many(ball(1, 1), new T.MeshToonMaterial({ gradientMap: steps }), B), sparks = many(bitGeo, new T.MeshBasicMaterial({ fog: false }), B), bits = [[puffs, []], [sparks, []]]; let nb = [0, 0];
  function bit(kind, x, y, z, vx, vy, vz, t, size, color, g = 0, grow = 0) { const l = bits[kind][1], i = nb[kind]++ % B; l[i] = { x, y, z, vx, vy, vz, t, T: t, size, g, grow }; bits[kind][0].setColorAt(i, C3.set(color)); if (bits[kind][0].instanceColor) bits[kind][0].instanceColor.needsUpdate = true; }

  // ---------- who is where ----------
  const cars = new Map(); let mode = '', clock = performance.now(), now = 0, sNow = 0, ended = 0, dist = 1, eye = null, corner = -1, shake = 0, kick = 0, frames = [], g0 = null;
  function badge(c) { // the face with the name under it
    const size = 192, t = draw(size, 236, g => {
      if (c.face) g.drawImage(c.face, 4, 2, 184, 184); else { g.beginPath(); g.arc(96, 94, 84, 0, TAU); g.fillStyle = '#fff6df'; g.fill(); g.lineWidth = 16; g.strokeStyle = '#1b1230'; g.stroke(); g.lineWidth = 8; g.strokeStyle = c.color; g.stroke(); g.fillStyle = '#1b1230'; g.font = '900 92px Arial Black, Microsoft YaHei, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(c.name || c.seat + 1)[0], 96, 100); }
      let f = 40; const n = String(c.name || c.seat + 1); g.textAlign = 'center'; g.textBaseline = 'middle'; do g.font = `900 ${f}px "Segoe UI", "Microsoft YaHei", sans-serif`; while (g.measureText(n).width > 164 && (f -= 2) > 16); const w = Math.min(188, g.measureText(n).width + 26);
      g.beginPath(); g.roundRect(96 - w / 2, 178, w, 50, 16); g.fillStyle = '#1b1230'; g.fill(); g.lineWidth = 5; g.strokeStyle = c.color; g.stroke(); g.fillStyle = '#fff6df'; g.fillText(n, 96, 204);
    }); return t;
  }
  function view(c, i, n) { let v = cars.get(c.seat); if (!v) { const m = new T.SpriteMaterial({ fog: false }); v = { a: 0, l: 0, lane: i % LANES, yaw: 0, spin: 0, age: 9, tier: 0, dir: 1, key: '', from: null, sp: new T.Sprite(m), row: 0, combo: 0, pos: new T.Vector3(), new: true, puff: 0 }; v.sp.scale.set(1.95, 2.4, 1); v.sp.renderOrder = 8; scene.add(v.sp); cars.set(c.seat, v); } const sig = c.name + '|' + c.color + '|' + !!c.face; if (v.sig !== sig) { v.sig = sig; v.sp.material.map?.dispose(); v.sp.material.map = badge(c); v.sp.material.needsUpdate = true; } return v; }
  function field(g, dt, t, run) { // the order decides who is in front; real distances are squeezed so that nobody leaves the picture
    const list = [...g.cars].sort((a, b) => a.rank - b.rank), n = list.length, gap = clamp(26 / Math.max(1, n), 1.22, 3.4), at2 = []; let sum = 0;
    list.forEach((c, i) => { if (i) { const d = Math.max(0, list[i - 1].position - c.position); sum += gap * (1 + Math.min(.8, d / 130)); } at2.push(sum); }); const long = Math.max(24, n * 1.36), k = sum > long ? long / sum : 1, all = sum * k;
    list.forEach((c, i) => { // a lane that is free beside everybody close in front
      const v = view(c, i, n); v.want = all / 2 - at2[i] * k; const taken = new Set(); for (let j = i - 1; j >= 0; j--) { const o = cars.get(list[j].seat); if (o.want - v.want < CAR) taken.add(o.lane); }
      if (!run) { v.want = 3 - Math.floor(i / 5) * 5.2 - (i % 5) * .5; v.lane = i % 5 + (Math.floor(i / 5) % 2) * .5 + .25; } else { v.lane = Math.round(v.lane); if (taken.has(v.lane)) { let best = v.lane, cost = 9; for (let q = 0; q < LANES; q++) if (!taken.has(q) && Math.abs(q - v.lane) + .01 * Math.abs(q - 2.5) < cost) { cost = Math.abs(q - v.lane) + .01 * Math.abs(q - 2.5); best = q; } v.lane = best; } }
      const to = (v.lane - (LANES - 1) / 2) * LANE; if (v.new) { v.a = v.want; v.l = to; v.new = false; } v.a += clamp((v.want - v.a) * near(2.3, dt), -9 * dt, 9 * dt); v.l += (to - v.l) * near(3.6, dt);
    });
    if (run) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = cars.get(list[i].seat), b = cars.get(list[j].seat), da = Math.abs(a.a - b.a), dl = a.l - b.l; if (da < 3.9 && Math.abs(dl) < 2.5) { const f = (2.5 - Math.abs(dl)) * (1 - da / 5) * near(14, dt) * .5 * (dl < 0 || !dl && i % 2 ? -1 : 1); a.l += f; b.l -= f; } }
    const edge = ROAD - 1.15; for (const c of list) { const v = cars.get(c.seat); v.l = clamp(v.l, -edge, edge); } for (const [s, v] of cars) if (!g.cars.some(c => c.seat === s)) { scene.remove(v.sp); v.sp.material.map?.dispose(); v.sp.material.dispose(); cars.delete(s); } return list;
  }
  function said(v, tier, dir, pop) { v.age = 0; v.tier = tier; v.dir = dir; v.combo = tier === 3 ? v.combo + 1 : 0; if (tier === 3) shake = Math.min(.5, shake + .1); if (pop) v.pop = tier; }

  // ---------- one picture ----------
  const F = new T.Vector3(), U = new T.Vector3(), Rr = new T.Vector3(), basis = new T.Matrix4(), q1 = new T.Quaternion(), m1 = new T.Matrix4(), m2 = new T.Matrix4(), off = new T.Matrix4(), look = new T.Vector3(), aim = new T.Vector3(), pos = new T.Vector3(), tmp = { x: 0, y: 0, z: 0, h: 0, b: 0, p: 0 }, tmp2 = { ...tmp };
  const TIER = ['#a89fce', '#efe8ff', '#c4f1ff', '#ffe7a0'], HOT = ['#ffffff', '#ffb04a', '#49dcff', '#ffcf2a'];
  function paint(g, o) {
    const ms = performance.now(), real = (ms - clock) / 1000, dt = clamp(real, 0, .06); clock = ms; now += dt; frames.push(real); if (frames.length > 90) frames.shift(); g0 = g;
    const t = g.t, run = o.mode === 'run' || o.mode === 'lap' || o.mode === 'end', s = R.section(t), c = corners[s.index];
    if (mode === 'stand' && end3) end3.hide(); if (o.mode !== mode) { if (o.mode === 'count' && mode === 'lap' || o.mode === 'lap' && mode === 'run') wipe(); if (o.mode === 'end') { ended = 0; party(); } if (!run || o.mode === 'lap' || mode === 'end') for (const v of cars.values()) { v.new = true; v.age = 9; v.combo = 0; v.key = ''; } mode = o.mode; if (o.mode === 'wait' || o.mode === 'count') { eye = null; for (const x of corners) x.near = 9; } }
    if (o.mode === 'end') ended += dt;
    // the field stands on the line, gathers speed in two seconds and then keeps exactly to the clock, so the green paint is reached at the right moment
    const ref = !run ? 0 : o.mode === 'end' ? V * R.DUR + V * 1.7 * (1 - Math.exp(-ended / 1.7)) : t < 2 ? V * t * soft(t / 2) : V * t, speed = !run ? 0 : o.mode === 'end' ? Math.exp(-ended / 1.7) : clamp(t / 1.4, 0, 1); sNow = ref;
    if (Math.abs(ref - filled) > 14) fill(ref);
    const list = field(g, dt, t, run); let n = 0, nf = 0, lead = null; const busy = Math.max(1, list.filter(x => { const v = cars.get(x.seat); return v.age < 1; }).length / 5);
    for (const car of list) {
      const v = cars.get(car.seat), turn = s.index + ':' + o.mode[0]; // what the car did in this corner: seen once, whenever the news arrives
      if (run && o.mode !== 'end') { if (v.key !== turn) { v.key = turn; v.told = false; } if (!v.told && car.locked) { v.told = true; said(v, car.power ? car.tier || 1 : 0, c.dir, true); } else if (!v.told && s.u > s.end + .25) { v.told = true; if (t > 1) said(v, 0, c.dir, false); } }
      v.age += dt; const T3 = v.tier, len = T3 ? .85 + .17 * T3 : .7, k = v.age < len ? Math.sin(Math.PI * Math.pow(v.age / len, .62)) : 0, wob = k * Math.sin(v.age * 17);
      const push = T3 ? [0, 1, 1.9, 3.1][T3] * k : -1.5 * k, slide = T3 ? v.dir * [0, .25, .45, .7][T3] * k : -v.dir * 1.5 * k, yaw = T3 ? v.dir * [0, .3, .5, .72][T3] * k : -v.dir * .16 * k + wob * .1;
      v.yaw += (yaw - v.yaw) * near(16, dt); const a = ref + v.a + push, l = clamp(v.l + slide, -ROAD + .9, ROAD - .9); way(a, l, 0, tmp); way(a + 1.6, l, 0, tmp2);
      const sway = run ? Math.sin(now * 2.1 + car.seat) * .012 : 0, h = tmp.h + v.yaw + sway + (v.lSpeed || 0) * .03; F.set(Math.sin(h), (tmp2.y - tmp.y) / 1.6, -Math.cos(h)).normalize(); U.set(Math.cos(tmp.h) * tmp.b, 1, Math.sin(tmp.h) * tmp.b).normalize(); Rr.crossVectors(F, U).normalize(); U.crossVectors(Rr, F); basis.makeBasis(Rr, U, F.clone().negate()); q1.setFromRotationMatrix(basis); q1.multiply(Q.setFromEuler(new T.Euler(run ? -.05 * k * T3 / 2 : 0, 0, -v.yaw * .16)));
      const lift = speed * .02 * Math.sin(now * 31 + car.seat * 2); P3.set(tmp.x, tmp.y + .02 + lift, tmp.z); v.pos.copy(P3); m1.compose(P3, q1, S3.setScalar(1)); v.lSpeed = clamp((v.l - (v.was ?? v.l)) / Math.max(dt, .001), -6, 6) * (v.was === undefined ? 0 : 1); v.was = v.l;
      karts.setMatrixAt(n, m1); kartInk.setMatrixAt(n, m1); rest.setMatrixAt(n, m1); restInk.setMatrixAt(n, m1); karts.setColorAt(n, C3.set(car.color)); v.spin -= V * speed * dt / .46;
      for (let w = 0; w < 4; w++) { const f = w > 1, d = w % 2 ? 1 : -1, z = f ? .8 : 1; off.compose(new T.Vector3(d * (f ? .98 : 1.03), .46 * z, f ? -1.12 : 1.05), Q.setFromEuler(new T.Euler(v.spin, f ? -clamp(K[clamp((a - FIRST) / DS | 0, 0, N - 1)] * 6 - v.yaw * .8, -.5, .5) : 0, 0, 'YXZ')), S3.setScalar(z)); m2.multiplyMatrices(m1, off); tyres.setMatrixAt(n * 4 + w, m2); tyreInk.setMatrixAt(n * 4 + w, m2); }
      const aura = v.combo > 2; under.setMatrixAt(n, off.compose(P3.set(tmp.x, tmp.y + .09, tmp.z), q1, S3.set(aura ? 6.4 : 4.8, 1, aura ? 7.6 : 6.2))); under.setColorAt(n, C3.set(aura ? '#ffcf2a' : car.color).multiplyScalar(aura ? .95 + .2 * Math.sin(now * 12) : .8));
      P3.set(0, .1, -1.7).applyQuaternion(q1).add(v.pos); beams.setMatrixAt(n, off.compose(P3, q1, S3.set(4.2, 1, 9)));
      if (T3 && v.age < len + .12) for (const d of [-1, 1]) { const f = (.8 + .9 * T3) * Math.min(1, v.age * 14) * clamp((len + .12 - v.age) * 5, 0, 1) * (.8 + .35 * Math.random()); P3.set(d * .34, .5, 1.85).applyQuaternion(q1).add(v.pos); flames.setMatrixAt(nf, off.compose(P3, q1, S3.set(1 + .16 * T3, 1 + .16 * T3, f))); flames.setColorAt(nf++, C3.set(HOT[T3])); flames.setMatrixAt(nf, off.compose(P3, q1, S3.set(.55, .55, f * .62))); flames.setColorAt(nf++, C3.set('#ffffff')); }
      if (k > .15 && run) { v.puff -= dt; if (v.puff <= 0) { v.puff = .045 * busy; for (const d of [-1, 1]) { P3.set(d * 1.0, .12, 1.45).applyQuaternion(q1).add(v.pos); const r = () => Math.random() - .5, fx = F.x * V * speed, fz = F.z * V * speed; bit(0, P3.x, P3.y, P3.z, fx * .35 + r() * 3, 1 + Math.random() * 1.6, fz * .35 + r() * 3, .34 + .05 * T3, T3 ? .15 + .03 * T3 : .17, TIER[T3], -1, 1.3); if (T3 > 1) for (let e = 0; e < T3 - 1; e++) bit(1, P3.x, P3.y, P3.z, fx * .75 + r() * 9, 2 + Math.random() * 4, fz * .75 + r() * 9, .38, .1 + .02 * T3, T3 > 2 ? e ? '#fff3b0' : '#ffb52a' : '#8ff2ff', 14); } } }
      v.sp.position.set(v.pos.x, v.pos.y + 2.42 + .05 * Math.sin(now * 9 + car.seat) * speed, v.pos.z); if (v.age < .35 && T3 > 1) { const b = 1 + .22 * Math.sin(v.age / .35 * Math.PI); v.sp.scale.set(1.95 * b, 2.4 * b, 1); } else v.sp.scale.set(1.95, 2.4, 1); if (!lead) lead = v; n++;
    }
    for (const m of [karts, kartInk, rest, restInk, under, beams]) { m.count = n; m.instanceMatrix.needsUpdate = true; } for (const m of [tyres, tyreInk]) { m.count = n * 4; m.instanceMatrix.needsUpdate = true; } flames.count = nf; flames.instanceMatrix.needsUpdate = true; for (const m of [karts, under, flames]) if (m.instanceColor) m.instanceColor.needsUpdate = true;
    crown.visible = !!lead && o.mode !== 'wait' && o.mode !== 'count' && o.mode !== 'lap' && t > 4; if (lead) crown.position.set(lead.sp.position.x, lead.sp.position.y + 1.5, lead.sp.position.z);
    lights(s, c, run && o.mode !== 'end', dt); dust(dt); camera(ref, list, o, dt); people(dt);
    { const [i, j] = seen; let q = 0; for (let e = i; e < j && q < 600; e++, q++) { const b = glows[e]; shines.setMatrixAt(q, M.compose(P3.set(b.x, b.y, b.z), cam.quaternion, S3.setScalar(b.size))); shines.setColorAt(q, C3.set(b.tint)); } for (const e of extra) if (q < 620) { shines.setMatrixAt(q, M.compose(P3.set(e[0], e[1], e[2]), cam.quaternion, S3.setScalar(e[3]))); shines.setColorAt(q++, C3.set(e[4])); } shines.count = q; shines.instanceMatrix.needsUpdate = true; if (shines.instanceColor) shines.instanceColor.needsUpdate = true; }
    if (level < 3) { // the shine first, then faces, names and the crown over it, so that everybody is easy to recognise
      for (const v of cars.values()) v.sp.layers.set(1); crown.layers.set(1); gl.render(scene, cam); (bloom = bloom || glow(gl, { from: .66, near: .45, wide: .6, streak: .35 })).draw();
      const bg = scene.background; scene.background = null; gl.autoClear = gl.shadowMap.autoUpdate = false; cam.layers.set(1); gl.render(scene, cam); cam.layers.set(0); gl.autoClear = gl.shadowMap.autoUpdate = true; scene.background = bg;
    } else { for (const v of cars.values()) v.sp.layers.set(0); crown.layers.set(0); gl.render(scene, cam); }
    hud(g, o, s, list, dt); measure(ms); return list.map(c => ({ car: c }));
  }
  let bloom = null; const extra = []; // lights that change: the towers of the next corner
  function lights(s, c, run, dt) {
    extra.length = 0; let n = 0, e = 0; const wait = '#ffb347';
    for (const x of corners) { const on = x.k === c.k && run, next = x.k === c.k + 1, open = on && s.u >= s.start && s.u <= s.end, past = x.k < c.k || on && s.u > s.end; x.zone.visible = x.gold.visible = Math.abs(x.mid - sNow) < 260; if (!x.zone.visible) continue;
      x.zone.material.color.set(open ? '#4dffb0' : wait); x.zone.material.opacity += ((open ? .78 : past ? .1 : .3) - x.zone.material.opacity) * near(open ? 30 : 8, dt); x.gold.material.color.set(open ? '#ffe45a' : '#ffd93d'); x.gold.material.opacity += ((open ? .95 : past ? .1 : .5) - x.gold.material.opacity) * near(open ? 30 : 8, dt);
      if ((on || next) && n < 4) { const h = way(x.from).h, turn = Q.setFromAxisAngle(UP, -h).clone(), up = on ? clamp((s.u - (s.start - 1.5)) / 1.5, 0, 1) * 5 : 0; for (const p of x.posts) { M.compose(P3.set(...p), turn, S3.setScalar(1)); towers.setMatrixAt(n, M); towerInk.setMatrixAt(n++, M); for (let i = 0; i < 5; i++) { const lit = past ? 0 : open ? 2 : i < up ? 1 : 0, f = F.set(-Math.sin(h), 0, Math.cos(h)); P3.set(p[0] + f.x * .56, p[1] + 1.3 + i * 1.12, p[2] + f.z * .56); eyes.setMatrixAt(e, M.compose(P3, turn, S3.setScalar(1))); eyes.setColorAt(e++, C3.set(lit === 2 ? '#5dffbb' : lit ? '#ffcf3f' : '#3a2f66')); if (lit) extra.push([P3.x, P3.y, P3.z, lit === 2 ? 4 : 2.4, lit === 2 ? '#3dff9f' : '#ffb43a']); } } }
    }
    towers.count = towerInk.count = n; eyes.count = e; for (const m of [towers, towerInk, eyes]) m.instanceMatrix.needsUpdate = true; if (eyes.instanceColor) eyes.instanceColor.needsUpdate = true;
  }
  function dust(dt) { for (const [mesh, l] of bits) { let n = 0; for (let i = 0; i < l.length; i++) { const b = l[i]; let k = 0; if (b.t > 0) { b.t -= dt; b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vx *= 1 - 1.6 * dt; b.vz *= 1 - 1.6 * dt; const u = clamp(b.t / b.T, 0, 1); k = b.size * (b.grow ? (1 + b.grow * (1 - u)) * Math.min(1, u * 2.6) : Math.min(1, u * 2)); } mesh.setMatrixAt(i, M.compose(P3.set(b.x, b.y, b.z), Q.identity(), S3.setScalar(k))); n = i + 1; } mesh.count = n; mesh.instanceMatrix.needsUpdate = true; } }
  function people() { const [i, j] = cut(fans, sNow - 60, sNow + 150); let n = 0; const loud = mode === 'end' ? 2 : 1; for (let q = i; q < j && n < 260; q++, n++) { const f = fans[q], a = Math.abs(Math.sin(now * (3 + loud) + f.k)) * .34 * loud; P3.set(f.x, f.y + a, f.z); S3.set(1, 1 + a * .22, 1); M.compose(P3, Q.setFromAxisAngle(UP, Math.atan2(f.x - cam.position.x, f.z - cam.position.z)), S3); crowd.setMatrixAt(n, M); crowdInk.setMatrixAt(n, M); crowd.setColorAt(n, C3.set(f.c)); } crowd.count = crowdInk.count = n; crowd.instanceMatrix.needsUpdate = crowdInk.instanceMatrix.needsUpdate = true; if (crowd.instanceColor) crowd.instanceColor.needsUpdate = true; }
  function party() { for (let i = 0; i < 200; i++) { const q = way(V * R.DUR + 10 + Math.random() * 46, (Math.random() - .5) * 30); bit(1, q.x, q.y + 6 + Math.random() * 9, q.z, (Math.random() - .5) * 8, 3 + Math.random() * 6, (Math.random() - .5) * 8, 2.4 + Math.random() * 1.4, .13 + Math.random() * .1, ['#ff644d', '#4aa8ff', '#ffc62e', '#3fcf9b', '#ff8fc0'][i % 5], 5); } }

  function camera(ref, list, o, dt) { // behind and above; it comes closer or goes back until everybody fits
    const vs = list.map(c => cars.get(c.seat)), front = vs.reduce((m, v) => Math.max(m, v.a), 4), back = vs.reduce((m, v) => Math.min(m, v.a), -4), mid = ref + (front + back) / 2, deep = front - back;
    const p = way(mid - 24, 0, 0, tmp), x0 = p.x, z0 = p.z, q = way(mid + 20, 0, 0, tmp2), dir = Math.atan2(q.x - x0, -(q.z - z0)); let turn = 0; if (!eye) { eye = { h: dir, y: 0 }; dist = 1; } eye.h += (dir - eye.h) * near(4.2, dt);
    if (o.mode === 'end') turn = .75 * soft(ended / 3.2); if (o.mode === 'wait') turn = .5 * Math.sin(now * .35);
    const h = eye.h + turn, b = (12.5 + deep / 2) * dist, m = way(mid, 0, 0, tmp), y = m.y; pos.set(m.x - Math.sin(h) * b, y + (10.6 + deep * .1) * dist, m.z + Math.cos(h) * b); aim.set(m.x + Math.sin(h) * (5 + deep * .16), y + .6, m.z - Math.cos(h) * (5 + deep * .16));
    shake *= Math.exp(-5 * dt); cam.position.copy(pos).add(P3.set((Math.random() - .5) * shake, (Math.random() - .5) * shake, 0)); cam.lookAt(aim); cam.rotateZ(clamp(-K[clamp((mid - FIRST) / DS | 0, 0, N - 1)] * .9, -.035, .035)); cam.updateMatrixWorld();
    const hot = vs.filter(v => v.tier === 3 && v.age < .7).length / Math.max(3, vs.length); kick += (Math.min(1, hot * 2) - kick) * near(hot > .1 ? 7 : 3, dt); if (Math.abs(cam.fov - 46 - 5 * kick) > .02) { cam.fov = 46 + 5 * kick; cam.updateProjectionMatrix(); }
    let need = .7; for (const v of vs) { look.set(v.pos.x, v.pos.y + 1.5, v.pos.z).project(cam); need = Math.max(need, Math.abs(look.x) / .84, look.y > 0 ? (look.y + .06) / .66 : (.05 - look.y) / .56); } dist = clamp(dist * (1 + (need - 1) * near(need > 1 ? 5 : .8, dt)), .72, 2.4);
    sky.position.set(cam.position.x, 26, cam.position.z); sky.rotation.y = -.05 * 0; water.position.x = cam.position.x; water.position.z = cam.position.z; water.material.map.offset.set(cam.position.x / 900 * 26 + now * .006, -cam.position.z / 900 * 26 + now * .01);
    sun.target.position.set(m.x, y, m.z); sun.position.set(m.x - 20, y + 42, m.z + 16);
  }

  // ---------- the words over the picture ----------
  const rows = $('.r3-top5'), pops = $('.r3-pops'), say = $('.r3-say'), big = $('.r3-big'), E = { time: $('.r3-time'), foot: $('.r3-foot'), bar: $('.r3-bar'), green: $('.r3-green'), gold: $('.r3-goldp'), pin: $('.r3-pin'), lap: $('.r3-lap'), mult: $('.r3-mult'), msg: $('.r3-msg') }, text = (e, t) => { if (e.textContent !== t) e.textContent = t; }, show = (e, v) => { if (e.hidden === v) e.hidden = !v; }; let ranks = '', bigT = '';
  function wipe() { const w = $('.r3-wipe'); w.classList.remove('on'); void w.offsetWidth; w.classList.add('on'); }
  function hud(g, o, s, list) {
    const t = g.t, on = o.mode === 'lap' || o.mode === 'run', warm = o.mode === 'lap' || o.mode === 'wait' || o.mode === 'count', left = Math.ceil(R.DUR - t); text(E.time, warm ? o.mode === 'lap' ? '热身圈' : '准备' : Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0')); root.dataset.mode = o.mode; show(E.foot, on); show(E.time, o.mode !== 'wait' && o.mode !== 'count');
    const five = list.slice(0, 5), key = warm ? '' : five.map(c => c.seat + c.name + !!c.face).join(); show(rows, !!key); if (key !== ranks) { ranks = key; const was = new Map([...rows.children].map(e => [e.dataset.s, e])); five.forEach((c, i) => { let e = was.get(String(c.seat)); if (!e) { e = document.createElement('div'); e.dataset.s = c.seat; e.innerHTML = '<b></b><canvas width="72" height="72"></canvas><span></span>'; e.style.top = '100%'; rows.append(e); } was.delete(String(c.seat)); e.children[0].textContent = i + 1; e.children[2].textContent = c.name || c.seat + 1; const x = e.children[1].getContext('2d'); x.clearRect(0, 0, 72, 72); if (c.face) x.drawImage(c.face, 0, 0, 72, 72); else { x.fillStyle = c.color; x.beginPath(); x.arc(36, 36, 30, 0, TAU); x.fill(); x.lineWidth = 6; x.strokeStyle = '#1b1230'; x.stroke(); x.fillStyle = '#1b1230'; x.font = '900 34px Arial Black, Microsoft YaHei, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(c.name || c.seat + 1)[0], 36, 39); } void e.offsetWidth; e.style.top = i * 20 + '%'; e.className = i ? '' : 'first'; }); was.forEach(e => e.remove()); }
    show(E.bar, on); if (on) { const k = 100 / s.len, m = s.start + s.open / 2; E.green.style.cssText = `left:${s.start * k}%;width:${s.open * k}%`; E.gold.style.cssText = `left:${(m - s.p) * k}%;width:${2 * s.p * k}%`; E.pin.style.transform = `translateX(${E.bar.clientWidth * s.u / s.len}px)`; }
    const open = on && s.u >= s.start && s.u <= s.end, past = on && s.u > s.end, h = o.hits || [0, 0, 0]; root.classList.toggle('open', !!open);
    text(E.lap, on ? warm ? '练习 ' + (s.index + 1) : s.index + 1 + ' / ' + R.CORNERS : ''); show(E.mult, on && !warm); text(E.mult, '×' + s.mult);
    text(E.msg, !on ? o.mode === 'end' ? '看排名' : '准备起跑' : open ? '绿灯！按！' : past ? h[0] ? `完美 ${h[0]} 人` + (h[1] ? ` · 很棒 ${h[1]}` : '') : h[1] ? `很棒 ${h[1]} 人` : h[2] ? `不错 ${h[2]} 人` : '下个弯再来' : s.u < s.start - .8 ? '按一下，蓄力' : '等绿灯…'); E.msg.dataset.k = open ? 'go' : past && h[0] ? 'gold' : '';
    const fresh = o.mode === 'run' && s.index && R.section((s.index - 1) * R.LEN + .01).mult < s.mult && s.u < 2.2, last = o.mode === 'run' && t > R.DUR - 13; text(say, fresh ? `每个弯 ×${s.mult} 分！绿灯更短` : last ? '最后冲刺！' : warm && o.mode !== 'count' ? '① 按一下蓄力　② 绿灯亮，再按一下' : say.textContent); say.classList.toggle('on', !!(fresh || last || warm && o.mode !== 'count')); say.classList.toggle('hot', last && !fresh);
    const b = o.mode === 'count' ? String(o.count) : o.mode === 'run' && t < .9 ? 'GO!' : o.mode === 'end' ? '冲过终点！' : ''; if (b !== bigT) { bigT = b; big.textContent = b; big.classList.remove('on'); void big.offsetWidth; if (b) big.classList.add('on'); }
    for (const c of list) { const v = cars.get(c.seat); if (v.pop > (list.length > 12 ? 2 : 1)) { look.copy(v.sp.position); look.y += 1.3; look.project(cam); const e = document.createElement('i'); e.className = 't' + v.pop + (list.length > 12 ? ' s' : ''); e.textContent = list.length > 12 ? '×3' : v.pop > 2 ? '完美 ×3' : '很棒 ×2'; e.style.left = (look.x + 1) * 50 + '%'; e.style.top = (1 - look.y) * 50 + '%'; pops.append(e); setTimeout(() => e.remove(), 900); while (pops.children.length > 14) pops.firstChild.remove(); } v.pop = 0; }
  }

  // ---------- fast enough? fewer dots first, then no shadows ----------
  const KEY = 'race3dLevel'; let level = 0, slow = 0, tries = [], settled = false, looked = 0, ratio = 1, w0 = 0, h0 = 0;
  function use(k, keep) { level = Math.max(k, opt.light && opt.light() ? 3 : 0); sun.castShadow = LEVELS[level][1]; frames = []; slow = 0; size(); if (keep) try { localStorage[KEY] = JSON.stringify([k, Date.now()]); } catch { /* private window */ } }
  const fps = () => frames.length < 20 ? 0 : Math.round(frames.length / frames.reduce((a, b) => a + b));
  function measure(ms) { if (ms - looked < 500) return; looked = ms; if (root.clientWidth !== w0 || root.clientHeight !== h0) size(); if (settled || document.hidden || frames.length < 30) return; const f = fps(); if (f >= 48) { slow = 0; return; } if (++slow <= 5) return; slow = 0; if (tries.length > 1 && f < tries[0][1] * 1.08 && f > 23) { settled = true; use(tries[0][0], true); return; } if (level < LEVELS.length - 1) { tries.push([level, f]); use(level + 1, true); } }
  function size() { w0 = root.clientWidth || 1280; h0 = root.clientHeight || 720; const zoom = opt.scale ? opt.scale() : 1; ratio = LEVELS[level][0] * Math.min(devicePixelRatio * zoom, 2, Math.sqrt((WEAK ? 1.5e6 : 2.6e6) / (w0 * h0))); gl.setPixelRatio(ratio); gl.setSize(w0, h0, false); cam.aspect = w0 / h0; cam.updateProjectionMatrix(); }
  try { const [k, a] = JSON.parse(localStorage[KEY]); if (Date.now() - a < 4.3e7) level = clamp(k, 0, LEVELS.length - 1); } catch { /* the first time */ } use(level); fill(0);
  let lost = false; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; opt.fail?.('画面中断'); });
  // ---------- the result (stand.js): l = everybody by place, t = seconds since it began ----------
  let end3 = null; const make3 = () => end3 = end3 || stand3d({ gl, root, draw, steps, ink, badge, glow: glow(gl), crown: crown.material, fan: crowd.geometry, geo: { kart: karts.geometry, kartInk: kartInk.geometry, rest: rest.geometry, restInk: restInk.geometry, tyre: tyres.geometry, tyreInk: tyreInk.geometry, flame: flames.geometry } });
  function prep() { if (end3) return; make3().warm([w0, h0]); root.dataset.mode = mode; } // before the race, so that nothing stops when the winners come
  function stand(l, t) {
    const ms = performance.now(), real = (ms - clock) / 1000; clock = ms; frames.push(real); if (frames.length > 90) frames.shift(); make3();
    if (mode !== 'stand') { mode = root.dataset.mode = 'stand'; wipe(); } end3.shadow = LEVELS[level][1]; end3.glow = level < 3; end3.paint(l, t, [w0, h0]); measure(ms); return true;
  }
  return { root, paint, stand, prep, size, fps, light() { settled = false; tries = []; use(0, true); }, chip: CHIP, get level() { return level; }, get lost() { return lost; }, get dots() { return [Math.round(w0 * ratio), Math.round(h0 * ratio)]; }, get calls() { return [gl.info.render.calls, gl.info.render.triangles]; }, cars, cam, scene, set level(k) { settled = true; use(k); }, close() { gl.dispose(); gl.forceContextLoss?.(); root.remove(); } };
}

const HUD = `<div class="r3"><canvas></canvas><div class="r3-pops"></div><div class="r3-logo">ADEN<b>GP</b></div><div class="r3-time"></div><div class="r3-top5" hidden></div><div class="r3-say"></div><div class="r3-big"></div>
<div class="r3-foot"><span class="r3-lap"></span><b class="r3-mult"></b><div class="r3-bar"><i class="r3-green"></i><i class="r3-goldp"></i><u class="r3-pin"></u></div><strong class="r3-msg"></strong></div><div class="r3-wipe"></div></div>`;
const CSS = `.r3{position:absolute;inset:0;overflow:hidden;container-type:size;background:#4b3d92;color:#fff6df;font-family:"Segoe UI","Microsoft YaHei",sans-serif;font-weight:900;-webkit-user-select:none;user-select:none}.r3>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}.r3 [hidden]{display:none!important}
.r3-logo,.r3-time,.r3-foot,.r3-top5>div{background:#1b1230e8;border:.18cqw solid #fff6df;border-radius:1.1cqw}
.r3-logo{position:absolute;left:1.6cqw;top:1.6cqw;font:italic 900 2.3cqw/1 "Arial Black","Microsoft YaHei",sans-serif;padding:.75cqw .8cqw .75cqw 1.2cqw;display:flex;align-items:center;gap:.6cqw}.r3-logo b{background:#ffd93d;color:#1b1230;border-radius:.6cqw;padding:.25cqw .6cqw}
.r3-time{position:absolute;left:50%;top:1.6cqw;transform:translateX(-50%);font-size:3cqw;line-height:1;padding:.7cqw 1.7cqw .8cqw;color:#ffd93d;font-variant-numeric:tabular-nums}
.r3-top5{position:absolute;left:1.6cqw;top:7.4cqw;width:16.4cqw;height:20cqw}.r3-top5>div{position:absolute;left:0;right:0;height:3.6cqw;display:flex;align-items:center;gap:.6cqw;padding:0 .8cqw;border-width:.12cqw;border-color:#fff6df55;transition:top .45s cubic-bezier(.3,1.35,.5,1)}.r3-top5 .first{background:#ffd93d;color:#1b1230;border-color:#1b1230}.r3-top5 b{width:1.4cqw;font-size:1.7cqw}.r3-top5 canvas{width:2.9cqw;height:2.9cqw}.r3-top5 span{font-size:1.55cqw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.r3-foot{position:absolute;left:50%;bottom:1.8cqw;transform:translateX(-50%);width:80cqw;height:6cqw;display:flex;align-items:center;gap:1.2cqw;padding:0 .8cqw 0 1.6cqw}.r3-lap{font-size:1.9cqw;min-width:6.4cqw;font-variant-numeric:tabular-nums;white-space:nowrap}.r3-mult{background:#ffd93d;color:#1b1230;font-size:2.2cqw;line-height:1;padding:.6cqw .7cqw;border-radius:.8cqw}
.r3-bar{position:relative;flex:1;height:2.4cqw;background:#4a4080;border-radius:1.2cqw}.r3-bar i{position:absolute;top:0;bottom:0;border-radius:.6cqw}.r3-green{background:#2fbf87;min-width:.35cqw}.r3-goldp{background:#ffd93d;min-width:.26cqw}.open .r3-green{background:#5dffbb;box-shadow:0 0 1.6cqw #5dffbb}.r3-pin{position:absolute;left:-.4cqw;top:-.8cqw;bottom:-.8cqw;width:.8cqw;border-radius:.4cqw;background:#fff6df;border:.14cqw solid #1b1230}
.r3-msg{width:21cqw;height:4.4cqw;display:grid;place-items:center;border-radius:1cqw;background:#ffb98a;color:#1b1230;font-size:2.1cqw;white-space:nowrap}.r3-msg[data-k=go]{background:#5dffbb;font-size:2.6cqw}.r3-msg[data-k=gold]{background:#ffd93d}
.r3-say{position:absolute;left:50%;top:8.2cqw;transform:translate(-50%,-1cqw) scale(.8);opacity:0;background:#ffd93d;color:#1b1230;border:.24cqw solid #1b1230;border-radius:1.2cqw;padding:.6cqw 2cqw .8cqw;font-size:2.4cqw;line-height:1.1;white-space:nowrap;transition:.25s cubic-bezier(.3,1.5,.5,1)}.r3-say.on{opacity:1;transform:translate(-50%,0)}.r3-say.hot{background:#ff5a4a;color:#fff6df}
.r3-big{position:absolute;left:50%;top:36%;font:italic 900 13cqw/1 "Arial Black","Microsoft YaHei",sans-serif;color:#ffd93d;-webkit-text-stroke:1.1cqw #1b1230;paint-order:stroke fill;white-space:nowrap;transform:translate(-50%,-50%) scale(0)}.r3-big.on{animation:r3big .5s cubic-bezier(.2,1.6,.4,1) both}.r3[data-mode=end] .r3-big{font-size:8cqw;-webkit-text-stroke-width:.8cqw}@keyframes r3big{from{transform:translate(-50%,-50%) scale(1.9);opacity:0}to{transform:translate(-50%,-50%) rotate(-4deg);opacity:1}}
.r3-pops i{position:absolute;font-style:normal;font-size:1.35cqw;line-height:1;padding:.4cqw .8cqw .45cqw;border-radius:.7cqw;border:.16cqw solid #1b1230;color:#1b1230;background:#5dffe0;white-space:nowrap;transform:translate(-50%,-100%);animation:r3pop .9s both}.r3-pops .t3{background:#ffd93d;font-size:1.6cqw}.r3-pops .s{font-size:1.5cqw;padding:.25cqw .5cqw .3cqw}@keyframes r3pop{0%{transform:translate(-50%,-60%) scale(.4)}18%{transform:translate(-50%,-110%) scale(1.15)}30%{transform:translate(-50%,-120%)}75%{opacity:1}100%{transform:translate(-50%,-230%);opacity:0}}
.r3-wipe{position:absolute;inset:0;background:#ffd93d;transform:translateX(-101%);pointer-events:none}.r3-wipe.on{animation:r3wipe .55s cubic-bezier(.6,0,.4,1)}@keyframes r3wipe{0%{transform:translateX(0)}100%{transform:translateX(101%)}}`;
