// ================= Direct connections (this file replaces Claude's room) =================
// A free public matchmaking server (PeerJS) only introduces the browsers to each other. After that every player is linked
// straight to every other player, and all game data travels over those links.
// The room code belongs to one player at a time, who hands newcomers the list of who is here. If that player leaves,
// someone else takes the code over, so a game never depends on whoever started it.
const DIRECT = (() => {
  const OPTS = window.PEER_OPTS || {}, ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ', PRE = 'camplus-wars-';
  const ICE = OPTS.config || { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }, { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' }] };
  // the library that makes the introductions is only needed to play online, so on the website it starts at the first lobby
  let lib = null; const getPeer = () => window.Peer ? Promise.resolve() : (lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = window.PEER_SRC; s.onload = ok; s.onerror = () => { lib = null; s.remove(); no({ type: 'network' }); }; document.head.append(s); }));
  const mkPeer = id => id ? new Peer(id, { ...OPTS, config: ICE, debug: 0 }) : new Peer({ ...OPTS, config: ICE, debug: 0 });
  const LINK = { reliable: false, serialization: 'json' };   // unordered, so one lost packet never holds up the newer ones
  const wait = ms => new Promise(r => setTimeout(r, ms));
  class Room {
    constructor(code) { this.code = code; this.me = ''; this.mine = {}; this.n = 0; this.links = new Map(); this.others = new Map(); this.want = new Map(); this.door = null; this.closed = false; this.snap = null; this.onState = () => {}; this.onEnd = () => {}; }
    static code() { const b = crypto.getRandomValues(new Uint8Array(5)); return [...b].map(v => ALPHA[v % ALPHA.length]).join(''); }
    async open() {
      await getPeer(); this.peer = mkPeer();
      this.me = await new Promise((ok, no) => { const t = setTimeout(() => no({ type: 'network' }), 12000); this.peer.once('open', id => { clearTimeout(t); ok(id); }); this.peer.once('error', e => { clearTimeout(t); no(e); }); });
      this.peer.on('connection', c => this.link(c)); this.peer.on('error', () => {});
      this.peer.on('disconnected', () => { if (!this.closed) setTimeout(() => { try { if (!this.closed && this.peer.disconnected && !this.peer.destroyed) this.peer.reconnect(); } catch (e) {} }, 1500); });   // only the introductions stop; games in progress go on
      this.beat = setInterval(() => this.tend(), 1000);
    }
    // the door: whoever holds the code's own address tells newcomers who is here
    claim() {
      if (this.door || this.closed) return Promise.resolve(false);
      return new Promise(ok => {
        const d = mkPeer(PRE + this.code); let done = false; const end = v => { if (!done) { done = true; ok(v); } };
        d.once('open', () => { if (this.closed) { d.destroy(); return end(false); } this.door = d; end(true); });
        d.on('error', e => { if (!done || e.type === 'unavailable-id') { d.destroy(); if (this.door === d) this.door = null; end(false); } });
        d.on('disconnected', () => { if (this.door === d && !this.closed) setTimeout(() => { try { if (!d.destroyed && d.disconnected) d.reconnect(); } catch (e) {} }, 1500); });
        d.on('connection', c => { c.on('open', () => { c.send({ who: [this.me, ...[...this.others.keys()].filter(id => this.live(id))] }); setTimeout(() => c.close(), 1500); }); });
        setTimeout(() => { if (!done) { d.destroy(); end(false); } }, 10000);
      });
    }
    ask() {   // knock on the door
      return new Promise((ok, no) => {
        const c = this.peer.connect(PRE + this.code, { reliable: true, serialization: 'json' }), t = setTimeout(() => { bad({ type: 'timeout' }); }, 15000), bad = e => { clearTimeout(t); this.peer.off('error', bad); no(e); };
        this.peer.on('error', bad); c.on('data', m => { if (m && Array.isArray(m.who)) { clearTimeout(t); this.peer.off('error', bad); ok(m.who.filter(x => typeof x === 'string').slice(0, 16)); c.close(); } });
      });
    }
    async start() { await this.open(); for (let i = 0; i < 4; i++) { if (await this.claim()) { this.ready = true; return; } this.code = Room.code(); } throw { type: 'network' }; }
    async join() {
      await this.open(); const who = await this.ask(); for (const id of who) if (id !== this.me) { this.want.set(id, performance.now()); this.call(id); }
      const t0 = performance.now(); while (performance.now() - t0 < 15000) { if ([...this.links.values()].some(s => [...s].some(c => c.open))) { this.ready = true; return; } await wait(100); } throw { type: 'blocked' };
    }
    call(id) { if (id === this.me || this.closed) return; const c = this.peer.connect(id, LINK); if (c) this.link(c); }
    link(c) {
      const id = c.peer; if (id === this.me) return; let s = this.links.get(id); if (!s) this.links.set(id, s = new Set()); s.add(c);
      const gone = () => { s.delete(c); if (!s.size) { this.links.delete(id); this.snap = null; } };
      c.on('open', () => { this.want.set(id, performance.now()); this.put(c, { n: this.n, p: this.mine }); this.onState(); });
      c.on('data', m => this.hear(id, m)); c.on('close', gone); c.on('error', gone);
    }
    hear(id, m) {
      if (!m || typeof m !== 'object') return; const now = performance.now();
      if (m.bye) { this.want.delete(id); this.drop(id); return; }
      if (!m.p || typeof m.p !== 'object' || typeof m.n !== 'number') return; const o = this.others.get(id);
      this.want.set(id, now); if (o) { o.at = now; if (m.n <= o.n) return; }
      this.others.set(id, { n: m.n, at: now, peer: Object.freeze({ peer: id, by: null, isMe: false, sameTab: false, kind: 'viewer', guest: false, presence: m.p, updatedAt: Date.now() }) }); this.snap = null; if (!o) this.onState();
    }
    put(c, m) { try { const d = c.dataChannel; if (c.open && (!d || d.bufferedAmount < 60000)) c.send(m); } catch (e) {} }
    all(m) { for (const s of this.links.values()) for (const c of s) if (c.open) { this.put(c, m); break; } }
    alone() { return ![...this.links.values()].some(s => [...s].some(c => c.open)); }
    live(id) { const o = this.others.get(id); return !!o && performance.now() - o.at < 6000; }
    drop(id) { const s = this.links.get(id); if (s) for (const c of [...s]) try { c.close(); } catch (e) {} this.links.delete(id); if (this.others.delete(id)) this.snap = null; this.onState(); }
    tend() {
      const now = performance.now(); this.all({ n: ++this.n, p: this.mine });   // a sign of life every second
      for (const [id, o] of [...this.others]) if (now - o.at > 12000) this.drop(id);
      for (const [id, t] of [...this.want]) { const up = [...(this.links.get(id) || [])].some(c => c.open); if (now - t > 60000) this.want.delete(id); else if (!up && now - t > 4000 && this.me < id && !(this.again?.[id] > now)) { (this.again ||= {})[id] = now + 6000; const s = this.links.get(id); if (s) for (const c of [...s]) try { c.close(); } catch (e) {} this.links.delete(id); this.call(id); } }
      // everyone can look after the code; the first in the list tries whenever nobody seems to
      const first = [this.me, ...[...this.others.keys()].filter(id => this.live(id))].sort()[0] === this.me; if (this.ready && first && !this.door && now > (this.doorT || 0)) { this.doorT = now + 5000; this.claim(); }
    }
    // ---- the same calls the game made on Claude's room
    presence(patch) {
      const m = { ...this.mine }; for (const k in patch) if (patch[k] === null || patch[k] === undefined) delete m[k]; else m[k] = patch[k];
      if (JSON.stringify(m).length > 16000) return Promise.reject(Object.assign(new Error('too long'), { code: 'invalid_argument' }));
      this.mine = m; this.snap = null; this.all({ n: ++this.n, p: m }); return Promise.resolve();
    }
    peers() { return this.snap ||= [Object.freeze({ peer: this.me, by: null, isMe: true, sameTab: true, kind: 'viewer', guest: false, presence: this.mine, updatedAt: 0 }), ...[...this.others.values()].map(o => o.peer)]; }
    onPeers() { return () => {}; }
    onConnection(f) { queueMicrotask(() => f(true)); return () => {}; }
    connected() { return !this.closed; }
    leave() { if (this.closed) return; this.closed = true; clearInterval(this.beat); this.all({ bye: 1 }); setTimeout(() => { try { this.door && this.door.destroy(); this.peer && this.peer.destroy(); } catch (e) {} }, 250); this.onEnd(); }
    shut() { this.closed = true; clearInterval(this.beat); try { this.door && this.door.destroy(); this.peer && this.peer.destroy(); } catch (e) {} }
  }
  return { Room, cur: null };
})();

