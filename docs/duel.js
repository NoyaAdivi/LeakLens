/* duel.js: a small game. Two passwords, one tap: which one would hold longer against a real attacker?
   Uses the same strength engine as the lab, and shows why the winner won. Nothing is sent anywhere. */
(() => {
  'use strict';
  const arena = document.getElementById('arena'); if (!arena || !window.LeakLens) return;
  const { analyze, fmtTime, rnd, confetti, T } = window.LeakLens;
  const root = document.documentElement, he = () => !(root.lang || '').startsWith('en'), L = (h, e) => (he() ? h : e), KEY = 'leaklens-duel';
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pick = (a) => a[rnd(a.length)], RATE = 1e10;
  const WORDS = ['otter', 'maple', 'castle', 'comet', 'violin', 'pepper', 'harbor', 'cactus', 'marble', 'lantern', 'walnut', 'puzzle', 'velvet', 'glacier', 'mango', 'pirate', 'saddle', 'thunder', 'waffle', 'zebra'];
  const chars = (n, set) => Array.from({ length: n }, () => set[rnd(set.length)]).join('');
  // passwords that look clever, and passwords that really are
  const LOOKS = [() => pick(['P@ssw0rd!', 'Pa$$word1', 'Passw0rd2024']), () => pick(['Summer', 'Winter', 'Football', 'Dragon', 'Monkey', 'Sunshine']) + pick(['2024!', '2025!', '123', '1!', '99']), () => pick(['Qwerty', 'qwertyuiop', 'Asdfgh', '1q2w3e4r']) + pick(['!', '1!', '2025', '#1']), () => pick(['Iloveyou', 'Welcome', 'Admin', 'Princess']) + pick(['!!', '123!', '2023', '@1']), () => pick(['abcd1234', 'aaaa1111', '12345678', 'abc123abc123']) + pick(['', '!'])];
  const REAL = [() => Array.from({ length: 4 }, () => pick(WORDS)).join('-'), () => Array.from({ length: 3 }, () => pick(WORDS)).join(' '), () => chars(11, 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789!#%&'), () => chars(9, 'abcdefghjkmnpqrstuvwxyz23456789'), () => chars(16, 'abcdefghjkmnpqrstuvwxyz')];
  const WHY = { common: ['סיסמה מוכרת מרשימות דליפה', 'a known password from leak lists'], word: ['מילה מהמילון', 'a dictionary word'], year: ['שנה או תאריך', 'a year or a date'], keyboard: ['מקשים צמודים במקלדת', 'neighboring keys'], sequence: ['רצף צפוי', 'a predictable sequence'], repeat: ['חזרה על אותו דבר', 'the same thing repeated'] };
  let best = 0; try { best = +localStorage.getItem(KEY) || 0; } catch { }
  let G = null;
  // a menu link, translated like all the others
  try { T.he.nDuel = 'משחק'; T.en.nDuel = 'Game'; const m = document.querySelector('.navlinks a[href="#arena"]'); if (m) { const a = m.cloneNode(true); a.href = '#duel'; a.dataset.i = 'nDuel'; a.textContent = L('משחק', 'Game'); m.after(a); } } catch { }

  const sec = document.createElement('section'); sec.id = 'duel';
  sec.innerHTML = '<div class="wrap"><div class="sh"><span class="eyebrow"></span><h2></h2><p></p></div><div class="card du" aria-live="polite"></div></div>';
  arena.after(sec); const box = sec.querySelector('.du');

  function pair(round) {
    const need = Math.max(1, 6 - round * .5);
    for (let i = 0; i < 80; i++) {
      const kinds = round < 3 ? [LOOKS, REAL] : pick([[LOOKS, REAL], [REAL, REAL], [LOOKS, LOOKS]]), a = pick(kinds[0])(), b = pick(kinds[1])(); if (a === b) continue;
      const A = analyze(a), B = analyze(b), d = Math.abs(A.lg - B.lg); if (d < need || (round > 5 && d > 9)) continue;
      const two = [{ s: a, r: A }, { s: b, r: B }]; return rnd(2) ? two : two.reverse();
    }
    return [{ s: 'P@ssw0rd!', r: analyze('P@ssw0rd!') }, { s: 'otter-maple-castle-comet', r: analyze('otter-maple-castle-comet') }];
  }
  const reason = (x) => { const ty = [...new Set(x.r.segs.map((s) => s.t))].filter((k) => WHY[k]); return ty.length ? L('יש בה ', 'It has ') + ty.slice(0, 2).map((k) => L(...WHY[k])).join(L(' ו', ' and ')) : x.r.L >= 14 ? L('ארוכה ובלי דפוס, וזה מה שקובע', 'Long with no pattern, and that is what counts') : L('תווים אקראיים בלי דפוס', 'Random characters with no pattern'); };
  function start() { G = { score: 0, lives: 3, round: 0, p: pair(0), pick: -1 }; draw(); }
  function draw() {
    sec.querySelector('.eyebrow').textContent = L('🎮 משחק', '🎮 Game'); sec.querySelector('.sh h2').textContent = L('דו־קרב סיסמאות', 'Password duel'); sec.querySelector('.sh p').textContent = L('שתי סיסמאות. איזו מהן תחזיק מעמד יותר זמן מול האקר?', 'Two passwords. Which one holds out longer against a hacker?');
    if (!G) { box.innerHTML = `<div class="du-in"><div class="du-vs" aria-hidden="true"><span>🔒</span><b>VS</b><span>🔓</span></div><p>${L('שלושה חיים, והסיסמאות נהיות דומות יותר מסיבוב לסיבוב.', 'Three lives, and the passwords get closer every round.')}${best ? `<br>🏅 ${L('השיא שלך', 'Your best')}: <b>${best}</b>` : ''}</p><button type="button" class="btn" data-d="start">${L('מתחילים 🥊', 'Start 🥊')}</button></div>`; return; }
    if (G.over) { box.innerHTML = `<div class="du-in"><div class="du-big">${G.score}</div><h3>${G.score > 9 ? L('עין של מומחה אבטחה! 🛡️', 'The eye of a security expert! 🛡️') : G.score > 4 ? L('יפה מאוד, קשה לעבוד עליך 👏', 'Very nice, you are hard to fool 👏') : L('עכשיו כבר יודעים: אורך מנצח קישוטים 😉', 'Now you know: length beats decoration 😉')}</h3><p>${G.record ? `🏅 ${L('שיא חדש!', 'A new best!')}` : `${L('השיא שלך', 'Your best')}: ${best}`}</p><button type="button" class="btn" data-d="start">🔁 ${L('עוד סיבוב', 'Play again')}</button></div>`; return; }
    const win = G.p[0].r.lg > G.p[1].r.lg ? 0 : 1, shown = G.pick > -1, mx = Math.max(G.p[0].r.lg, G.p[1].r.lg);
    box.innerHTML = `<div class="du-top"><span class="du-l" role="img" aria-label="${L(`${G.lives} חיים`, `${G.lives} lives`)}">${'💚'.repeat(G.lives)}${'🤍'.repeat(3 - G.lives)}</span><span>${L('ניקוד', 'Score')} <b>${G.score}</b></span></div>
      <div class="du-p">${G.p.map((x, i) => `<button type="button" data-d="pick" data-i="${i}" ${shown ? 'disabled' : ''} class="${shown ? i === win ? 'win' : 'lose' : ''} ${G.pick === i ? 'mine' : ''}"><code dir="ltr">${esc(x.s)}</code>${shown ? `<span class="du-b" aria-hidden="true"><i style="--w:${Math.max(4, x.r.lg / mx * 100)}%"></i></span><strong>${i === win ? '🛡️' : '🔓'} ${fmtTime(10 ** x.r.lg / RATE)}</strong><small>${reason(x)}</small>` : `<small>${L('הזאת חזקה יותר', 'This one is stronger')}</small>`}</button>`).join('<span class="du-or" aria-hidden="true">VS</span>')}</div>
      ${shown ? `<div class="du-n"><b role="status">${G.pick === win ? L('נכון! 🎯', 'Right! 🎯') : L('הפעם ההאקר ניצח 😅', 'The hacker won this one 😅')}</b><button type="button" class="btn" data-d="next">${G.lives ? L('לסיבוב הבא ←', 'Next round →') : L('לתוצאה', 'See the result')}</button></div>` : ''}`;
  }
  sec.addEventListener('click', (e) => {
    const b = e.target.closest('[data-d]'); if (!b) return; const d = b.dataset.d;
    if (d === 'start') { start(); box.querySelector('[data-d=pick]').focus({ preventScroll: true }); }
    if (d === 'pick') { G.pick = +b.dataset.i; const win = G.p[0].r.lg > G.p[1].r.lg ? 0 : 1, r = b.getBoundingClientRect(); if (G.pick === win) { G.score++; window.Play && G.score % 3 === 0 && Play.go(r.left + r.width / 2, r.top + 30); } else G.lives--; draw(); box.querySelector('[data-d=next]').focus({ preventScroll: true }); }
    if (d === 'next') { if (!G.lives) { G.over = true; G.record = G.score > best; if (G.record) { best = G.score; try { localStorage.setItem(KEY, best); } catch { } confetti(); } } else { G.round++; G.p = pair(G.round); G.pick = -1; } draw(); (box.querySelector('[data-d=pick],[data-d=start]')).focus({ preventScroll: true }); }
  });
  draw();
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['lang'] });
})();
