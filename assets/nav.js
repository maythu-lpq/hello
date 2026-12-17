/**
 * assets/nav.js — side menu (☰) for every page.
 * Replaces the long row of top tabs with one Menu button. The menu opens from the
 * left and groups the pages by topic; a group opens when you click its title
 * (e.g. "Substitution & Elimination" → SN1, SN2, E1, E2). The group of the current
 * page is open and the current page is highlighted.
 * Without JavaScript the original top links still work.
 */
(function () {
  const SCRIPT = document.currentScript;
  const BASE = new URL('../', SCRIPT ? SCRIPT.src : location.href).href;
  const P = f => BASE + 'pages/' + f;
  const GROUPS = [
    { id: 'core', icon: '⚗️', title: 'Substitution & Elimination', sub: 'Wade Ch 6–7', items: [
      ['S<sub>N</sub>1', 'Unimolecular substitution', P('sn1.html')],
      ['S<sub>N</sub>2', 'Bimolecular substitution', P('sn2.html')],
      ['E1', 'Unimolecular elimination', P('e1.html')],
      ['E2', 'Bimolecular elimination', P('e2.html')] ] },
    { id: 'alkene', icon: '🧪', title: 'Reactions of Alkenes', sub: 'Wade Ch 8', items: [
      ['Stepper Ch 8', 'curved arrows, one step at a time', P('stepper-ch8.html')],
      ['Electrophilic Addition', 'HX · hydration · oxymercuration', P('electrophilic-addition.html')],
      ['Syn Addition', 'hydroboration · H₂ · carbenes · OsO₄', P('syn-addition.html')],
      ['Anti Addition', 'X₂ · halohydrins · epoxides', P('anti-addition.html')],
      ['Oxidative Cleavage', 'ozonolysis · KMnO₄', P('oxidative-cleavage.html')],
      ['Polymerization & Metathesis', 'chain growth · Grubbs', P('polymerization-metathesis.html')] ] },
    { id: 'alkyne-alcohol', icon: '🔗', title: 'Alkynes & Alcohols', sub: 'Wade Ch 9–10', items: [
      ['Stepper Ch 9', 'curved arrows, one step at a time', P('stepper-ch9.html')],
      ['Stepper Ch 10', 'curved arrows, one step at a time', P('stepper-ch10.html')],
      ['Alkynes', 'acetylides · Lindlar vs Na/NH₃ · hydration', P('alkynes.html')],
      ['Alcohols', 'Grignard · NaBH₄ / LiAlH₄ · thiols', P('alcohols.html')] ] },
    { id: 'tools', icon: '🛠️', title: 'Study Tools', sub: 'practice & ask', items: [
      ['Reaction Predictor', 'SN1 / SN2 / E1 / E2', P('predictor.html')],
      ['Reaction Stepper', 'choose a chapter', P('stepper.html')],
      ['Arrow-Pushing Game', 'draw the electron flow yourself', P('arrow-game.html')],
      ['Nomenclature Practice', 'name it · pick it · type it', P('nomenclature.html')],
      ['Textbook Study Problems', 'Wade Ch 8 &amp; Ch 9 problems', P('problems.html')],
      ['Quiz', '57 questions', P('quiz.html')],
      ['Compare', 'two mechanisms side by side', P('compare.html')],
      ['Q&amp;A Chat', 'answers from the wiki', P('chat.html')],
      ['Teaching Slides', 'beginner deck', BASE + 'slides/index.html'] ] }
  ];
  const here = location.href.split('#')[0].split('?')[0];
  const isHere = u => here === u || (u.endsWith('/index.html') && here === u.replace(/index\.html$/, ''));

  function build() {
    const nav = document.querySelector('.nav-container');
    if (!nav) return;
    document.documentElement.classList.add('has-side-menu');

    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'menu-btn'; btn.setAttribute('aria-label', 'Open menu'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span class="menu-bars"><i></i><i></i><i></i></span><span class="menu-word">Menu</span>';
    nav.insertBefore(btn, nav.firstChild);

    const openGroup = GROUPS.find(g => g.items.some(it => isHere(it[2])));
    const homeUrl = BASE + 'index.html';
    const drawer = document.createElement('div');
    drawer.className = 'side-menu-wrap';
    drawer.innerHTML = `
      <div class="side-menu-backdrop"></div>
      <nav class="side-menu" aria-label="Site menu">
        <div class="side-menu-head"><strong>⚗️ O-Chem Mechanism Hub</strong><button type="button" class="side-menu-close" aria-label="Close menu">✕</button></div>
        <a class="side-home${isHere(homeUrl) ? ' active' : ''}" href="${homeUrl}">🏠 Home</a>
        ${GROUPS.map(g => {
          const open = openGroup ? openGroup.id === g.id : false;
          return `<div class="side-group${open ? ' open' : ''}">
            <button type="button" class="side-group-btn" aria-expanded="${open}">
              <span class="side-group-icon">${g.icon}</span>
              <span class="side-group-text"><b>${g.title}</b><small>${g.sub}</small></span>
              <span class="side-chev">›</span>
            </button>
            <ul>${g.items.map(([name, desc, url]) => `<li><a href="${url}"${isHere(url) ? ' class="active" aria-current="page"' : ''}><span>${name}</span><small>${desc}</small></a></li>`).join('')}</ul>
          </div>`;
        }).join('')}
      </nav>`;
    document.body.appendChild(drawer);

    const setOpen = v => {
      document.body.classList.toggle('side-menu-open', v);
      btn.setAttribute('aria-expanded', String(v));
      if (v) drawer.querySelector('.side-menu-close').focus();
    };
    btn.addEventListener('click', () => setOpen(!document.body.classList.contains('side-menu-open')));
    drawer.querySelector('.side-menu-backdrop').addEventListener('click', () => setOpen(false));
    drawer.querySelector('.side-menu-close').addEventListener('click', () => { setOpen(false); btn.focus(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('side-menu-open')) { setOpen(false); btn.focus(); } });
    drawer.querySelectorAll('.side-group-btn').forEach(b => b.addEventListener('click', () => {
      const g = b.parentElement, open = !g.classList.contains('open');
      g.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open));
    }));
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', build) : build();
})();
