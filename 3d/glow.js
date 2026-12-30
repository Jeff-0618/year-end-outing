// A soft glow over a 3D picture, for everything that shines: neon, lamps, sparks. Call draw() right after gl.render(scene, cam).
// It takes the finished picture from the canvas, keeps only what is bright, blurs that at a quarter and at a sixteenth of the size and adds it again, with darker corners.
// One copy and seven small pictures: a laptop with built-in graphics can do it. Made here, nothing copied.
import * as T from 'three';
const VERT = 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
export function glow(gl, o = {}) {
  const O = { from: .62, near: .55, wide: .75, streak: .4, dark: .38, ...o }, quad = new T.Mesh(new T.PlaneGeometry(2, 2)), scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), dots = new T.Vector2(), zero = new T.Vector2(); quad.frustumCulled = false; scene.add(quad);
  const mat = (frag, uniforms, more) => new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: 'varying vec2 v; ' + frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...more }), u = value => ({ value });
  const pick = mat('uniform sampler2D a; uniform vec2 d; uniform float f; void main() { vec3 s = vec3(0.); for (int i = 0; i < 4; i++) { vec3 c = texture2D(a, v + d * vec2(i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1.)).rgb; float h = max(c.r, max(c.g, c.b)), l = min(c.r, min(c.g, c.b)), sat = h > 0. ? (h - l) / h : 0.; s += c * smoothstep(f, 1., h) * mix(.3, 1.15, sat); } gl_FragColor = vec4(s * .25, 1.); }', { a: u(null), d: u(new T.Vector2()), f: u(O.from) });
  const blur = mat('uniform sampler2D a; uniform vec2 d; void main() { vec3 s = texture2D(a, v).rgb * .227; s += (texture2D(a, v + d * 1.385).rgb + texture2D(a, v - d * 1.385).rgb) * .316; s += (texture2D(a, v + d * 3.231).rgb + texture2D(a, v - d * 3.231).rgb) * .0703; gl_FragColor = vec4(s, 1.); }', { a: u(null), d: u(new T.Vector2()) });
  const line = mat('uniform sampler2D a; uniform float d; void main() { vec3 s = vec3(0.); float w = 0.; for (int i = -9; i <= 9; i++) { float k = exp(-abs(float(i)) * .23); s += texture2D(a, v + vec2(float(i) * d * 2.4, 0.)).rgb * k; w += k; } gl_FragColor = vec4(s / w, 1.); }', { a: u(null), d: u(0) });
  const sum = mat('uniform sampler2D a, b, c; uniform vec4 k; void main() { vec3 s = texture2D(a, v).rgb * k.x + texture2D(b, v).rgb * k.y + texture2D(c, v).rgb * vec3(.5, .75, 1.2) * k.z; vec2 e = (v - .5) * vec2(1.05, 1.); gl_FragColor = vec4(s, smoothstep(.12, .62, dot(e, e) * 1.55) * k.w); }', { a: u(null), b: u(null), c: u(null), k: u(new T.Vector4(O.near, O.wide, O.streak, O.dark)) }, { transparent: true, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
  let shot = null, t = [], w = 0, h = 0; const target = (a, b) => new T.WebGLRenderTarget(Math.max(2, a), Math.max(2, b), { depthBuffer: false, generateMipmaps: false });
  function make() { free(); shot = new T.FramebufferTexture(w, h); shot.minFilter = shot.magFilter = T.LinearFilter; shot.generateMipmaps = false; const q = [w >> 2, h >> 2], s = [w >> 4, h >> 4]; t = [target(...q), target(...q), target(...s), target(...s), target(...s)]; }
  function free() { if (shot) shot.dispose(); for (const x of t) x.dispose(); shot = null; t = []; }
  function pass(m, to) { quad.material = m; gl.setRenderTarget(to); gl.render(scene, cam); }
  function soft(a, b, k = 1) { blur.uniforms.a.value = a.texture; blur.uniforms.d.value.set(k / a.width, 0); pass(blur, b); blur.uniforms.a.value = b.texture; blur.uniforms.d.value.set(0, k / a.height); pass(blur, a); }
  return {
    set: x => { Object.assign(O, x); sum.uniforms.k.value.set(O.near, O.wide, O.streak, O.dark); pick.uniforms.f.value = O.from; },
    draw() {
      gl.getDrawingBufferSize(dots); if (dots.x !== w || dots.y !== h) { w = dots.x; h = dots.y; make(); }
      const was = gl.autoClear, sh = gl.shadowMap.autoUpdate; gl.autoClear = false; gl.shadowMap.autoUpdate = false; gl.copyFramebufferToTexture(shot, zero);
      pick.uniforms.a.value = shot; pick.uniforms.d.value.set(1 / w, 1 / h); pass(pick, t[0]); soft(t[0], t[1]); blur.uniforms.a.value = t[0].texture; blur.uniforms.d.value.set(.7 / t[0].width, .7 / t[0].height); pass(blur, t[2]); soft(t[2], t[3], 1.15); line.uniforms.a.value = t[2].texture; line.uniforms.d.value = 1 / t[2].width; pass(line, t[4]);
      sum.uniforms.a.value = t[0].texture; sum.uniforms.b.value = t[2].texture; sum.uniforms.c.value = t[4].texture; pass(sum, null); gl.autoClear = was; gl.shadowMap.autoUpdate = sh;
    },
    close: free
  };
}
