// ---- 설명 글씨용 글꼴(BodyFont) 불러오기: 모든 게임에서 var(--body) 로 쓸 수 있어요 ----
(function () {
  try {
    const sc = document.currentScript, base = sc && sc.src ? sc.src.replace(/[^\/]*$/, '') : '', st = document.createElement('style');
    st.textContent = "@font-face{font-family:'BodyFont';src:url('" + base + "fonts/bodyfont.woff2') format('woff2');font-display:swap}:root{--body:'BodyFont','MyFont','Malgun Gothic',sans-serif}body,body *{word-break:keep-all;overflow-wrap:break-word}";
    document.head.appendChild(st);
  } catch (e) {}
})();
// 공용 캐릭터 모듈 (홈 화면과 모든 게임에서 사용)
const Avatar = (() => {
  const COLORS = {
    hair: ['#3b2314', '#111111', '#8b5a2b', '#e6b422', '#e8588a', '#4a90e2'],
    skin: ['#ffdcb5', '#f1c27d', '#c68642'],
    shirt: ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#c77dff', '#ffffff'],
    bottom: ['#3d5a80', '#2b2b2b', '#ee6c4d', '#6a994e', '#9b5de5', '#f4a6c0'],
    shoe: ['#ffffff', '#e63946', '#2a9d8f', '#ffb703', '#222222', '#9d4edd']
  };
  const KEY = 'ybg_profile';
  const defaults = () => ({ gender: 'boy', hairStyle: 0, hair: 0, skin: 0, shirt: 3, bottom: 0, shoe: 0, acc: 0 });
  function load() {
    try {
      const p = JSON.parse(localStorage.getItem(KEY));
      if (p && p.name) return { name: p.name, cfg: Object.assign(defaults(), p.cfg), pinh: p.pinh || '' };
    } catch (e) {}
    return null;
  }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }

  // 16x24 픽셀 캐릭터. s = 픽셀 하나의 크기, frame 0=서기 1,2=달리기
  function draw(ctx, c, x, y, s, frame = 0) {
    const P = (a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x + a * s), Math.round(y + b * s), w * s, h * s); };
    let hc = COLORS.hair[c.hair]; if (c.hairX && typeof Extras !== 'undefined') hc = Extras.hairColor(c.hairX, hc); const hs = c.hairX ? -1 : c.hairStyle;
    const sk = COLORS.skin[c.skin], sh = COLORS.shirt[c.shirt],
          bt = COLORS.bottom[c.bottom], so = COLORS.shoe[c.shoe], girl = c.gender === 'girl';
    if (c.cost && typeof Extras !== 'undefined') Extras.back(c.cost, P);
    // 다리 + 신발
    const lc = girl ? sk : bt;
    let l = [[5, 18, 2, 4], [9, 18, 2, 4]];
    if (frame === 1) l = [[4, 18, 2, 4], [10, 18, 2, 3]];
    if (frame === 2) l = [[5, 18, 2, 3], [10, 18, 2, 4]];
    l.forEach(([a, b, w, h]) => { P(a, b, w, h, lc); P(a, b + h, 3, 2, so); });
    // 바지 / 치마
    if (girl) { P(3, 15, 10, 3, bt); P(2, 17, 12, 1, bt); } else P(4, 15, 8, 3, bt);
    // 몸통, 팔
    P(4, 9, 8, 6, sh); P(3, 9, 1, 4, sh); P(12, 9, 1, 4, sh); P(3, 13, 1, 1, sk); P(12, 13, 1, 1, sk);
    P(5, 12, 6, 1, 'rgba(0,0,0,.12)');
    if (c.cost && typeof Extras !== 'undefined') Extras.cost(c.cost, P, girl, sk, bt);
    // 얼굴
    P(4, 2, 8, 7, sk); P(6, 5, 1, 2, '#222'); P(9, 5, 1, 2, '#222');
    P(5, 7, 1, 1, '#ff9aa2'); P(10, 7, 1, 1, '#ff9aa2'); P(7, 8, 2, 1, '#d6616b');
    // 머리
    P(4, 1, 8, 2, hc); P(3, 2, 1, 3, hc); P(12, 2, 1, 3, hc); P(4, 3, 8, 1, hc);
    if (hs === 1) { P(3, 2, 1, 9, hc); P(12, 2, 1, 9, hc); }
    if (hs === 2) { P(1, 4, 2, 6, hc); P(13, 4, 2, 6, hc); P(2, 4, 1, 1, '#ff5577'); P(13, 4, 1, 1, '#ff5577'); }
    if (hs === 3) { P(6, 0, 4, 1, hc); P(7, -1, 2, 1, hc); }
    if (c.hairX && typeof Extras !== 'undefined') Extras.hair(c.hairX, P, hc);
    // 꾸미기
    if (c.acc === 1) { [4, 8].forEach(a => { P(a, 4, 4, 1, '#333'); P(a, 7, 4, 1, '#333'); P(a, 5, 1, 2, '#333'); P(a + 3, 5, 1, 2, '#333'); }); P(3, 5, 1, 1, '#333'); P(12, 5, 1, 1, '#333'); }
    if (c.acc === 2) { P(4, 0, 8, 2, '#ff4d4d'); P(3, 2, 10, 1, '#c0392b'); }
    if (c.acc === 3) { P(10, 1, 3, 3, '#ff7eb6'); P(9, 2, 1, 1, '#ff7eb6'); P(11, 2, 1, 1, '#fff'); }
    if (c.hat && typeof Extras !== 'undefined') Extras.hat(c.hat, P);
  }
  return { COLORS, defaults, load, save, draw };
})();

