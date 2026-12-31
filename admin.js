/* Organiser page: people and their personal links, costs and who shares them, money in and money back.
   Everything is checked again by the database: without a valid organiser session it answers nothing. */
(function () {
  'use strict';
  var Y = window.YEC, esc = Y.esc, rm = Y.rm, box = document.getElementById('admin'), dlg = document.getElementById('dlg');
  var W = {
    en: {
      title: 'Organiser', word: 'BACKSTAGE', opened: '{a} of {n} have been here · Money received from {b} of {n}', load: 'Loading…', loginH: 'Organiser sign-in', loginP: 'Sign in with your Google account. Members do not need this page.', gisNo: 'The Google button could not load. Check the internet and reload.', no: 'This Google account is not the organiser.', loginBad: 'Google sign-in did not work. Try again.',
      out: 'Sign out', fund: 'In the shared fund', fundNeg: 'Fund is short, you are covering', spent: 'Total costs', toGet: 'Still to collect', toBack: 'To give back',
      state0: 'Still adding costs', state1: 'Final numbers', stateP0: 'Members see “left so far”.', stateP1: 'Members see “you will get back” or “you still need to pay”.', make1: 'Numbers are final', make0: 'Go back to adding',
      people: 'People', costs: 'Costs', pays: 'Money in / back', addP: 'Add people', addC: 'Add a cost', addM: 'Record money', editC: 'Change this cost', editM: 'Change this record',
      noPeople: 'Start here: add everyone’s name, yourself too.', noCosts: 'No costs yet. Example: villa, lunch, petrol.', noPays: 'No money recorded yet.',
      back: 'give back', due: 'to pay', left: 'left', short: 'short', zero: 'settled', never: 'Not here yet', seen: 'Last opened {t}',
      given: 'Gave', fronted: 'Paid first', share: 'Part of costs', refunded: 'Returned', waitH: 'Waiting for you ({n})', waitP: 'They signed in with Google and see nothing yet. Check the email, then choose who it is. If you are not sure, ask that person first.', waitZero: 'Nobody is waiting now. When somebody signs in with Google for the first time, they appear here by themselves within 20 seconds, and you choose who it is.', inList: 'Signed in and matched ({n})', byList: 'Came in with their personal link ({n})', outList: 'Not signed in yet ({n})', inHint: 'Wrong person? Open the name in the list below and tap Undo.', waitNo: 'They signed in with Google and see nothing yet. Tap Confirm and type their name.', waitAt: 'Signed in {t}', bossP: 'This is you, the organiser. Choose your own name.', bossNo: 'This is you, the organiser. Tap Confirm and type your name.', newOpt: '+ Not on the list, add a new name', newH: 'Who is {n}?', newName: 'Name everybody knows', whoIs: 'Who is this?', used: '(already has an account)', confirm: 'Confirm', notUs: 'Not one of us', linked: '{n} can come in now', gacc: 'Google account', unlink: 'Undo', unlinkAsk: 'They will be signed out. Tap again',
      invite: 'Send to the group', group: 'Our Year-End trip page: {u}\nTap “Money” and sign in with your own Google account. The first time, wait for me to confirm you. Please open it in Chrome or Safari.', linkHint: 'Personal link: only for someone who cannot sign in with Google.',
      send: 'Send link', copy: 'Copy link', view: 'See their page', reset: 'New link', rename: 'Rename', del: 'Delete', resetAsk: 'Old link stops. Tap again', delAsk: 'Tap again to delete',
      msg: 'Hi {n}! This is your own link for our Year-End trip page. Please do not forward it, it opens your personal page: {u}', copied: 'Copied', linkNew: 'New link made. Send it again.', local: 'This is the copy on your computer. It uses the same real numbers as the live page.',
      inBtn: 'Received {t}', backBtn: 'Gave back {t}', names: 'Names, one per line', save: 'Save', cancel: 'Cancel', name: 'Name',
      what: 'What is it for?', whatEx: 'Lunch on 31 Dec', kind: 'Type', stay: 'Villa', food: 'Food', car: 'Car', shop: 'Shopping', fun: 'Fun', other: 'Other', amount: 'Amount (RM)', who: 'Who paid the bill?', fundOpt: 'Shared fund', date: 'Date', note: 'Note (they can see it)', join: 'Who shares it?', all: 'Everyone', none: 'No one', each: '{n} people, about {t} each', pick: 'Choose at least one person', hide: 'People who are not ticked cannot see this cost at all.', deposit: 'The RM500 villa deposit comes back, so do not add it as a cost.',
      kIn: 'They gave me money', kBack: 'I gave money back', whoGave: 'Who? (the same amount for each)', eachAmt: 'Amount for each person (RM)', in: 'gave', refund: 'got back', needAmt: 'Check the amount, for example 25 or 25.50', needWhat: 'Write what it is for',
      saved: 'Saved', gone: 'Deleted', has: 'This person has money records. Remove those first.', dup: 'That name is already used.', fail: 'Not saved. Check the internet and try again.', failS: 'Not saved, something went wrong on the server. Reload and try again.', expired: 'Please sign in again.', offH: 'Could not load', retry: 'Try again', by: 'paid by {n}', of: '{n} people'
    },
    zh: {
      title: '负责人后台', word: '后台', opened: '{a}/{n} 人进来过 · {b}/{n} 人给过钱', load: '载入中…', loginH: '负责人登录', loginP: '请用你的 Google 账号登录。组员不需要这一页。', gisNo: 'Google 按钮载入不到，请检查网络后刷新。', no: '这个 Google 账号不是负责人。', loginBad: 'Google 登录不成功，请再试。',
      out: '退出登录', fund: '公账现有', fundNeg: '公账不够，你先垫着', spent: '总花费', toGet: '还要收', toBack: '要退回',
      state0: '还在记账', state1: '已经结算', stateP0: '组员看到的是「目前剩下」。', stateP1: '组员看到的是「会退回给你」或「你还要付」。', make1: '数目都齐了，结算', make0: '改回记账中',
      people: '组员', costs: '费用', pays: '收钱／退钱', addP: '加组员', addC: '加一笔费用', addM: '记收钱／退钱', editC: '改这笔费用', editM: '改这条记录',
      noPeople: '从这里开始：加入每个人的名字，包括你自己。', noCosts: '还没有费用。例如别墅、午餐、汽油。', noPays: '还没有收钱记录。',
      back: '要退', due: '要付', left: '剩下', short: '还差', zero: '已结清', never: '还没进来过', seen: '上次打开 {t}',
      given: '给了', fronted: '先垫付', share: '分摊', refunded: '已退回', waitH: '等你确认（{n}）', waitP: '他们用 Google 登录了，现在什么都看不到。先看邮箱，再选他是谁。不确定的话，先问本人。', waitZero: '现在没有人在等。有人第一次用 Google 登录，20 秒内会自己出现在这里，让你选他是谁。', inList: '已经登录、安排好的（{n}）', byList: '用专属链接进来的（{n}）', outList: '还没登录的（{n}）', inHint: '安排错了？在下面的名单按他的名字，再按「取消配对」。', waitNo: '他们用 Google 登录了，现在什么都看不到。按「确认」，打上他的名字就可以了。', waitAt: '{t} 登录', bossP: '这是你自己，负责人。选你的名字。', bossNo: '这是你自己，负责人。按「确认」，打上你的名字。', newOpt: '＋ 名单里没有，加新名字', newH: '{n} 是谁？', newName: '大家叫他的名字', whoIs: '这是谁？', used: '（已经有账号）', confirm: '确认', notUs: '不认识，删除', linked: '{n} 可以进来了', gacc: 'Google 账号', unlink: '取消配对', unlinkAsk: '对方会被退出，再按一次',
      invite: '发到群组', group: '年终旅行的网页：{u}\n打开后按「费用」，用你自己的 Google 账号登录。第一次登录要等我确认。请用 Chrome 或 Safari 打开。', linkHint: '专属链接只给不能用 Google 登录的人。',
      send: '发送链接', copy: '复制链接', view: '看对方的画面', reset: '换新链接', rename: '改名字', del: '删除', resetAsk: '旧链接会作废，再按一次', delAsk: '再按一次就删除',
      msg: '{n}，这是你在年终旅行网页的专属链接，打开会看到你自己的资料，请不要转发：{u}', copied: '已复制', linkNew: '新链接做好了，记得重新发给对方。', local: '这是你电脑上的版本，数目和网上的后台是同一份。',
      inBtn: '收到 {t}', backBtn: '已退 {t}', names: '名字，一行一个', save: '保存', cancel: '取消', name: '名字',
      what: '这是什么费用？', whatEx: '31 号午餐', kind: '类别', stay: '别墅', food: '吃的', car: '车', shop: '买东西', fun: '活动', other: '其他', amount: '总额（RM）', who: '谁付的单？', fundOpt: '公账', date: '日期', note: '备注（对方看得到）', join: '谁一起分摊？', all: '全部', none: '清空', each: '{n} 人，每人约 {t}', pick: '至少选一个人', hide: '没打勾的人完全看不到这笔费用。', deposit: '别墅押金 RM500 会退回，不要当作费用输入。',
      kIn: '对方给我钱', kBack: '我退钱给对方', whoGave: '谁？（每人同样数目）', eachAmt: '每个人多少（RM）', in: '给了', refund: '已退回', needAmt: '请检查数目，例如 25 或 25.50', needWhat: '请写这是什么费用',
      saved: '已保存', gone: '已删除', has: '这个人还有金额记录，请先删掉那些记录。', dup: '这个名字已经有了。', fail: '没有保存，请检查网络后再试。', failS: '没有保存，服务器出错了。请刷新后再试。', expired: '请重新登录。', offH: '载入不到', retry: '再试一次', by: '{n}付的单', of: '{n} 人'
    }
  };
  function zh() { return Y.lang() === 'zh'; }
  function w(k, v) { var s = W[Y.lang()][k]; if (v) Object.keys(v).forEach(function (n) { s = s.split('{' + n + '}').join(v[n]); }); return s; }
  function setLang(l) { document.documentElement.lang = l === 'zh' ? 'zh-Hans' : 'en'; }
  setLang(Y.store('yec26-lang') || ((navigator.language || '').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en'));

  var SES = 'yec26-admin', session = Y.store(SES), D = null, view = Y.store('yec26-admin-view') || 'people', openId = null, picks = {}, problem = '';
  function person(id) { return D.people.filter(function (p) { return p.id === id; })[0] || { name: '?' }; }
  function call(name, args) { args = args || {}; args.p_session = session; return Y.rpc(name, args); }

  /* ---------- loading and saving ---------- */
  /* quiet = just looking for news: nothing is redrawn when nothing changed, or while a list is open */
  function load(quiet) {
    if (!session) { draw(); return Promise.resolve(); }
    return call('admin_load').then(function (d) {
      if (quiet && (dlg.open || busy || (document.activeElement && document.activeElement.tagName === 'SELECT') || JSON.stringify(d) === JSON.stringify(D))) return;
      D = d; problem = ''; draw();
    }, function (e) {
      if (e.status === 401) { drop(); Y.toast(w('expired')); } else if (!D) { problem = 'load'; draw(); } else if (!quiet) Y.toast(w('fail'));
    });
  }
  function drop() { session = null; D = null; Y.store(SES, null); if (dlg.open) dlg.close(); draw(); }
  var busy = false;
  function act(name, args, done) {
    if (busy) return;
    busy = true; document.body.classList.add('busy');
    call(name, args).then(function () { if (dlg.open) dlg.close(); Y.toast(done || w('saved')); return load(); }, function (e) {
      if (e.status === 401) { drop(); Y.toast(w('expired')); return; }
      Y.toast(e.message === 'has_records' ? w('has') : /people_name_key/.test(e.message) ? w('dup') : w(e.status ? 'failS' : 'fail'));
    }).then(function () { busy = false; document.body.classList.remove('busy'); });
  }

  /* ---------- sign in ---------- */
  function signedIn(r) {
    Y.post('/functions/v1/admin-login', { credential: r && r.credential }).then(function (j) { session = j.session; Y.store(SES, session); if (location.hash === '#tv') { location.replace('tv.html'); return; } load(); }, function (e) { Y.toast(e.status === 403 ? w('no') : e.status === 401 ? w('loginBad') : w(e.status ? 'failS' : 'fail')); });
  }

  /* ---------- drawing ---------- */
  function clock(iso) { var d = new Date(iso), m = d.getMinutes(); return Y.day(d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(), zh()) + ' ' + d.getHours() + ':' + (m < 10 ? '0' : '') + m; }
  function chip(b) { return b > 0 ? '<span class="amt good">' + w(D.final ? 'back' : 'left') + ' ' + rm(b) + '</span>' : b < 0 ? '<span class="amt due">' + w(D.final ? 'due' : 'short') + ' ' + rm(-b) + '</span>' : '<span class="amt">' + w('zero') + '</span>'; }
  function btn(a, text, cls, id) { return '<button type="button" class="btn ' + (cls || '') + '" data-a="' + a + '"' + (id == null ? '' : ' data-id="' + id + '"') + '>' + text + '</button>'; }
  function accountsOf(id) { return D.accounts.filter(function (a) { return a.person === id; }); }
  function waitHtml() {
    var list = accountsOf(null), names = function (how) { return D.people.filter(function (p) { return (accountsOf(p.id).length ? 'google' : p.seen ? 'link' : '') === how; }); }, line = function (k, l) { return l.length ? '<p class="small"><b>' + w(k, { n: l.length }) + '</b><br>' + l.map(function (p) { return esc(p.name); }).join(zh() ? '、' : ', ') + '</p>' : ''; },
      who = D.people.length ? line('inList', names('google')) + line('byList', names('link')) + line('outList', names('')) + (names('google').length ? '<p class="muted small">' + w('inHint') + '</p>' : '') : '';
    if (!list.length) return '<section class="card waiting"><h3>' + w('waitH', { n: 0 }) + '</h3><p class="muted small">' + w('waitZero') + '</p>' + who + '</section>';   /* always there, so nobody has to wonder where it went */
    var order = D.people.map(function (p) { return { p: p, used: accountsOf(p.id).length > 0 }; }).sort(function (a, b) { return a.used - b.used || a.p.id - b.p.id; });
    return '<section class="card waiting"><h3>' + w('waitH', { n: list.length }) + '</h3><p class="muted small">' + w(D.people.length ? 'waitP' : 'waitNo') + '</p><ul>' + list.map(function (a) {
      return '<li><div class="wwho">' + Y.av(a.name || a.email || '?') + '<span><b>' + esc(a.name || a.email) + '</b><small>' + esc(a.email) + '<br>' + w('waitAt', { t: clock(a.at) }) + '</small></span></div>' + (a.boss ? '<p class="small"><b>' + w(D.people.length ? 'bossP' : 'bossNo') + '</b></p>' : '') +
        (D.people.length ? '<select data-pick="' + a.id + '" aria-label="' + w('whoIs') + '"><option value="">' + w('whoIs') + '</option>' + order.map(function (o) { return '<option value="' + o.p.id + '"' + (picks[a.id] === o.p.id ? ' selected' : '') + '>' + esc(o.p.name) + (o.used ? ' ' + w('used') : '') + '</option>'; }).join('') + '<option value="new"' + (picks[a.id] === 'new' ? ' selected' : '') + '>' + w('newOpt') + '</option></select>' : '') +
        '<div class="btns">' + btn('link', w('confirm'), 'primary', a.id) + (a.boss ? '' : btn('delA', w('notUs'), '', a.id)) + '</div></li>';
    }).join('') + '</ul>' + who + '</section>';
  }
  function peopleHtml() {
    function tile(k, sign, v) { return '<div><span>' + w(k) + '</span><b>' + sign + ' ' + rm(v) + '</b></div>'; }
    var local = /^(localhost|127\.)/.test(location.hostname);
    return '<div class="btns">' + btn('addP', '＋ ' + w('addP'), 'primary') + (D.people.length ? btn('invite', Y.svg('nav') + w('invite')) : '') + '</div>' + (local && D.people.length ? '<div class="callout info">' + w('local') + '</div>' : '') +
      (D.people.length ? '<ul class="plist2">' + D.people.map(function (p) {
        var on = openId === p.id;
        return '<li class="card"><button type="button" class="phead" data-a="open" data-id="' + p.id + '" aria-expanded="' + on + '">' + Y.av(p.name) + '<span><b>' + esc(p.name) + '</b><small>' + (p.seen ? w('seen', { t: clock(p.seen) }) : w('never')) + '</small></span>' + chip(p.balance) + '</button>' +
          (on ? '<div class="pbody"><div class="eq">' + tile('given', '+', p.given) + (p.fronted ? tile('fronted', '+', p.fronted) : '') + tile('share', '−', p.share) + (p.refunded ? tile('refunded', '−', p.refunded) : '') + '</div>' +
            accountsOf(p.id).map(function (a) { return '<div class="gacc"><span>' + w('gacc') + '<b>' + esc(a.email || a.name) + '</b></span>' + btn('unlink', w('unlink'), '', a.id) + '</div>'; }).join('') +
            '<p class="muted small hint">' + w('linkHint') + '</p><div class="btns">' + btn('send', Y.svg('nav') + w('send'), 'primary', p.id) + btn('copy', w('copy'), '', p.id) + '<a class="btn" target="_blank" rel="noopener" href="index.html#view=' + encodeURIComponent(p.token) + '">' + w('view') + '</a></div>' +
            '<div class="btns">' + (p.balance > 0 ? btn('refund', w('backBtn', { t: rm(p.balance) }), '', p.id) : p.balance < 0 ? btn('receive', w('inBtn', { t: rm(-p.balance) }), '', p.id) : '') + btn('rename', w('rename'), '', p.id) + btn('reset', w('reset'), '', p.id) + btn('delP', w('del'), 'danger', p.id) + '</div></div>' : '') + '</li>';
      }).join('') + '</ul>' : '<div class="tba">' + w('noPeople') + '</div>');
  }
  function costsHtml() {
    return '<div class="btns">' + (D.people.length ? btn('addC', '＋ ' + w('addC'), 'primary') : '') + '</div><p class="muted small hint">' + w('deposit') + '</p>' +
      (D.expenses.length ? '<ul class="lines card">' + D.expenses.slice().reverse().map(function (e) {
        return '<li><button type="button" data-a="editC" data-id="' + e.id + '"><i>' + (Y.ICON[e.kind] || Y.ICON.other) + '</i><div><b>' + esc(e.title) + '</b><small>' + Y.day(e.on, zh()) + ' · ' + w('by', { n: e.paidBy ? esc(person(e.paidBy).name) : w('fundOpt') }) + ' · ' + w('of', { n: Object.keys(e.shares).length }) + '</small></div><span>' + rm(e.amount) + '</span></button></li>';
      }).join('') + '</ul>' : '<div class="tba">' + w(D.people.length ? 'noCosts' : 'noPeople') + '</div>');
  }
  function paysHtml() {
    return '<div class="btns">' + (D.people.length ? btn('addM', '＋ ' + w('addM'), 'primary') : '') + '</div>' +
      (D.payments.length ? '<ul class="lines card">' + D.payments.slice().reverse().map(function (p) {
        return '<li><button type="button" data-a="editM" data-id="' + p.id + '"><i>' + (p.kind === 'in' ? '💵' : '↩️') + '</i><div><b>' + esc(person(p.person).name) + ' ' + w(p.kind) + '</b><small>' + Y.day(p.on, zh()) + (p.note ? ' · ' + esc(p.note) : '') + '</small></div><span>' + (p.kind === 'in' ? '' : '−') + rm(p.amount) + '</span></button></li>';
      }).join('') + '</ul>' : '<div class="tba">' + w(D.people.length ? 'noPays' : 'noPeople') + '</div>');
  }
  function draw() {
    document.title = w('title') + ' · Year-End Countdown 2026';
    document.getElementById('brand').innerHTML = Y.logo(w('word')); document.getElementById('brand').setAttribute('aria-label', w('title'));
    document.getElementById('langbox').innerHTML = ['en', 'zh'].map(function (l) { return '<button type="button" data-lang="' + l + '" class="' + (Y.lang() === l ? 'on' : '') + '">' + (l === 'en' ? 'EN' : '中') + '</button>'; }).join('');
    if (!session) { box.innerHTML = '<section class="board lock"><i class="rays"></i><img class="mascot" src="' + Y.STAR + '" alt=""><h2>' + w('loginH') + '</h2><p>' + w('loginP') + '</p><div id="gbtn"></div></section>'; Y.google(signedIn, function (slot) { slot.textContent = w('gisNo'); }); return; }
    if (problem) { box.innerHTML = '<section class="board lock"><i class="rays"></i><h2>' + w('offH') + '</h2><p></p>' + btn('retry', w('retry'), 'primary') + '</section>'; return; }
    if (!D) { box.innerHTML = '<p class="loading">' + w('load') + '</p>'; return; }
    var fund = 0, spent = 0, get = 0, back = 0;
    D.payments.forEach(function (p) { fund += p.kind === 'in' ? p.amount : -p.amount; });
    D.expenses.forEach(function (e) { spent += e.amount; if (!e.paidBy) fund -= e.amount; });
    D.people.forEach(function (p) { if (p.balance < 0) get -= p.balance; else back += p.balance; });
    var n = D.people.length, a = D.people.filter(function (p) { return p.seen; }).length, b = D.people.filter(function (p) { return p.given > 0; }).length;
    function tile(k, v) { return '<div><span>' + w(k) + '</span><b>' + rm(v) + '</b></div>'; }
    box.innerHTML = '<section class="board bal' + (fund < 0 ? ' due' : '') + '"><i class="rays"></i><h1>' + w(fund < 0 ? 'fundNeg' : 'fund') + '</h1><strong>' + rm(Math.abs(fund)) + '</strong>' + (n ? '<small>' + w('opened', { a: a, b: b, n: n }) + '</small>' : '') + '</section>' + waitHtml() +
      '<section class="trio">' + tile('spent', spent) + tile('toGet', get) + tile('toBack', back) + '</section>' +
      '<section class="card final"><div><b>' + w(D.final ? 'state1' : 'state0') + '</b><small>' + w(D.final ? 'stateP1' : 'stateP0') + '</small></div>' + btn('final', w(D.final ? 'make0' : 'make1')) + '</section>' +
      '<nav class="seg">' + [['people', D.people.length], ['costs', D.expenses.length], ['pays', D.payments.length]].map(function (v) { return '<button type="button" data-a="view" data-v="' + v[0] + '"' + (view === v[0] ? ' aria-current="page"' : '') + '>' + w(v[0]) + ' <em>' + v[1] + '</em></button>'; }).join('') + '</nav>' +
      '<section>' + (view === 'costs' ? costsHtml() : view === 'pays' ? paysHtml() : peopleHtml()) + '</section><p class="privacy">' + btn('out', w('out')) + '</p>';
  }

  /* ---------- forms ---------- */
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function plain(sen) { return sen ? Math.floor(sen / 100) + (sen % 100 ? '.' + ('0' + sen % 100).slice(-2) : '') : ''; }
  function field(label, html) { return '<label class="f"><span>' + label + '</span>' + html + '</label>'; }
  function radios(name, list, now) { return '<div class="picks">' + list.map(function (x) { return '<label><input type="radio" name="' + name + '" value="' + x[0] + '"' + (x[0] === now ? ' checked' : '') + '><span>' + x[1] + '</span></label>'; }).join('') + '</div>'; }
  function checks(on) { return '<div class="picks" id="who">' + D.people.map(function (p) { return '<label><input type="checkbox" name="who" value="' + p.id + '"' + (on(p.id) ? ' checked' : '') + '><span>' + esc(p.name) + '</span></label>'; }).join('') + '</div>'; }
  function openForm(title, body, del) {
    dlg.innerHTML = '<form method="dialog" novalidate><h2>' + title + '</h2>' + body + '<div class="btns end">' + (del ? btn('delForm', w('del'), 'danger') : '') + btn('close', w('cancel')) + '<button class="btn primary" value="save">' + w('save') + '</button></div></form>';
    dlg.showModal(); each();
  }
  var form = null;
  function ticked() { return Array.prototype.map.call(dlg.querySelectorAll('[name=who]:checked'), function (x) { return +x.value; }); }
  function val(n) { var e = dlg.querySelector('[name=' + n + ']:checked') || dlg.querySelector('[name=' + n + ']'); return e ? e.value.trim() : ''; }
  function each() { var o = document.getElementById('each'); if (!o) return; var n = ticked().length, a = Y.toSen(val('amount')); o.textContent = n ? w('each', { n: n, t: rm(a ? Math.round(a / n) : 0) }) : w('pick'); }
  function costForm(e) {
    form = { type: 'cost', id: e ? e.id : null };
    openForm(w(e ? 'editC' : 'addC'), field(w('what'), '<input name="title" maxlength="80" placeholder="' + esc(w('whatEx')) + '" value="' + esc(e ? e.title : '') + '">') +
      field(w('amount'), '<input name="amount" inputmode="decimal" autocomplete="off" value="' + plain(e && e.amount) + '">') +
      '<div class="f"><span>' + w('kind') + '</span>' + radios('kind', ['stay', 'food', 'car', 'shop', 'fun', 'other'].map(function (k) { return [k, Y.ICON[k] + ' ' + w(k)]; }), e ? e.kind : 'food') + '</div>' +
      field(w('who'), '<select name="paidBy"><option value="">' + w('fundOpt') + '</option>' + D.people.map(function (p) { return '<option value="' + p.id + '"' + (e && e.paidBy === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>') +
      '<div class="f"><span>' + w('join') + '</span><div class="mini">' + btn('all', w('all')) + btn('none', w('none')) + '<output id="each"></output></div>' + checks(function (id) { return e ? id in e.shares : true; }) + '<small class="muted">' + w('hide') + '</small></div>' +
      field(w('date'), '<input name="on" type="date" value="' + (e ? e.on : today()) + '">') + field(w('note'), '<input name="note" maxlength="200" value="' + esc(e ? e.note : '') + '">'), !!e);
  }
  function payForm(p, pre) {
    form = { type: 'pay', id: p ? p.id : null }; pre = pre || {};
    openForm(w(p ? 'editM' : 'addM'), radios('kind', [['in', '💵 ' + w('kIn')], ['refund', '↩️ ' + w('kBack')]], p ? p.kind : pre.kind || 'in') +
      field(w(p ? 'amount' : 'eachAmt'), '<input name="amount" inputmode="decimal" autocomplete="off" value="' + plain(p ? p.amount : pre.amount) + '">') +
      (p ? field(w('name'), '<select name="one">' + D.people.map(function (x) { return '<option value="' + x.id + '"' + (x.id === p.person ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select>')
        : '<div class="f"><span>' + w('whoGave') + '</span><div class="mini">' + btn('all', w('all')) + btn('none', w('none')) + '</div>' + checks(function (id) { return id === pre.person; }) + '</div>') +
      field(w('date'), '<input name="on" type="date" value="' + (p ? p.on : today()) + '">') + field(w('note'), '<input name="note" maxlength="200" value="' + esc(p ? p.note : '') + '">'), !!p);
  }
  dlg.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (form.type === 'people') { var names = val('names').split(/\n/).map(function (n) { return n.trim().slice(0, 40); }).filter(Boolean); if (names.length) act('admin_add_people', { p_names: names }); return; }
    if (form.type === 'new') { if (val('name')) act('admin_confirm_new', { p_account: form.id, p_name: val('name') }, w('linked', { n: val('name') })); return; }
    if (form.type === 'rename') { if (val('name')) act('admin_rename_person', { p_id: form.id, p_name: val('name') }); return; }
    var sen = Y.toSen(val('amount')), who = val('one') ? [+val('one')] : ticked();
    if (form.type === 'cost' && !val('title')) { Y.toast(w('needWhat')); return; }
    if (!sen) { Y.toast(w('needAmt')); return; }
    if (!who.length) { Y.toast(w('pick')); return; }
    if (form.type === 'cost') act('admin_save_expense', { p_id: form.id, p_title: val('title'), p_kind: val('kind'), p_amount_sen: sen, p_paid_by: val('paidBy') ? +val('paidBy') : null, p_on: val('on') || today(), p_note: val('note'), p_people: who });
    else act('admin_save_payment', { p_id: form.id, p_people: who, p_kind: val('kind'), p_amount_sen: sen, p_on: val('on') || today(), p_note: val('note') });
  });
  dlg.addEventListener('input', each);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  /* ---------- buttons ---------- */
  function twice(b, ask) { if (b.dataset.sure) return true; b.dataset.sure = '1'; var t = b.textContent; b.textContent = ask; setTimeout(function () { b.textContent = t; delete b.dataset.sure; }, 4000); return false; }
  function linkOf(p) { return Y.cfg.siteUrl + '/#k=' + p.token; }
  function copy(text) { Y.copy(text, function () { Y.toast(w('copied')); }); }
  function share(text) { if (navigator.share) navigator.share({ text: text }).catch(function (x) { if (!x || x.name !== 'AbortError') copy(text); }); else copy(text); }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-a],[data-lang]') : null;
    if (!b) return;
    if (b.dataset.lang) { Y.store('yec26-lang', b.dataset.lang); setLang(b.dataset.lang); draw(); return; }
    var id = +b.dataset.id, a = b.dataset.a, p = D && id ? person(id) : null;
    if (a === 'retry') { problem = ''; draw(); load(); }
    else if (a === 'out') { var s = session; Y.rpc('admin_logout', { p_session: s }).catch(function () { /* the session also ends by itself */ }); drop(); }
    else if (a === 'view') { view = b.dataset.v; Y.store('yec26-admin-view', view); draw(); }
    else if (a === 'open') { openId = openId === id ? null : id; draw(); }
    else if (a === 'final') act('admin_set_final', { p_final: !D.final });
    else if (a === 'addP') { form = { type: 'people' }; openForm(w('addP'), field(w('names'), '<textarea name="names" rows="8"></textarea>')); }
    else if (a === 'rename') { form = { type: 'rename', id: id }; openForm(w('rename'), field(w('name'), '<input name="name" maxlength="40" value="' + esc(p.name) + '">')); }
    else if (a === 'addC') costForm(null);
    else if (a === 'editC') costForm(D.expenses.filter(function (x) { return x.id === id; })[0]);
    else if (a === 'addM') payForm(null);
    else if (a === 'editM') payForm(D.payments.filter(function (x) { return x.id === id; })[0]);
    else if (a === 'refund') payForm(null, { kind: 'refund', amount: p.balance, person: id });
    else if (a === 'receive') payForm(null, { kind: 'in', amount: -p.balance, person: id });
    else if (a === 'copy') copy(linkOf(p));
    else if (a === 'send') share(w('msg', { n: p.name, u: linkOf(p) }));
    else if (a === 'reset') { if (twice(b, w('resetAsk'))) act('admin_reset_link', { p_id: id }, w('linkNew')); }
    else if (a === 'delP') { if (twice(b, w('delAsk'))) act('admin_delete_person', { p_id: id }, w('gone')); }
    else if (a === 'invite') share(w('group', { u: Y.cfg.siteUrl }));
    else if (a === 'link' && (!D.people.length || picks[id] === 'new')) { var g = D.accounts.filter(function (x) { return x.id === id; })[0]; form = { type: 'new', id: id }; openForm(w('newH', { n: esc(g.email || g.name) }), field(w('newName'), '<input name="name" maxlength="40" value="' + esc(g.name) + '">')); }
    else if (a === 'link') { if (picks[id]) act('admin_link_account', { p_account: id, p_person: picks[id] }, w('linked', { n: person(picks[id]).name })); else Y.toast(w('whoIs')); }
    else if (a === 'unlink') { if (twice(b, w('unlinkAsk'))) act('admin_link_account', { p_account: id, p_person: null }); }
    else if (a === 'delA') { if (twice(b, w('delAsk'))) act('admin_delete_account', { p_account: id }, w('gone')); }
    else if (a === 'delForm') { if (twice(b, w('delAsk'))) act(form.type === 'cost' ? 'admin_delete_expense' : 'admin_delete_payment', { p_id: form.id }, w('gone')); }
    else if (a === 'close') dlg.close();
    else if (a === 'all' || a === 'none') { Array.prototype.forEach.call(dlg.querySelectorAll('[name=who]'), function (x) { x.checked = a === 'all'; }); each(); }
  });
  document.addEventListener('change', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-pick'); if (k) { picks[k] = e.target.value === 'new' ? 'new' : +e.target.value || 0; e.target.blur(); } });
  function news() { if (!document.hidden && session && !dlg.open && !busy) load(true); }
  document.addEventListener('visibilitychange', news); setInterval(news, 20000);

  draw(); load();
})();
