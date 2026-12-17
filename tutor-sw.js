/**
 * tutor-sw.js — background worker for the AI Tutor.
 * The question is sent here, so it keeps running while the student opens other
 * pages. The conversation is saved in Cache Storage and every open page is told
 * when it changes (BroadcastChannel 'ochem-hello-tutor').
 * No API key is stored here: it arrives with each request and is not saved.
 */
importScripts('assets/tutor-core.js');

const CACHE = 'ochem-hello-tutor-v1';
const KEY = new URL('__tutor_state.json', self.registration.scope).href;
const chan = new BroadcastChannel('ochem-hello-tutor');

async function getState() {
  const c = await caches.open(CACHE);
  const r = await c.match(KEY);
  return r ? r.json() : { messages: [] };
}
async function setState(s) {
  const c = await caches.open(CACHE);
  await c.put(KEY, new Response(JSON.stringify(s), { headers: { 'Content-Type': 'application/json' } }));
  chan.postMessage({ type: 'update' });
}
let queue = Promise.resolve();                       // serialise state writes
const edit = fn => (queue = queue.then(async () => { const s = await getState(); fn(s); await setState(s); }));

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(precache()); });
self.addEventListener('activate', e => e.waitUntil(cleanOld().then(() => self.clients.claim())));

/* ---------------- Offline app (PWA) ----------------
 * Every page, script and wiki note is cached on install, so the site — and the installed
 installed apps "O-Chem Hub" (app.webmanifest) and "O-Chem Naming" (naming.webmanifest) — work without internet (e.g. on the bus).
 * Network first (3 s timeout) so updates arrive when online; the cache is the fallback.
 * The list is written by tools/pwa/make_offline_list.py — rerun it after adding files. */
const OFFLINE = 'ochem-hello-offline-v5';
const OFFLINE_FILES = /*FILES*/[
 "./",
 "app.webmanifest",
 "assets/app.js",
 "assets/arrow-game-data.js",
 "assets/arrow-game.js",
 "assets/chat.js",
 "assets/config.js",
 "assets/i18n-zh.js",
 "assets/i18n.js",
 "assets/icons/apple-touch-icon.png",
 "assets/icons/hub-192.png",
 "assets/icons/hub-512.png",
 "assets/icons/hub-apple-touch-icon.png",
 "assets/icons/hub-maskable-512.png",
 "assets/icons/naming-192.png",
 "assets/icons/naming-512.png",
 "assets/icons/naming-maskable-512.png",
 "assets/mech2d-data.js",
 "assets/mech2d.js",
 "assets/mol3d-data.js",
 "assets/mol3d.js",
 "assets/nav.js",
 "assets/nomenclature-data.js",
 "assets/nomenclature.js",
 "assets/problems-data.js",
 "assets/problems.js",
 "assets/pwa.js",
 "assets/stepper-data.js",
 "assets/stepper-voice.js",
 "assets/stepper-zh-steps.js",
 "assets/stepper-zh.js",
 "assets/stepper.js",
 "assets/style.css",
 "assets/tutor-core.js",
 "assets/tutor.js",
 "assets/vendor/smiles-drawer.min.js",
 "data/mechanisms.json",
 "data/questions.json",
 "index.html",
 "naming.webmanifest",
 "pages/alcohols.html",
 "pages/alkynes.html",
 "pages/anti-addition.html",
 "pages/arrow-game.html",
 "pages/chat.html",
 "pages/compare.html",
 "pages/e1.html",
 "pages/e2.html",
 "pages/electrophilic-addition.html",
 "pages/nomenclature.html",
 "pages/oxidative-cleavage.html",
 "pages/polymerization-metathesis.html",
 "pages/predictor.html",
 "pages/problems.html",
 "pages/quiz.html",
 "pages/sn1.html",
 "pages/sn2.html",
 "pages/stepper-ch10.html",
 "pages/stepper-ch8.html",
 "pages/stepper-ch9.html",
 "pages/stepper.html",
 "pages/syn-addition.html",
 "slides/content.json",
 "slides/index.html",
 "wiki/alcohols.md",
 "wiki/alkynes.md",
 "wiki/anti-addition.md",
 "wiki/e1.md",
 "wiki/e2.md",
 "wiki/electrophilic-addition.md",
 "wiki/index.md",
 "wiki/nomenclature.md",
 "wiki/oxidative-cleavage.md",
 "wiki/polymerization-metathesis.md",
 "wiki/sn1.md",
 "wiki/sn2.md",
 "wiki/sources.md",
 "wiki/syn-addition.md"
]/*END*/;
async function precache() {
  const c = await caches.open(OFFLINE);
  await Promise.all(OFFLINE_FILES.map(f => c.add(new Request(new URL(f, self.registration.scope).href, { cache: 'reload' })).catch(() => {})));
}
async function cleanOld() {
  for (const k of await caches.keys()) if (k.startsWith('ochem-hello-offline-') && k !== OFFLINE) await caches.delete(k);
}
const timeout = ms => new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms));
async function networkFirst(req) {
  const c = await caches.open(OFFLINE);
  try {
    const r = await Promise.race([fetch(req), timeout(3000)]);
    if (r && r.ok && r.type === 'basic') c.put(req, r.clone());
    return r;
  } catch (e) {
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    if (req.mode === 'navigate') { const page = await c.match(new URL('index.html', self.registration.scope).href); if (page) return page; }
    throw e;
  }
}
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin || req.url === KEY) return;
  e.respondWith(networkFirst(req));
});


self.addEventListener('message', e => {
  const m = e.data || {};
  if (m.type === 'clear') { e.waitUntil(edit(s => { s.messages = []; })); return; }
  if (m.type !== 'ask') return;
  const botId = m.id + '-a';
  e.waitUntil((async () => {
    await edit(s => {
      s.messages.push({ id: m.id, role: 'user', text: m.text, thumb: m.thumb || null, at: Date.now() });
      s.messages.push({ id: botId, role: 'bot', status: 'pending', startedAt: Date.now() });
    });
    let result;
    try {
      result = await self.TutorCore.solve({ base: self.registration.scope, settings: m.settings, text: m.text, image: m.image, proxyUrl: m.proxyUrl });
    } catch (err) {
      result = { error: err.message || String(err) };
    }
    await edit(s => {
      const b = s.messages.find(x => x.id === botId);
      if (b) Object.assign(b, result, { status: result.error ? 'error' : 'done', doneAt: Date.now(), unread: true });
    });
  })());
});