// 명예의 전당 (게임마다 따로 저장돼요. 지금은 이 기기(브라우저) 안에 저장!)
const Scores = (() => {
  // 기록은 두 곳에 저장돼요: ① 이 기기(항상) ② Firebase(연결돼 있으면) → 우리 반 전체 순위
  const key = g => 'ybg_hof_' + g;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shared = () => typeof Net !== 'undefined' && Net.mode() === 'firebase';
  const nameKey = n => encodeURIComponent(String(n)).replace(/\./g, '%2E');
  const withTO = (p, ms = 8000) => Promise.race([p, new Promise((_, ng) => setTimeout(() => ng(new Error('timeout')), ms))]);
  let pend = Promise.resolve(), teacher = false;
  function all(g) { try { const a = JSON.parse(localStorage.getItem(key(g))); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function save(g, a) { try { localStorage.setItem(key(g), JSON.stringify(a)); } catch (e) {} }
  // 이름마다 최고 기록 1개만 남겨요. 돌려주는 값: { isBest, rank, remote }  (remote = 우리 반 전체 순위 결과를 나중에 알려 주는 약속)
  function add(g, e) {
    let a = all(g), isBest = true; const i = a.findIndex(x => x.name === e.name);
    const entry = { name: e.name, cfg: e.cfg, score: e.score, date: Date.now() };
    if (i >= 0) { if (a[i].score >= e.score) isBest = false; else a[i] = entry; } else a.push(entry);
    a.sort((x, y) => y.score - x.score); a = a.slice(0, 30); save(g, a);
    const res = { isBest, rank: a.findIndex(x => x.name === e.name) + 1, remote: null };
    if (shared()) { res.remote = remoteAdd(g, e); pend = res.remote.catch(() => {}); }
    return res;
  }
  async function remoteAll(g) {
    const db = await withTO(Net.db(), 10000), snap = await withTO(db.ref('scores/' + g).once('value')), v = snap.val() || {};
    return Object.keys(v).map(k => Object.assign({ k }, v[k])).sort((x, y) => (y.score - x.score) || ((x.date || 0) - (y.date || 0)));
  }
  async function remoteAdd(g, e) {
    const db = await withTO(Net.db(), 10000), k = nameKey(e.name), ref = db.ref('scores/' + g + '/' + k);
    const entry = { name: e.name, cfg: e.cfg || {}, score: e.score, date: firebase.database.ServerValue.TIMESTAMP };
    const committed = await withTO(new Promise((ok, ng) => ref.transaction(cur => (cur && cur.score >= e.score) ? undefined : entry, (err, c) => err ? ng(err) : ok(c), false)));
    const a = await remoteAll(g);
    return { isBest: !!committed, rank: a.findIndex(x => x.k === k) + 1 };
  }
  // 점수 대신 '시간·차이' 처럼 보여 주고 싶은 게임용 (점수는 클수록 좋게 저장하고, 보이는 글자만 바꿔요)
  const FMT = { chickensneak: v => ((600000 - v) / 1000).toFixed(2) + '초', tensec: v => ((20000 - v) / 1000).toFixed(3) + '초 차이' };
  FMT['racing-1'] = FMT['racing-2'] = FMT.chickensneak;
  FMT['tensec-normal'] = FMT['tensec-hard'] = FMT.tensec;
  const label = (g, v) => FMT[g] ? FMT[g](v) : v + '점';
  const top = (g, n = 10) => all(g).slice(0, n);
  const best = (g, name) => { const e = all(g).find(x => x.name === name); return e ? e.score : 0; };
  const clear = g => { try { localStorage.removeItem(key(g)); } catch (e) {} };
  function teacherLogin() {
    const pin = typeof YBG_TEACHER_PIN === 'string' ? YBG_TEACHER_PIN : '';
    if (!pin) { alert('선생님 비밀번호가 아직 정해지지 않았어요. (firebase-config.js)'); return false; }
    const v = prompt('선생님 비밀번호를 입력해요'); if (v === null) return false;
    if (v !== pin) { alert('비밀번호가 달라요.'); return false; }
    return true;
  }
  async function removeEntry(g, k, name) {
    const a = all(g).filter(x => x.name !== name); save(g, a);
    if (shared()) { const db = await Net.db(); await db.ref('scores/' + g + '/' + k).remove(); }
  }
  async function wipe(g) { clear(g); if (shared()) { const db = await Net.db(); await db.ref('scores/' + g).remove(); } }
  function paint(el, g, myName, n, a, isShared, failed) {
    const list = a.slice(0, n), tools = teacher;
    const head = isShared ? '<div style="font-size:14px;color:#5a3320;margin-bottom:4px">🌐 우리 반 전체 순위</div>'
      : `<div style="font-size:14px;color:#5a3320;margin-bottom:4px">📱 이 기기의 기록${failed ? ' (인터넷 연결이 안 돼서 우리 반 순위를 못 불러왔어요)' : ''}</div>`;
    const rows = list.length ? list.map((e, i) => {
      const d = new Date(e.date || 0), me = e.name === myName;
      return `<div style="display:flex;align-items:center;gap:8px;margin:3px auto;padding:1px 10px;max-width:340px;color:#5a3320;border:3px solid #5a3320;border-radius:10px;background:${me ? '#fff3b0' : '#fff'}">` +
        `<b style="width:2.3em;text-align:center">${['🥇', '🥈', '🥉'][i] || (i + 1)}</b><canvas data-i="${i}" width="56" height="56" style="width:56px;height:56px;flex:none;background:#bde7ff;border-radius:6px;image-rendering:pixelated"></canvas>` +
        `<span style="flex:1;min-width:0;text-align:left;overflow:hidden"><span style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(e.name)}</span>${e.cfg && e.cfg.title && typeof Titles !== 'undefined' ? Titles.html(e.cfg.title) : ''}</span><b style="white-space:nowrap">${label(g, e.score)}</b><small style="opacity:.6;white-space:nowrap">${d.getMonth() + 1}/${d.getDate()}</small>` +
        (tools ? `<button data-del="${i}" style="border:2px solid #5a3320;border-radius:8px;background:#ffd5d5;cursor:pointer;font-family:MyFont,sans-serif">✕</button>` : '') + `</div>`;
    }).join('') : '<p style="color:#5a3320">아직 기록이 없어요.<br>첫 번째 주인공이 되어 봐요! 🌟</p>';
    const foot = tools
      ? '<div style="margin-top:8px"><button data-wipe style="border:3px solid #5a3320;border-radius:10px;background:#ffb4b4;cursor:pointer;font-family:MyFont,sans-serif;padding:2px 10px">🗑 이 게임 기록 모두 지우기</button> <button data-tx style="border:3px solid #5a3320;border-radius:10px;background:#fff;cursor:pointer;font-family:MyFont,sans-serif;padding:2px 10px">관리 끝내기</button></div>'
      : '<div style="margin-top:6px"><button data-tl style="border:0;background:none;cursor:pointer;font-family:MyFont,sans-serif;color:#5a3320;opacity:.55;font-size:13px">🔒 선생님</button></div>';
    el.style.fontFamily = "var(--body,'MyFont',sans-serif)"; el.innerHTML = head + rows + foot;
    el.querySelectorAll('canvas').forEach(cv => { const e = list[cv.dataset.i], x = cv.getContext('2d'); x.imageSmoothingEnabled = false; Avatar.draw(x, Object.assign(Avatar.defaults(), e.cfg), 0, 8, 2, 0); if (e.cfg && e.cfg.pet && typeof Pets !== 'undefined') Pets.draw(x, e.cfg.pet, 30, 32, 2, 0); });
    el.onclick = async ev => {
      const t = ev.target; if (!t.closest) return; const b = t.closest('button'); if (!b) return;
      try {
        if (b.hasAttribute('data-tl')) { if (teacherLogin()) { teacher = true; render(el, g, myName, n); } }
        else if (b.hasAttribute('data-tx')) { teacher = false; render(el, g, myName, n); }
        else if (b.hasAttribute('data-del')) { const e = list[+b.dataset.del]; if (e && confirm(e.name + ' 기록을 지울까요?')) { await removeEntry(g, e.k || nameKey(e.name), e.name); render(el, g, myName, n); } }
        else if (b.hasAttribute('data-wipe')) { if (confirm('이 게임의 기록을 모두 지울까요? 되돌릴 수 없어요.')) { await wipe(g); render(el, g, myName, n); } }
      } catch (err) { alert('지우지 못했어요. 인터넷 연결을 확인해요.'); }
    };
  }
  function render(el, g, myName, n = 10) {
    const tok = el._tk = (el._tk || 0) + 1;
    if (!shared()) return paint(el, g, myName, n, all(g), false);
    el.innerHTML = '<p style="color:#5a3320">🌐 우리 반 순위를 불러오는 중…</p>';
    pend.then(() => remoteAll(g)).then(a => { if (el._tk === tok) paint(el, g, myName, n, a, true); })
      .catch(() => { if (el._tk === tok) paint(el, g, myName, n, all(g), false, true); });
  }
  return { add, top, best, clear, render, shared, label };
})();

// =====================================================================
//  마이룸 · 상점용 공용 부품: 모자 / 의상 / 펫 / 칭호 / 상점 목록
// =====================================================================
// ---- 모자·의상 (Avatar.draw 가 불러요). P(칸x, 칸y, 가로칸, 세로칸, 색) ----
const Extras = (() => {
  const HAT = {
    chef: P => { P(4, -2, 8, 1, '#fff'); P(3, -1, 10, 2, '#fff'); P(4, 1, 8, 1, '#d9d9d9'); P(6, -1, 1, 1, '#eee'); P(9, -1, 1, 1, '#eee'); },
    crown: P => { P(4, 0, 8, 2, '#ffd23f'); P(4, -1, 1, 1, '#ffd23f'); P(7, -1, 2, 1, '#ffd23f'); P(11, -1, 1, 1, '#ffd23f'); P(6, 1, 1, 1, '#e63946'); P(9, 1, 1, 1, '#3b82f6'); P(7, 0, 2, 1, '#fff2a8'); },
    party: P => { P(7, -2, 2, 1, '#ff7eb6'); P(6, -1, 4, 1, '#ffd23f'); P(5, 0, 6, 1, '#ff7eb6'); P(4, 1, 8, 1, '#4d96ff'); P(7, -3, 2, 1, '#fff'); },
    wizard: P => { P(7, -2, 2, 1, '#6a3fb5'); P(6, -1, 4, 1, '#6a3fb5'); P(5, 0, 6, 1, '#6a3fb5'); P(2, 1, 12, 1, '#4a2a8a'); P(8, -1, 1, 1, '#ffd23f'); P(6, 0, 1, 1, '#ffd23f'); },
    cat: P => { P(4, 1, 8, 1, '#444'); P(4, -1, 2, 2, '#f4a259'); P(10, -1, 2, 2, '#f4a259'); P(5, 0, 1, 1, '#ff9aa2'); P(10, 0, 1, 1, '#ff9aa2'); },
    bunny: P => { P(5, -2, 2, 3, '#fff'); P(9, -2, 2, 3, '#fff'); P(5, -1, 1, 2, '#ffb3c7'); P(10, -1, 1, 2, '#ffb3c7'); P(4, 1, 8, 1, '#f1f1f1'); },
    halo: P => { P(5, -2, 6, 1, '#ffe66d'); P(4, -1, 1, 1, '#ffe66d'); P(11, -1, 1, 1, '#ffe66d'); P(5, 0, 6, 1, '#ffe66d'); },
    flower: P => { P(4, 1, 8, 1, '#5fcf5a'); P(5, 0, 1, 1, '#ff7eb6'); P(7, 0, 1, 1, '#fff'); P(9, 0, 1, 1, '#ffd23f'); P(11, 0, 1, 1, '#ff7eb6'); P(8, 0, 1, 1, '#c77dff'); },
    phones: P => { P(4, 0, 8, 1, '#333'); P(3, 1, 1, 4, '#333'); P(12, 1, 1, 4, '#333'); P(2, 4, 2, 3, '#e63946'); P(12, 4, 2, 3, '#e63946'); }
    ,
    goldcrown: P => { P(4, 0, 8, 2, '#ffc928'); P(4, -1, 1, 1, '#ffc928'); P(6, -2, 1, 2, '#ffc928'); P(9, -2, 1, 2, '#ffc928'); P(11, -1, 1, 1, '#ffc928'); P(5, 0, 3, 1, '#fff2a8'); P(5, 1, 1, 1, '#e63946'); P(8, 1, 1, 1, '#3b82f6'); P(10, 1, 1, 1, '#2ecc71'); if (Math.floor(Date.now() / 220) % 3 === 0) { P(6, -2, 1, 1, '#fff'); P(11, -1, 1, 1, '#fff'); } },
    tiara: P => { P(5, 0, 6, 1, '#cfeeff'); P(4, 1, 1, 1, '#cfeeff'); P(11, 1, 1, 1, '#cfeeff'); P(6, -1, 1, 1, '#9be7ff'); P(8, -2, 1, 2, '#fff'); P(10, -1, 1, 1, '#9be7ff'); P(7, 0, 2, 1, '#7ad7f0'); if (Math.floor(Date.now() / 200) % 2) P(8, -2, 1, 1, '#ffd0f0'); },
    flame: P => { P(4, 1, 8, 1, '#c1121f'); const f = Math.floor(Date.now() / 110) % 3; [[5, 0], [7, -1], [9, 0], [11, 0]].forEach(([x, y], i) => { const h = 1 + ((f + i) % 3); P(x, 1 - h, 1, h, i % 2 ? '#ff9f1c' : '#ff5a1f'); P(x, 1 - Math.max(1, h - 1), 1, 1, '#ffe066'); }); },
    galaxyhat: P => { P(7, -2, 2, 1, '#2a1a7a'); P(6, -1, 4, 1, '#2a1a7a'); P(5, 0, 6, 1, '#2a1a7a'); P(2, 1, 12, 1, '#3b2a8c'); P(7, -1, 1, 1, '#fff'); P(9, 0, 1, 1, '#ffd23f'); P(6, 0, 1, 1, '#9be7ff'); if (Math.floor(Date.now() / 180) % 2) P(8, -1, 1, 1, '#ffd0f0'); },
    rainbowbow: P => { const h = Math.floor(Date.now() / 12) % 360; P(8, 0, 2, 2, 'hsl(' + h + ',95%,60%)'); P(11, 0, 2, 2, 'hsl(' + (h + 90) % 360 + ',95%,60%)'); P(10, 0, 1, 2, '#fff'); P(8, 2, 1, 1, 'hsl(' + (h + 180) % 360 + ',95%,60%)'); P(12, 2, 1, 1, 'hsl(' + (h + 270) % 360 + ',95%,60%)'); }
  };
  const BACK = {
    hero: P => { P(2, 9, 12, 10, '#e63946'); P(3, 19, 10, 1, '#b02a37'); },
    dino: P => { P(12, 15, 3, 3, '#6bcb77'); P(14, 17, 2, 1, '#6bcb77'); },
    wizard: P => { P(2, 9, 12, 11, '#4a2a8a'); }
    ,
    xmas: P => { P(2, 9, 12, 10, '#c1121f'); P(2, 19, 12, 1, '#fff'); P(2, 9, 1, 10, '#a30f1a'); P(13, 9, 1, 10, '#a30f1a'); },
    angel: P => { P(1, 7, 2, 2, '#fff'); P(0, 8, 3, 5, '#fff'); P(1, 13, 2, 2, '#e6ecff'); P(0, 10, 1, 2, '#dfe7ff'); P(13, 7, 2, 2, '#fff'); P(13, 8, 3, 5, '#fff'); P(13, 13, 2, 2, '#e6ecff'); P(15, 10, 1, 2, '#dfe7ff'); },
    mom: P => { const H = '#5b2d12', h = '#8a4b22'; P(3, -1, 10, 2, H); P(2, 1, 12, 6, H); P(3, 7, 10, 2, H); P(1, 3, 1, 3, H); P(14, 3, 1, 3, H); [[3, 0], [5, -1], [8, -1], [10, 0], [12, 1], [2, 3], [13, 4], [3, 6], [12, 7], [2, 5]].forEach(([x, y]) => P(x, y, 1, 1, h)); }
  };
  const bottomOf = (P, girl, col) => { if (girl) { P(3, 15, 10, 3, col); P(2, 17, 12, 1, col); } else P(4, 15, 8, 3, col); };
  const COST = {
    chefcoat: (P, g) => { P(4, 9, 8, 6, '#fff'); P(3, 9, 1, 4, '#fff'); P(12, 9, 1, 4, '#fff'); P(6, 9, 4, 1, '#e63946'); P(7, 11, 1, 1, '#999'); P(7, 13, 1, 1, '#999'); P(8, 11, 1, 1, '#999'); },
    pajama: (P, g) => { P(4, 9, 8, 6, '#8ecae6'); P(3, 9, 1, 4, '#8ecae6'); P(12, 9, 1, 4, '#8ecae6'); P(6, 10, 1, 1, '#ffd23f'); P(9, 12, 1, 1, '#ffd23f'); P(5, 13, 1, 1, '#fff'); P(10, 10, 1, 1, '#fff'); bottomOf(P, g, '#6ba8d0'); },
    hanbok: (P, g) => { P(4, 9, 8, 4, '#ff8fab'); P(3, 9, 1, 4, '#ff8fab'); P(12, 9, 1, 4, '#ff8fab'); P(6, 9, 4, 1, '#fff'); P(7, 11, 2, 2, '#c9184a'); P(2, 13, 12, 5, '#4cc9f0'); P(2, 17, 12, 1, '#3aa8cf'); P(5, 13, 1, 4, '#7fdcf5'); P(10, 13, 1, 4, '#7fdcf5'); },
    dino: (P, g) => { P(4, 9, 8, 6, '#6bcb77'); P(3, 9, 1, 4, '#6bcb77'); P(12, 9, 1, 4, '#6bcb77'); P(6, 10, 4, 4, '#d6f5c9'); P(7, 8, 2, 1, '#2e9d5b'); P(5, 8, 1, 1, '#2e9d5b'); P(10, 8, 1, 1, '#2e9d5b'); bottomOf(P, g, '#4fb560'); },
    hero: (P, g) => { P(4, 9, 8, 6, '#2b59c3'); P(3, 9, 1, 4, '#2b59c3'); P(12, 9, 1, 4, '#2b59c3'); P(7, 11, 2, 2, '#ffd23f'); P(4, 14, 8, 1, '#ffd23f'); bottomOf(P, g, '#e63946'); },
    chicken: (P, g) => { P(4, 9, 8, 6, '#ffb703'); P(3, 9, 1, 4, '#f48c06'); P(12, 9, 1, 4, '#f48c06'); P(3, 13, 1, 1, '#f48c06'); P(12, 13, 1, 1, '#f48c06'); P(6, 11, 4, 3, '#ffe066'); P(7, 10, 2, 1, '#e63946'); bottomOf(P, g, '#f48c06'); },
    wizard: (P, g) => { P(4, 9, 8, 6, '#6a3fb5'); P(3, 9, 1, 4, '#6a3fb5'); P(12, 9, 1, 4, '#6a3fb5'); P(3, 15, 10, 5, '#6a3fb5'); P(6, 11, 1, 1, '#ffd23f'); P(9, 17, 1, 1, '#ffd23f'); P(5, 18, 1, 1, '#ffd23f'); P(7, 14, 2, 1, '#ffd23f'); },
    jersey: (P, g) => { P(4, 9, 8, 6, '#e63946'); P(3, 9, 1, 4, '#e63946'); P(12, 9, 1, 4, '#e63946'); P(7, 10, 2, 4, '#fff'); P(4, 9, 1, 6, '#fff'); P(11, 9, 1, 6, '#fff'); bottomOf(P, g, '#fff'); P(4, 17, 8, 1, '#e63946'); },
    uniform: (P, g) => { P(4, 9, 8, 6, '#274c77'); P(3, 9, 1, 4, '#274c77'); P(12, 9, 1, 4, '#274c77'); P(6, 9, 4, 1, '#fff'); P(7, 10, 1, 3, '#e63946'); bottomOf(P, g, g ? '#3a6ea5' : '#274c77'); },
    astro: (P, g) => { P(4, 9, 8, 6, '#e9ecef'); P(3, 9, 1, 4, '#e9ecef'); P(12, 9, 1, 4, '#e9ecef'); P(4, 12, 8, 1, '#ff7a2f'); P(5, 10, 2, 1, '#3b82f6'); P(9, 10, 2, 1, '#e63946'); bottomOf(P, g, '#e9ecef'); P(4, 17, 8, 1, '#ff7a2f'); }
    ,
    xmascape: (P, g) => { P(3, 9, 10, 1, '#fff'); P(4, 10, 1, 1, '#fff'); P(11, 10, 1, 1, '#fff'); P(7, 10, 2, 1, '#ffd23f'); P(3, 10, 1, 3, '#c1121f'); P(12, 10, 1, 3, '#c1121f'); },
    santa: (P, g) => { P(4, 9, 8, 6, '#d62828'); P(3, 9, 1, 4, '#d62828'); P(12, 9, 1, 4, '#d62828'); P(3, 12, 1, 1, '#fff'); P(12, 12, 1, 1, '#fff'); P(4, 9, 8, 1, '#fff'); P(7, 10, 2, 5, '#fff'); P(4, 12, 8, 1, '#222'); P(7, 12, 2, 1, '#ffd23f'); bottomOf(P, g, '#d62828'); if (g) P(2, 17, 12, 1, '#fff'); else P(4, 17, 8, 1, '#fff'); },
    class32: (P, g) => { P(4, 9, 8, 6, '#2b59c3'); P(3, 9, 1, 4, '#2b59c3'); P(12, 9, 1, 4, '#2b59c3'); P(6, 9, 4, 1, '#fff'); const Y = '#ffd23f', D3 = ['###', '..#', '###', '..#', '###'], D2 = ['###', '..#', '###', '#..', '###']; D3.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') P(5 + i, 10 + j, 1, 1, Y); })); D2.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') P(9 + i, 10 + j, 1, 1, Y); })); },
    goldsuit: (P, g) => { P(4, 9, 8, 6, '#ffc928'); P(3, 9, 1, 4, '#ffc928'); P(12, 9, 1, 4, '#ffc928'); P(5, 10, 2, 1, '#fff2a8'); P(9, 13, 2, 1, '#fff2a8'); P(4, 14, 8, 1, '#d99a00'); bottomOf(P, g, '#e0a800'); const f = Math.floor(Date.now() / 230) % 3; if (f === 0) P(6, 11, 1, 1, '#fff'); if (f === 1) P(10, 10, 1, 1, '#fff'); if (f === 2) P(5, 13, 1, 1, '#fff'); },
    angelrobe: (P, g) => { P(4, 9, 8, 6, '#fff'); P(3, 9, 1, 4, '#fff'); P(12, 9, 1, 4, '#fff'); P(3, 15, 10, 5, '#fff'); P(3, 19, 10, 1, '#ffd23f'); P(4, 14, 8, 1, '#ffd23f'); P(6, 9, 4, 1, '#ffd23f'); P(6, 16, 1, 3, '#e6ecff'); P(9, 16, 1, 3, '#e6ecff'); },
    allblack: (P, g) => { P(4, 9, 8, 6, '#17171c'); P(3, 9, 1, 4, '#17171c'); P(12, 9, 1, 4, '#17171c'); P(3, 13, 1, 1, '#17171c'); P(12, 13, 1, 1, '#17171c'); P(5, 10, 1, 1, '#2c2c36'); P(10, 11, 1, 1, '#2c2c36'); P(6, 9, 4, 1, '#0b0b0f'); bottomOf(P, g, '#17171c'); },
    momskin: (P, g) => { P(4, 9, 8, 6, '#ff6b5e'); P(3, 9, 1, 4, '#ff6b5e'); P(12, 9, 1, 4, '#ff6b5e'); P(5, 11, 6, 4, '#fff7d6'); P(5, 9, 1, 2, '#fff7d6'); P(10, 9, 1, 2, '#fff7d6'); P(7, 12, 2, 1, '#ff6f91'); bottomOf(P, g, '#6c5ce7'); }
  };

  // ---- 머리 모양 (상점) : 기본 머리 위에 덧그려요. P(칸x, 칸y, 가로, 세로, 색) / hc = 머리 색 ----
  const HAIR = {
    bob: (P, c) => { P(3, 2, 1, 7, c); P(12, 2, 1, 7, c); P(4, 8, 1, 1, c); P(11, 8, 1, 1, c); P(4, 3, 8, 1, c); },
    ponytail: (P, c) => { P(12, 2, 2, 2, c); P(13, 4, 2, 6, c); P(12, 3, 1, 1, '#ff5577'); P(13, 9, 2, 1, c); P(14, 10, 1, 1, c); },
    twin: (P, c) => { P(1, 0, 3, 4, c); P(12, 0, 3, 4, c); P(3, 1, 1, 2, c); P(12, 1, 1, 2, c); P(3, 3, 1, 1, '#ff5577'); P(12, 3, 1, 1, '#ff5577'); P(0, 4, 2, 4, c); P(14, 4, 2, 4, c); },
    bun: (P, c) => { P(5, -1, 6, 2, c); P(6, -2, 4, 1, c); P(5, 1, 6, 1, '#ff5577'); P(7, -1, 1, 1, 'rgba(255,255,255,.35)'); },
    perm: (P, c) => { P(2, 0, 12, 2, c); P(3, -1, 10, 1, c); P(2, 2, 2, 5, c); P(12, 2, 2, 5, c); P(1, 3, 1, 3, c); P(14, 3, 1, 3, c); [[3, 0], [6, -1], [9, 0], [12, 1], [2, 4], [13, 3], [4, 1], [10, 1]].forEach(([x, y]) => P(x, y, 1, 1, 'rgba(0,0,0,.2)')); },
    wave: (P, c) => { P(3, 2, 1, 6, c); P(2, 6, 1, 4, c); P(3, 9, 1, 3, c); P(12, 2, 1, 6, c); P(13, 6, 1, 4, c); P(12, 9, 1, 3, c); P(2, 10, 1, 1, 'rgba(0,0,0,.15)'); P(13, 10, 1, 1, 'rgba(0,0,0,.15)'); },
    pompa: (P, c) => { P(4, 0, 8, 1, c); P(5, -1, 6, 1, c); P(6, -2, 3, 1, c); P(4, 3, 1, 1, 'rgba(0,0,0,.18)'); P(11, 3, 1, 1, 'rgba(0,0,0,.18)'); },
    braid: (P, c) => { P(3, 2, 1, 3, c); P(2, 5, 2, 2, c); P(3, 7, 2, 2, c); P(2, 9, 2, 2, c); P(3, 11, 2, 2, c); P(2, 13, 2, 1, '#ff5577'); },
    rainbowhair: (P, c) => { P(3, 2, 1, 9, c); P(12, 2, 1, 9, c); P(4, 0, 8, 1, c); P(5, -1, 6, 1, c); },
    silverstar: (P, c) => { P(3, 2, 1, 10, c); P(12, 2, 1, 10, c); P(4, 0, 8, 1, c); const f = Math.floor(Date.now() / 200) % 4; [[2, 4], [13, 7], [3, 11], [12, 3]].forEach(([x, y], i) => { if ((f + i) % 4 < 2) P(x, y, 1, 1, '#fff'); }); P(11, 1, 1, 1, '#ffe066'); }
  };
  const hairColor = (id, base) => id === 'rainbowhair' ? 'hsl(' + Math.floor(Date.now() / 12) % 360 + ',95%,62%)' : id === 'silverstar' ? '#dfe6ff' : base;
  return {
    hair: (id, P, c) => { if (HAIR[id]) HAIR[id](P, c); }, hairColor,
    hat: (id, P) => { if (HAT[id]) HAT[id](P); },
    cost: (id, P, g, sk, bt) => { if (COST[id]) COST[id](P, g, sk, bt); },
    back: (id, P) => { if (BACK[id]) BACK[id](P); }
  };
})();

