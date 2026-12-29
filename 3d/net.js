// The line between the phones and the big screen of the 3D hall.
// On the website: the phone and the screen talk to each other directly (WebRTC). Supabase Realtime only introduces them,
// and carries the joystick slowly if no direct way exists. No tables, no login, nothing is stored.
// During the show the way round is the normal room of the evening (option slow), so any number of phones can use it, and only invited ids are let in (option allow).
// On the owner's computer (outing-team/hall3d/server.py): a plain WebSocket.
const C = window.APP_CONFIG || {}, now = () => performance.now();
export const web = /\.vercel\.app$/.test(location.hostname) || location.search.includes('web');
const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }, place = (room, id) => 'hall3d-' + room + (id ? '-' + id : '');
function listen(name, hear, state) {
  let ws, beat, ref = 0, over = false; const topic = 'realtime:' + name;
  (function open() {
    const me = ws = new WebSocket(`${C.supabaseUrl.replace(/^http/, 'ws')}/realtime/v1/websocket?apikey=${C.supabaseKey}&vsn=1.0.0`);
    const say = (to, event, payload) => me.readyState === 1 && me.send(JSON.stringify({ topic: to, event, payload, ref: String(++ref) }));
    me.onopen = () => { ref = 0; say(topic, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [], private: false } }); beat = setInterval(() => say('phoenix', 'heartbeat', {}), 25000); };
    me.onmessage = e => { const m = JSON.parse(e.data); if (m.topic !== topic) return; if (m.event === 'phx_reply' && m.ref === '1') m.payload.status === 'ok' ? state(true) : me.close(); else if (m.event === 'broadcast') hear(m.payload.payload || {}); else if (m.event === 'phx_error' || m.event === 'phx_close') me.close(); };
    me.onclose = () => { clearInterval(beat); state(false); if (!over) setTimeout(open, 2000); };
  })();
  return () => { over = true; ws.close(); };
}
const tell = (name, payload) => fetch(C.supabaseUrl + '/realtime/v1/api/broadcast', { method: 'POST', headers: { apikey: C.supabaseKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: [{ topic: name, event: 'm', payload, private: false }] }) }).catch(() => { });
const ready = pc => new Promise(done => { const t = setTimeout(done, 1200), look = () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); done(); } }; pc.addEventListener('icegatheringstatechange', look); look(); });
const read = (e, f) => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m && typeof m === 'object') f(m); };

// the big screen
export function host(room, { state, other, line, allow }) {
  if (!web && !allow) { let ws; (function open() { ws = new WebSocket(`ws://${location.host}/ws`); ws.onopen = () => { line(true); ws.send('{"role":"tv"}'); }; ws.onmessage = e => read(e, m => { if (m.t === 'other') { ws.onclose = null; ws.close(); other(); } else if (m.t === 's') state(m.p, m, true); }); ws.onclose = () => { line(false); setTimeout(open, 800); }; })(); return { reply: (id, m) => ws.readyState === 1 && ws.send(JSON.stringify({ ...m, p: id })), drop() { }, close() { ws.onclose = null; ws.close(); } }; }
  const me = Math.random().toString(36).slice(2), peers = new Map(), drop = id => { const p = peers.get(id); if (p) { peers.delete(id); p.pc.close(); } };
  const stop = listen(place(room), async m => {
    if (m.t === 'screen') { if (m.i !== me) { stop(); [...peers.keys()].forEach(drop); other(); } return; }
    const id = String(m.f || ''); if (!/^[a-z0-9]{6,20}$/.test(id) || allow && !allow(id)) return;
    if (m.t === 'hi') tell(place(room, id), { t: 'tv' });
    else if (m.t === 's' && m.s && !allow) state(id, m.s, false);
    else if (m.t === 'offer' && (peers.has(id) || peers.size < 45)) {
      drop(id); const pc = new RTCPeerConnection(ICE), p = { pc, dc: null }; peers.set(id, p);
      pc.ondatachannel = e => { p.dc = e.channel; p.dc.onmessage = x => read(x, s => state(id, s, true)); };
      pc.onconnectionstatechange = () => { if (/failed|closed/.test(pc.connectionState) && peers.get(id) === p) drop(id); };
      try { await pc.setRemoteDescription({ type: 'offer', sdp: m.sdp }); await pc.setLocalDescription(await pc.createAnswer()); await ready(pc); if (peers.get(id) === p) tell(place(room, id), { t: 'answer', k: m.k, sdp: pc.localDescription.sdp }); } catch { if (peers.get(id) === p) drop(id); }
    }
  }, on => { line(on); if (on) tell(place(room), { t: 'screen', i: me }); });
  return { drop, close() { stop(); [...peers.keys()].forEach(drop); }, reply(id, m) { const p = peers.get(id); if (p?.dc?.readyState === 'open') p.dc.send(JSON.stringify(m)); else if (m.t === 'a' && !allow) tell(place(room, id), m); } };
}

