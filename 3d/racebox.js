/* The race in 3D inside the show: a frame with the picture of race.js over the screen. The show keeps the clock, the presses and the result and asks for one picture after the other.
   Whenever there is no 3D picture (still loading, a computer without 3D, too slow, an error in the middle), the show paints its flat one instead, so the race never waits for this. No show content in this file. */
window.RACE3D = (() => {
  'use strict';
  let cur = null, trouble = '', chip = null;
  function able() { // asked once: is there a real graphics chip?
    if (chip === null) try { const g = document.createElement('canvas').getContext('webgl2'), x = g && g.getExtension('WEBGL_debug_renderer_info'); chip = g ? String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : 'yes') : ''; const l = g && g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); } catch { chip = ''; }
    return !!chip && !/SwiftShader|Basic Render|llvmpipe/i.test(chip);
  }
  function close() { if (!cur) return; const me = cur; cur = null; clearTimeout(me.late); try { if (me.view) me.view.close(); } catch { /* it goes anyway */ } me.box.remove(); }
  function fail(why) { if (!cur) return; trouble = String(why || '出错').slice(0, 80); console.warn('race 3d', trouble); close(); if (typeof dirty !== 'undefined') dirty = true; }
  function open(rules) {
    if (cur || trouble) return; const box = document.createElement('div'), frame = document.createElement('iframe'), me = cur = { box, view: null, on: false, slow: 0, looked: 0 };
    box.id = 'race3'; box.style.cssText = 'position:absolute;inset:0;z-index:2;overflow:hidden;visibility:hidden;background:#1a1150'; frame.title = '3D'; frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;display:block';
    me.guest = { rules, scale: () => Math.min(innerWidth / 1280, innerHeight / 720), light: () => typeof S !== 'undefined' && !!S.light, fail: why => { if (cur === me) fail(why); }, ready(view) { if (cur !== me) return view.close(); clearTimeout(me.late); me.view = view; if (view.prep) setTimeout(() => { if (cur === me) try { view.prep(); } catch (e) { console.warn('result 3d', e); } }, 1200); } };
    me.late = setTimeout(() => { if (cur === me) fail('太久没有打开'); }, 30000); frame.src = '/3d/racebox.html?v=2'; box.append(frame); document.querySelector('#tv').insertBefore(box, document.querySelector('header'));
  }
  return {
    get guest() { return cur && cur.guest; }, get trouble() { return trouble; }, get ready() { return !!(cur && cur.view); }, get view() { return cur && cur.view; }, able, open, close,
    light() { if (cur && cur.view && cur.view.light) cur.view.light(); }, // the organiser's button for less work
    again() { trouble = ''; }, // the organiser's button
    stand(l, t) { return this.paint(null, null, v => v.stand(l, t)); }, // the result, the same way; an earlier race.js has none: then the flat one
    paint(g, o, how) { // true: the 3D picture is on the screen
      const me = cur; if (!me || !me.view) return false;
      if (how && !me.view.stand) return false;
      try { how ? how(me.view) : me.view.paint(g, o); if (me.view.lost) throw Error('画面中断'); } catch (e) { fail(e && e.message); return false; }
      if (!me.on) { me.on = true; me.box.style.visibility = 'visible'; }
      const t = performance.now(); if (t - me.looked > 1000) { me.looked = t; const f = me.view.fps(); me.slow = f && f < 15 && me.view.level > 3 && !document.hidden ? me.slow + 1 : 0; if (me.slow > 6) { fail('这台电脑画得太慢'); return false; } } // the lowest quality and still not moving
      return true;
    },
    hide() { if (cur && cur.on) { cur.on = false; cur.box.style.visibility = 'hidden'; } },
    say: () => trouble ? '3D 赛车停了（' + trouble + '），已经换成平面画面，比赛照常。' : cur && cur.on && cur.view ? '赛车是 3D 画面，约 ' + Math.round(cur.view.fps() / 5) * 5 + ' 帧。' : ''
  };
})();
