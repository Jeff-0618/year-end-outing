/* The 3D hall between the programmes. Runs in the signed-in TV only. If a computer cannot show it, the dinner screen simply stays, and the programme goes on.
   The interface bus.js expects: window.ADEN_LOBBY = { mount, dispose }. The 3D page lives in a frame of its own; when a programme starts the frame is removed and nothing of it goes on running.
   A phone gets in with its private note (HALL3D.pass): a room number that is new every time and a key only that phone and this screen know. Names stay on this computer. */
/* Which phones are in the hall, for bus.js. Nothing else goes this way: the sticks have their own line. */
function hallSeats(tell) { const look = () => { if (started && !lost && !S.paused && link && S.prog === 'idle' && S.hall) tell(ids().map((i, k) => i === HOST || HERE.has(i) ? k : -1).filter(k => k >= 0)); }, t = setInterval(look, 300); look(); return () => clearInterval(t); }
(() => {
  window.NEW_RACE = true; if (!window.SHOWBUS) return;
  let cur = null, broken = '', game = null, missed = '';
  const can = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } }, able = can();
  const word = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
  const dispose = () => { if (cur) cur.stop(); };
  function mount(box, bus, options) {
    dispose(); const s = bus.read(); if (!s.allowed) return; if (!able || broken) { box.style.display = 'none'; return; } // the dinner screen underneath
    const id = s.mountId, keys = new Map(), seen = new Map(), me = cur = { id, room: word(16), ready: false, api: null }; let done = false, was = '', told = 0, off, line;
    const keyOf = me.keyOf = i => { if (!keys.has(i)) keys.set(i, word(12)); return keys.get(i); }, way = box.querySelector('.way'); if (way) { way.textContent = '📱 手机打开「游戏」，轻点打，按住抓人，放手丢'; way.style.cssText = 'left:26px;top:24px;bottom:auto;transform:none;font-size:21px'; }
    const end = () => { if (done) return false; done = true; clearInterval(clock); clearTimeout(late); removeEventListener('resize', fit); if (off) off(); try { if (me.api) me.api.close(); } catch { /* it goes anyway */ } frame.remove(); if (line) line(); if (cur === me) cur = null; return true; };
    me.stop = () => { if (end()) options.onExit?.(); };
    const fail = why => { if (done) return; broken = why; console.warn('3d hall', why); end(); box.style.display = 'none'; dirty = true; };
    const people = () => ids().filter(i => i === HOST || HERE.has(i)).slice(0, 40).map(i => ({ key: keyOf(i), name: String(nameOf(i)).slice(0, 12), color: bus.color(ids().indexOf(i)), bot: !!(window.TV_OPEN && TV_OPEN() === false && i !== HOST && !(window.TV_REAL && TV_REAL(i))) }));
    const fit = () => me.api && me.api.fit();
    function tick() {
      if (done || !me.api) return; const list = people(), t = JSON.stringify(list); if (t !== was) { was = t; me.api.people(list); }
      for (const i of ids()) { const a = A[i]; if (Array.isArray(a) && a[0] === id && typeof a[1] === 'number' && a[1] > (seen.get(i) || 0)) { seen.set(i, a[1]); me.api.state(keyOf(i), { n: a[1], x: a[2], y: a[3], h: a[4], j: a[5], e: a[6], a: a[7] || 0 }); } } // phones without a direct line
      if (Date.now() - told > 4000) { told = Date.now(); const m = me.api.ms(), f = Math.round(me.api.fps() / 5) * 5; if (f !== me.fps) { me.fps = f; dirty = true; } me.far = m.far; bus.ms = m.ms && m.ms.map(v => Math.max(10, Math.round(v / 10) * 10)); }
    }
    const frame = document.createElement('iframe'); frame.title = '3D'; frame.allow = 'autoplay'; frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:#ffd98a;opacity:0;transition:opacity .5s';
    me.guest = {
      room: me.room, fail, scale: () => Math.min(innerWidth / 1280, innerHeight / 720), sound: () => audio && [audio, out], light: () => !!S.light,
      ready(api) { if (done) return; clearTimeout(late); me.api = api; me.ready = true; frame.style.opacity = 1; dirty = true; tick(); }
    };
    frame.src = '/3d/tv.html?v=6#show'; const late = setTimeout(() => fail('太久没有打开'), 25000), clock = setInterval(tick, 90); addEventListener('resize', fit); box.prepend(frame);
    off = bus.on(r => { if (!r.allowed || r.mountId !== id || r.epoch !== s.epoch) me.stop(); });
    line = options.open?.(id, null, me.stop); // who is here, for the show
  }
  /* A programme played in 3D (stages.js): the same frame and the same line to the phones, but as a part of the running order. The clock, the pause and who takes part belong to the show.
     o: { d: the notes of this programme, extra(i) → { team }, end(list), fail(why) }. Whoever once took part stays in it, also when the phone is away for a while; a screen that is opened again goes on from d. */
  function play(mode, o) {
    if (game) game.stop(); const d = o.d, step = S.step, id = crypto.getRandomValues(new Uint32Array(1))[0] || 1, keys = new Map(), back = new Map(), seen = new Map(), me = game = { id, mode, room: word(16), ready: false, api: null }; let done = false, was = '', told = 0;
    me.keyOf = i => { if (!keys.has(i)) { const k = word(12); keys.set(i, k); back.set(k, i); } return keys.get(i); }; d.who = d.who || []; d.keep = d.keep || {};
    const box = document.createElement('div'); box.id = 'game3'; box.style.cssText = 'position:absolute;inset:0;z-index:2;overflow:hidden;background:' + (mode === 'push' ? '#140d3c' : '#8fdcff'); $('#tv').insertBefore(box, $('header'));
    const fit = () => me.api && me.api.fit(), byId = l => l.map(({ key, ...x }) => ({ id: back.get(key), ...x })).filter(x => ids().includes(x.id));
    me.stop = () => { if (done) return; done = true; clearInterval(clock); clearTimeout(late); removeEventListener('resize', fit); try { if (me.api) me.api.close(); } catch { /* it goes anyway */ } box.remove(); if (game === me) game = null; };
    const fail = why => { if (done) return; missed = why; console.warn('3d game', why); me.stop(); if (S.step === step) o.fail(why); };
    me.result = () => me.api ? byId(me.api.result() || []) : [];
    function tick() {
      if (done) return; if (S.step !== step || lost) return me.stop(); if (!me.api) return;
      for (const i of ids()) if (!d.who.includes(i) && (i === HOST || HERE.has(i))) { d.who.push(i); dirty = true; }
      const list = d.who.filter(i => ids().includes(i)).slice(0, 40).map(i => ({ key: me.keyOf(i), name: String(nameOf(i)).slice(0, 12), color: SHOWBUS.color(ids().indexOf(i)), bot: !!(window.TV_OPEN && TV_OPEN() === false && i !== HOST && !(window.TV_REAL && TV_REAL(i))), was: d.keep[i], ...(o.extra ? o.extra(i) : {}) })), t = list.map(p => [p.key, p.name, p.bot, p.team].join()).join('|');
      if (t !== was) { was = t; me.api.people(list); }
      for (const i of d.who) { const a = A[i]; if (Array.isArray(a) && a[0] === id && typeof a[1] === 'number' && a[1] > (seen.get(i) || 0)) { seen.set(i, a[1]); me.api.state(me.keyOf(i), { n: a[1], x: a[2], y: a[3], h: a[4], j: a[5], e: a[6], a: a[7] || 0 }); } }
      if (Date.now() - told > 4000) { told = Date.now(); me.far = me.api.ms().far; const f = Math.round(me.api.fps() / 5) * 5; if (f !== me.fps) { me.fps = f; dirty = true; } }
    }
    const frame = document.createElement('iframe'); frame.title = '3D'; frame.allow = 'autoplay'; frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;display:block;opacity:0;transition:opacity .4s';
    me.guest = {
      room: me.room, fail, scale: () => Math.min(innerWidth / 1280, innerHeight / 720), sound: () => audio && speed < 3 && [audio, out], tune: () => !!(window.SONGS && SONGS.now), paused: () => S.paused, light: () => !!S.light, time: gone, was: d.more,
      ready(api) { if (done) return; clearTimeout(late); me.api = api; me.ready = true; frame.style.opacity = 1; if (!d.on) { d.on = true; if (!S.paused && S.secs) { S.at = now(); S.ends = now() + S.secs * 1000 / speed; } } tick(); put(); }, // the clock starts when the picture is there
      save(list, more) { for (const x of byId(list)) { const { id: i, ...w } = x; d.keep[i] = w; } if (more) d.more = more; if (Date.now() - (me.kept || 0) > 3000) { me.kept = Date.now(); dirty = true; } },
      done(list, more) { if (done || S.step !== step) return; if (more) d.more = more; o.end(byId(list)); }
    };
    frame.src = '/3d/tv.html?v=6#show-' + mode; const late = setTimeout(() => fail('太久没有打开'), 20000), clock = setInterval(tick, 90); addEventListener('resize', fit); box.append(frame); if (!able) setTimeout(() => fail('这台电脑没有 3D'), 60);
  }
  window.ADEN_LOBBY = { mount, dispose };
  window.HALL3D = {
    get guest() { return game ? game.guest : cur && cur.guest; },
    play, able, result: () => game ? game.result() : [], stop: () => game && game.stop(),
    seats: act => game ? Object.fromEntries(ids().map(i => [i, { hall: { id: game.id, seat: ids().indexOf(i), color: SHOWBUS.color(ids().indexOf(i)), go: { r: game.ready ? game.room : '', k: game.keyOf(i), act } } }])) : {},
    pass: (i, h) => broken || !able ? null : h && cur && h.id === cur.id ? { ...h, go: { r: cur.ready ? cur.room : '', k: cur.keyOf(i), hit: 1 } } : h,
    flip() { if (broken) { broken = ''; SHOWBUS.fresh(); dispose(); } else { S.light = !S.light; const a = (game || cur || {}).api; if (a) a.light(); if (window.RACE3D && RACE3D.light) RACE3D.light(); } dirty = true; }, // the organiser's button
    button: () => able ? { id: 'hall3d', icon: '🧊', text: broken ? '再开一次大厅' : S.light ? '画面改回自动' : '画面省力一点' } : null,
    say: () => {
      const l = [], x = game || cur; if (window.RACE3D && RACE3D.say()) l.push(RACE3D.say()); if (missed) l.push('3D 游戏没打开（' + missed + '），已经跳过。'); if (broken) l.push('3D 大厅停了（' + broken + '），电视先放晚餐画面，节目照常。'); if (!able) l.push('这台电脑打不开 3D：没有大厅，3D 游戏会跳过。请换一台，或在 Chrome 设置打开「硬件加速」。');
      if (x && x.far) l.push('有 ' + x.far + ' 支手机没有直连，会慢一点。'); if (x && x.fps) l.push('大荧幕画面约 ' + x.fps + ' 帧' + (x.api && x.api.bare ? '：Chrome 没有用到显卡，请到 Chrome 设置 → 系统，打开「图形加速」，再重开 Chrome。' : x.fps < 40 ? '，有点慢：接上电源，或按「画面省力一点」。' : '。')); return l.join(' ');
    }
  };
})();
