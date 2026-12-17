/**
 * pwa.js — makes the site an installable phone app.
 *   • Whole site  → "O-Chem Hub"    (app.webmanifest, every page except Nomenclature)
 *   • Naming only → "O-Chem Naming" (naming.webmanifest, pages/nomenclature.html)
 * - registers the site service worker (tutor-sw.js), which caches every page for offline use
 * - Home page + Nomenclature page: a bar with "📲 Install app" (Android/desktop Chrome) or
 *   "Add to Home Screen" steps (iPhone/iPad Safari) and whether offline mode is ready
 * - other pages: a small "📲 Install app" chip appears only when the browser offers installing
 * - app mode (opened from the home-screen icon, or ?app=…): compact layout
 * - "📴 No internet" note when offline (the AI Tutor needs internet; everything else works)
 */
(function () {
  const html = document.documentElement;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const naming = /nomenclature\.html/.test(location.pathname);
  if (standalone || /[?&]app=/.test(location.search)) html.classList.add('app-mode');
  if (naming && html.classList.contains('app-mode')) html.classList.add('naming-app');
  const base = new URL('..', document.currentScript ? document.currentScript.src : location.href).href; // site root (assets/..)
  const appName = (document.querySelector('meta[name="apple-mobile-web-app-title"]') || {}).content || 'O-Chem Hub';
  const host = document.querySelector('.header-box') || document.querySelector('.hero-content');
  const fullBar = naming || /\/(index\.html)?$/.test(location.pathname) && !!document.querySelector('.hero-content');
  let deferred = null;

  function bar() {
    let b = document.querySelector('.pwa-bar');
    if (b) return b;
    b = document.createElement('div'); b.className = 'pwa-bar' + (fullBar ? '' : ' pwa-chip');
    b.innerHTML = '<span class="pwa-status"' + (fullBar ? '' : ' hidden') + '>⏳ Preparing offline mode…</span><span class="pwa-net" hidden>📴 No internet — still working</span><button type="button" class="pwa-install" hidden>📲 Install app</button><span class="pwa-ios" hidden></span>';
    (fullBar && host ? host : document.body).appendChild(b);
    b.querySelector('.pwa-install').onclick = async () => {
      if (!deferred) return;
      deferred.prompt(); await deferred.userChoice.catch(() => {}); deferred = null;
      b.querySelector('.pwa-install').hidden = true;
    };
    return b;
  }

  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; if (!standalone) bar().querySelector('.pwa-install').hidden = false; });
  window.addEventListener('appinstalled', () => {
    const b = bar(); b.querySelector('.pwa-install').hidden = true;
    const s = b.querySelector('.pwa-status'); s.hidden = false;
    s.textContent = '✅ Installed — open "' + appName + '" from your home screen.';
  });

  async function offlineReady() {
    try {
      const keys = await caches.keys(); const k = keys.find(x => x.startsWith('ochem-hello-offline-')); if (!k) return false;
      const c = await caches.open(k);
      const need = naming ? ['pages/nomenclature.html', 'assets/nomenclature-data.js'] : ['index.html', 'assets/chat.js', 'wiki/alcohols.md'];
      for (const f of need) if (!(await c.match(new URL(f, base).href, { ignoreSearch: true }))) return false;
      return true;
    } catch (e) { return false; }
  }

  async function init() {
    const b = bar();
    const upd = () => { b.querySelector('.pwa-net').hidden = navigator.onLine; };
    addEventListener('online', upd); addEventListener('offline', upd); upd();
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios && !standalone && fullBar) { const t = b.querySelector('.pwa-ios'); t.hidden = false; t.innerHTML = '📲 iPhone: tap <b>Share</b> <span aria-hidden="true">⬆️</span> → <b>Add to Home Screen</b>'; }
    if (!('serviceWorker' in navigator) || !/^https?:/.test(location.protocol)) { if (fullBar) b.querySelector('.pwa-status').textContent = '⚠️ Offline mode needs the https:// site (GitHub Pages).'; return; }
    try { await navigator.serviceWorker.register(new URL('tutor-sw.js', base).href, { scope: base }); await navigator.serviceWorker.ready; } catch (e) { /* tutor.js may register it too */ }
    if (!fullBar) return;
    for (let i = 0; i < 30; i++) {                       // the first install caches ~3 MB; check for up to ~15 s
      if (await offlineReady()) { b.querySelector('.pwa-status').textContent = '✅ Works offline'; b.classList.add('ready'); break; }
      await new Promise(r => setTimeout(r, 500));
    }
    if (!b.classList.contains('ready')) b.querySelector('.pwa-status').textContent = '⏳ Offline mode is loading — keep the page open for a moment.';
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
