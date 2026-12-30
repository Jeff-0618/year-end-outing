/* The organiser's control panel: a tab of its own, and a sheet that slides up during a game when the star is held.
   Only loaded on a phone that signed in as the organiser; the database checks that again for every press.
   It shows how far things are, never who has which role or answer, so the organiser can play fairly. */
(function () {
  'use strict';
  var Y = window.YEC, esc = Y.esc, box = document.getElementById('desk'), sheet = document.createElement('dialog'), d = null, tv = false, open = false, rest = false, crew = [], err = '', timer, offset = 0, armed = '', armT, wait = 0, held = {};
  sheet.className = 'sheet'; sheet.setAttribute('aria-label', '控制板'); document.body.appendChild(sheet);
  function session() { return Y.store('yec26-admin'); }
  function showing() { return sheet.open || Y.tab() === 'desk'; }
  function ask(cmd) {
    clearTimeout(timer); if (!session() || document.hidden) return;
    Y.rpc('play_desk', { p_session: session(), p_cmd: cmd || null }).then(function (r) { err = ''; offset = r.now - Date.now(); tv = r.tv; open = r.open; d = r.desk; rest = !!r.standby; crew = r.crew || []; if (cmd) wait = 3; draw(); later(); }, function (e) { err = e.status === 401 ? '后台登录过期了，请按下面的「记账」重新登录。' : '没有网络，重新连接中…'; draw(); if (cmd) Y.toast('没有送出，请再按一次'); later(); });
  }
  function later() { clearTimeout(timer); if (showing()) { timer = setTimeout(ask, wait-- > 0 ? 350 : 1000); } }
  function secs() { return d && d.ends ? Math.max(0, Math.ceil((d.ends - Date.now() - offset) / 1000)) : null; }

  function btn(id, icon, text, cls, twice) {
    var hot = armed === id;
    return '<button type="button" class="btn ' + (cls || '') + (hot ? ' armed' : '') + '" data-do="' + id + '"' + (twice ? ' data-twice' : '') + '><i>' + icon + '</i>' + (hot ? '再按一次' : text) + '</button>';
  }
  function status() {
    if (err) return '<div class="callout">' + err + '</div>';
    if (!tv || !d) return '<div class="callout">大荧幕还没有开。</div>';
    var s = secs();
    return '<div class="dstat"><div><small>现在</small><b>' + esc(d.name) + '</b><span>' + esc(d.stage) + '</span></div><strong data-secs>' + (d.paused ? '⏸' : s === null ? '等你' : s) + '</strong></div>' +
      (d.need ? '<p class="dcount"><b>' + d.got + ' / ' + d.need + '</b> 人好了' + (d.missing && d.missing.length && d.missing.length < 8 ? '，还差 ' + d.missing.map(esc).join('、') : '') + '</p>' : '') +
      '<p class="dcount">' + d.here + ' / ' + d.all + ' 人在线' + (d.away && d.away.length ? '，掉线：' + d.away.map(esc).join('、') : '') + '</p>' +
      (d.hints || []).map(function (t) { return '<p class="dcount">💡 ' + esc(t) + '</p>'; }).join('');
  }
  function controls() {
    var off = !tv || !d ? ' off' : '';
    return '<div class="dbtns' + off + '">' + btn('next', '▶', d && d.paused ? '继续' : d && d.nextText || '继续', 'primary big') + btn('pause', '⏸', '暂停') + btn('more', '⏱', '加 15 秒') + btn('redo', '↺', '重来这一轮', '', true) + btn('skip', '⏭', '跳过这个', '', true) + (d && d.extras || []).map(function (x) { return btn(esc(x.id), esc(x.icon), esc(x.text), '', x.twice); }).join('') + (d && d.special ? btn('special', esc(d.special.icon), esc(d.special.name), 'gold', true) : '') + '</div>';
  }
  function list() {
    if (!d || !d.list) return '';
    return '<section class="card"><h3>直接开始一个节目</h3><p class="muted small">按两次才会跳过去。</p><ul class="dlist">' + d.list.map(function (x) { return '<li><button type="button" class="btn' + (x.now ? ' primary' : '') + (armed === 'go:' + x.id ? ' armed' : '') + '" data-do="go:' + esc(x.id) + '" data-twice><i>' + (x.done ? '✓' : esc(x.icon)) + '</i>' + (armed === 'go:' + x.id ? '再按一次' : esc(x.name)) + '</button></li>'; }).join('') + '</ul></section>';
  }
  /* People with a part in a programme, chosen here, also at the last moment. All words come with the private note of the screen. At the top, and in the sheet, while it matters. */
  function parts(now) {
    var s = d && d.special; if (!s || !!s.now !== now) return '';
    var names = d.people.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    return '<section class="card dparts"><h3>' + esc(s.title || s.who) + '</h3><p class="muted small">' + esc(s.text) + '</p>' + (s.jobs || [{ id: 'star', who: s.who, value: d.star }]).map(function (j) {
      var h = held[j.id], is = h && h.until > Date.now() ? h.v : j.value;   /* what was just chosen stays, until the screen has heard it */
      return '<label>' + (s.jobs ? '<b>' + esc(j.icon) + ' ' + esc(j.who) + '</b>' : '') + '<select class="dsel" data-part="' + esc(j.id) + '" aria-label="' + esc(j.who) + '"><option value="">还没选</option>' + names.filter(function (p) { return p.id !== j.not; }).map(function (p) { return '<option value="' + p.id + '"' + (is === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>' + (j.note ? '<small>' + esc(j.note) + '</small>' : '') + '</label>';
    }).join('') + '</section>';
  }
  function choosing(x) { var a = document.activeElement; return !!a && a.classList.contains('dsel') && x.contains(a); }
  /* the big screen is a page of its own, without any button, for the computer at the TV */
  var ADDRESS = location.origin + '/tv.html';
  function screenCard() {
    if (tv) return '';
    return '<section class="card"><h3>打开大荧幕</h3><p class="muted small">在接电视的电脑打开这个网址，用你的 Google 登录，按 START。中途关掉也没关系，再打开会接着播。</p><p class="addr">' + esc(ADDRESS.replace(/^https?:\/\//, '')) + '</p><div class="btns"><button type="button" class="btn primary" data-copy>复制网址</button><a class="btn" href="tv.html" target="_blank" rel="noopener">在这台打开</a></div></section>';
  }
  function doorCard() {
    return '<section class="card"><h3>' + (open ? '大家都可以玩' : '试玩中，' + (crew.some(function (p) { return p.tester; }) ? '只有你和试玩的人' : '只有你')) + '</h3><p class="muted small">' + (open ? '组员的手机有「游戏」。谁晚到都会直接进到现在这一刻。' : '其他组员不能玩。大荧幕上的其他人由电脑扮演。') + '</p><div class="btns">' +
      (open ? btn('lock', '🔒', '关起来，只剩我', '', true) : btn('open', '🎉', '开放给大家', 'gold', true)) + btn('reset', '↺', '全部从头开始', '', true) + '</div><p class="muted small">这两个都会把节目进度清掉，从第一个节目开始。</p></section>';
  }
  /* before the evening: who may look early, and the waiting page for everybody else */
  function crewCard() {
    if (open || !crew.length) return '';
    var on = crew.filter(function (p) { return p.tester; });
    return '<section class="card"><h3>一起试玩的人</h3><p class="muted small">选了谁，谁的手机就有「游戏」，可以一起玩。其他人看不到。试完按他的名字两次，他就变回普通页面。</p>' +
      (on.length ? '<div class="btns">' + on.map(function (p) { return btn('out:' + p.id, '✕', esc(p.name) + (p.in ? '' : '（还没登录）'), '', true); }).join('') + '</div>' : '') +
      '<select class="dsel" data-crew aria-label="加一个人"><option value="">＋ 加一个人</option>' + crew.filter(function (p) { return !p.tester; }).map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + (p.in ? '' : '（还没登录）') + '</option>'; }).join('') + '</select></section>' +
      '<section class="card"><h3>待命页：' + (rest ? '开着' : '关着') + '</h3><p class="muted small">' + (rest ? '大家的手机有「游戏」，里面只写「游戏快来了」，不能按，也不能玩。' : '打开以后，大家的手机会多一个「游戏」，里面只写「游戏快来了」，不能玩。') + '真正开始玩，要按下面的「开放给大家」。</p><div class="btns">' +
      (rest ? btn('rest0', '🙈', '收起待命页', '', true) : btn('rest1', '📱', '放出待命页', 'gold', true)) + '</div></section>';
  }
  function draw() {
    if (!box.hidden && !choosing(box)) box.innerHTML = '<section class="board dhead"><i class="rays"></i><h2>后台</h2><p>只有你看得到这一页。</p></section>' + screenCard() + status() + parts(true) + controls() + list() + parts(false) + crewCard() + doorCard() +
      '<section class="card"><h3>安排名字、记账</h3><p class="muted small">' + (crew.length ? '除了你，已经登录 ' + crew.filter(function (p) { return p.in; }).length + ' / ' + crew.length + ' 人。' : '') + '谁用 Google 登录了，在这里选他是谁。费用、收钱和退钱也在这里。</p><div class="btns"><a class="btn" href="admin.html' + location.search + '">' + Y.svg('money') + '安排名字、记账</a></div></section>';
    if (sheet.open && !choosing(sheet)) sheet.innerHTML = '<div class="grab"></div>' + status() + parts(true) + controls() + '<button type="button" class="btn close" data-do="close">收起来，继续玩</button>';
  }
  function press(e) {
    if (e.target.closest('[data-copy]')) { Y.copy(ADDRESS, function () { Y.toast('复制好了'); }); return; }
    var b = e.target.closest('[data-do]'), a = document.activeElement; if (b && a && a.classList.contains('dsel')) a.blur(); if (e.target === sheet) { sheet.close(); return; }
    if (!b) return; var id = b.getAttribute('data-do');
    if (id === 'close') { sheet.close(); return; }
    if (b.hasAttribute('data-twice') && armed !== id) { armed = id; clearTimeout(armT); armT = setTimeout(function () { armed = ''; draw(); }, 3000); draw(); return; }
    armed = ''; clearTimeout(armT);
    if (id === 'special' && d && !d.star) { Y.toast(d.special.first); draw(); return; }
    ask(id.indexOf('out:') === 0 ? { do: 'tester', id: +id.slice(4), on: false } : id === 'rest1' || id === 'rest0' ? { do: 'standby', on: id === 'rest1' } : id.indexOf('go:') === 0 ? { do: 'go', id: id.slice(3) } : { do: id }); draw();
  }
  box.addEventListener('click', press); sheet.addEventListener('click', press);
  function choose(e) {
    var t = e.target; if (!t.classList.contains('dsel')) return;
    var v = +t.value || null, j = t.getAttribute('data-part'); t.blur(); if (!j && !v) return;
    if (j) held[j] = { v: v, until: Date.now() + 4000 };
    ask(!j ? { do: 'tester', id: v, on: true } : j === 'star' ? { do: 'star', id: v } : { do: 'job', id: [j, v] });
  }
  box.addEventListener('change', choose); sheet.addEventListener('change', choose);
  setInterval(function () { var s = secs(); if (d && !d.paused && s !== null) [box, sheet].forEach(function (x) { var t = x.querySelector('[data-secs]'); if (t) t.textContent = s; }); }, 250);
  window.addEventListener('yec-tab', function () { if (Y.tab() === 'desk') { draw(); ask(); } });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && showing()) ask(); });
  Y.desk = { open: function () { if (sheet.open) return; try { navigator.vibrate(40); } catch (e) { /* not on this phone */ } if (sheet.showModal) sheet.showModal(); else sheet.setAttribute('open', ''); draw(); ask(); },
    tab: function (yes) { Y.setTab('desk', yes ? { icon: 'desk', label: function () { return Y.lang() === 'zh' ? '后台' : 'Desk'; }, box: box } : null); } };
})();
