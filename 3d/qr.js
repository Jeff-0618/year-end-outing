// a small QR code (byte mode, level M, up to 42 letters) as rows of true and false
export function qr(text) {
  const b = [...new TextEncoder().encode(text)], v = [14, 26, 42].findIndex(n => b.length <= n) + 1; if (!v) throw new Error('too long');
  const size = 17 + 4 * v, data = [16, 28, 44][v - 1], ec = [10, 16, 26][v - 1], bin = (x, n) => x.toString(2).padStart(n, '0');
  let bits = '0100' + bin(b.length, 8) + b.map(x => bin(x, 8)).join(''); bits += '0'.repeat(Math.min(4, data * 8 - bits.length)); bits += '0'.repeat((8 - bits.length % 8) % 8);
  const d = bits.match(/.{8}/g).map(x => parseInt(x, 2)); for (let i = 0; d.length < data; i++) d.push(i % 2 ? 17 : 236);
  const exp = [], log = {}; for (let i = 0, x = 1; i < 255; i++) { exp.push(x); log[x] = i; x = x * 2 ^ (x > 127 ? 285 : 0); }
  const mul = (a, c) => a && c ? exp[(log[a] + log[c]) % 255] : 0; let g = [1]; for (let i = 0; i < ec; i++) g = [...g, 0].map((a, k) => a ^ mul(k ? g[k - 1] : 0, exp[i]));
  const r = [...d, ...Array(ec).fill(0)]; for (let i = 0; i < data; i++) { const k = r[i]; g.forEach((c, j) => { r[i + j] ^= mul(c, k); }); }
  const code = [...d, ...r.slice(data)].map(x => bin(x, 8)).join(''), m = Array.from({ length: size }, () => Array(size).fill(null));
  const square = (y, x, n, f) => { const e = n === 7 ? 1 : 0; for (let i = -e; i < n + e; i++) for (let j = -e; j < n + e; j++) if (m[y + i]?.[x + j] !== undefined) m[y + i][x + j] = f(Math.max(Math.abs(i - (n >> 1)), Math.abs(j - (n >> 1)))); };
  for (const [y, x] of [[0, 0], [0, size - 7], [size - 7, 0]]) square(y, x, 7, k => k !== 2 && k !== 4); if (v > 1) square(size - 9, size - 9, 5, k => k !== 1);
  for (let i = 8; i < size - 8; i++) m[6][i] = m[i][6] = i % 2 === 0;
  let e = 0; e ^= 0b101010000010010; for (let i = 0; i < 15; i++) { const w = !!(e >> i & 1); m[i < 6 ? i : i < 8 ? i + 1 : size - 15 + i][8] = w; m[8][i < 8 ? size - 1 - i : i === 8 ? 7 : 14 - i] = w; } m[size - 8][8] = true;
  for (let x = size - 1, up = true, k = 0; x > 0; x -= 2, up = !up) { if (x === 6) x--; for (let q = 0; q < size; q++) { const y = up ? size - 1 - q : q; for (const c of [x, x - 1]) if (m[y][c] === null) { m[y][c] = (code[k] === '1') !== ((y + c) % 2 === 0); k++; } } }
  return m;
}
