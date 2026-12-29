/* Year-End Countdown 2026 — trip page.
   Everything shown comes from data/trip.js. This file only draws it:
   hero + countdown, villa info, getting there, schedule, nearby map and list. English / 中文. */
(function () {
  'use strict';
  var T = window.TRIP;
  var app = document.getElementById('app');
  if (!T) { app.innerHTML = '<p class="loading">data/trip.js did not load · 没有载入 data/trip.js</p>'; return; }
  window.__trip26 = true;
  var Y = window.YEC;

  /* ------------------------------------------------------------ words */
  var UI = {
    en: {
      navVilla: 'Villa', navGetting: 'Drive', navSchedule: 'Plan', navNearby: 'Nearby', word: 'COUNTDOWN', sections: 'Sections', h1: 'FGA CYC <em class="hl">Countdown</em> 2026', dates: '31 DEC <span>→ 1 JAN</span>',
      cdTitle: 'Until check-in', d: 'days', h: 'hours', m: 'min', s: 'sec',
            stDuring: 'The trip is on 🎉', stOn: 'On now', stUntil: 'until {w}', stNext: 'Next: {t} · {w}', stEnjoy: 'Enjoy every moment!',
      stAfter: 'Thank you for a great year-end!', stAfterSub: 'See you in 2027.',
      q1: '🔑|Check-in|3:30 pm', q2: '🚪|Check-out|by 12 noon', q3: '🏊|Swimming|Optional', q4: '🤫|Quiet|10 pm – 7 am',
      villaH: 'The villa', villaLead: 'Where we are staying.',
      address: 'Address', copy: 'Copy address', copied: 'Address copied', openMaps: 'Open in Google Maps', waze: 'Open in Waze', airbnb: 'Airbnb listing',
      pinLabel: 'Check the pin', facH: 'What is there', rulesH: 'House rules', tbcH: 'Still to confirm with the host',
      rating: '{s} from {n} reviews on Airbnb', photos: 'Photos',
      getH: 'Getting there', getLead: 'By car from the church to the villa, and back.',
      viaKm: '{km} km · via {via}', typical: 'Typical drive time', smooth: 'Smooth', busy: 'Busy', very: 'Very busy',
      liveRoute: 'Live route in Google Maps', wazeRoute: 'Open villa in Waze',
      slotsH: 'Google’s typical times by departure', leave: 'Leave', dir: 'Direction', toVilla: 'To the villa', backChurch: 'Back to the church', range: 'Typically',
      how: 'Smooth = the quickest typical time Google Maps showed. Busy = the slowest typical time (evening). Very busy = Busy × {f}: our own allowance for New Year crowds, not a Google number.',
      howNote: 'Google’s “typical” times come from normal days. On public-holiday nights and mornings the roads can be much slower, so leave early.',
      checked: 'Measured on 1 Dec 2026 with Google Maps (driving).',
      schH: 'Schedule', schLead: 'Kind reminder on to-bring list 🫶🏻',
      fixedTag: 'Villa rule', nextTag: 'Next', nowTag: 'Now', tbaH: 'Programme to be announced', tbaP: 'The organiser has not set the plan yet. It will appear here, in time order, with the next item highlighted.',
      nearH: 'Nearby', nearLead: 'Food, marts, malls and sights around the villa, with distance and drive time.',
      all: 'All', mapHint: 'Dashed rings = 2, 5, 10 and 15 km in a straight line from the villa. Tap a pin for details.',
      byRoad: '{km} km by road', straight: '{km} km straight', measuredTo: 'measured to Jonker Street', notMeasured: 'Drive time not measured. Open Directions for live traffic.',
      mapBtn: 'On map', dirBtn: 'Directions', gBtn: 'Google Maps',
      noMapH: 'The map could not load', noMapP: 'The list below still works.',
      srcH: 'Where this comes from',
      src1: 'Ratings and review counts: Google Maps, 1 Dec 2026. They change over time.',
      src2: 'Xiaohongshu could not be searched from here, so the restaurants are picked by Google rating, plus two old-town classics that are on popular travel lists (Hoe Kee chicken rice and Nancy’s Kitchen).',
      src3: 'Shop and mall opening hours can change on 31 Dec and 1 Jan. Check Google Maps on the day.',
      sosH: 'In an emergency', foot: 'Last checked {d}. Prices, ratings and travel times can change.'
    },
    zh: {
      navVilla: '别墅', navGetting: '路线', navSchedule: '行程', navNearby: '附近', word: '年终倒数', sections: '本页内容', h1: 'FGA CYC 跨年 <em class="hl">Countdown</em> 2026', dates: '12 月 31 日 <span>→ 1 月 1 日</span>',
      cdTitle: '距离入住还有', d: '天', h: '小时', m: '分', s: '秒',
      stDuring: '行程进行中 🎉', stOn: '正在进行', stUntil: '到 {w}', stNext: '下一项：{t} · {w}', stEnjoy: '好好享受每一刻！',
      stAfter: '谢谢大家，年终倒数很美好！', stAfterSub: '2027 年见。',
      q1: '🔑|入住|下午 3:30', q2: '🚪|退房|中午 12 点前', q3: '🏊|自由活动|可游泳', q4: '🤫|安静|晚 10 – 早 7 点',
      villaH: '别墅资料', villaLead: '我们住的地方。',
      address: '地址', copy: '复制地址', copied: '地址已复制', openMaps: '在 Google 地图打开', waze: '在 Waze 打开', airbnb: 'Airbnb 房源页',
      pinLabel: '请确认定位', facH: '有什么', rulesH: '房规', tbcH: '还要向房东确认',
      rating: 'Airbnb 评分 {s}，共 {n} 个评价', photos: '照片',
      getH: '怎么去', getLead: '从教会开车到别墅，和回程。',
      viaKm: '{km} 公里 · 走 {via}', typical: '一般车程', smooth: '顺畅', busy: '拥堵', very: '严重拥堵',
      liveRoute: '在 Google 地图看实时路线', wazeRoute: '用 Waze 导航到别墅',
      slotsH: 'Google 各出发时间的一般车程', leave: '出发', dir: '方向', toVilla: '去别墅', backChurch: '回教会', range: '一般',
      how: '顺畅 = Google 地图显示的最快一般车程。拥堵 = 最慢的一般车程（傍晚）。严重拥堵 = 拥堵 × {f}：这是我们为跨年人潮留的估计，不是 Google 的数字。',
      howNote: 'Google 的“一般”车程来自平常的日子。假期的夜晚和早晨路上可能慢很多，请提早出发。',
      checked: '2026 年 12 月 1 日用 Google 地图（开车）量的。',
      schH: '行程', schLead: '出发前，记得带上这些 🫶🏻',
      fixedTag: '别墅规定', nextTag: '下一项', nowTag: '进行中', tbaH: '行程待公布', tbaP: '主办人还没有定好安排。公布后会按时间顺序出现在这里，并标出下一项。',
      nearH: '附近', nearLead: '别墅附近的美食、超市、商场和景点，附有距离和车程。',
      all: '全部', mapHint: '虚线圈 = 离别墅直线 2、5、10、15 公里。点地图上的图标看详情。',
      byRoad: '开车 {km} 公里', straight: '直线 {km} 公里', measuredTo: '量到 Jonker Street', notMeasured: '没有量车程，请点“导航”看实时路况。',
      mapBtn: '看地图', dirBtn: '导航', gBtn: 'Google 地图',
      noMapH: '地图没有载入', noMapP: '下面的列表还是可以用。',
      srcH: '资料来源',
      src1: '评分和评价数：Google 地图，2026 年 12 月 1 日。以后会变。',
      src2: '这里搜不到小红书，所以餐厅按 Google 评分挑选，另外加了两间旅游榜上常见的老城区名店（和记鸡饭和 Nancy’s Kitchen）。',
      src3: '店和商场的营业时间在 12 月 31 日和 1 月 1 日可能不一样，当天请再看 Google 地图。',
      sosH: '紧急情况', foot: '最后核对：{d}。价格、评分和车程可能会变。'
    }
  };
  var KEY = 'yec26-lang';
  var lang = 'en';
  try { lang = localStorage.getItem(KEY) || ((navigator.language || '').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'); } catch (e) { /* storage blocked */ }
  if (lang !== 'zh') lang = 'en';
  function ui(k, v) { var s = UI[lang][k]; if (s == null) s = UI.en[k] || k; if (v) Object.keys(v).forEach(function (n) { s = s.split('{' + n + '}').join(v[n]); }); return s; }
  function tx(x) { return x && typeof x === 'object' ? (x[lang] || x.en || '') : (x == null ? '' : x); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ------------------------------------------------------------ helpers */
  var VILLA = T.villa;
  function fmtMin(m) {
    m = Math.round(m);
    if (m < 60) return m + (lang === 'zh' ? ' 分钟' : ' min');
    var h = Math.floor(m / 60), r = m % 60;
    if (lang === 'zh') return h + ' 小时' + (r ? ' ' + r + ' 分钟' : '');
    return h + ' h' + (r ? ' ' + r + ' min' : '');
  }
  function veryOf(r) { return Math.round(r.hi * (T.veryBusyFactor || 1.5)); }
  function tiersHtml(r) {
    return '<div class="tiers">' +
      '<span class="tier t-smooth">' + fmtMin(r.lo) + ' <small>' + ui('smooth') + '</small></span>' +
      '<span class="tier t-busy">' + fmtMin(r.hi) + ' <small>' + ui('busy') + '</small></span>' +
      '<span class="tier t-very">≈ ' + fmtMin(veryOf(r)) + ' <small>' + ui('very') + '</small></span></div>';
  }
  function km1(x) { return (Math.round(x * 10) / 10).toString(); }
  function haversine(a, b, c, d) {
    var R = 6371, r = function (x) { return x * Math.PI / 180; };
    var x = Math.sin(r(c - a) / 2) * Math.sin(r(c - a) / 2) + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) * Math.sin(r(d - b) / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  var PLACES = T.places.map(function (p) { p.straightKm = haversine(VILLA.lat, VILLA.lng, p.lat, p.lng); return p; }).sort(function (a, b) { return a.straightKm - b.straightKm; });
  var WD = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], zh: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] };
  var MO = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
  function myt(at) { var d = new Date(Date.parse(at) + 8 * 3600 * 1000); return { y: d.getUTCFullYear(), mo: d.getUTCMonth(), d: d.getUTCDate(), wd: d.getUTCDay(), h: d.getUTCHours(), mi: d.getUTCMinutes() }; }
  function dayLabel(at) { var t = myt(at); return lang === 'zh' ? (t.mo + 1) + ' 月 ' + t.d + ' 日 ' + WD.zh[t.wd] : WD.en[t.wd] + ' ' + t.d + ' ' + MO.en[t.mo]; }
  function timeLabel(at) {
    var t = myt(at), mm = (t.mi < 10 ? '0' : '') + t.mi;
    if (lang === 'zh') return (t.h < 10 ? '0' : '') + t.h + ':' + mm;
    var h12 = t.h % 12 === 0 ? 12 : t.h % 12; return h12 + ':' + mm + ' ' + (t.h < 12 ? 'am' : 'pm');
  }
  function gDir(p) { return 'https://www.google.com/maps/dir/?api=1&origin=' + VILLA.lat + ',' + VILLA.lng + '&destination=' + p.lat + ',' + p.lng + '&travelmode=driving'; }
  function gPin(p) { return 'https://www.google.com/maps/search/?api=1&query=' + p.lat + ',' + p.lng; }
  var villaMaps = gPin(VILLA);
  var villaWaze = VILLA.waze;
  var liveRoute = 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent(T.origin.mapsName) + '&destination=' + VILLA.lat + ',' + VILLA.lng + '&travelmode=driving';
  function toast(msg) {
    var t = document.getElementById('toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, 2200);
  }

  /* ------------------------------------------------------------ sections */
  function schedItems() {
    var a = (T.schedule.fixed || []).map(function (x) { var y = {}; Object.keys(x).forEach(function (k) { y[k] = x[k]; }); y.fixed = true; return y; });
    var b = (T.schedule.programme || []).map(function (x) { var y = {}; Object.keys(x).forEach(function (k) { y[k] = x[k]; }); y.fixed = false; return y; });
    return a.concat(b).sort(function (p, q) { return Date.parse(p.at) - Date.parse(q.at); });
  }
  function nextIndex(items) { var now = Date.now(); for (var i = 0; i < items.length; i++) { if (Date.parse(items[i].at) > now) return i; } return -1; }
  /* 'done' = finished, 'now' = going on (only items with an "end"), 'next' = the first one still to come */
  function states(items) {
    var now = Date.now(), nx = nextIndex(items);
    return items.map(function (it, i) { return Date.parse(it.end || it.at) <= now ? 'done' : Date.parse(it.at) <= now ? 'now' : i === nx ? 'next' : ''; });
  }
  function goHtml(id) {
    var p = id === 'villa' ? VILLA : T.places.filter(function (x) { return x.id === id; })[0];
    if (!p) return '';
    return '<div class="links"><a href="https://www.google.com/maps/dir/?api=1&destination=' + p.lat + ',' + p.lng + '&travelmode=driving" target="_blank" rel="noopener">' + Y.svg('map') + ui('gBtn') + '</a><a href="' + esc(p.waze) + '" target="_blank" rel="noopener">' + Y.svg('nav') + 'Waze</a></div>';
  }

  function heroHtml() {
    return '<section class="board hero" id="top"><i class="rays"></i>' +
      '<div class="copy"><span class="sticker">' + ui('dates') + '</span><h1>' + ui('h1') + '</h1><p class="where">' + esc(VILLA.name) + ' · ' + esc(tx(VILLA.area)) + '</p></div>' +
      '<div class="tv" id="tv"><div class="ant"><i></i><i></i></div><div class="tvbox"><div class="screen">' +
      '<div class="cd-title" id="cd-title">' + ui('cdTitle') + '</div>' +
      '<div class="cd" id="cd"><div><b id="cd-d">–</b><span>' + ui('d') + '</span></div><div><b id="cd-h">–</b><span>' + ui('h') + '</span></div><div><b id="cd-m">–</b><span>' + ui('m') + '</span></div><div><b id="cd-s">–</b><span>' + ui('s') + '</span></div></div>' +
      '<div class="status" id="status"></div></div><div class="tvside"><i></i><i class="r"></i><u></u></div></div></div>' +
      '<div class="quick">' + ['q1', 'q2', 'q3', 'q4'].map(function (k) { var q = ui(k).split('|'); return '<div><i>' + q[0] + '</i><span>' + q[1] + '<b>' + q[2] + '</b></span></div>'; }).join('') + '</div>' +
      '</section><div id="mestrip"></div>';  /* me.js fills #mestrip */
  }
  function snavHtml() {
    var items = [['schedule', 'navSchedule', 'plan'], ['getting', 'navGetting', 'car'], ['villa', 'navVilla', 'home'], ['nearby', 'navNearby', 'pin']];
    return '<nav class="snav" id="snav" aria-label="' + ui('sections') + '">' + items.map(function (i) { return '<a href="#' + i[0] + '" data-s="' + i[0] + '">' + Y.svg(i[2]) + ui(i[1]) + '</a>'; }).join('') + '</nav>';
  }
  function villaHtml() {
    var v = VILLA;
    var photos = v.photos.map(function (p, i) {
      return '<button type="button" data-act="photo" data-i="' + i + '" aria-label="' + esc(tx(p.cap)) + '"><img src="' + esc(p.url) + '?im_w=720" alt="' + esc(tx(p.cap)) + '" loading="' + (i < 2 ? 'eager' : 'lazy') + '"><span class="cap">' + esc(tx(p.cap)) + '</span></button>';
    }).join('');
    return '<section class="sec" id="villa"><h2 class="rv">' + ui('villaH') + '</h2><p class="lead rv">' + ui('villaLead') + '</p>' +
      '<div class="gallery rv"><div class="strip" id="strip">' + photos + '</div><div class="dots" id="dots">1 / ' + v.photos.length + '</div></div>' +
      '<div class="card rv"><h3>' + esc(v.name) + '</h3>' +
      '<div class="muted small">' + esc(v.listing) + ' · ★ ' + ui('rating', { s: v.rating.score, n: v.rating.reviews }) + '</div>' +
      '<div style="margin-top:12px" class="small muted">' + ui('address') + '</div>' +
      '<div class="addr" id="addr">' + esc(v.address) + '</div><div class="area">' + esc(tx(v.area)) + '</div>' +
      (v.pinNote ? '<div class="callout"><b>' + ui('pinLabel') + '.</b> ' + esc(tx(v.pinNote)) + '</div>' : '') +
      '<div class="btns"><a class="btn primary" href="' + villaMaps + '" target="_blank" rel="noopener">' + Y.svg('map') + ui('openMaps') + '</a>' +
      '<a class="btn" href="' + villaWaze + '" target="_blank" rel="noopener">' + Y.svg('nav') + ui('waze') + '</a>' +
      '<button class="btn" type="button" data-act="copy">' + Y.svg('copy') + ui('copy') + '</button>' +
      '<a class="btn" href="' + esc(v.airbnb) + '" target="_blank" rel="noopener">' + ui('airbnb') + '</a></div>' +
      '<p class="small muted" style="margin-top:10px">' + esc(tx(v.host)) + '</p></div>' +
      '<div class="card rv"><div class="facts">' + v.facts.map(function (f) { return '<div class="fact"><i>' + f.icon + '</i><div><b>' + esc(tx(f.k)) + '</b>' + esc(tx(f.v)) + '</div></div>'; }).join('') + '</div></div>' +
      '<div class="card rv"><h3>' + ui('rulesH') + '</h3><ul class="rules">' + v.rules.map(function (r) { return '<li class="' + r.tone + '"><span>' + esc(tx(r.t)) + '</span></li>'; }).join('') + '</ul>' +
      v.heads.map(function (h) { return '<div class="callout">' + esc(tx(h)) + '</div>'; }).join('') + '</div>' +
      '<div class="pair"><details class="card rv"><summary>' + ui('facH') + '</summary><div class="chips">' + v.facilities.map(function (f) { return '<span class="chip">' + f.icon + ' ' + esc(tx(f.t)) + '</span>'; }).join('') + '</div></details>' +
      '<details class="card rv"><summary>' + ui('tbcH') + '</summary><ul class="tbc">' + v.toConfirm.map(function (x) { return '<li><span>' + esc(tx(x)) + '</span></li>'; }).join('') + '</ul></details></div>' +
      '</section>';
  }
  function gettingHtml() {
    var r = T.routes.kl;
    var rows = T.klSlots.map(function (s, i) {
      var head = (i === 0 || T.klSlots[i - 1].day.en !== s.day.en) ? '<tr class="sep"><td colspan="3">' + esc(tx(s.day)) + '</td></tr>' : '';
      return head + '<tr><td>' + esc(s.time) + '</td><td>' + (s.dir === 'to' ? ui('toVilla') : ui('backChurch')) + '</td><td>' + fmtMin(s.lo) + ' – ' + fmtMin(s.hi) + '</td></tr>';
    }).join('');
    return '<section class="sec" id="getting"><h2 class="rv">' + ui('getH') + '</h2><p class="lead rv">' + ui('getLead') + '</p>' +
      '<div class="card rv"><h3>' + esc(tx(T.origin.name)) + ' → ' + esc(VILLA.name) + '</h3>' +
      '<div class="muted small">' + ui('viaKm', { km: r.km, via: tx(r.via) }) + '</div>' +
      '<div class="big-eta"><div class="t-smooth"><b>' + fmtMin(r.lo) + '</b><span>' + ui('smooth') + '</span></div><div class="t-busy"><b>' + fmtMin(r.hi) + '</b><span>' + ui('busy') + '</span></div><div class="t-very"><b>≈ ' + fmtMin(veryOf(r)) + '</b><span>' + ui('very') + '</span></div></div>' +
      '<div class="btns"><a class="btn primary" href="' + liveRoute + '" target="_blank" rel="noopener">' + Y.svg('car') + ui('liveRoute') + '</a><a class="btn" href="' + villaWaze + '" target="_blank" rel="noopener">' + Y.svg('nav') + ui('wazeRoute') + '</a></div>' +
      '<div class="legend"><span>' + ui('how', { f: T.veryBusyFactor }) + '</span><span>' + ui('howNote') + '</span></div></div>' +
      '<details class="card rv"><summary>' + ui('slotsH') + '</summary>' +
      '<table class="slots"><thead><tr><th>' + ui('leave') + '</th><th>' + ui('dir') + '</th><th>' + ui('range') + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="legend"><span>' + ui('checked') + '</span></div></details>' +
      '</section>';
  }
  function timelineHtml() {
    var items = schedItems(), st = states(items), out = '', day = '';
    items.forEach(function (it, i) {
      var d = dayLabel(it.at);
      if (d !== day) { day = d; out += '<li class="tl-day"><span class="sticker">' + esc(d) + '</span></li>'; }
      var note = tx(it.note), tag = st[i] === 'now' || st[i] === 'next' ? '<span class="tag hot">' + ui(st[i] + 'Tag') + '</span>' : it.fixed ? '<span class="tag">' + ui('fixedTag') + '</span>' : '';
      out += '<li class="tl ' + (it.fixed ? 'fixed' : 'prog') + (st[i] ? ' ' + st[i] : '') + '"><div class="tm"><b>' + esc(timeLabel(it.at)) + '</b>' + (it.end ? '<small>– ' + esc(timeLabel(it.end)) + '</small>' : '') + '</div>' +
        '<div class="tc"><div class="ti">' + (it.icon ? '<i>' + it.icon + '</i>' : '') + '<span>' + esc(tx(it.title)) + '</span>' + tag + '</div>' + (note ? '<div class="no">' + esc(note) + '</div>' : '') + (it.go ? goHtml(it.go) : '') + '</div></li>';
    });
    return '<ul class="timeline" id="tl">' + out + '</ul>';
  }
  function scheduleHtml() {
    var tba = (T.schedule.programme || []).length ? '' : '<div class="tba rv"><b>' + ui('tbaH') + '</b>' + ui('tbaP') + '</div>';
    var packing = T.schedule.packing.map(function (group) {
      return '<div class="callout info"><b>' + esc(tx(group)) + '</b><br>' + esc(tx(group.items)) + '</div>';
    }).join('');
    return '<section class="sec" id="schedule"><h2 class="rv">' + ui('schH') + '</h2><p class="lead rv">' + esc(tx(T.event.dates)) + '</p>' +
      '<div class="callout">' + esc(tx(T.schedule.breakfast)) + '</div>' + tba + '<div class="rv">' + timelineHtml() + '</div>' +
      '<h3>' + ui('schLead') + '</h3>' + packing + '</section>';
  }
  var S = { cat: 'all' };
  function placeHtml(p) {
    var c = T.categories[p.cat], r = p.route ? T.routes[p.route] : null;
    var dist = r ? ui('byRoad', { km: km1(r.km) }) + (r.to && p.route === 'old' ? ' <span class="muted">(' + ui('measuredTo') + ')</span>' : '') + ' · <span class="muted">' + ui('straight', { km: km1(p.straightKm) }) + '</span>' : '≈ ' + ui('straight', { km: km1(p.straightKm) });
    return '<article class="place rv" data-id="' + p.id + '"><div class="pi" style="background:' + c.color + '">' + c.icon + '</div><div>' +
      '<h4>' + esc(p.name) + '</h4><div class="meta">' + esc(tx(p.kind)) + ' · <span class="star">★ ' + p.rating.toFixed(1) + '</span> (' + p.reviews.toLocaleString('en-US') + ')</div>' +
      '<div class="dist">🚗 ' + dist + '</div></div><div class="pf">' + (r ? tiersHtml(r) : '<div class="small muted" style="margin-top:6px">' + ui('notMeasured') + '</div>') +
      '<div class="links"><button type="button" data-act="show" data-id="' + p.id + '">' + Y.svg('pin') + ui('mapBtn') + '</button><a href="' + gDir(p) + '" target="_blank" rel="noopener">' + Y.svg('nav') + ui('dirBtn') + '</a><a href="' + gPin(p) + '" target="_blank" rel="noopener">' + ui('gBtn') + '</a></div></div></article>';
  }
  function plistHtml() { return PLACES.filter(function (p) { return S.cat === 'all' || p.cat === S.cat; }).map(placeHtml).join(''); }
  function catsHtml() {
    var n = {}; PLACES.forEach(function (p) { n[p.cat] = (n[p.cat] || 0) + 1; });
    var h = '<button class="cat' + (S.cat === 'all' ? ' on' : '') + '" type="button" data-act="cat" data-c="all">' + ui('all') + ' <em>' + PLACES.length + '</em></button>';
    Object.keys(T.categories).forEach(function (k) { h += '<button class="cat' + (S.cat === k ? ' on' : '') + '" type="button" data-act="cat" data-c="' + k + '">' + T.categories[k].icon + ' ' + esc(tx(T.categories[k].name)) + ' <em>' + (n[k] || 0) + '</em></button>'; });
    return h;
  }
  function nearbyHtml() {
    return '<section class="sec" id="nearby"><h2 class="rv">' + ui('nearH') + '</h2><p class="lead rv">' + ui('nearLead') + '</p>' +
      '<div class="cats rv" id="cats">' + catsHtml() + '</div>' +
      '<div id="map" class="rv"></div><p class="maphint">' + ui('mapHint') + '</p>' +
      '<div class="legend rv" style="margin-top:12px"><span>' + ui('how', { f: T.veryBusyFactor }) + '</span></div>' +
      '<div class="plist" id="plist">' + plistHtml() + '</div>' +
      '<div class="card rv"><h3>' + ui('sosH') + '</h3><div class="sos"><b>' + esc(T.emergency.number) + '</b><span>' + esc(tx(T.emergency.note)) + '</span></div></div>' +
      '<div class="sources rv"><b>' + ui('srcH') + '</b><span>' + ui('src1') + '</span><span>' + ui('src2') + '</span><span>' + ui('src3') + '</span></div></section>';
  }
  function footHtml() { return '<footer class="foot">' + ui('foot', { d: T.updated }) + '</footer>'; }

  /* ------------------------------------------------------------ status + countdown */
  var lastStatus = '';
  function statusNow() {
    var now = Date.now(), ci = Date.parse(T.event.checkIn), co = Date.parse(T.event.checkOut);
    var items = schedItems(), st = states(items), cur = items[st.indexOf('now')], next = items[st.indexOf('next')];
    var name = function (it) { return (it.icon ? it.icon + ' ' : '') + tx(it.title); };
    var day = next && dayLabel(next.at) !== dayLabel(new Date(now).toISOString()) ? dayLabel(next.at) + ' ' : '', when = next ? day + timeLabel(next.at) : '';
    if (now < co) {
      if (cur) return { on: ui('stOn'), t: name(cur), s: ui('stUntil', { w: timeLabel(cur.end) }) };
      return now < ci ? { on: ui('nextTag'), t: name(next), s: when } : { t: ui('stDuring'), s: next ? ui('stNext', { t: name(next), w: when }) : ui('stEnjoy') };
    }
    return { t: ui('stAfter'), s: ui('stAfterSub') };
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function setNum(id, v) { var e = document.getElementById(id); if (e && e.textContent !== String(v)) { e.textContent = v; e.classList.remove('tick'); void e.offsetWidth; e.classList.add('tick'); } }
  function tick() {
    var diff = Date.parse(T.event.checkIn) - Date.now(), cd = document.getElementById('cd'), ct = document.getElementById('cd-title');
    if (!cd) return;
    if (diff <= 0) { cd.hidden = true; ct.hidden = true; }
    else {
      cd.hidden = false; ct.hidden = false;
      var s = Math.floor(diff / 1000);
      setNum('cd-d', Math.floor(s / 86400)); setNum('cd-h', pad(Math.floor(s % 86400 / 3600))); setNum('cd-m', pad(Math.floor(s % 3600 / 60))); setNum('cd-s', pad(s % 60));
    }
    var st = statusNow(), key = st.on + st.t + '|' + st.s + (diff <= 0), box = document.getElementById('status');
    if (box && key !== lastStatus) { lastStatus = key; box.className = 'status' + (diff <= 0 ? ' live' : ''); box.innerHTML = st.on && diff <= 0 ? esc(st.on) + '<b class="now">' + esc(st.t) + '</b>' + esc(st.s) : (st.on ? esc(st.on) + (lang === 'zh' ? '：' : ': ') : '') + esc(st.t) + (st.s ? '<small>' + esc(st.s) + '</small>' : ''); }
    var tl = document.getElementById('tl');
    if (tl) { var idx = states(schedItems()).join(); if (tl.getAttribute('data-n') !== idx) { tl.setAttribute('data-n', idx); var fresh = document.createElement('div'); fresh.innerHTML = timelineHtml(); tl.innerHTML = fresh.firstChild.innerHTML; } }
  }

  /* ------------------------------------------------------------ map */
  var map = null, layer = null, markers = {};
  function icon(html, cls, size) { return L.divIcon({ className: '', html: '<div class="mk ' + (cls || '') + '" style="' + html.style + '">' + html.text + '</div>', iconSize: [size, size], iconAnchor: [size / 2, size / 2], popupAnchor: [0, -size / 2] }); }
  function popupHtml(p) {
    var r = p.route ? T.routes[p.route] : null;
    return '<div class="pop"><b>' + esc(p.name) + '</b><br>' + esc(tx(p.kind)) + '<br><span class="star">★ ' + p.rating.toFixed(1) + '</span> · ' + (r ? ui('byRoad', { km: km1(r.km) }) : ui('straight', { km: km1(p.straightKm) })) + (r ? tiersHtml(r) : '') + '<div class="links"><a href="' + gDir(p) + '" target="_blank" rel="noopener">' + Y.svg('nav') + ui('dirBtn') + '</a></div></div>';
  }
  function drawMarkers(fit) {
    if (!map) return;
    if (layer) layer.clearLayers(); else layer = L.layerGroup().addTo(map);
    markers = {};
    var pts = [[VILLA.lat, VILLA.lng]];
    PLACES.forEach(function (p) {
      if (S.cat !== 'all' && p.cat !== S.cat) return;
      var c = T.categories[p.cat];
      var m = L.marker([p.lat, p.lng], { icon: icon({ style: 'background:' + c.color, text: c.icon }, '', 34), title: p.name }).bindPopup(popupHtml(p), { maxWidth: 260 });
      m.addTo(layer); markers[p.id] = m; pts.push([p.lat, p.lng]);
    });
    L.marker([VILLA.lat, VILLA.lng], { icon: icon({ style: '', text: '🏡' }, 'villa', 44), zIndexOffset: 1000, title: VILLA.name }).bindPopup('<b>' + esc(VILLA.name) + '</b><br>' + esc(VILLA.address)).addTo(layer);
    if (fit) map.fitBounds(L.latLngBounds(pts), { padding: [34, 34], maxZoom: 15 });
  }
  function setupMap() {
    var box = document.getElementById('map');
    if (!box) return;
    if (map) { try { map.remove(); } catch (e) { /* ignore */ } map = null; layer = null; }
    if (!window.L) { box.className = 'nomap'; box.innerHTML = '<div><b>' + ui('noMapH') + '</b><br>' + ui('noMapP') + '</div>'; return; }
    box.className = 'rv in';
    map = L.map(box, { scrollWheelZoom: false, tap: true }).setView([VILLA.lat, VILLA.lng], 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors' }).addTo(map);
    [2, 5, 10, 15].forEach(function (km) {
      L.circle([VILLA.lat, VILLA.lng], { radius: km * 1000, color: '#9c917a', weight: 1.5, dashArray: '6 6', fill: false, interactive: false }).addTo(map);
      L.marker([VILLA.lat + km / 111.19, VILLA.lng], { icon: L.divIcon({ className: '', html: '<span class="ring">' + km + ' km</span>', iconSize: [44, 16], iconAnchor: [22, 8] }), interactive: false, keyboard: false }).addTo(map);
    });
    drawMarkers(true);
    setTimeout(function () { if (map) map.invalidateSize(); }, 300);
  }
  function whenLeaflet(tries) {
    if (window.L) { setupMap(); return; }
    if (tries <= 0) { setupMap(); return; }
    setTimeout(function () { whenLeaflet(tries - 1); }, 300);
  }

  /* ------------------------------------------------------------ lightbox */
  var lb = { i: 0 };
  function lbShow(i) {
    var ph = VILLA.photos; lb.i = (i + ph.length) % ph.length;
    document.getElementById('lbImg').src = ph[lb.i].url + '?im_w=1200';
    document.getElementById('lbImg').alt = tx(ph[lb.i].cap);
    document.getElementById('lbCap').textContent = tx(ph[lb.i].cap) + '  (' + (lb.i + 1) + ' / ' + ph.length + ')';
  }
  function lbOpen(i) { lbShow(i); document.getElementById('lightbox').hidden = false; document.body.classList.add('noscroll'); }
  function lbClose() { document.getElementById('lightbox').hidden = true; document.body.classList.remove('noscroll'); }

  /* ------------------------------------------------------------ render */
  var io = null, spy = null;
  function render() {
    document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : 'en';
    document.title = tx(T.event.title);
    document.getElementById('brand').innerHTML = Y.logo(ui('word')); document.getElementById('brand').setAttribute('aria-label', tx(T.event.title));
    document.getElementById('langbox').innerHTML = '<button type="button" data-lang="en" class="' + (lang === 'en' ? 'on' : '') + '">EN</button><button type="button" data-lang="zh" class="' + (lang === 'zh' ? 'on' : '') + '">中</button>';
    app.innerHTML = heroHtml() + snavHtml() + scheduleHtml() + gettingHtml() + villaHtml() + nearbyHtml() + footHtml();
    lastStatus = ''; tick();
    whenLeaflet(40);
    var els = app.querySelectorAll('.rv');
    if (io) io.disconnect();
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px' });
      Array.prototype.forEach.call(els, function (e) { if (!e.classList.contains('in')) io.observe(e); });
      setTimeout(function () { Array.prototype.forEach.call(app.querySelectorAll('.rv:not(.in)'), function (e) { var r = e.getBoundingClientRect(); if (r.top < window.innerHeight) e.classList.add('in'); }); }, 900);
    } else { Array.prototype.forEach.call(els, function (e) { e.classList.add('in'); }); }
    if (spy) spy.disconnect();
    if ('IntersectionObserver' in window) {
      spy = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var nav = document.getElementById('snav');
          Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) {
            var on = a.getAttribute('data-s') === e.target.id;
            a.classList.toggle('on', on);
            if (on) nav.scrollLeft = Math.max(0, a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2);
          });
        });
      }, { rootMargin: '-30% 0px -60% 0px' });
      ['schedule', 'getting', 'villa', 'nearby'].forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
    }
    var strip = document.getElementById('strip');
    if (strip) strip.addEventListener('scroll', function () {
      var w = strip.firstElementChild ? strip.firstElementChild.getBoundingClientRect().width : 1;
      var i = Math.min(VILLA.photos.length - 1, Math.max(0, Math.round(strip.scrollLeft / w)));
      document.getElementById('dots').textContent = (i + 1) + ' / ' + VILLA.photos.length;
    }, { passive: true });
  }

  /* ------------------------------------------------------------ events */
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-act],[data-lang]') : null;
    if (!b) return;
    if (b.getAttribute('data-lang')) {
      lang = b.getAttribute('data-lang'); try { localStorage.setItem(KEY, lang); } catch (x) { /* ignore */ }
      render(); return;
    }
    var act = b.getAttribute('data-act');
    if (act === 'photo') lbOpen(+b.getAttribute('data-i'));
    else if (act === 'copy') {
      var done = function () { toast(ui('copied')); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(VILLA.address).then(done, function () { fallbackCopy(); done(); });
      else { fallbackCopy(); done(); }
    } else if (act === 'cat') {
      S.cat = b.getAttribute('data-c');
      document.getElementById('cats').innerHTML = catsHtml();
      var pl = document.getElementById('plist'); pl.innerHTML = plistHtml();
      Array.prototype.forEach.call(pl.querySelectorAll('.rv'), function (x) { x.classList.add('in'); });
      drawMarkers(true);
    } else if (act === 'show') {
      var m = markers[b.getAttribute('data-id')];
      if (m && map) { document.getElementById('map').scrollIntoView({ behavior: 'smooth', block: 'center' }); map.setView(m.getLatLng(), Math.max(map.getZoom(), 14)); setTimeout(function () { m.openPopup(); }, 350); }
    }
  });
  function fallbackCopy() {
    var t = document.createElement('textarea'); t.value = VILLA.address; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ } document.body.removeChild(t);
  }
  document.getElementById('lbClose').addEventListener('click', lbClose);
  document.getElementById('lbPrev').addEventListener('click', function () { lbShow(lb.i - 1); });
  document.getElementById('lbNext').addEventListener('click', function () { lbShow(lb.i + 1); });
  document.getElementById('lightbox').addEventListener('click', function (e) { if (e.target.id === 'lightbox') lbClose(); });
  document.addEventListener('keydown', function (e) {
    if (document.getElementById('lightbox').hidden) return;
    if (e.key === 'Escape') lbClose(); else if (e.key === 'ArrowLeft') lbShow(lb.i - 1); else if (e.key === 'ArrowRight') lbShow(lb.i + 1);
  });
  (function swipe() {
    var x0 = null, box = document.getElementById('lightbox');
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) lbShow(lb.i + (dx < 0 ? 1 : -1)); x0 = null; }, { passive: true });
  })();

  /* The map is drawn while the Money tab may be open (size 0), so measure it again when the Trip tab is shown. */
  window.addEventListener('yec-trip-shown', function () { if (!map) return; var hiddenBefore = !map.getSize().x; map.invalidateSize(); if (hiddenBefore) drawMarkers(true); });

  render();
  document.getElementById('tv').classList.add('on');  /* the TV switches on once, when the page opens */
  setInterval(tick, 1000);
})();
