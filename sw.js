// Casca do app para abrir sem conexão. Aqui NUNCA entra dado: só os arquivos públicos da lista CASCA.
// Os números, quando a pessoa pede para guardar, ficam em localStorage (app.js, seção "Neste aparelho").
// VERSAO e os "?v=" são escritos por carimbar_versao.py; não editar à mão.
const VERSAO = 'a6911716b0';
const NOME = 'painel-juros-casca-', CACHE = NOME + VERSAO;
const CASCA = ['./', `app.css?v=${VERSAO}`, `app.js?v=${VERSAO}`, 'vendor/supabase-2.45.4.min.js', 'manifest.webmanifest',
  'fonts/Fraunces-var-latin.woff2', 'fonts/Inter-var-latin.woff2', 'icones/icone.svg', 'icones/icone-180.png', 'icones/icone-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CASCA.map(u => new Request(u, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith(NOME) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'assumir') self.skipWaiting(); });   // só quando a pessoa toca em "Atualizar agora"
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;                   // Supabase e o resto da rede passam direto
  const pagina = e.request.mode === 'navigate';
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(pagina ? './' : e.request)) || fetch(e.request)));
});