// ---- 펫 (12x12 도트) : . = 투명 / K = 윤곽·눈 ----
const Pets = (() => {
  const S = (pal, rows) => ({ pal, rows });
  const SP = {
    cat: S({ K: '#2b1b12', O: '#f4a259', D: '#d9822b', P: '#ff9aa2', W: '#fff' }, [
      '..K......K..', '.KOK....KOK.', '.KOOKKKKOOK.', '.KOOODDOOOK.', '.KOKOOOOKOK.', '.KOOOPPOOOK.', '.KWOOKKOOWK.', '..KOOOOOOK..', '..KOOOOOOKK.', '.KOOOOOOOOKO', '.KOOOOOOOOKO', '..KKKKKKKK..']),
    dog: S({ K: '#2b1b12', C: '#f1d3a5', B: '#8b5a2b', P: '#ff7a8a', W: '#fff' }, [
      '...KKKKKK...', '..KCCCCCCK..', '.KCCCCCCCCK.', 'KBKCCCCCCKBK', 'KBKCKCCKCKBK', 'KBKCCCCCCKBK', '.KBCCKKCCBK.', '..KCCCPPCK..', '..KCCCPPCK..', '.KCCWWWWCCK.', '.KCCWWWWCCK.', '..KKK..KKK..']),
    squirrel: S({ K: '#2b1b12', S: '#b9733a', C: '#f6e0b5', T: '#d18b4a', W: '#fff' }, [
      '..K..K..KKK.', '.KSKKSK.KTTK', '.KSSSSSKKTTK', '.KSKSSKSKTTK', '.KSSKKSSKTTK', '..KSSSSKKTTK', '..KSCCSKKTTK', '.KSSCCSSKTTK', '.KSSCCSSKTTK', '.KSSSSSSKTK.', '..KSSSSSKK..', '...KK..KK...']),
    chick: S({ K: '#2b1b12', Y: '#ffe066', O: '#ff9f1c', R: '#e63946' }, [
      '.....RR.....', '....KRRK....', '...KYYYYK...', '..KYYYYYYK..', '.KYYKYYKYYK.', '.KYYYOOYYYK.', '.KYYYYYYYYK.', 'KKYYYYYYYYKK', 'KYYYYYYYYYYK', '.KYYYYYYYYK.', '..KKYYYYKK..', '..OO....OO..']),
    drum: S({ K: '#2b1b12', M: '#e8892b', H: '#f7b955', W: '#fff4dc', P: '#ff9aa2' }, [
      '...KKKKKK...', '..KMMMMMMK..', '.KMHHMMMMMK.', '.KMHMMMMMMK.', '.KMMKMMKMMK.', '.KPMMMMMMPK.', '.KMMMKKMMMK.', '..KMMMMMMK..', '...KKMMKK...', '....KWWK....', '....KWWK....', '...KWKKWK...']),
    butter: [S({ K: '#2b1b12', P: '#ff7eb6', Q: '#ffd0e6' }, [
      '..K......K..', '.KPK....KPK.', 'KPPPK..KPPPK', 'KPPQPKKPQPPK', 'KPQQPKKPQQPK', 'KPPPPKKPPPPK', '.KPPPKKPPPK.', '..KPPKKPPK..', '.KPPPKKPPPK.', '.KPQPKKPQPK.', '..KKK..KKK..', '............']),
      S({ K: '#2b1b12', P: '#ff7eb6', Q: '#ffd0e6' }, [
        '....K..K....', '...KPKKPK...', '..KPPKKPPK..', '..KPQKKQPK..', '..KPPKKPPK..', '..KPPKKPPK..', '...KPKKPK...', '...KPKKPK...', '..KPPKKPPK..', '..KPQKKQPK..', '...KK..KK...', '............'])],
    heart: S({ K: '#2b1b12', R: '#ff4d6d', L: '#ff8fa3', P: '#ffc2d1' }, [
      '..KKK..KKK..', '.KRRRKKRRRK.', 'KRLLRRRRRRRK', 'KRLRRRRRRRRK', 'KRRRKRRKRRRK', 'KRRRRRRRRRRK', 'KRPRRKKRRPRK', '.KRRRRRRRRK.', '..KRRRRRRK..', '...KRRRRK...', '....KRRK....', '.....KK.....']),
    bunny: S({ K: '#2b1b12', W: '#fff', P: '#ffb3c7' }, [
      '..KK....KK..', '.KWPK..KPWK.', '.KWPK..KPWK.', '.KWWKKKKWWK.', '..KWWWWWWK..', '.KWWKWWKWWK.', '.KWWWPPWWWK.', '.KWWWKKWWWK.', '..KWWWWWWK..', '..KWWWWWWKK.', '..KWWWWWWKK.', '...KK..KK...']),
    bear: S({ K: '#2b1b12', B: '#a9713d', C: '#f3dcb8', P: '#ff9aa2' }, [
      '.KK......KK.', 'KBBKKKKKKBBK', 'KBBBBBBBBBBK', '.KBBBBBBBBK.', '.KBKBBBBKBK.', '.KBBCCCCBBK.', '.KBBCKKCBBK.', '..KBBCCBBK..', '..KBBBBBBK..', '.KBBBBBBBBK.', '.KBBBPPBBBK.', '..KKK..KKK..']),
    peng: S({ K: '#2b1b12', N: '#2f3e56', W: '#fff', O: '#ff9f1c' }, [
      '...KKKKKK...', '..KNNNNNNK..', '.KNNNNNNNNK.', '.KNWWNNWWNK.', '.KNWKWWKWNK.', '.KNNWOOWNNK.', '.KNNWWWWNNK.', 'KNKNWWWWNKNK', 'KNKNWWWWNKNK', '.KKNWWWWNKK.', '..KNNNNNNK..', '..OOO..OOO..']),
    ham: S({ K: '#2b1b12', C: '#f7e1bf', O: '#e8a24b', P: '#ff9aa2' }, [
      '..KK....KK..', '.KPPK..KPPK.', '.KOOKKKKOOK.', 'KOOOOOOOOOOK', 'KOOCCOOCCOOK', 'KOCKCCCCKCOK', 'KOCCCKKCCCOK', 'KPCCCCCCCCPK', '.KCCCCCCCCK.', '.KCCCCCCCCK.', '..KCCCCCCK..', '...KK..KK...']),
    duck: S({ K: '#2b1b12', Y: '#ffe066', O: '#ff9f1c', W: '#fff7c9' }, [
      '....KKKK....', '...KYYYYK...', '..KYYYYYYK..', '..KYKYYKYK..', '..KYYYYYYK..', '..KYOOOOYK..', '...KOOOOK...', '.KKYYYYYYKK.', 'KYYWWYYYYYYK', 'KYYYWYYYYYYK', '.KKYYYYYYKK.', '..OO....OO..']),
    // ---- 한정판 (뽑기·선생님 선물) ----
    gold: S({ K: '#5a3b00', Y: '#ffd23f', L: '#fff2a8', O: '#ff9f1c', R: '#e63946', S: '#fff' }, [
      'S....RR....S', '....KRRK....', '..SKYYYYKS..', '..KYLLYYYK..', '.KYYKYYKYYK.', '.KYYYOOYYYK.', 'SKYYYYYYYYKS', 'KKYLYYYYYYKK', 'KYYYYYYYYYYK', '.KYYYYYYYYK.', '..KKYYYYKK..', '..OO....OO..']),
    unicorn: S({ K: '#2b1b12', W: '#fff', Y: '#ffd23f', P: '#ff7eb6', B: '#7ad7f0', V: '#c77dff', G: '#9be28f' }, [
      '.....Y......', '....KYK.....', '..KKWYWKK...', '.KWWWWWWWK..', 'KPWKWWKWWWK.', 'KPWWWWWWWWK.', 'KBWWWPPWWWK.', 'KBWWWWWWWK..', '.KVWWWWWWK..', '.KGWWWWWWK..', '..KWWKKWWK..', '..KK....KK..']),
    dragon: S({ K: '#1f2d1f', G: '#6bcb77', D: '#3f9d52', Y: '#ffe066', R: '#ff6b6b', W: '#fff' }, [
      '.KY......YK.', '.KGK....KGK.', '.KGGKKKKGGK.', 'KGGGGGGGGGGK', 'KGWKGGGGWKGK', 'KGGGGGGGGGGK', 'KGGGRRRRGGGK', '.KGGGGGGGGK.', 'KDKGYYYYGKDK', 'KDDKYYYYKDDK', '.KDDKGGKDDK.', '..KK....KK..']),
    star: S({ K: '#7a5a00', Y: '#ffe066', L: '#fff7c2', P: '#ff9aa2' }, [
      '.....KK.....', '....KYYK....', '....KYYK....', 'KKKKKYYKKKKK', 'KYYYYYYYYYYK', '.KYYKYYKYYK.', '..KYYYYYYK..', '..KYPYYPYK..', '..KYYKKYYK..', '.KYYYKKYYYK.', '.KYYK..KYYK.', '..KK....KK..'])
  };
  // ---- 반짝반짝 화려한 펫 (뽑기 전용) : 기본 모양에 색을 바꾸고 반짝이/무지개 효과를 더해요 ----
  const V = (base, pal, fx) => { const b = SP[base]; return Array.isArray(b) ? b.map(f => Object.assign(S(pal, f.rows), { fx })) : Object.assign(S(pal, b.rows), { fx }); };
  SP.rainbowcat = V('cat', { K: '#2b1b12', O: '#ff6b6b', D: '#ffd93d', P: '#ff9aa2', W: '#fff' }, { rainbow: 1, c: '#ffffff' });
  SP.galaxycat = V('cat', { K: '#0d0b2b', O: '#3b2a8c', D: '#6a4be0', P: '#ff7eb6', W: '#fff6a8' }, { c: '#fff6a8' });
  SP.diamondbunny = V('bunny', { K: '#1d4f6e', W: '#e8fbff', P: '#8fe3ff' }, { c: '#ffffff' });
  SP.crystaldog = V('dog', { K: '#2a1a5e', C: '#d7c2ff', B: '#8e5cf0', P: '#ff7ad9', W: '#fff' }, { c: '#f3e8ff' });
  SP.phoenix = V('chick', { K: '#4a1200', Y: '#ff7b1c', O: '#ffd23f', R: '#ff3b1f' }, { c: '#ffe08a' });
  SP.angelheart = V('heart', { K: '#8a6aa0', R: '#ffffff', L: '#ffe3f0', P: '#ffd23f' }, { c: '#ffe9a0' });
  SP.goldendrum = V('drum', { K: '#5a3b00', M: '#ffc928', H: '#fff2a8', W: '#fffbe0', P: '#ff9f1c' }, { c: '#fffbd0' });
  SP.rainbowbutter = V('butter', { K: '#2b1b12', P: '#ff7eb6', Q: '#ffd0e6' }, { rainbow: 1, c: '#ffffff' });
  // ---- 1개 한정 펫 (뽑기 전용·한 명이 뽑으면 품절) ----
  SP.pig = S({ K: '#2b1b12', P: '#ffb3c7', D: '#ff8fab' }, ['..KK....KK..', '.KPPK..KPPK.', '.KPPKKKKPPK.', 'KPPPPPPPPPPK', 'KPPKPPPPKPPK', 'KPPPPPPPPPPK', 'KPPDDDDDDPPK', 'KPPDKDDKDPPK', '.KPPDDDDPPK.', '.KPPPPPPPPK.', '..KPPPPPPK..', '...KK..KK...']);
  SP.sheep = S({ K: '#2b1b12', W: '#f5f5f5', F: '#f1d9b8' }, ['..KKKKKKKK..', '.KWWWWWWWWK.', 'KWWKKKKKKWWK', 'KWKFFFFFFKWK', 'KWKFKFFKFKWK', 'KWKFFFFFFKWK', 'KWKFFKKFFKWK', '.KWKFFFFKWK.', '.KWWKKKKWWK.', '.KWWWWWWWWK.', '..KWWWWWWK..', '..KK....KK..']);
  const TIGER = ['.KK......KK.', 'KOOK....KOOK', 'KOOOKKKKOOOK', 'KODOODDOODOK', 'KOOKOOOOKOOK', 'KDOOOPPOOODK', '.KOOOKKOOOK.', '..KOODDOOK..', '.KOOOOOOOOK.', '.KDOOOOOODK.', '.KOOOOOOOOK.', '..KKKKKKKK..'];
  SP.whitetiger = Object.assign(S({ K: '#1a1f33', O: '#f4f7fb', D: '#2f3e66', P: '#ff8fa3' }, TIGER), { fx: { c: '#bfe8ff' } });
  SP.kumiho = Object.assign(S({ K: '#4a2200', O: '#ff9f43', W: '#fff' }, ['..KK....KK..', '.KOOK..KOOK.', '.KOOOKKOOOK.', '.KOOOOOOOOK.', '.KOKOOOOKOK.', '.KOWWOOWWOK.', '..KWWKKWWK..', '...KWWWWK...', 'KK.KOOOOK.KK', 'KWKOOWWOOKWK', 'KWOKOOOOKOWK', '.KK.KKKK.KK.']), { fx: { c: '#bfe8ff' } });
  SP.legenddragon = V('dragon', { K: '#3a0b0b', G: '#d62839', D: '#8d0f1f', Y: '#ffd23f', R: '#ff9f1c', W: '#fff' }, { c: '#ffe08a' });
  SP.redsheep = Object.assign(S({ K: '#2b1b12', W: '#e63946', F: '#ffe0c2' }, SP.sheep.rows), { fx: { c: '#ffd0d0' } });
  SP.goldpig = V('pig', { K: '#5a3b00', P: '#ffd23f', D: '#ff9f1c' }, { c: '#fffbd0' });
  SP.rainbowpig = V('pig', { K: '#2b1b12', P: '#ffb3c7', D: '#ff8fab' }, { rainbow: 1, c: '#ffffff' });
  SP.rainbowham = V('ham', { K: '#2b1b12', C: '#f7e1bf', O: '#e8a24b', P: '#ff9aa2' }, { rainbow: 1, c: '#ffffff' });
  for (const k in SP) [].concat(SP[k]).forEach(sp => sp.rows.forEach((r, i) => { if (r.length !== 12) console.warn('pet row len', k, i, r.length); }));
  const SPK = [[-1.5, 1], [12.5, 0], [-0.5, 9.5], [12, 8.5], [5, -2.5], [13.5, 4.5], [6, 12.5]];
  function draw(ctx, id, x, y, s, t) {
    let sp = SP[id]; if (!sp) return; if (Array.isArray(sp)) sp = sp[((t || 0) * 4 | 0) % 2];
    const T = t || 0, bob = Math.round(Math.abs(Math.sin(T * 5)) * s * .6), fx = sp.fx;
    sp.rows.forEach((row, j) => { for (let i = 0; i < 12; i++) { const ch = row[i]; if (ch === '.') continue;
      ctx.fillStyle = fx && fx.rainbow && ch !== 'K' && ch !== 'W' ? 'hsl(' + ((i * 26 + j * 19 + T * 220) % 360 | 0) + ',95%,62%)' : (sp.pal[ch] || '#000');
      ctx.fillRect(Math.round(x + i * s), Math.round(y + j * s - bob), s, s); } });
    if (fx) { ctx.fillStyle = fx.c || '#fff'; SPK.forEach((p, k) => { const ph = Math.sin(T * 5 + k * 1.9); if (ph < .25) return; const u = Math.max(1, Math.round(s * (ph > .75 ? 1 : .6))), cx = Math.round(x + p[0] * s), cy = Math.round(y + p[1] * s - bob * .5);
      ctx.fillRect(cx, cy, u, u); ctx.fillRect(cx - u, cy, u, u); ctx.fillRect(cx + u, cy, u, u); ctx.fillRect(cx, cy - u, u, u); ctx.fillRect(cx, cy + u, u, u); }); }
  }
  return { draw, ids: Object.keys(SP) };
})();

