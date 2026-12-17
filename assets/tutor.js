/**
 * assets/tutor.js — Mode B: AI Tutor side panel (AGENTS.md Section 8)
 *
 * A small "🧑‍🏫 AI Tutor" button sits at the bottom-right of every page and opens a
 * side panel. Questions (a photo of a textbook problem and/or text) are sent to the
 * background worker tutor-sw.js, so the answer keeps coming while the student opens
 * other pages. The conversation is saved and shown again on every page.
 * If service workers are unavailable (e.g. opened as file://), it runs in the page.
 *
 * Answer format: teacher-style steps with electron-flow diagrams (rendered here),
 * final answer, exam tip, wiki citations. Prompt + API calls live in tutor-core.js.
 * API keys: saved only in this browser (localStorage) or kept behind CHAT_CONFIG.proxyUrl.
 */
(function () {
  const SCRIPT = document.currentScript;
  const BASE = new URL('../', SCRIPT ? SCRIPT.src : location.href).href;      // site root
  const PAGES = new URL('pages/', BASE).href;
  const STORE = 'ochem_tutor_settings', LOCAL_STATE = 'ochem_tutor_state', SEEN = 'ochem_tutor_seen';
  const Core = () => window.TutorCore;
  let image = null, state = { messages: [] }, sw = null, timer = null;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = sel => document.querySelector(sel);

  /* ---------------- small, safe markdown ---------------- */
  function md(text) {
    let h = esc(text).replace(/&lt;(\/?)(sub|sup)&gt;/gi, '<$1$2>');
    h = h.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    const lines = h.split('\n'); let out = '', list = null;
    lines.forEach(l => {
      const m = l.match(/^\s*(?:[-*]|\d+\.)\s+(.*)$/);
      if (m) { if (!list) { out += '<ul>'; list = true; } out += `<li>${m[1]}</li>`; return; }
      if (list) { out += '</ul>'; list = null; }
      if (l.trim()) out += `<p>${l}</p>`;
    });
    if (list) out += '</ul>';
    return out;
  }

  /* ---------------- settings ---------------- */
  // The answer language follows the site's EN / 中文 switch (assets/i18n.js), unless the student picked another language (e.g. Burmese).
  const TC = 'Traditional Chinese (繁體中文)';
  const siteLang = () => { try { return localStorage.getItem('ochem_lang') === 'zh' ? TC : 'English'; } catch (e) { return 'English'; } };
  const settings = () => {
    let s; try { s = { ...Core().DEFAULTS, ...JSON.parse(localStorage.getItem(STORE) || '{}') }; } catch (e) { s = { ...Core().DEFAULTS }; }
    if (!s.lang || s.lang === 'English' || s.lang === TC) s.lang = siteLang();
    return s;
  };
  const saveSettings = s => { try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { /* private mode */ } };
  const proxyUrl = () => (typeof CHAT_CONFIG !== 'undefined' && CHAT_CONFIG.proxyUrl) || '';
  const seen = () => { try { return new Set(JSON.parse(sessionStorage.getItem(SEEN) || '[]')); } catch (e) { return new Set(); } };
  const markSeen = ids => { const s = seen(); ids.forEach(i => s.add(i)); sessionStorage.setItem(SEEN, JSON.stringify([...s])); };

  /* ---------------- electron-flow diagram renderer ---------------- */
  const SUBS = s => esc(s).replace(/([A-Za-z\)])(\d+)/g, (m, a, d) => `${a}<tspan baseline-shift="sub" font-size="70%">${d}</tspan>`);
  const COLOR = t => /^(O|OH|H2O|OR|O-)/.test(t) ? '#DC2626' : /^(N|NH)/.test(t) ? '#2563EB' : /^(Br|Cl|I|F)/.test(t) ? '#B45309' :
    /^(B|BH)/.test(t) ? '#C2410C' : /^(Hg|Os|Mn|Ru|Mo|Zn|Pt|Pd|Ni|\[M\])/.test(t) ? '#0D9488' : 'var(--text)';
  let uid = 0;
  function renderDiagram(d) {
    if (!d || !Array.isArray(d.atoms)) return '';
    const id = `tut${++uid}`;
    const A = {}; d.atoms.forEach(a => { if (a && a.id != null) A[a.id] = { ...a, x: +a.x || 0, y: +a.y || 0, t: a.t ?? '' }; });
    const pt = ref => {
      if (A[ref]) return { x: A[ref].x, y: A[ref].y, atom: A[ref] };
      const [p, q] = String(ref).split('-');
      return A[p] && A[q] ? { x: (A[p].x + A[q].x) / 2, y: (A[p].y + A[q].y) / 2 } : null;
    };
    const R = a => (a.t ? 11 + Math.max(0, a.t.length - 1) * 3 : 3);
    let svg = '';
    (d.bonds || []).forEach(b => {
      const a = A[b.a], c = A[b.b]; if (!a || !c) return;
      const dx = c.x - a.x, dy = c.y - a.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      const x1 = a.x + ux * R(a), y1 = a.y + uy * R(a), x2 = c.x - ux * R(c), y2 = c.y - uy * R(c), nx = -uy, ny = ux, st = b.style || 'normal';
      if (st === 'wedge') { svg += `<polygon points="${x1},${y1} ${x2 + nx * 5},${y2 + ny * 5} ${x2 - nx * 5},${y2 - ny * 5}" fill="var(--text)"/>`; return; }
      if (st === 'dash') {
        for (let k = 1; k <= 6; k++) { const f = k / 6, w = 5 * f, mx = x1 + (x2 - x1) * f, my = y1 + (y2 - y1) * f;
          svg += `<line x1="${mx + nx * w}" y1="${my + ny * w}" x2="${mx - nx * w}" y2="${my - ny * w}" stroke="var(--text)" stroke-width="1.6"/>`; }
        return;
      }
      const dash = st === 'partial' ? ' stroke-dasharray="5 5"' : '';
      const ord = Math.max(1, Math.min(3, +b.order || 1));
      (ord === 1 ? [0] : ord === 2 ? [-3, 3] : [-5, 0, 5]).forEach(o => {
        svg += `<line x1="${x1 + nx * o}" y1="${y1 + ny * o}" x2="${x2 + nx * o}" y2="${y2 + ny * o}" stroke="var(--text)" stroke-width="2"${dash}/>`; });
    });
    Object.values(A).forEach(a => {
      if (a.t) svg += `<text x="${a.x}" y="${a.y + 6}" text-anchor="middle" font-size="17" font-weight="700" fill="${COLOR(a.t)}">${SUBS(a.t)}</text>`;
      if (a.charge) {
        const neg = /-|−/.test(a.charge), col = neg ? '#2563EB' : '#DC2626';
        svg += `<circle cx="${a.x + R(a) + 4}" cy="${a.y - 12}" r="8" fill="none" stroke="${col}" stroke-width="1.3"/>
                <text x="${a.x + R(a) + 4}" y="${a.y - 8}" text-anchor="middle" font-size="${String(a.charge).length > 1 ? 9 : 12}" font-weight="700" fill="${col}">${esc(String(a.charge).replace('-', '−'))}</text>`;
      }
      [[0, -1], [0, 1], [-1, 0]].slice(0, Math.max(0, Math.min(3, +a.lp || 0))).forEach(([ox, oy]) => {
        const cx = a.x + ox * (R(a) + 3), cy = a.y + oy * (R(a) + 1) + (oy < 0 ? -1 : 2), px = oy ? 3 : 0, py = ox ? 3 : 0;
        svg += `<circle cx="${cx - px}" cy="${cy - py}" r="1.8" fill="#CA8A04"/><circle cx="${cx + px}" cy="${cy + py}" r="1.8" fill="#CA8A04"/>`;
      });
    });
    (d.rxn || []).forEach(r => {
      svg += `<line x1="${r.x1}" y1="${r.y}" x2="${r.x2}" y2="${r.y}" stroke="#64748B" stroke-width="2" marker-end="url(#${id}-rx)"/>`;
      if (r.above) svg += `<text x="${(r.x1 + r.x2) / 2}" y="${r.y - 9}" text-anchor="middle" font-size="12" fill="#64748B">${SUBS(r.above)}</text>`;
      if (r.below) svg += `<text x="${(r.x1 + r.x2) / 2}" y="${r.y + 18}" text-anchor="middle" font-size="12" fill="#64748B">${SUBS(r.below)}</text>`;
    });
    (d.texts || []).forEach(t => { svg += `<text x="${t.x}" y="${t.y}" text-anchor="middle" font-size="${+t.size || 14}" font-weight="600" fill="#64748B">${SUBS(t.t)}</text>`; });
    (d.arrows || []).forEach((ar, i) => {
      const p = pt(ar.from), q = pt(ar.to); if (!p || !q) return;
      const single = ar.type === 'single', col = single ? '#7C3AED' : '#DC2626', mk = `url(#${id}-${single ? 'h' : 'f'})`;
      const path = dd => `<path class="tut-arrow" style="animation-delay:${0.4 + i * 0.7}s" d="${dd}" fill="none" stroke="${col}" stroke-width="2.2" marker-end="${mk}" pathLength="1"/>`;
      const [fa, fb] = String(ar.from).split('-');
      if (A[fa] && A[fb] && (ar.to === fa || ar.to === fb)) {          // bond breaking toward one of its atoms
        const tgt = A[ar.to], oth = A[ar.to === fa ? fb : fa], bx = tgt.x - oth.x, by = tgt.y - oth.y, bl = Math.hypot(bx, by) || 1;
        const sg = ar.bend === -1 ? -1 : 1, nx = -by / bl * sg, ny = bx / bl * sg;
        svg += path(`M ${p.x + nx * 5} ${p.y + ny * 5} Q ${p.x + nx * 42 + bx / bl * 6} ${p.y + ny * 42 + by / bl * 6} ${tgt.x + nx * (R(tgt) + 8) + bx / bl * 4} ${tgt.y + ny * (R(tgt) + 8) + by / bl * 4}`);
        return;
      }
      const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
      const s0 = p.atom ? R(p.atom) + 4 : 4, e0 = q.atom ? R(q.atom) + 6 : 6;
      const sx = p.x + ux * s0, sy = p.y + uy * s0, ex = q.x - ux * e0, ey = q.y - uy * e0;
      const bend = (ar.bend === -1 ? -1 : 1) * Math.max(28, L * 0.35);
      svg += path(`M ${sx} ${sy} Q ${(sx + ex) / 2 - uy * bend} ${(sy + ey) / 2 + ux * bend} ${ex} ${ey}`);
    });
    const defs = `<defs>
      <marker id="${id}-f" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#DC2626"/></marker>
      <marker id="${id}-h" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 5 z" fill="#7C3AED"/></marker>
      <marker id="${id}-rx" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#64748B"/></marker></defs>`;
    return `<div class="tut-diagram"><svg viewBox="0 0 640 260" width="100%" role="img" aria-label="electron-flow diagram">${defs}${svg}</svg>
      <button type="button" class="tut-replay" title="Replay arrows">↻ replay arrows</button></div>`;
  }

  function renderAnswer(j) {
    const steps = (j.steps || []).map((s, i) => `
      <li class="tut-step"><div class="tut-step-title"><span>${i + 1}</span>${esc(s.title)}</div>
        <div class="tut-step-text">${md(s.explain)}</div>${renderDiagram(s.diagram)}</li>`).join('');
    const wiki = (j.wiki || []).map(w => {
      const f = String(w.file || '').replace(/^wiki\//, '').replace(/[^\w.-]/g, ''), n = f.replace('.md', '');
      const page = n === 'index' ? BASE + 'index.html' : PAGES + n + '.html';
      return `<a class="source-tag" href="${esc(page)}">📖 Source: wiki/${esc(f)}${w.section ? ' › ' + esc(w.section) : ''}</a>`;
    }).join('');
    const nw = (j.notInWiki || []).filter(Boolean);
    return `<div class="tut-answer">
      <div class="tut-head">🧑‍🏫 AI Tutor ${j.topic ? `<span class="tut-topic">${esc(j.topic)}</span>` : ''}</div>
      ${j.problem ? `<div class="tut-problem"><strong>The question asks:</strong> ${md(j.problem)}</div>` : ''}
      <ol class="tut-steps">${steps}</ol>
      ${j.answer ? `<div class="tut-final"><strong>✅ Answer</strong>${md(j.answer)}</div>` : ''}
      ${j.tip ? `<div class="tut-tip">💡 <strong>Exam tip:</strong> ${esc(j.tip)}</div>` : ''}
      ${wiki ? `<div class="tut-cites">${wiki}</div>` : ''}
      ${nw.length ? `<div class="tut-nowiki">⚠️ Not in the wiki yet (suggest adding): ${nw.map(esc).join('; ')}</div>` : ''}
    </div>`;
  }

  /* ---------------- images ---------------- */
  function shrink(src, max, q) {
    return new Promise((resolve, reject) => {
      const im = new Image();
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', q));
      };
      im.onerror = () => reject(new Error('Could not read this image.'));
      im.src = src;
    });
  }
  async function readImage(file) {
    if (!file || !/^image\//.test(file.type)) throw new Error('Please choose an image file.');
    const src = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(file); });
    const url = await shrink(src, 1600, 0.88), thumb = await shrink(src, 360, 0.7);
    return { mimeType: 'image/jpeg', data: url.split(',')[1], url, thumb };
  }
  function setImage(img) {
    image = img;
    const box = $('#tw-preview'); if (!box) return;
    box.hidden = !img;
    box.innerHTML = img ? `<img src="${img.thumb}" alt="attached problem photo"><span>Photo attached</span><button type="button" title="Remove photo">✕</button>` : '';
    if (img) box.querySelector('button').onclick = () => setImage(null);
  }

  /* ---------------- state: background worker or in-page fallback ---------------- */
  async function loadState() {
    if (sw) {
      try { const c = await caches.open('ochem-hello-tutor-v1'); const r = await c.match(new URL('__tutor_state.json', BASE).href); state = r ? await r.json() : { messages: [] }; }
      catch (e) { state = { messages: [] }; }
    } else {
      try { state = JSON.parse(localStorage.getItem(LOCAL_STATE) || '{"messages":[]}'); } catch (e) { state = { messages: [] }; }
      // an in-page request cannot survive a page change
      state.messages.forEach(m => { if (m.status === 'pending') { m.status = 'error'; m.error = 'The page was changed before the answer arrived. Please ask again.'; } });
    }
    render();
  }
  const saveLocal = () => { try { localStorage.setItem(LOCAL_STATE, JSON.stringify(state)); } catch (e) { /* quota */ } };

  async function ask(text, img) {
    const s = settings();
    if (!proxyUrl() && !s.key) {
      setView('open'); toggleSettings(true);
      flash('Add your API key first (saved only in this browser).');
      return;
    }
    const id = 'q' + Date.now();
    const msg = { type: 'ask', id, text, thumb: img ? img.thumb : null, image: img ? { mimeType: img.mimeType, data: img.data } : null, settings: s, proxyUrl: proxyUrl() };
    if (!isOpen()) setView('open', true);
    state.messages.push({ id, role: 'user', text, thumb: msg.thumb }, { id: id + '-a', role: 'bot', status: 'pending', startedAt: Date.now() });
    render();
    if (sw) { sw.postMessage(msg); return; }          // the worker saves the same messages and answers in the background
    saveLocal();
    let res;
    try { res = await Core().solve({ base: BASE, settings: s, text, image: msg.image, proxyUrl: msg.proxyUrl }); }
    catch (e) { res = { error: e.message }; }
    Object.assign(state.messages.find(m => m.id === id + '-a'), res, { status: res.error ? 'error' : 'done', doneAt: Date.now() });
    saveLocal(); render();
  }

  /* ---------------- widget UI ---------------- */
  function build() {
    const w = document.createElement('div');
    w.id = 'tutor-widget';
    w.innerHTML = `
      <button type="button" id="tw-fab" aria-label="Open AI Tutor"><span class="tw-fab-icon">🧑‍🏫</span><span class="tw-fab-text">AI Tutor</span><i id="tw-badge" hidden></i></button>
      <aside id="tw-panel" aria-label="AI Tutor" hidden>
        <header class="tw-head">
          <div class="tw-title" id="tw-title" title="Show / hide"><strong>🧑‍🏫 AI Tutor</strong><span class="tw-sub" id="tw-status">keeps working while you browse</span></div>
          <button type="button" id="tw-gear" title="Settings">⚙️</button>
          <button type="button" id="tw-clear" title="Clear conversation">🗑</button>
          <button type="button" id="tw-dock" title="Dock to the side / float">⇔</button>
          <button type="button" id="tw-min" title="Minimize (like a Messenger chat)">—</button>
          <button type="button" id="tw-close" title="Close">✕</button>
        </header>
        <div id="tw-settings" class="tw-settings" hidden>
          <label>Provider <select id="tw-provider"><option value="gemini">Google Gemini</option><option value="claude">Anthropic Claude</option></select></label>
          <label>Model <input id="tw-model" type="text" spellcheck="false"></label>
          <label>API key <input id="tw-key" type="password" autocomplete="off" spellcheck="false" placeholder="paste your own key"></label>
          <label>Language <select id="tw-lang"><option>English</option><option value="Traditional Chinese (繁體中文)">繁體中文</option><option value="Burmese (မြန်မာ)">မြန်မာ</option></select></label>
          <label>Speed <select id="tw-speed"><option value="fast">Fast (less thinking)</option><option value="careful">Careful (slower, more thinking)</option></select></label>
          <div class="tw-row"><button type="button" id="tw-save">Save</button><button type="button" id="tw-forget" class="tw-ghost">Remove key</button><span id="tw-msg"></span></div>
          <p class="tw-note">The key is saved only in this browser and sent only to the provider you choose — never to GitHub.${proxyUrl() ? ' A proxy is set, so no key is needed.' : ''}</p>
        </div>
        <div id="tw-msgs" class="tw-msgs"></div>
        <div id="tw-preview" class="tw-preview" hidden></div>
        <form id="tw-form" class="tw-form">
          <label class="tw-attach" title="Attach / take a photo">📷<input type="file" id="tw-file" accept="image/*" hidden></label>
          <textarea id="tw-input" rows="1" placeholder="Ask, or attach a photo of a problem…"></textarea>
          <button type="submit" class="tw-send">Ask</button>
        </form>
      </aside>`;
    document.body.appendChild(w);
    const s = settings();
    $('#tw-provider').value = s.provider; $('#tw-model').value = s.model; $('#tw-key').value = s.key; $('#tw-lang').value = s.lang; $('#tw-speed').value = s.speed;
    $('#tw-provider').onchange = e => { $('#tw-model').value = Core().MODELS[e.target.value]; };
    $('#tw-save').onclick = () => {
      saveSettings({ provider: $('#tw-provider').value, model: $('#tw-model').value.trim(), key: $('#tw-key').value.trim(), lang: $('#tw-lang').value, speed: $('#tw-speed').value });
      $('#tw-msg').textContent = '✓ Saved'; setTimeout(() => toggleSettings(false), 600);
    };
    $('#tw-forget').onclick = () => { $('#tw-key').value = ''; const c = settings(); c.key = ''; saveSettings(c); $('#tw-msg').textContent = 'Key removed'; };
    $('#tw-fab').onclick = () => setView('open');
    $('#tw-close').onclick = () => setView('closed');
    $('#tw-min').onclick = e => { e.stopPropagation(); setView(view() === 'min' ? 'open' : 'min'); };
    $('#tw-title').onclick = () => setView(view() === 'min' ? 'open' : 'min');
    $('#tw-dock').onclick = () => {
      const docked = view() !== 'side';
      localStorage.setItem('tutor_docked', docked ? '1' : '0');
      sessionStorage.setItem(VIEW, docked ? 'side' : 'open'); setView(docked ? 'side' : 'open', true);
    };
    $('#tw-gear').onclick = () => toggleSettings();
    $('#tw-clear').onclick = () => {
      if (state.messages.some(m => m.status === 'pending')) { flash('Please wait until the current answer arrives.'); return; }
      state = { messages: [] }; sw ? sw.postMessage({ type: 'clear' }) : saveLocal(); render();
    };
    $('#tw-file').onchange = async e => { try { setImage(await readImage(e.target.files[0])); } catch (err) { flash(err.message); } e.target.value = ''; };
    const input = $('#tw-input');
    input.addEventListener('paste', async e => {
      const f = [...(e.clipboardData?.files || [])].find(x => /^image\//.test(x.type));
      if (f) { e.preventDefault(); try { setImage(await readImage(f)); } catch (err) { /* ignore */ } }
    });
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#tw-form').requestSubmit(); } });
    $('#tw-form').onsubmit = e => {
      e.preventDefault();
      const text = input.value.trim(); if (!text && !image) return;
      const img = image; input.value = ''; setImage(null); ask(text, img);
    };
    $('#tw-msgs').addEventListener('click', e => {
      const btn = e.target.closest('.tut-replay'); if (!btn) return;
      btn.previousElementSibling.querySelectorAll('.tut-arrow').forEach(p => { p.style.animation = 'none'; void p.getBBox(); p.style.animation = ''; });
    });
    setView(view(), true);
  }
  // views: 'closed' (button only) · 'open' (floating chat window) · 'min' (title bar only, like Messenger) · 'side' (docked panel)
  const VIEW = 'tutor_view';
  const view = () => sessionStorage.getItem(VIEW) || 'closed';
  const isOpen = () => view() === 'open' || view() === 'side';
  function setView(v, quiet) {
    if (v === 'open' && localStorage.getItem('tutor_docked') === '1') v = 'side';
    sessionStorage.setItem(VIEW, v);
    const panel = $('#tw-panel');
    panel.hidden = v === 'closed';
    panel.classList.toggle('tw-min', v === 'min');
    panel.classList.toggle('tw-side', v === 'side');
    document.body.classList.toggle('tw-open', v !== 'closed');
    document.body.classList.toggle('tw-docked', v === 'side');
    $('#tw-min').textContent = v === 'min' ? '▢' : '—';
    $('#tw-min').title = v === 'min' ? 'Restore' : 'Minimize (like a Messenger chat)';
    if (isOpen()) { markSeen(state.messages.filter(m => m.status === 'done' || m.status === 'error').map(m => m.id)); if (!quiet) $('#tw-input').focus(); scrollEnd(); }
    badge();
  }
  const open = (v, quiet) => setView(v ? (view() === 'side' ? 'side' : 'open') : 'closed', quiet);
  const toggleSettings = v => { const el = $('#tw-settings'); el.hidden = v === undefined ? !el.hidden : !v; };
  const scrollEnd = () => { const m = $('#tw-msgs'); m.scrollTop = m.scrollHeight; };
  function flash(t) { const m = $('#tw-msgs'); const d = document.createElement('div'); d.className = 'tw-flash'; d.textContent = t; m.appendChild(d); scrollEnd(); setTimeout(() => d.remove(), 6000); }

  function badge() {
    const b = $('#tw-badge'); if (!b) return;
    const pending = state.messages.some(m => m.status === 'pending');
    const unread = !isOpen() && state.messages.some(m => (m.status === 'done' || m.status === 'error') && !seen().has(m.id));
    b.hidden = !pending && !unread; b.className = pending ? 'tw-spin' : 'tw-new';
    $('#tw-fab').title = pending ? 'AI Tutor is thinking…' : unread ? 'New answer from the AI Tutor' : 'Open AI Tutor';
    const st = $('#tw-status'), p = $('#tw-panel');
    p.classList.toggle('tw-busy', pending); p.classList.toggle('tw-unread', unread);
    st.textContent = pending ? 'Thinking…' : unread ? '● New answer — click to open' : 'keeps working while you browse';
  }

  function render() {
    const box = $('#tw-msgs'); if (!box) return;
    if (!state.messages.length) {
      box.innerHTML = `<div class="tw-empty"><p><strong>Stuck on a textbook problem?</strong></p><p>Tap 📷 to take or attach a photo (or paste a screenshot). The tutor explains it step by step with electron-flow arrows.</p><p>Answers can take 20–60 seconds. You can keep studying other pages — the answer will wait here.</p></div>`;
    } else {
      box.innerHTML = state.messages.map(m => {
        if (m.role === 'user') return `<div class="tw-user">${m.thumb ? `<img src="${m.thumb}" alt="problem photo">` : ''}${m.text ? `<div>${esc(m.text)}</div>` : ''}</div>`;
        if (m.status === 'pending') return `<div class="tw-bot tw-wait"><span class="tw-dots"><i></i><i></i><i></i></span> Thinking… <b data-start="${m.startedAt}">0s</b></div>`;
        if (m.status === 'error') return `<div class="tw-bot tw-err">${m.error === 'NO_KEY' ? 'Add your API key in ⚙️ settings first.' : `Sorry — the tutor could not answer.<br><small>${esc(m.error)}</small>`}</div>`;
        const secs = m.doneAt && m.startedAt ? `<div class="tw-time">answered in ${Math.round((m.doneAt - m.startedAt) / 1000)} s</div>` : '';
        return `<div class="tw-bot">${m.json ? renderAnswer(m.json) : md(m.raw)}${secs}</div>`;
      }).join('');
    }
    if (isOpen()) markSeen(state.messages.filter(m => m.status === 'done' || m.status === 'error').map(m => m.id));
    badge(); scrollEnd();
    clearInterval(timer);
    const tick = () => {
      document.querySelectorAll('#tw-msgs b[data-start]').forEach(b => { b.textContent = Math.round((Date.now() - +b.dataset.start) / 1000) + 's'; });
      const p = state.messages.find(m => m.status === 'pending');
      if (p) $('#tw-status').textContent = `Thinking… ${Math.round((Date.now() - p.startedAt) / 1000)}s`;
    };
    if (state.messages.some(m => m.status === 'pending')) { tick(); timer = setInterval(tick, 1000); }
  }

  /* ---------------- start ---------------- */
  async function start() {
    if (!Core()) return;
    build();
    if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
      try {
        const reg = await navigator.serviceWorker.register(new URL('tutor-sw.js', BASE).href, { scope: BASE });
        await navigator.serviceWorker.ready;
        sw = reg.active || reg.waiting || reg.installing;
        new BroadcastChannel('ochem-hello-tutor').onmessage = () => loadState();
      } catch (e) { sw = null; }
    }
    loadState();
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();

  // used by the Q&A Chat page (photo button / "Ask the AI Tutor" box) and by tests
  window.OchemTutor = { ask: (text, img) => ask(text, img), readImage, open, renderAnswer, renderDiagram };
})();
