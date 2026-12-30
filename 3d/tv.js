// 3D hall, the big screen. It decides everything: phones only send where the stick points and the jump; physics and picture are made here.
import * as T from 'three';
import * as P from 'cannon';
import { host, web } from '/3d/net.js?v=5';
import { qr } from '/3d/qr.js';
import { hands } from '/3d/hands.js?v=5';
import { night } from '/3d/night.js?v=5';
const $ = s => document.querySelector(s), INK = 0x1b1922;
const MODE = (/^#show-(\w+)/.exec(location.hash) || /[?&]game=(\w+)/.exec(location.search) || [])[1] || 'hall', HALL = MODE === 'hall', NEON = MODE === 'push'; // the same people, physics and phones in another place: push.js, cook.js
const show = /^#show/.test(location.hash) && parent !== window && parent.HALL3D?.guest || null; // inside the show (room.js): no buttons, no QR code, the people come from the show
if (show) document.body.classList.add('show');
const COLORS = ['#ff644d', '#4aa8ff', '#ffc62e', '#3fcf9b', '#b78bff', '#ff8fc0', '#ff9a3d', '#2fc7d6', '#9bd43c', '#f4efe4', '#8a6a55', '#5b63d9'];
const W = 15, D = 9.5, SPEED = 7.2, G = 26, JUMP = 10.2, STEP = 1 / 60; // half width, half depth, metres per second

// ---------- picture ----------
const TOUCH = matchMedia('(pointer: coarse)').matches; // a tablet: fewer dots, smaller shadows
const gl = new T.WebGLRenderer({ canvas: $('#c'), antialias: true, powerPreference: 'high-performance' });
/* a laptop without its own graphics card: a little fewer dots and smaller shadows from the start */
const CHIP = (() => { try { const g = gl.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); return String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''); } catch { return ''; } })(), WEAK = TOUCH || /Intel|Radeon(\(TM\))? (Graphics|Vega|\d{3}M\b)|Basic Render|SwiftShader|llvmpipe/i.test(CHIP);
gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
const scene = new T.Scene(); { const c = HALL ? '#332d6e' : '#ffd98a'; scene.background = new T.Color(c); scene.fog = new T.Fog(c, 45, 85); if (HALL) document.documentElement.style.background = document.body.style.background = c; }
const cam = new T.PerspectiveCamera(32, 1, .5, 140);
scene.add(HALL ? new T.HemisphereLight('#d6d2ff', '#c08a9a', 1.5) : NEON ? new T.HemisphereLight('#b4a8ff', '#ff8f5a', 1.3) : new T.HemisphereLight('#fff6e0', '#d99a66', 1.25)); // the hall: evening, but never dark
const sun = new T.DirectionalLight(HALL ? '#e9e0ff' : NEON ? '#fff0dc' : '#fff1d0', HALL ? 1.95 : NEON ? 1.9 : 2.15); sun.position.set(-9, 20, 9); sun.castShadow = true; sun.shadow.mapSize.setScalar(WEAK ? 1024 : 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 15, bottom: -15, near: 1, far: 50 }); scene.add(sun);
const steps = new T.DataTexture(new Uint8Array([120, 190, 255]), 3, 1, T.RedFormat); steps.minFilter = steps.magFilter = T.NearestFilter; steps.needsUpdate = true;
const soft = new T.DataTexture(new Uint8Array([176, 222, 255]), 3, 1, T.RedFormat); soft.minFilter = soft.magFilter = T.NearestFilter; soft.needsUpdate = true;
const mats = {}, paint = c => mats[c] ||= new T.MeshToonMaterial({ color: c, gradientMap: steps });
const ink = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
function fat(g, w) { // the same shape, a little bigger: seen from behind it is the ink line
  const o = g.clone(), p = o.attributes.position, at = {}; const key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join();
  const n = o.attributes.normal; for (let i = 0; i < p.count; i++) { const v = at[key(i)] ||= new T.Vector3(); v.add(new T.Vector3().fromBufferAttribute(n, i)); }
  const old = []; for (let i = 0; i < p.count; i++) old.push(at[key(i)]); old.forEach((v, i) => { const u = v.clone().normalize(); p.setXYZ(i, p.getX(i) + u.x * w, p.getY(i) + u.y * w, p.getZ(i) + u.z * w); }); return o;
}
const fats = new Map();
function toy(g, color, line = .035, cast = true) { const m = new T.Mesh(g, paint(color)); m.castShadow = cast; m.receiveShadow = true; if (line) { if (!fats.has(g)) fats.set(g, fat(g, line)); m.add(new T.Mesh(fats.get(g), ink)); } return m; }
const box = (w, h, d) => new T.BoxGeometry(w, h, d);
const painted = new T.MeshToonMaterial({ vertexColors: true, gradientMap: steps });
function bake(list, lines = true) { // many small shapes become two: one with the colours, one with the ink. A tablet can draw that
  const pos = [], nor = [], col = [], out = []; const add = (to, a) => { for (let i = 0; i < a.length; i++) to.push(a[i]); };
  for (const o of list) { o.updateMatrixWorld(true); o.traverse(m => { if (!m.isMesh) return; const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrixWorld), a = g.attributes; if (m.material === ink) return add(out, a.position.array); add(pos, a.position.array); add(nor, a.normal.array); if (a.color) add(col, a.color.array); else for (let i = 0; i < a.position.count; i++) col.push(m.material.color.r, m.material.color.g, m.material.color.b); }); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
  const m = new T.Mesh(g, painted); m.castShadow = m.receiveShadow = true; const all = new T.Group(); all.add(m); if (lines && out.length) { const l = new T.BufferGeometry(); l.setAttribute('position', new T.Float32BufferAttribute(out, 3)); all.add(new T.Mesh(l, ink)); } return all;
}
const fixed = []; // everything that never moves

// ---------- world ----------
const world = new P.World({ gravity: new P.Vec3(0, -G, 0) }); world.allowSleep = true; world.broadphase = new P.NaiveBroadphase(); world.broadphase.useBoundingBoxes = true; world.solver.iterations = 10;
const mFloor = new P.Material('floor'), mBean = new P.Material('bean'), mToy = new P.Material('toy'), mBall = new P.Material('ball');
const pair = (a, b, friction, restitution) => world.addContactMaterial(new P.ContactMaterial(a, b, { friction, restitution }));
pair(mFloor, mBean, 0, 0); pair(mBean, mBean, 0, .7); pair(mBean, mToy, .05, .25); pair(mFloor, mToy, .45, .2); pair(mToy, mToy, .4, .1);
pair(mFloor, mBall, .35, .72); pair(mBean, mBall, .05, .8); pair(mToy, mBall, .2, .5); pair(mBall, mBall, .2, .7);
function still(shape, x, y, z, q) { const b = new P.Body({ mass: 0, material: mFloor, shape }); b.position.set(x, y, z); if (q) b.quaternion.copy(q); b.updateAABB(); world.addBody(b); return b; } // without updateAABB the engine still looks for it in the middle of the room
if (HALL) still(new P.Plane(), 0, 0, 0, new P.Quaternion().setFromEuler(-Math.PI / 2, 0, 0));
if (HALL) for (const [x, z, a] of [[0, -D, 0], [0, D, Math.PI], [-W, 0, Math.PI / 2], [W, 0, -Math.PI / 2]]) still(new P.Plane(), x, 0, z, new P.Quaternion().setFromEuler(0, a, 0)); // walls without an end

