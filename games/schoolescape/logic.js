// 한밤의 학교 탐방 - 게임 규칙 (방장의 기기에서만 돌아가요. 화면 코드는 없어요)
(function (root) {
  const MODES = {
    class: { label: '수업용', type: 'quiz', time: 480, rooms: 4, clearBonus: 10, wrong: 15, ghost: 'friendly' },
    fun: { label: '쉬는시간용', type: 'code', time: 360, rooms: 4, clearBonus: 10, wrong: 15, ghost: 'hostile' }
  };
  const ROOM_NAMES = ['3학년 교실', '과학실', '음악실', '도서관'];
  const MAXP = 4, OPEN_DELAY = 3, GHOST_HURT = 8, GHOST_HELP = 3, GHOST_HELP_MAX = 30;
  const RIDDLES = {
    1: ['하늘에 떠 있는 달은 몇 개일까?', '하늘의 태양은 몇 개일까?'],
    2: ['새의 다리는 몇 개일까?', '사람의 눈은 몇 개일까?'],
    3: ['신호등의 불빛은 몇 가지 색일까?', '삼각형의 꼭짓점은 몇 개일까?'],
    4: ['강아지의 다리는 몇 개일까?', '봄·여름·가을·겨울, 계절은 몇 개일까?'],
    5: ['오각형의 변은 몇 개일까?', '한 손의 손가락은 몇 개일까?'],
    6: ['주사위의 면은 몇 개일까?', '곤충의 다리는 몇 개일까?'],
    7: ['일주일은 며칠일까?', '무지개의 색은 몇 가지일까?'],
    8: ['문어의 다리는 몇 개일까?', '거미의 다리는 몇 개일까?'],
    9: ['한 자리 수 중에서 가장 큰 수는?', '야구 한 팀의 선수는 몇 명일까?']
  };
  const MARKS = ['①', '②', '③', '④'];

  function createEngine(o) {
    const M = MODES[o.mode] || MODES.class, rnd = o.rnd || Math.random, Qs = o.questions || [];
    const emit = o.emit || function () {};
    const shuffle = a => a.map(v => [rnd(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
    let order = [], P = {}, phase = 'lobby', roomIdx = 0, timeLeft = M.time, cleared = 0, opening = 0, tickN = 0, ghostBonus = 0, wrongN = 0;
    let room = null, found = new Set(), ev = { seq: 0, type: '', text: '' }, result = null, pools = {}, subOrder = [], subI = 0;

    function nextQ() {
      const by = {}; Qs.forEach(q => (by[q[0]] = by[q[0]] || []).push(q));
      if (subI >= subOrder.length) { subOrder = shuffle(Object.keys(by)); subI = 0; }
      const sub = subOrder[subI++];
      if (!pools[sub] || !pools[sub].length) pools[sub] = shuffle(by[sub]);
      return pools[sub].pop();
    }
    function snapshot() {
      const mine = id => room ? room.pieces.filter(p => p.owner === id) : [];
      return {
        phase, mode: o.mode, modeLabel: M.label, kind: M.type, roomIdx, rooms: M.rooms, roomName: ROOM_NAMES[roomIdx % ROOM_NAMES.length],
        timeLeft, opening, cleared, ghost: M.ghost, ev, result,
        need: room ? room.pieces.length : 0, foundCount: found.size, nOpts: room && room.nOpts || 0,
        players: order.map(id => { const m = mine(id); return { id, name: P[id].name, cfg: P[id].cfg, found: m.filter(p => found.has(p.id)).length, total: m.length }; })
      };
    }
    const broadcast = () => emit('*', { t: 'state', s: snapshot() });
    const say = (type, text, extra) => { ev = { seq: ev.seq + 1, type, text, extra: extra || '' }; };

    function sendMine(id, pieces, add) {
      emit(id, { t: 'mine', room: roomIdx, add: !!add, pieces: pieces.map(p => ({ id: p.id, label: p.label, text: p.text })) });
    }
    function newRoom() {
      const N = order.length; let pieces;
      if (M.type === 'quiz') {
        const q = nextQ(), opts = shuffle(q[2].map((t, i) => ({ t, i })));
        room = { answer: opts.findIndex(x => x.i === q[3]), nOpts: opts.length, explain: q[4] };
        pieces = [{ label: '📋 문제', text: '[' + q[0] + '] ' + q[1] }].concat(opts.map((x, k) => ({ label: '보기 ' + MARKS[k], text: x.t })));
      } else {
        const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
        room = { code: digits.join(''), nOpts: 0 };
        pieces = digits.map((d, k) => ({ label: '🔢 ' + (k + 1) + '번째 자리', text: RIDDLES[d][rnd() * 2 | 0] }));
      }
      pieces.forEach((p, i) => { p.id = roomIdx + '-' + i; p.owner = order[i % N]; });
      room.pieces = pieces; found = new Set();
      order.forEach(id => sendMine(id, pieces.filter(p => p.owner === id), false));
      broadcast();
    }
    function end(win) {
      phase = 'end'; opening = 0;
      const t = Math.max(0, timeLeft);
      result = { win, cleared, timeLeft: t, score: cleared * 200 + (win ? t * 3 + 500 : 0) };
      broadcast();
    }
    function success() {
      cleared++; timeLeft += M.clearBonus;
      say('ok', '🚪 정답! 문이 열려요! (+' + M.clearBonus + '초)', room.explain || '');
      if (cleared >= M.rooms) return end(true);
      roomIdx++; opening = OPEN_DELAY; broadcast();
    }
    function wrong() {
      wrongN++; timeLeft -= M.wrong; say('bad', '❌ 아니에요! -' + M.wrong + '초');
      if (timeLeft <= 0) { timeLeft = 0; return end(false); }
      broadcast();
    }

    const api = {
      mode: o.mode, config: M,
      addPlayer(id, name, cfg) {
        if (phase !== 'lobby' || order.length >= MAXP || P[id]) return false;
        P[id] = { name: String(name || '친구').slice(0, 8), cfg: cfg || {}, lastGhost: -99 }; order.push(id); broadcast(); return true;
      },
      removePlayer(id) {
        if (!P[id]) return;
        const wasOwner = room && phase === 'play' ? room.pieces.filter(p => p.owner === id && !found.has(p.id)) : [];
        order = order.filter(x => x !== id); delete P[id];
        if (phase === 'play' && order.length && wasOwner.length) {
          const give = {}; wasOwner.forEach((p, i) => { p.owner = order[i % order.length]; (give[p.owner] = give[p.owner] || []).push(p); });
          Object.keys(give).forEach(pid => sendMine(pid, give[pid], true));
        }
        if (phase === 'play' && !order.length) { phase = 'lobby'; }
        broadcast();
      },
      start() {
        if (phase !== 'lobby' || !order.length) return false;
        phase = 'play'; roomIdx = 0; timeLeft = M.time; cleared = 0; opening = 0; tickN = 0; ghostBonus = 0; wrongN = 0; result = null;
        say('info', '🔦 손전등을 들고 쪽지를 찾아요!'); newRoom(); return true;
      },
      reset() { phase = 'lobby'; room = null; found = new Set(); result = null; opening = 0; broadcast(); },
      handle(id, m) {
        if (!P[id] || !m || phase !== 'play') return;
        if (m.t === 'found') {
          const p = room && room.pieces.find(x => x.id === m.pid);
          if (p && p.owner === id && !found.has(p.id)) { found.add(p.id); broadcast(); }
        } else if (m.t === 'ans' && M.type === 'quiz') {
          if (opening || found.size < room.pieces.length || !Number.isInteger(m.i) || m.i < 0 || m.i >= room.nOpts) return;
          m.i === room.answer ? success() : wrong();
        } else if (m.t === 'code' && M.type === 'code') {
          if (opening || found.size < room.pieces.length || typeof m.digits !== 'string' || m.digits.length !== room.code.length) return;
          m.digits === room.code ? success() : wrong();
        } else if (m.t === 'ghost') {
          if (tickN - P[id].lastGhost < 6) return; P[id].lastGhost = tickN;
          if (M.ghost === 'friendly' && m.r === 'scared' && ghostBonus < GHOST_HELP_MAX) {
            ghostBonus += GHOST_HELP; timeLeft += GHOST_HELP; say('bonus', '👻 유령이 도망갔어요! +' + GHOST_HELP + '초'); broadcast();
          } else if (M.ghost === 'hostile' && m.r === 'missed') {
            timeLeft -= GHOST_HURT; say('bad', '😱 유령에게 놀랐어요! -' + GHOST_HURT + '초');
            if (timeLeft <= 0) { timeLeft = 0; return end(false); } broadcast();
          } else if (M.ghost === 'hostile' && m.r === 'scared') { say('info', '👻 유령을 쫓아냈어요!'); broadcast(); }
        }
      },
      tick() {
        if (phase !== 'play') return; tickN++;
        if (opening > 0) { opening--; if (opening === 0) { newRoom(); return; } }
        timeLeft--; if (timeLeft <= 0) { timeLeft = 0; return end(false); }
        broadcast();
      },
      snapshot, broadcast,
      _debug: () => ({ room, found, order, timeLeft, cleared, phase, opening, wrongN, ghostBonus })
    };
    return api;
  }
  const lib = { createEngine, MODES, ROOM_NAMES, MAXP };
  if (typeof module !== 'undefined' && module.exports) module.exports = lib; else root.EscapeLogic = lib;
})(typeof window !== 'undefined' ? window : this);
