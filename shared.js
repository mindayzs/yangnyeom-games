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
      if (p && p.name) return { name: p.name, cfg: Object.assign(defaults(), p.cfg) };
    } catch (e) {}
    return null;
  }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }

  // 16x24 픽셀 캐릭터. s = 픽셀 하나의 크기, frame 0=서기 1,2=달리기
  function draw(ctx, c, x, y, s, frame = 0) {
    const P = (a, b, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x + a * s), Math.round(y + b * s), w * s, h * s); };
    const hc = COLORS.hair[c.hair], sk = COLORS.skin[c.skin], sh = COLORS.shirt[c.shirt],
          bt = COLORS.bottom[c.bottom], so = COLORS.shoe[c.shoe], girl = c.gender === 'girl';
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
    // 얼굴
    P(4, 2, 8, 7, sk); P(6, 5, 1, 2, '#222'); P(9, 5, 1, 2, '#222');
    P(5, 7, 1, 1, '#ff9aa2'); P(10, 7, 1, 1, '#ff9aa2'); P(7, 8, 2, 1, '#d6616b');
    // 머리
    P(4, 1, 8, 2, hc); P(3, 2, 1, 3, hc); P(12, 2, 1, 3, hc); P(4, 3, 8, 1, hc);
    if (c.hairStyle === 1) { P(3, 2, 1, 9, hc); P(12, 2, 1, 9, hc); }
    if (c.hairStyle === 2) { P(1, 4, 2, 6, hc); P(13, 4, 2, 6, hc); P(2, 4, 1, 1, '#ff5577'); P(13, 4, 1, 1, '#ff5577'); }
    if (c.hairStyle === 3) { P(6, 0, 4, 1, hc); P(7, -1, 2, 1, hc); }
    // 꾸미기
    if (c.acc === 1) { [4, 8].forEach(a => { P(a, 4, 4, 1, '#333'); P(a, 7, 4, 1, '#333'); P(a, 5, 1, 2, '#333'); P(a + 3, 5, 1, 2, '#333'); }); P(3, 5, 1, 1, '#333'); P(12, 5, 1, 1, '#333'); }
    if (c.acc === 2) { P(4, 0, 8, 2, '#ff4d4d'); P(3, 2, 10, 1, '#c0392b'); }
    if (c.acc === 3) { P(10, 1, 3, 3, '#ff7eb6'); P(9, 2, 1, 1, '#ff7eb6'); P(11, 2, 1, 1, '#fff'); }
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
        `<b style="width:2.3em;text-align:center">${['🥇', '🥈', '🥉'][i] || (i + 1)}</b><canvas data-i="${i}" width="32" height="52" style="width:32px;height:52px;flex:none;background:#bde7ff;border-radius:6px;image-rendering:pixelated"></canvas>` +
        `<span style="flex:1;min-width:0;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(e.name)}</span><b style="white-space:nowrap">${e.score}점</b><small style="opacity:.6;white-space:nowrap">${d.getMonth() + 1}/${d.getDate()}</small>` +
        (tools ? `<button data-del="${i}" style="border:2px solid #5a3320;border-radius:8px;background:#ffd5d5;cursor:pointer;font-family:MyFont,sans-serif">✕</button>` : '') + `</div>`;
    }).join('') : '<p style="color:#5a3320">아직 기록이 없어요.<br>첫 번째 주인공이 되어 봐요! 🌟</p>';
    const foot = tools
      ? '<div style="margin-top:8px"><button data-wipe style="border:3px solid #5a3320;border-radius:10px;background:#ffb4b4;cursor:pointer;font-family:MyFont,sans-serif;padding:2px 10px">🗑 이 게임 기록 모두 지우기</button> <button data-tx style="border:3px solid #5a3320;border-radius:10px;background:#fff;cursor:pointer;font-family:MyFont,sans-serif;padding:2px 10px">관리 끝내기</button></div>'
      : '<div style="margin-top:6px"><button data-tl style="border:0;background:none;cursor:pointer;font-family:MyFont,sans-serif;color:#5a3320;opacity:.55;font-size:13px">🔒 선생님</button></div>';
    el.style.fontFamily = "var(--body,'MyFont',sans-serif)"; el.innerHTML = head + rows + foot;
    el.querySelectorAll('canvas').forEach(cv => { const e = list[cv.dataset.i]; Avatar.draw(cv.getContext('2d'), Object.assign(Avatar.defaults(), e.cfg), 0, 2, 2, 0); });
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
  return { add, top, best, clear, render, shared };
})();