// the room: checked floor, low walls, a banner, bunting
let evening = null;
if (HALL) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 648; const g = c.getContext('2d'), s = 1024 / 30;
  for (let x = 0; x < 30; x++) for (let y = 0; y < 19; y++) { g.fillStyle = (x + y) % 2 ? '#868ddb' : '#7a81cf'; g.fillRect(x * s, y * s, s + 1, s + 1); }
  g.strokeStyle = '#c9c2ff'; g.lineWidth = 7; g.beginPath(); g.arc(512, 324, 3 * s, 0, 7); g.moveTo(512, 0); g.lineTo(512, 648); g.stroke();
  evening = night({ T, scene, W, D, toy, box, bake, turn: new T.Quaternion().setFromEuler(new T.Euler(-Math.atan2(.64, .77), 0, 0)) }); evening.floor(g, 1024, 648);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const f = new T.Mesh(new T.PlaneGeometry(W * 2, D * 2), new T.MeshToonMaterial({ map: t, gradientMap: steps })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; scene.add(f);
  const base = toy(box(W * 2 + 1.2, 1.2, D * 2 + 1.2), '#4a4090', .06); base.position.y = -.61; fixed.push(base);
  const back = toy(box(W * 2 + 1.2, 3.4, .6), '#6a5cba', .06); back.position.set(0, 1.7, -D - .3); fixed.push(back);
  for (const s of [-1, 1]) { const w = toy(box(.6, 1, D * 2), '#7a6bd0', .06); w.position.set(s * (W + .3), .5, 0); fixed.push(w); }
  const lip = toy(box(W * 2 + 1.2, .28, .6), '#7a6bd0', .05); lip.position.set(0, .14, D + .3); fixed.push(lip);
  const tri = new T.ConeGeometry(.34, .75, 3); tri.scale(1, 1, .25); const bunt = ['#4aa8ff', '#ffda40', '#3fcf9b', '#fffaf0', '#b78bff'];
  for (let i = 0; i < 27; i++) { const m = toy(tri, bunt[i % 5], .03); m.rotation.x = Math.PI; m.position.set(-W + .9 + i * 1.085, 3.1 - Math.abs(Math.sin(i * .52)) * .5, -D + .12); fixed.push(m); }
}

// steps, a stage and a trampoline
const solid = (w, h, d, x, y, z, color, rz = 0) => { const m = toy(box(w, h, d), color, .05); m.position.set(x, y, z); m.rotation.z = rz; fixed.push(m); still(new P.Box(new P.Vec3(w / 2, h / 2, d / 2)), x, y, z, new P.Quaternion().setFromEuler(0, 0, rz)); };
if (HALL) { solid(4.6, 1.3, 3.2, -12.6, .65, -7.8, '#7fe3c4'); solid(4.4, .3, 3.2, -8.22, .5, -7.8, '#a9e0ff', -.32); solid(2.4, 2.5, 2.4, -13.7, 1.25, -8.2, '#5cc9a6'); }
const TRAMP = { x: 11.3, z: -6.6, r: 1.55, t: 0 };
if (HALL) { const ring = toy(new T.CylinderGeometry(1.75, 1.75, .3, 36), '#5b63d9', .05); ring.position.set(TRAMP.x, .15, TRAMP.z); fixed.push(ring); TRAMP.m = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, .1, 36), paint('#ffb3d1')); TRAMP.m.position.set(TRAMP.x, .33, TRAMP.z); TRAMP.m.receiveShadow = true; scene.add(TRAMP.m); }
// two goals
if (HALL) for (const s of [-1, 1]) for (const [w, h, d, y, z] of [[.24, 2.9, .24, 1.45, -2.5], [.24, 2.9, .24, 1.45, 2.5], [.24, .24, 5.24, 2.95, 0]]) solid(w, h, d, s * (W - 1.6), y, z, s < 0 ? '#ff644d' : '#4aa8ff');

if (HALL) scene.add(bake(fixed));

// ---------- toys that can be knocked over ----------
const toys = [];
function loose(parts, mass, x, y, z, { ry = 0, ball = 0, view, mat = mToy } = {}) {
  const b = new P.Body({ mass, material: ball ? mBall : mat, linearDamping: ball ? .25 : .08, angularDamping: ball ? .25 : .12, allowSleep: true, sleepSpeedLimit: .25, sleepTimeLimit: .6 });
  if (ball) b.addShape(new P.Sphere(ball)); else for (const [w, h, d, px = 0, py = 0] of parts) b.addShape(new P.Box(new P.Vec3(w / 2, h / 2, d / 2)), new P.Vec3(px, py, 0));
  b.position.set(x, y, z); b.quaternion.setFromEuler(0, ry, 0); b.updateAABB(); world.addBody(b); view = bake([view]); scene.add(view);
  const t = { b, view, home: [x, y, z, ry], ball, away: 0 }; b.toy = t; toys.push(t); return t;
}
const many = (...m) => { const g = new T.Group(); g.add(...m); return g; }, at = (m, x, y, z = 0) => { m.position.set(x, y, z); return m; };
if (HALL) { // 2 0 2 7, chunky
  const A = .5, w = 1.7, h = 2.7, seg = { a: [w, A, .8, 0, h / 2 - A / 2], g: [w, A, .8, 0, 0], d: [w, A, .8, 0, -h / 2 + A / 2], b: [A, h / 2, .8, w / 2 - A / 2, h / 4], c: [A, h / 2, .8, w / 2 - A / 2, -h / 4], e: [A, h / 2, .8, -w / 2 + A / 2, -h / 4], f: [A, h / 2, .8, -w / 2 + A / 2, h / 4] };
  [['2', 'abged', '#ff644d'], ['0', 'abcdef', '#ffda40'], ['2', 'abged', '#3fcf9b'], ['7', 'abc', '#4aa8ff']].forEach(([, s, c], i) => { // ink behind all parts first, colour on top: no lines inside the digit
    const parts = [...s].map(k => seg[k]).map(([a, b, d, x, y]) => [a, b, d, s === 'abc' ? x - .38 : x, y]), g = new T.Group(); for (const [a, b, d, x, y] of parts) { g.add(at(toy(box(a, b, d), c, 0), x, y)); g.add(at(new T.Mesh(fat(box(a, b, d), .06), ink), x, y)); }
    const t = loose(parts, 3.2, -3.6 + i * 2.4, h / 2 + .01, -6.4, { view: g }); t.b.angularDamping = .2; t.top = .95;
  });
}
if (HALL) { const gift = box(.9, .9, .9), ribbon = [box(.94, .94, .2), box(.2, .94, .94)], cs = ['#ff8fc0', '#b78bff', '#7fe3c4', '#ffc062', '#a9e0ff', '#ff644d']; let n = 0; // a pile of presents
  for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r; i++) loose([[.9, .9, .9]], .7, 9.6 + (i - (3 - r) / 2) * .97, .46 + r * .91, 6.2, { view: many(toy(gift, cs[n++ % 6], .04), toy(ribbon[0], '#fffaf0', 0, false), toy(ribbon[1], '#fffaf0', 0, false)) }); }
