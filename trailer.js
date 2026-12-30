/* The trailer that opens the page. It plays by itself the first time somebody opens the site on a phone or computer, and again from the button beside the title.
   Browsers never let a page start with sound: it starts silent, one tap starts it again from the beginning with sound.
   From 5 pm on 31 December it no longer opens by itself, so it can never cover the game tab, the joystick or the control tab during the show.
   To switch it off: AUTO = false. To take it away: delete the line with trailer.js in index.html.
   Film: our own. Music: "Epical Drums 02" by Grigoriy Nuzhny, mixkit.co, Mixkit Stock Music Free License. */
(function () {
  'use strict';
  var AUTO = true, UNTIL = Date.parse('2026-12-31T17:00:00+08:00'), SEEN = 'yec26-trailer', FILM = 'assets/trailer/countdown-2026.mp4', STILL = 'assets/trailer/countdown-2026.jpg';
  var W = { en: { name: 'Trailer', skip: 'Skip', sound: 'Tap for sound', on: 'Sound on', off: 'Sound off', play: 'Play', watch: 'Watch the trailer' }, zh: { name: '预告片', skip: '跳过', sound: '点一下开声音', on: '有声音', off: '已静音', play: '播放', watch: '看预告片' } };
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function w(k) { var l = store('yec26-lang') || ((navigator.language || '').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'); return (W[l] || W.en)[k]; }
  var css = document.createElement('style');
  css.textContent = '.trl{position:fixed;inset:0;z-index:200;background:#000;color:#fff;overflow:hidden;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:opacity .45s;outline:0}.trl.out{opacity:0;pointer-events:none}' +
    '.trl video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000}' +
    '.trl button{position:absolute;min-height:46px;border:2px solid #1b1922;border-radius:999px;font:900 16px/1.2 var(--font,system-ui,sans-serif);cursor:pointer}.trl button:focus-visible{outline:3px solid #fff;outline-offset:3px}.trl [hidden]{display:none}' +
    '.trl-skip{top:calc(12px + env(safe-area-inset-top,0px));right:calc(14px + env(safe-area-inset-right,0px));padding:8px 18px;background:#fffef9;color:#1b1922;box-shadow:0 3px 0 #1b1922}' +
    '.trl-snd{left:50%;bottom:calc(30px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);padding:12px 26px;font-size:19px!important;white-space:nowrap;background:#ffda40;color:#1b1922;box-shadow:0 4px 0 #1b1922,0 0 0 0 #ffda40aa;animation:trl 1.5s infinite}' +
    '.trl-snd.small{left:calc(14px + env(safe-area-inset-left,0px));bottom:auto;top:calc(12px + env(safe-area-inset-top,0px));transform:none;padding:8px 16px;font-size:15px!important;background:#fffef9;box-shadow:0 3px 0 #1b1922;animation:none}' +
    '.trl-bar{position:absolute;left:0;right:0;bottom:0;height:4px;background:#ffffff2e}.trl-bar i{display:block;height:100%;background:#ffda40;transform-origin:0 0;transform:scaleX(0)}' +
    '@keyframes trl{70%{box-shadow:0 4px 0 #1b1922,0 0 0 18px #ffda4000}100%{box-shadow:0 4px 0 #1b1922,0 0 0 0 #ffda4000}}.trl-again{margin-top:12px}@media (prefers-reduced-motion:reduce){.trl-snd{animation:none}}';
  document.head.appendChild(css);
  var now = null;

  function open(byHand) {
    if (now) return;
    var box = document.createElement('div'), last = document.activeElement, moved = Date.now(), at = -1, clock, done = false;
    box.className = 'trl'; box.tabIndex = -1; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', w('name'));
    box.innerHTML = '<video playsinline webkit-playsinline x5-playsinline preload="auto" poster="' + STILL + '" src="' + FILM + '"></video><button type="button" class="trl-skip">' + w('skip') + ' ✕</button><button type="button" class="trl-snd"></button><div class="trl-bar"><i></i></div>';
    var v = box.querySelector('video'), skip = box.querySelector('.trl-skip'), snd = box.querySelector('.trl-snd'), bar = box.querySelector('i'), chosen = !!byHand, stuck = false; v.muted = !byHand; v.volume = 1;
    function label() { snd.className = 'trl-snd' + (chosen && !stuck ? ' small' : ''); snd.textContent = stuck ? '▶ ' + w('play') : !chosen ? '🔊 ' + w('sound') : v.muted ? '🔇 ' + w('off') : '🔊 ' + w('on'); }
    function go() { var p = v.play(); if (p) p.then(function () { stuck = false; label(); }, function (e) { if (done || e && e.name === 'AbortError') return; if (!v.muted && !stuck) { v.muted = true; chosen = false; label(); go(); } else { stuck = true; label(); } }); }
    function sound() { if (stuck) { stuck = false; chosen = true; v.muted = false; v.currentTime = 0; } else if (!chosen) { chosen = true; v.muted = false; v.currentTime = 0; } else v.muted = !v.muted; label(); go(); }
    function close() { if (done) return; done = true; now = null; clearInterval(clock); store(SEEN, '1'); v.pause(); box.classList.add('out'); document.body.classList.remove('noscroll'); document.removeEventListener('keydown', key, true); document.removeEventListener('visibilitychange', eye); setTimeout(function () { v.removeAttribute('src'); v.load(); box.remove(); }, 500); if (last && last.focus && last !== document.body) last.focus(); }
    function key(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === snd ? skip : snd).focus(); } }
    function eye() { if (document.hidden) v.pause(); else { moved = Date.now(); if (!stuck) go(); } }
    skip.addEventListener('click', function (e) { e.stopPropagation(); close(); }); snd.addEventListener('click', function (e) { e.stopPropagation(); sound(); });
    box.addEventListener('click', function () { if (!chosen || stuck) sound(); }); // before the sound is on, a tap anywhere will do
    v.addEventListener('ended', close); v.addEventListener('error', function () { if (!done) close(); });
    document.addEventListener('keydown', key, true); document.addEventListener('visibilitychange', eye);
    clock = setInterval(function () {
      if (v.duration) bar.style.transform = 'scaleX(' + Math.min(1, v.currentTime / v.duration) + ')'; if (v.currentTime !== at) { at = v.currentTime; moved = Date.now(); } if (at > 3) store(SEEN, '1');
      var Y = window.YEC, t = Y && Y.tab && Y.tab(); if (t === 'game' || t === 'desk' || document.body.classList.contains('playing')) return close(); // a game is on: out of the way
      if (!byHand && !document.hidden && Date.now() - moved > 9000) close(); // a very slow line, or a phone that refuses: the page is more important
    }, 100);
    now = close; label(); document.body.appendChild(box); document.body.classList.add('noscroll'); box.focus({ preventScroll: true }); go();
  }

  // the button beside the title; app.js draws that part again when the language changes
  function button() {
    var c = document.querySelector('#app .hero .copy'); if (!c || c.querySelector('.trl-again')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn trl-again'; b.textContent = '▶ ' + w('watch'); b.addEventListener('click', function () { open(true); }); c.appendChild(b);
  }
  document.addEventListener('DOMContentLoaded', function () { button(); new MutationObserver(button).observe(document.getElementById('app'), { childList: true }); });

  var net = navigator.connection || {}, calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (AUTO && Date.now() < UNTIL && !store(SEEN) && !/^#view=/.test(location.hash) && !net.saveData && !calm) open(false);
})();
