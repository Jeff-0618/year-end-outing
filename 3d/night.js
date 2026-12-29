// The hall in the evening: violet and blue, with many small warm lights (Jeff, 30 Dec 2026).
// Made for a laptop without its own graphics card: not one lamp here is a real light. A bulb is a small ball that is always bright, its glow is one flat picture turned to the camera,
// and the light on the ground is painted once. All bulbs are one draw call, all glows another.
export function night({ T, scene, W, D, toy, box, bake, turn }) {
  const bulbs = [], glows = [], wire = [], still = [], lit = [], pools = [], WARM = '#ffd257', warm = (x, y, z, size = 1.5, tint = WARM) => glows.push([x, y, z, size, tint]);
  const bulb = (x, y, z, r = .13, size = 1.5, tint = WARM) => { bulbs.push([x, y, z, r]); warm(x, y, z, size, tint); }, at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const line = (a, b, hang, n, size) => { // a wire between two poles, with bulbs
    let was = a; for (let i = 1; i <= n + 1; i++) { const k = i / (n + 1), p = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(k * Math.PI) * hang, a[2] + (b[2] - a[2]) * k]; wire.push(...was, ...p); if (i <= n) bulb(p[0], p[1] - .12, p[2], .13, size); was = p; }
  };
  const pole = (x, z, h, y = 0) => still.push(at(toy(new T.CylinderGeometry(.07, .09, h, 8), '#2f2a55', .02, false), x, y + h / 2, z));
  const paper = (x, y, z, r, c) => { // a round paper lantern
    const g = new T.SphereGeometry(r, 16, 12); g.scale(1, .86, 1); lit.push(at(toy(g, c, .035, false), x, y, z)); for (const s of [-1, 1]) still.push(at(toy(new T.CylinderGeometry(r * .4, r * .4, r * .2, 12), '#5a3a4a', .015, false), x, y + s * r * .86, z)); warm(x, y, z, r * 6.4, '#ffb53a');
  };
  const lamp = (x, z) => { // a street lamp
    const y = -1.2; pole(x, z, 4.1, y); still.push(at(toy(new T.CylinderGeometry(.3, .36, .24, 10), '#2f2a55', .02, false), x, y + .12, z), at(toy(new T.ConeGeometry(.52, .4, 6), '#2f2a55', .025, false), x, y + 5.06, z)); lit.push(at(toy(new T.CylinderGeometry(.4, .27, .78, 6), '#ffd982', .03, false), x, y + 4.46, z)); warm(x, y + 4.46, z, 5.4); pools.push([x, z, 6, .92]);
  };
  // behind the room and along both sides
  const post = [-W - .3, -7.6, 0, 7.6, W + .3]; post.forEach(x => pole(x, -D - .5, 4.7)); for (let i = 0; i < 4; i++) { line([post[i], 4.65, -D - .5], [post[i + 1], 4.65, -D - .5], .75, 9, 1.9); paper((post[i] + post[i + 1]) / 2, 3.15, -D + .3, .44, ['#ff9a4a', '#ffbf4d'][i % 2]); }
  for (const s of [-1, 1]) {
    const x = s * (W + .3), zs = [-D - .5, -3.2, 3.2, D + .2]; zs.slice(1).forEach(z => pole(x, z, 2.9)); for (let i = 0; i < 3; i++) line([x, i ? 2.85 : 4.65, zs[i]], [x, 2.85, zs[i + 1]], .6, 7, 1.75);
    lamp(s * 18.7, -7.6); lamp(s * 17.6, -1.4); lamp(s * 16.8, 5.2);
    for (const z of [-2.5, 2.5]) bulb(s * (W - 1.6), 3.18, z, .15, 2.1); // on the goals
  }
  for (let i = 0; i < 14; i++) bulb(-W + 1.15 + i * 2.13, .4, D + .3, .12, 1.75); // along the front edge
  paper(-14.55, 3.0, -8.9, .4, '#ffbf4d'); paper(-12.85, 3.0, -8.9, .4, '#ff9a4a');
  // round trees and bushes in the dark, some with lights in them
  const green = ['#3b6a86', '#356078', '#45628f'], ball = r => new T.IcosahedronGeometry(r, 2);
  [[-19.6, -11.6, 1.7], [-15.8, -12.6, 2.1], [-10.6, -12.4, 1.9], [10.4, -12.4, 1.9], [15.6, -12.6, 2.1], [19.7, -11.6, 1.7], [-19.7, -3.8, 1.1], [19.8, -4, 1.1], [-18.4, 2.4, .9], [18.5, 2.2, .9], [-17.4, 8.6, .8], [17.5, 8.4, .8]].forEach(([x, z, r], i) => {
    const up = i < 6 ? 2.6 : -.5; still.push(at(toy(ball(r), green[i % 3], .05, false), x, up, z)); if (i < 6) for (let k = 0; k < 6; k++) { const a = k * 1.9 + i, h = -.5 + k * .28; bulb(x + Math.sin(a) * r * .8, up + h * r, z + r * .72, .1, 1.25); }
  });
  const dots = (n, geo, mat) => { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; scene.add(m); return m; }, M = new T.Matrix4(), V = new T.Vector3(), S = new T.Vector3(), C = new T.Color(), Q = new T.Quaternion();
  const lights = dots(bulbs.length, new T.SphereGeometry(1, 10, 8), new T.MeshBasicMaterial({ color: '#fff2b0', fog: false })); bulbs.forEach(([x, y, z, r], i) => lights.setMatrixAt(i, M.compose(V.set(x, y, z), Q, S.setScalar(r))));
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, 1], [.1, .92], [.22, .56], [.42, .25], [.7, .07], [1, 0]].forEach(([k, a]) => r.addColorStop(k, `rgba(255,255,255,${a})`)); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const halo = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, fog: false }), FLY = 16, glow = dots(glows.length + FLY, new T.PlaneGeometry(1, 1), halo); glow.renderOrder = 5;
  glows.forEach(([x, y, z, s, t], i) => { glow.setMatrixAt(i, M.compose(V.set(x, y, z + .2), turn, S.setScalar(s))); glow.setColorAt(i, C.set(t)); }); const flies = Array.from({ length: FLY }, (_, i) => { glow.setColorAt(glows.length + i, C.set(i % 3 ? '#ffe08a' : '#ffc46a')); return { x: (i * 7.3) % 34 - 17, z: (i * 4.7) % 20 - 10.5, h: 1.6 + i % 5 * .55, k: i * 1.7 }; });
  { const w = new T.BufferGeometry(); w.setAttribute('position', new T.Float32BufferAttribute(wire, 3)); scene.add(new T.LineSegments(w, new T.LineBasicMaterial({ color: '#241f45' }))); }
  scene.add(bake(still)); { const b = bake(lit); b.children[0].material = new T.MeshBasicMaterial({ vertexColors: true, fog: false }); b.children[0].castShadow = b.children[0].receiveShadow = false; scene.add(b); }
  // light painted on the ground: outside, and on the floor of the hall
  const picture = (g, w, h, half, spots) => { const k = w / half[0] / 2; for (const [x, z, r, a, t = '255,196,92'] of spots) { const X = (x + half[0]) * k, Y = (z + half[1]) * k, q = g.createRadialGradient(X, Y, 0, X, Y, r * k); q.addColorStop(0, `rgba(${t},${a})`); q.addColorStop(.45, `rgba(${t},${a * .38})`); q.addColorStop(1, `rgba(${t},0)`); g.fillStyle = q; g.fillRect(0, 0, w, h); } };
  const far = document.createElement('canvas'); far.width = 768; far.height = 576; { const g = far.getContext('2d'); g.fillStyle = '#363478'; g.fillRect(0, 0, 768, 576); picture(g, 768, 576, [40, 30], pools); } const map = new T.CanvasTexture(far); map.colorSpace = T.SRGBColorSpace;
  const out = new T.Mesh(new T.PlaneGeometry(80, 60), new T.MeshBasicMaterial({ map })); out.rotation.x = -Math.PI / 2; out.position.y = -1.22; scene.add(out);
  const edge = []; for (let x = -13; x <= 13; x += 3.7) edge.push([x, -D, 4.4, .6], [x, D, 3.4, .6]); for (const s of [-1, 1]) for (let z = -7.5; z <= 7.5; z += 3.7) edge.push([s * W, z, 4, .56]); edge.push([0, 0, 12, .12]);
  return {
    floor: (g, w, h) => picture(g, w, h, [W, D], edge),
    frame(now) { halo.opacity = .93 + Math.sin(now * 1.3) * .05; flies.forEach((f, i) => { const a = now * .22 + f.k, b = Math.max(0, Math.sin(now * .9 + f.k * 2)); glow.setMatrixAt(glows.length + i, M.compose(V.set(f.x + Math.sin(a) * 2.2, f.h + Math.sin(a * 2.3) * .5, f.z + Math.cos(a * .8) * 1.6), turn, S.setScalar(.25 + b * .75))); }); glow.instanceMatrix.needsUpdate = true; }
  };
}