if (HALL) { const prof = [[0, 0], [.2, 0], [.27, .25], [.29, .42], [.22, .72], [.12, .92], [.14, 1.06], [.12, 1.2], [0, 1.27]].map(p => new T.Vector2(...p)), pin = new T.LatheGeometry(prof, 18), band = new T.CylinderGeometry(.17, .2, .09, 18); pin.translate(0, -.6, 0);
  for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) loose([[.4, 1.2, .4]], .5, -8.4 - r * .82, .61, 5.6 + (i - r / 2) * .92, { view: many(toy(pin, '#fffef9', .035), at(toy(band, '#ff644d', 0, false), 0, .24)) }); }
if (HALL) { const dom = box(.22, 1.5, .85), cs = ['#ffda40', '#ff9a3d', '#ff644d', '#ff8fc0', '#b78bff', '#4aa8ff', '#3fcf9b']; for (let i = 0; i < 9; i++) { const a = Math.PI * (.24 + i * .065); loose([[.22, 1.5, .85]], .55, 0 + Math.cos(a) * 6.2, .76, 1.4 + Math.sin(a) * 6.2, { ry: -a - Math.PI / 2, view: toy(dom, cs[i % 7], .04) }); } }
const beach = (r, a, b) => { const g = new T.SphereGeometry(r, 32, 20), m = toy(g, a, .05), col = []; const u = g.attributes.uv, A = new T.Color(a), B = new T.Color(b); for (let i = 0; i < u.count; i++) { const c = Math.floor(u.getX(i) * 7.999) % 2 ? A : B; col.push(c.r, c.g, c.b); } const h = g.clone().toNonIndexed(), uu = h.attributes.uv, cc = []; for (let i = 0; i < uu.count; i += 3) { const c = Math.floor((uu.getX(i) + uu.getX(i + 1) + uu.getX(i + 2)) / 3 * 7.999) % 2 ? A : B; for (let k = 0; k < 3; k++) cc.push(c.r, c.g, c.b); } h.setAttribute('color', new T.Float32BufferAttribute(cc, 3)); m.geometry = h; m.material = new T.MeshToonMaterial({ vertexColors: true, gradientMap: steps }); return m; };
const BALL = HALL && loose([], .9, 0, 1.2, 0, { ball: 1.05, view: beach(1.05, '#fffef9', '#ff644d') });
if (HALL) loose([], .5, -4.5, .7, 2.6, { ball: .62, view: beach(.62, '#ffda40', '#4aa8ff') }); if (HALL) loose([], .5, 5, .7, -2.6, { ball: .62, view: beach(.62, '#fffef9', '#3fcf9b') });
function home(t) { const [x, y, z, ry] = t.home; t.b.position.set(x, y + .02, z); t.b.quaternion.setFromEuler(0, ry, 0); t.b.velocity.setZero(); t.b.angularVelocity.setZero(); t.b.previousPosition.copy(t.b.position); t.b.interpolatedPosition.copy(t.b.position); t.b.interpolatedQuaternion.copy(t.b.quaternion); t.b.previousQuaternion.copy(t.b.quaternion); t.b.updateAABB(); t.b.wakeUp(); t.away = 0; }
const tidy = () => { toys.forEach(t => { if (!t.held && !t.gone) home(t); }); };

