/* theme.js: LeakLens's own look and motion ("safe vault").
   - draws an animated scene in the top section of the page
   - gathers the small language and dark-mode buttons into one quiet settings menu,
     so the top bar stays calm and never shifts (the buttons keep working exactly as before)
   Nothing here changes data. Animations stop for reduced motion or "stop animations". */
(() => {
  'use strict';
  const CFG = {"hero": "header.hero .rv", "head": "nav .tools", "calm": "nav", "move": [{"sel": "#langBtn", "he": "English", "en": "עברית"}, {"sel": "#themeBtn", "he": "מצב כהה", "en": "Dark mode"}], "float": ["🔑", "🔒", "🛡️", "🔐"]};
  const SCENE = `<svg viewBox="0 0 380 160" xmlns="http://www.w3.org/2000/svg">
  <g class="lk-lock"><path class="lk-shackle" d="M44 70V48a26 26 0 0 1 52 0v22" fill="none" stroke="var(--lk-slate-d)" stroke-width="9" stroke-linecap="round"/>
    <rect x="30" y="66" width="80" height="66" rx="16" fill="var(--lk-mint)" stroke="var(--lk-mint-d)" stroke-width="3"/><circle cx="70" cy="94" r="8" fill="var(--lk-mint-d)"/><rect x="66" y="98" width="8" height="18" rx="4" fill="var(--lk-mint-d)"/></g>
  <g class="lk-stream" font-size="13" font-weight="700" style="font-family:var(--lk-mono)">
    <text class="lh h1" x="140" y="56" fill="var(--lk-slate-d)">5BAA6</text><text class="lh h2" x="200" y="56" fill="var(--lk-mint-d)">1E4C9</text><text class="lh h3" x="260" y="56" fill="var(--lk-slate-d)">B93F3</text>
    <text class="lh h4" x="320" y="56" fill="var(--lk-lemon-d)">F0682</text>
  </g>
  <path d="M130 70h236" stroke="var(--sk-line)" stroke-width="2" stroke-dasharray="5 7"/>
  <g class="lk-dots"><circle cx="146" cy="104" r="7" fill="var(--lk-slate-d)"/><circle cx="168" cy="104" r="7" fill="var(--lk-slate-d)"/><circle cx="190" cy="104" r="7" fill="var(--lk-slate-d)"/><circle cx="212" cy="104" r="7" fill="var(--lk-slate-d)"/><circle cx="234" cy="104" r="7" fill="var(--lk-slate-d)"/><circle cx="256" cy="104" r="7" fill="var(--lk-slate-d)"/></g>
  <g class="lk-meter"><rect x="140" y="126" width="222" height="12" rx="6" fill="var(--sk-soft)"/><rect class="lk-fill" x="140" y="126" width="222" height="12" rx="6" fill="var(--lk-mint-d)"/></g>
  <g class="lk-shield"><path d="M340 84l18 7v12c0 11-8 19-18 23-10-4-18-12-18-23V91z" fill="var(--lk-lemon)" stroke="var(--lk-lemon-d)" stroke-width="2.5"/><path d="M332 104l6 6 10-12" fill="none" stroke="var(--lk-lemon-d)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>
</svg>`;
  const EN = () => (document.documentElement.lang || '').startsWith('en');
  const $ = (s, r = document) => r.querySelector(s);

  function sceneLang(root = document) { root.querySelectorAll('.sk-scene [data-en], .sk-scene[data-x] [data-en]').forEach(x => { x.textContent = EN() ? x.dataset.en : x.dataset.he; }); }
  new MutationObserver(() => sceneLang()).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  function scene() {
    const host = $(CFG.hero);
    if (!host || host.querySelector('.sk-scene')) return;
    const s = document.createElement('div');
    s.className = 'sk-scene';
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = SCENE;
    s.querySelectorAll('[data-en]').forEach(x => { x.dataset.he = x.textContent; });
    sceneLang(s);
    const anchor = CFG.after && host.querySelector(CFG.after);
    anchor ? anchor.after(s) : CFG.prepend ? host.prepend(s) : host.appendChild(s);
    host.classList.add('sk-hero');
  }

  /* one settings button instead of a row of small ones */
  function menu() {
    const head = $(CFG.head);
    if (!head || head.querySelector('.sk-cfg')) return;
    const items = CFG.move.map(m => ({ m, el: $(m.sel) })).filter(x => x.el);
    if (!items.length) return;
    const wrap = document.createElement('div');
    wrap.className = 'sk-cfgw';
    wrap.innerHTML = `<button type="button" class="sk-cfg" aria-expanded="false" aria-controls="sk-panel"><span aria-hidden="true">⚙️</span><b class="sk-cfg-t"></b></button><div class="sk-panel" id="sk-panel" role="menu" hidden></div>`;
    const btn = wrap.firstElementChild, panel = wrap.lastElementChild;
    items.forEach(({ m, el }) => {
      const row = document.createElement('div');
      row.className = 'sk-row';
      row.innerHTML = `<span class="sk-l"></span>`;
      row.firstElementChild.dataset.he = m.he; row.firstElementChild.dataset.en = m.en;
      row.appendChild(el);
      panel.appendChild(row);
    });
    (CFG.headAnchor ? $(CFG.headAnchor) : head).appendChild(wrap);
    const label = () => {
      btn.querySelector('.sk-cfg-t').textContent = EN() ? 'Settings' : 'הגדרות';
      btn.setAttribute('aria-label', EN() ? 'Settings' : 'הגדרות');
      panel.querySelectorAll('.sk-l').forEach(l => { l.textContent = EN() ? l.dataset.en : l.dataset.he; });
    };
    label();
    new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    const close = () => { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', e => { e.stopPropagation(); const open = panel.hidden; panel.hidden = !open; btn.setAttribute('aria-expanded', String(open)); });
    document.addEventListener('click', e => { if (!wrap.contains(e.target)) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { close(); btn.focus(); } });
  }

  function bgfx() {
    if (!CFG.float || document.querySelector('.sk-bgfx')) return;
    const f = document.createElement('div');
    f.className = 'sk-bgfx'; f.setAttribute('aria-hidden', 'true');
    f.innerHTML = CFG.float.map(x => `<i>${x}</i>`).join('');
    document.body.prepend(f);
  }

  function run() { if (CFG.calm) document.querySelectorAll(CFG.calm).forEach(e => e.classList.add('sk-calm')); scene(); menu(); bgfx(); }
  function start() {
    run();
    let q = false;
    new MutationObserver(() => { if (!q) { q = true; requestAnimationFrame(() => { q = false; scene(); }); } })
      .observe(document.body, { childList: true, subtree: true });
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
