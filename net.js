// 친구들끼리 연결하는 공용 부품 (여러 게임에서 같이 써요)
// 연결 방식: 기본은 PeerJS(브라우저끼리 직접 연결). 주소 뒤에 ?net=local 을 붙이면
// "같은 컴퓨터의 다른 탭"끼리만 연결돼요 (집에서 혼자 테스트할 때 편해요).
// 나중에 학교 네트워크에서 PeerJS가 막히면, 이 파일 안만 고치면 모든 게임의 연결 방식이 바뀌어요.
const Net = (() => {
  const isLocal = () => new URLSearchParams(location.search).get('net') === 'local';
  const rid = () => Math.random().toString(36).slice(2, 9);

  // ===== 방장 =====  opts: { prefix, onReady(code), onJoin(id, hello), onMsg(id, msg), onLeave(id), onError(text) }
  function host(opts) {
    const code = String(1000 + Math.random() * 9000 | 0);
    if (isLocal()) return hostLocal(opts, code);
    if (typeof Peer === 'undefined') { setTimeout(() => opts.onError && opts.onError('lib'), 0); return null; }
    const conns = {}; let peer = null, tries = 0, api;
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
        if (e.type === 'unavailable-id' && tries < 5) { peer.destroy(); open(String(1000 + Math.random() * 9000 | 0)); } else opts.onError && opts.onError(e.type);
      });
    };
    open(code);
    api = {
      sendTo: (id, m) => { const c = conns[id]; if (c && c.open) c.send(m); },
      sendAll: m => Object.values(conns).forEach(c => c.open && c.send(m)),
      kick: id => { const c = conns[id]; if (c) { delete conns[id]; setTimeout(() => c.close(), 300); } },
      close: () => { try { peer.destroy(); } catch (e) {} }
    };
    return api;
  }

  // ===== 참가자 =====  opts: { prefix, code, hello, onOpen(myId), onMsg(msg), onClose(), onError(kind, text) }
  function join(opts) {
    if (isLocal()) return joinLocal(opts);
    if (typeof Peer === 'undefined') { setTimeout(() => opts.onError && opts.onError('lib', '연결 도구를 못 불러왔어요. 인터넷 연결을 확인해요.'), 0); return null; }
    const peer = new Peer(); let conn = null, opened = false;
    const timer = setTimeout(() => { if (!opened) opts.onError && opts.onError('timeout', '연결이 안 돼요. 방 코드를 확인하거나 네트워크를 확인해요.'); }, 10000);
    peer.on('open', id => {
      opts.onServer && opts.onServer(); // 중계 서버까지는 연결됐어요
      conn = peer.connect(opts.prefix + opts.code, { reliable: true });
      conn.on('open', () => { opened = true; clearTimeout(timer); conn.send({ t: '__hello', hello: opts.hello }); opts.onOpen && opts.onOpen(id); });
      conn.on('data', d => opts.onMsg && opts.onMsg(d));
      conn.on('close', () => opts.onClose && opts.onClose());
    });
    peer.on('error', e => {
      clearTimeout(timer);
      opts.onError && opts.onError(e.type, e.type === 'peer-unavailable' ? '방을 못 찾았어요. 코드를 다시 확인해요!' : '연결 오류: ' + e.type);
    });
    return { send: m => { if (conn && conn.open) conn.send(m); }, close: () => { try { peer.destroy(); } catch (e) {} } };
  }

  // ===== 같은 컴퓨터의 탭끼리 (테스트용) =====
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
    const timer = setTimeout(() => { if (!got) opts.onError && opts.onError('peer-unavailable', '방을 못 찾았어요. 코드를 다시 확인해요!'); }, 1500);
    ch.onmessage = e => {
      const d = e.data; if (d.from !== 'host' || (d.to !== id && d.to !== '*')) return;
      if (!got) { got = true; clearTimeout(timer); }
      if (d.kind === 'kick') opts.onClose && opts.onClose(); else opts.onMsg && opts.onMsg(d.msg);
    };
    addEventListener('pagehide', () => ch.postMessage({ to: 'host', from: id, kind: 'leave' }));
    setTimeout(() => { ch.postMessage({ to: 'host', from: id, kind: 'hello', msg: opts.hello }); opts.onOpen && opts.onOpen(id); }, 0);
    return { send: m => ch.postMessage({ to: 'host', from: id, kind: 'msg', msg: m }), close: () => { ch.postMessage({ to: 'host', from: id, kind: 'leave' }); ch.close(); } };
  }

  return { host, join, isLocal };
})();