// ---------- the little people ----------
const R = .46, bodyG = new T.LatheGeometry([[0, 0], [.3, .02], [.44, .14], [.5, .36], [.48, .66], [.42, .95], [.33, 1.18], [.18, 1.33], [0, 1.38]].map(p => new T.Vector2(...p)), 24);
const footG = new T.SphereGeometry(.17, 14, 10); footG.scale(1, .7, 1.35); const handG = new T.SphereGeometry(.13, 12, 8), hatG = new T.ConeGeometry(.24, .46, 18), pomG = new T.SphereGeometry(.09, 10, 8);
const eyeG = new T.SphereGeometry(.135, 14, 10), pupG = new T.SphereGeometry(.07, 10, 8), mouthG = new T.TorusGeometry(.09, .022, 6, 12, Math.PI), blushG = new T.SphereGeometry(.07, 10, 8);
const beans = new Map(), dark = new T.MeshBasicMaterial({ color: INK }), MAX = 44, white = HALL || NEON ? new T.MeshToonMaterial({ color: '#ffffff', gradientMap: soft, emissive: '#2a1d14' }) : paint('#ffffff'); // at night the people are a little brighter than the room
const put = (m, x, y, z) => { m.position.set(x, y, z); return m; }, group = (geo, mat, per = 1, cast = false) => { const i = new T.InstancedMesh(geo, mat, MAX * per); i.count = 0; i.frustumCulled = false; i.castShadow = cast; i.receiveShadow = mat !== ink; scene.add(i); return i; };
bodyG.translate(0, .1, 0); hatG.rotateZ(-.12); hatG.translate(0, 1.62, 0); pomG.translate(.03, 1.87, 0);
const eyeParts = [-1, 1].flatMap(k => [put(toy(eyeG, '#ffffff', .02), k * .16, 0, .34), put(new T.Mesh(pupG, dark), k * .175, 0, .425)]), mouth = put(new T.Mesh(mouthG, dark), 0, .82, .455); mouth.rotation.set(.12, 0, Math.PI);
const eyesB = bake(eyeParts).children, faceB = bake([mouth, toy(pomG, '#fffaf0', 0), ...[-1, 1].map(k => { const b = put(toy(blushG, '#ff9fb0', 0), k * .32, .84, .345); b.scale.z = .3; return b; })]).children, skin = bake([toy(bodyG, '#ffffff', .04), toy(hatG, '#ffffff', .03), toy(pomG, '#ffffff', .025)]).children[1].geometry;
const creamG = bake([[0, 0, .3], [-.2, .1, .2], [.2, .08, .21], [-.1, -.17, .2], [.13, -.16, .19], [.02, .2, .18]].map(([x, y, r]) => { const m = toy(new T.SphereGeometry(r, 12, 9), '#fffef9', 0); m.position.set(x, y, 0); m.scale.z = .6; return m; }), false).children[0].geometry, crowd = { body: group(bodyG, white, 1, true), hat: group(hatG, white, 1, true), skin: group(skin, ink), eyes: group(eyesB[0].geometry, painted), lash: group(eyesB[1].geometry, ink), face: group(faceB[0].geometry, painted), hand: group(handG, white, 2, true), handL: group(fat(handG, .03), ink, 2), cream: group(creamG, paint('#fffef9')), foot: group(footG, white, 2, true), footL: group(fat(footG, .03), ink, 2) };
const shift = new T.Color(); // the hat: the opposite side of the colour circle
function recolour() { let k = 0; const c = new T.Color(); for (const p of beans.values()) { c.set(p.c); crowd.body.setColorAt(k, c); for (const i of [0, 1]) { crowd.hand.setColorAt(k * 2 + i, c); crowd.foot.setColorAt(k * 2 + i, c); } crowd.hat.setColorAt(k, typeof p.color === 'number' ? c.set(COLORS[(p.color + 4) % 12]) : shift.set(p.c).offsetHSL(.42, .1, .05)); k++; } for (const n in crowd) { crowd[n].count = k * (crowd[n].instanceMatrix.count / MAX); if (crowd[n].instanceColor) crowd[n].instanceColor.needsUpdate = true; } }
const mG = new T.Matrix4(), mT = new T.Matrix4(), mL = new T.Matrix4(), mO = new T.Matrix4(), vA = new T.Vector3(), vS = new T.Vector3(), one = new T.Vector3(1, 1, 1), qA = new T.Quaternion(), eA = new T.Euler();
function words(text, color) { // name tag; same size on the screen wherever the bean stands
  const c = document.createElement('canvas'); c.width = 384; c.height = 96; const g = c.getContext('2d'); g.font = '900 54px "Segoe UI","Microsoft YaHei",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 15; g.strokeStyle = '#1b1922'; g.strokeText(text, 192, 48, 360); g.fillStyle = '#fffaf0'; g.fillText(text, 192, 48, 360); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false })); s.renderOrder = 9; return s;
}
const faces = {}; function face(e) { if (faces[e]) return faces[e]; const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#fffaf0'; g.strokeStyle = '#1b1922'; g.lineWidth = 8; g.beginPath(); g.arc(80, 72, 62, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(62, 128); g.lineTo(80, 154); g.lineTo(98, 128); g.fill(); g.stroke(); g.fillRect(64, 118, 32, 14); g.font = '76px "Segoe UI Emoji","Apple Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 80, 78); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return faces[e] = new T.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false }); }
let born = 0;
function join(id, name, color, kind = 'phone', more = {}) {
  const was = beans.get(id); if (was) { was.gone = 0; was.kind = kind; if (was.name !== name || was.color !== color) { leave(id, true); } else return was; }
  const c = typeof color === 'number' ? COLORS[color % 12] : color, tag = words(name, c); scene.add(tag); const say = new T.Sprite(face('👋')); say.renderOrder = 10; say.visible = false; scene.add(say);
  const b = new P.Body({ mass: 4, material: mBean, fixedRotation: true, linearDamping: .02, allowSleep: false }); b.addShape(new P.Sphere(R), new P.Vec3(0, 0, 0)); b.addShape(new P.Sphere(R * .9), new P.Vec3(0, .55, 0));
  const tone = born % 12, a = born++ * 2.4; b.position.set(Math.cos(a) * 3.4, 5 + (born % 5) * .5, Math.sin(a) * 3.4 + 1); b.updateAABB(); world.addBody(b);
  const p = { id, name, color, kind, tone, b, tag, say, slow: 1, ko: 0, rx: 0, hy: [.62, .62], seq: 0, in: { x: 0, y: 0, h: 0, g: 0, j: 0, a: show ? 0 : null, at: performance.now() }, act: 0, stop: 0, label: '', jump: -9, ground: -9, air: false, phase: Math.random() * 6, yaw: 0, sq: 1, sv: 0, blink: 1 + Math.random() * 4, hit: -9, sayT: 0, gone: 0, echo: [], c };
  p.was = more.was; p.team = more.team; b.bean = p; fists.join(p); if (game) game.join(p); b.addEventListener('collide', e => { const v = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (v > 2.6) knocks.push([p, e.body, v]); }); beans.set(id, p); count(); return p;
}
function leave(id, stay) { const p = beans.get(id); if (!p) return; fists.let_go(p); if (game && !stay) game.leave(p); world.removeBody(p.b); scene.remove(p.tag, p.say); p.tag.material.map.dispose(); p.tag.material.dispose(); beans.delete(id); if (p.kind === 'phone' && !stay) net.drop(id); count(); }

// ---------- rules of movement: runs 60 times a second, whatever the screen does ----------
let game = null, fists = null, now = 0, knocks = []; const quietMs = p => p.direct ? 700 : show ? 2200 : 1100; // a phone that says nothing stops walking
world.addEventListener('preStep', () => {
  now += STEP; if (game) game.pre(); else fists.pre();
  for (const p of beans.values()) {
    const v = p.b.velocity, i = p.in, quiet = p.kind === 'phone' && performance.now() - i.at > quietMs(p), x = quiet ? 0 : i.x, y = quiet ? 0 : i.y, on = now - p.ground < .1, stun = now < p.stop || now - p.hit < .22; if (p.out || p.wet || p.held) continue;
    const a = (on ? 62 : 30) * STEP * (now < p.ko ? .07 : stun ? .15 : 1) * (p.ice || 1), S1 = SPEED * p.slow * (p.grab ? .85 : 1), dx = (now < p.ko ? 0 : x * S1) - v.x, dz = (now < p.ko ? 0 : y * S1) - v.z, d = Math.hypot(dx, dz), k = d > a ? a / d : 1; v.x += dx * k; v.z += dz * k;
    if (now - p.jump < .14 && now - p.ground < .12 && now > p.ko) { v.y = JUMP; p.jump = p.ground = -9; p.sv = 7; p.air = true; pop(300 + p.tone * 22, .09); puff(p.b.position, 5); }
    if (v.y > 2 && !i.h && !p.fly) v.y -= G * .9 * STEP; if (v.y < 0) p.fly = false; // let go early: a small hop
    if (HALL && !p.held && v.y <= .5 && p.b.position.y < R + .5 && Math.hypot(p.b.position.x - TRAMP.x, p.b.position.z - TRAMP.z) < TRAMP.r) { v.y = 16; p.fly = p.air = true; p.sv = 9; TRAMP.t = 1; pop(190, .25, 620); }
    if (v.y < -26) v.y = -26;
  }
});
const up = new P.Vec3();
world.addEventListener('postStep', () => {
  for (const c of world.contacts) for (const [b, o, s] of [[c.bi, c.bj, -1], [c.bj, c.bi, 1]]) if (b.bean && c.ni.y * s > .5 && b.velocity.y < 3) { const p = b.bean; if (p.air && now - p.ground > .12) { const f = Math.min(9, p.fall || 0); p.sv = -f * .9; if (f > 5) puff(b.position, 6); p.air = false; } p.ground = now; }
  for (const p of beans.values()) { const q = p.b.position; if (HALL && !(q.y > -1 && Math.abs(q.x) < W + 1 && Math.abs(q.z) < D + 1)) { q.set(rnd(6), 6, rnd(4)); p.b.velocity.setZero(); lostOnes++; } p.fall = Math.max(0, -p.b.velocity.y); if (now - p.ground > .15) p.air = true; }
  for (const [p, o, v] of knocks) {
    const q = o.bean, me = p.b.position; if (p.out || p.wet || q && (q.out || q.wet)) continue; const dx = me.x - o.position.x, dz = me.z - o.position.z, l = Math.hypot(dx, dz) || 1; if (p.held || p.hug || q && (q.held || q.hug) || o.toy && (o.toy.held || o.toy.shot)) continue;
    if (q) { if (now - p.hit > .3) { p.by = q; p.byAt = now; const f = Math.min(6.5, v * .62); p.b.velocity.x += dx / l * f; p.b.velocity.z += dz / l * f; p.b.velocity.y += f * .32; p.hit = now; p.sv = -4; stars(me, o.position); thud(v); send({ t: 'buzz', p: p.id }); } }
    else if (o.toy && v > 3) { const f = Math.min(5, v * .5) * Math.min(1, o.mass) * (o.toy.top ? 2.6 : 1); o.wakeUp(); o.applyImpulse(new P.Vec3(-dx / l * f * .8, f * .55, -dz / l * f * .8), new P.Vec3(0, o.toy.top || .15, 0)); if (now - (o.toy.last || -9) > .15) { o.toy.last = now; thud(v * .8); } }
  }
  knocks = [];
  for (const t of toys) { const q = t.b.position; if (t.held || t.gone) continue; if (q.y < -3 || Math.abs(q.x) > W + 2 || Math.abs(q.z) > D + 2) home(t); }
  if (game) game.post(); else fists.post(); const g = HALL && BALL.b.position; if (HALL && !goal && g.y < 2.6 && Math.abs(g.z) < 2.4 && Math.abs(g.x) > W - 1.5) { goal = 2.6; const right = g.x > 0; score[right ? 0 : 1]++; $('#score').innerHTML = `<i>${score[0]}</i> : <u>${score[1]}</u>`; shout('进球！'); burst(g); fanfare(); }
  if (goal && (goal -= STEP) <= 0) { goal = 0; home(BALL); BALL.b.position.y = 6; }
});
let goal = 0, lostOnes = 0; const score = [0, 0];

// ---------- dust, stars, confetti: one cheap pile of little cubes ----------
const N = 420, bits = new T.InstancedMesh(box(.16, .16, .16), new T.MeshBasicMaterial(), N), bit = Array.from({ length: N }, () => ({ t: 0 })), dummy = new T.Object3D(); let nb = 0; bits.frustumCulled = false; scene.add(bits); for (let i = 0; i < N; i++) bits.setColorAt(i, new T.Color('#fff'));
function spark(p, vx, vy, vz, t, size, color, g = 9) { const i = nb++ % N; Object.assign(bit[i], { x: p.x, y: p.y, z: p.z, vx, vy, vz, t, T: t, size, g, r: Math.random() * 6 }); bits.setColorAt(i, new T.Color(color)); bits.instanceColor.needsUpdate = true; }
const rnd = a => (Math.random() - .5) * a;
const puff = (p, n) => { for (let i = 0; i < n; i++) spark({ x: p.x + rnd(.5), y: p.y - R + .1, z: p.z + rnd(.5) }, rnd(4), 1 + Math.random(), rnd(4), .45, 1.3, '#fffaf0', 2); };
const stars = (a, b) => { for (let i = 0; i < 6; i++) spark({ x: (a.x + b.x) / 2, y: a.y + .5, z: (a.z + b.z) / 2 }, rnd(9), 2 + Math.random() * 3, rnd(9), .5, 1.1, i % 2 ? '#ffda40' : '#ff644d', 9); };
const burst = p => { for (let i = 0; i < 130; i++) spark({ x: p.x, y: 1.5, z: p.z + rnd(3) }, rnd(12) - Math.sign(p.x) * 5, 6 + Math.random() * 9, rnd(12), 2.4, 1.2, COLORS[i % 12], 11); };
function shout(t) { const s = $('#shout'); s.textContent = t; s.classList.add('on'); setTimeout(() => s.classList.remove('on'), 1800); }

// ---------- sound: made here, no files ----------
let ac, last = 0, sink; const tone = (f, len, to, type, vol) => { if (!ac || ac.currentTime - last < .025) return; last = ac.currentTime; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(show ? vol * .6 : vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(sink || ac.destination); o.start(t); o.stop(t + len); };
const pop = (f, len, to = f * 1.7) => tone(f, len + .04, to, 'triangle', .11), thud = v => tone(170 + Math.random() * 40, .12, 55, 'sine', Math.min(.28, v * .035)), fanfare = () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => { last = 0; tone(f, .22, f, 'square', .07); }, i * 110));
$('#snd').onclick = e => { if (!ac) { ac = new AudioContext(); e.target.textContent = '声音开着'; e.target.classList.add('on'); } else { ac.close(); ac = null; e.target.textContent = '开声音'; e.target.classList.remove('on'); } };

