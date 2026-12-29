/* The Game tab on a member's phone. The big screen is the host: this file only draws the note it receives and hands in the answer.
   It knows no questions and no answers, and the tab stays away until the database says there is a game (me.play).
   A note: { kind: wait|ready|pick|tap|button, tag, title, text, big, ends, secs, paused, locked, button, options, look, min, max, block, secret, peek }.
   The organiser's phone also loads desk.js (the control panel); every other phone never asks for it. */
(function () {
  'use strict';
  var Y = window.YEC, esc = Y.esc, box = document.getElementById('game');
  var W = {
    en: { tab: 'Game', idleH: 'The TV is not on yet', idleP: 'Keep this page open. It starts by itself.', got: 'Got it. You can still change it.', gotNo: 'Got it.', pick: 'Choose {n}', left: '{n} more', up: 'Time is up. Look at the TV.', pause: 'Paused', off: 'No connection. Trying again…', hold: 'Hold to see', secret: 'Only for you. Do not let anyone see.', taps: 'taps', start: 'The game is starting', sec: '{n} s', peek: 'Others chose', hall: 'Play in the hall', restH: 'Games are coming', restP: 'They start at the dinner on 31 December. Nothing to press yet. Just keep your phone charged.' },
    zh: { tab: '游戏', idleH: '电视还没有开', idleP: '这一页开着就好，等一下会自己开始。', got: '收到了，时间到之前还可以改。', gotNo: '收到了。', pick: '选 {n} 个', left: '还差 {n} 个', up: '时间到，看电视。', pause: '暂停中', off: '没有网络，重新连接中…', hold: '按住才看得到', secret: '只给你看，不要给别人看到。', taps: '下', start: '游戏开始了', sec: '{n} 秒', peek: '别人选了', hall: '进大厅玩', restH: '游戏快来了', restP: '12 月 31 日晚餐时开始。现在还不用按什么，记得先把手机充满电。' }
  };
  function w(k, n) { return W[Y.lang()][k].replace('{n}', n); }

  var v = null, rev = 0, step = '', draft = [], sent = false, pending, taps = 0, tapped = 0, offset = 0, fails = 0, busy = false, on = false, timer, clock, lockd = null, ready = false;
  function active() { return ready && Y.tab() === 'game'; }
  function nowServer() { return Date.now() + offset; }
  function leftMs() { return v && v.ends ? v.ends - nowServer() : null; }
  function over() { var l = leftMs(); return !v || v.locked || v.paused || (l !== null && l <= 0); }

  /* ---------- talking to the room ---------- */
  function sync() {
    clearTimeout(timer);
    var key = Y.token(); if (!key || !ready || document.hidden) return;
    if (busy) { timer = setTimeout(sync, 120); return; }
    if (tapped !== taps) { tapped = taps; pending = taps; }
    var out = pending, asked = step, t0 = Date.now(); busy = true;
    Y.rpc('play_sync', { p_token: key, p_seen: rev, p_step: out === undefined ? '' : step, p_answer: out === undefined ? null : out }).then(function (r) {
      busy = false; if (key !== Y.token()) { sync(); return; }
      var was = fails; fails = 0; offset = r.now - (t0 + Date.now()) / 2;
      if (pending === out) pending = undefined;
      if(v&&v.market&&r.step===step&&Array.isArray(r.mine)&&r.mine.length>draft.length)draft=r.mine;
      if (r.open === false) { Y.reload(); return; }              /* the room was closed: this tab goes away */
      if (!r.on) { if (v || was) { v = null; rev = 0; step = ''; draw(); } }
      else if (r.view) take(r, asked);
      else if (was) draw();
      if (on !== !!r.on) { on = !!r.on; if (on) { if (Y.tab() !== 'game' && Y.tab() !== 'desk') { Y.toast(w('start')); Y.show('game'); } awake(); } }
      next();
    }, function (e) {
      busy = false; fails++;
      if (e.status === 401) { v = null; on = false; Y.reload(); } else if (fails === 2) draw();
      next();
    });
  }
  function next() {
    var wait = !active() ? 4000 : v && v.kind === 'tap' && !v.locked ? 450 : 1000, l = leftMs();
    if (l > 0 && l + 120 < wait) wait = l + 120;           /* be there right when the time is up */
    if (fails) wait = Math.min(8000, 700 * Math.pow(2, fails));
    clearTimeout(timer); timer = setTimeout(sync, wait);
  }
  function take(r) {
    rev = r.rev; var fresh = r.step !== step, had = v; v = r.view; faces();
    if (fresh) {
      step = r.step; pending = undefined; taps = tapped = typeof r.mine === 'number' ? r.mine : 0; draft = Array.isArray(r.mine) ? r.mine : []; sent = r.mine !== null && r.mine !== undefined;
      if (had && v.kind !== 'wait') try { navigator.vibrate(70); } catch (e) { /* not on this phone */ }
      if (active()) window.scrollTo(0, 0);
    }
    draw();
  }
  function answer(a) { pending = a; sent = true; sync(); }
  function awake() { if (navigator.wakeLock && active() && on && !lockd) navigator.wakeLock.request('screen').then(function (l) { lockd = l; l.addEventListener('release', function () { lockd = null; }); }, function () { /* battery saver */ }); }

  /* ---------- drawing ---------- */
  function star() { return '<button type="button" class="pstar" data-star' + (Y.desk ? '' : ' disabled') + ' aria-label="' + (Y.desk ? '控制板' : '') + '"><img src="' + Y.STAR + '" alt=""></button>'; }
  /* the faces: one picture in the private store. Its address (good for some hours) comes with the private note, never from this site; without it there is the letter, as before */
  var faceUrl = '', faceAsk = '';
  function face(n) {
    var f = v && v.faces, i = f && f.n ? f.n[n] : undefined; if (i === undefined || !faceUrl) return Y.av(n);
    return '<span class="av face" aria-hidden="true" style="background-position:' + i % 5 * 25 + '% ' + Math.floor(i / 5) * 100 / 3 + '%"></span>';
  }
  function faces() {
    var u = v && v.faces && v.faces.u; if (!u || faceUrl || u === faceAsk) return; faceAsk = u; var p = new Image();
    p.onload = function () { if (faceUrl) return; faceUrl = u; document.documentElement.style.setProperty('--faces', 'url("' + u + '")'); draw(); }; p.onerror = function () { if (faceAsk === u) faceAsk = ''; }; p.src = u;
  }
  function secretCard() {
    var s = v.secret; if (!s) return '';
    return '<button type="button" class="secret' + (v.kind === 'ready' ? ' wide' : '') + '" data-hold><span class="cover">🤫 <b>' + w('hold') + '</b><small>' + w('secret') + '</small></span>' +
      '<span class="open">' + (s.icon ? '<i>' + esc(s.icon) + '</i>' : '') + '<b>' + esc(s.big) + '</b>' + (s.text ? '<small>' + esc(s.text) + '</small>' : '') + (s.people ? '<em>' + s.people.map(function (n) { return '<u>' + face(n) + esc(n) + '</u>'; }).join('') + '</em>' : '') + '</span></button>';
  }
  function option(o) {
    var isOn = draft.indexOf(o.id) >= 0, look = v.look || 'list';
    return '<button type="button" class="opt" data-opt="' + esc(o.id) + '" aria-pressed="' + isOn + '"' + (o.color ? ' style="background:' + esc(o.color) + '"' : '') + '>' +
      (look === 'people' ? face(o.label) : o.icon ? '<i>' + esc(o.icon) + '</i>' : '') + (o.label ? '<b' + (look === 'people' && String(o.label).length > 8 ? ' class="lg"' : '') + '>' + esc(o.label) + '</b>' : '') + (o.sub ? '<small>' + esc(o.sub) + '</small>' : '') + '</button>';
  }
  /* A race: two presses in every corner, one to load and one while the light is green. The phone sends when it was pressed, so a slow network costs nobody a place. */
  function beat() {
    var B = v && v.beat, l = leftMs(); if (!B) return null; if (v.paused) return { say: w('pause'), x: 0 };
    var t = l === null ? -1 : B.secs - l / 1000 * (B.secs / v.secs) - B.from, k = Math.floor(t / B.len), u = t - k * B.len, S = B.say;
    if (t < 0) return { say: S.pre, x: 0 }; if (k >= B.at.length) return { say: S.end, x: 0 };
    var open = B.opens ? B.opens[k] : B.open, a = B.at[k], z = a + open, mine = draft.filter(function (x) { return Math.floor(x / B.len) === k; }).map(function (x) { return x - k * B.len; }), full = mine.length > 0 && mine[0] < a, h = full ? mine[1] : mine[0];
    var r = { t: t, k: k, x: u / B.len, a: a / B.len, w: open / B.len, n: (B.mult ? '×' + B.mult[k] + '　' : '') + (k + 1) + ' / ' + B.at.length };
    if (h !== undefined) { r.done = true; r.hit = h >= a && h <= z; r.say = h < a ? S.early : h > z ? S.miss : !full ? S.part : 1 - Math.abs(h - a - open / 2) / (open / 2) > .65 ? S.great : S.good; r.look = r.hit ? 'good' : 'bad'; }
    else if (u > z) { r.done = true; r.say = S.miss; r.look = 'bad'; }
    else if (u >= a) { r.say = full ? S.go : S.fuel; r.look = 'go'; } else { r.say = full ? S.wait : S.gas; r.look = full ? 'wait' : ''; }
    return r;
  }
  var beating = 0;
  function paintBeat() {
    cancelAnimationFrame(beating); var m = box.querySelector('.beat'), r = m && beat(); if (!r) return;
    var b = box.querySelector('.gas'), on = r.t !== undefined, t = b.firstChild; m.style.visibility = on ? '' : 'hidden';
    if (on) { m.children[0].style.left = r.a * 100 + '%'; m.children[0].style.width = r.w * 100 + '%'; m.className = 'beat' + (r.w < .07 ? ' line' : ''); m.children[1].style.left = r.x * 100 + '%'; }
    if (t.textContent !== r.say) { t.textContent = r.say; b.lastChild.textContent = r.n || ''; b.className = 'tapper gas ' + (r.look || ''); }
    beating = requestAnimationFrame(paintBeat);
  }
  function body() {
    var k = v.kind, dead = over(), n = v.max || 1;
    if (k === 'ready') return '<button type="button" class="btn primary huge" data-ready' + (sent || dead ? ' disabled' : '') + '>' + (sent ? '✓ ' + w('gotNo') : esc(v.button)) + '</button>';
    if (k === 'tap' && v.beat) return '<div class="beat"><i></i><u></u></div><button type="button" class="tapper gas" data-tap><b></b><small></small></button>';
    if (k === 'tap') return '<button type="button" class="tapper" data-tap' + (dead ? ' disabled' : '') + (v.color ? ' style="background:' + esc(v.color) + '"' : '') + '><b>' + (v.locked ? esc(v.button || '…') : taps) + '</b>' + (v.locked ? '' : '<small>' + w('taps') + '</small>') + '</button>';
    if (k === 'button') return '<button type="button" class="tapper red" data-red' + (sent || dead ? ' disabled' : '') + '><b>' + (sent ? '💨' : esc(v.button)) + '</b></button>';
    if (k === 'pick') return (v.peek && v.peek.length ? '<p class="peek">' + w('peek') + ' <b>' + v.peek.map(esc).join(' ') + '</b></p>' : '') +
      '<div class="opts ' + (v.look || 'list') + (v.look === 'people' && faceUrl && v.faces ? ' faces' : '') + (dead ? ' dead' : '') + '">' + v.options.map(option).join('') + '</div><p class="say" aria-live="polite">' + say(n) + '</p>';
    if (v.hall && Y.pad) return '<button type="button" class="btn primary huge" data-hall>' + w('hall') + '</button>';
    return '';
  }
  function say(n) {
    if (v.paused) return w('pause');
    if (over()) return w('up');
    if (draft.length >= (v.min || 1)) return '✓ ' + w('got');
    return n > 1 ? (draft.length ? w('left', (v.min || 1) - draft.length) : w('pick', v.min || n)) : '';
  }
  function room() { document.body.classList.toggle('playing', !!v && v.kind !== 'wait' && active()); } // during a game the page heading makes room
  var inputs31=[], last31=0, mount31=null, sent31=0, wait31=0;
  function send31(){clearTimeout(wait31);wait31=0;sent31=Date.now();if(v&&v.steps31&&v.hall&&!over())answer([mount31,inputs31])} /* at most every 0.4 s; the last five steps go together, so none is lost */
  function steps31(h) {
    if(mount31!==h.id){mount31=h.id; inputs31=[]}
    box.className='wrap game';
    box.innerHTML='<section class="board" style="padding:18px;text-align:center"><h2>ADEN 大厅 · '+(Number(h.seat)+1)+' 号</h2><p>点方向走一步，抬头看大屏</p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:16px">'+
    [['jump','跳跃'],['up','↑'],['push','推撞'],['left','←'],['down','↓'],['right','→']].map(function(a){return '<button class="btn primary" style="min-height:86px;font-size:22px" data-move="'+a[0]+'">'+a[1]+'</button>'}).join('')+'</div></section>';
  }
  /* the 3D hall: the controls come from /3d/pad.js. With a direct line to the screen nothing of it goes through the room; without one the room carries the stick, at most every 0.4 s */
  var sent3 = 0, wait3 = 0, last3 = null, no3 = false;
  function slow3(a) { last3 = a; if (!wait3) wait3 = setTimeout(function () { wait3 = 0; sent3 = Date.now(); if (v && v.hall && v.hall.id === last3[0]) answer(last3); }, Math.max(0, 400 - (Date.now() - sent3))); }
  function hall3() {
    var h = ready && v && !no3 && v.hall && v.hall.go && (!v.paused || v.hall.go.act) ? v.hall : null; if (!h) { if (Y.hall3) { Y.hall3.stop(); room(); } return false; }
    document.body.classList.toggle('playing', active()); // the controls use the whole page down to the tabs
    if (Y.hall3) { Y.hall3.draw(box, h, { name: v.team || Number(h.seat) + 1 + (Y.me && Y.me.name ? ' · ' + Y.me.name : ''), lang: Y.lang(), send: slow3 }); return true; }
    if (!document.getElementById('hall3js')) {
      box.className = 'wrap game'; box.innerHTML = '<section class="board lock">' + star() + '<h2>…</h2></section>'; var s = document.createElement('script'), late = setTimeout(function () { if (!Y.hall3) { no3 = true; draw(); } }, 12000);
      s.id = 'hall3js'; s.type = 'module'; s.src = '/3d/pad.js?v=4'; s.onerror = function () { no3 = true; draw(); }; window.addEventListener('yec-hall3', function () { clearTimeout(late); no3 = false; draw(); }); document.head.appendChild(s);
    }
    return true;
  }
  function draw() {
    if (hall3()) return;
    if(Y.market && (!ready||!v||!v.market))Y.market.stop();
    if(ready&&v&&v.steps31&&v.hall&&!v.paused&&fails<2){steps31(v.hall);return}
    if(ready&&v&&v.market){
      if(!Y.market){box.textContent='火锅夜市加载中…';if(!document.getElementById('market31')){var script=document.createElement('script');script.id='market31';script.src='/aden31/market-phone.js?v=32';script.onload=draw;script.onerror=function(){script.remove();box.textContent='夜市加载失败，请刷新'};document.head.append(script)}return}
      return Y.market.draw(box,v,{step:step,off:fails>1,left:leftMs,over:over,mine:function(){return draft},send:function(log){draft=log;answer(log)}})
    }
    room(); if (Y.pad && Y.pad.draw(box, ready && fails < 2 && active() && v && !v.paused ? v.hall : null, sync)) return; /* the hall: only the spare plan on the Wi-Fi has Y.pad */
    if (!ready) { box.className = 'wrap game'; box.innerHTML = rest ? '<section class="board lock"><img class="mascot" src="' + Y.STAR + '" alt=""><h2>' + w('restH') + '</h2><p>' + w('restP') + '</p></section>' : ''; return; }
    var out = fails > 1 ? '<div class="callout">' + w('off') + '</div>' : '';
    if (!v) { box.className = 'wrap game'; box.innerHTML = out + '<section class="board lock">' + star() + '<h2>' + w('idleH') + '</h2><p>' + w('idleP') + '</p></section>'; return; }
    box.className = 'wrap game k-' + v.kind + (v.beat ? ' k-beat' : '') + (v.dark ? ' darkroom' : '');
    box.innerHTML = out + '<section class="ghead"' + (v.color && (v.kind !== 'tap' || v.beat) ? ' style="background:' + esc(v.color) + '"' : '') + '>' + star() + '<div><span class="sticker">' + esc(v.tag || '') + '</span><h2>' + esc(v.title || '') + '</h2>' + (v.text ? '<p>' + esc(v.text) + '</p>' : '') + '</div><b class="secs" hidden></b><span class="bar" hidden><i></i></span></section>' +
      (v.big ? '<p class="bigicon">' + esc(v.big) + '</p>' : '') + secretCard() + body();
    tick(); paintBeat();
  }
  var wasOver = false;
  function tick() {
    var s = box.querySelector('.secs'), b = box.querySelector('.bar'), l = leftMs(); if (!v || !s) return;
    s.hidden = l === null && !v.paused; b.hidden = !v.secs || l === null;
    s.textContent = v.paused ? '⏸' : l === null ? '' : Math.max(0, Math.ceil(l / 1000));
    s.classList.toggle('hot', l !== null && l < 6000);
    if (v.secs && l !== null) b.firstChild.style.width = Math.max(0, Math.min(100, l / v.secs / 10)) + '%';
    var o = over(); if (o !== wasOver) { wasOver = o; draw(); }
  }

  /* ---------- fingers ---------- */
  box.addEventListener('click', function (e) {
    var move=e.target.closest('[data-move]');
    if(move&&v&&v.steps31&&!over()){
      last31=Math.max(last31+1,Date.now());inputs31=inputs31.concat([[last31,move.dataset.move]]).slice(-5);
      if(!wait31)wait31=setTimeout(send31,Math.max(0,400-(Date.now()-sent31)));return;
    }
    if (e.target.closest('[data-hall]')) { Y.pad.enter(); draw(); return; }
    var b = e.target.closest('[data-opt],[data-ready],[data-red]'); if (!b || !v || over()) return;
    if (b.hasAttribute('data-ready') || b.hasAttribute('data-red')) { answer(true); draw(); return; }
    var id = b.getAttribute('data-opt'), at = draft.indexOf(id), n = v.max || 1;
    if (v.block && v.block.indexOf(id) >= 0) { Y.toast(v.blockText || '…'); b.classList.add('no'); setTimeout(function () { b.classList.remove('no'); }, 400); return; }
    draft = draft.slice();
    if (n === 1) draft = [id]; else if (at >= 0) draft.splice(at, 1); else { if (draft.length >= n) draft.shift(); draft.push(id); }
    answer(draft); sent = draft.length >= (v.min || 1);
    box.querySelectorAll('[data-opt]').forEach(function (x) { x.setAttribute('aria-pressed', draft.indexOf(x.getAttribute('data-opt')) >= 0); });
    var p = box.querySelector('.say'); if (p) p.textContent = say(n);
  });
  function hit(b) {
    if (!v || v.kind !== 'tap' || over()) return;
    if (v.beat) { var r = beat(); if (r.t === undefined || r.done) return; draft = draft.concat([Math.round(r.t * 1000) / 1000]); answer(draft); if (beat().hit) try { navigator.vibrate(60); } catch (e) { /* not on this phone */ } paintBeat(); return; }
    taps++; b.firstChild.textContent = taps; b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); }
  box.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('[data-tap],[data-hold],[data-star]'); if (!b) return;
    if (b.hasAttribute('data-tap')) { e.preventDefault(); hit(b); }
    else if (b.hasAttribute('data-hold')) { e.preventDefault(); b.classList.add('see'); }
    else if (Y.desk) { b.classList.add('press'); clearTimeout(clock); clock = setTimeout(function () { b.classList.remove('press'); Y.desk.open(); }, 900); }
  });
  ['pointerup', 'pointercancel', 'pointerleave', 'blur'].forEach(function (n) { window.addEventListener(n, let_go, true); });
  function let_go(e) { if (e.type === 'pointerleave' && e.target !== document.documentElement) return; clearTimeout(clock); box.querySelectorAll('.see,.press').forEach(function (b) { b.classList.remove('see', 'press'); }); }
  box.addEventListener('keydown', function (e) { if (e.key !== ' ' && e.key !== 'Enter') return; var b = e.target.closest('[data-tap],[data-hold],[data-star]'); if (!b) return; e.preventDefault(); if (e.repeat) return; if (b.hasAttribute('data-tap')) hit(b); else if (b.hasAttribute('data-star')) { if (Y.desk) Y.desk.open(); } else b.classList.add('see'); });
  box.addEventListener('keyup', let_go);
  box.addEventListener('contextmenu', function (e) { if (e.target.closest('[data-hold],[data-tap],[data-star]')) e.preventDefault(); });

  /* ---------- only when there is a game for this person ---------- */
  var bossed = false, rest = false;                            /* rest: the waiting page, a tab without any game in it */
  function start() {
    var want = !!(Y.me && Y.me.play && Y.token()), idle = !!(!want && Y.me && Y.me.standby && Y.token()), boss = Y.boss();
    if ((want || idle || boss) && !document.getElementById('playcss')) { var c = document.createElement('link'); c.id = 'playcss'; c.rel = 'stylesheet'; c.href = 'play.css?v=33'; document.head.appendChild(c); }
    if (boss !== bossed) {                                    /* the organiser's control tab, with or without a game */
      bossed = boss;
      if (Y.desk) Y.desk.tab(boss);
      else if (boss) { var s = document.createElement('script'); s.src = 'desk.js?v=33'; s.onload = function () { Y.desk.tab(bossed); draw(); }; document.head.appendChild(s); }
    }
    if (want === ready && idle === rest) return;
    ready = want; rest = idle; Y.setTab('game', ready || rest ? { icon: 'game', label: function () { return w('tab'); }, box: box } : null);
    if (!ready) { v = null; rev = 0; step = ''; on = false; draw(); return; }
    draw(); sync();
  }
  window.addEventListener('yec-me', start);
  /* The page was open before the organiser opened the room (or closed it again): look now and then, so nobody has to reload. */
  setInterval(function () { var key = Y.token(); if (key && Y.me && !ready && !document.hidden) Y.rpc('play_sync', { p_token: key }).then(function (r) { if ((r.open || !!r.standby !== rest) && key === Y.token()) Y.reload(); }, function () { /* next time */ }); }, 20000);
  window.addEventListener('yec-tab', function () { room(); if (active() || Y.pad) { draw(); awake(); } sync(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { sync(); awake(); } });
  window.addEventListener('online', sync);
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-lang]')) setTimeout(draw, 0); });
  setInterval(function () { if (active() && !document.hidden) tick(); }, 200);
  start();
})();