// ---- 칭호 ----
const Titles = (() => {
  const RC = { N: ['#5a3320', '#fff4dc'], R: ['#1c5fd1', '#dbeaff'], SR: ['#7b2ff7', '#efe0ff'], L: ['#b8860b', '#fff1b8'], U: ['#fff', '#d6246e'] };
  const get = id => { return typeof Shop !== 'undefined' ? Shop.find(id, 'title') || null : null; };
  const html = id => { const t = get(id); if (!t) return ''; const c = RC[t.rare] || RC.N; const bg = t.rare === 'U' ? 'linear-gradient(90deg,#ff5fa2,#ffb703,#6a5cff)' : c[1], bd = t.rare === 'U' ? '#5a3320' : c[0], ts = t.rare === 'U' ? 'text-shadow:0 1px 0 #5a3320,1px 0 0 #5a3320;' : ''; return `<span class="ttl" style="display:inline-block;background:${bg};${ts}color:${c[0]};border:2px solid ${bd};border-radius:10px;padding:0 7px;font-size:.8em;line-height:1.35;white-space:nowrap">${t.name}</span>`; };
  const color = id => { const t = get(id); return t ? (RC[t.rare] || RC.N)[0] : '#5a3320'; };
  return { get, html, color, RC };
})();

// ---- 상점 목록 : cat = pet / title / hat / cost / wall / floor / decoW / decoL / decoR ----
// price = 코인 값, price null = 상점엔 없고 뽑기나 선생님 선물로만 얻어요 (limited)
const Shop = (() => {
  const L = [];
  const add = (cat, id, name, price, rare = 'N', extra = {}) => L.push(Object.assign({ cat, id, name, price, rare }, extra));
  // 펫
  [['cat', '고양이', 60], ['dog', '강아지', 60], ['squirrel', '다람쥐', 70], ['chick', '병아리', 50], ['drum', '치킨 마스코트', 90, 'R'], ['butter', '나비', 80, 'R'], ['heart', '하트', 70, 'R'], ['bunny', '토끼', 70], ['bear', '곰돌이', 70], ['peng', '펭귄', 90, 'R'], ['ham', '햄스터', 60], ['duck', '오리', 50]]
    .forEach(([id, n, p, r]) => add('pet', id, n, p, r || 'N'));
  add('pet', 'gold', '황금 병아리', null, 'L', { limited: true }); add('pet', 'unicorn', '유니콘', null, 'SR', { limited: true });
  add('pet', 'dragon', '아기 용', null, 'SR', { limited: true }); add('pet', 'star', '별님', null, 'SR', { limited: true });
  [['rainbowbutter', '무지개 나비', 'R'], ['rainbowcat', '무지개 고양이', 'SR'], ['diamondbunny', '다이아 토끼', 'SR'], ['crystaldog', '크리스탈 강아지', 'SR'], ['angelheart', '천사 하트', 'SR'], ['galaxycat', '은하 고양이', 'L'], ['phoenix', '불사조 병아리', 'L'], ['goldendrum', '황금 치킨', 'L']]
    .forEach(([id, n, r]) => add('pet', id, n, null, r, { limited: true, shiny: true }));
  // 모자
  [['chef', '요리사 모자', 40], ['crown', '왕관', 120, 'SR'], ['party', '생일 고깔', 40], ['wizard', '마법사 모자', 80, 'R'], ['cat', '고양이 머리띠', 60], ['bunny', '토끼 귀', 60], ['halo', '천사 링', 90, 'R'], ['flower', '꽃 화관', 50], ['phones', '헤드폰', 70]]
    .forEach(([id, n, p, r]) => add('hat', id, n, p, r || 'N'));
  // 의상
  [['chefcoat', '요리사복', 100], ['pajama', '잠옷', 80], ['hanbok', '한복', 120, 'R'], ['dino', '공룡 옷', 120, 'R'], ['hero', '히어로 망토', 150, 'SR'], ['chicken', '치킨 의상', 130, 'R'], ['wizard', '마법사 로브', 140, 'R'], ['jersey', '농구 유니폼', 100], ['uniform', '교복', 90], ['astro', '우주복', 160, 'SR']]
    .forEach(([id, n, p, r]) => add('cost', id, n, p, r || 'N'));
  // 칭호
  [['t_attend', '오늘도 출석!', 20], ['t_hungry', '치킨 먹고 싶다', 30], ['t_runner', '달리기 요정', 50], ['t_detect', '숨은그림 탐정', 50], ['t_cook', '요리 천재', 50], ['t_main', '내가 주인공', 60, 'R'], ['t_mom', '엄마 잔소리 회피 달인', 70, 'R'],
    ['t_speed', '순발력 대장', 80, 'R'], ['t_ace', '양념반 에이스', 90, 'R'], ['t_king', '게임 절대 강자', 150, 'SR'], ['t_legend', '전설의 치킨왕', 200, 'SR']]
    .forEach(([id, n, p, r]) => add('title', id, n, p, r || 'N'));
  add('title', 't_treasure', '선생님의 보물 1호', null, 'L', { limited: true, tag: '한정판' }); add('title', 't_mvp', '우리 반 MVP', null, 'L', { limited: true, tag: '한정판' });
  add('title', 't_golden', '황금 젓가락', null, 'SR', { limited: true });
  [['t_pet', '선생님의 애제자', 'R'], ['t_pride', '선생님의 자랑', 'R'], ['t_vitamin', '선생님의 웃음 비타민', 'R'], ['t_chicken', '선생님 몰래 치킨 먹는 중', 'R'],
   ['t_fav', '선생님의 최애', 'SR'], ['t_secret', '선생님의 비밀 병기', 'SR'], ['t_hero', '선생님의 영웅', 'SR'], ['t_happy', '선생님의 행복', 'SR'],
   ['t_zero', '선생님이 제일 아끼는 제자', 'L'], ['t_only', '선생님의 하나뿐인 보물', 'L']]
    .forEach(([id, n, r]) => add('title', id, n, null, r, { limited: true, tag: '한정판' }));
  // ---- 머리 모양 (cfg.hairX) ----
  [['bob', '단발머리', 60], ['ponytail', '하나로 묶은 머리', 60], ['twin', '양갈래 묶음', 70], ['bun', '똥머리', 60], ['perm', '뽀글 파마', 90, 'R'], ['wave', '긴 웨이브 머리', 80], ['pompa', '앞머리 올림', 70], ['braid', '땋은 머리', 80, 'R']]
    .forEach(([id, n, p, r]) => add('hair', id, n, p, r || 'N'));
  add('hair', 'rainbowhair', '무지개 머리', null, 'SR', { limited: true, shiny: true }); add('hair', 'silverstar', '별빛 은발', null, 'L', { limited: true, shiny: true });
  // ---- 새 의상 ----
  [['xmascape', '크리스마스 망토', 140, 'R', 'xmas'], ['santa', '산타 옷', 160, 'R'], ['class32', '3학년 2반 옷', 100, 'R']].forEach(([id, n, p, r]) => add('cost', id, n, p, r));
  [['momskin', '엄마 스킨 (뽀글머리 엄마)', 'SR'], ['goldsuit', '황금 옷', 'L'], ['angelrobe', '천사 옷', 'SR'], ['allblack', '올블랙 수상한 옷', 'SR']].forEach(([id, n, r]) => add('cost', id, n, null, r, { limited: true, shiny: true }));
  // ---- 뽑기 전용 모자 ----
  [['goldcrown', '황금 왕관', 'L'], ['tiara', '다이아 티아라', 'SR'], ['flame', '불꽃 머리띠', 'SR'], ['galaxyhat', '은하 마법사 모자', 'SR'], ['rainbowbow', '무지개 리본', 'R']].forEach(([id, n, r]) => add('hat', id, n, null, r, { limited: true, shiny: true }));
  // ---- ★ 1개 한정 (한 명이 뽑으면 품절!) ----
  [['kumiho', '구미호'], ['whitetiger', '백호'], ['legenddragon', '전설의 드래곤'], ['redsheep', '붉은 양'], ['goldpig', '황금 돼지'], ['rainbowham', '무지개 햄스터'], ['rainbowpig', '무지개 돼지']]
    .forEach(([id, n]) => add('pet', id, n, null, 'U', { limited: true, unique: true, shiny: true }));
  [['t_kingdraw', '뽑기의 왕'], ['t_princess', '3학년 2반 공주'], ['t_darling', '선생님의 사랑둥이'], ['t_ruler', '3학년 2반 지배자'], ['t_chickeni', '나는야 치킨이'], ['t_jjikini', '나는야 찌킨이'], ['t_2027', '2027년']]
    .forEach(([id, n]) => add('title', id, n, null, 'U', { limited: true, unique: true, tag: '1개 한정' }));
  // 방
  [['w_blue', '하늘색 물방울 벽지', 40], ['w_pink', '분홍 하트 벽지', 40], ['w_green', '초록 줄무늬 벽지', 40], ['w_night', '별밤 벽지', 80, 'R']].forEach(([id, n, p, r]) => add('wall', id, n, p, r || 'N'));
  [['f_check', '체크 타일 바닥', 40], ['f_grass', '잔디 바닥', 50], ['f_rug', '분홍 카펫', 60]].forEach(([id, n, p, r]) => add('floor', id, n, p, r || 'N'));
  [['dw_window', '창문', 50], ['dw_clock', '벽시계', 40], ['dw_frame', '액자', 40], ['dw_mobile', '별 모빌', 60], ['dw_poster', '치킨 포스터', 70, 'R']].forEach(([id, n, p, r]) => add('decoW', id, n, p, r || 'N'));
  add('decoW', 'dw_neon', '네온 사인', null, 'SR', { limited: true });
  [['dl_bed', '침대', 120], ['dl_shelf', '책장', 100], ['dl_plant', '화분', 50], ['dl_tv', '게임기 TV', 150, 'R']].forEach(([id, n, p, r]) => add('decoL', id, n, p, r || 'N'));
  [['dr_desk', '책상과 컴퓨터', 120], ['dr_vend', '치킨 자판기', 160, 'R'], ['dr_piano', '피아노', 180, 'R'], ['dr_tank', '어항', 90]].forEach(([id, n, p, r]) => add('decoR', id, n, p, r || 'N'));
  const CATS = [['pet', '🐾 펫'], ['hair', '💇 머리'], ['hat', '👑 모자'], ['cost', '👕 의상'], ['title', '🏷 칭호'], ['wall', '🧱 벽지'], ['floor', '🟫 바닥'], ['decoW', '🖼 벽 장식'], ['decoL', '🛏 왼쪽 가구'], ['decoR', '🖥 오른쪽 가구']];
  const find = (id, cat) => L.find(x => x.id === id && (!cat || x.cat === cat)), list = cat => L.filter(x => x.cat === cat);
  Object.assign(find, { all: L, CATS, list, find, byCat: cat => list(cat) });
  return find;
})();