// ---------- phones ----------
const label = (p, b) => { if (p.label !== b) { p.label = b; send({ t: 'b', p: p.id, b }); } }; // what the big button on this phone does right now
const send = m => { const p = beans.get(m.p); if (p?.kind === 'phone') net.reply(p.id, m); };
function push(p, m) { const i = p.in; i.x = Math.max(-1, Math.min(1, +m.x || 0)); i.y = Math.max(-1, Math.min(1, +m.y || 0)); const l = Math.hypot(i.x, i.y); if (l > 1) { i.x /= l; i.y /= l; } i.h = m.h & 1; i.g = m.h & 2 ? 1 : 0; i.at = performance.now(); if (m.a !== undefined) { if (i.a !== null && m.a > i.a) p.act = Math.min(4, p.act + m.a - i.a); i.a = +m.a || 0; } // a counter: a lost message loses no press
  if (m.j !== undefined && m.j !== i.j) { i.j = m.j; p.jump = now; } if (m.q) p.echo.push(+m.q); if (m.d) p.rtt = +m.d; if (m.e !== undefined) { if (p.em !== undefined && p.em !== m.e) emote(p, ['😂', '❤️', '👋', '😮'][m.e & 3]); p.em = m.e; } }
function emote(p, e) { if (!e) return; p.say.material = face(e); p.sayT = 2.2; p.sv = 5; pop(620, .08); }
const ROOM = show ? show.room : (() => { const a = 'abcdefghjkmnpqrstuvwxyz23456789'; let r = ''; try { r = localStorage.hall3dRoom || ''; } catch { } if (!/^[a-z2-9]{4}$/.test(r)) { r = [...crypto.getRandomValues(new Uint8Array(4))].map(x => a[x % 31]).join(''); try { localStorage.hall3dRoom = r; } catch { } } return r; })();
let online = false;
const net = host(ROOM, {
  allow: show && (id => beans.get(id)?.kind === 'phone'), line: on => { online = on; }, other() { $('#over').textContent = '大荧幕已经在另一个窗口打开。要用这一个，请重新整理。'; $('#over').style.display = 'grid'; },
  state: put_in
});
function put_in(id, m, direct) { let p = beans.get(id); const w = typeof m.w === 'string' ? m.w.replace(/[<>\x00-\x1f]/g, '').trim().slice(0, 10) : ''; if (!show && w && (!p || p.name !== w || p.color !== (m.c | 0) % 12)) { if (!p && beans.size >= 42) return; p = join(id, w, Math.abs(m.c | 0) % 12); } if (!p || !(m.n > p.seq)) return; p.seq = m.n; p.gone = 0; p.direct = direct; if (direct) p.near = performance.now(); push(p, m); }
const card = (url, text) => { const j = qr(url), c = $('#join canvas'), n = j.length; c.width = c.height = n + 2; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, n + 2, n + 2); g.fillStyle = '#1b1922'; j.forEach((r, y) => r.forEach((v, x) => v && g.fillRect(x + 1, y + 1, 1, 1))); $('#url').innerHTML = text; };
if (show); else if (web) card(`${location.origin}/3d#${ROOM}`, `${location.host}/3d<br>代码 <b>${ROOM}</b>`); else fetch('/join.json').then(r => r.json()).then(j => card(j.url, j.url));
const awake = () => { if (!show && !document.hidden) navigator.wakeLock?.request('screen').catch(() => { }); }; awake(); document.addEventListener('visibilitychange', awake); addEventListener('pointerdown', awake);
function count() { recolour(); $('#join').classList.toggle('small', [...beans.values()].some(p => p.kind === 'phone')); }

