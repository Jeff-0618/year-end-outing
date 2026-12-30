// The rules of the race for the test page (/3d/race.html): two minutes, 28 corners, two presses in each. One before the green light, one on it.
// The green light gets shorter from corner to corner, from 1.4 s to a line, and a corner is worth more and more (x1 to x5). Exactly on gold counts x3, near it x2, anywhere on green x1.
export const DUR = 120, CORNERS = 28, LEN = DUR / CORNERS, GAIN = [7, 4]; // metres for a corner: with and without the first press
const MID = [2.69, 2.34, 3.05, 2.57, 2.97, 2.41, 2.8, 3.12, 2.28, 2.66], WIDE = 1.38, LINE = .12, width = k => WIDE * (LINE / WIDE) ** ((k / (CORNERS - 1)) ** 1.15);
export function section(t) {
  const index = Math.min(CORNERS - 1, Math.floor(Math.max(0, t) / LEN)), open = width(index), half = open / 2, start = MID[index % MID.length] - half;
  return { index, u: t - LEN * index, start, end: start + open, open, mult: 1 + Math.floor(index * 5 / CORNERS), len: LEN, p: Math.min(half, Math.max(.3 * half, .04)), q: Math.min(half, Math.max(.65 * half, .06)) };
}
// what somebody did in corner k; list = the times of all presses
export function judge(list, k) {
  const s = section(k * LEN + .001), mine = list.filter(x => Math.floor(x / LEN) === k).map(x => x - k * LEN), full = mine.length > 0 && mine[0] < s.start, h = full ? mine[1] : mine[0], off = Math.abs(h - s.start - s.open / 2);
  const tier = h === undefined || h < s.start || h > s.end ? 0 : off <= s.p ? 3 : off <= s.q ? 2 : 1; return { full, h, tier, early: h < s.start, gain: tier ? GAIN[full ? 0 : 1] * tier * s.mult : h === undefined ? 0 : 1 };
}
export function race() {
  const cars = []; let last = 0;
  function count(c) { c.done = []; for (let k = 0; k < CORNERS; k++) { const j = judge(c.list, k); if (j.full) c.done.push([k * LEN + c.list.find(x => Math.floor(x / LEN) === k) - k * LEN, 4]); if (j.h !== undefined) c.done.push([k * LEN + j.h, j.gain, k, j]); } }
  return {
    cars, add(c) { Object.assign(c, { list: [], done: [], position: 0, rank: cars.length + 1, power: 0, tier: 0, locked: false }); cars.push(c); return c; },
    drop(c) { const i = cars.indexOf(c); if (i >= 0) cars.splice(i, 1); },
    clear() { for (const c of cars) { c.list = []; c.done = []; c.position = 0; } cars.forEach((c, i) => { c.rank = i + 1; }); last = 0; },
    press(c, t) { if (!(t >= 0 && t < DUR) || c.list.length > 90 || c.list.some(x => Math.abs(x - t) < .03)) return; c.list.push(t); c.list.sort((a, b) => a - b); count(c); },
    at(t) {
      const k = section(t).index; for (const c of cars) { c.locked = false; c.power = c.tier = 0; let p = 43 * t; for (const [s, g, n, j] of c.done) { if (s > t) continue; p += g * (1 - (1 - Math.min(1, (t - s) / .88)) ** 2); if (n === k) { c.locked = true; c.tier = j.tier; c.power = j.tier ? j.full ? 2 : 1 : 0; } } c.position = p; }
      [...cars].sort((a, b) => b.position - a.position || a.rank - b.rank).forEach((c, i) => { c.rank = i + 1; }); last = t; return { t, cars };
    },
    result: () => [...cars].sort((a, b) => a.rank - b.rank).map(c => ({ c, hit: c.done.filter(d => d[3]?.tier).length, best: c.done.filter(d => d[3]?.tier === 3).length }))
  };
}
// a pretend driver: some are very exact, some are not
export function robot(skill) { const l = []; for (let k = 0; k < CORNERS; k++) { const s = section(k * LEN + .001), g = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(Math.random() * Math.PI * 2); if (Math.random() > .05) l.push(k * LEN + .3 + Math.random() * Math.max(.3, s.start - .6)); if (Math.random() > .04) l.push(k * LEN + s.start + s.open / 2 + g * skill); } return l.filter(x => x > 0 && x < DUR); }