// =====================================================================
//  계정 · 코인 (이름 + 숫자 4자리 비밀번호)
//  Firebase 방식이면 players/<이름> 에 저장돼서 어느 기기에서든 이어져요. 아니면 이 기기에만 저장돼요.
// =====================================================================
const Acct = (() => {
  const LK = 'ybg_acct';
  const DEF_RULES = { runner: { div: 10, max: 30 }, hidden: { div: 10, max: 30 }, cook: { div: 12, max: 30 }, fruitbell: { div: 5, max: 30 }, schoolescape: { div: 8, max: 30 }, mole: { div: 12, max: 30 }, chickensneak: { div: 10, max: 30 }, watermelon: { div: 40, max: 30 }, racing: { div: 10, max: 30 }, tensec: { div: 10, max: 30 } };
  const DEF_DAILY = 0, DEF_GACHA = 50; // 하루 최대 코인: 0 = 제한 없음
  const GACHA = { rate: { R: 74, SR: 20, L: 5, U: 1 }, refund: { R: 15, SR: 35, L: 70, U: 0 } }; // 뽑기 확률(%)과 겹쳤을 때 돌려주는 코인
  const remote = () => typeof Net !== 'undefined' && Net.mode() === 'firebase';
  const nameKey = n => encodeURIComponent(String(n)).replace(/\./g, '%2E');
  const pad = n => String(n).padStart(2, '0');
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const withTO = (p, ms = 9000) => Promise.race([p, new Promise((_, ng) => setTimeout(() => ng(new Error('timeout')), ms))]);
  const ownKey = (cat, id) => cat + ':' + id;
  const ROOM_CATS = ['wall', 'floor', 'decoW', 'decoL', 'decoR'], CFG_CATS = { pet: 'pet', title: 'title', hat: 'hat', cost: 'cost', hair: 'hairX' };
  let cache = null, rulesP = null;
  try { cache = JSON.parse(localStorage.getItem(LK)); } catch (e) { cache = null; }
  const saveCache = () => { try { localStorage.setItem(LK, JSON.stringify(cache)); } catch (e) {} };
  async function hash(name, pin) {
    const t = 'ybg|' + name + '|' + pin;
    try { if (crypto && crypto.subtle) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } } catch (e) {}
    let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return 'x' + (h >>> 0).toString(16);
  }
  const dbRef = async path => (await withTO(Net.db(), 10000)).ref(path);
  async function tx(ref, fn) {
    try { await withTO(ref.once('value'), 6000); } catch (e) {} // 여러 기기가 동시에 써도 안전하게 고쳐 쓰기. 돌려주는 값 = 마지막에 반영된 새 값 (취소되면 null)
    const res = await withTO(new Promise((ok, ng) => { let out = null; ref.transaction(cur => { out = fn(cur); return out === null ? undefined : out; }, (err, c) => err ? ng(err) : ok(c ? out : null), false); }));
    if (res) return res;
    // 진짜 서버가 transaction 을 취소했을 때를 대비한 예비 방법: 읽고 → 계산하고 → 쓰기
    const cur = (await withTO(ref.once('value'), 6000)).val(), out2 = fn(cur); if (out2 === null) return null;
    await withTO(ref.set(out2), 8000); return out2;
  }
  const COIN = "<img alt='코인' style='width:1.05em;height:1.05em;vertical-align:-.15em;image-rendering:pixelated' src=\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12' shape-rendering='crispEdges'><path fill='%235a3320' d='M4 0h4v1h2v1h1v2h1v4h-1v2h-1v1H8v1H4v-1H2v-1H1V8H0V4h1V2h1V1h2z'/><path fill='%23ffc928' d='M4 1h4v1h2v2h1v4h-1v2H8v1H4v-1H2V8H1V4h1V2h2z'/><path fill='%23fff1a0' d='M4 2h2v1H4v1H3V3h1zM3 5h1v3H3z'/><path fill='%23d99a00' d='M5 4h2v1H6v2h1v1H5z'/></svg>\">";
  const me = () => cache && cache.name ? cache : null;
  const profile = () => Avatar.load();
  function setProfile(name, cfg, pinh) { Avatar.save({ name, cfg, pinh }); }
  function toast(html, ms = 3600) {
    try {
      let t = document.getElementById('ybg-toast');
      if (!t) { t = document.createElement('div'); t.id = 'ybg-toast'; t.style.cssText = "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:99999;background:#fff4dc;color:#5a3320;border:4px solid #5a3320;border-radius:14px;box-shadow:0 5px 0 #5a3320;padding:8px 16px;font:20px 'MyFont',sans-serif;text-align:center;max-width:92vw;transition:opacity .4s;pointer-events:none"; document.body.appendChild(t); }
      t.innerHTML = html; t.style.opacity = 1; clearTimeout(t._h); t._h = setTimeout(() => { t.style.opacity = 0; }, ms);
    } catch (e) {}
  }
  function loadRules() {
    if (rulesP) return rulesP;
    rulesP = (async () => { const def = { rules: DEF_RULES, daily: DEF_DAILY, gacha: DEF_GACHA }; if (!remote()) return def;
      try { const snap = await withTO((await dbRef('config/coin')).once('value'), 6000), v = snap.val() || {}; return { rules: Object.assign({}, DEF_RULES, v.rules || {}), daily: +v.dailyCap > 0 ? +v.dailyCap : DEF_DAILY, gacha: +v.gacha > 0 ? +v.gacha : DEF_GACHA }; } catch (e) { return def; } })();
    return rulesP;
  }
  // 이름 + 비밀번호로 들어가기(없으면 새로 만들기). cfg = 새 계정이면 쓸 캐릭터 모양
  async function enter(name, pin, cfg) {
    name = String(name || '').trim(); pin = String(pin || '');
    if (!name) return { ok: false, err: '이름을 적어주세요!' };
    if (!/^\d{4}$/.test(pin)) return { ok: false, err: '비밀번호는 숫자 4자리예요!' };
    const pinh = await hash(name, pin);
    if (remote()) {
      let ref, snap; try { ref = await dbRef('players/' + nameKey(name)); snap = await withTO(ref.once('value')); } catch (e) { return { ok: false, err: '서버에 연결하지 못했어요. 인터넷을 확인해요.' }; }
      const rec = snap.val();
      if (!rec) { const n = { name, pinh, coins: 0, owned: {}, room: {}, cfg: cfg || Avatar.defaults(), day: '', dayCoins: 0, created: Date.now() };
        try { await withTO(ref.set(n)); } catch (e) { return { ok: false, err: '저장하지 못했어요. 선생님께 알려주세요. (Firebase 규칙 확인)' }; }
        cache = { name, pinh, coins: 0, owned: {}, room: {}, day: '', dayCoins: 0 }; saveCache(); setProfile(name, n.cfg, pinh); return { ok: true, isNew: true, cfg: n.cfg }; }
      if (rec.pinh && rec.pinh !== pinh) return { ok: false, err: '비밀번호가 달라요. 다시 확인해요!' };
      if (!rec.pinh) { try { await withTO(ref.update({ pinh })); } catch (e) {} }
      const c = Object.assign(Avatar.defaults(), rec.cfg || cfg || {});
      cache = { name, pinh, coins: rec.coins || 0, owned: rec.owned || {}, room: rec.room || {}, day: rec.day || '', dayCoins: rec.dayCoins || 0 }; saveCache(); setProfile(name, c, pinh);
      return { ok: true, isNew: false, cfg: c };
    }
    // 이 기기에만 저장하는 방식
    if (cache && cache.name === name) { if (cache.pinh !== pinh) return { ok: false, err: '비밀번호가 달라요. 다시 확인해요!' }; const p = profile(); const c = Object.assign(Avatar.defaults(), (p && p.name === name ? p.cfg : cfg) || {}); setProfile(name, c, pinh); return { ok: true, isNew: false, cfg: c }; }
    cache = { name, pinh, coins: 0, owned: {}, room: {}, day: '', dayCoins: 0 }; saveCache(); setProfile(name, cfg || Avatar.defaults(), pinh); return { ok: true, isNew: true, cfg: cfg || Avatar.defaults() };
  }
  // 서버에서 최신 코인·보관함을 받아와요 (없어졌으면 gone)
  async function refresh() {
    if (!me()) return null; if (!remote()) return cache;
    try { const ref = await dbRef('players/' + nameKey(cache.name)), rec = (await withTO(ref.once('value'))).val();
      if (!rec) return { gone: true };
      cache = { name: cache.name, pinh: cache.pinh, coins: rec.coins || 0, owned: rec.owned || {}, room: rec.room || {}, day: rec.day || '', dayCoins: rec.dayCoins || 0 }; saveCache();
      if (rec.cfg) { const p = profile(); if (p && p.name === cache.name) setProfile(p.name, Object.assign(Avatar.defaults(), rec.cfg), cache.pinh); }
      return cache; } catch (e) { return cache; }
  }
  // 게임이 끝났을 때 코인 받기. 점수에 비례, 한 판 최대·하루 최대 있음
  async function award(gid, score) {
    if (!me()) return null; const R = await loadRules(), rule = R.rules[gid] || { div: 10, max: 30 };
    const want = score > 0 ? Math.max(1, Math.min(rule.max, Math.floor(score / rule.div))) : 0; if (!want) return { got: 0, want: 0, total: cache.coins, daily: R.daily, dayCoins: cache.dayCoins };
    let got = 0; const step = rec => { const r = Object.assign({}, rec), t = today(); if (r.day !== t) { r.day = t; r.dayCoins = 0; } const room = R.daily > 0 ? Math.max(0, R.daily - (r.dayCoins || 0)) : 1e9; got = Math.min(want, room); r.coins = (r.coins || 0) + got; r.dayCoins = (r.dayCoins || 0) + got; return r; };
    let r;
    if (remote()) { try { const ref = await dbRef('players/' + nameKey(cache.name)); const out = await tx(ref, cur => cur ? step(cur) : null); if (!out) return null; r = out; } catch (e) { return null; } }
    else r = step(cache);
    cache = { name: cache.name, pinh: cache.pinh, coins: r.coins, owned: r.owned || cache.owned || {}, room: r.room || cache.room || {}, day: r.day, dayCoins: r.dayCoins }; saveCache();
    return { got, want, total: cache.coins, daily: R.daily, dayCoins: cache.dayCoins };
  }
  async function reward(gid, score, el) { // 끝 화면에서: 코인 알림 + (el 이 있으면) 그 자리에 글씨 쓰기
    let r; try { r = await award(gid, score); } catch (e) { r = null; }
    if (!r) { if (score > 0) toast(me() ? '코인을 저장하지 못했어요 😢 인터넷을 확인하고 선생님께 알려주세요!' : '로그인하면 코인을 모을 수 있어요! 홈에서 이름과 비밀번호를 정해요 🔑', 6000); return null; }
    const txt = r.got > 0 ? `${COIN} 코인 +${r.got}!${r.got < r.want ? ' (오늘 한도에 가까워요)' : ''} · 내 코인 ${r.total}` : (r.want > 0 ? `${COIN} 오늘 얻을 수 있는 코인을 다 모았어요! (${r.dayCoins}/${r.daily})` : '');
    if (txt) { toast(txt, 5000); if (el) el.innerHTML = txt; } return r;
  }
  const owns = (cat, id) => !!(cache && cache.owned && cache.owned[ownKey(cat, id)]);
  async function buy(cat, id) {
    const it = Shop.find(id, cat); if (!me() || !it || it.price == null) return { ok: false, err: '살 수 없는 물건이에요.' };
    const key = ownKey(cat, id); if (owns(cat, id)) return { ok: false, err: '이미 가지고 있어요!' };
    const step = rec => { if (!rec) return null; if (rec.owned && rec.owned[key]) return null; if ((rec.coins || 0) < it.price) return null; const r = Object.assign({}, rec); r.coins = rec.coins - it.price; r.owned = Object.assign({}, rec.owned || {}); r.owned[key] = 1; return r; };
    let r;
    if (remote()) { try { const ref = await dbRef('players/' + nameKey(cache.name)); r = await tx(ref, step); } catch (e) { return { ok: false, err: '서버에 연결하지 못했어요.' }; } if (!r) { await refresh(); return { ok: false, err: cache.coins < it.price ? '코인이 모자라요!' : '이미 가지고 있어요!' }; } }
    else { r = step(cache); if (!r) return { ok: false, err: '코인이 모자라요!' }; }
    cache = Object.assign({}, cache, { coins: r.coins, owned: r.owned }); saveCache(); return { ok: true, coins: cache.coins };
  }
  // 입기/쓰기/꾸미기. id 가 null 이면 벗기
  // 랜덤 뽑기: 한정판 중에서 확률대로 하나. 겹치면 코인을 일부 돌려줘요. ★ 1개 한정(unique)은 한 명이 뽑으면 품절 (config/unique/…)
  const gachaPool = () => Shop.all.filter(x => x.limited);
  const ukey = (cat, id) => cat + '_' + id;
  async function uniqueMap() { if (!remote()) return null; try { const ref = await dbRef('config/unique'); return (await withTO(ref.once('value'), 7000)).val() || {}; } catch (e) { return null; } }
  function gachaRoll(taken) { // taken = 이미 주인이 있는 1개 한정 목록 (null 이면 1개 한정은 안 나와요)
    const rt = GACHA.rate, uniq = taken ? gachaPool().filter(x => x.unique && !taken[ukey(x.cat, x.id)]) : [], norm = gachaPool().filter(x => !x.unique);
    const rU = uniq.length ? rt.U : 0, tot = rt.R + rt.SR + rt.L + rU; let r = Math.random() * tot, rare;
    if (r < rU) rare = 'U'; else if (r < rU + rt.L) rare = 'L'; else if (r < rU + rt.L + rt.SR) rare = 'SR'; else rare = 'R';
    const pool = rare === 'U' ? uniq : norm.filter(x => x.rare === rare), p = pool.length ? pool : norm;
    return p[Math.floor(Math.random() * p.length)];
  }
  async function gacha() {
    if (!me()) return { ok: false, err: '먼저 로그인해요!' };
    const R = await loadRules(), cost = R.gacha; if (cache.coins < cost) return { ok: false, err: '코인이 모자라요! (뽑기 ' + cost + '코인)' };
    let it = gachaRoll(await uniqueMap()), claimRef = null;
    if (it.unique) { // 1개 한정: 먼저 내 것으로 찜해요 (동시에 뽑아도 한 명만 성공)
      try { const ref = await dbRef('config/unique/' + ukey(it.cat, it.id)), got = await tx(ref, cur => cur ? null : { n: cache.name, t: Date.now() }); if (got) claimRef = ref; } catch (e) {}
      if (!claimRef) it = gachaRoll(null);
    }
    const key = ownKey(it.cat, it.id), back = GACHA.refund[it.rare] || 0; let dup = false;
    const step = rec => { if (!rec || (rec.coins || 0) < cost) return null; const r = Object.assign({}, rec); r.coins = rec.coins - cost; r.owned = Object.assign({}, rec.owned || {}); dup = !!r.owned[key];
      if (dup) r.coins += back; else r.owned[key] = 1; return r; };
    let r; try { if (remote()) { const ref = await dbRef('players/' + nameKey(cache.name)); r = await tx(ref, cur => step(cur)); } else r = step(cache); } catch (e) { if (claimRef) { try { await claimRef.remove(); } catch (e2) {} } return { ok: false, err: '서버에 연결하지 못했어요. 다시 해 봐요!' }; }
    if (!r) { if (claimRef) { try { await claimRef.remove(); } catch (e2) {} } return { ok: false, err: cache && cache.coins < cost ? '코인이 모자라요! (뽑기 ' + cost + '코인)' : '뽑지 못했어요. 다시 해 봐요!' }; }
    cache = { name: cache.name, pinh: cache.pinh, coins: r.coins, owned: r.owned, room: r.room || cache.room || {}, day: r.day || cache.day, dayCoins: r.dayCoins || 0 }; saveCache();
    return { ok: true, item: it, dup, back: dup ? back : 0, coins: cache.coins, cost, unique: !!it.unique };
  }
  async function equip(cat, id) {
    if (!me()) return false; const p = profile(); if (!p) return false;
    if (id && !owns(cat, id) && !(Shop.find(id, cat) || {}).free) return false;
    const cfg = Object.assign({}, p.cfg), room = Object.assign({}, cache.room || {});
    if (CFG_CATS[cat]) { if (id) cfg[CFG_CATS[cat]] = id; else delete cfg[CFG_CATS[cat]]; } else if (ROOM_CATS.includes(cat)) { if (id) room[cat] = id; else delete room[cat]; } else return false;
    setProfile(p.name, cfg, p.pinh); cache.room = room; saveCache();
    if (remote()) { try { const ref = await dbRef('players/' + nameKey(cache.name)); await withTO(ref.update({ cfg, room })); } catch (e) { return false; } }
    return true;
  }
  async function syncCfg(cfg) { // 홈에서 머리·옷 색을 바꾼 뒤
    const p = profile(); if (!p || !me()) return; setProfile(p.name, cfg, p.pinh);
    if (remote()) { try { const ref = await dbRef('players/' + nameKey(cache.name)); await withTO(ref.update({ cfg })); } catch (e) {} }
  }
  function logout() { cache = null; try { localStorage.removeItem(LK); localStorage.removeItem('ybg_profile'); } catch (e) {} }
  return { gacha, gachaPool, uniqueMap, ukey, GACHA, DEF_GACHA, COIN, remote, me, enter, refresh, award, reward, owns, buy, equip, syncCfg, logout, toast, loadRules, today, nameKey, DEF_RULES, DEF_DAILY, ownKey };
})();