// ---------- pretend players, and the keyboard for a quick look ----------
const NAMES = ['阿电', '小豆', '花生', '布丁', '汤圆', '芒果', '椰子', '糯米', '奶茶', '泡芙', '西瓜', '年糕', '麻糬', '可乐', '柠檬', '饼干', '红豆', '南瓜', '冬瓜', '木瓜', '榴莲', '菠萝', '石榴', '樱桃'];
$('#bots').onclick = e => { const n = [...beans.values()].filter(p => p.kind === 'bot').length, to = n >= 24 ? 0 : n + 8; if (!to) for (const p of [...beans.values()]) p.kind === 'bot' && leave(p.id); for (let i = n; i < to; i++) join('bot' + i, NAMES[i], i + 1, 'bot'); e.target.textContent = to >= 24 ? '拿走电脑人' : to ? `再加电脑人（${to}）` : '加电脑人'; };
function think(p) { if (game) return game.think(p); if (now < (p.next || 0)) return; p.next = now + .2 + Math.random() * .5; const q = p.b.position; let near = null; for (const o of beans.values()) if (o !== p) { const d = Math.hypot(o.b.position.x - q.x, o.b.position.z - q.z); if (!near || d < near.d) near = { o, d }; }
  if (now > (p.until || 0)) { p.until = now + 1.5 + Math.random() * 2.5; const r = Math.random(), t = toys[Math.random() * toys.length | 0]; p.aim = r < .3 ? { b: BALL.b } : r < .65 ? { b: t.b, take: !(t.ball > 1) } : r < .85 && near ? { b: near.o.b } : { x: rnd(W * 1.8), z: rnd(D * 1.8) }; if (Math.random() < .08) emote(p, ['😂', '❤️', '👋', '😮'][Math.random() * 4 | 0]); }
  const b = p.aim.b ? p.aim.b.position : p.aim, dx = b.x - q.x, dz = b.z - q.z, l = Math.hypot(dx, dz) || 1, m = { x: dx / l, y: dz / l, h: 1, j: Math.random() < .12 ? p.in.j + 1 : p.in.j }; p.want = p.aim.take && l < 1.6; fists.think(p, m, near, .3); push(p, m); p.in.a = m.a; }
