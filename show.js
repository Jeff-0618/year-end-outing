/* The door to the private TV page. This file holds nothing about the show: it asks the database for it, and the database only answers the organiser.
   Practice: the TV on top and one phone below, all inside this page. Nothing is written to the database and nobody else sees it. */
(function () {
  'use strict';
  var Y = window.YEC, $ = function (id) { return document.getElementById(id); }, SES = 'yec26-admin', files = null, texts = {}, urls = {};
  var PARTS = ['tv.css', 'heads.js', 'tv-sounds.js', 'words.js', 'tv.js', 'film.js', 'films.js', 'games.js', 'practice.js'];
  function door(h, p, act) { $('door').hidden = false; $('play').hidden = true; $('h').textContent = h; $('p').textContent = p; $('act').innerHTML = act || ''; }
  function login(p) { door('只给主持人', p || '请用主持人的 Google 账号登录，再回来这里。', '<a class="b" href="admin.html#tv">去登录</a>'); }
  function again(p) { door('载入不到', p, '<button type="button" class="b" id="go">再试一次</button>'); $('go').onclick = load; }

  function load() {
    var s = Y.store(SES); if (!s) { login(); return; }
    door('载入中', '正在拿节目…');
    Y.post('/functions/v1/show-files', { session: s }).then(function (r) {
      files = r.files; var n = 0, miss = PARTS.filter(function (f) { return !files[f]; }); if (miss.length) throw { status: 1, message: miss.join(' ') };
      return Promise.all(PARTS.map(function (f) { return fetch(files[f]).then(function (x) { if (!x.ok) throw { status: x.status }; return x.text(); }).then(function (t) { texts[f] = t; $('p').textContent = '正在拿节目… ' + ++n + ' / ' + PARTS.length; }); }));
    }).then(ready, function (e) { if (e && e.status === 401) login('登录过期了，请重新登录。'); else again(e && e.status ? '节目还没有放好。' + (e.message || '') : '没有网络，或者网络太慢。'); });
  }
  function ready() {
    PARTS.forEach(function (f) { urls[f] = URL.createObjectURL(new Blob([texts[f]], { type: /css$/.test(f) ? 'text/css' : 'text/javascript' })); });
    door('可以试了', '上面是电视，下面是你的手机。先按电视的 START，再到手机的「后台」按开始。其他人由电脑扮演，不会影响别人。', '<button type="button" class="b" id="go">开始试玩</button>');
    $('go').onclick = practice;
  }
  function run(list) { return list.reduce(function (p, f) { return p.then(function () { return new Promise(function (yes, no) { var s = document.createElement('script'); s.src = urls[f]; s.onload = yes; s.onerror = no; document.head.appendChild(s); }); }); }, Promise.resolve()); }
  function practice() {
    run(['heads.js', 'words.js', 'practice.js']).then(function () {
      var room = window.practiceRoom(window.TV_NAMES, window.TV_HOST, window.UC_WORDS), films = {};
      Object.keys(files).forEach(function (f) { var m = /^films\/(.+)\.mp4$/.exec(f); if (m) films[m[1]] = files[f]; });
      window.YEC_ROOM = room.call; window.YEC_HOST = room.host; window.YEC_FILMS = films;
      $('door').hidden = true; $('play').hidden = false;
      $('tvf').srcdoc = '<!doctype html><html lang="zh-Hans"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base href="' + location.origin + '/"><link rel="stylesheet" href="' + urls['tv.css'] + '"></head><body><div id="tv" class="off"><div class="rays"></div><header><span class="ch" id="ch"></span><b id="name"></b><span id="lab"></span><div id="clock" hidden><b></b></div></header><main id="scene"></main><footer id="strip"></footer><canvas id="snow" width="320" height="180" hidden></canvas><div id="pause" hidden><b>⏸</b></div><div id="gate"><img src="/assets/star.svg" alt=""><h1>TV</h1><button id="start">START</button><p id="gatep">按一下，声音才会开。</p></div></div>' +
        '<script>window.TV_CALL=parent.YEC_ROOM;window.TV_SESSION="practice";window.TV_FILMS=parent.YEC_FILMS<\/script>' + ['heads.js', 'tv-sounds.js', 'words.js', 'tv.js', 'film.js', 'films.js', 'games.js'].map(function (f) { return '<script src="' + urls[f] + '"><\/script>'; }).join('') + '</body></html>';
      $('who').innerHTML = room.people.map(function (p) { return '<option value="' + p.id + '"' + (p.id === room.host ? ' selected' : '') + '>' + Y.esc(p.name) + (p.id === room.host ? '（你）' : '') + '</option>'; }).join('');
      function phone() { $('phf').src = 'index.html?as=' + $('who').value; } $('who').onchange = phone; phone();
      if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () { /* battery saver */ });
    }).catch(function () { again('这支手机打不开节目，请换 Chrome 或 Safari。'); });
  }
  $('big').onclick = function () { $('play').className = 'max'; }; $('small').onclick = function () { $('play').className = ''; };
  load();
})();
