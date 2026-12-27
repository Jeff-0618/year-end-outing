/* Small helpers shared by the trip page (app.js), the Money tab (me.js) and the organiser page (admin.js). */
window.YEC = (function () {
  'use strict';
  var C = window.APP_CONFIG || {}, mem = {}, room = null;
  /* The organiser's practice page (tv.html) shows this page in a frame and plays the database itself. Then nothing is read from or saved on the phone. */
  try { var as = /[?&]as=(\d+)/.exec(location.search); if (as && window.parent !== window && window.parent.YEC_ROOM) { room = window.parent.YEC_ROOM; mem['yec26-key'] = 'practice-' + as[1]; if (+as[1] === window.parent.YEC_HOST) mem['yec26-admin'] = 'practice'; } } catch (e) { /* another site's frame: an ordinary visit */ }
  /* store('key') reads, store('key', 'text') saves, store('key', null) removes. Falls back to memory if the phone blocks storage. */
  function store(k, v) {
    if (room) { if (v === undefined) return k in mem ? mem[k] : null; if (v === null) delete mem[k]; else mem[k] = v; return v; }
    if (v === undefined) { try { var x = localStorage.getItem(k); if (x != null) return x; } catch (e) { /* blocked */ } return k in mem ? mem[k] : null; }
    if (v === null) { delete mem[k]; try { localStorage.removeItem(k); } catch (e) { /* blocked */ } return null; }
    mem[k] = v; try { localStorage.setItem(k, v); } catch (e) { /* blocked */ } return v;
  }
  function post(path, body) {
    var stop = 'AbortController' in window ? new AbortController() : null, timer = setTimeout(function () { if (stop) stop.abort(); }, 15000);
    return fetch(C.supabaseUrl + path, { method: 'POST', headers: { apikey: C.supabaseKey, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: stop ? stop.signal : undefined })
      .then(function (r) {
        return r.text().then(function (t) {
          var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { /* not JSON */ }
          if (!r.ok) throw { status: r.status, message: (j && (j.message || j.error)) || '' };
          return j;
        });
      }, function () { throw { status: 0, message: 'offline' }; })
      .then(function (j) { clearTimeout(timer); return j; }, function (e) { clearTimeout(timer); throw e; });
  }
  function rpc(name, args) { return room ? room(name, args) : post('/rest/v1/rpc/' + name, args || {}); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* Money is always counted in sen (whole numbers), so nothing is lost to rounding. */
  function rm(sen) {
    var a = Math.abs(sen), c = a % 100;
    return (sen < 0 ? '−' : '') + 'RM ' + String(Math.floor(a / 100)).replace(/\B(?=(\d{3})+$)/g, ',') + '.' + (c < 10 ? '0' : '') + c;
  }
  function toSen(text) {
    var t = String(text).replace(/rm|,|\s/gi, ''), m = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(t);
    return m ? +m[1] * 100 + (m[2] ? +(m[2] + '0').slice(0, 2) : 0) : 0;
  }
  var MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function day(iso, zh) { var p = String(iso).split('-'); return zh ? +p[1] + '\u00a0月\u00a0' + +p[2] + '\u00a0日' : +p[2] + '\u00a0' + MO[p[1] - 1]; }
  function lang() { return document.documentElement.lang.indexOf('zh') === 0 ? 'zh' : 'en'; }  /* app.js and admin.js set it */
  var toastTimer;
  function toast(msg) { var t = document.getElementById('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 2600); }
  /* line icons, drawn like the ones in the dinner game */
  var PATH = {
    plan: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14.5h4"/>',
    car: '<path d="M4 16.5v-4l2-5.5h12l2 5.5v4z"/><path d="M4 12.5h16M6 16.5V19M18 16.5V19"/>',
    home: '<path d="M4 11.5 12 4l8 7.5V20H4z"/><path d="M10 20v-5.5h4V20"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/>',
    map: '<path d="m3.5 6.5 5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2zM9 4.5v13M15 6.5v13"/>',
    money: '<path d="M4 7.5h15a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V6.5A2 2 0 0 1 5.5 4.5H17v3"/><path d="M20.5 11.5H16a2 2 0 0 0 0 4h4.5"/>',
    game: '<rect x="2.5" y="7" width="19" height="11.5" rx="5"/><path d="M8 10.5v4M6 12.5h4"/><path d="M15.5 11.2v.1M18 13.7v.1"/>', desk: '<path d="M5 4v16M12 4v16M19 4v16"/><path d="M2.5 9h5M9.5 15h5M16.5 8h5"/>',
    go: '<path d="M5 12h14M13 6l6 6-6 6"/>', nav: '<path d="M20.5 3.5 3.5 10.5l7 3 3 7z"/>', copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5v-3a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>'
  };
  function svg(name) { return '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + PATH[name] + '</svg>'; }
  var STAR = 'assets/star.svg', TINT = ['#ffda40', '#a9e0ff', '#7fe3c4', '#ffb3d1', '#ffc062', '#cabfff'];
  /* round badge with one letter: the last character of a Chinese name, the first letter of any other */
  function av(name) {
    name = String(name).trim(); var n = 0, i, zhName = /[\u4e00-\u9fff]$/.test(name);
    for (i = 0; i < name.length; i++) n = (n * 31 + name.charCodeAt(i)) % 997;
    return '<span class="av" aria-hidden="true" style="background:' + TINT[n % TINT.length] + '">' + esc(zhName ? name.slice(-1) : (Array.from(name)[0] || '?').toUpperCase()) + '</span>';
  }
  function logo(word) { return '<img src="' + STAR + '" alt="" width="40" height="40"><strong>' + word + '<span>!</span></strong>'; }
  function party(box) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var d = document.createElement('div'), h = ''; d.className = 'party';
    for (var i = 0; i < 55; i++) h += '<i style="left:' + Math.round(Math.random() * 100) + '%;background:' + ['#ff644d', '#fffef9', '#7fe3c4', '#6a53eb', '#a9e0ff'][i % 5] + ';animation-delay:' + (Math.random() * .9).toFixed(2) + 's"></i>';
    d.innerHTML = h; box.appendChild(d); setTimeout(function () { d.remove(); }, 3600);
  }
  function copy(text, done) {
    function old() { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (x) { /* ignore */ } t.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { old(); done(); }); else { old(); done(); }
  }
  /* Google sign-in button inside #gbtn. signedIn gets Google's answer; failed is called when Google's script cannot load. One page uses it for one thing only. */
  var gisReady = false;
  function google(signedIn, failed, tries) {
    var slot = document.getElementById('gbtn'), G = window.google && window.google.accounts && window.google.accounts.id;
    if (!slot) return;
    if (tries === undefined) tries = 30;
    if (!document.getElementById('gis')) { var s = document.createElement('script'); s.id = 'gis'; s.src = 'https://accounts.google.com/gsi/client'; s.async = true; document.head.appendChild(s); }
    if (!G) { if (tries > 0) setTimeout(function () { google(signedIn, failed, tries - 1); }, 300); else failed(slot); return; }
    if (!gisReady) { gisReady = true; G.initialize({ client_id: C.googleClientId, callback: signedIn }); }
    G.renderButton(slot, { type: 'standard', theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', width: 260, locale: lang() === 'zh' ? 'zh_CN' : 'en' });
  }
  return { copy: copy, google: google, svg: svg, av: av, logo: logo, party: party, STAR: STAR, cfg: C, store: store, rpc: rpc, post: post, esc: esc, rm: rm, toSen: toSen, day: day, lang: lang, toast: toast, ICON: { stay: '🏡', food: '🍜', car: '🚗', shop: '🛒', fun: '🎉', other: '🧾' } };
})();
