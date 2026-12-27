/* The Trip / Money tabs at the bottom, the personal link (…/#k=…), and each person's own money page.
   Progress: what someone last had open is saved to the database with save_state, so it is still there on another phone.
   The games will use the same thing: YEC.saveState({ game: … }) and YEC.me.state.game. */
(function () {
  'use strict';
  var Y = window.YEC, esc = Y.esc, rm = Y.rm, box = document.getElementById('money'), trip = document.getElementById('app'), tabs = document.getElementById('tabs');
  var W = {
    en: {
      trip: 'Trip', money: 'Money', hi: 'Hi, {n}', load: 'Loading…',
      back: 'You will get back', due: 'You still need to pay', zero: 'All settled', left: 'Left so far', short: 'Short so far',
      open: 'Costs are still being added. The final number comes after the trip.',
      given: 'You gave', fronted: 'You paid first', share: 'Your part of the costs', refunded: 'Returned to you',
      costsH: 'Costs you share', costsNo: 'No costs yet.', split: '{t} ÷ {n} people', splitOne: '{t}, only you',
      payH: 'Money you gave', payNo: 'Nothing recorded yet.', in: 'You gave', refund: 'Returned to you', frontH: 'Bills you paid first',
      priv: 'Only you and the organiser can see this page. If a number looks wrong, tell the organiser.',
      lockH: 'Your own money page', lockP: 'Everyone gets their own link from the organiser in a private message. Tap it once and this phone remembers you. No link yet? Look at the plan first.', pasteL: 'Got the link but it did not open? Paste it here', go: 'Open', total: 'Your part in total', stripNo: 'Your own money page', stripNoP: 'Open it with your personal link.', stripP: 'See your costs',
      tixK: 'YOUR <span>PASS</span>', tixP: 'You are in. This phone will remember you.', tixTrip: 'See the plan', tixMoney: 'My money',
      badH: 'This link does not work any more', badP: 'Ask the organiser for your new link.', badPaste: 'That does not look like a personal link',
      off: 'No internet. These are the numbers from {t}.', offH: 'Could not load', offP: 'Check the internet and try again.', retry: 'Try again',
      out: 'Not {n}? Sign out on this phone', view: 'Preview: this is what {n} sees.'
    },
    zh: {
      trip: '行程', money: '费用', hi: '{n}，你好', load: '载入中…',
      back: '会退回给你', due: '你还要付', zero: '已经结清', left: '目前剩下', short: '目前还差',
      open: '费用还在记录中，旅行结束后才是最后的数目。',
      given: '你给了', fronted: '你先垫付', share: '你分摊的费用', refunded: '已经退给你',
      costsH: '你分摊的费用', costsNo: '还没有费用。', split: '{t} ÷ {n} 人', splitOne: '{t}，只有你',
      payH: '你给过的钱', payNo: '还没有记录。', in: '你给了', refund: '退给你', frontH: '你先垫付的单',
      priv: '这一页只有你和负责人看得到。数目不对的话，请告诉负责人。',
      lockH: '你自己的费用页', lockP: '每个人都有一条自己的链接，由负责人私下发给你。点开一次，这台手机就会记得你。还没收到的话，先看行程。', pasteL: '收到链接却打不开？贴在这里', go: '打开', total: '你一共分摊', stripNo: '你自己的费用页', stripNoP: '用你的专属链接打开。', stripP: '看你的费用',
      tixK: '你的<span>入场券</span>', tixP: '已经登录。这台手机会记得你。', tixTrip: '看行程', tixMoney: '看我的费用',
      badH: '这条链接已经不能用了', badP: '请向负责人拿新的链接。', badPaste: '这个不像专属链接',
      off: '没有网络，这是 {t} 的数目。', offH: '载入不到', offP: '请检查网络后再试。', retry: '再试一次',
      out: '不是{n}？在这台手机退出', view: '预览：这是{n}看到的画面。'
    }
  };
  function zh() { return Y.lang() === 'zh'; }
  function w(k, v) { var s = W[Y.lang()][k]; if (v) Object.keys(v).forEach(function (n) { s = s.split('{' + n + '}').join(v[n]); }); return s; }

  /* ---------- who is this ---------- */
  var KEY = 'yec26-key', CACHE = 'yec26-me', TAB = 'yec26-tab';
  var preview = false, fresh = false, key = null, me = null, savedAt = null, mode = 'load';
  function readLink(text) { var m = /[#&](k|view)=([A-Za-z0-9_-]{20,})/.exec(text || ''); return m ? { preview: m[1] === 'view', key: m[2] } : null; }
  function useLink(l) {
    preview = l.preview; key = l.key; me = null; savedAt = null;
    if (!preview) { fresh = true; Y.store(CACHE, null); Y.store(KEY, key); }
  }
  function takeHash() {
    var l = readLink(location.hash);
    if (!l) return false;
    useLink(l);
    if (!preview) history.replaceState(null, '', location.pathname + location.search);  /* keep the secret out of the address bar and screenshots */
    return true;
  }
  if (!takeHash()) {
    key = Y.store(KEY);
    try { var c = JSON.parse(Y.store(CACHE) || 'null'); if (c && c.key === key) { me = c.me; savedAt = c.at; mode = 'ok'; } } catch (e) { /* old or broken copy */ }
  }

  var asked = 0;
  function load() {
    if (!key) { mode = 'lock'; draw(); return; }
    var mine = ++asked;
    if (!me) { mode = 'load'; draw(); }
    Y.rpc('me', { p_token: key, p_quiet: preview }).then(function (r) {
      if (mine !== asked) return;
      if (!r || !r.ok) { if (!preview) { Y.store(KEY, null); Y.store(CACHE, null); } key = null; me = null; mode = 'bad'; draw(); return; }
      me = r; savedAt = Date.now(); mode = 'ok'; Y.me = me;
      if (!preview) Y.store(CACHE, JSON.stringify({ key: key, me: me, at: savedAt }));
      if (fresh) { fresh = false; restore(r.state || {}); pass(r.name); }
      draw();
    }, function () { if (mine !== asked) return; mode = me ? 'old' : 'fail'; draw(); });
  }

  /* ---------- progress ---------- */
  var waiting = {}, timer;
  Y.saveState = function (patch) {
    if (!key || preview) return;
    Object.keys(patch).forEach(function (k) { waiting[k] = patch[k]; });
    clearTimeout(timer); timer = setTimeout(flush, 800);
  };
  function flush() {
    clearTimeout(timer);
    if (!key || preview || !Object.keys(waiting).length) return;
    var p = waiting; waiting = {};
    Y.rpc('save_state', { p_token: key, p_patch: p }).catch(function () { Object.keys(p).forEach(function (k) { if (!(k in waiting)) waiting[k] = p[k]; }); });
  }
  function restore(s) {
    if ((s.lang === 'en' || s.lang === 'zh') && s.lang !== Y.lang()) { var b = document.querySelector('[data-lang="' + s.lang + '"]'); if (b) b.click(); }
    show(s.tab === 'trip' ? 'trip' : 'money');
    Y.store(TAB, tab); if (s.tab !== tab) Y.saveState({ tab: tab });
  }

  /* ---------- tabs ---------- */
  var tab = preview || fresh ? 'money' : (location.hash ? 'trip' : (Y.store(TAB) === 'money' ? 'money' : 'trip')), pos = { trip: 0, money: 0 };
  function drawTabs() {
    tabs.innerHTML = [['trip', 'plan'], ['money', 'money']].map(function (t) { return '<button type="button" data-tab="' + t[0] + '"' + (tab === t[0] ? ' aria-current="page"' : '') + '>' + Y.svg(t[1]) + w(t[0]) + '</button>'; }).join('');
  }
  function show(t) {
    if (t !== tab) pos[tab] = window.pageYOffset;
    var was = tab; tab = t;
    trip.hidden = t !== 'trip'; box.hidden = t !== 'money'; drawTabs();
    if (t !== was) {
      document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, pos[t]); document.documentElement.style.scrollBehavior = '';
      if (!preview) { Y.store(TAB, t); Y.saveState({ tab: t }); }
      if (t === 'money') load();
    }
    if (t === 'trip') window.dispatchEvent(new Event('yec-trip-shown'));
  }

  /* ---------- the pass: once, when a personal link is opened on this phone for the first time ---------- */
  function pass(name) {
    var d = document.createElement('dialog'); d.className = 'pass'; d.setAttribute('aria-labelledby', 'passName');
    d.innerHTML = '<i class="rays"></i><div class="tix"><img class="mascot" src="' + Y.STAR + '" alt=""><div><span class="sticker">' + w('tixK') + '</span></div><h1 id="passName">' + esc(name) + '</h1><p>31.12.2026 – 1.1.2027 · Aoya Villa</p><div class="perf"></div><p class="muted">' + w('tixP') + '</p>' +
      '<div class="btns"><button type="button" class="btn primary" data-go="trip">' + w('tixTrip') + '</button><button type="button" class="btn" data-go="money">' + w('tixMoney') + '</button></div></div>';
    d.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) { show(b.getAttribute('data-go')); d.close(); d.remove(); } });
    d.addEventListener('close', function () { d.remove(); });
    document.body.appendChild(d);
    if (d.showModal) { d.showModal(); Y.party(d); } else d.remove();
  }

  /* ---------- drawing ---------- */
  function tone() { return me.balance > 0 ? 'good' : me.balance < 0 ? 'due' : 'zero'; }
  function label() { var b = me.balance; return me.final ? w(b > 0 ? 'back' : b < 0 ? 'due' : 'zero') : w(b < 0 ? 'short' : 'left'); }
  function drawStrip() {
    var s = document.getElementById('mestrip'); if (!s) return;
    s.innerHTML = '<button type="button" class="mestrip" data-tab="money">' + (me ? Y.av(me.name) + '<span>' + w('hi', { n: esc(me.name) }) + '<small>' + w('stripP') + '</small></span>'  /* no amount here: people show each other the plan */
      : '<span class="av"><img src="' + Y.STAR + '" alt=""></span><span>' + w('stripNo') + '<small>' + w('stripNoP') + '</small></span>') + Y.svg('go') + '</button>';
  }
  function line(icon, title, sub, right) { return '<li><i>' + icon + '</i><div><b>' + esc(title) + '</b><small>' + sub + '</small></div><span>' + right + '</span></li>'; }
  function msg(h, p, extra) { return '<section class="board lock"><i class="rays"></i><img class="mascot" src="' + Y.STAR + '" alt=""><h2>' + h + '</h2><p>' + p + '</p>' + (extra || '') + '</section>'; }
  function clock(at) { var d = new Date(at), m = d.getMinutes(); return Y.day(d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(), zh()) + ' ' + d.getHours() + ':' + (m < 10 ? '0' : '') + m; }
  function sum(name, sen, sign) { return '<div><span>' + name + '</span><b>' + sign + ' ' + rm(sen) + '</b></div>'; }
  function page() {
    var out = preview ? '<div class="callout">' + w('view', { n: esc(me.name) }) + '</div>' : '';
    if (mode === 'old') out += '<div class="callout">' + w('off', { t: clock(savedAt) }) + '</div>';
    out += '<section class="board bal ' + tone() + '"' + (out ? ' style="margin-top:14px"' : '') + '><i class="rays"></i><h1 class="who">' + Y.av(me.name) + '<span>' + w('hi', { n: esc(me.name) }) + '</span></h1><p>' + label() + '</p><strong>' + rm(Math.abs(me.balance)) + '</strong>' + (me.final ? '' : '<small>' + w('open') + '</small>') + '</section>' +
      '<div class="eq">' + sum(w('given'), me.given, '+') + (me.fronted ? sum(w('fronted'), me.fronted, '+') : '') + sum(w('share'), me.share, '−') + (me.refunded ? sum(w('refunded'), me.refunded, '−') : '') + '</div>';
    out += '<section class="card"><h3>' + w('costsH') + '</h3>' + (me.costs.length ? '<ul class="lines">' + me.costs.map(function (c) {
      return line(Y.ICON[c.kind] || Y.ICON.other, c.title, w(c.people > 1 ? 'split' : 'splitOne', { t: rm(c.total), n: c.people }) + '<br>' + Y.day(c.on, zh()) + (c.note ? '<br>' + esc(c.note) : ''), rm(c.share));
    }).join('') + '</ul><div class="perf"></div><div class="rtotal"><span>' + w('total') + '</span><span>' + rm(me.share) + '</span></div>' : '<p class="muted">' + w('costsNo') + '</p>') + '</section>';
    if (me.paidFirst.length) out += '<section class="card"><h3>' + w('frontH') + '</h3><ul class="lines">' + me.paidFirst.map(function (c) { return line(Y.ICON[c.kind] || Y.ICON.other, c.title, Y.day(c.on, zh()), rm(c.amount)); }).join('') + '</ul></section>';
    out += '<section class="card"><h3>' + w('payH') + '</h3>' + (me.payments.length ? '<ul class="lines">' + me.payments.map(function (p) {
      return line(p.kind === 'in' ? '💵' : '↩️', w(p.kind), Y.day(p.on, zh()) + (p.note ? ' · ' + esc(p.note) : ''), (p.kind === 'in' ? '' : '−') + rm(p.amount));
    }).join('') + '</ul>' : '<p class="muted">' + w('payNo') + '</p>') + '</section>';
    return out + '<p class="privacy">🔒 ' + w('priv') + '</p>' + (preview ? '' : '<p class="privacy"><button type="button" class="linkbtn" data-me="out">' + w('out', { n: esc(me.name) }) + '</button></p>');
  }
  function draw() {
    drawTabs(); drawStrip();
    var paste = '<form id="pasteForm"><label for="paste">' + w('pasteL') + '</label><div class="row"><input id="paste" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn primary">' + w('go') + '</button></div></form>';
    if (me && (mode === 'ok' || mode === 'old')) box.innerHTML = page();
    else if (mode === 'load') box.innerHTML = '<p class="loading">' + w('load') + '</p>';
    else if (mode === 'fail') box.innerHTML = msg(w('offH'), w('offP'), '<button type="button" class="btn primary" data-me="retry">' + w('retry') + '</button>');
    else if (mode === 'bad') box.innerHTML = msg(w('badH'), w('badP'), paste);
    else box.innerHTML = msg(w('lockH'), w('lockP'), paste);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-tab],[data-me],[data-lang],.brand') : null;
    if (!b) return;
    if (b.hasAttribute('data-lang')) { draw(); Y.saveState({ lang: b.getAttribute('data-lang') }); }   /* app.js has already stored the new language */
    else if (b.hasAttribute('data-tab')) show(b.getAttribute('data-tab'));
    else if (b.classList.contains('brand')) show('trip');
    else if (b.getAttribute('data-me') === 'retry') load();
    else { flush(); Y.store(KEY, null); Y.store(CACHE, null); key = null; me = null; Y.me = null; asked++; mode = 'lock'; draw(); window.scrollTo(0, 0); }
  });
  box.addEventListener('submit', function (e) {
    e.preventDefault();
    var l = readLink(document.getElementById('paste').value);
    if (!l) { Y.toast(w('badPaste')); return; }
    l.preview = false; useLink(l); load();
  });
  window.addEventListener('hashchange', function () { if (takeHash()) { show('money'); load(); } });
  document.addEventListener('visibilitychange', function () { if (document.hidden) flush(); else if (key) load(); });
  window.addEventListener('online', function () { flush(); if (key) load(); });

  Y.me = me; draw(); show(tab); load();
})();