document.querySelectorAll('#bar button').forEach(b => b.addEventListener('click', () => b.blur())); $('#reset').onclick = tidy; $('#full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
const keys = {}; const press = d => e => { const k = e.code; if (!/^(Arrow|Key[WASDE]$|Space|Enter)/.test(k)) return; e.preventDefault(); if (d && e.repeat) return; keys[k] = d; const p = join('keyboard', '键盘', 0, 'key'), h = (a, b) => (keys[a] || keys[b] ? 1 : 0); push(p, { x: h('ArrowRight', 'KeyD') - h('ArrowLeft', 'KeyA'), y: h('ArrowDown', 'KeyS') - h('ArrowUp', 'KeyW'), h: (keys.Space ? 1 : 0) | (h('KeyE', 'Enter') ? 2 : 0), j: d && k === 'Space' ? p.in.j + 1 : p.in.j, a: (p.in.a || 0) + (d && /^(KeyE|Enter)/.test(k) ? 1 : 0) }); };
if (!show) { addEventListener('keydown', press(true)); addEventListener('keyup', press(false)); }

// ---------- every frame ----------
const eye = { x: 0, z: 1, d: 34 }, whole = { d: 60, z: 0 }; let before = performance.now(), dts = [], slow = 0, less = 1, ratio = 1, shown = 0;
/* A computer without a strong graphics chip: fewer dots first, then no shadows, then fewer dots again. What it needed is remembered for half a day, so the next game starts right.
   If less work does not make it faster (a TV that only shows 30 pictures a second), the good picture comes back and stays. */
const LEVELS = [[1, true], [.8, true], [.8, false], [.6, false], [.45, false]]; let level = 0, tries = [], settled = false; const bloom = NEON ? (await import('/3d/glow.js?v=1')).glow(gl) : null; // the shine of the night arena; from the fourth quality on there is none
function use(k, keep) { level = Math.max(k, show && show.light && show.light() ? 3 : 0); less = LEVELS[level][0]; sun.castShadow = LEVELS[level][1]; dts = []; slow = 0; size(); if (keep) try { localStorage.hall3dLevel = JSON.stringify([k, Date.now()]); } catch { /* private window */ } }
function quality(fps) {
  if (settled || document.hidden) return; if (fps >= 48) { slow = 0; return; } if (++slow <= 5) return; slow = 0;
  if (tries.length > 1 && fps < tries[0][1] * 1.08 && fps > 23) { settled = true; use(tries[0][0], true); return; }
  if (level < LEVELS.length - 1) { tries.push([level, fps]); use(level + 1, true); } else if (show && game && fps < 9) show.fail('这台电脑画不动');
}
function stand() { // as close as the whole floor allows, with the back wall and the names under the top edge
  cam.fov = 20; cam.updateProjectionMatrix(); const c = [[-W - .7, 0, D + .7], [W + .7, 0, D + .7], [-W - .7, 3.6, -D - .7], [W + .7, 3.6, -D - .7]], p = new T.Vector3(); let best = null;
  for (let d = 40; d < 160 && !best; d += .5) for (let z = -3; z <= 4; z += .25) { cam.position.set(0, .8 + d * .64, z + d * .77); cam.lookAt(0, .8, z); cam.updateMatrixWorld(); if (c.every(q => { p.set(...q).project(cam); return Math.abs(p.x) < .985 && p.y > -.95 && p.y < .8; })) { best = { d, z }; break; } }
  Object.assign(whole, best || { d: 90, z: 0 }); eye.d = whole.d * Math.tan(Math.PI / 18) / Math.tan(Math.PI * 16 / 180); eye.x = 0; eye.z = whole.z; scene.fog.near = whole.d + 14; scene.fog.far = whole.d + 60;
}
function size() { ratio = less * Math.min(devicePixelRatio * (show ? show.scale() : 1), 1.5, Math.sqrt((WEAK ? 1.5e6 : 2.4e6) / (innerWidth * innerHeight))); gl.setPixelRatio(ratio); gl.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); if (HALL) stand(); } addEventListener('resize', size); try { const [k, at] = JSON.parse(localStorage.hall3dLevel); level = Date.now() - at < 4.3e7 ? Math.min(k, LEVELS.length - 1) : 0; } catch { level = 0; } use(level);
const V = new T.Vector3(), ease = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
function frame(t) {
  requestAnimationFrame(frame); const real = (t - before) / 1000, dt = Math.min(.05, real); before = t; dts.push(real); if (dts.length > 90) dts.shift();
  for (const p of [...beans.values()]) { if (p.kind === 'bot') think(p); if (!show && p.kind === 'phone' && !p.gone && t - p.in.at > 5000) { p.gone = 12; p.in.x = p.in.y = 0; } if (p.gone && (p.gone -= dt) <= 0) leave(p.id); }
  if (!still3()) world.step(STEP, dt, 4); if (game) game.frame(dt);
  let slot = 0, n = 0, x0 = 99, x1 = -99, z0 = 99, z1 = -99;
  for (const p of beans.values()) {
    const q = p.b.interpolatedPosition, v = p.b.velocity, s = Math.hypot(v.x, v.z), go = Math.min(1, s / SPEED), want = Math.hypot(p.in.x, p.in.y);
    if (s > .6 && want > .1) { const a = Math.atan2(p.in.x, p.in.y); let d = a - p.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); p.yaw += d * (1 - Math.exp(-14 * dt)); }
    p.phase += s * dt * 2.1; const w = Math.sin(p.phase), air = now - p.ground > .1; p.sv += (-(p.sq - 1) * 420 - p.sv * 17) * dt; p.sq = Math.max(.55, Math.min(1.45, p.sq + p.sv * dt)); // body as a spring
    p.rx = ease(p.rx, (p.lie || 0) * 1.42 + go * .2 + (air ? -Math.max(-.3, Math.min(.3, v.y * .03)) : 0), 12, dt); if ((p.blink -= dt) < 0) p.blink = 1.5 + Math.random() * 4; const lid = p.blink < .1 || now < p.ko || now - p.hit < .25 ? .12 : 1, thin = 1 / Math.sqrt(p.sq), ty = Math.abs(w) * .09 * go * !air + (go < .1 ? Math.sin(now * 3 + p.phase) * .012 : 0);
    mG.compose(vA.set(q.x, q.y - R, q.z), qA.setFromEuler(eA.set(0, p.yaw, 0)), one); mT.compose(vA.set(0, ty + (p.lie || 0) * .42, (p.lie || 0) * -.62), qA.setFromEuler(eA.set(p.rx, 0, w * .17 * go * !air)), vS.set(thin, p.sq, thin)).premultiply(mG);
    for (const part of [crowd.body, crowd.hat, crowd.skin, crowd.face]) part.setMatrixAt(slot, mT); mO.multiplyMatrices(mT, mL.makeScale(1, lid, 1).setPosition(0, 1.02, 0)); crowd.eyes.setMatrixAt(slot, mO); crowd.lash.setMatrixAt(slot, mO); mO.multiplyMatrices(mT, now < p.cream ? mL.makeScale(1.25, 1.2 * Math.min(1, (p.cream - now) * 1.5), 1).setPosition(0, .98 - Math.max(0, 1.2 - (p.cream - now)) * .25, .42) : mL.makeScale(0, 0, 0)); crowd.cream.setMatrixAt(slot, mO);
    for (const i of [0, 1]) { const k = i ? 1 : -1, at = slot * 2 + i; p.hy[i] = ease(p.hy[i], p.lifted ? 1.62 : p.held ? 1.1 + Math.sin(now * 26 + k) * .35 : air || p.sayT > 0 ? 1.18 : .62, p.held ? 30 : 14, dt); mO.multiplyMatrices(mT, mL.makeTranslation(k * .56, p.hy[i], .05 - Math.sin(p.phase) * k * .3 * go + (p.reach || 0) * .75)); crowd.hand.setMatrixAt(at, mO); crowd.handL.setMatrixAt(at, mO);
      mO.multiplyMatrices(mG, mL.makeRotationX(air ? .5 : -Math.sin(p.phase) * k * .4 * go).setPosition(k * .2, air ? .02 : .1 + Math.max(0, Math.cos(p.phase) * k) * .2 * go, air ? -.06 : .04 + Math.sin(p.phase) * k * .3 * go)); crowd.foot.setMatrixAt(at, mO); crowd.footL.setMatrixAt(at, mO); }
    slot++;
    if (go > .85 && !air && Math.random() < dt * 9) puff(p.b.position, 1);
    const k = eye.d * .043; p.tag.scale.set(k * 4 * .55, k * .55, 1); p.tag.position.set(q.x, q.y + 1.95 * p.sq, q.z); p.tag.material.opacity = p.gone ? .4 : 1; if (game) p.tag.material.depthTest = q.y < -.8; // a name under the floor does not shine through
    p.say.visible = p.sayT > 0; if (p.sayT > 0) { p.sayT -= dt; const z = k * 1.35 * Math.min(1, (2.2 - p.sayT) * 9, p.sayT * 6); p.say.scale.set(z, z, 1); p.say.position.set(q.x, q.y + 2.25 + k * .85, q.z); }
    if (!p.out) if (p.kind !== 'bot' || ![...beans.values()].some(o => o.kind !== 'bot')) { n++; x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); }
  }
  for (const n in crowd) crowd[n].instanceMatrix.needsUpdate = true;
  fists.frame(dt * !still3()); for (const t of toys) if (!t.held) { t.view.position.copy(t.b.interpolatedPosition); t.view.quaternion.copy(t.b.interpolatedQuaternion); }
  if (HALL) evening.frame(now); if (HALL) TRAMP.t = Math.max(0, TRAMP.t - dt * 2.2), TRAMP.m.position.y = .33 - Math.sin(TRAMP.t * 14) * TRAMP.t * .22;
  for (let i = 0; i < N; i++) { const b = bit[i]; if (b.t > 0) { b.t -= dt; b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < .06 && !(game && game.open && game.open(b))) { b.y = .06; b.vy *= -.3; b.vx *= .8; b.vz *= .8; } b.r += dt * 6; } dummy.position.set(b.x || 0, b.y || -9, b.z || 0); dummy.rotation.set(b.r || 0, b.r || 0, 0); dummy.scale.setScalar(b.t > 0 ? b.size * Math.min(1, b.t / b.T * 1.6) : 0); dummy.updateMatrix(); bits.setMatrixAt(i, dummy.matrix); } bits.instanceMatrix.needsUpdate = true;
  // the hall: the camera never moves, everybody sees every corner (Jeff, 30 Dec 2026)
  if (game) { game.camera(cam, dt); eye.d = game.far; } else { cam.position.set(0, .8 + whole.d * .64, whole.z + whole.d * .77); V.set(0, .8, whole.z); cam.lookAt(V); }
  gl.render(scene, cam); if (bloom && level < 3) bloom.draw();
  for (const p of beans.values()) if (p.echo.length) { for (const q of p.echo) send({ t: 'a', p: p.id, q, b: p.label }); p.echo = []; } // answered only after the picture is drawn
  if (t - shown > 500 && dts.length > 30) { shown = t; const fps = Math.round(dts.length / dts.reduce((a, b) => a + b)), r = [...beans.values()].filter(p => p.rtt).map(p => p.rtt).sort((a, b) => a - b), ph = [...beans.values()].filter(p => p.kind === 'phone').length; $('#info').textContent = `手机 ${ph} · 画面 ${fps} 帧` + (r.length ? ` · 手指到画面 约 ${r[r.length >> 1]} 毫秒` : ''); if (show && HALL && now - tidied > 45) { const down = toys.filter(o => !o.kind && Math.hypot(o.b.position.x - o.home[0], o.b.position.z - o.home[2]) > .8 || o.b.position.y < o.home[1] - .25).length; if (down > toys.filter(o => !o.kind).length * .6) { tidied = now; tidy(); shout('重新排好！'); } else tidied = now - 40; } if (!show && !HALL) $('#info').textContent += ' · ' + $('#url').textContent; if (!online) $('#info').textContent += ' · 正在连线…'; quality(fps); }
  if (show && !stood && ++first > 2) { stood = true; const a = show.sound(); if (a) [ac, sink] = a; show.ready(API); }
}
let stood = false, first = 0, tidied = 0;
// what the show may do here
const API = {
  people(list) { const on = new Set(); for (const o of list) { on.add(o.key); join(o.key, o.name, o.color, o.bot ? 'bot' : 'phone', o); } for (const p of beans.values()) if (!on.has(p.id) && !p.gone) { p.gone = 1.5; p.in.x = p.in.y = 0; } },
  state: (key, m) => put_in(key, m, false), fit: size, bare: /Basic Render|SwiftShader|llvmpipe/i.test(CHIP), fps: () => dts.length < 20 ? 0 : Math.round(dts.length / dts.reduce((a, b) => a + b)), light() { settled = false; tries = []; use(0, true); },
  ms() { const l = [...beans.values()].filter(p => p.kind === 'phone' && !p.gone), near = l.filter(p => p.near > performance.now() - 1500), r = near.map(p => p.rtt).filter(Boolean).sort((a, b) => a - b); return { far: l.filter(p => p.seq && !near.includes(p)).length, ms: r.length ? [r[r.length >> 1], r[r.length - 1]] : null }; },
  result: () => game && game.result(),
  close() { net.close(); gl.dispose(); gl.forceContextLoss(); }
};
const still3 = () => !!(show && show.paused && show.paused());
// the tools of this page, for the hands and for the games
const kit = { T, P, scene, world, beans, toys, R, G, STEP, INK, COLORS, paint, toy, box, bake, still, put, at, many, loose, spark, rnd, puff, stars, burst, shout, tone: (...a) => { last = 0; tone(...a); }, thud, fanfare, pop, face, words, push, send, label, emote, leave, ease, show, sun, cam, ink, fat, steps, $, hands, get now() { return now; } };
fists = hands(kit, MODE === 'push' ? { power: 1.12, rest: .75 } : {}); kit.fists = fists; if (HALL) fists.things(); if (MODE === 'cook') Object.assign(fists, { pre() { }, post() { }, frame() { }, let_go() { }, hit(p) { p.act = (p.act || 0) + 1; } }); // the kitchen has other work for the hands
if (!HALL) { // another place: it gives back its rules
  document.body.classList.add('game', 'g-' + MODE); game = (await import(`/3d/${MODE}.js?v=${MODE === 'push' ? 6 : 5}`)).default(kit); for (const p of beans.values()) game.join(p); recolour();
}
requestAnimationFrame(frame);
window.HALL = { cam, scene, CHIP, WEAK, get level() { return level; }, get game() { return game; }, get now() { return now; }, get lost() { return lostOnes; }, get fists() { return fists; }, beans, toys, world, join, leave, eye, score, get ratio() { return ratio; }, gl, room: ROOM, fps: () => dts.length / dts.reduce((a, b) => a + b, 0), dts: () => [...dts] };