// a phone
export function enter(room, id, { screen, mode, hear, slow }) {
  if (!web && !slow) { let ws; (function open() { ws = new WebSocket(`ws://${location.host}/ws`); ws.onopen = () => { ws.send(JSON.stringify({ role: 'phone', id })); mode('direct'); }; ws.onmessage = e => read(e, m => m.t === 'tv' ? screen(m.on) : hear(m)); ws.onclose = () => { mode(''); setTimeout(open, 700); }; })(); return { send: m => ws.readyState === 1 && ws.bufferedAmount < 2000 && ws.send(JSON.stringify(m)), pace: () => [24, 50, 250, 400], close() { ws.onclose = null; ws.close(); } }; }
  let pc, dc, key, how = '', heard = 0, seen = -1e9, trying = 0, again = 0, joined = false; const set = h => { if (h !== how) { how = h; mode(h); } }, direct = () => dc?.readyState === 'open';
  async function offer() {
    trying = now(); again = trying + 25000; pc?.close(); const mine = pc = new RTCPeerConnection(ICE), k = key = Math.random().toString(36).slice(2), d = dc = pc.createDataChannel('stick', { ordered: false, maxRetransmits: 0 });
    d.onopen = () => { if (d !== dc) return; trying = 0; heard = now(); set('direct'); }; d.onmessage = e => { heard = now(); read(e, hear); }; d.onclose = () => { if (d === dc && slow) { dc = null; trying = 0; again = now() + 1500; if (how === 'direct') set(''); } else if (d === dc && how === 'direct') { set(''); seen = now(); again = trying = 0; hi(); } };
    try { await mine.setLocalDescription(await mine.createOffer()); await ready(mine); if (key === k) tell(place(room), { t: 'offer', f: id, k, sdp: mine.localDescription.sdp }); } catch { trying = 0; }
  }
  const hi = () => slow ? 0 : tell(place(room), { t: 'hi', f: id });
  const born = now(), first = Math.random() * 2400, // not all in the same second: the go-between allows 100 messages a second
     stop = listen(place(room, id), m => {
    if (m.t === 'tv' && !slow) { seen = now(); screen(true); if (!direct() && !trying && now() > again) offer(); }
    else if (m.t === 'answer') { if (m.k === key && pc.signalingState === 'have-local-offer') pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }).catch(() => { }); }
    else { seen = now(); hear(m); }
  }, on => { joined = on; if (on) hi(); });
  let n = 0; const beat = setInterval(slow ? () => { // during the show: the phone asks at once, there is nothing to wait for
    const t = now(); if (document.hidden) { heard = t; trying = again = 0; return; } if (direct()) { if (t - heard > 3500) { dc.onclose = null; pc.close(); dc = null; again = 0; set(''); } return; }
    if (trying && t - trying > 8000) { trying = 0; pc.close(); dc = null; set('web'); } else if (!trying && joined && t > again && t - born > first) offer(); else if (!how && !trying && t - born > 8000) set('web');
  } : () => {
    if (document.hidden) { heard = now(); return; } const t = now();
    if (direct()) { if (t - heard > 3500) { dc.onclose = null; pc.close(); dc = null; again = 0; seen = -1e9; set(''); hi(); } return; }
    if (trying && t - trying > 8000) { trying = 0; pc.close(); dc = null; set('web'); } // no direct way: the slow line, and another try later
    if (++n % 2 === 0 && joined && !trying && (how !== 'web' || n % 12 === 0)) hi(); if (t - seen > (how === 'web' ? 30000 : 9000) && !trying) { screen(false); if (how) set(''); }
  }, slow ? 150 : 1000);
  return { close() { clearInterval(beat); stop(); if (dc) dc.onclose = null; pc?.close(); dc = null; key = ''; }, pace: () => slow && !direct() ? [400, 400, 6e8, 6e8] : how === 'web' ? [130, 400, 1500, 2500] : [24, 50, 250, 400], send(m) { if (direct()) { if (dc.bufferedAmount < 4000) dc.send(JSON.stringify(m)); } else if (slow) slow(m); else if (how === 'web') tell(place(room), { t: 's', f: id, s: m }); } };
}
