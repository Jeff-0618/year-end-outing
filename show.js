/* The big screen. This file holds nothing about the show: it asks the database for it, and the database only answers the organiser.
   The page shows the TV and nothing else; the buttons are on the organiser's phone (the control tab, desk.js).
   The evening itself lives in the database, so opening this page again, or on another computer, goes on from where it was. */
(function () {
  'use strict';
  var Y = window.YEC, $ = function (id) { return document.getElementById(id); }, SES = 'yec26-admin', files = null, texts = {}, urls = {};
  var PARTS = ['tv.css', 'heads.js', 'tv-sounds.js', 'words.js', 'tv.js', 'film.js', 'films.js', 'games.js', 'practice.js'], EXTRA = ['bus.js', 'lobby.js', 'gp-race.js', 'gp-view.js', 'gp.js']; /* EXTRA: used when it is there */
  function door(h, p, act) { $('door').hidden = false; $('tvf').hidden = true; $('h').textContent = h; $('p').textContent = p; $('act').innerHTML = act || ''; }
  function login(p) { door('只给主持人', p || '请用主持人的 Google 账号登录，再回来这里。', '<a class="b" href="admin.html#tv">去登录</a>'); }
  function again(p) { door('载入不到', p, '<button type="button" class="b" id="go">再试一次</button>'); $('go').onclick = load; }

  function load() {
    var s = Y.store(SES); if (!s) { login(); return; }
    door('载入中', '正在拿节目…');
    Y.post('/functions/v1/show-files', { session: s }).then(function (r) {
      files = r.files; var n = 0, miss = PARTS.filter(function (f) { return !files[f]; }); if (miss.length) throw { status: 1, message: miss.join(' ') };
      return Promise.all(PARTS.concat(EXTRA.filter(function (f) { return files[f]; })).map(function (f) { return fetch(files[f]).then(function (x) { if (!x.ok) throw { status: x.status }; return x.text(); }).then(function (t) { texts[f] = t; $('p').textContent = '正在拿节目… ' + ++n + ' / ' + PARTS.length; }); }));
    }).then(screen, function (e) { if (e && e.status === 401) login('登录过期了，请重新登录。'); else again(e && e.status ? '节目还没有放好。' + (e.message || '') : '没有网络，或者网络太慢。'); });
  }
  function run(list) { return list.reduce(function (p, f) { return p.then(function () { return new Promise(function (yes, no) { var s = document.createElement('script'); s.src = urls[f]; s.onload = yes; s.onerror = no; document.head.appendChild(s); }); }); }, Promise.resolve()); }
  function screen() {
    Object.keys(texts).forEach(function (f) { urls[f] = URL.createObjectURL(new Blob([texts[f]], { type: /css$/.test(f) ? 'text/css' : 'text/javascript' })); });
    run(['heads.js', 'words.js', 'practice.js']).then(function () {
      var films = {}, call = window.showRoom(Y.rpc, Y.store(SES), window.TV_NAMES, window.UC_WORDS);
      Object.keys(files).forEach(function (f) { var m = /^films\/(.+)\.mp4$/.exec(f); if (m) films[m[1]] = files[f]; });
      window.YEC_FILMS = films;
      window.YEC_TV = function (name, args) { return call(name, args).catch(function (e) { if (e && e.status === 401) login('登录过期了，请重新登录。节目会从刚才的地方接下去。'); throw e; }); };
      $('door').hidden = true; $('tvf').hidden = false;
      $('tvf').srcdoc = '<!doctype html><html lang="zh-Hans"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="' + location.origin + '/"><link rel="stylesheet" href="' + urls['tv.css'] + '"></head><body><div id="tv" class="off"><div class="rays"></div><header><span class="ch" id="ch"></span><b id="name"></b><span id="lab"></span><div id="clock" hidden><b></b></div></header><main id="scene"></main><footer id="strip"></footer><canvas id="snow" width="320" height="180" hidden></canvas><div id="pause" hidden><b>⏸</b></div><div id="gate"><img src="/assets/star.svg" alt=""><h1>TV</h1><button id="start">START</button><p id="gatep">按一下，声音才会开。</p></div></div>' +
        '<script>window.TV_CALL=parent.YEC_TV;window.TV_SESSION="here";window.TV_FILMS=parent.YEC_FILMS' + (urls['lobby.js'] ? ';window.TV_HALL="' + urls['lobby.js'] + '"' : '') + '<\/script>' + ['heads.js', 'tv-sounds.js', 'words.js', 'tv.js', 'film.js', 'films.js', 'games.js', 'bus.js', 'gp-race.js', 'gp-view.js', 'gp.js'].filter(function (f) { return urls[f]; }).map(function (f) { return '<script src="' + urls[f] + '"><\/script>'; }).join('') + '</body></html>';
      awake();
    }).catch(function () { again('这台机器打不开节目，请换 Chrome 或 Safari。'); });
  }
  function awake() { if (navigator.wakeLock && !document.hidden) navigator.wakeLock.request('screen').catch(function () { /* battery saver */ }); }
  document.addEventListener('visibilitychange', awake);
  load();
})();
