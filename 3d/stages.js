/* Three programmes played in 3D: push, 闯关大冲刺 (run) and 火锅对战 (cook). They use the clock, the pause, the names and the result picture of the show; the game itself runs in room.js → play().
   If the 3D does not open, these programmes are skipped. No show content in this file. */
(() => {
  'use strict';
  if (!window.HALL3D || !HALL3D.play) return;
  const TEAMS = [['红队', '#ff644d'], ['蓝队', '#4aa8ff']], skip = () => () => command({ do: 'skip' });
  const people = l => l.filter(x => ids().includes(x.id));
  const phone = (title, text, act, each2) => d => { const s = HALL3D.seats(act), e = each2 ? each2(d) : {}; return { all: { title, text }, each: Object.fromEntries(ids().map(i => [i, { ...(e[i] || {}), ...(s[i] || {}) }])) }; };

  { const c = document.createElement('style'); c.textContent = '.g3n header > b { color: #fffaf0; }'; document.head.append(c); } // the arena is dark: a light title

  // ---------- push everybody off the island ----------
  const pushed = l => people(l).map(x => ({ id: x.id, n: x.n, p: x.pushes || 0 })).sort((a, b) => a.n - b.n), cup = podium('最后站着的人！', x => x.p ? `推下 ${x.p} 个` : `第 ${x.n} 名`);
  GAMES.push = {
    first: 'play', bg: '#8fdcff', stages: {
      play: {
        label: '推人下台', secs: 12 + 120 + 8, quiet: true, round: true, cls: 'g3 g3n', phone: phone('推人下台', '看大屏幕', 'push'),
        enter(d) { d.who = []; d.keep = {}; d.more = null; d.on = false; d.rank = null; },
        draw(d) { HALL3D.play('push', { d, end(l) { d.rank = pushed(l); if (d.rank.length) go('win'); else command({ do: 'skip' }); }, fail: skip() }); },
        next(d) { if (!d.rank) d.rank = pushed(HALL3D.result()); return d.rank.length ? 'win' : null; }
      },
      win: { ...cup, next: () => null, draw(d, box) { cup.draw(d, box); const m = [...d.rank].sort((a, b) => b.p - a.p)[0]; if (m && m.p > 0) box.insertAdjacentHTML('beforeend', `<p class="g3best in" style="${delay(3.6)}">推最多人：${esc(nameOf(m.id))}，${m.p} 个</p>`); } }
    }
  };

  // ---------- the obstacle course, two rounds ----------
  const ran = l => people(l).map(x => ({ id: x.id, n: x.n, p: x.pts || 0, best: x.best || 0, falls: x.falls || 0, pushes: x.pushes || 0 })).sort((a, b) => a.n - b.n), flag = podium('闯关冠军！', x => x.best ? `${x.p} 分 · 最快 ${x.best} 秒` : `${x.p} 分`);
  GAMES.run = {
    first: 'play', bg: '#a9e4ff', stages: {
      play: {
        label: '闯关大冲刺', secs: 10 + 80 + 7 + 80 + 8, quiet: true, round: true, cls: 'g3', phone: phone('闯关大冲刺', '看大屏幕', 'hit'),
        enter(d) { d.who = []; d.keep = {}; d.more = null; d.on = false; d.rank = null; },
        draw(d) { HALL3D.play('run', { d, end(l) { d.rank = ran(l); if (d.rank.length) go('win'); else command({ do: 'skip' }); }, fail: skip() }); },
        next(d) { if (!d.rank) d.rank = ran(HALL3D.result()); return d.rank.length ? 'win' : null; }
      },
      win: { ...flag, next: () => null, draw(d, box) { flag.draw(d, box); const m = [...d.rank].sort((a, b) => b.falls - a.falls)[0]; if (m && m.falls > 0) box.insertAdjacentHTML('beforeend', `<p class="g3best in" style="${delay(3.6)}">最爱游泳：${esc(nameOf(m.id))}，掉下去 ${m.falls} 次</p>`); } }
    }
  };

  // ---------- the hot pot kitchen, two teams ----------
  const even = (d, i) => { if (d.team[i] === undefined) { const n = [0, 1].map(t => ids().filter(x => d.team[x] === t && (HERE.has(x) || x === HOST)).length); d.team[i] = n[0] <= n[1] ? 0 : 1; } return d.team[i]; };
  const over = d => { const m = d.more && d.more.score || [0, 0]; d.score = m; d.best = [0, 1].map(t => { const l = people(d.last || []).filter(x => x.team === t && x.work > 0).sort((a, b) => b.work - a.work)[0]; return l ? l.id : 0; }); };
  GAMES.cook3 = {
    first: 'play', bg: '#ffc062', stages: {
      play: {
        label: '火锅对战', secs: 16 + 180 + 8, quiet: true, round: true, cls: 'g3',
        phone: phone('火锅对战', '看大屏幕', 'none', d => Object.fromEntries(ids().filter(i => d.team && d.team[i] !== undefined).map(i => [i, { title: '你是' + TEAMS[d.team[i]][0], team: ['红队 · 左边厨房', '蓝队 · 右边厨房'][d.team[i]] }]))),
        enter(d) { d.who = []; d.keep = {}; d.more = null; d.on = false; d.score = null; d.last = null; d.team = {}; shuffle(present()).forEach((i, k) => d.team[i] = k % 2); },
        draw(d) { HALL3D.play('cook', { d, extra: i => ({ team: even(d, i) }), end(l) { d.last = l; over(d); go('win'); }, fail: skip() }); },
        next(d) { if (!d.score) { d.last = HALL3D.result(); over(d); } return 'win'; }
      },
      win: {
        label: '哪一队赢了', round: false,
        phone: d => { const w = d.score[0] === d.score[1] ? -1 : d.score[0] > d.score[1] ? 0 : 1; return { all: { title: '看电视，哪一队赢了？' }, each: Object.fromEntries(ids().filter(i => d.team[i] !== undefined).map(i => [i, { title: w < 0 ? '平手！' : d.team[i] === w ? '你们赢了！' : '差一点点！', text: `红队 ${d.score[0]} 分，蓝队 ${d.score[1]} 分`, big: w < 0 ? '🤝' : d.team[i] === w ? '🏆' : '🍲', color: TEAMS[d.team[i]][1] }])) }; },
        draw(d, box) {
          const w = d.score[0] === d.score[1] ? -1 : d.score[0] > d.score[1] ? 0 : 1, by = t => ids().filter(i => d.team[i] === t && d.who.includes(i)), size = Math.max(by(0).length, by(1).length) > 10 ? 62 : 74;
          box.innerHTML = `<h1 class="ptitle in">${w < 0 ? '平手！' : TEAMS[w][0] + '赢了！'}</h1><div class="g3teams">${[0, 1].map(t => `<section class="in ${w === t ? 'won' : ''}" style="background:${TEAMS[t][1]};${delay(.5 + t * .4)}"><h2>${TEAMS[t][0]}<b>${d.score[t]}</b></h2><div>${by(t).map(i => hd(i, size)).join('')}</div>${d.best && d.best[t] ? `<p>最忙的厨师：${esc(nameOf(d.best[t]))}</p>` : ''}</section>`).join('')}</div>`;
          fx('drumroll', .5, { len: 1.6 }); fx('cheer', .8, { at: 1.6 }); setTimeout(() => { if (box.isConnected && S.stage === 'win') confetti(); }, 1600 / speed);
        },
        next: () => null
      }
    }
  };
  const css = document.createElement('style'); css.textContent = `.g3best{position:absolute;left:50%;bottom:-60px;transform:translateX(-50%);background:var(--paper);border:4px solid var(--ink);border-radius:18px;padding:6px 26px;font-size:30px;font-weight:900;white-space:nowrap}
.g3teams{display:flex;gap:34px;margin-top:22px}.g3teams section{width:560px;min-height:380px;border:5px solid var(--ink);border-radius:28px;padding:16px 22px;box-shadow:0 8px 0 var(--ink);color:#fff}.g3teams h2{display:flex;justify-content:space-between;align-items:center;font-size:44px;margin:0 0 10px}.g3teams h2 b{font-size:76px;line-height:1;font-variant-numeric:tabular-nums}.g3teams section>div{display:flex;flex-wrap:wrap;gap:8px}.g3teams p{margin:14px 0 0;font-size:27px;font-weight:900}.g3teams .won{outline:9px solid var(--gold)}`; document.head.append(css);

  const race = SHOW.findIndex(p => p.id === 'race');
  if (race >= 0 && !SHOW.some(p => p.id === 'push')) SHOW.splice(race + 1, 0, { id: 'push', ch: 5, time: '19:20', icon: '🏝️', name: '推人下台', game: 'push', sting: 'j_tug' }, { id: 'run', ch: 5, time: '19:22', icon: '🚧', name: '闯关大冲刺', game: 'run', sting: 'j_sport' }, { id: 'cook3', ch: 16, time: '19:25', icon: '🍲', name: '火锅对战', game: 'cook3', sting: 'j_food' });
  if (window.R33) R33();
})();