/* ===== 전체 화면 버튼 (모든 게임) : 나가기 버튼 옆에 자동으로 생겨요 ===== */
(function () {
  const de = document.documentElement;
  const req = de.requestFullscreen || de.webkitRequestFullscreen, exit = document.exitFullscreen || document.webkitExitFullscreen;
  if (!req || !exit) return; // 전체 화면을 못 쓰는 기기(아이폰 등)는 버튼을 안 보여줘요
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  function init() {
    const ex = document.getElementById('exit'); if (!ex) return;
    const st = document.createElement('style');
    st.textContent = "#fsBtn{font-family:inherit;cursor:pointer;background:#fff4dc;color:#5a3320;border:3px solid #5a3320;border-radius:10px;padding:2px 10px;font-size:15px;white-space:nowrap;order:8;margin-left:auto}"
      + "a.home + #fsBtn,#fsBtn.solo{font-size:18px;border-radius:12px;padding:4px 14px;margin:10px 0 0 8px}"
      + ".exit#exit{margin-left:8px!important}"
      // 전체 화면일 때는 화면 크기에 맞게 크게
      + "html.ybg-fs main{max-width:min(98vw,calc((100vh - 140px)*1.78))!important}"
      + "html.ybg-fs #wrap{width:min(100vw,calc((100vh - 70px)*2))!important}"
      + "html.ybg-fs body{overflow-x:hidden}"
      + "html.ybg-fs .box canvas{width:min(42vw,330px)!important}";
    document.head.appendChild(st);
    const b = document.createElement('button'); b.id = 'fsBtn'; b.type = 'button'; b.tabIndex = -1;
    if (ex.classList.contains('home')) b.className = 'solo';
    if (ex.classList.contains('home')) { const w = document.createElement('div'); w.style.cssText = 'display:flex;align-items:center;justify-content:center'; ex.parentNode.insertBefore(w, ex); w.appendChild(ex); w.appendChild(b); } else ex.parentNode.insertBefore(b, ex);
    const paint = () => { const on = !!fsEl(); b.textContent = on ? '🗗 작게' : '⛶ 전체 화면'; de.classList.toggle('ybg-fs', on); setTimeout(() => window.dispatchEvent(new Event('resize')), 120); };
    b.onclick = () => { try { if (fsEl()) exit.call(document); else { const p = req.call(de); if (p && p.catch) p.catch(() => {}); } } catch (e) {} b.blur(); };
    document.addEventListener('fullscreenchange', paint); document.addEventListener('webkitfullscreenchange', paint); paint();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

/* ===== 게임 잠금: 선생님이 풀어 줄 때만 게임을 할 수 있어요 (config/lock = { until: 풀려 있는 마감 시각 }) ===== */
const Lock = (() => {
  let off = 0; const subs = [];
  const isRemote = () => typeof Acct !== 'undefined' && Acct.remote();
  const withTO = (p, ms) => Promise.race([p, new Promise((_, ng) => setTimeout(() => ng(new Error('timeout')), ms))]);
  const now = () => Date.now() + off;
  let until = null, ready = false, errored = false, cf = { on: true, start: 20, end: 6 };
  const kHour = ms => new Date(ms + 9 * 3600e3).getUTCHours(); // 한국 시간 (기기 시계 설정과 상관없이)
  const inCurfew = () => { if (!cf.on) return false; const h = kHour(now()); return cf.start > cf.end ? (h >= cf.start || h < cf.end) : (h >= cf.start && h < cf.end); };
  const toCurfew = () => { if (!cf.on || inCurfew()) return Infinity; const d = new Date(now() + 9 * 3600e3); let t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), cf.start) - 9 * 3600e3; if (t <= now()) t += 864e5; return t - now(); };
  const locked = () => !(until > now());
  async function start() {
    if (!isRemote()) { ready = true; return; }
    try { const db = await withTO(Net.db(), 9000);
      try { off = (await withTO(db.ref('.info/serverTimeOffset').once('value'), 3000)).val() || 0; } catch (e) {}
      db.ref('config/lock').on('value', snap => { const v = snap.val(); until = v && +v.until > 0 ? +v.until : 0; ready = true; errored = false; subs.forEach(f => f()); }, () => { errored = true; ready = true; subs.forEach(f => f()); });
      db.ref('config/curfew').on('value', snap => { const v = snap.val(); if (v) cf = { on: v.on !== false, start: Math.min(23, Math.max(0, +v.start >= 0 ? +v.start : 20)), end: Math.min(23, Math.max(0, +v.end >= 0 ? +v.end : 6)) }; else cf = { on: true, start: 20, end: 6 }; subs.forEach(f => f()); }, () => {});
      setInterval(() => subs.forEach(f => f()), 5000);
    } catch (e) { errored = true; ready = true; subs.forEach(f => f()); }
  }
  const sub = f => { subs.push(f); if (ready) f(); };
  const info = () => { const cur = ready && !errored && inCurfew(), l = until > now() ? until - now() : 0; return { ready, curfew: cur, curfewCfg: cf, locked: ready && !errored && (cur || locked()), errored, until, left: Math.min(l || Infinity, toCurfew()) === Infinity ? 0 : Math.min(l || Infinity, toCurfew()) }; };
  async function setCurfew(v) { const db = await withTO(Net.db(), 9000); await withTO(db.ref('config/curfew').set(v), 8000); }
  async function set(minutes) { // minutes: 0 = 잠그기, 숫자 = 그 분 동안 풀기, Infinity = 직접 잠글 때까지
    const db = await withTO(Net.db(), 9000), u = minutes > 0 ? (isFinite(minutes) ? now() + minutes * 60000 : 4102444800000) : 0;
    await withTO(db.ref('config/lock').set({ until: u }), 8000); return u;
  }
  return { start, sub, info, set, setCurfew, now };
})();
// 게임 페이지(/games/…)에서는 잠겨 있으면 화면을 덮어요. 연결이 안 되면 게임이 막히지 않게 그냥 열어 줘요.
(function () {
  if (!/\/games\//.test(location.pathname)) return;
  let ov = null, warned = false, to = null;
  const BK = 'ybg_tbypass', BYMIN = 60; // 선생님 인증하면 이 기기에서 60분 동안 잠금을 건너뛰어요 (브라우저 탭을 닫으면 사라져요)
  const bypassLeft = () => { try { return (+sessionStorage.getItem(BK) || 0) - Date.now(); } catch (e) { return 0; } };
  const stopKeys = e => { if (ov && !(e.target && e.target.id === 'ybgTpin')) { e.stopPropagation(); e.preventDefault(); } };
  ['keydown', 'keyup', 'keypress'].forEach(k => window.addEventListener(k, stopKeys, true));
  function show(msg, sub) {
    const key = msg + '|' + (sub || ''); if (ov && ov.dataset.k === key) return;
    if (!ov) { ov = document.createElement('div'); ov.style.cssText = "position:fixed;inset:0;z-index:2147483000;background:linear-gradient(#3b2a8c,#1a1244);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-family:'MyFont',sans-serif;padding:20px;gap:10px"; document.body.appendChild(ov); }
    ov.dataset.k = key; ov.innerHTML = "<div style='font-size:90px;line-height:1'>" + (sub ? '🔒' : '⏳') + "</div><div style='font-size:34px'>" + msg + "</div>" + (sub ? "<div style='font-size:20px;opacity:.9'>" + sub + "</div><a href='../../index.html' style='margin-top:14px;background:#ffd23f;color:#5a3320;border:4px solid #5a3320;border-radius:14px;padding:6px 22px;text-decoration:none;font-size:22px'>🏠 홈으로</a>" +
      "<div style='margin-top:22px;font-size:16px;opacity:.85'>👩‍🏫 선생님이라면?</div><div style='display:flex;gap:6px;align-items:center'><input id='ybgTpin' type='password' placeholder='선생님 비밀번호' autocomplete='off' style='font-family:inherit;font-size:18px;padding:4px 10px;border-radius:10px;border:3px solid #5a3320;width:170px'><button id='ybgTok' style='font-family:inherit;font-size:18px;background:#3fb97a;color:#fff;border:3px solid #5a3320;border-radius:10px;padding:4px 12px;cursor:pointer'>인증</button></div><div id='ybgTmsg' style='min-height:22px;font-size:16px;color:#ffd23f'></div>" : "");
    if (sub) { const go = () => { const pin = typeof YBG_TEACHER_PIN === 'string' ? YBG_TEACHER_PIN : '', v = ov.querySelector('#ybgTpin').value; if (pin && v === pin) { try { sessionStorage.setItem(BK, String(Date.now() + BYMIN * 60000)); } catch (e) {} update(); } else ov.querySelector('#ybgTmsg').textContent = '비밀번호가 달라요.'; }; ov.querySelector('#ybgTok').onclick = go; ov.querySelector('#ybgTpin').onkeydown = e => { if (e.key === 'Enter') go(); }; }
  }
  function hide() { if (ov) { ov.remove(); ov = null; } }
  function update() {
    const i = Lock.info(); if (!i.ready) return;
    if ((i.curfew || i.locked) && bypassLeft() > 0) { clearTimeout(to); hide(); return; }
    if (i.curfew) { clearTimeout(to); show('시간이 늦었어요. 게임은 그만~ 🌙', '푹 자고 내일 다시 만나요! (마이룸·상점·뽑기는 볼 수 있어요)'); warned = false; }
    else if (i.locked) { clearTimeout(to); show('지금은 게임을 잠가 두었어요', '선생님이 열어 주시면 할 수 있어요!'); warned = false; }
    else { clearTimeout(to); hide(); if (!i.errored && i.left > 0 && i.left < 62000 && !warned) { warned = true; Acct.toast('⏰ 1분 뒤에 게임이 잠겨요! 마무리해요', 6000); } if (i.left > 70000) warned = false; }
  }
  function init() { if (!Acct.remote()) return; show('게임을 열고 있어요…'); to = setTimeout(hide, 9000); Lock.sub(update); Lock.start(); setInterval(update, 5000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
