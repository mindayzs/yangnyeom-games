// 친구들끼리 연결하는 공용 부품 (여러 게임에서 같이 써요)
// 연결 방식 3가지
//  1) Firebase 중계 (기본): firebase-config.js 에 설정값이 들어 있으면 이 방식. 학교 인터넷에서도 잘 통과해요.
//  2) PeerJS (브라우저끼리 직접 연결): firebase-config.js 가 비어 있거나 주소 뒤에 ?net=peer 를 붙이면 사용해요.
//  3) ?net=local : 같은 컴퓨터의 다른 탭끼리만 연결 (집에서 혼자 테스트할 때 편해요).
// 게임들은 Net.host / Net.join 만 쓰기 때문에, 이 파일 안만 고치면 모든 게임의 연결 방식이 바뀌어요.
const Net = (() => {
  const qs = new URLSearchParams(location.search);
  const isLocal = () => qs.get('net') === 'local';
  const fbCfg = () => (typeof YBG_FIREBASE !== 'undefined' && YBG_FIREBASE && YBG_FIREBASE.databaseURL && YBG_FIREBASE.apiKey) ? YBG_FIREBASE : null;
  const mode = () => isLocal() ? 'local' : (qs.get('net') === 'peer' || !fbCfg()) ? 'peer' : 'firebase';
  const rid = () => Math.random().toString(36).slice(2, 9);
  const newCode = () => String(1000 + Math.random() * 9000 | 0);
  const TIMEOUT_MSG = '연결이 안 돼요. 방 코드를 확인하거나 네트워크를 확인해요.';
  const NOROOM_MSG = '방을 못 찾았어요. 코드를 다시 확인해요!';
  const LIB_MSG = '연결 도구를 못 불러왔어요. 인터넷 연결을 확인해요.';

  // ---------- 바깥 도구 불러오기 ----------
  const loadScript = src => new Promise((ok, ng) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ng(new Error('load ' + src)); document.head.appendChild(s); });
  const withTimeout = (p, ms) => Promise.race([p, new Promise((_, ng) => setTimeout(() => ng(new Error('timeout')), ms))]);
  let fbP = null, peerP = null;
  function loadFb() {
    if (fbP) return fbP;
    const base = 'https://www.gstatic.com/firebasejs/10.12.2/';
    fbP = withTimeout(loadScript(base + 'firebase-app-compat.js').then(() => loadScript(base + 'firebase-database-compat.js')), 10000).then(() => {
      const app = firebase.apps.find(a => a.name === 'ybg') || firebase.initializeApp(fbCfg(), 'ybg');
      return app.database();
    });
    fbP.catch(() => { fbP = null; });
    return fbP;
  }
  function loadPeer() {
    if (typeof Peer !== 'undefined') return Promise.resolve();
    if (peerP) return peerP;
    peerP = withTimeout(loadScript('https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'), 10000);
    peerP.catch(() => { peerP = null; });
    return peerP;
  }

  // ===== 방장 =====  opts: { prefix, onReady(code), onJoin(id, hello), onMsg(id, msg), onLeave(id), onError(text) }
  function host(opts) {
    const m = mode();
    return m === 'local' ? hostLocal(opts, newCode()) : m === 'firebase' ? hostFb(opts) : hostPeer(opts);
  }
  // ===== 참가자 =====  opts: { prefix, code, hello, onServer(), onOpen(myId), onMsg(msg), onClose(), onError(kind, text) }
  function join(opts) {
    const m = mode();
    return m === 'local' ? joinLocal(opts) : m === 'firebase' ? joinFb(opts) : joinPeer(opts);
  }

  // ================= Firebase 중계 =================
  // 방 구조: rooms/<prefix+코드>/ { meta, clients/<참가자>, up/<보낸 쪽지>, down/<참가자>/<받을 쪽지> }
  // 쪽지는 글자(JSON)로 바꿔서 보내요 (빈 목록이 사라지는 걸 막기 위해서예요)
  function hostFb(opts) {
    let closed = false, ready = false, db = null, ref = null, tries = 0; const known = {};
    const fail = e => { if (!closed && !ready) opts.onError && opts.onError(e); };
    const timer = setTimeout(() => fail('network'), 12000);
    const api = {
      sendTo: (id, m) => { if (ref && known[id]) ref.child('down/' + id).push({ s: JSON.stringify(m) }); },
      sendAll: m => {
        if (!ref) return; const ids = Object.keys(known); if (!ids.length) return;
        const s = JSON.stringify(m), u = {}; ids.forEach(id => { u['down/' + id + '/' + ref.push().key] = { s }; }); ref.update(u);
      },
      kick: id => { if (!known[id]) return; delete known[id]; setTimeout(() => { if (ref) { ref.child('clients/' + id).remove(); ref.child('down/' + id).remove(); } }, 600); },
      close: () => { closed = true; clearTimeout(timer); if (ref) { try { ref.remove(); } catch (e) {} } }
    };
    const open = c => {
      tries++; const r = db.ref('rooms/' + opts.prefix + c);
      r.child('meta').transaction(cur => cur ? undefined : { t: firebase.database.ServerValue.TIMESTAMP }, (err, committed) => {
        if (closed) return;
        if (err) return fail('network');
        if (!committed) { if (tries < 5) open(newCode()); else fail('unavailable-id'); return; }
        ref = r; ready = true; clearTimeout(timer);
        r.onDisconnect().remove();
        r.child('up').on('child_added', snap => {
          const v = snap.val(); snap.ref.remove(); if (!v || !known[v.f]) return;
          let m; try { m = JSON.parse(v.s); } catch (e) { return; }
          opts.onMsg && opts.onMsg(v.f, m);
        });
        r.child('clients').on('child_added', snap => {
          const id = snap.key; if (known[id]) return; known[id] = true;
          let h = null; try { h = JSON.parse((snap.val() || {}).h); } catch (e) {}
          opts.onJoin && opts.onJoin(id, h);
        });
        r.child('clients').on('child_removed', snap => {
          const id = snap.key; if (!known[id]) return; delete known[id]; r.child('down/' + id).remove();
          opts.onLeave && opts.onLeave(id);
        });
        opts.onReady && opts.onReady(c);
      }, false);
    };
    loadFb().then(d => { if (closed) return; db = d; open(newCode()); }).catch(() => fail('lib'));
    return api;
  }

  function joinFb(opts) {
    let closed = false, opened = false, ref = null, me = null, ended = false; const cid = 'c' + rid();
    const timer = setTimeout(() => { if (!opened && !closed) opts.onError && opts.onError('timeout', TIMEOUT_MSG); }, 12000);
    const err = (k, t) => { clearTimeout(timer); if (!closed && !opened) opts.onError && opts.onError(k, t); };
    const gone = () => { if (ended || closed) return; ended = true; opts.onClose && opts.onClose(); };
    loadFb().then(db => {
      if (closed) return;
      const r = db.ref('rooms/' + opts.prefix + opts.code);
      return r.child('meta').once('value').then(snap => {
        if (closed) return;
        opts.onServer && opts.onServer(); // 중계 서버까지는 연결됐어요
        if (!snap.exists()) return err('peer-unavailable', NOROOM_MSG);
        ref = r; me = r.child('clients/' + cid);
        r.child('down/' + cid).on('child_added', s => {
          const v = s.val(); s.ref.remove(); if (!v) return;
          let m; try { m = JSON.parse(v.s); } catch (e) { return; }
          opts.onMsg && opts.onMsg(m);
        });
        me.onDisconnect().remove();
        return me.set({ h: JSON.stringify(opts.hello), t: firebase.database.ServerValue.TIMESTAMP }).then(() => {
          if (closed) return;
          opened = true; clearTimeout(timer);
          me.on('value', s => { if (!s.exists()) gone(); });
          r.child('meta').on('value', s => { if (!s.exists()) gone(); });
          opts.onOpen && opts.onOpen(cid);
        });
      });
    }).catch(e => err(/load|timeout/.test(String(e && e.message)) ? 'lib' : 'network', /load|timeout/.test(String(e && e.message)) ? LIB_MSG : '연결 오류: network'));
    return {
      send: m => { if (ref && opened && !closed) ref.child('up').push({ f: cid, s: JSON.stringify(m) }); },
      close: () => { closed = true; clearTimeout(timer); if (me) { try { me.remove(); } catch (e) {} } }
    };
  }

  // ================= PeerJS (브라우저끼리 직접 연결) =================
  function hostPeer(opts) {
    const conns = {}; let peer = null, tries = 0, closed = false;
    const open = c => {
      tries++; peer = new Peer(opts.prefix + c);
      peer.on('open', () => opts.onReady && opts.onReady(c));
      peer.on('connection', conn => {
        conn.on('open', () => { conns[conn.peer] = conn; });
        conn.on('data', d => {
          if (d && d.t === '__hello') opts.onJoin && opts.onJoin(conn.peer, d.hello);
          else opts.onMsg && opts.onMsg(conn.peer, d);
        });
        conn.on('close', () => { if (conns[conn.peer]) { delete conns[conn.peer]; opts.onLeave && opts.onLeave(conn.peer); } });
      });
      peer.on('error', e => {
        if (e.type === 'unavailable-id' && tries < 5) { peer.destroy(); open(newCode()); } else opts.onError && opts.onError(e.type);
      });
    };
    loadPeer().then(() => { if (!closed) open(newCode()); }).catch(() => opts.onError && opts.onError('lib'));
    return {
      sendTo: (id, m) => { const c = conns[id]; if (c && c.open) c.send(m); },
      sendAll: m => Object.values(conns).forEach(c => c.open && c.send(m)),
      kick: id => { const c = conns[id]; if (c) { delete conns[id]; setTimeout(() => c.close(), 300); } },
      close: () => { closed = true; try { peer.destroy(); } catch (e) {} }
    };
  }
  function joinPeer(opts) {
    let peer = null, conn = null, opened = false, closed = false;
    const timer = setTimeout(() => { if (!opened) opts.onError && opts.onError('timeout', TIMEOUT_MSG); }, 10000);
    loadPeer().then(() => {
      if (closed) return;
      peer = new Peer();
      peer.on('open', id => {
        opts.onServer && opts.onServer(); // 중계 서버까지는 연결됐어요
        conn = peer.connect(opts.prefix + opts.code, { reliable: true });
        conn.on('open', () => { opened = true; clearTimeout(timer); conn.send({ t: '__hello', hello: opts.hello }); opts.onOpen && opts.onOpen(id); });
        conn.on('data', d => opts.onMsg && opts.onMsg(d));
        conn.on('close', () => opts.onClose && opts.onClose());
      });
      peer.on('error', e => {
        clearTimeout(timer);
        opts.onError && opts.onError(e.type, e.type === 'peer-unavailable' ? NOROOM_MSG : '연결 오류: ' + e.type);
      });
    }).catch(() => { clearTimeout(timer); opts.onError && opts.onError('lib', LIB_MSG); });
    return { send: m => { if (conn && conn.open) conn.send(m); }, close: () => { closed = true; try { peer.destroy(); } catch (e) {} } };
  }

  // ================= 같은 컴퓨터의 탭끼리 (테스트용) =================
  function hostLocal(opts, code) {
    const ch = new BroadcastChannel(opts.prefix + 'local-' + code);
    ch.onmessage = e => {
      const d = e.data; if (d.to !== 'host') return;
      if (d.kind === 'hello') opts.onJoin && opts.onJoin(d.from, d.msg);
      else if (d.kind === 'leave') opts.onLeave && opts.onLeave(d.from);
      else opts.onMsg && opts.onMsg(d.from, d.msg);
    };
    setTimeout(() => opts.onReady && opts.onReady(code), 0);
    return {
      sendTo: (id, m) => ch.postMessage({ to: id, from: 'host', kind: 'msg', msg: m }),
      sendAll: m => ch.postMessage({ to: '*', from: 'host', kind: 'msg', msg: m }),
      kick: id => ch.postMessage({ to: id, from: 'host', kind: 'kick' }),
      close: () => ch.close()
    };
  }
  function joinLocal(opts) {
    const id = 'L' + rid(), ch = new BroadcastChannel(opts.prefix + 'local-' + opts.code); let got = false;
    const timer = setTimeout(() => { if (!got) opts.onError && opts.onError('peer-unavailable', NOROOM_MSG); }, 1500);
    ch.onmessage = e => {
      const d = e.data; if (d.from !== 'host' || (d.to !== id && d.to !== '*')) return;
      if (!got) { got = true; clearTimeout(timer); }
      if (d.kind === 'kick') opts.onClose && opts.onClose(); else opts.onMsg && opts.onMsg(d.msg);
    };
    addEventListener('pagehide', () => ch.postMessage({ to: 'host', from: id, kind: 'leave' }));
    setTimeout(() => { opts.onServer && opts.onServer(); ch.postMessage({ to: 'host', from: id, kind: 'hello', msg: opts.hello }); opts.onOpen && opts.onOpen(id); }, 0);
    return { send: m => ch.postMessage({ to: 'host', from: id, kind: 'msg', msg: m }), close: () => { ch.postMessage({ to: 'host', from: id, kind: 'leave' }); ch.close(); } };
  }

  const db = () => mode() === 'firebase' ? loadFb() : Promise.reject(new Error('no firebase'));
  return { host, join, isLocal, mode, db };
})();
