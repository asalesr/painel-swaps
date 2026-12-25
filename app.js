// © 2026 Anderson Ribeiro de Sales. Todos os direitos reservados. Proibida a cópia ou o uso sem autorização por escrito (veja LICENSE).
// Painel de Juros: telas do celular e do PC.
// Funcionamento: (1) celular publicado: login no Supabase e leitura do resumo (documentos.slug='resumo');
// (2) PC local: se existir window.RESUMO_LOCAL, não há login nem Supabase.
// Nenhum dado financeiro fica neste arquivo: tudo vem do resumo, em tempo de execução.
const SUPA_URL = 'https://gmbbrxwfltzcuuxyvjrh.supabase.co';
const SUPA_KEY = 'sb_publishable_mZ7vxtenirrRtDFDv03ZRw_sRypoOrJ';   // chave pública: sem login não lê nada
const LOCAL = (typeof window.RESUMO_LOCAL === 'object' && window.RESUMO_LOCAL) ? window.RESUMO_LOCAL : null;
const sb = (!LOCAL && window.supabase) ? supabase.createClient(SUPA_URL, SUPA_KEY, {auth:{persistSession:true, autoRefreshToken:true}}) : null;
const $ = id => document.getElementById(id);
const msg = (t, tipo='') => { $('msg').textContent = t; $('msg').className = 'msg ' + tipo; };
const cache = {};
const AJUSTE_CSS = '<style id="ajusteCelular">\nhtml,body{overflow-x:hidden!important;max-width:100vw;touch-action:pan-y pinch-zoom}\nhtml{overscroll-behavior:none}\n.grid>*{min-width:0}\ninput[type=range]{max-width:100%;margin-left:0;margin-right:0}\n@media (max-width:640px){\n  .tw{overflow-x:visible!important}\n  table.cartao,table.cartao tbody,table.cartao tr,table.cartao td,table.cartao th{display:block;width:auto!important}\n  table.cartao tr.cab{display:none}\n  table.cartao tr{border:1px solid var(--line,#4a505a);border-radius:8px;margin:0 0 8px;padding:6px 10px}\n  table.cartao td{display:flex;justify-content:space-between;align-items:baseline;gap:10px;border:0!important;padding:3px 0!important;text-align:right!important;white-space:normal!important;overflow-wrap:anywhere}\n  table.cartao td::before{content:attr(data-label);color:var(--fg2,#9aa0a8);text-align:left;font-weight:500;flex:0 0 46%}\n  table.cartao td[data-label=""]::before{display:none}\n  table.cartao td:first-child{font-weight:650;justify-content:flex-start;text-align:left!important;border-bottom:1px solid var(--line,#4a505a)!important;padding-bottom:5px!important;margin-bottom:3px}\n  table.cartao td:first-child::before{display:none}\n  canvas{max-width:100%!important}\n}\n</style>';
// cores do Âmbar aplicadas por cima dos documentos técnicos (painel, cenários e panorama); painel/interface/docs_pc.py lê daqui
const TEMA_DOC = `<style id="temaAmbar">
:root,:root[data-theme="dark"]{color-scheme:dark;--bg:#111714;--surface:#18201c;--sf:#18201c;--line:#2c3630;--ln:#2c3630;--grid:#232c27;--fg:#f2ede3;--fg2:#b4bcb5;--fg3:#949d96;
--s1:#d39b3c;--s2:#8fadeb;--s3:#6cc3ae;--az:#e0ad55;--am:#f2a65e;--vd:#86d6a4;--vm:#ff958c;--neg:#ff958c;--negbg:#3a2624;--pos:#86d6a4;--posbg:#1f3529;--warnbg:#33291c;--warn:#f2a65e;
--c1:#6cc3ae;--c2:#d39b3c;--c3:#e397b0;--c4:#ff958c;--band:rgba(211,155,60,.20);--band2:rgba(211,155,60,.09)}
:root[data-theme="light"]{color-scheme:light;--bg:#f5f0e6;--surface:#fffcf6;--sf:#fffcf6;--line:#e2dacb;--ln:#e2dacb;--grid:#ebe4d6;--fg:#17201b;--fg2:#4b544e;--fg3:#646d66;
--s1:#9a6512;--s2:#3563b0;--s3:#1f7a68;--az:#8a5a10;--am:#a3520f;--vd:#1c7a44;--vm:#bf3026;--neg:#bf3026;--negbg:#f9e6e0;--pos:#1c7a44;--posbg:#e3f0e3;--warnbg:#faecd9;--warn:#a3520f;
--c1:#1f7a68;--c2:#9a6512;--c3:#b03f68;--c4:#bf3026;--band:rgba(154,101,18,.18);--band2:rgba(154,101,18,.08)}
body{font-family:"Inter",system-ui,"Segoe UI",sans-serif}h1,h2{font-family:"Fraunces",Georgia,"Times New Roman",serif;font-weight:600}
</style>`;
const AJUSTE_JS = "<script>\n(function(){\n  if (window.innerWidth > 640) return;\n  function cartoes(){\n    document.querySelectorAll('table').forEach(function(t){\n      var rows = Array.prototype.slice.call(t.rows); if (!rows.length) return;\n      var hr = rows.find(function(r){ return r.querySelector('th') && !r.querySelector('td'); });\n      if (!hr) return;\n      hr.classList.add('cab');\n      var heads = Array.prototype.map.call(hr.cells, function(c){ return c.textContent.trim(); });\n      rows.forEach(function(r){ if (r === hr) return;\n        Array.prototype.forEach.call(r.cells, function(c, i){\n          if (c.tagName === 'TD' && !c.hasAttribute('data-label')) c.setAttribute('data-label', heads[i] || ''); }); });\n      t.classList.add('cartao');\n    });\n  }\n  var pend = null;\n  new MutationObserver(function(){ clearTimeout(pend); pend = setTimeout(cartoes, 60); })\n    .observe(document.body, {childList:true, subtree:true});\n  window.addEventListener('load', cartoes); cartoes();\n})();\n<\/script>";

// ====================================================================================================
// 1. LISTA ÚNICA DE TELAS (fonte da verdade: o menu, a barra inferior e o título saem daqui)
// ====================================================================================================
const ICONES = {
  saida:    '<path d="M14 4H5v16h9M10 12h11m0 0-4-4m4 4-4 4"/>',
  swap:     '<path d="M4 8h13m0 0-3.5-3.5M17 8l-3.5 3.5M20 16H7m0 0 3.5-3.5M7 16l3.5 3.5"/>',
  carteira: '<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 7l2-3h10l2 3M16 14h2"/>',
  novo:     '<path d="M12 5v14M5 12h14"/>',
  diario:   '<path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6zM6 3v18M10 8h5M10 12h5"/>',
  pedir:    '<path d="M4 6h16v12H4zM4 7l8 6 8-6"/>',
  enviar:   '<path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 16v3h14v-3"/>',
  tecnico:  '<path d="M4 20V10m6 10V4m6 16v-7m4 7H2"/>',
  cenarios: '<path d="M3 17l5-6 4 3 4-7 5 5M3 21h18"/>',
  panorama: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/>',
  dados:    '<path d="M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  situacao: '<path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z"/>',
  aparelho: '<path d="M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2"/>',
  mais:     '<path d="M4 7h16M4 12h16M4 17h16"/>',
  agenda:   '<path d="M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4M8.5 15l2.5 2.5 4.5-5"/>',
  mudou:    '<path d="M7 20V5M3.5 8.5 7 5l3.5 3.5M17 4v15M13.5 15.5 17 19l3.5-3.5"/>',
  proposta: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M8.5 14.5l2 2 4-4.5"/>',
  sinais:   '<path d="M12 21a9 9 0 1 1 9-9M12 12l5-5M12 7v1M7 12h1M16.5 16.5l.7.7"/>',
  bc:       '<path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18"/>',
};
const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[k]}</svg>`;
const TELAS = [
  {id:'situacao', rot:'Situação',            grupo:'Visão geral',  icone:'situacao', barra:true, tipo:'situacao', dados:true},
  {id:'saida',    rot:'Plano de saída', curto:'Saída',      grupo:'Para decidir', icone:'saida',    barra:true, tipo:'saida', dados:true, destaque:true},
  {id:'agenda',   rot:'Agenda de alertas', curto:'Agenda', grupo:'Para decidir', icone:'agenda', barra:true, tipo:'agenda', dados:true, destaque:true},
  {id:'proposta', rot:'Proposta do assessor',grupo:'Para decidir', icone:'proposta', tipo:'proposta', dados:true},
  {id:'s30a',     rot:'2030 menor',          grupo:'Seus swaps',   icone:'swap',     tipo:'swap', dados:true},
  {id:'s35',      rot:'2035',                grupo:'Seus swaps',   icone:'swap',     tipo:'swap', dados:true},
  {id:'s30b',     rot:'2030 maior',          grupo:'Seus swaps',   icone:'swap',     tipo:'swap', dados:true},
  {id:'carteira', rot:'Carteira',            grupo:'Seus swaps',   icone:'carteira', tipo:'carteira', dados:true},
  {id:'evolucao', rot:'Evolução em %',       grupo:'Seus swaps',   icone:'cenarios', tipo:'evolucao', dados:true},
  {id:'novo',     rot:'Novo swap',           grupo:'Mercado e novo swap',icone:'novo',     tipo:'novo', dados:true, destaque:true},
  {id:'mudou',    rot:'O que mudou', curto:'Mudou', grupo:'Mercado e novo swap',icone:'mudou', barra:true, tipo:'mudou', dados:true},
  {id:'entrada',  rot:'Sinais de entrada',   grupo:'Mercado e novo swap',icone:'sinais',   tipo:'entrada', dados:true},
  {id:'bc',       rot:'Copom e Fed',         grupo:'Mercado e novo swap',icone:'bc',       tipo:'bc', dados:true},
  {id:'inflacao', rot:'Inflação e juros',    grupo:'Mercado e novo swap',icone:'cenarios', tipo:'inflacao', dados:true},
  {id:'conferencia', rot:'Conferência do assessor', grupo:'Assessor', icone:'proposta', tipo:'conferencia', dados:true},
  {id:'diario',   rot:'Diário do assessor',  grupo:'Assessor',     icone:'diario',   tipo:'diario', login:true},
  {id:'roteiro',  rot:'O que pedir ao banco',grupo:'Assessor',     icone:'pedir',    tipo:'roteiro'},
  {id:'enviar',   rot:'Enviar',              grupo:'Assessor',     icone:'enviar',   tipo:'enviar', login:true},
  {id:'painel',   rot:'Painel técnico',      grupo:'Técnico',      icone:'tecnico',  tipo:'doc', login:true},
  {id:'cenarios', rot:'Cenários',            grupo:'Técnico',      icone:'cenarios', tipo:'doc', login:true},
  {id:'panorama', rot:'Panorama',            grupo:'Técnico',      icone:'panorama', tipo:'doc', login:true},
  {id:'dados',    rot:'Dados',               grupo:'Técnico',      icone:'dados',    tipo:'dados', login:true},
  {id:'aparelho', rot:'Neste aparelho',      grupo:'Aplicativo',   icone:'aparelho', tipo:'aparelho'},
];
const TELA_INICIAL = 'situacao';      // o app sempre abre na situação dos swaps
const CHAVE_ABA = 'abaSwapsV4';       // só para voltar à mesma tela ao recarregar (sessionStorage)
let ATUAL = null;
const MINHA_VERSAO = ((document.querySelector('script[src*="app.js?v="]') || {getAttribute: () => ''}).getAttribute('src').split('v=')[1]) || '';

function montarNav(){
  const grupos = [];
  TELAS.forEach(t => { let g = grupos.find(x => x.n === t.grupo); if (!g) { g = {n:t.grupo, itens:[]}; grupos.push(g); } g.itens.push(t); });
  $('nav').innerHTML = grupos.map(g =>
    `<div class="grp${g.itens.every(t => t.barra) ? ' g-barra' : ''}">${esc(g.n)}</div>` +
    g.itens.map(t => `<button type="button" data-s="${t.id}" class="${t.barra ? 'na-barra' : ''}${t.destaque ? ' destaque' : ''}">${svg(t.icone)}<span>${esc(t.rot)}</span></button>`).join('')
  ).join('');
  $('barra').innerHTML = TELAS.filter(t => t.barra).map(t => `<button type="button" data-s="${t.id}">${svg(t.icone)}<span>${esc(t.curto || t.rot)}</span></button>`).join('')
    + `<button type="button" data-mais="1">${svg('mais')}<span>Mais</span></button>`;
  $('nav').querySelectorAll('button').forEach(b => b.onclick = () => abrir(b.dataset.s));
  $('barra').querySelectorAll('button').forEach(b => b.onclick = () => {
    if (b.dataset.mais) return document.body.classList.toggle('menu');
    abrir(b.dataset.s);
  });
}
function marcarNav(){
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.s === ATUAL));
  let achou = false;
  $('barra').querySelectorAll('button[data-s]').forEach(b => { const on = b.dataset.s === ATUAL; b.classList.toggle('on', on); if (on) achou = true; });
  const mais = $('barra').querySelector('[data-mais]'); if (mais) mais.classList.toggle('on', !achou);   // tela fora da barra: acende o "Mais"
}
const fechaPaineis = () => document.body.classList.remove('menu');
$('veu').onclick = fechaPaineis;
document.addEventListener('keydown', e => { if (e.key === 'Escape') fechaPaineis(); });

// tema claro/escuro
function aplicarTema(t){
  document.documentElement.dataset.theme = t;
  $('tema').textContent = t === 'dark' ? 'Tema claro' : 'Tema escuro';
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#18201c' : '#fffcf6';
}
$('tema').onclick = () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('swapsTema', t); } catch(e) {}
  aplicarTema(t);
  if (ATUAL) redesenharGraficos();
  if (ATUAL && telaAtual().tipo === 'doc') abrir(ATUAL);
};

// ====================================================================================================
// 2. FORMATAÇÃO
// ====================================================================================================
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = v => typeof v === 'number' && isFinite(v);
const nf0 = v => Math.abs(Math.round(v)).toLocaleString('pt-BR');
const fR  = v => num(v) ? 'R$ ' + nf0(v) : '—';                                  // sem sinal
const fRs = v => !num(v) ? '—' : (Math.round(v) < 0 ? '−' : Math.round(v) > 0 ? '+' : '') + 'R$ ' + nf0(v);   // com sinal
const fR2 = v => 'R$ ' + Math.abs(v).toLocaleString('pt-BR', {minimumFractionDigits:2, maximumFractionDigits:2});
const fPct = v => num(v) ? v.toLocaleString('pt-BR', {minimumFractionDigits:2, maximumFractionDigits:2}) + '%' : '—';
const fPP = v => { if (!num(v)) return '—'; const a = Math.abs(v); return a.toLocaleString('pt-BR', {maximumFractionDigits:2}) + (a >= 2 ? ' pontos' : ' ponto'); };
const fD = iso => iso ? String(iso).slice(0,10).split('-').reverse().join('/') : '—';
const MESES = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const fMA = iso => { const p = String(iso).slice(0,10).split('-'); return MESES[+p[1]-1] + '/' + p[0].slice(2); };
const cor = v => !num(v) || Math.round(v) === 0 ? '' : (v < 0 ? 'neg' : 'pos');
const pagaRec = v => !num(v) ? '—' : (Math.round(v) < 0 ? 'pagar ' + fR(v) : Math.round(v) > 0 ? 'receber ' + fR(v) : 'R$ 0');
// faixa de probabilidade: nunca um número só quando há intervalo
function faixa(f){
  if (!f || !num(f.min) || !num(f.max)) return '—';
  const lo = Math.round(f.min * 100), hi = Math.round(f.max * 100);
  if (hi === 0) return 'menos de 1%';
  if (lo === hi) return 'cerca de ' + lo + '%';
  return 'entre ' + lo + '% e ' + hi + '%';
}
function barraFaixa(f){
  if (!f || !num(f.min) || !num(f.max)) return '';
  const w = Math.max((f.max - f.min) * 100, 1.6), l = Math.min(Math.max(f.min * 100, 0), 100 - w);
  return `<div class="trilho" aria-hidden="true"><i style="left:${l.toFixed(2)}%;width:${w.toFixed(2)}%"></i></div><div class="esc" aria-hidden="true"><span>0%</span><span>50%</span><span>100%</span></div>`;
}
// resultado em reais que muda conforme a hipótese: mostra também a faixa
const fxTxt = f => (f && num(f.min) && num(f.max) && Math.round(f.min) !== Math.round(f.max)) ? ` (de ${fRs(f.min)} a ${fRs(f.max)}, conforme a hipótese)` : '';
const faixaCurta = f => { if (!f || !num(f.min) || !num(f.max)) return '—'; const lo = Math.round(f.min * 100), hi = Math.round(f.max * 100); return lo === hi ? lo + '%' : lo + '% a ' + hi + '%'; };
const saud = () => { const h = new Date().getHours(); return h < 12 ? 'bom dia' : h < 18 ? 'boa tarde' : 'boa noite'; };
const fMin = v => v === 0 ? 'R$ 0,00 (sem perda)' : (v < 0 ? `−${fR2(v)} (perda máxima de ${fR2(v)})` : `+${fR2(v)}`);

// ====================================================================================================
// 3. LOGIN (como antes)
// ====================================================================================================
const espera = (ms, v) => new Promise(ok => setTimeout(() => ok(v), ms));
const semRede = e => !navigator.onLine || /fetch|network|load failed|timeout|conex/i.test(String((e && (e.name + ' ' + e.message)) || ''));
const txtErro = e => semRede(e) ? 'sem conexão com a internet' : ((e && e.message) || 'erro desconhecido');
function mostrarLogin(texto){ $('login').classList.remove('hidden'); $('app').classList.add('hidden'); if (texto) msg(texto, 'err'); }
async function iniciar(){
  if (!sb) return mostrarLogin('Não foi possível carregar o serviço de login. Verifique a internet e recarregue.');
  const DEMOROU = {demorou: true};
  const r = await Promise.race([sb.auth.getSession().catch(error => ({error})), espera(navigator.onLine ? 8000 : 3000, DEMOROU)]);
  if (r.data && r.data.session) return mostrarApp();
  if (r === DEMOROU || semRede(r.error)) return guardado() ? mostrarApp() : mostrarLogin('Sem conexão com a internet. O app precisa dela para entrar.');
  apagarGuardado();              // sessão encerrada: a cópia do aparelho não sobrevive a ela
  mostrarLogin();
}
$('entrar').onclick = async () => {
  msg('Entrando…');
  const { error } = await sb.auth.signInWithPassword({ email:$('email').value.trim(), password:$('senha').value });
  if (error) return msg(semRede(error) ? 'Sem conexão com a internet.' : error.message.includes('Email not confirmed') ? 'Confirme o e-mail pelo link que o Supabase enviou.' : 'E-mail ou senha inválidos.', 'err');
  mostrarApp();
};
$('criar').onclick = async () => {
  if ($('senha').value.length < 10) return msg('Use uma senha com pelo menos 10 caracteres.', 'err');
  msg('Criando acesso…');
  const { error } = await sb.auth.signUp({ email:$('email').value.trim(), password:$('senha').value,
    options:{ emailRedirectTo: location.origin + location.pathname } });
  if (error) return msg('Não foi possível criar: ' + txtErro(error), 'err');
  msg('Pronto. Abra o e-mail de confirmação do Supabase, clique no link e depois entre aqui.', 'ok');
};
$('sair').onclick = async () => {
  limparAparelho();              // primeiro o aparelho: vale mesmo sem conexão
  if (sb) await Promise.race([sb.auth.signOut().catch(() => {}), espera(4000)]);
  limparAparelho(true); location.reload();
};
// atalho na tela inicial: https://asalesr.github.io/painel-swaps/#encerrar

function telaSalva(){
  let v = TELA_INICIAL; try { v = sessionStorage.getItem(CHAVE_ABA) || TELA_INICIAL; } catch(e) {}
  return TELAS.some(t => t.id === v) ? v : TELA_INICIAL;
}
function mostrarApp(){
  $('login').classList.add('hidden'); $('app').classList.remove('hidden');
  aplicarTema(document.documentElement.dataset.theme || 'dark');
  montarNav();
  carregarResumo().then(() => { if (ATUAL && !['doc','dados','enviar'].includes(telaAtual().tipo)) abrir(ATUAL); return carregarDecisoes(); })
    .then(() => { marcarAgenda(); if (ATUAL === 'agenda') renderAgenda(); });
  if (location.hash === '#encerrar') return abrir('painel', true);
  if (location.hash === '#agenda') return abrir('agenda');
  abrir(telaSalva());
}
function mostrarAppLocal(){
  document.body.classList.add('local');
  $('login').classList.add('hidden'); $('app').classList.remove('hidden');
  $('sair').classList.add('hidden');
  aplicarTema(document.documentElement.dataset.theme || 'dark');
  montarNav();
  R = prepararResumo(LOCAL); RESUMO_ESTADO = 'ok';
  carregarDecisoes().then(() => { marcarAgenda(); if (ATUAL === 'agenda') renderAgenda(); });
  abrir(location.hash === '#agenda' ? 'agenda' : telaSalva());
}
const telaAtual = () => TELAS.find(t => t.id === ATUAL) || TELAS[0];
const fdt = s => new Date(s).toLocaleString('pt-BR', {dateStyle:'short', timeStyle:'short'});

// ====================================================================================================
// 4. RESUMO (dados das telas simples)
// ====================================================================================================
let R = null, RESUMO_ESTADO = 'carregando', RESUMO_ERRO = '', VELHO = null;
// dado velho: já existe dia útil posterior à data dos dados cujo fechamento deveria ter entrado (o dado do dia sai à noite)
function dadoVelho(r){
  const ag = new Date(), iso = d => d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
  const lim = new Date(ag); if (ag.getHours() < 21) lim.setDate(lim.getDate() - 1);
  const esperados = (r.dias_uteis_seguintes || []).filter(d => d <= iso(lim));
  return esperados.length ? esperados[esperados.length - 1] : null;
}
function prepararResumo(raw){
  const r = typeof raw === 'string' ? JSON.parse(raw) : raw;
  if (!r || typeof r !== 'object' || !Array.isArray(r.swaps)) throw new Error('formato inesperado');
  VELHO = dadoVelho(r);
  return r;
}
async function carregarResumo(){
  if (LOCAL) return;
  if (!R) RESUMO_ESTADO = 'carregando';
  let r;
  try {
    r = await Promise.race([sb.from('documentos').select('html, atualizado_em').eq('slug', 'resumo').maybeSingle(), espera(12000, {error: {message: 'timeout'}})]);
    if (!r.error) {
      if (!r.data || !r.data.html) { RESUMO_ESTADO = 'ausente'; return; }
      R = prepararResumo(r.data.html); RESUMO_ESTADO = 'ok'; DO_APARELHO = null; BRUTO = r.data.html;
      if (guardarLigado()) guardarNoAparelho();
      return;
    }
  } catch (e) { r = {error: e}; if (!semRede(e)) { RESUMO_ESTADO = 'erro'; RESUMO_ERRO = 'O resumo enviado pelo PC está ilegível (' + (e.message || e) + ').'; return; } }
  if (!semRede(r.error)) { RESUMO_ESTADO = 'erro'; RESUMO_ERRO = r.error.message; return; }
  const g = guardado();
  if (g && !R) { try { R = prepararResumo(g.html); DO_APARELHO = g.em; BRUTO = g.html; } catch (e) { apagarGuardado(); } }
  RESUMO_ESTADO = R ? 'ok' : 'semrede';
}

// ---------- cópia no aparelho: desligada de início; só o resumo; "Sair" e "Apagar deste aparelho" limpam
const CH_LIGA = 'swapsGuardar', CH_COPIA = 'swapsGuardado';
let DO_APARELHO = null, BRUTO = null;    // DO_APARELHO: quando a cópia mostrada foi guardada (null = veio da internet)
function guardarLigado(){ try { return localStorage.getItem(CH_LIGA) === '1'; } catch (e) { return false; } }
function guardado(){
  if (!guardarLigado()) return null;
  try { const g = JSON.parse(localStorage.getItem(CH_COPIA) || 'null'); return g && g.html && g.em ? g : null; } catch (e) { return null; }
}
function guardarNoAparelho(){
  if (!BRUTO) return false;
  try { localStorage.setItem(CH_COPIA, JSON.stringify({em: new Date().toISOString(), html: typeof BRUTO === 'string' ? BRUTO : JSON.stringify(BRUTO)})); return true; }
  catch (e) { return false; }
}
function apagarGuardado(){ try { localStorage.removeItem(CH_COPIA); } catch (e) {} }
function limparAparelho(comSessao){
  try {
    [CH_COPIA, CH_LIGA, CHAVE_OFERTA].forEach(k => localStorage.removeItem(k));
    if (comSessao) Object.keys(localStorage).filter(k => /^sb-.+-auth-token/.test(k)).forEach(k => localStorage.removeItem(k));
  } catch (e) {}
}
// de onde vem o número mostrado: preço informado pelo banco no próprio dia, ou estimativa pela curva
const ultimoBanco = () => (R && R.swaps || []).flatMap(s => (s.reais || []).map(p => p[0]).concat(s.saida ? [s.saida.data] : [])).sort().pop() || null;
function origem(reais){
  const p = (reais || []).find(x => x[0] === R.data_curva);
  return p ? {cls: 'o-banco', rot: 'Banco', txt: `preço informado em ${fD(p[0])}${p[3] ? ' (aproximado)' : ''}`} : {cls: 'o-est', rot: 'Estimativa', txt: `curva ${R.fonte_curva || ''} de ${fD(R.data_curva)}`};
}
const tagOrigem = reais => { const o = origem(reais); return `<span class="orig ${o.cls}"><b>${o.rot}</b> ${esc(o.txt)}</span>`; };
const TIPO_REAL = {saida: 'preço de saída', marcacao: 'marcação'};
const tagBanco = reais => { const p = (reais || []).slice(-1)[0]; return p ? `<span class="orig o-banco"><b>Banco</b> ${TIPO_REAL[p[2]] || 'preço'} de ${fD(p[0])}: ${fRs(p[1]).replace(' ', '\u00a0')}${p[3] ? ' (aprox.)' : ''}</span>` : '<span class="orig o-nada">Sem preço do banco registrado</span>'; };
const swapPorId = id => R && (R.swaps || []).find(s => s.id === id);
const SEM = {
  aguardar:  {t:'AINDA NÃO DÁ PARA SAIR SEM PERDA', c:'Ainda não dá'},
  perto:     {t:'PERTO DA META', c:'Perto da meta'},
  cotar:     {t:'NA META: PEÇA A COTAÇÃO AO BANCO', c:'Na meta: pedir cotação'},
  sair:      {t:'PASSOU DA META: PEÇA A SAÍDA', c:'Passou da meta'},
  bloqueado: {t:'SEM SINAL NO MOMENTO', c:'Sem sinal'},
  velho:     {t:'DADO ANTIGO: SEM SINAL CONFIÁVEL', c:'Dado antigo'},
};
function statusEf(s){ if (VELHO && s.status !== 'bloqueado') return 'velho'; return SEM[s.status] ? s.status : 'bloqueado'; }
function motivoEf(s){
  if (VELHO && s.status !== 'bloqueado') return s.motivo || `os dados são de ${fD(R.data_curva)}; atualize antes de decidir`;
  return s.motivo || '';
}
function vazioResumo(){
  if (RESUMO_ESTADO === 'carregando') return '<div class="esq" role="status" aria-label="Carregando"><i></i><i></i><i></i></div>';
  if (RESUMO_ESTADO === 'semrede') return '<div class="card vazio"><h2>Sem conexão com a internet</h2><p class="mut">Os números não estão guardados neste aparelho. Quando a conexão voltar, eles aparecem sozinhos. Para consultar sem internet da próxima vez, ligue a opção em “Neste aparelho”.</p><button type="button" class="btn" onclick="recarregarDados()">Tentar de novo</button></div>';
  if (RESUMO_ESTADO === 'ausente') return '<div class="card"><h2>Resumo ainda não enviado pelo PC</h2><p class="mut">Assim que o PC enviar, as telas dos swaps aparecem aqui. As telas técnicas (menu “Mais”) continuam funcionando.</p></div>';
  if (RESUMO_ESTADO === 'erro') return `<div class="card"><h2>Não foi possível ler o resumo</h2><p class="mut">${esc(RESUMO_ERRO)}</p></div>`;
  return '<div class="card"><p>Sem dados.</p></div>';
}
function renderFaixa(t){
  const el = $('faixa');
  if (!t.dados || !R) { el.innerHTML = ''; return; }   // só nas telas de dados (swaps, carteira, novo swap)
  const ub = ultimoBanco(), N = R.novo_swap || {};
  const it = (rot, v, cls) => `<span class="${cls || ''}"><small>${rot}</small><b>${v}</b></span>`;
  let h = `<div class="dados-de">${it('Dados de', fD(R.data_curva))}${it('Curva de juros', esc(R.fonte_curva || '—') + ' (estimativa)', 'o-est')}${ub ? it('Último preço do banco', fD(ub), 'o-banco') : ''}${N.data_taxa && /B3/.test(N.taxa_justa_fonte || '') ? it('Curva da B3', fD(N.data_taxa), 'o-b3') : ''}${R.gerado_em ? it('Calculado em', esc(R.gerado_em), 'o-calc') : ''}</div>`;
  if (DO_APARELHO) h += `<div class="aviso" role="status"><b>Sem conexão.</b> Estes números são a cópia guardada neste aparelho em ${fdt(DO_APARELHO)}, com dados de ${fD(R.data_curva)}. Registrar e enviar ficam para quando a internet voltar.</div>`;
  if (VELHO) h += `<div class="aviso forte" role="alert">DADOS DESATUALIZADOS: os números abaixo são de ${fD(R.data_curva)}, e já deveria haver dados de ${fD(VELHO)}. A atualização do PC não rodou ou alguma fonte falhou. Até lá, nenhum sinal é confiável: confira com o banco antes de decidir.</div>`;
  (R.avisos || []).forEach(a => { h += `<div class="aviso" role="status">${esc(a)}</div>`; });
  el.innerHTML = h;
}

// ====================================================================================================
// 5. ROTEADOR
// ====================================================================================================
async function abrir(v, urg){
  const t = TELAS.find(x => x.id === v) || TELAS[0];
  ATUAL = t.id;
  try { sessionStorage.setItem(CHAVE_ABA, t.id); } catch(e) {}
  fechaPaineis(); window.scrollTo(0, 0);
  document.querySelectorAll('.tela').forEach(x => x.classList.remove('on'));
  $('tela-' + (t.tipo === 'doc' ? 'doc' : t.id)).classList.add('on');
  $('titulo').textContent = t.rot; document.title = t.rot + ' · Painel de Juros';
  $('info').textContent = '';
  marcarNav(); renderFaixa(t);
  if (t.tipo === 'situacao') renderSituacao();
  else if (t.tipo === 'aparelho') renderAparelho();
  else if (t.tipo === 'swap') renderSwap(t.id);
  else if (t.tipo === 'carteira') renderCarteira();
  else if (t.tipo === 'saida') renderSaida();
  else if (t.tipo === 'evolucao') renderEvolucao();
  else if (t.tipo === 'conferencia') renderConferencia();
  else if (t.tipo === 'novo') renderNovo();
  else if (t.tipo === 'inflacao') renderInflacao();
  else if (t.tipo === 'entrada') renderEntrada();
  else if (t.tipo === 'proposta') renderProposta();
  else if (t.tipo === 'bc') renderBC();
  else if (t.tipo === 'mudou') renderMudou();
  else if (t.tipo === 'roteiro') renderRoteiro();
  else if (t.tipo === 'agenda') renderAgenda();
  else if (t.tipo === 'doc') return LOCAL ? renderDocLocal(t.id) : carregarDoc(t.id, urg);
  else if (t.tipo === 'dados') { if (!LOCAL) return mostrarDados(); }
  else if (t.tipo === 'enviar') { if (!LOCAL) return mostrarEnviar(); }
  else if (t.tipo === 'diario') { if (!LOCAL) return mostrarDiario(); }
}
function comTema(h){
  const t = document.documentElement.dataset.theme || 'dark';
  return h.replace(/<html([^>]*)>/i, (_, a) => `<html${a.replace(/\sdata-theme=("[^"]*"|'[^']*')/i, '')} data-theme="${t}">`);
}
async function carregarDoc(v, urg){
  $('info').textContent = 'Carregando…';
  if (!cache[v]) {
    const { data, error } = await sb.from('documentos').select('titulo, html, atualizado_em').eq('slug', v).maybeSingle();
    if (ATUAL !== v) return;
    if (error) { $('info').textContent = 'Não foi possível carregar: ' + txtErro(error); return; }
    if (!data) { $('info').textContent = 'Sem acesso a este conteúdo (ou ainda não enviado pelo PC).'; $('quadro').srcdoc = ''; return; }
    cache[v] = data;
  }
  if (ATUAL !== v) return;
  $('info').textContent = `${cache[v].titulo} · enviado do PC em ${fdt(cache[v].atualizado_em)}`;
  const IR_URG = urg ? "<script>addEventListener('load',function(){setTimeout(function(){var e=document.getElementById('urg');if(e)e.scrollIntoView();},250);});<\/script>" : '';
  $('quadro').srcdoc = comTema(cache[v].html).replace('</head>', () => AJUSTE_CSS + TEMA_DOC + '</head>').replace('</body>', AJUSTE_JS + IR_URG + '</body>');
}
function renderDocLocal(v){
  const t = TELAS.find(x => x.id === v);
  const L = (typeof window.LINKS_LOCAIS === 'object' && window.LINKS_LOCAIS) ? window.LINKS_LOCAIS : {};
  const url = typeof L[v] === 'string' && !/^\s*javascript:/i.test(L[v]) ? L[v] : '';
  document.querySelector('.doc-wrap').classList.toggle('hidden', !url);
  if (url) $('quadro').src = url + '#tema=' + (document.documentElement.dataset.theme || 'dark');
  $('doc-local').innerHTML = url
    ? `<p class="nota" style="margin:8px 0 0">Arquivo deste computador. <a target="_blank" rel="noopener" href="${esc(url)}#tema=${document.documentElement.dataset.theme || 'dark'}">Abrir ${esc(t.rot)} em outra janela</a></p>`
    : '<div class="card"><p>Disponível no app do celular (precisa de login).</p></div>';
}

// ====================================================================================================
// 6. TELA DE CADA SWAP
// ====================================================================================================
function blocoSemaforo(s){
  const SD = s.saida && s.saida.vale ? s.saida : null;
  const st = statusEf(s), mot = motivoEf(s), V = SD ? SD.valor : s.valor_hoje;
  let frase = '';
  if (num(V) && st !== 'bloqueado') {
    const ref = st === 'velho' ? `Estimativa de ${fD(R.data_curva)} (desatualizada): se você pedisse para encerrar` : 'Se você pedir para encerrar hoje';
    const q = Math.round(V) < 0 ? `o banco deve cobrar perto de <b data-k="valor_hoje">${fR(V)}</b>` : Math.round(V) > 0 ? `o banco deve pagar a você perto de <b data-k="valor_hoje">${fR(V)}</b>` : 'não deve haver cobrança nem pagamento (perto de <b data-k="valor_hoje">R$ 0</b>)';
    frase = `<div class="frase">${ref}${st === 'velho' ? ' naquele dia' : ''}, ${q}${num(s.erro_reais) ? `, com margem de erro de ± <span data-k="erro_reais">${fR(s.erro_reais)}</span>` : ''}.</div>`;
  }
  const ir = (st === 'sair' || st === 'cotar') ? '<button type="button" class="btn prim" data-ir-pedir>Pedir ao assessor ↓</button>' : '';
  return `<div class="sem ${st}" data-status="${st}"><div class="rot">${SEM[st].t}</div>${num(V) ? `<div class="v-saida ${cor(V)}">${fRs(V)}</div><div class="origs">${tagOrigem(s.reais)}${tagBanco(s.reais)}</div>` : ''}${mot ? `<div class="mot">${esc(mot)}</div>` : ''}${frase}<div class="est">${SD
      ? (Math.round(SD.desconto) < 0 ? `Já inclui ${fR(SD.desconto)} a mais de perda na cotação do banco de ${fD(SD.data)}${SD.base === 'estimativa' ? ' (comparado com a estimativa do app, porque o banco não informou a marcação do mesmo dia)' : ''}.`
                                       : `O app parte do valor para encerrar que o banco informou em ${fD(SD.data)} e não desconta nada.`) + ' Continua sendo uma estimativa: a cotação é indicativa e muda ao longo do dia.'
      : (s.saida && !s.saida.vale ? `A última cotação de saída é de ${fD(s.saida.data)} e já está antiga; peça uma nova. ` : 'Ainda sem cotação de saída do banco: este é o valor de mercado estimado, e o preço real para sair costuma ser um pouco pior. ') + 'O valor que vale é a cotação que o banco informar.'}</div>${ir}</div>`;
}
function linhaTend(txt, reais){
  if (!num(reais)) return '';
  const r = Math.round(reais);
  return `<span>${txt}: ` + (r > 0 ? `<b class="pos">melhorou ${fR(reais)}</b>` : r < 0 ? `<b class="neg">piorou ${fR(reais)}</b>` : '<b>ficou igual</b>') + '</span>';
}
function blocoFalta(s){
  const f = s.falta_reais, meta = fMeta(s.meta);
  let titulo, extra = '';
  if (!num(f)) titulo = '<div class="medio">—</div>';
  else if (Math.round(f) > 0) titulo = `<div class="grande" data-k="falta_reais">${fR(f)}</div><div class="sub-p">é quanto falta para o valor de saída chegar à sua meta: ${esc(meta)}.</div>`;
  else titulo = `<div class="grande pos" data-k="falta_reais">${fR(f)}</div><div class="sub-p">acima da meta (${esc(meta)}): já passou dela.</div>`;
  if (num(s.falta_pp) && num(s.juros_hoje) && num(s.juros_alvo)) {
    extra = Math.round(s.falta_pp * 100) > 0
      ? `<p class="peq" style="margin-top:10px">Os juros de mercado para o prazo deste swap precisam cair <b data-k="falta_pp">${fPP(s.falta_pp)}</b>: de <span data-k="juros_hoje">${fPct(s.juros_hoje)}</span> para <span data-k="juros_alvo">${fPct(s.juros_alvo)}</span>.</p>`
      : `<p class="peq" style="margin-top:10px">Os juros de mercado para o prazo deste swap (${fPct(s.juros_hoje)}) já estão no nível da meta (${fPct(s.juros_alvo)}) ou melhor.</p>`;
  }
  const v = s.variacao || {};
  const tend = linhaTend('Em 1 semana', v.semana_reais) + linhaTend('Em 1 mês', v.mes_reais);
  const m12 = s.melhor_12m && s.melhor_12m.data
    ? `<p class="peq" style="margin:8px 0 0">${num(s.melhor_12m.falta_pp) && s.melhor_12m.falta_pp <= 0 ? `Nos últimos 12 meses, já esteve na meta em ${fD(s.melhor_12m.data)}.` : `Nos últimos 12 meses, o mais perto que chegou foi em ${fD(s.melhor_12m.data)}: faltavam ${fPP(s.melhor_12m.falta_pp)} de queda nos juros.`}</p>` : '';
  return `<div class="card"><div class="bloco-t">Quanto falta</div>${titulo}${extra}${tend ? `<div class="tend">${tend}</div>` : ''}${m12}</div>`;
}
function blocoEsperar(s){
  const e = s.esperar || {}, cm = e.custo_mes;
  let h = '';
  if (num(cm)) {
    const r = Math.round(cm);
    h += r < 0 ? `<div class="grande neg" data-k="custo_mes">${fR(cm)}</div><div class="sub-p">é o que custa cada mês parado.</div>`
       : r > 0 ? `<div class="grande pos" data-k="custo_mes">${fR(cm)}</div><div class="sub-p">é o que o contrato rende a seu favor a cada mês parado.</div>`
       : '<div class="medio">Perto de zero</div><div class="sub-p">por mês: com os juros parados, o valor de saída deste swap quase não muda.</div>';
  }
  if (num(e.falta_pp_12m)) {
    const joga = num(s.falta_pp) ? (e.falta_pp_12m > s.falta_pp + 0.004 ? 'contra' : e.falta_pp_12m < s.falta_pp - 0.004 ? 'a favor' : 'neutro') : 'neutro';
    h += `<p class="peq" style="margin-top:10px">Se os juros não se mexerem, daqui a 12 meses vão precisar cair <b data-k="falta_pp_12m">${fPP(e.falta_pp_12m)}</b>${num(s.falta_pp) ? ` (hoje: ${fPP(s.falta_pp)})` : ''}. ` +
      (joga === 'contra' ? 'O tempo joga contra: a cada mês parado a meta fica mais distante, mesmo sem os juros mudarem.' : joga === 'a favor' ? 'Nesse caso o tempo joga a seu favor: a meta fica mais perto mesmo sem os juros mudarem.' : 'Nesse caso o tempo não muda a distância até a meta.') + '</p>';
  }
  if (num(e.valor_12m_juros_parados)) h += `<p class="peq" style="margin:8px 0 0">Com os juros parados, o valor de saída daqui a 12 meses ficaria perto de ${fRs(e.valor_12m_juros_parados)}.</p>`;
  return `<div class="card"><div class="bloco-t">O que custa esperar</div>${h || '<p class="mut">Sem estimativa.</p>'}</div>`;
}
function blocoChance(s){
  const c = s.chance || {};
  const lin = (txt, f, k) => `<div class="chance"><div class="l1"><span>${txt}</span><b data-k="${k}">${faixa(f)}</b></div>${barraFaixa(f)}</div>`;
  return `<div class="card"><div class="bloco-t">Chance de chegar à meta</div>${lin('Nos próximos 12 meses', c.m12, 'chance_m12')}${lin('Até janeiro de 2030', c.jan30, 'chance_jan30')}<p class="nota" style="margin:12px 0 0">Simulação própria, com margem grande; serve para ter noção, não para prever.</p></div>`;
}
function blocoSeNao(s){
  const n = s.se_nao_chegar, vc = s.vencimento_caixa;
  let h = '';
  if (n) {
    h += `<p style="margin:0 0 6px">Chance de <b>não</b> chegar à meta até ${esc(n.quando || 'o fim do prazo')}: <b data-k="nao_chegar_prob">${faixa(n.prob)}</b>.</p>`;
    h += `<p class="peq" style="margin:0">Se isso acontecer, o valor de saída em ${esc(n.quando || 'lá')} fica perto de <b class="${cor(n.tipico)}" data-k="nao_chegar_tipico">${fRs(n.tipico)}</b>${fxTxt(n.tipico_faixa)} no resultado típico e <b class="${cor(n.ruim)}" data-k="nao_chegar_ruim">${fRs(n.ruim)}</b> num cenário ruim.</p>`;
  }
  if (vc) {
    h += `<p style="margin:12px 0 0">Se o swap for até o vencimento (${fD(vc.data)})${vc.prob ? `, o que acontece em ${faixaCurta(vc.prob)} das simulações` : ''}, você paga ou recebe a diferença em dinheiro:</p><div class="tres">` +
      [['Cenário bom', vc.bom, 'bom'], ['Cenário médio', vc.medio, 'medio'], ['Cenário ruim', vc.ruim, 'ruim']].map(([n2, v, k]) => `<div>${n2}<b class="${cor(v)}" data-k="caixa_${k}">${pagaRec(v)}</b></div>`).join('') + '</div>';
  }
  return `<div class="card"><div class="bloco-t">E se não chegar?</div>${h || '<p class="mut">Sem estimativa.</p>'}</div>`;
}
// pontos do gráfico que são preço informado pelo banco (não estimativa) e o motivo dos dois saltos de outubro
function legReais(s){
  const r = s.reais || []; if (!r.length) return '';
  const tem = d => s.serie[0][0] < d && s.serie[s.serie.length - 1][0] >= d;
  return `<div class="leg"><span>◆ Preço informado pelo banco ou pela assessoria (${r.length}). A linha passa por eles; entre um e outro, é estimativa.</span></div>${tem('2026-10-26') ? '<p class="peq" style="margin:8px 0 0">Os dois saltos de outubro são do mercado: os juros caíram depois do 1º turno (05/10) e dispararam depois do 2º (26/10).</p>' : ''}`;
}
function blocoGrafico(s){
  return `<div class="card"><div class="bloco-t">Valor estimado de saída nos últimos 12 meses</div><div class="graf" data-g="${s.id}"></div><div class="leg"><span>Linha cheia: valor estimado</span><span>Tracejada: sua meta, ${esc(fMeta(s.meta))}</span></div>${legReais(s)}</div>`;
}
function blocoContrato(s){
  const c = s.contrato || {};
  return `<details><summary>Dados do contrato</summary><dl>
    <dt>Valor do contrato</dt><dd>${num(c.valor) ? fR(c.valor) : '—'}</dd>
    <dt>O que você recebe</dt><dd>taxa fixa de ${fPct(c.recebe_pre)} ao ano</dd>
    <dt>O que você paga</dt><dd>${num(c.paga_pct_cdi) ? c.paga_pct_cdi.toLocaleString('pt-BR') + '% do CDI' : '—'}</dd>
    <dt>Início</dt><dd>${fD(c.inicio)}</dd>
    <dt>Vencimento</dt><dd>${fD(c.vencimento)}</dd></dl></details>`;
}

// ---- o que o banco informou por escrito: valor para encerrar × valor "na curva" do extrato × dia da contratação
function blocoBanco(s){
  const B = s.banco;
  if (!B || !B.data) return '';
  const lin = (rot, a, b) => `<div>${rot}</div><div>${a}</div><div>${b}</div>`, v = x => num(x) ? fRs(x) : '—';
  let h = `<div class="card"><div class="bloco-t">O que o banco informou em ${fD(B.data)}</div>
    <div class="duas"><div>Valor</div><div>Banco</div><div>Conta do app</div>` +
    (num(B.mercado) ? lin('Para encerrar (valor de mercado)', v(B.mercado), '—') : '') +
    (num(B.na_curva) ? lin('Na curva (o que aparece no extrato)', v(B.na_curva), v(B.na_curva_propria)) : '') +
    (num(B.dia0) ? lin('No dia da contratação', v(B.dia0), v(B.dia0_proprio)) : '') + '</div>';
  h += '<p class="peq" style="margin:8px 0 0">O valor na curva é só o acumulado até hoje entre o que você recebe e o que paga. <b>Ele não é o valor para sair</b>: para encerrar, vale o valor de mercado, que muda todos os dias. O app se calibra pelo valor de mercado informado.</p>';
  if (num(B.remuneracao)) h += `<p class="peq" style="margin:6px 0 0">Remuneração do banco e do escritório nesta operação, segundo o banco: cerca de ${fR(B.remuneracao)}.</p>`;
  return h + '</div>';
}

// ---- pedido ao assessor (uma mensagem por swap)
const TIPOS_PEDIDO = [
  {v:'cot',  t:'Pedir a cotação de saída (não executa nada)', d: () => 'O banco só informa o preço de saída. Nada é encerrado.'},
  {v:'cond', t:'Encerrar só se o valor for igual ou melhor que a minha meta', d: s => `O banco só executa se o valor de saída for igual ou melhor que a sua meta (${fMeta(s.meta)}).`},
  {v:'merc', t:'Encerrar hoje, a mercado, sem valor mínimo', d: () => 'O banco executa na hora, pelo preço do dia, seja ele qual for.'},
];
const descSwap = s => {
  const c = s.contrato || {};
  return `Swap com vencimento em ${fD(c.vencimento)}, no valor de ${num(c.valor) ? fR2(c.valor) : '—'}, em que recebo taxa fixa de ${fPct(c.recebe_pre)} ao ano e pago ${num(c.paga_pct_cdi) ? c.paga_pct_cdi.toLocaleString('pt-BR') : '—'}% do CDI` + (c.inicio ? ` (contratado em ${fD(c.inicio)}).` : '.');
};
const nomeAssessor = () => (R && R.assessor && R.assessor.nome) || 'Prezado';
function msgPedido(s, tipo){
  const a = nomeAssessor() + ', ' + saud() + '.\n\n', fim = '\n\nObrigado,\nAnderson';
  if (tipo === 'merc') {
    return a + `Peço o ENCERRAMENTO IMEDIATO do swap abaixo na minha conta:\n- ${descSwap(s)}\n  Referência no meu acompanhamento: ${fRs(s.valor_hoje)} (estimativa de ${fD(R.data_curva)}).\n\nOs valores acima são estimativas minhas, só para referência. Por favor, executem hoje, a mercado, e me confirmem por escrito o valor efetivo de liquidação.\n\nEsta é uma ordem expressa de encerramento.` + fim;
  }
  if (tipo === 'cond') {
    return a + `Peço a COTAÇÃO FIRME de saída e o ENCERRAMENTO do swap abaixo, condicionado ao valor mínimo:\n- ${descSwap(s)}\n  Encerrar somente se o valor de liquidação for igual ou melhor que ${fMin(s.meta)}.\n\nSe a cotação de hoje atingir esse valor, executem hoje e me confirmem por escrito o valor efetivo de liquidação. Se não atingir, por favor NÃO executem e me informem por escrito a cotação firme de saída.` + fim;
  }
  return a + `Peço a cotação firme de saída, hoje, do swap abaixo:\n- ${descSwap(s)}\n\nÉ só um pedido de cotação: por favor, não executem nada. Me informem por escrito o valor de liquidação (e se é a meu favor ou contra mim) e até que horas essa cotação vale.` + fim;
}
const assuntoPedido = tipo => (tipo === 'merc' ? 'ORDEM: encerramento imediato de swap' : tipo === 'cond' ? 'ORDEM CONDICIONADA: cotação e encerramento de swap' : 'Pedido de cotação de saída de swap') + ' — Anderson';
function linksContato(assunto, corpo){
  const A = (R && R.assessor) || {};
  const mail = 'mailto:' + (A.email || '') + '?' + (A.cc ? 'cc=' + encodeURIComponent(A.cc) + '&' : '') + 'subject=' + encodeURIComponent(assunto) + '&body=' + encodeURIComponent(corpo);
  const wa = (A.whatsapp ? 'https://wa.me/' + String(A.whatsapp).replace(/\D/g, '') : 'https://wa.me/') + '?text=' + encodeURIComponent(corpo);
  return {mail, wa};
}
async function copiarTexto(ta, btn){
  const txt = ta.value, ant = btn.textContent;
  try { await navigator.clipboard.writeText(txt); }
  catch (e) { ta.removeAttribute('readonly'); ta.select(); ta.setSelectionRange(0, 99999); try { document.execCommand('copy'); } catch (e2) {} ta.setAttribute('readonly', ''); }
  btn.textContent = 'Copiado'; setTimeout(() => { btn.textContent = ant; }, 1800);
}
function blocoPedido(s){
  return `<div class="card" id="pedir-${s.id}"><div class="bloco-t">Pedir ao assessor</div>
    <p class="peq">Escolha o tipo de pedido. O app só monta a mensagem e abre o rascunho: quem envia é você.</p>
    <div class="tipos" role="radiogroup" aria-label="Tipo de pedido">${TIPOS_PEDIDO.map((p, i) => `<label class="tipo${i === 0 ? ' on' : ''}"><input type="radio" name="tp-${s.id}" value="${p.v}"${i === 0 ? ' checked' : ''}><span><b>${p.t}</b><small>${esc(p.d(s))}</small></span></label>`).join('')}</div>
    <div class="alerta hidden" data-alerta role="alert"></div>
    <label for="msg-${s.id}">Mensagem</label>
    <textarea id="msg-${s.id}" class="msgbox" readonly rows="9"></textarea>
    <div class="acoes"><a class="btn prim" data-mail target="_blank" rel="noopener" href="#">Abrir e-mail</a><a class="btn" data-wa target="_blank" rel="noopener" href="#">Abrir WhatsApp</a><button type="button" class="btn" data-copiar>Copiar mensagem</button><button type="button" class="btn precisa-login" data-anotar>Anotar no diário</button></div>
    <p class="nota" style="margin:0">Os botões só abrem o rascunho. Nada é enviado sem você apertar “enviar”. Depois de enviar, use “Anotar no diário” para guardar o registro.</p>
    <details class="precisa-login" style="margin-top:12px" data-cq><summary><b>Registrar a cotação de saída que o banco informou</b></summary>
      <p class="peq" style="margin:8px 0 0">É o preço pelo qual o banco encerraria este swap naquele dia. Com ela, o app passa a mostrar o valor real para sair, e não só a estimativa.</p>
      <div class="lin"><label for="cq-${s.id}">Valor informado (com o sinal de menos se for contra você)</label><input id="cq-${s.id}" inputmode="decimal" placeholder="ex.: -1.234,56"><div class="prev" data-cqprev></div></div>
      <label for="cd-${s.id}">Data da cotação</label><input id="cd-${s.id}" type="date">
      <button type="button" class="pri" data-cqbtn>Registrar a cotação</button><div class="msg" data-cqmsg></div></details></div>`;
}
function ligarPedido(sec, s){
  const card = sec.querySelector('#pedir-' + s.id); if (!card) return;
  const ta = card.querySelector('textarea');
  const atualizar = () => {
    const tipo = (card.querySelector('input[type=radio]:checked') || {}).value || 'cot';
    card.querySelectorAll('.tipo').forEach(l => l.classList.toggle('on', l.querySelector('input').checked));
    const m = msgPedido(s, tipo), L = linksContato(assuntoPedido(tipo), m);
    ta.value = m;
    card.querySelector('[data-mail]').href = L.mail; card.querySelector('[data-wa]').href = L.wa;
    const al = card.querySelector('[data-alerta]');
    if (tipo === 'merc') {
      al.innerHTML = `<b>Atenção:</b> sem valor mínimo, o banco executa pelo preço do dia. Pela estimativa de ${fD(R.data_curva)}, isso significa realizar perto de <b data-k="alerta_valor">${fRs(s.valor_hoje)}</b>` + (num(s.erro_reais) ? ` (margem de erro de ± ${fR(s.erro_reais)}; o valor do banco pode ser pior).` : '; o valor do banco pode ser pior.');
      al.classList.remove('hidden');
    } else if (tipo === 'cond' && VELHO) {
      al.innerHTML = 'Os dados do app estão desatualizados. Este pedido continua seguro, porque quem decide é a cotação do banco.'; al.classList.remove('hidden');
    } else al.classList.add('hidden');
  };
  card.querySelectorAll('input[type=radio]').forEach(r => r.addEventListener('change', atualizar));
  card.querySelector('[data-copiar]').onclick = e => copiarTexto(ta, e.currentTarget);
  const cq = card.querySelector('[data-cq]');
  if (cq && !LOCAL) {
    const inV = cq.querySelector('#cq-' + s.id), inD = cq.querySelector('#cd-' + s.id), pv = cq.querySelector('[data-cqprev]'), ms = cq.querySelector('[data-cqmsg]');
    const cm = (t, tipo = '') => { ms.textContent = t; ms.className = 'msg ' + tipo; };
    if (!inD.value) inD.value = hojeISO();
    inV.addEventListener('input', () => { const v = lerMeta(inV.value);
      pv.innerHTML = v == null ? '' : isNaN(v) ? 'valor não reconhecido' : 'banco informou: <b class="' + cor(v) + '">' + fRs(v) + '</b>' + (v < 0 ? ' (contra você)' : v > 0 ? ' (a seu favor)' : '') +
        (v > 0 && s.valor_hoje < 0 ? '<br><span class="neg">Atenção: a estimativa de hoje é negativa. Se o banco cobra esse valor, digite com o sinal de menos.</span>' : ''); });
    cq.querySelector('[data-cqbtn]').onclick = async e => {
      const v = lerMeta(inV.value), btn = e.currentTarget;
      if (v == null || isNaN(v)) return cm('Digite o valor informado pelo banco.', 'err');
      if (!inD.value || inD.value > hojeISO()) return cm('Informe a data da cotação (hoje ou antes).', 'err');
      btn.disabled = true; cm('Registrando…');
      const ins = await sb.from('posicao_informada').insert({data_ref: inD.value, tipo: 'saida', [s.id]: v, observacao: 'cotação de saída registrada na aba do swap'});
      btn.disabled = false;
      if (ins.error) return cm('Não foi possível registrar: ' + txtErro(ins.error), 'err');
      await sb.from('contatos_assessor').insert({data_contato: inD.value, swap: s.id, tipo: 'resposta_banco', canal: 'email',
        texto: 'Cotação firme de saída informada pelo banco: ' + fRs(v) + '.', cotacao_informada: v});     // também fica no diário
      cm('Registrada. O PC confere e passa a usar na próxima atualização (20h30). Também ficou anotada no diário.', 'ok'); inV.value = ''; pv.textContent = '';
    };
  }
  const an = card.querySelector('[data-anotar]');
  if (an) an.onclick = () => {
    const tipo = (card.querySelector('input[type=radio]:checked') || {}).value || 'cot';
    PRE_DIARIO = {swap: s.id, tipo: {cot:'cotacao', cond:'ordem_condicionada', merc:'ordem_mercado'}[tipo] || 'outro', texto: ta.value};
    abrir('diario');
  };
  atualizar();
}
function renderSwap(id){
  const sec = $('tela-' + id), s = swapPorId(id);
  if (!R) { sec.innerHTML = vazioResumo(); return; }
  if (!s) { sec.innerHTML = '<div class="card"><p>Este swap não está no resumo enviado.</p></div>'; return; }
  sec.innerHTML = blocoSemaforo(s) + blocoPct(s.id) + `<div class="grade">${blocoFalta(s)}${blocoEsperar(s)}</div><div class="grade">${blocoChance(s)}${blocoSeNao(s)}</div>` +
    (s.serie && s.serie.length > 1 ? blocoGrafico(s) : '') + blocoBanco(s) + blocoPedido(s) + blocoContrato(s);
  ligarEvo(sec);
  const g = sec.querySelector('.graf'); if (g) g._g = {serie:s.serie, meta:s.meta, reais:s.reais};
  const ir = sec.querySelector('[data-ir-pedir]'); if (ir) ir.onclick = () => sec.querySelector('#pedir-' + s.id).scrollIntoView({behavior:'smooth', block:'start'});
  ligarPedido(sec, s);
  redesenharGraficos();
}

// ====================================================================================================
// 7. GRÁFICO PRÓPRIO (SVG, sem biblioteca)
// ====================================================================================================
function passoBonito(x){ const e = Math.pow(10, Math.floor(Math.log10(x))), f = x / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; }
const fCurto = v => { if (Math.round(v) === 0) return 'R$ 0'; const a = Math.abs(v), s = v < 0 ? '−' : ''; return a >= 1000 ? s + 'R$ ' + (a / 1000).toLocaleString('pt-BR', {maximumFractionDigits:1}) + ' mil' : s + 'R$ ' + Math.round(a); };
function desenharGrafico(el){
  const g = el._g; if (!g || !g.serie || g.serie.length < 2) return;
  const W = Math.floor(el.clientWidth); if (W < 60) return;
  const n = g.serie.length, H = W < 520 ? 210 : 250, pl = 72, pr = 12, pt = 12, pb = 28;
  const vals = g.serie.map(p => p[1]); let lo = Math.min(...vals), hi = Math.max(...vals);
  if (num(g.meta)) { lo = Math.min(lo, g.meta); hi = Math.max(hi, g.meta); }
  if (hi === lo) { hi += 1; lo -= 1; }
  const pad = (hi - lo) * .08; lo -= pad; hi += pad;
  const X = i => pl + (W - pl - pr) * i / (n - 1), Y = v => pt + (H - pt - pb) * (hi - v) / (hi - lo);
  const passo = passoBonito((hi - lo) / 4), ticks = [];
  for (let v = Math.ceil(lo / passo) * passo; v <= hi; v += passo) ticks.push(Math.abs(v) < passo / 1e6 ? 0 : v);
  const linha = g.serie.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('');
  const xs = [0, Math.round((n - 1) / 2), n - 1];
  const ult = g.serie[n - 1];
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Valor estimado de saída nos últimos 12 meses. Hoje: ${fRs(ult[1])}.">
    ${ticks.map(v => `<line x1="${pl}" x2="${W - pr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--grid)" stroke-width="1"/><text x="${pl - 6}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end" font-size="12" fill="var(--fg2)">${fCurto(v)}</text>`).join('')}
    ${xs.map((i, k) => `<text x="${X(i).toFixed(1)}" y="${H - 7}" text-anchor="${k === 0 ? 'start' : k === 2 ? 'end' : 'middle'}" font-size="12" fill="var(--fg2)">${fMA(g.serie[i][0])}</text>`).join('')}
    ${num(g.meta) ? `<line x1="${pl}" x2="${W - pr}" y1="${Y(g.meta).toFixed(1)}" y2="${Y(g.meta).toFixed(1)}" stroke="var(--fg2)" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${W - pr}" y="${(Y(g.meta) - 5).toFixed(1)}" text-anchor="end" font-size="12" font-weight="600" fill="var(--fg2)">meta: ${fCurto(g.meta)}</text>` : ''}
    <path d="${linha}L${X(n - 1).toFixed(1)} ${H - pb}L${pl} ${H - pb}Z" fill="var(--s1)" opacity=".09"/>
    <path d="${linha}" fill="none" stroke="var(--s1)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <circle cx="${X(n - 1).toFixed(1)}" cy="${Y(ult[1]).toFixed(1)}" r="5" fill="var(--s1)" stroke="var(--surface)" stroke-width="2"/>
    ${(g.reais || []).map(p => { let i = -1; g.serie.forEach((q, j) => { if (q[0] <= p[0]) i = j; }); if (i < 0) return ''; const x = X(i), y = Y(g.serie[i][0] === p[0] ? g.serie[i][1] : p[1]); return `<path class="real" d="M${x.toFixed(1)} ${(y - 6).toFixed(1)}l6 6l-6 6l-6 -6z" fill="var(--fg)" stroke="var(--surface)" stroke-width="2"/>`; }).join('')}
    <g class="cruz" style="display:none"><line y1="${pt}" y2="${H - pb}" stroke="var(--fg3)" stroke-width="1"/><circle r="4.5" fill="var(--bg)" stroke="var(--s1)" stroke-width="2"/></g>
    <rect x="${pl}" y="${pt}" width="${W - pl - pr}" height="${H - pt - pb}" fill="transparent"/></svg><div class="gtip">Hoje (${fD(ult[0])}): <b>${fRs(ult[1])}</b>. Toque no gráfico para ver outra data.</div>`;
  const sv = el.querySelector('svg'), cruz = sv.querySelector('.cruz'), tip = el.querySelector('.gtip');
  const mover = ev => {
    const r = sv.getBoundingClientRect(), x = (ev.clientX - r.left) * (W / r.width);
    const i = Math.max(0, Math.min(n - 1, Math.round((x - pl) / (W - pl - pr) * (n - 1))));
    cruz.style.display = ''; cruz.querySelector('line').setAttribute('x1', X(i)); cruz.querySelector('line').setAttribute('x2', X(i));
    const c = cruz.querySelector('circle'); c.setAttribute('cx', X(i)); c.setAttribute('cy', Y(g.serie[i][1]));
    const pr = (g.reais || []).find(p => p[0] === g.serie[i][0]);
    tip.innerHTML = `${fD(g.serie[i][0])}: <b>${fRs(g.serie[i][1])}</b> ${pr ? (pr[3] ? '(informado, valor aproximado)' : '(preço informado)') : '(estimativa)'}`;
  };
  sv.addEventListener('pointermove', mover); sv.addEventListener('pointerdown', mover);
}
function redesenharGraficos(){
  document.querySelectorAll('.tela.on .graf').forEach(desenharGrafico);
}
let _rz = null;
window.addEventListener('resize', () => { clearTimeout(_rz); _rz = setTimeout(redesenharGraficos, 120); });

// ====================================================================================================
// 7b. SITUAÇÃO (tela inicial) e NESTE APARELHO
// ====================================================================================================
function miniGrafico(serie, meta){
  if (!serie || serie.length < 2) return '';
  const W = 240, H = 44, vs = serie.map(p => p[1]).concat(num(meta) ? [meta] : []), lo = Math.min(...vs), hi = Math.max(...vs), a = hi - lo || 1;
  const X = i => 3 + (W - 8) * i / (serie.length - 1), Y = v => 5 + (H - 10) * (hi - v) / a, u = serie.length - 1;
  return `<svg class="mini" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${num(meta) ? `<line x1="0" x2="${W}" y1="${Y(meta).toFixed(1)}" y2="${Y(meta).toFixed(1)}" stroke="var(--fg3)" stroke-width="1.5" stroke-dasharray="5 4" vector-effect="non-scaling-stroke"/>` : ''}<path d="${serie.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('')}" fill="none" stroke="var(--s1)" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/><path d="M${X(u).toFixed(1)} ${Y(serie[u][1]).toFixed(1)}h.01" stroke="var(--s1)" stroke-width="8" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}
function renderSituacao(){
  const sec = $('tela-situacao');
  if (!R) { sec.innerHTML = vazioResumo(); return; }
  const C = R.carteira || {}, ordem = ['s30a', 's35', 's30b'].map(swapPorId).filter(Boolean);
  const prontos = ordem.filter(s => ['cotar', 'sair'].includes(statusEf(s))).length, bloq = ordem.some(s => ['velho', 'bloqueado'].includes(statusEf(s)));
  const metas = ordem.map(s => s.meta), metaTot = metas.every(num) ? metas.reduce((a, b) => a + b, 0) : null;
  const vr = v => !num(v) ? '—' : Math.round(v) === 0 ? 'igual' : `<b class="${cor(v)}">${fRs(v)}</b>`;
  let h = `<div class="sit-hero"><div class="sit-num"><div class="kicker">Carteira: sair dos três hoje</div>
      <div class="sit-valor ${cor(C.valor_hoje)}" data-k="sit_carteira">${fRs(C.valor_hoje)}</div>
      <div class="origs">${tagOrigem(C.reais)}${tagBanco(C.reais)}</div>
      <p class="mut">${num(C.erro_reais) ? `Margem de erro de ± ${fR(C.erro_reais)}. ` : ''}O valor que vale é a cotação que o banco informar.</p></div>
    <dl class="sit-lado"><div><dt>Na meta</dt><dd>${bloq ? 'sem sinal' : `${prontos} de ${ordem.length}`}</dd></div>
      ${num(C.custo_mes) ? `<div><dt>Cada mês parado</dt><dd class="${cor(C.custo_mes)}">${fRs(C.custo_mes)}</dd></div>` : ''}
      <div><dt>Decisões na agenda</dt><dd data-pend>—</dd></div></dl>
    <div class="acoes"><button type="button" class="btn prim" data-ir="saida">Plano de saída</button><button type="button" class="btn" data-ir="carteira">Abrir carteira</button></div></div>`;
  h += '<div class="sit-swaps">' + ordem.map(s => {
    const st = statusEf(s), v = s.variacao || {}, f = s.falta_reais;
    return `<button type="button" class="sit-swap ${st}" data-ir="${s.id}"><span class="sit-cab"><span class="sit-nome">${esc(s.rotulo)}</span><span class="chip ${st}">${SEM[st].c}</span></span>
      <span class="sit-v ${cor(s.valor_hoje)}" data-k="sit_${s.id}">${fRs(s.valor_hoje)}</span>
      <span class="origs">${tagOrigem(s.reais)}${tagBanco(s.reais)}</span>
      ${miniGrafico(s.serie, s.meta)}
      <span class="sit-dl"><span>Sua meta</span><span>${esc(fMeta(s.meta))}</span><span>Falta</span><span>${!num(f) ? '—' : Math.round(f) > 0 ? fR(f) : 'nada, já na meta'}</span>
        <span>Em 1 semana</span><span>${vr(v.semana_reais)}</span><span>Em 1 mês</span><span>${vr(v.mes_reais)}</span></span></button>`;
  }).join('') + '</div>';
  if (C.serie && C.serie.length > 1) h += `<div class="card"><h2>A carteira nos últimos 12 meses</h2><div class="graf" data-g="situacao"></div><div class="leg"><span>Linha cheia: valor estimado para sair dos três</span>${metaTot == null ? '' : `<span>Tracejada: soma das metas, ${esc(fMeta(metaTot))}</span>`}</div>${legReais(C)}</div>`;
  h += '<p class="nota">Nos cartões, o traço pequeno é o valor de saída em 12 meses e a linha tracejada é a sua meta. Variação positiva é perda que diminuiu.</p>';
  sec.innerHTML = h;
  const g = sec.querySelector('.graf'); if (g) g._g = {serie: C.serie, meta: metaTot, reais: C.reais};
  sec.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => abrir(b.dataset.ir));
  pendNaSituacao(); redesenharGraficos();
}
function pendNaSituacao(){
  const el = document.querySelector('#tela-situacao [data-pend]'); if (!el || !AG_DEC) return;
  if (AG_ERRO) { el.textContent = 'sem conexão para ler'; return; }
  const n = itensAgenda().filter(it => estadoItem(it).pend).length;
  el.innerHTML = `<button type="button" class="link">${n === 0 ? 'nenhuma' : n}</button>`; el.firstChild.onclick = () => abrir('agenda');
}
const instalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function renderAparelho(aviso){
  const sec = $('tela-aparelho');
  if (LOCAL) {
    sec.innerHTML = `<div class="card"><h2>Este computador</h2><p>O app deste PC é um arquivo local: abre sem internet e sem senha, com os números da última atualização${R && R.gerado_em ? ` (${esc(R.gerado_em)})` : ''}.</p>
      <p class="mut">A atualização roda sozinha todo dia às 20h30, com o PC ligado. Se a janela estava aberta nessa hora, os números novos entram quando você voltar a ela.</p></div>`;
    return;
  }
  const liga = guardarLigado(), g = guardado(), iphone = /iPhone|iPad/.test(navigator.userAgent);
  sec.innerHTML = `<div class="card"><h2>Guardar os números neste aparelho</h2>
      <label class="chk"><input type="checkbox" id="apLiga"${liga ? ' checked' : ''}><span><b>Consultar sem internet</b><br>Guarda aqui a última cópia dos números dos swaps. Quem abrir este aparelho desbloqueado consegue vê-la sem senha. Vem desligado.</span></label>
      <p class="mut" id="apSit">${g ? `Cópia guardada em ${fdt(g.em)}.` : 'Nenhum número guardado neste aparelho.'}</p>
      <button type="button" class="btn perigo" id="apApaga"${g || liga ? '' : ' disabled'}>Apagar deste aparelho</button>
      <div class="msg ok" role="status">${esc(aviso || '')}</div>
      <p class="nota">“Sair” também apaga. A cópia traz as telas dos swaps e da carteira; diário, envios, documentos técnicos e dados sempre pedem internet.</p></div>
    <div class="card"><h2>Instalar como aplicativo</h2>${instalado() ? '<p class="mut">Já está instalado: você abriu pelo ícone.</p>' : iphone || !/Windows/.test(navigator.userAgent)
      ? '<ol class="passos"><li>Abra esta página no Safari.</li><li>Toque em Compartilhar, o quadrado com a seta para cima.</li><li>Escolha “Adicionar à Tela de Início” e confirme.</li><li>Abra pelo ícone novo e entre com a sua senha uma vez.</li></ol>'
      : '<p class="mut">No Chrome ou no Edge, use o botão de instalar no fim da barra de endereço.</p>'}</div>
    <div class="card"><h2>Situação do app</h2><dl class="cmp"><dt>Conexão</dt><dd>${navigator.onLine ? 'com internet' : 'sem internet'}</dd><dt>Abre sem internet</dt><dd>${navigator.serviceWorker && navigator.serviceWorker.controller ? 'sim' : 'ainda não: recarregue uma vez'}</dd><dt>Versão</dt><dd>${esc(MINHA_VERSAO || '—')}</dd></dl></div>`;
  $('apLiga').onchange = e => {
    let txt;
    if (e.target.checked) {
      try { localStorage.setItem(CH_LIGA, '1'); } catch (x) {}
      const ok = guardarLigado() && (DO_APARELHO || !BRUTO || guardarNoAparelho());
      txt = !ok ? 'Este aparelho não deixou guardar.' : BRUTO ? 'Pronto: guardado.' : 'Ligado. A cópia entra assim que os números carregarem.';
    } else { limparAparelho(); txt = 'Desligado e apagado deste aparelho.'; }
    renderAparelho(txt);
  };
  $('apApaga').onclick = () => { limparAparelho(); renderAparelho('Apagado deste aparelho. A opção também foi desligada.'); };
}

// ====================================================================================================
// 8. CARTEIRA
// ====================================================================================================
function renderCarteira(){
  const sec = $('tela-carteira'), C = R && R.carteira;
  if (!R) { sec.innerHTML = vazioResumo(); return; }
  if (!C) { sec.innerHTML = '<div class="card"><p>A carteira não está no resumo enviado.</p></div>'; return; }
  const sit = String(C.situacao || '').toLowerCase();
  const tipo = sit.indexOf('luc') === 0 ? 'luc' : sit.indexOf('prej') === 0 ? 'prej' : (num(C.valor_hoje) ? (C.valor_hoje < 0 ? 'prej' : C.valor_hoje > 0 ? 'luc' : 'zero') : 'zero');
  const rot = tipo === 'luc' ? 'LUCRO de' : tipo === 'prej' ? 'PREJUÍZO de' : 'RESULTADO de';
  const ordem = ['s30a', 's35', 's30b'].map(swapPorId).filter(Boolean);
  const metas = (R.swaps || []).map(s => s.meta), metaTot = metas.every(num) ? metas.reduce((a, b) => a + b, 0) : null;
  const todosZero = metas.length && metas.every(m => m === 0);
  let h = `<div class="hero ${tipo}"><span class="rot">${rot}</span><b class="valor" data-k="carteira_valor_hoje">${fR(C.valor_hoje)}</b><div class="origs">${tagOrigem(C.reais)}${tagBanco(C.reais)}</div><div class="sub-p">é o que a carteira toda valeria se os três swaps fossem encerrados hoje (estimativa)${num(C.erro_reais) ? `, com margem de erro de ± <span data-k="carteira_erro">${fR(C.erro_reais)}</span>` : ''}. O valor que vale é a cotação que o banco informar.${C.swaps_com_cotacao ? ` Com ${C.swaps_com_cotacao === 1 ? 'a cotação de saída registrada' : 'as cotações de saída registradas'}, o valor para sair de tudo hoje seria perto de <b>${fRs(C.valor_saida)}</b>${Math.round(C.desconto_saida) < 0 ? ` (${fR(C.desconto_saida)} a mais do que o valor de mercado)` : ''}.` : ''}</div></div>`;
  h += blocoPct('carteira');
  h += '<div class="bloco-t">Cada swap</div>' + ordem.map(s => {
    const st = statusEf(s);
    return `<button type="button" class="linha-sw" data-ir="${s.id}"><span class="n">${esc(s.rotulo)}</span><span class="v ${cor(s.valor_hoje)}" data-k="${s.id}_valor_hoje">${fRs(s.valor_hoje)}</span><span class="m">Meta: ${esc(fMeta(s.meta))}</span><span class="chip ${st}">${SEM[st].c}</span></button>`;
  }).join('');
  h += '<div class="grade" style="margin-top:12px">';
  if (num(C.custo_mes)) h += `<div class="card"><div class="bloco-t">O que custa esperar, somando os três</div><div class="medio ${cor(C.custo_mes)}" data-k="carteira_custo_mes">${fR(C.custo_mes)} por mês</div><p class="peq" style="margin-top:6px">${Math.round(C.custo_mes) < 0 ? 'É quanto a carteira perde a cada mês parada, se os juros não se mexerem.' : 'É quanto a carteira ganha a cada mês parada, se os juros não se mexerem.'}</p></div>`;
  const CB = C.banco;
  if (CB && num(CB.dia0)) h += `<div class="card"><div class="bloco-t">Valor no dia da contratação</div><div class="medio" data-k="carteira_entrada">${fRs(CB.dia0)}</div><p class="peq" style="margin-top:6px">Soma dos três, informada pelo banco em ${fD(CB.data)}: é quanto os swaps já valiam contra você no primeiro dia.${num(CB.remuneracao) ? ` Remuneração do banco e do escritório, segundo o banco: cerca de ${fR(CB.remuneracao)}.` : ''}${num(CB.dia0_proprio) ? ` Conta do app para o primeiro dia: ${fRs(CB.dia0_proprio)}.` : ''}</p></div>`;
  else if (C.custo_entrada_estimado) h += `<div class="card"><div class="bloco-t">Custo de entrada (estimado)</div><div class="medio" data-k="carteira_entrada">${fR(C.custo_entrada_estimado.min)} a ${fR(C.custo_entrada_estimado.max)}</div><p class="peq" style="margin-top:6px">É uma estimativa do que o banco ganhou, embutido no preço, quando os swaps foram contratados.</p></div>`;
  h += '</div>';
  if (CB && CB.data) {
    let b = `<div class="card inf"><div class="bloco-t">O que o banco informou em ${fD(CB.data)}</div><dl>`;
    if (num(CB.mercado)) b += `<dt>Para encerrar os três (valor de mercado)</dt><dd>${fRs(CB.mercado)}</dd>`;
    if (num(CB.na_curva)) b += `<dt>Valor na curva (o que aparece no extrato)</dt><dd>${fRs(CB.na_curva)}</dd>`;
    if (CB.garantias && num(CB.garantias.total)) b += `<dt>Garantia bloqueada${CB.garantias.ativos ? ' (' + esc(CB.garantias.ativos) + ')' : ''}</dt><dd>${fR(CB.garantias.total)}</dd>`;
    if (CB.validade_cotacao) b += `<dt>Validade de uma cotação</dt><dd>${esc(CB.validade_cotacao)}</dd>`;
    if (CB.ordem_condicional === false) b += '<dt>Ordem de saída programada</dt><dd>o banco não aceita</dd>';
    if (CB.custo_extra_saida === false) b += '<dt>Custo para sair, além do valor de mercado</dt><dd>não há</dd>';
    if (CB.compensa_prejuizo === false) b += '<dt>Abater no imposto o prejuízo de um swap</dt><dd>não é possível</dd>';
    if (CB.garantias && CB.garantias.descontos) b += `<dt>Desconto dos títulos em garantia</dt><dd style="font-weight:400">${esc(CB.garantias.descontos)}</dd>`;
    b += `</dl><p class="peq" style="margin:10px 0 0">O valor na curva não é o valor para sair. Sem ordem programada, o pedido de encerramento tem de partir de você, no dia, dentro do horário do mercado.</p>
      <div class="acoes"><button type="button" class="btn" data-ir="roteiro">Ver a resposta completa do banco</button></div></div>`;
    h += b;
  }
  h += `<div class="card"><div class="bloco-t">Chance de chegar à meta</div>
    <div class="chance"><div class="l1"><span>Chance de os três chegarem ${todosZero ? 'a zero (sem perda)' : 'à meta'}</span><b data-k="chance_todos_zero">${faixa(C.chance_todos_zero)}</b></div>${barraFaixa(C.chance_todos_zero)}</div>
    <div class="chance"><div class="l1"><span>Chance de nenhum chegar</span><b data-k="chance_nenhum">${faixa(C.chance_nenhum)}</b></div>${barraFaixa(C.chance_nenhum)}</div>`;
  if (C.se_nenhum_chegar) h += `<p class="peq" style="margin:12px 0 0">Se nenhum chegar, o valor da carteira em ${esc(C.se_nenhum_chegar.quando || 'lá')} fica perto de <b class="${cor(C.se_nenhum_chegar.tipico)}">${fRs(C.se_nenhum_chegar.tipico)}</b>${fxTxt(C.se_nenhum_chegar.tipico_faixa)} no resultado típico e <b class="${cor(C.se_nenhum_chegar.ruim)}">${fRs(C.se_nenhum_chegar.ruim)}</b> num cenário ruim.</p>`;
  h += '<p class="nota" style="margin:10px 0 0">Simulação própria, com margem grande; serve para ter noção, não para prever.</p></div>';
  if (C.caixa_2030) h += `<div class="card"><div class="bloco-t">Os swaps de 2030 até o vencimento</div><p style="margin:0">Se os dois forem até o vencimento (${fD(C.caixa_2030.data)})${C.caixa_2030.prob ? `, o que acontece em ${faixaCurta(C.caixa_2030.prob)} das simulações` : ''}, você paga ou recebe a diferença em dinheiro. É o dinheiro que precisa estar disponível nessa data:</p><div class="tres">${[['Cenário bom', C.caixa_2030.bom, 'bom'], ['Cenário médio', C.caixa_2030.medio, 'medio'], ['Cenário ruim', C.caixa_2030.ruim, 'ruim']].map(([n2, v, k]) => `<div>${n2}<b class="${cor(v)}" data-k="carteira_caixa_${k}">${pagaRec(v)}</b></div>`).join('')}</div></div>`;
  if (C.serie && C.serie.length > 1) h += `<div class="card"><div class="bloco-t">Valor estimado da carteira nos últimos 12 meses</div><div class="graf" data-g="carteira"></div><div class="leg"><span>Linha cheia: total dos três swaps</span>${metaTot == null ? '' : `<span>Tracejada: soma das metas, ${esc(fMeta(metaTot))}</span>`}</div>${legReais(C)}</div>`;
  sec.innerHTML = h;
  ligarEvo(sec);
  const g = sec.querySelector('.graf'); if (g) g._g = {serie:C.serie, meta:metaTot, reais:C.reais};
  sec.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => abrir(b.dataset.ir));
  redesenharGraficos();
}

// ====================================================================================================
// 9. NOVO SWAP
// ====================================================================================================
// ---- conta do dia da entrada (igual à do PC): quanto vale, no primeiro dia, um swap novo de 'valor' à taxa 'taxa'
function custoEntrada(N, valor, taxa){
  const c = N.calc; if (!c || !num(c.r) || !num(c.n)) return null;
  const d = Math.pow(1 + c.r / 100, 1 / 252) - 1;
  return valor * (Math.pow(1 + taxa / 100, c.n / 252) - Math.pow(1 + c.pct * d, c.n)) / Math.pow(1 + c.r / 100, c.n / 252);
}
// ---- interpolação na grade valor × taxa da simulação
function naGrade(N, valor, taxa){
  const G = N.grade; if (!G || !G.celulas) return null;
  const V = G.valores, T = G.taxas, nt = T.length;
  const pos = (arr, x) => { x = Math.min(Math.max(x, arr[0]), arr[arr.length - 1]); let i = 0; while (i < arr.length - 2 && x > arr[i + 1]) i++; return [i, (x - arr[i]) / (arr[i + 1] - arr[i])]; };
  const [iv, fv] = pos(V, valor), [it, ft] = pos(T, taxa);
  const cel = (a, b) => G.celulas[a * nt + b];
  const out = {};
  G.colunas.forEach((k, j) => { out[k] = cel(iv, it)[j] * (1 - fv) * (1 - ft) + cel(iv + 1, it)[j] * fv * (1 - ft) + cel(iv, it + 1)[j] * (1 - fv) * ft + cel(iv + 1, it + 1)[j] * fv * ft; });
  const mil = v => Math.round(v / 1000) * 1000;
  return {chance: {min: out.chance_min, max: out.chance_max}, tipico: mil(out.tipico), tipico_faixa: {min: mil(out.tipico_min), max: mil(out.tipico_max)},
          pior_caso: mil(out.pior_caso), pior_hoje: {min: out.pior_hoje_min, max: out.pior_hoje_max}, c2030: {min: out.c2030_min, max: out.c2030_max},
          cen: G.tem_cenarios ? {otimista: mil(out.cen_otimista), base: mil(out.cen_base), premio: mil(out.cen_premio), estresse: mil(out.cen_estresse)} : null,
          fora: valor < V[0] || valor > V[V.length - 1] || taxa < T[0] || taxa > T[T.length - 1]};
}
const CHAVE_OFERTA = 'ofertaAssessorV1';
function ofertaSalva(N){
  const srv = N.oferta_assessor && num(N.oferta_assessor.taxa) ? N.oferta_assessor : null;
  let loc = null;
  try { const o = JSON.parse(localStorage.getItem(CHAVE_OFERTA) || 'null'); if (o && num(o.valor) && num(o.taxa)) loc = o; } catch (e) {}
  if (loc && srv) return String(loc.data || '') > String(srv.data || '') ? loc : srv;     // a mais recente
  return loc || srv;
}
// ---- registro da proposta oficial: a 1ª linha do texto é lida pelo PC; o resto é para você ler no diário
function linhaProposta(o){
  const n = (k, v, casas) => num(v) ? '|' + k + '=' + v.toFixed(casas) : '';
  return 'PROPOSTA' + n('valor', o.valor, 2) + n('taxa', o.taxa, 4) + n('cdi', o.cdi, 2) + (o.venc ? '|venc=' + o.venc : '') + (o.data ? '|data=' + o.data : '') +
    n('justa', o.justa, 4) + n('saida', o.saida, 2) + n('rem', o.rem, 2) + (o.arq ? '|arq=' + o.arq : '');
}
function textoProposta(o){
  let t = `Proposta de novo swap recebida do banco: ${fR(o.valor)} a ${fTaxa(o.taxa)} ao ano, pagando ${o.cdi.toLocaleString('pt-BR')}% do CDI, vencimento ${fD(o.venc)}. Data da proposta: ${fD(o.data)}.`;
  if (num(o.justa)) t += ` Taxa justa de mercado informada pelo banco: ${fTaxa(o.justa)} ao ano.`;
  if (num(o.saida)) t += ` Valor de saída no dia da contratação informado pelo banco: ${fRs(o.saida)}.`;
  if (num(o.rem)) t += ` Remuneração do banco e do escritório informada: ${fR(o.rem)}.`;
  if (o.obs) t += ' Observação: ' + o.obs;
  return t;
}
const fTaxa = t => t.toLocaleString('pt-BR', {minimumFractionDigits:2, maximumFractionDigits:2}) + '%';
function renderNovo(){
  const sec = $('tela-novo'), N = R && R.novo_swap;
  if (!R) { sec.innerHTML = vazioResumo(); return; }
  if (!N) { sec.innerHTML = '<div class="card"><h2>Novo swap</h2><p class="mut">O resumo enviado não traz a avaliação de um novo swap.</p></div>'; return; }
  const G = N.grade, of = ofertaSalva(N), vPad = (of && num(of.valor)) ? of.valor : 100000;
  const vMin = G ? G.valores[0] : 50000, vMax = G ? G.valores[G.valores.length - 1] : 500000, tMin = G ? G.taxas[0] : 15, tMax = G ? G.taxas[G.taxas.length - 1] : 23;
  const cond = `pagando ${num(N.pct_cdi) ? N.pct_cdi.toLocaleString('pt-BR') : '135'}% do CDI, com vencimento em ${fD(N.vencimento)}`;
  sec.innerHTML = `
  <div class="card"><div class="bloco-t">O que é esta tela</div>
    <p style="margin:0">Um novo swap é <b>mais uma aposta na queda dos juros</b>. Se os juros caírem, ele ajuda a compensar a perda dos swaps que você já tem. Se não caírem, ele <b>aumenta</b> a perda. Aqui você vê, em reais, o que muda com e sem ele.</p></div>
  <div class="card"><div class="bloco-t">Taxa justa de mercado hoje</div><div class="grande" data-k="taxa_justa">${fPct(N.taxa_justa)} ao ano</div>
    <p class="peq" style="margin-top:6px">É a taxa fixa que tornaria justo, para os dois lados, um swap ${cond}${N.data_taxa ? ` (taxa de ${fD(N.data_taxa)})` : ''}. <b>Abaixo dela você já entra perdendo</b>; a diferença fica com o banco.</p></div>
  <div class="card" id="sim-novo"><div class="bloco-t">Simulação</div>
    <p class="peq" style="margin:0">Escolha o ponto de partida. O padrão são as condições de mercado de hoje.</p>
    <div class="presets" role="group" aria-label="Ponto de partida">
      <button type="button" data-pre="mercado"><span>Mercado hoje</span><small>${fTaxa(N.taxa_justa)}</small></button>
      ${of ? `<button type="button" data-pre="oferta"><span>${of.modelo ? 'Exemplo do banco' : 'Última oferta do assessor'}</span><small>${fTaxa(of.taxa)}${num(of.valor) ? ' · ' + fR(of.valor) : ''}</small></button>` : ''}
      <button type="button" data-pre="livre"><span>Personalizada</span><small>você ajusta</small></button>
    </div>
    <div class="ctrl"><div class="lbl"><label for="nsValor" style="margin:0">Valor do novo swap</label><b id="nsValorTxt"></b></div>
      <input id="nsValor" type="range" min="${vMin}" max="${vMax}" step="10000" aria-describedby="nsValorTxt"></div>
    <div class="ctrl"><div class="lbl"><label for="nsTaxa" style="margin:0">Taxa fixa que você receberia</label><b id="nsTaxaTxt"></b></div>
      <input id="nsTaxa" type="range" min="${tMin}" max="${tMax}" step="0.05" aria-describedby="nsTaxaTxt"></div>
    <p class="nota" style="margin:8px 0 0">Condições fixas: ${cond}.</p>
    <div id="nsRes"></div>
  </div>
  <div class="card"><div class="bloco-t">1. Pedir a proposta ao assessor</div>
    <p class="peq" style="margin:0 0 8px">A mensagem já vai com os campos para o assessor preencher. São exatamente os números que o app precisa. O app só monta a mensagem; quem envia é você.</p>
    <textarea id="nsMsg" class="msgbox" readonly rows="10"></textarea>
    <div class="acoes"><a class="btn prim" id="nsMail" target="_blank" rel="noopener" href="#">Abrir e-mail</a><a class="btn" id="nsWa" target="_blank" rel="noopener" href="#">Abrir WhatsApp</a><button type="button" class="btn" id="nsCopiar">Copiar mensagem</button><button type="button" class="btn precisa-login" id="nsAnotar">Anotar no diário</button></div></div>
  <div class="card precisa-login"><div class="bloco-t">2. Registrar a resposta do banco</div>
    <p class="peq" style="margin:0 0 4px">Quando a resposta chegar por e-mail ou WhatsApp, copie os números para cá. Ela fica guardada no diário, vira a “Última oferta do assessor” e o app passa a comparar os números do banco com a conta própria. Deixe em branco o que o banco não informou. Anexe também o print ou o documento do banco; se não der para digitar agora, envie só o arquivo.</p>
    <div class="lin"><label for="pValor">1. Valor da operação (R$)</label><input id="pValor" inputmode="decimal" placeholder="ex.: 100.000"></div>
    <div class="lin"><label for="pTaxa">2. Taxa fixa que você receberia (% ao ano)</label><input id="pTaxa" inputmode="decimal" placeholder="ex.: 19,00"></div>
    <div class="lin"><label for="pCdi">3. Percentual do CDI que você pagaria (%)</label><input id="pCdi" inputmode="decimal" placeholder="ex.: 135"></div>
    <label for="pVenc">4. Vencimento</label><input id="pVenc" type="date">
    <label for="pData">5. Data da proposta</label><input id="pData" type="date">
    <div class="lin"><label for="pJusta">6. Taxa justa de mercado no dia, segundo o banco (% ao ano)</label><input id="pJusta" inputmode="decimal" placeholder="opcional"></div>
    <div class="lin"><label for="pSaida">7. Valor de saída no dia da contratação, segundo o banco (R$; use o sinal de menos se for contra você)</label><input id="pSaida" inputmode="decimal" placeholder="opcional"></div>
    <div class="lin"><label for="pRem">8. Remuneração do banco e do escritório (R$)</label><input id="pRem" inputmode="decimal" placeholder="opcional"></div>
    <label for="pObs">Observação (opcional)</label><textarea id="pObs" rows="2" maxlength="600"></textarea>
    <label for="pArq">Print ou documento da proposta (foto, print ou PDF, até 10 MB)</label><input id="pArq" type="file" accept="image/*,application/pdf">
    <p class="peq" style="margin:4px 0 0">O arquivo vai para a área privada e o PC o guarda na próxima atualização. Só o arquivo, sem os números, não entra nas contas: o PC avisa até os números serem digitados (por você, aqui, ou pelo Claude, lendo o arquivo).</p>
    <button class="pri" id="pBtn" type="button">Registrar a proposta</button>
    <div class="msg" id="pMsg"></div></div>
  <div class="card so-celular"><p style="margin:0">Para registrar a resposta do banco, use o app do celular (precisa de login).</p></div>
  <div id="nsOficial"></div>
  <p class="nota">Simulação própria${N.simulacao_de ? ' de ' + fD(N.simulacao_de) : ''}, com margem grande; serve para ter noção, não para prever. “A soma chegar a zero” = sair de todos os swaps juntos, com um compensando o outro; é diferente de cada swap chegar a zero sozinho (aba Carteira).</p>
  <div class="destaque-fixo">O app mostra os números; a decisão é sua. Não é recomendação de investimento.</div>`;

  const elV = $('nsValor'), elT = $('nsTaxa'), S0 = N.sem_novo, EST = {valor: vPad, taxa: N.taxa_justa};
  const marcar = modo => sec.querySelectorAll('.presets button').forEach(b => b.classList.toggle('on', b.dataset.pre === modo));
  const atualizar = () => {
    const valor = EST.valor, taxa = EST.taxa;
    $('nsValorTxt').textContent = fR(valor); $('nsTaxaTxt').textContent = fTaxa(taxa) + ' ao ano';
    const ce = custoEntrada(N, valor, taxa), g = naGrade(N, valor, taxa), dif = num(N.taxa_justa) ? N.taxa_justa - taxa : null;
    let h = '';
    if (num(ce)) {
      const r = Math.round(ce), tol = Math.max(50, 0.015 * valor);
      h += `<div class="entrada ${r < -tol ? 'neg' : r > tol ? 'pos' : ''}"><div class="bloco-t" style="margin:0 0 2px">No dia da entrada</div>` +
        (r < -tol ? `<div class="medio neg" data-k="ns_entrada">Você entra perdendo ${fR(ce)}</div><p class="peq" style="margin:4px 0 0">A taxa está ${fPP(dif)} abaixo da justa. Essa diferença, em reais, é o que fica com o banco logo na contratação.</p>`
         : r > tol ? `<div class="medio pos" data-k="ns_entrada">Você entra ganhando ${fR(ce)}</div><p class="peq" style="margin:4px 0 0">A taxa está acima da justa de mercado. É raro o banco oferecer isso; confira os termos por escrito.</p>`
         : `<div class="medio" data-k="ns_entrada">Você entra no zero a zero</div><p class="peq" style="margin:4px 0 0">A taxa é praticamente a justa de mercado (diferença de ${fR(ce)} no primeiro dia).</p>`) + '</div>';
    }
    if (g && S0) {
      const lin = (rot, a, b, cls) => `<div>${rot}</div><div>${a}</div><div class="${cls || ''}">${b}</div>`;
      h += `<div class="duas"><div>Até jan/2030</div><div>Sem o novo</div><div>Com o novo</div>` +
        lin('Chance de a soma de todos chegar a zero', faixaCurta(S0.chance_zerar_carteira), `<span data-k="ns_chance">${faixaCurta(g.chance)}</span>`) +
        lin('Resultado típico, sem encerrar nada', fRs(S0.tipico), `<span data-k="ns_tipico">${fRs(g.tipico)}</span>`, cor(g.tipico)) +
        lin('Cenário ruim (1 em cada 10)', fRs(S0.pior_caso), `<span data-k="ns_pior">${fRs(g.pior_caso)}</span>`, 'neg') +
        lin('Chance de terminar pior que hoje', faixaCurta(S0.prob_pior_que_hoje), faixaCurta(g.pior_hoje)) + '</div>';
      const dCh = Math.round(((g.chance.min + g.chance.max) - (S0.chance_zerar_carteira.min + S0.chance_zerar_carteira.max)) * 50), dP = g.pior_caso - S0.pior_caso;
      h += `<p style="margin:10px 0 0"><b>Em poucas palavras:</b> a chance de a soma chegar a zero ${dCh > 0 ? 'sobe cerca de ' + dCh + ' ponto' + (dCh > 1 ? 's' : '') + ' percentua' + (dCh > 1 ? 'is' : 'l') : dCh < 0 ? 'cai cerca de ' + (-dCh) + ' ponto' + (dCh < -1 ? 's' : '') + ' percentua' + (dCh < -1 ? 'is' : 'l') : 'quase não muda'}, e o cenário ruim ${Math.round(dP) < 0 ? 'piora em ' + fR(dP) : Math.round(dP) > 0 ? 'melhora em ' + fR(dP) : 'não muda'}.</p>` +
        `<p class="peq" style="margin:6px 0 0">Chance de este novo swap compensar sozinho a perda do 2030 maior: ${faixaCurta(g.c2030)}.</p>` +
        ((g.cen && S0.por_cenario && N.cenarios) ? `<div class="bloco-t" style="margin:14px 0 0">E se… resultado típico em jan/2030, em cada cenário de juros</div><div class="duas"><div>Cenário</div><div>Sem o novo</div><div>Com o novo</div>` +
          N.cenarios.map(cn => `<div><b>${esc(cn.nome)}</b><br><small class="peq">${esc(cn.explica)}</small></div><div class="${cor(S0.por_cenario[cn.id])}">${fRs(S0.por_cenario[cn.id])}</div><div class="${cor(g.cen[cn.id])}" data-k="ns_cen_${cn.id}">${fRs(g.cen[cn.id])}</div>`).join('') +
          `</div><p class="peq" style="margin:6px 0 0">O novo swap ajuda quando os juros caem e piora o resultado quando a inflação e os juros sobem. A tela “Inflação e juros” mostra para onde a inflação está indo.</p>` : '') +
        `<p class="peq" style="margin:6px 0 0">O resultado típico varia muito conforme a hipótese: sem o novo, de ${fRs(S0.tipico_faixa.min)} a ${fRs(S0.tipico_faixa.max)}; com o novo, de ${fRs(g.tipico_faixa.min)} a ${fRs(g.tipico_faixa.max)}.</p>`;
    } else h += '<p class="mut" style="margin-top:10px">As chances não estão disponíveis neste resumo; só a conta do dia da entrada.</p>';
    $('nsRes').innerHTML = h;
    const m = `${nomeAssessor()}, ${saud()}.\n\nSobre a proposta de um novo swap: antes de qualquer decisão, peço que me respondam por escrito preenchendo os campos abaixo.\n\n1. Valor da operação: R$ ______\n2. Taxa fixa que eu receberia: ______% ao ano\n3. Percentual do CDI que eu pagaria: ______%\n4. Vencimento: __/__/____\n5. Data desta proposta e até quando ela vale: __/__/____ (válida até __/__/____)\n6. Taxa justa de mercado, no dia, para essas mesmas condições: ______% ao ano\n7. Valor de saída da operação no próprio dia da contratação: R$ ______ (a meu favor ou contra mim)\n8. Remuneração do banco e do escritório nessa operação: R$ ______\n\nPara referência, estou avaliando ${fR(valor)} a ${fTaxa(taxa)} ao ano, ${cond}. Pelo meu acompanhamento, a taxa justa de mercado para essas condições está perto de ${fTaxa(N.taxa_justa)} ao ano.\n\nNão é uma ordem de contratação.\n\nObrigado,\nAnderson`;
    $('nsMsg').value = m; const L = linksContato('Proposta de novo swap: pedido de informações — Anderson', m); $('nsMail').href = L.mail; $('nsWa').href = L.wa;
  };
  const aplicar = modo => {
    const lim = (x, a, b) => Math.min(Math.max(x, a), b);
    if (modo === 'oferta' && of) { EST.valor = lim(of.valor || vPad, vMin, vMax); EST.taxa = lim(of.taxa, tMin, tMax); }
    else if (modo === 'mercado') { EST.valor = lim(vPad, vMin, vMax); EST.taxa = lim(N.taxa_justa, tMin, tMax); }
    elV.value = EST.valor; elT.value = EST.taxa;
    marcar(modo); atualizar();
  };
  sec.querySelectorAll('.presets button').forEach(b => b.onclick = () => aplicar(b.dataset.pre));
  elV.addEventListener('input', () => { EST.valor = +elV.value; marcar('livre'); atualizar(); });
  elT.addEventListener('input', () => { EST.taxa = +elT.value; marcar('livre'); atualizar(); });
  $('nsCopiar').onclick = e => copiarTexto($('nsMsg'), e.currentTarget);
  $('nsAnotar').onclick = () => { PRE_DIARIO = {swap:'novo', tipo:'pergunta', texto:$('nsMsg').value}; abrir('diario'); };
  // proposta oficial registrada (veio do PC): números do banco × conta própria
  const O = N.oferta_assessor;
  if (O && O.fonte === 'banco') {
    const lin = (rot, a, b) => `<div>${rot}</div><div>${a}</div><div>${b}</div>`;
    const DG = O.proposta_dirigida;
    let q = `<div class="card"><div class="bloco-t">${O.modelo ? 'Exemplo de ordem do banco' + (O.data ? ', de ' + fD(O.data) : '') : 'Proposta oficial registrada' + (O.data ? ' em ' + fD(O.data) : '')}</div>
      <p style="margin:0"><b>${fR(O.valor)} a ${fTaxa(O.taxa)} ao ano</b>${num(O.pct_cdi) ? ', pagando ' + O.pct_cdi.toLocaleString('pt-BR') + '% do CDI' : ''}${O.vencimento ? ', vencimento ' + fD(O.vencimento) : ''}.</p>`;
    if (O.modelo) q += `<div class="aviso" style="margin-top:8px">${esc(O.nota || 'Veio como modelo de ordem; não é proposta dirigida a você.')}${DG && num(DG.taxa) ? ` A última proposta feita a você é a de ${fD(DG.data)}: ${fR(DG.valor)} a ${fTaxa(DG.taxa)} ao ano${num(DG.pct_cdi) ? ', pagando ' + DG.pct_cdi.toLocaleString('pt-BR') + '% do CDI' : ''}.` : ''}</div>`;
    if (O.condicoes_diferentes) q += `<div class="aviso" style="margin-top:8px">O percentual do CDI ou o vencimento desta proposta são diferentes dos usados na simulação desta tela (${cond}). As chances abaixo <b>não valem</b> para ela.</div>`;
    if (num(O.custo_entrada_proprio) || num(O.saida_dia0) || num(O.taxa_justa_banco)) {
      q += `<div class="duas"><div>No dia da entrada</div><div>Banco</div><div>Conta própria</div>` +
        lin('Taxa justa de mercado', num(O.taxa_justa_banco) ? fTaxa(O.taxa_justa_banco) : 'não informou', num(O.taxa_justa_propria) ? fTaxa(O.taxa_justa_propria) : '—') +
        (O.na_data ? lin('Taxa justa no dia da proposta', '—', fTaxa(O.na_data.taxa_justa)) + lin('Valor no primeiro dia, no dia da proposta', num(O.saida_dia0) ? fRs(O.saida_dia0) : 'não informou', fRs(O.na_data.valor)) : '') +
        lin(O.na_data ? 'Valor no primeiro dia, trazido para hoje' : 'Valor de saída no primeiro dia', O.na_data ? '—' : num(O.saida_dia0) ? fRs(O.saida_dia0) : (O.saida_dia0_texto ? esc(O.saida_dia0_texto) : 'não informou'), num(O.custo_entrada_proprio) ? fRs(O.custo_entrada_proprio) : '—') + '</div>';
      if (num(O.saida_dia0) && num(O.custo_entrada_proprio)) { const df = O.saida_dia0 - (O.na_data ? O.na_data.valor : O.custo_entrada_proprio);
        q += `<p class="peq" style="margin:8px 0 0">${Math.round(df) === 0 ? 'O valor do banco é igual ao da conta própria' : 'O valor do banco é ' + fR(df) + (df < 0 ? ' pior' : ' melhor') + ' para você do que a conta própria'}${Math.abs(df) > Math.max(2000, 0.02 * O.valor) ? '. É uma diferença grande: vale perguntar ao assessor de onde ela vem.' : ', dentro do esperado.'}</p>`; }
    }
    if (num(O.remuneracao)) q += `<p class="peq" style="margin:8px 0 0">Remuneração do banco e do escritório informada: ${fR(O.remuneracao)}.</p>`;
    if (num(O.por_ponto)) q += `<p class="peq" style="margin:8px 0 0">Tamanho da aposta: se os juros desse prazo caírem 1 ponto depois da entrada, este swap ganha perto de ${fR(O.por_ponto)}; se subirem 1 ponto, perde ${num(O.por_ponto_alta) ? 'perto de ' + fR(O.por_ponto_alta) : 'um valor parecido'}.</p>`;
    if (num(O.juros_que_zeram) && num(O.juros_do_prazo)) q += `<p class="peq" style="margin:8px 0 0">Para esta operação empatar no primeiro dia, os juros desse prazo teriam de estar em ${fTaxa(O.juros_que_zeram)}; hoje estão em ${fTaxa(O.juros_do_prazo)}.</p>`;
    if (O.tabela && O.tabela.linhas && O.tabela.linhas.length) q += `<details style="margin-top:10px"><summary><b>Tabela do material do banco × conta do app</b></summary>
      <p class="peq" style="margin:8px 0">Resultado de sair no mesmo dia, se os juros de 10 anos fossem para cada nível.</p>
      <div class="tw"><table class="tprop"><tr><th>Juros de 10 anos</th><th>Banco</th><th>Conta do app</th></tr>${O.tabela.linhas.map(l => `<tr><td>${l[0].toLocaleString('pt-BR', {minimumFractionDigits:1})}%</td><td class="${cor(l[1])}">${fRs(l[1])}</td><td class="${cor(l[2])}">${fRs(l[2])}</td></tr>`).join('')}</table></div></details>`;
    if (O.validade_informada && !(O.conferir && O.conferir.length)) q += `<p class="peq" style="margin:8px 0 0">Validade informada pelo banco: ${fD(O.validade_informada)}.</p>`;
    if (O.conferir && O.conferir.length) q += `<div class="aviso" style="margin:10px 0 0"><b>Pontos a esclarecer com o assessor</b><ul>${O.conferir.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    $('nsOficial').innerHTML = q + '</div>';
  }
  // registrar a resposta do banco: vai para o diário (tabela que só aceita inserir) e o PC lê na próxima atualização
  if (!LOCAL && $('pBtn')) {
    if (!$('pData').value) $('pData').value = hojeISO();
    if (!$('pVenc').value && N.vencimento) $('pVenc').value = N.vencimento;
    if (!$('pCdi').value && num(N.pct_cdi)) $('pCdi').value = String(N.pct_cdi);
    $('pBtn').onclick = async () => {
      const pm = (t, tipo = '') => { $('pMsg').textContent = t; $('pMsg').className = 'msg ' + tipo; };
      const lePos = id => { const t = $(id).value.trim().replace(/%/g, ''); if (!t) return null; const v = numBR(t.replace(/^R\$\s*/, '')); return isFinite(v) ? v : NaN; };
      const lePct = id => { const t = $(id).value.trim().replace(/%/g, '').replace(/\s/g, ''); if (!t) return null; return /^\d{1,3}([.,]\d{1,4})?$/.test(t) ? Number(t.replace(',', '.')) : NaN; };
      const o = {valor: lePos('pValor'), taxa: lePct('pTaxa'), cdi: lePct('pCdi'), venc: $('pVenc').value, data: $('pData').value,
                 justa: lePct('pJusta'), saida: lerMeta($('pSaida').value), rem: lePos('pRem'), obs: $('pObs').value.trim()};
      const arq = $('pArq').files[0];
      if (arq && arq.size > 10 * 1024 * 1024) return pm('Arquivo maior que 10 MB.', 'err');
      const subir = async () => {             // mesma área privada da tela Enviar; o PC baixa para entrada_assessor/
        const ext = (arq.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
        const cam = 'proposta_' + (o.data || hojeISO()) + '_' + Date.now() + '.' + ext;
        const up = await sb.storage.from('entrada').upload(cam, arq, { contentType: arq.type || undefined, upsert: false });
        if (up.error) throw up.error;
        return cam;
      };
      if (arq && o.valor == null && o.taxa == null && o.cdi == null) {        // só o arquivo
        if (!o.data || o.data > hojeISO()) return pm('Informe a data da proposta (hoje ou antes).', 'err');
        $('pBtn').disabled = true; pm('Enviando o arquivo…');
        try {
          const cam = await subir();
          const ins = await sb.from('contatos_assessor').insert({data_contato: o.data, swap: 'novo', tipo: 'resposta_banco', canal: 'outro',
            texto: ('PROPOSTA_ARQUIVO|arq=' + cam + '|data=' + o.data + '\nPrint ou documento da proposta de novo swap enviado pelo celular, sem os números digitados.' + (o.obs ? ' ' + o.obs : '')).slice(0, 2000)});
          if (ins.error) throw ins.error;
          $('pArq').value = '';
          pm('Arquivo enviado e anotado no diário. Ele ainda não entra nas contas: digite os números aqui ou peça ao Claude para ler o arquivo no PC.', 'ok');
        } catch (e) { pm('Não foi possível enviar: ' + txtErro(e), 'err'); }
        finally { $('pBtn').disabled = false; }
        return;
      }
      if (!num(o.valor) || o.valor < 10000 || o.valor > 2000000) return pm('Informe o valor da operação (entre R$ 10 mil e R$ 2 milhões).', 'err');
      if (!num(o.taxa) || o.taxa < 5 || o.taxa > 40) return pm('Informe a taxa fixa em % ao ano (por exemplo, 19,00).', 'err');
      if (!num(o.cdi) || o.cdi < 80 || o.cdi > 200) return pm('Informe o percentual do CDI (por exemplo, 135).', 'err');
      if (!o.venc || o.venc <= hojeISO()) return pm('Informe o vencimento (uma data no futuro).', 'err');
      if (!o.data || o.data > hojeISO()) return pm('Informe a data da proposta (hoje ou antes).', 'err');
      if ([o.justa, o.rem].some(x => x != null && !num(x)) || (o.saida != null && isNaN(o.saida))) return pm('Algum valor opcional não foi reconhecido.', 'err');
      if (num(o.justa) && (o.justa < 5 || o.justa > 40)) return pm('A taxa justa informada parece fora do normal; confira.', 'err');
      $('pBtn').disabled = true; pm('Registrando…');
      try { if (arq) o.arq = await subir(); }
      catch (e) { $('pBtn').disabled = false; return pm('Não foi possível enviar o arquivo: ' + txtErro(e), 'err'); }
      const ins = await sb.from('contatos_assessor').insert({data_contato: o.data, swap: 'novo', tipo: 'resposta_banco', canal: 'email',
        texto: (linhaProposta(o) + '\n' + textoProposta(o)).slice(0, 2000), cotacao_informada: num(o.saida) ? o.saida : null});
      $('pBtn').disabled = false;
      if (ins.error) return pm('Não foi possível registrar: ' + txtErro(ins.error), 'err');
      $('pArq').value = '';
      try { localStorage.setItem(CHAVE_OFERTA, JSON.stringify({valor: o.valor, taxa: o.taxa, data: o.data})); } catch (e) {}
      pm('Registrada no diário. Já aparece como “Última oferta do assessor” neste aparelho; a comparação com a conta própria entra na próxima atualização do PC (20h30).', 'ok');
      setTimeout(renderNovo, 2500);
    };
  }
  aplicar('mercado');
}

// ====================================================================================================
// 9b. INFLAÇÃO E JUROS (Brasil e EUA, 24 meses)
// ====================================================================================================
const MESES_EXT = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const fMesAno = m => m ? MESES_EXT[+String(m).slice(5,7) - 1] + ' de ' + String(m).slice(0,4) : '—';
const fMesCurto = m => MESES[+String(m).slice(5,7) - 1] + '/' + String(m).slice(2,4);
const fP2 = v => num(v) ? v.toLocaleString('pt-BR', {minimumFractionDigits:2, maximumFractionDigits:2}) + '%' : '—';
const fVar = v => !num(v) ? '—' : (Math.abs(v) < 0.005 ? 'igual' : (v > 0 ? 'subiu ' : 'caiu ') + Math.abs(v).toLocaleString('pt-BR', {minimumFractionDigits:2, maximumFractionDigits:2}) + (Math.abs(v) >= 2 ? ' pontos' : ' ponto'));
// gráfico simples de linhas em % (SVG próprio). linhas: [{serie:[[rotulo, valor]], cor, tracejar:[rotulos]}]
function graficoPct(linhas, rotX, desc){
  const largo = innerWidth > 760, W = largo ? 680 : 340, H = largo ? 220 : 150, pl = 38, pr = 8, pt = 8, pb = 22;
  const todos = linhas.flatMap(l => l.serie.map(p => p[1])); if (todos.length < 2) return '';
  let lo = Math.floor(Math.min(...todos) - 0.3), hi = Math.ceil(Math.max(...todos) + 0.3); if (hi - lo < 2) hi = lo + 2;
  const n = Math.max(...linhas.map(l => l.serie.length));
  const X = i => pl + (W - pl - pr) * i / (n - 1), Y = v => pt + (H - pt - pb) * (hi - v) / (hi - lo);
  let g = '';
  for (let v = lo; v <= hi; v += Math.max(1, Math.round((hi - lo) / 4))) g += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="var(--line)" stroke-width="1"/><text x="${pl - 5}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${v}%</text>`;
  linhas.forEach(l => {
    const off = n - l.serie.length, d = l.serie.map((p, i) => (i ? 'L' : 'M') + X(i + off).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join('');
    g += `<path d="${d}" fill="none" stroke="${l.cor}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
    const u = l.serie[l.serie.length - 1]; g += `<circle cx="${X(n - 1).toFixed(1)}" cy="${Y(u[1]).toFixed(1)}" r="3.4" fill="${l.cor}"/>`;
  });
  g += `<text x="${pl}" y="${H - 5}">${esc(rotX[0])}</text><text x="${((pl + W - pr) / 2).toFixed(0)}" y="${H - 5}" text-anchor="middle">${esc(rotX[1])}</text><text x="${W - pr}" y="${H - 5}" text-anchor="end">${esc(rotX[2])}</text>`;
  return `<svg class="gpct" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(desc || 'Gráfico dos últimos 24 meses')}">${g}</svg>`;
}
function cartaoInflacao(titulo, B, nomeIndice, meta, extra){
  if (!B || !B.serie || B.serie.length < 2) return `<div class="card"><div class="bloco-t">${titulo}</div><p class="mut">Sem dados nesta atualização.</p></div>`;
  const T = B.tendencia || {}, of = B.serie.filter(p => !(B.estimados || []).includes(p[0]));
  const linhas = [{serie: of, cor: 'var(--s1)'}].concat(extra && extra.serie && extra.serie.length > 1 ? [{serie: extra.serie.filter(p => !(extra.estimados || []).includes(p[0])), cor: 'var(--g2)'}] : []);
  const rx = [fMesCurto(of[0][0]), fMesCurto(of[Math.floor(of.length / 2)][0]), fMesCurto(of[of.length - 1][0])];
  return `<div class="card"><div class="bloco-t">${titulo}</div>
    <div class="grande" data-k="${B === (R.inflacao || {}).br ? 'ipca' : 'cpi'}">${fP2(B.ultimo.valor)}</div>
    <div class="sub-p">${nomeIndice} em 12 meses, até ${fMesAno(B.ultimo.mes)}.</div>
    <p style="margin:10px 0 0">Direção recente: <span class="tend">${esc(T.rotulo || '—')}</span></p>
    <div class="tres3"><div>em 3 meses<b>${fVar(T.var_3m)}</b></div><div>em 6 meses<b>${fVar(T.var_6m)}</b></div><div>em 12 meses<b>${fVar(T.var_12m)}</b></div></div>
    ${graficoPct(linhas, rx)}
    <div class="leg2"><span><i style="background:var(--s1)"></i>${nomeIndice}</span>${extra && extra.rotulo ? `<span><i style="background:var(--g2)"></i>${extra.rotulo}</span>` : ''}</div>
    <p class="peq" style="margin:8px 0 0">Nos últimos 24 meses variou entre ${fP2(T.minimo_24m)} e ${fP2(T.maximo_24m)}. ${meta}</p>
    ${extra && extra.texto ? `<p class="peq" style="margin:6px 0 0">${extra.texto}</p>` : ''}
    ${B.estimativa_recente ? `<p class="peq" style="margin:6px 0 0">${fMesAno(B.estimativa_recente.mes)}: cerca de ${B.estimativa_recente.valor.toLocaleString('pt-BR', {minimumFractionDigits:1, maximumFractionDigits:1})}%. É uma estimativa: o índice do mesmo mês do ano anterior não foi publicado, então a comparação de 12 meses é aproximada e não entra no gráfico.</p>` : ''}
    ${B.focus && B.focus.anos ? `<p class="peq" style="margin:6px 0 0">O que o mercado espera (pesquisa do Banco Central de ${fD(B.focus.data)}): ${Object.entries(B.focus.anos).map(([a, v]) => fP2(v) + ' em ' + a).join(', ')}.</p>` : ''}</div>`;
}
function renderInflacao(){
  const sec = $('tela-inflacao');
  if (!R) { sec.innerHTML = vazioResumo(); return; }
  const I = R.inflacao, J = R.juros || {};
  if (!I) { sec.innerHTML = '<div class="card"><h2>Inflação e juros</h2><p class="mut">O resumo enviado pelo PC ainda não traz estes dados. Eles entram na próxima atualização.</p></div>'; return; }
  const E = I.eua, nuc = E && E.nucleo_ultimo;
  let h = `<div class="card"><div class="bloco-t">Por que olhar isto</div><p style="margin:0">Os seus swaps ganham quando os juros caem. Os bancos centrais só cortam juros com a inflação sob controle. <b>Inflação subindo = juros altos por mais tempo = mais demora para os swaps chegarem a zero.</b> Um novo swap é a mesma aposta: também perde se a inflação voltar a subir.</p>${R.mudou ? '<div class="acoes"><button type="button" class="btn" data-ir="mudou">Ver o que mudou no dia, na semana e no mês</button></div>' : ''}</div>`;
  h += cartaoInflacao('Brasil', I.br, 'IPCA', 'A meta do Banco Central é 3% ao ano, com tolerância até 4,5%.', null);
  h += cartaoInflacao('Estados Unidos', E, 'Inflação ao consumidor', 'O objetivo do banco central americano é 2% ao ano.',
        nuc ? {serie: E.nucleo, estimados: E.estimados_nucleo, rotulo: 'Sem alimentos e energia', texto: `Tirando alimentos e energia, que oscilam muito, a inflação americana está em ${fP2(nuc.valor)} (${esc((E.nucleo_tendencia || {}).rotulo || '')}). Quando o índice cheio sobe e essa medida fica parada, a alta vem dos itens voláteis.`} : null);
  const jl = (rot, o, obs) => o ? `<div class="of"><div><b>${rot}</b><div class="peq">${obs}</div></div><div class="d">${fP2(o.hoje)}<div class="peq">há 3 meses: ${fP2(o.ha_3m)}<br>há 12 meses: ${fP2(o.ha_12m)}</div></div></div>` : '';
  h += `<div class="card"><div class="bloco-t">Juros hoje</div>
    ${num(J.selic) ? `<div class="of"><div><b>Juro básico do Brasil (Selic)</b><div class="peq">é o que define o CDI que você paga nos swaps</div></div><div class="d">${fP2(J.selic)}</div></div>` : ''}
    ${jl('Juros longos no Brasil', J.br_longo, 'taxa de mercado para cerca de 8 anos; é ela que move o valor de saída dos swaps')}
    ${jl('Juros de 10 anos nos EUA', J.eua_10a, 'quando sobem, costumam puxar os juros longos do Brasil para cima')}</div>`;
  h += `<div class="card"><div class="bloco-t">Sinais que o mercado acompanha</div>
    <p class="peq" style="margin:0 0 8px">Nenhum deles diz a hora certa de entrar ou sair. Eles mostram para que lado o risco está maior.</p>
    <ul class="lista-sinais">
      <li><b>Inflação em 12 meses e sua direção</b> (os dois quadros acima): é o que mais pesa na decisão dos bancos centrais.</li>
      <li><b>Expectativa de inflação do mercado</b> (pesquisa semanal do Banco Central): se sobe semana após semana, o corte de juros fica mais distante.</li>
      <li><b>Comunicados do Banco Central do Brasil e do americano</b>: dizem se o próximo passo é cortar, manter ou subir.</li>
      <li><b>Juros longos</b> (quadro acima): caindo por várias semanas, os swaps melhoram; subindo, pioram.</li>
      <li><b>Dólar e contas do governo</b>: dólar em alta e piora fiscal costumam empurrar os juros longos para cima.</li>
      <li><b>Juros de 10 anos dos EUA</b>: se sobem, dificultam a queda dos juros aqui.</li>
    </ul>
    <p class="peq" style="margin:0">O “Termômetro dos sinais”, em Painel técnico, soma vários desses itens todo dia.</p></div>`;
  h += blocoContexto();
  h += `<p class="nota">Fontes: IBGE, pela série do Banco Central (IPCA); BLS, o instituto de estatísticas do trabalho dos EUA (inflação americana); Tesouro americano (juros de 10 anos). “Direção recente” compara a taxa de hoje com a de 3 e 6 meses atrás; não é previsão.</p>`;
  sec.innerHTML = h;
  sec.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => abrir(b.dataset.ir));
}

// ---- sinais de entrada em novo swap (painel/entrada.py) e Copom/Fed + rotina (painel/expectativas_bc.py, painel/rotina.py)
const PT_SIN = {1:['favor','▲ a favor'], 0:['neutro','● neutro'], '-1':['contra','▼ contra']};
const fSP = (v, c=2) => num(v) ? (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toLocaleString('pt-BR', {minimumFractionDigits:c, maximumFractionDigits:c}) + ' p.' : '—';
const fPct0 = v => num(v) ? Math.round(v * 100) + '%' : '—';
const LEIT_ENT = {sem_queda:['atencao','Falta a queda dos juros longos'], favor:['favor','Preço e momento a favor'], preco:['atencao','Preço bom, momento contra'], momento:['atencao','Momento bom, preço fraco'], contra:['contra','Preço e momento contra']};
function renderEntrada(){
  const sec = $('tela-entrada');
  if (!R) { sec.innerHTML = vazioResumo(); return; }
  const E = R.entrada;
  if (!E) { sec.innerHTML = '<div class="card"><h2>Sinais de entrada</h2><p class="mut">O resumo enviado pelo PC ainda não traz estes dados. Eles entram na próxima atualização.</p></div>'; return; }
  const L = E.leitura || {}, lt = LEIT_ENT[L.estado] || ['neutro', '—'];
  let h = `<div class="card"><div class="bloco-t">Leitura de hoje (${fD(E.data)})</div>
    <p style="margin:0 0 8px"><span class="chip ${lt[0]}">${esc(lt[1])}</span></p>
    <p style="margin:0">${esc(L.texto)}</p>
    <div class="tres3 g4">${E.grupos.map(g => `<div>${esc(g.titulo)}<b>${g.pontos > 0 ? '+' : g.pontos < 0 ? '−' : ''}${Math.abs(g.pontos)} de ${g.maximo}</b></div>`).join('')}</div>
    <p class="peq" style="margin:8px 0 0">Cada sinal vale +1 (a favor de quem recebe taxa fixa), 0 ou −1. Um novo swap ganha quando os juros longos caem.</p></div>`;
  const S = E.serie_longa || [];
  if (S.length > 10) {
    const rx = [fD(S[0][0]).slice(3), fD(S[Math.floor(S.length / 2)][0]).slice(3), fD(S[S.length - 1][0]).slice(3)];
    const u = S[S.length - 1];
    h += `<div class="card"><div class="bloco-t">Juros longos e a média de 60 pregões</div>
      ${graficoPct([{serie: S.map(p => [p[0], p[2]]), cor: 'var(--g2)'}, {serie: S.map(p => [p[0], p[1]]), cor: 'var(--s1)'}], rx)}
      <div class="leg2"><span><i style="background:var(--s1)"></i>Juros longos (8 anos)</span><span><i style="background:var(--g2)"></i>Média de 60 pregões</span></div>
      <p class="peq" style="margin:8px 0 0">Hoje: juros longos ${fP2(u[1])}, média ${fP2(u[2])}. A linha dos juros longos abaixo da linha da média por algumas semanas indica que a tendência virou para baixo.</p></div>`;
  }
  E.grupos.forEach(g => {
    h += `<div class="card"><div class="bloco-t">${esc(g.titulo)} · ${esc(g.pergunta)}</div>` + g.itens.map(i => {
      const p = PT_SIN[i.pontos] || PT_SIN[0];
      return `<div class="sinal"><div class="sn"><b>${esc(i.nome)}</b><div class="peq">${esc(i.explica)}</div><div class="regra">Regra: ${esc(i.regra)}</div></div>
        <div class="sv"><div class="v">${esc(i.valor)}</div><span class="chip ${p[0]}">${p[1]}</span></div></div>`;
    }).join('') + '</div>';
  });
  const Hs = E.historia;
  if (Hs && Hs.mesmo_estado) {
    const M = Hs.mesmo_estado, hj = Hs.hoje;
    const NIV = {alto:'alto', medio:'médio', baixo:'baixo'}, RUM = {subindo:'subindo', lateral:'de lado', caindo:'caindo'};
    h += `<div class="card"><div class="bloco-t">O que aconteceu depois, quando estava como hoje</div>
      <p style="margin:0">Em ${esc(hj.mes.slice(5))}/${esc(hj.mes.slice(0,4))} os juros longos estavam em nível <b>${NIV[hj.nivel]}</b> (acima de ${fPct0(hj.percentil)} dos 10 anos anteriores) e <b>${RUM[hj.rumo]}</b> (${fSP(hj.rumo3m)} em 3 meses).</p>
      ${M.casos ? `<dl class="cmp"><dt>Vezes parecidas desde 2010</dt><dd>${M.episodios} episódios (${M.casos} meses)</dd>
        <dt>Juros longos mais baixos 12 meses depois</dt><dd>${fPct0(M.caiu)} dos meses</dd>
        <dt>Caíram 1 ponto ou mais</dt><dd>${fPct0(M.caiu_1p)}</dd>
        <dt>Variação típica em 12 meses</dt><dd>${fSP(M.mediana)}</dd>
        <dt>Melhor e pior caso</dt><dd>${fSP(M.melhor)} / ${fSP(M.pior)}</dd></dl>
        <p class="peq" style="margin:8px 0 0">Episódios: ${M.periodos.map(esc).join('; ')}.</p>` : '<p class="mut">Sem casos parecidos na história.</p>'}
      <details style="margin-top:8px"><summary>Ver todos os estados</summary><div class="tw"><table class="quebra"><thead><tr><th>Nível · rumo</th><th>Vezes</th><th>Caiu em 12 m</th><th>Típico</th></tr></thead><tbody>
      ${Hs.tabela.filter(r => r.casos).map(r => `<tr${r.nivel === hj.nivel && r.rumo === hj.rumo ? ' class="hoje"' : ''}><td>${NIV[r.nivel]} · ${RUM[r.rumo]}</td><td>${r.episodios}</td><td>${fPct0(r.caiu)}</td><td>${fSP(r.mediana)}</td></tr>`).join('')}
      </tbody></table></div></details>
      <p class="peq" style="margin:8px 0 0">Base: ${esc(Hs.base)}. Em todos os meses juntos, os juros caíram em ${fPct0((Hs.todos || {}).caiu)} das vezes. ${esc(Hs.nota)}</p></div>`;
  }
  h += `<div class="acoes"><button type="button" class="btn" data-ir="bc">Copom e Fed: o que o mercado espera</button><button type="button" class="btn" data-ir="novo">Simular um novo swap</button></div>`;
  h += `<p class="nota">${esc(E.nota)}</p>`;
  sec.innerHTML = h;
  sec.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => abrir(b.dataset.ir));
}
function renderBC(){
  const sec = $('tela-bc');
  if (!R) { sec.innerHTML = vazioResumo(); return; }
  const X = (R.entrada || {}).expectativas_bc, T = R.rotina;
  let h = '';
  if (!X) h += '<div class="card"><h2>Copom e Fed</h2><p class="mut">O resumo enviado pelo PC ainda não traz estes dados. Eles entram na próxima atualização.</p></div>';
  const C = X && X.copom;
  if (C && C.proximas && C.proximas.length) {
    const p = C.proximas[0];
    h += `<div class="card"><div class="bloco-t">Copom (Selic hoje: ${fP2(C.selic_atual)})</div>
      <p style="margin:0">Próxima decisão: <b>${esc(p.data_br)}</b>. Economistas (Focus): ${esc(p.focus_txt)}. Curva de juros: ${num(p.curva_pp) ? (Math.abs(p.curva_pp) < 0.05 ? 'nada relevante embutido' : (p.curva_pp > 0 ? 'embute alta de ' : 'embute corte de ') + fSP(Math.abs(p.curva_pp)).replace('+','')) : '—'}.</p>
      <div class="tw"><table><thead><tr><th>Decisão</th><th>Focus</th><th>Curva B3</th></tr></thead><tbody>
      ${C.proximas.map(r => `<tr><td>${esc(r.data_br.slice(0,5))}/${esc(r.data_br.slice(8))}</td><td>${fP2(r.focus)}</td><td>${fP2(r.curva)}</td></tr>`).join('')}
      </tbody></table></div>
      ${C.fim_proximo_ano ? `<p style="margin:8px 0 0">Fim de ${esc(C.fim_proximo_ano.ano)}: economistas esperam Selic de <b>${fP2(C.fim_proximo_ano.focus)}</b>; a curva embute <b>${fP2(C.fim_proximo_ano.curva)}</b>.</p>` : ''}
      <p class="peq" style="margin:8px 0 0">Selic esperada depois de cada reunião. Curva da B3 de ${fD(C.data_curva)}. ${esc(C.nota)}</p></div>`;
  }
  const F = X && X.fed;
  if (F && F.janelas && F.janelas.length) {
    const p = F.proxima;
    const fx = F.faixa_atual_pct ? fP2(F.faixa_atual_pct[0]) + ' a ' + fP2(F.faixa_atual_pct[1]) : esc(F.faixa_atual);
    h += `<div class="card"><div class="bloco-t">Fed, banco central americano (juros hoje: ${fx})</div>
      ${p ? `<p style="margin:0">Próxima decisão: <b>${esc(p.data_br)}</b>. Nos 3 meses seguintes, o mercado espera juros médios de <b>${fP2(p.media)}</b> (${fSP(p.implicito_pp)} em relação ao meio da faixa atual); chance de ficarem acima da faixa atual: ${Math.round(p.p_alta)}%; abaixo: ${Math.round(p.p_corte)}%.</p>` : ''}
      <div class="tw"><table><thead><tr><th>3 meses a partir de</th><th>Média</th><th>Acima</th><th>Abaixo</th></tr></thead><tbody>
      ${F.janelas.map(j => `<tr><td>${fD(j.inicio)}</td><td>${fP2(j.media)}</td><td>${Math.round(j.p_alta)}%</td><td>${Math.round(j.p_corte)}%</td></tr>`).join('')}
      </tbody></table></div>
      <p class="peq" style="margin:8px 0 0">Próximas reuniões: ${F.proximas.map(r => esc(r.data_br.slice(0,5)) + (r.obs ? ' (' + esc(r.obs) + ')' : '')).join(', ')}. Dados de ${fD(F.data_ref)}. ${esc(F.nota)}</p></div>`;
  }
  if (X) h += `<div class="card"><div class="bloco-t">Como ler</div><p style="margin:0">Os seus swaps e um novo swap ganham quando os juros longos caem. Isso costuma acontecer quando o mercado passa a esperar <b>cortes</b> da Selic e quando os juros americanos param de subir. Se a curva embute alta e os economistas não, o mercado está com medo: o medo pode passar (bom para quem recebe taxa fixa) ou se confirmar.</p></div>`;
  if (T && T.itens) {
    h += `<h2 style="margin-top:22px">Quando cada estudo é refeito</h2><div class="card">` + T.itens.map(i => `<div class="sinal"><div class="sn"><b>${esc(i.nome)}</b><div class="peq">${esc(i.frequencia)}${i.obs ? ' · ' + esc(i.obs) : ''}</div><div class="regra">Última: ${fD(i.ultima)} · próxima: ${/^\d{4}-/.test(i.proxima || '') ? fD(i.proxima) : esc(i.proxima || '—')}</div></div>
      <div class="sv"><span class="chip ${i.situacao === 'em dia' ? 'favor' : 'contra'}">${i.situacao === 'em dia' ? '✓ em dia' : '! atrasado'}</span></div></div>`).join('') +
      `<p class="peq" style="margin:8px 0 0">${esc(T.agendador)}${T.proxima_reuniao ? ' Próxima reunião que mexe nos estudos: ' + esc(T.proxima_reuniao.quem) + ' em ' + fD(T.proxima_reuniao.data) + '.' : ''}</p></div>`;
  }
  sec.innerHTML = h;
}

// ---- proposta do assessor (painel/proposta.py): avaliação ao lado, sem mexer nas telas dos swaps atuais
const CLS_PROP = {favoravel:['favor','Favorável'], mista:['atencao','Mista'], desfavoravel:['contra','Desfavorável']};
const fFalta = v => num(v) ? (v <= 0 ? 'já na meta' : 'cair ' + v.toLocaleString('pt-BR', {minimumFractionDigits:2, maximumFractionDigits:2}) + ' p.') : '—';
function descProposta(P){
  return `${fR(P.valor)}, recebendo taxa fixa de ${fTaxa(P.taxa)} ao ano e pagando ${Number(P.pct_cdi).toLocaleString('pt-BR')}% do CDI, com vencimento em ${fD(P.vencimento)}`;
}
function msgProposta(Q, tipo){
  const P = Q.proposta, a = nomeAssessor() + ', ' + saud() + '.\n\n', fim = '\n\nObrigado,\nAnderson';
  const linhas = `- Valor: ${fR(P.valor)}\n- Recebo taxa fixa (pré) de ${fTaxa(P.taxa)} ao ano\n- Pago ${Number(P.pct_cdi).toLocaleString('pt-BR')}% do CDI\n- Vencimento: ${fD(P.vencimento)}\n- Proposta recebida em ${fD(P.data)}`;
  if (tipo === 'aceite') return a + `DE ACORDO com a proposta de swap abaixo, na minha conta:\n${linhas}\n\nPor favor, executem somente nestas condições. Depois da execução, me enviem por escrito a confirmação da operação, o valor de mercado no dia da contratação e a garantia adicional exigida.` + fim;
  if (tipo === 'recusa') return a + `Obrigado pela proposta de swap abaixo. Por ora, não vou aceitar:\n${linhas}\n\nPor favor, não executem nada.` + fim;
  return a + `Sobre a proposta de swap abaixo, peço as condições atualizadas de HOJE antes de decidir:\n${linhas}\n\nPor favor, me informem por escrito: a taxa fixa de hoje, a taxa justa de mercado (com a data de referência), o valor de mercado no dia da contratação em reais, a remuneração do banco e do escritório em reais e a garantia adicional exigida. É só um pedido de cotação: não executem nada.` + fim;
}
const ASSUNTO_PROP = {aceite:'ORDEM: de acordo com proposta de swap — Anderson', recusa:'Proposta de swap: não aceita — Anderson', cotacao:'Proposta de swap: pedido de condições de hoje — Anderson'};
// tabelas que viram cartões no celular: cada célula leva o nome da coluna
function rotularTabelas(el){
  el.querySelectorAll('table.resp').forEach(t => { const cab = [...t.querySelectorAll('thead th')].map(x => x.textContent.trim());
    t.querySelectorAll('tbody tr').forEach(tr => [...tr.cells].forEach((c, i) => c.setAttribute('data-label', cab[i] || ''))); });
}
function renderProposta(){
  const sec = $('tela-proposta');
  if (!R) { sec.innerHTML = vazioResumo(); return; }
  const Q = R.proposta;
  if (!Q) { sec.innerHTML = `<div class="card"><h2>Proposta do assessor</h2><p class="mut">Nenhuma proposta do banco avaliada ainda. Quando o assessor mandar uma, registre em “Novo swap” → “Registrar a resposta do banco” (dá para anexar o print ou o documento do banco); o PC avalia na próxima atualização (20h30).</p><div class="acoes"><button type="button" class="btn" data-ir="novo">Ir para Novo swap</button></div></div>`;
    sec.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => abrir(b.dataset.ir)); return; }
  const P = Q.proposta, H = Q.hoje, C = Q.carteira, K = Q.risco, Z = Q.resumo, cl = CLS_PROP[Z.classe] || CLS_PROP.mista;
  const fP = v => v == null ? '—' : fRs(v);
  let h = `<div class="card destaque-card"><div class="bloco-t">Proposta recebida em ${fD(P.data)}${Q.idade_dias > 0 ? ' (' + Q.idade_dias + (Q.idade_dias === 1 ? ' dia' : ' dias') + ' atrás)' : ''}</div>
    <p style="margin:0;font-size:1.05rem"><b>${esc(descProposta(P))}</b>.</p>
    <p class="peq" style="margin:6px 0 0">${esc(P.nota || '')} Esta tela só mostra como ficaria se você aceitasse: as telas dos seus swaps não mudam.</p>
    <p class="peq" style="margin:6px 0 0">${P.arquivo ? `Print ou documento do banco anexado: guardado no PC (${esc(P.arquivo)}).` : 'Sem print ou documento do banco anexado.'}</p>
    <div class="acoes"><button type="button" class="btn" data-ir="novo" data-alvo="pArq">Registrar outra proposta (com o print)</button></div>
    ${(Q.avisos || []).map(a => `<div class="aviso" style="margin:8px 0 0">${esc(a)}</div>`).join('')}</div>`;
  h += `<div class="card"><div class="bloco-t">Risco × benefício</div>
    <p style="margin:0 0 8px"><span class="chip ${cl[0]}">${cl[1]}</span></p>
    <p style="margin:0">${esc(Z.texto)}: <b>${Z.favor} a favor</b>, <b>${Z.contra} contra</b> e ${Z.total - Z.favor - Z.contra} neutros, em ${Z.total} critérios (detalhes abaixo).</p>
    <p class="peq" style="margin:8px 0 0">São regras fixas do app, escritas ao lado de cada critério. Não é recomendação: a decisão é sua.</p></div>`;
  const W = Q.quem_ganha;
  if (W && num(W.queda_12m)) {
    const ce = (W.mesmo_estado && (W.mesmo_estado.episodios || 0) >= 4) ? W.mesmo_estado : null, ct = W.todos;
    const linha = (c, rot) => !c ? '' : `<dt>${rot}</dt><dd>${Math.round(c.chance_ganhar * 100)}%<br><span class="peq">típico ${fRs(c.mediana)}</span></dd>`;
    h += `<div class="card"><div class="bloco-t">Quem ganha em cada cenário</div>
    <dl class="cmp">${num(W.margem_banco) ? `<dt>Banco e escritório: margem no primeiro dia, em qualquer cenário</dt><dd>R$ ${nf0(W.margem_banco)}</dd>` : ''}
      <dt>Você: ganha se os juros do prazo caírem, em 12 meses, mais de</dt><dd>${W.queda_12m.toLocaleString('pt-BR', {minimumFractionDigits:2, maximumFractionDigits:2})} p.</dd>
      <dt>Juros do prazo hoje → abaixo de</dt><dd>${fP2(W.juros_hoje)} → ${fP2(W.juros_para_ganhar_12m)}</dd>
      ${linha(ce, `Chance de lucro em 12 meses, estados como o de hoje (${ce ? ce.episodios : ''} episódios)`)}
      ${linha(ct, `Chance de lucro em 12 meses, todos os meses desde 2010 (${ct ? ct.casos : ''} meses)`)}
      ${(ce || ct) ? `<dt>Nos cenários em que seus swaps atuais pioram, a proposta também perde</dt><dd>${(ce || ct).perde_junto} de ${(ce || ct).carteira_piora}</dd>` : ''}</dl>
    <p class="peq" style="margin:8px 0 0">Premissa do app: a margem do banco e do escritório entra no primeiro dia, aconteça o que acontecer. Para você, a proposta só dá lucro se os juros longos caírem mais do que a curva já embute (a conta inclui o carrego de 12 meses). Ela não protege os swaps atuais: só reduz a perda deles quando os juros caem, e nesse caso eles já melhoram sozinhos. Cenários = variações de 12 meses que já aconteceram, aplicadas à taxa de hoje; não é previsão.</p></div>`;
  }
  const S = Q.sinais || {}, L = S.leitura || {}, lt = LEIT_ENT[L.estado];
  h += `<div class="card"><div class="bloco-t">Onde a proposta fica nos sinais de entrada</div>
    ${lt ? `<p style="margin:0 0 8px"><span class="chip ${lt[0]}">${esc(lt[1])}</span></p>` : ''}
    <div class="tres3 g4">${(S.grupos || []).map(g => `<div>${esc(g.titulo)}<b>${g.pontos > 0 ? '+' : g.pontos < 0 ? '−' : ''}${Math.abs(g.pontos)} de ${g.maximo}</b></div>`).join('')}</div>
    <dl class="cmp">${Q.na_data ? `<dt>No dia da proposta: taxa oferecida × taxa justa</dt><dd>${fTaxa(P.taxa)} × ${fTaxa(Q.na_data.taxa_justa)}</dd><dt>No dia da proposta: valor no primeiro dia</dt><dd class="${cor(Q.na_data.valor)}">${fRs(Q.na_data.valor)}</dd>` : ''}
      <dt>${Q.taxa_conta ? 'Hoje: taxa equivalente' : 'Taxa oferecida'} × taxa justa para ${Number(P.pct_cdi).toLocaleString('pt-BR')}% do CDI</dt><dd>${fTaxa(Q.taxa_conta || P.taxa)} × ${num(H.taxa_justa) ? fTaxa(H.taxa_justa) : '—'}</dd>
      ${num(H.taxa_di_prazo) ? `<dt>Juros do prazo na B3 (taxa justa para 100% do CDI)</dt><dd>${fTaxa(H.taxa_di_prazo)}</dd>` : ''}
      ${num(P.taxa_justa_banco) ? `<dt>“Taxa justa” informada pelo banco</dt><dd>${fTaxa(P.taxa_justa_banco)}</dd>` : ''}
      ${num(H.taxa_justa_implicita_banco) ? `<dt>Taxa justa implícita no valor que o banco informou</dt><dd>${fTaxa(H.taxa_justa_implicita_banco)}</dd>` : ''}
      ${num(H.valor_inicial_b3) ? `<dt>Valor no primeiro dia, curva da B3</dt><dd class="${cor(H.valor_inicial_b3)}">${fRs(H.valor_inicial_b3)}</dd>` : ''}
      <dt>Valor no primeiro dia, curva do painel</dt><dd class="${cor(H.valor_inicial)}">${fRs(H.valor_inicial)}</dd>
      ${num(P.saida_dia0) ? `<dt>Valor no primeiro dia, informado pelo banco</dt><dd class="${cor(P.saida_dia0)}">${fRs(P.saida_dia0)}</dd>` : ''}
      <dt>Juros do prazo hoje → para empatar</dt><dd>${fP2(H.juros_do_prazo)} → ${fP2(H.juros_que_zeram)}</dd>
      <dt>Ganha ou perde por ponto de juros</dt><dd>${fR(H.por_ponto)}</dd></dl>
    ${num(H.taxa_di_prazo) ? `<p class="peq" style="margin:8px 0 0">Quem paga mais que 100% do CDI precisa receber taxa fixa maior para a troca ser justa. Por isso a taxa justa desta proposta (${fTaxa(H.taxa_justa)}) fica bem acima dos juros do prazo (${fTaxa(H.taxa_di_prazo)}). A curva da B3 é a que o banco usa para precificar; a do painel é calibrada pelas marcações dos seus swaps e costuma dar um valor um pouco pior.</p>` : ''}
    <div class="acoes"><button type="button" class="btn" data-ir="entrada">Ver os sinais de entrada</button></div></div>`;
  h += `<div class="card"><div class="bloco-t">Efeito sobre os seus swaps (só simulação)</div>
    <p class="peq" style="margin:0 0 6px">Quanto os juros precisam cair para cada swap sair sem perda, sozinho e somado ao resultado da proposta.</p>
    <div class="tw"><table class="resp"><thead><tr><th>Swap</th><th>Valor hoje</th><th>Sozinho</th><th>Com a proposta</th></tr></thead><tbody>
    ${Q.por_swap.map(x => `<tr><td>${esc(x.rotulo)}</td><td class="${cor(x.valor_hoje)}">${fRs(x.valor_hoje)}</td><td>${fFalta(x.falta_sozinho)}</td><td>${fFalta(x.falta_com_proposta)}</td></tr>`).join('')}
    <tr class="hoje"><td>Carteira (os três)</td><td class="${cor(C.valor_hoje)}">${fRs(C.valor_hoje)} → ${fRs(C.valor_hoje_com)}</td><td>${fFalta(C.falta_sem)}</td><td>${fFalta(C.falta_com)}</td></tr>
    </tbody></table></div>
    <p class="peq" style="margin:8px 0 0">Hoje a proposta <b>piora</b> o total em ${fR(Math.abs(H.valor_inicial))} (curva do painel, a mesma dos seus swaps), porque começa valendo contra você. Se os juros caírem, ela ajuda; mas o ganho dela só compensa um swap de cada vez, ou a carteira inteira na última linha. Risco por ponto de juros: ${fR(K.por_ponto_sem)} hoje, ${fR(K.por_ponto_com)} com a proposta (+${Math.round((K.aumento || 0) * 100)}%).</p></div>`;
  h += `<div class="card"><div class="bloco-t">Se os juros mudarem de uma vez</div><div class="tw"><table class="resp"><thead><tr><th>Juros</th><th>Carteira hoje</th><th>Proposta</th><th>Com a proposta</th></tr></thead><tbody>
    ${Q.choques.map(x => `<tr${x.choque === 0 ? ' class="hoje"' : ''}><td>${x.choque === 0 ? 'como hoje' : (x.choque < 0 ? 'caem ' : 'sobem ') + Math.abs(x.choque) + (Math.abs(x.choque) === 1 ? ' ponto' : ' pontos')}</td><td class="${cor(x.carteira)}">${fRs(x.carteira)}</td><td class="${cor(x.proposta)}">${fRs(x.proposta)}</td><td class="${cor(x.carteira_com)}">${fRs(x.carteira_com)}</td></tr>`).join('')}
    </tbody></table></div><p class="peq" style="margin:8px 0 0">Valor de saída estimado se todos os juros mudassem hoje, de uma vez, na mesma medida.</p></div>`;
  const M = Q.simulacao;
  if (M) {
    const fx = f => f ? (Math.round(f.min * 100) === Math.round(f.max * 100) ? Math.round(f.min * 100) + '%' : 'entre ' + Math.round(f.min * 100) + '% e ' + Math.round(f.max * 100) + '%') : '—';
    const NC = {otimista:'Juros caem bem', base:'Juros caem devagar', premio:'Juros altos por mais tempo', estresse:'Inflação e juros sobem'};
    h += `<div class="card"><div class="bloco-t">Até janeiro de 2030 (simulação de ${fD(M.de)})</div><div class="tw"><table class="resp"><thead><tr><th></th><th>Sem a proposta</th><th>Com a proposta</th></tr></thead><tbody>
      <tr><td>Chance de a carteira zerar</td><td>${fx(M.sem.chance)}</td><td>${fx(M.com.chance)}</td></tr>
      <tr><td>Resultado típico</td><td class="${cor(M.sem.tipico)}">${fRs(M.sem.tipico)}</td><td class="${cor(M.com.tipico)}">${fRs(M.com.tipico)}</td></tr>
      <tr><td>Pior caso (1 em 10)</td><td class="neg">${fRs(M.sem.pior)}</td><td class="neg">${fRs(M.com.pior)}</td></tr>
      <tr><td>Chance de terminar pior que hoje</td><td>${fx(M.sem.pior_que_hoje)}</td><td>${fx(M.com.pior_que_hoje)}</td></tr>
      ${M.sem.cen && M.com.cen ? Object.keys(NC).map(k => `<tr><td>${NC[k]}</td><td class="${cor(M.sem.cen[k])}">${fRs(M.sem.cen[k])}</td><td class="${cor(M.com.cen[k])}">${fRs(M.com.cen[k])}</td></tr>`).join('') : ''}
      </tbody></table></div><p class="peq" style="margin:8px 0 0">Resultado da carteira em jan/2030 (três swaps${M.com ? ' mais a proposta' : ''}). Simulação própria, com margem grande: serve para comparar, não para prever.${M.fora_da_grade ? ' A proposta está fora da faixa simulada; os números são aproximados.' : ''}</p></div>`;
  }
  h += `<div class="card"><div class="bloco-t">Critérios, um a um</div>` + Q.criterios.map(i => {
    const p = PT_SIN[i.pontos] || PT_SIN[0];
    return `<div class="sinal"><div class="sn"><b>${esc(i.nome)}</b><div class="peq">${esc(i.explica)}</div><div class="regra">Regra: ${esc(i.regra)}</div></div><div class="sv"><div class="v">${esc(i.valor)}</div><span class="chip ${p[0]}">${p[1]}</span></div></div>`;
  }).join('') + '</div>';
  const G = Q.garantias;
  h += `<div class="card"><div class="bloco-t">Antes de decidir</div><ul class="lista-sinais" style="margin:0">
    ${G ? `<li>Garantia já bloqueada: <b>${fR(G.total)}</b> (${esc(G.ativos || '')}). Pergunte quanto a mais a proposta exige; se faltar garantia, o banco cobra juros de cheque especial e pode encerrar à força.</li>` : '<li>Pergunte a garantia adicional exigida.</li>'}
    <li>O banco encerra e contrata no mesmo dia, pelo preço do dia: confirme a taxa de hoje.</li>
    <li>O prejuízo de swap não pode ser compensado no Imposto de Renda (resposta do banco de 24/11).</li>
    ${(Q.conferir || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  h += `<div class="card" id="prop-acoes"><div class="bloco-t">Responder ao assessor</div>
    <div class="presets" role="group" aria-label="Tipo de resposta">
      <button type="button" data-tp="cotacao"><span>Pedir condições de hoje</span><small>não executa nada</small></button>
      <button type="button" data-tp="aceite" ${Q.pode_aceitar ? '' : 'disabled'}><span>Aceitar</span><small>${Q.pode_aceitar ? 'responde “de acordo”' : 'bloqueado: não é proposta sua'}</small></button>
      <button type="button" data-tp="recusa"><span>Recusar</span><small>não executa nada</small></button></div>
    <div id="propConf" class="hidden"><div class="alerta"><b>Aceitar é dar a ordem.</b> Quando o banco recebe “de acordo”, executa no mesmo dia. Pela conta de hoje, a operação começa em <b>${fRs(H.valor_inicial)}</b> e a carteira passa a ganhar ou perder <b>${fR(K.por_ponto_com)}</b> a cada ponto de juros${M ? `; no pior caso simulado (1 em 10), a carteira chega a <b>${fRs(M.com.pior)}</b> em jan/2030` : ''}.</div>
      <label class="chk"><input type="checkbox" data-ck> A proposta é dirigida à minha conta e as condições são as de hoje.</label>
      <label class="chk"><input type="checkbox" data-ck> Li o valor no primeiro dia, o pior caso e a garantia exigida.</label>
      <label class="chk"><input type="checkbox" data-ck> Entendo que é mais uma aposta na queda dos juros, igual aos três swaps.</label></div>
    <textarea id="propTxt" readonly rows="9" style="width:100%;margin-top:10px"></textarea>
    <div class="acoes"><a class="btn prim" id="propMail" target="_blank" rel="noopener" href="#">Abrir e-mail</a><a class="btn" id="propWa" target="_blank" rel="noopener" href="#">Abrir WhatsApp</a><button type="button" class="btn" id="propCopiar">Copiar mensagem</button><button type="button" class="btn precisa-login" id="propAnotar">Anotar no diário</button></div>
    <p class="peq" style="margin:6px 0 0">Os botões só abrem o rascunho: a mensagem sai quando você mesmo envia.</p></div>`;
  h += `<p class="nota">${esc(Q.nota)}</p>`;
  sec.innerHTML = h;
  rotularTabelas(sec);
  sec.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => {
    abrir(b.dataset.ir);
    if (b.dataset.alvo) setTimeout(() => { const e = $(b.dataset.alvo); if (e) e.scrollIntoView({block: 'center'}); }, 300);
  });
  let tp = 'cotacao';
  const mail = $('propMail'), wa = $('propWa');
  const travar = on => [mail, wa].forEach(a => { a.classList.toggle('desab', on); a.setAttribute('aria-disabled', on ? 'true' : 'false'); });
  const ok = () => tp !== 'aceite' || [...sec.querySelectorAll('[data-ck]')].every(c => c.checked);
  const atualizar = () => {
    sec.querySelectorAll('[data-tp]').forEach(b => b.classList.toggle('on', b.dataset.tp === tp));
    $('propConf').classList.toggle('hidden', tp !== 'aceite');
    const m = msgProposta(Q, tp), Lk = linksContato(ASSUNTO_PROP[tp], m);
    $('propTxt').value = m; mail.href = Lk.mail; wa.href = Lk.wa; travar(!ok());
  };
  [mail, wa].forEach(a => a.addEventListener('click', e => { if (!ok()) { e.preventDefault(); $('propConf').scrollIntoView({behavior:'smooth', block:'center'}); } }));
  sec.querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { if (!b.disabled) { tp = b.dataset.tp; atualizar(); } });
  sec.querySelectorAll('[data-ck]').forEach(c => c.onchange = atualizar);
  $('propCopiar').onclick = e => { if (!ok()) return $('propConf').scrollIntoView({behavior:'smooth', block:'center'}); copiarTexto($('propTxt'), e.currentTarget); };
  $('propAnotar').onclick = () => { PRE_DIARIO = {swap: 'novo', tipo: tp === 'cotacao' ? 'pergunta' : 'outro', texto: $('propTxt').value}; abrir('diario'); };
  atualizar();
}

// ---- evolução em %: valor estimado de saída ÷ valor contratado, dia a dia (mesma base que o assessor usa ao falar em “6%”)
const fPc = (v, c = 1) => !num(v) ? '—' : (Math.abs(v) < 0.5 * Math.pow(10, -c) ? '' : v > 0 ? '+' : '−') + Math.abs(v).toLocaleString('pt-BR', {minimumFractionDigits:c, maximumFractionDigits:c}) + '%';
const EVO = {ref: null, alvo: 'carteira', todos: false};
function dadosEvo(){
  const ls = ['s30a', 's35', 's30b'].map(swapPorId).filter(s => s && s.serie && s.serie.length > 1 && s.contrato && num(s.contrato.valor))
    .map((s, i) => ({id: s.id, rot: s.rotulo, N: s.contrato.valor, serie: s.serie, cor: ['var(--g1)', 'var(--g2)', 'var(--g3)'][i]}));
  const C = R.carteira;
  if (ls.length !== 3 || !C || !C.serie || C.serie.length < 2) return null;
  return [...ls, {id: 'carteira', rot: 'Carteira', N: ls.reduce((a, l) => a + l.N, 0), serie: C.serie, cor: 'var(--fg)'}];
}
const evoEm = (l, d) => { let r = null; for (const p of l.serie) { if (p[0] <= d) r = p; else break; } return r || l.serie[0]; };   // último pregão até a data
function marcosEvo(D){
  const s = D[3].serie, pior = s.reduce((a, b) => b[1] < a[1] ? b : a), melhor = s.reduce((a, b) => b[1] > a[1] ? b : a), c = R.conferencia && R.conferencia.cliente;
  return {pior: pior[0], melhor: melhor[0], ini: s[0][0], cliente: c ? c.entrada : null};
}
function blocoPct(id){
  const D = dadosEvo(); if (!D) return '';
  const l = D.find(x => x.id === id), m = marcosEvo(D), v = l.serie[l.serie.length - 1][1], a = evoEm(l, m.pior)[1];
  return `<div class="card"><div class="bloco-t">Em porcentagem do valor contratado (${fR(l.N)})</div><dl class="cmp">
    <dt>Resultado se encerrar hoje</dt><dd class="${cor(v)}">${fPc(v / l.N * 100)}</dd>
    <dt>Recuperado desde o pico dos juros (${fD(m.pior)})</dt><dd class="${cor(v - a)}">${fPc((v - a) / l.N * 100)}</dd></dl>
    <div class="acoes"><button type="button" class="btn" data-evo="${id}">Ver dia a dia</button></div></div>`;
}
const ligarEvo = sec => sec.querySelectorAll('[data-evo]').forEach(b => b.onclick = () => { EVO.alvo = b.dataset.evo; abrir('evolucao'); });
function renderEvolucao(){
  const sec = $('tela-evolucao');
  if (!R) { sec.innerHTML = vazioResumo(); return; }
  const D = dadosEvo();
  if (!D) { sec.innerHTML = '<div class="card"><p class="mut">Sem histórico suficiente no resumo enviado.</p></div>'; return; }
  const m = marcosEvo(D), dias = D[3].serie.map(p => p[0]), fim = dias[dias.length - 1];
  if (!EVO.ref || EVO.ref < dias[0] || EVO.ref >= fim) EVO.ref = m.pior;
  const ref = evoEm(D[3], EVO.ref)[0];
  const X = D.map(l => { const a = evoEm(l, ref)[1], v = l.serie[l.serie.length - 1][1]; return {...l, a, v, g: v - a}; }), T = X[3];
  const bt = (d, t, s) => d && d < fim ? `<button type="button" data-ref="${d}" class="${d === ref ? 'on' : ''}"><span>${t}</span><small>${fD(d)}${s}</small></button>` : '';
  let h = `<div class="card"><div class="bloco-t">Contar a partir de</div><div class="presets" role="group" aria-label="Data de partida">
    ${bt(m.pior, 'Pico dos juros', ': seu pior dia')}${bt(m.cliente, 'Entrada da cliente', '')}${bt(m.melhor, 'Fundo dos juros', ': seu melhor dia')}</div>
    <label for="evoData">Outra data</label><input id="evoData" type="date" min="${dias[0]}" max="${dias[dias.length - 2]}" value="${ref}"></div>`;
  h += `<div class="hero ${T.g < 0 ? 'prej' : 'luc'}"><span class="rot">${T.g < 0 ? 'A CARTEIRA PIOROU' : 'A CARTEIRA RECUPEROU'}</span><b class="valor">${fPc(T.g / T.N * 100)}</b><div class="sub-p"><b>${fRs(T.g)}</b> de ${fD(ref)} a ${fD(fim)}, sobre ${fR(T.N)} contratados. Se encerrar hoje, o resultado ainda é de <b>${fRs(T.v)}</b> (${fPc(T.v / T.N * 100)}).</div></div>`;
  h += `<div class="card"><div class="bloco-t">Cada swap no período</div><div class="tw"><table class="resp"><thead><tr><th>Swap</th><th>Em ${fD(ref)}</th><th>Hoje</th><th>Variação</th><th>Variação em R$</th></tr></thead><tbody>
    ${X.map(x => `<tr${x.id === 'carteira' ? ' class="hoje"' : ''}><td><b>${esc(x.rot)}</b></td><td class="${cor(x.a)}">${fPc(x.a / x.N * 100)}</td><td class="${cor(x.v)}">${fPc(x.v / x.N * 100)}</td><td class="${cor(x.g)}"><b>${fPc(x.g / x.N * 100)}</b></td><td class="${cor(x.g)}">${fRs(x.g)}</td></tr>`).join('')}</tbody></table></div>
    <p class="peq" style="margin:8px 0 0">Variação positiva é perda que diminuiu. Só vira lucro quando a coluna “Hoje” passa de zero.</p></div>`;
  const G = X.map(x => ({serie: x.serie.filter(p => p[0] >= ref).map(p => [p[0], (p[1] - x.a) / x.N * 100]), cor: x.cor})), gs = G[3].serie, dm = d => fD(d).slice(0, 5);
  if (gs.length > 2) h += `<div class="card"><div class="bloco-t">Variação acumulada desde ${fD(ref)}</div>${graficoPct(G, [dm(gs[0][0]), dm(gs[Math.floor(gs.length / 2)][0]), dm(fim)], 'Variação acumulada em % do valor contratado, por swap e na carteira')}
    <div class="leg2">${X.map(x => `<span><i style="background:${x.cor}"></i>${esc(x.rot)} ${fPc(x.g / x.N * 100)}</span>`).join('')}</div></div>`;
  const c = R.conferencia && R.conferencia.cliente;
  if (c) {
    const fimZ = c.saida;
    const Z = D.map(l => { const g = evoEm(l, fimZ)[1] - evoEm(l, c.entrada)[1]; return {...l, g}; });
    h += `<div class="card"><div class="bloco-t">Você × a cliente do assessor (desde ${fD(c.entrada)})</div><div class="tw"><table class="resp"><thead><tr><th>Quem</th><th>Variação</th><th>Em R$</th></tr></thead><tbody>
      <tr><td><b>Cliente, com swap novo (segundo ele)</b></td><td class="pos">+${c.pct_informado}%</td><td class="pos">${fRs(c.recebido)}</td></tr>
      ${Z.map(z => `<tr${z.id === 'carteira' ? ' class="hoje"' : ''}><td><b>${z.id === 'carteira' ? 'Sua carteira, sem swap novo' : 'Seu ' + esc(z.rot)}</b></td><td class="${cor(z.g)}">${fPc(z.g / z.N * 100)}</td><td class="${cor(z.g)}">${fRs(z.g)}</td></tr>`).join('')}</tbody></table></div>
      <p class="peq" style="margin:8px 0 0">Não é o mesmo tipo de ganho. O dela é lucro recebido, já descontado o custo de entrada. O seu é perda que diminuiu, estimada e ainda em aberto. Os percentuais usam o valor contratado; o dela não pôde ser conferido.</p></div>`;
  }
  const B = D.slice(0, 3).map(l => { const s = swapPorId(l.id), b = s.banco || {}; return num(b.mercado) && s.saida ? {rot: l.rot, N: l.N, a: b.mercado, v: s.saida.cotacao, d0: b.data, d1: s.saida.data} : null; });
  if (B.every(Boolean) && B[0].d1 > B[0].d0) {
    B.push({rot: 'Carteira', N: T.N, a: B.reduce((x, y) => x + y.a, 0), v: B.reduce((x, y) => x + y.v, 0)});
    h += `<div class="card"><div class="bloco-t">Só com números do banco (${fD(B[0].d0)} a ${fD(B[0].d1)})</div><div class="tw"><table class="resp"><thead><tr><th>Swap</th><th>Marcação em ${fD(B[0].d0)}</th><th>Saída em ${fD(B[0].d1)}</th><th>Variação</th><th>Variação em R$</th></tr></thead><tbody>
      ${B.map((x, i) => `<tr${i === 3 ? ' class="hoje"' : ''}><td><b>${esc(x.rot)}</b></td><td class="${cor(x.a)}">${fRs(x.a)}</td><td class="${cor(x.v)}">${fRs(x.v)}</td><td class="${cor(x.v - x.a)}"><b>${fPc((x.v - x.a) / x.N * 100)}</b></td><td class="${cor(x.v - x.a)}">${fRs(x.v - x.a)}</td></tr>`).join('')}</tbody></table></div>
      <p class="peq" style="margin:8px 0 0">O primeiro número é marcação a mercado e o segundo é preço de saída. Se houver custo de saída embutido, a melhora real do mercado foi maior.</p></div>`;
  }
  const L = X.find(x => x.id === EVO.alvo) || T, S = L.serie, i0 = S.findIndex(p => p[0] >= ref), linhas = [];
  for (let i = S.length - 1; i >= i0; i--) linhas.push([S[i][0], S[i][1] / L.N * 100, i > i0 ? (S[i][1] - S[i - 1][1]) / L.N * 100 : null, (S[i][1] - L.a) / L.N * 100]);
  h += `<div class="card" id="evoDia"><div class="bloco-t">Dia a dia</div><label for="evoAlvo">Mostrar</label><select id="evoAlvo">${X.slice().reverse().map(x => `<option value="${x.id}"${x.id === L.id ? ' selected' : ''}>${esc(x.rot)}</option>`).join('')}</select>
    <table class="evo" style="margin-top:8px"><thead><tr><th>Dia</th><th>Se encerrasse</th><th>No dia</th><th>Desde ${dm(ref)}</th></tr></thead><tbody>
    ${(EVO.todos ? linhas : linhas.slice(0, 20)).map(r => `<tr><td>${linhas.length > 200 ? fD(r[0]) : dm(r[0])}</td><td class="${cor(r[1] * 100)}">${fPc(r[1])}</td><td class="${cor(r[2] * 100)}">${r[2] == null ? '—' : fPc(r[2])}</td><td class="${cor(r[3] * 100)}"><b>${fPc(r[3])}</b></td></tr>`).join('')}</tbody></table>
    ${linhas.length > 20 ? `<div class="acoes"><button type="button" class="btn" id="evoTodos">${EVO.todos ? 'Mostrar só os 20 últimos' : 'Mostrar os ' + linhas.length + ' pregões'}</button></div>` : ''}</div>
    <p class="peq">A série passa pelos preços que o banco informou. Entre 24/11 e 22/12/2026 o preço dele piorou em relação ao mercado; como não se sabe em que dia, essa piora foi distribuída entre as duas datas e reduz um pouco a coluna “No dia”.</p>
    <p class="nota">Conta: valor estimado de saída ÷ valor contratado de cada swap. São estimativas pela curva do dia; o valor que vale é o preço firme do banco. O histórico desta tela vai até ${fD(dias[0])}.</p>`;
  sec.innerHTML = h; rotularTabelas(sec);
  sec.querySelectorAll('[data-ref]').forEach(b => b.onclick = () => { EVO.ref = b.dataset.ref; EVO.todos = false; renderEvolucao(); });
  $('evoData').onchange = e => { const v = e.target.value; if (v && v >= dias[0] && v < fim) { EVO.ref = v; EVO.todos = false; renderEvolucao(); } };
  $('evoAlvo').onchange = e => { EVO.alvo = e.target.value; renderEvolucao(); $('evoDia').scrollIntoView(); };
  if ($('evoTodos')) $('evoTodos').onclick = () => { EVO.todos = !EVO.todos; renderEvolucao(); $('evoDia').scrollIntoView(); };
}

// ---- plano de saída (painel/saida.py): custo de sair hoje, o que se ganha ou perde esperando, juros que cada meta exige
const fPt = v => num(v) ? (v <= 0 ? 'já dá' : v.toLocaleString('pt-BR', {minimumFractionDigits:2, maximumFractionDigits:2}) + ' p.') : '—';
function msgSaida(tipo){
  const l = ['s30a', 's35', 's30b'].map(swapPorId).filter(Boolean).map(s => '- ' + descSwap(s)).join('\n');
  const a = nomeAssessor() + ', ' + saud() + '.\n\n';
  if (tipo === 'precisao') return a + `Obrigado pelas cotações de saída${R.saida && R.saida.cotacao && R.saida.cotacao.data ? ' de ' + fD(R.saida.cotacao.data) : ''}. Para eu conferir a conta, me respondam por escrito, para cada um dos três swaps:\n${l}\n\n1. Data e hora da cotação. O preço é firme ou indicativo, e vale até quando?\n2. Qual era a marcação a mercado no mesmo horário, sem custo de saída?\n3. Qual a diferença, em reais, entre a marcação e o preço de saída, e a que ela se deve (margem do banco, remuneração do escritório, outro custo)? Em 24/11 fui informado de que não havia custo extra para sair.\n4. Qual taxa DI (pré) até o vencimento foi usada, e de qual curva e horário?\n5. Qual o fator acumulado do CDI desde o início, e até que dia?\n6. Os dois swaps de 2030 vencem no mesmo dia e pagam o mesmo percentual do CDI. A taxa usada foi a mesma nos dois? Se não, por quê?\n7. O valor já desconta imposto? Há outro débito além dele?\n8. Encerrando os três juntos, o preço melhora?\n\nSe possível, mandem a memória de cálculo ou o print da tela com a hora. É só uma consulta: não executem nada.\n\nObrigado,\nAnderson`;
  if (tipo === 'parcial') return a + `Sobre os meus três swaps:\n${l}\n\nPor favor, me respondam por escrito:\n1. Posso encerrar só parte de um swap (por exemplo, metade)? Qual o valor mínimo?\n2. O preço por real encerrado é o mesmo da saída total?\n3. Quanto da garantia é liberado a cada encerramento?\n4. Até que horas o pedido é executado no mesmo dia?\n\nÉ só uma consulta: não executem nada.\n\nObrigado,\nAnderson`;
  return a + `Peço o preço firme de saída, hoje, de cada um dos três swaps abaixo, em separado:\n${l}\n\nPor favor, me informem por escrito, para cada um: o valor em reais (e se é a favor ou contra mim), a hora da cotação, a taxa DI usada, a marcação a mercado na mesma hora e até quando o preço vale.\n\nÉ só um pedido de cotação: não executem nada, e não é pedido de novo swap.\n\nObrigado,\nAnderson`;
}
function renderSaida(){
  const sec = $('tela-saida');
  if (!R) { sec.innerHTML = vazioResumo(); return; }
  const S = R.saida;
  if (!S) { sec.innerHTML = '<div class="card"><h2>Plano de saída</h2><p class="mut">Estes dados entram na próxima atualização do PC (20h30).</p></div>'; return; }
  const pc = v => Math.round(v * 100) + '%', M = S.metas, Y = S.ano, he = S.historia.mesmo_estado, ht = S.historia.todos, E = S.estado || {};
  let h = `<div class="hero ${S.total < 0 ? 'prej' : 'luc'}"><span class="rot">SAIR DOS TRÊS HOJE</span><b class="valor">${fRs(S.total)}</b><div class="origs">${tagOrigem((R.carteira || {}).reais)}${tagBanco((R.carteira || {}).reais)}</div><div class="sub-p">${S.desconto < 0 ? `Pela cotação do banco de ${fD(S.cotacao.data)}. São <b>${fR(S.desconto)}</b> a mais de perda do que a estimativa do app (${fRs(S.total_estimado)}, curva de ${fD(S.data)}).` : `Estimativa de ${fD(S.data)}.`} Cada ponto que os juros longos caírem melhora a carteira em cerca de <b>${fR(S.por_ponto)}</b>; cada ponto que subirem piora em valor parecido.</div></div>`;
  h += blocoPct('carteira');
  h += `<div class="card"><div class="bloco-t">Onde você está no último ano</div><dl class="cmp">
    <dt>Pior dia (${fD(Y.pior.data)})</dt><dd class="neg">${fRs(Y.pior.valor)}</dd>
    <dt>Hoje</dt><dd class="${cor(S.total)}">${fRs(S.total)}</dd>
    <dt>Melhor dia (${fD(Y.melhor.data)})</dt><dd class="${cor(Y.melhor.valor)}">${fRs(Y.melhor.valor)}</dd></dl>
    <p class="peq" style="margin:8px 0 0">A carteira ficou a menos de R$ 25 mil do melhor dia em apenas ${Y.dias_perto_do_melhor} ${Y.dias_perto_do_melhor === 1 ? 'pregão' : 'pregões'} do ano. A janela é curta: ajuda ter a meta decidida antes e a cotação pedida no próprio dia.</p></div>`;
  h += `<div class="card"><div class="bloco-t">Sair de cada um hoje</div><div class="tw"><table class="resp"><thead><tr><th>Swap</th><th>Sair hoje</th><th>Queda até zerar</th><th>Parte do risco</th><th>Chance de zerar em 12 meses</th></tr></thead><tbody>
    ${S.linhas.map(x => `<tr><td><b>${esc(x.rotulo)}</b></td><td class="${cor(x.sair_hoje)}">${fRs(x.sair_hoje)}</td><td>${fPt(x.falta_pp)}</td><td>${pc(x.parte_risco)}</td><td>${faixaCurta(x.chance_12m)}</td></tr>`).join('')}</tbody></table></div>
    <p class="peq" style="margin:8px 0 0">Parte do risco: quanto cada swap pesa no sobe e desce da carteira. Chances: simulação própria, em faixa.</p></div>`;
  h += `<div class="card"><div class="bloco-t">Se encerrar só um, o que sobra</div><div class="tw"><table class="resp"><thead><tr><th>Encerrar</th><th>Paga hoje</th><th>Fica em aberto</th><th>Risco por ponto que sobra</th></tr></thead><tbody>
    ${S.linhas.map(x => `<tr><td><b>${esc(x.rotulo)}</b></td><td class="${cor(x.sair_hoje)}">${fRs(x.sair_hoje)}</td><td class="${cor(x.resta_valor)}">${fRs(x.resta_valor)}</td><td>${fR(x.resta_risco)}</td></tr>`).join('')}</tbody></table></div>
    <p class="peq" style="margin:8px 0 0">Encerrar transforma a perda estimada em perda definitiva, mas tira aquele risco. Hoje o risco total é de ${fR(S.por_ponto)} por ponto.</p></div>`;
  h += `<div class="card"><div class="bloco-t">Que queda de juros cada meta exige</div><div class="tw"><table class="resp"><thead><tr><th>Perda total aceita</th><th>Se cair agora</th><th>Se levar 12 meses</th></tr></thead><tbody>
    ${M.map(m => `<tr><td><b>${m.perda === 0 ? 'Nenhuma (zero)' : fR(Math.abs(m.perda))}</b></td><td>${fPt(m.cair_hoje)}</td><td>${fPt(m.cair_12m)}</td></tr>`).join('')}</tbody></table></div>
    <p class="peq" style="margin:8px 0 0">Esperar custa: com os juros parados, a exigência aumenta com o tempo. As metas de cada swap são mudadas em “Enviar”.</p><div class="acoes precisa-login"><button type="button" class="btn" data-ir="enviar">Mudar as metas</button></div></div>`;
  h += `<div class="card"><div class="bloco-t">Esperar 12 meses</div><div class="tw"><table class="resp"><thead><tr><th>Juros em 12 meses</th>${S.linhas.map(x => `<th>${esc(x.rotulo)}</th>`).join('')}<th>Os três</th></tr></thead><tbody>
    ${['-2', '-1', '0', '1', '2'].map(k => `<tr${k === '0' ? ' class="hoje"' : ''}><td><b>${k === '0' ? 'iguais' : (k < 0 ? 'caem ' : 'sobem ') + Math.abs(k) + (Math.abs(k) === 1 ? ' ponto' : ' pontos')}</b></td>${S.linhas.map(x => `<td class="${cor(x.doze[k])}">${fRs(x.doze[k])}</td>`).join('')}<td class="${cor(S.doze[k])}"><b>${fRs(S.doze[k])}</b></td></tr>`).join('')}</tbody></table></div>
    ${he || ht ? `<p style="margin:10px 0 4px"><b>O que já aconteceu desde 2010</b></p><div class="tw"><table class="resp"><thead><tr><th>Meses comparados</th><th>Melhor que sair hoje</th><th>Zera</th><th>Típico</th><th>Pior</th></tr></thead><tbody>
    ${[[he, `Parecidos com hoje (juros ${esc({alto:'altos', medio:'médios', baixo:'baixos'}[E.nivel] || '')}, ${esc({subindo:'subindo', lateral:'de lado', caindo:'caindo'}[E.rumo] || '')})`], [ht, 'Todos']].filter(x => x[0]).map(([c, n]) => `<tr><td><b>${n}</b><br><span class="peq">${c.casos} meses${c === he ? ', ' + c.episodios + ' episódios' : ''}</span></td><td>${pc(c.melhor_que_hoje)}</td><td>${pc(c.zera)}</td><td class="${cor(c.tipico)}">${fRs(c.tipico)}</td><td class="neg">${fRs(c.pior)}</td></tr>`).join('')}</tbody></table></div>
    <p class="peq" style="margin:8px 0 0">Aplica à carteira de hoje as variações de juros em 12 meses que já ocorreram. ${he && he.casos < 20 ? 'São poucos meses parecidos: serve de noção, não de probabilidade.' : 'Não é previsão.'}</p>` : ''}</div>`;
  const C = S.cotacao;
  h += `<div class="card" id="saida-pedir"><div class="bloco-t">Pedir o preço de saída</div>
    ${C.data ? `<p style="margin:0 0 8px">O último valor do banco é de <b>${fD(C.data)}</b> (${C.idade} dias)${C.indicativa ? ' e era só indicativo, não um preço firme' : ''}.</p>` : ''}
    <div class="presets" role="group" aria-label="Tipo de mensagem"><button type="button" data-ts="firme" class="on"><span>Preço firme dos três</span><small>não executa nada</small></button><button type="button" data-ts="parcial"><span>Sair em partes</span><small>só pergunta</small></button><button type="button" data-ts="precisao"><span>Conferir a cotação</span><small>perguntas para acertar a conta</small></button></div>
    <textarea id="saiTxt" class="msgbox" readonly rows="11" style="width:100%;margin-top:10px"></textarea>
    <div class="acoes"><a class="btn prim" id="saiMail" target="_blank" rel="noopener" href="#">Abrir e-mail</a><a class="btn" id="saiWa" target="_blank" rel="noopener" href="#">Abrir WhatsApp</a><button type="button" class="btn" id="saiCopiar">Copiar mensagem</button></div>
    <p class="peq" style="margin:6px 0 0">Os botões só abrem o rascunho. Para dar a ordem de encerrar, use a tela do swap.</p>
    <div class="acoes">${S.linhas.map(x => `<button type="button" class="btn" data-ir="${x.id}">Abrir ${esc(x.rotulo)}</button>`).join('')}<button type="button" class="btn" data-ir="carteira">Abrir carteira</button></div></div>
    <p class="nota">Contas próprias com a curva do dia; o valor que vale é o preço firme do banco. Esta tela organiza os números e não é recomendação de investimento.</p>`;
  sec.innerHTML = h; rotularTabelas(sec);
  sec.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => abrir(b.dataset.ir));
  const porMsg = t => { const m = msgSaida(t), k = linksContato(t === 'firme' ? 'Pedido de preço firme de saída dos três swaps — Anderson' : t === 'precisao' ? 'Conferência das cotações de saída — Anderson' : 'Swaps: encerramento em partes — Anderson', m);
    $('saiTxt').value = m; $('saiMail').href = k.mail; $('saiWa').href = k.wa; sec.querySelectorAll('[data-ts]').forEach(b => b.classList.toggle('on', b.dataset.ts === t)); };
  sec.querySelectorAll('[data-ts]').forEach(b => b.onclick = () => porMsg(b.dataset.ts));
  ligarEvo(sec);
  $('saiCopiar').onclick = e => copiarTexto($('saiTxt'), e.currentTarget);
  porMsg('firme');
}

// ---- conferência do que o assessor mandou (painel/conferencia.py)
function renderConferencia(){
  const sec = $('tela-conferencia');
  if (!R) { sec.innerHTML = vazioResumo(); return; }
  const K = R.conferencia;
  if (!K) { sec.innerHTML = '<div class="card"><h2>Conferência do assessor</h2><p class="mut">Nenhum material para conferir.</p></div>'; return; }
  const c = K.cliente, s = K.slide, p1 = v => fTaxa(v);
  let h = '';
  if (c) {
    h += `<div class="card"><div class="bloco-t">O caso da outra cliente</div>
      <p style="margin:0">Entrou em ${fD(c.entrada)} a ${p1(c.taxa)} e recebeu <b>${fR2(c.recebido)}</b> em ${fD(c.saida)}. O assessor falou em “aprox. ${c.pct_informado}%”.</p>
      <dl class="cmp"><dt>Juros do prazo na entrada → na saída</dt><dd>${fP2(c.juros_entrada)} → ${fP2(c.juros_saida)}</dd>
      <dt>Valor no primeiro dia, por R$ 100 mil</dt><dd class="${cor(c.dia0_100mil)}">${fRs(c.dia0_100mil)}</dd>
      <dt>Valor na saída, por R$ 100 mil</dt><dd class="${cor(c.saida_100mil)}">${fRs(c.saida_100mil)}</dd>
      <dt>Valor aplicado, se foram ${c.pct_informado}%</dt><dd>${fR(c.valor_pelo_pct)}</dd>
      <dt>Ganho que a curva daria nesse valor</dt><dd>${fR(c.curva_nesse_valor)}<br><span class="peq">${fR(c.curva_nesse_valor_liquido)} após IR de 22,5%</span></dd></dl>
      <p style="margin:10px 0 0"><b>A conta não fecha.</b> Com ${c.pct_informado}%, ela teria recebido bem menos do que a curva indica. Ou as condições eram outras, ou o valor aplicado foi menor (${fR(c.valor_pela_curva)} a ${fR(c.valor_pela_curva_liquido)}), ou o banco descontou na saída. Só o assessor pode esclarecer.</p>
      <p class="peq" style="margin:8px 0 0">Suposição: ${esc(c.suposto)}. Curva da B3, sem margem do banco.</p></div>`;
    if (c.seus) h += `<div class="card"><div class="bloco-t">Os seus swaps no mesmo período</div><dl class="cmp"><dt>${fD(c.entrada)}</dt><dd class="neg">${fRs(c.seus.antes)}</dd><dt>${fD(c.saida)}</dt><dd class="${cor(c.seus.depois)}">${fRs(c.seus.depois)}</dd><dt>Melhora</dt><dd class="${cor(c.seus.melhora)}">${fRs(c.seus.melhora)}</dd></dl>
      <p style="margin:10px 0 0">A mesma queda dos juros que deu lucro a ela já reduziu a sua perda, sem novo swap. Ela entrou com os juros perto do topo; quem entra agora parte de juros mais baixos.</p></div>`;
  }
  (K.parciais || []).forEach(q => { h += `<div class="card"><div class="bloco-t">Taxa avulsa: ${p1(q.taxa)} em ${fD(q.data)}</div>
    <p style="margin:0">Veio sem valor, % do CDI, vencimento nem custo no primeiro dia. Sem o % do CDI, não dá para saber se é boa:</p>
    <div class="tw"><table class="resp"><thead><tr><th>Se você pagar</th><th>Taxa justa no dia</th><th>Primeiro dia, por R$ 100 mil</th></tr></thead><tbody>${q.linhas.map(l => `<tr><td><b>${l.pct}% do CDI</b></td><td>${p1(l.justa)}</td><td class="${cor(l.dia0)}">${fRs(l.dia0)}</td></tr>`).join('')}</tbody></table></div>
    <p class="peq" style="margin:8px 0 0">Vencimento suposto: ${fD(q.vencimento_suposto)}, o das propostas anteriores. Valor positivo no primeiro dia é improvável, porque o banco embute a margem dele: sinal de que a taxa deve vir com % do CDI mais alto.</p></div>`; });
  if (s) h += `<div class="card"><div class="bloco-t">O slide</div>
    <ul class="lista-sinais" style="margin:0 0 8px"><li>É um material antigo: o DI mostrado é ${s.di_tela.toLocaleString('pt-BR')}%${c ? `; em ${fD(c.saida)} estava em ${fP2(c.juros_saida)}` : ''}.</li><li>O título usa ${p1(s.taxa_titulo)} e R$ 200 mil; a tabela usa ${p1(s.taxa_tabela)} e R$ 100 mil.</li><li>As perdas da tabela são bem menores que as da conta do app.</li></ul>
    <div class="tw"><table class="resp"><thead><tr><th>Juros (DI 2036)</th><th>Slide</th><th>Conta do app</th></tr></thead><tbody>${s.linhas.map(l => `<tr><td><b>${l.di.toLocaleString('pt-BR', {minimumFractionDigits:1})}%</b></td><td class="${cor(l.banco)}">${fRs(l.banco)}</td><td class="${cor(l.app)}">${fRs(l.app)}</td></tr>`).join('')}</tbody></table></div>
    <p class="peq" style="margin:8px 0 0">Por R$ 100 mil, se os juros mudassem no primeiro dia, para ${p1(s.taxa_tabela)} × ${s.pct_cdi}% do CDI.</p></div>`;
  const perg = `${nomeAssessor()}, ${saud()}.\n\nObrigado pelo exemplo. Para eu entender o caso, me informe por escrito, sem identificar a cliente:\n1. Valor aplicado, % do CDI e vencimento da operação.\n2. Valor de saída em reais no dia da contratação (${c ? fD(c.entrada) : ''}).\n3. Os ${c ? fR2(c.recebido) : ''} são antes ou depois do imposto?\n4. Marcação a mercado no dia da saída e o preço pago: houve diferença?\n\n${(K.parciais || []).map(q => `Sobre a taxa de ${p1(q.taxa)}: qual o % do CDI, o vencimento, o valor no primeiro dia em reais e a remuneração do banco e do escritório?\n\n`).join('')}E peço o preço firme de saída dos meus três swaps, em separado. Não executem nada.\n\nObrigado,\nAnderson`;
  h += `<div class="card"><div class="bloco-t">Perguntar ao assessor</div><textarea id="confTxt" class="msgbox" readonly rows="14" style="width:100%"></textarea><div class="acoes"><a class="btn prim" id="confMail" target="_blank" rel="noopener" href="#">Abrir e-mail</a><a class="btn" id="confWa" target="_blank" rel="noopener" href="#">Abrir WhatsApp</a><button type="button" class="btn" id="confCopiar">Copiar mensagem</button></div><p class="peq" style="margin:6px 0 0">Os botões só abrem o rascunho.</p></div>`;
  sec.innerHTML = h; rotularTabelas(sec);
  const k = linksContato('Swaps: dúvidas sobre o exemplo e preço de saída — Anderson', perg);
  $('confTxt').value = perg; $('confMail').href = k.mail; $('confWa').href = k.wa;
  $('confCopiar').onclick = e => copiarTexto($('confTxt'), e.currentTarget);
}

// ---- contexto de mercado: pesquisa datada, gravada no PC (painel/contexto_mercado.json)
function blocoContexto(){
  const C = R && R.contexto;
  if (!C || !C.blocos) return '';
  const idade = C.data ? Math.round((Date.now() - new Date(C.data + 'T12:00:00').getTime()) / 864e5) : null;
  const li = it => `<li>${esc(it.t)}${it.fonte && /^https:\/\//.test(it.fonte) ? ` <a href="${esc(it.fonte)}" target="_blank" rel="noopener">fonte</a>` : ''}</li>`;
  let h = `<h2 style="margin-top:22px">Contexto de mercado</h2><p class="peq">Pesquisa de ${fD(C.data)}${num(idade) && idade > 21 ? ' (já tem ' + idade + ' dias: peça para atualizar)' : ''}. ${esc(C.nota || '')}</p>`;
  const L = C.leitura || {};
  [['O que joga contra a queda dos juros longos', 'contra'], ['O que joga a favor', 'favor'], ['Datas que podem mexer nos juros', 'datas']].forEach(([t, k]) => {
    if (L[k] && L[k].length) h += `<div class="card"><div class="bloco-t">${t}</div><ul class="ctx">${L[k].map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  });
  h += C.blocos.map(b => `<details><summary><b>${esc(b.titulo)}: os fatos e as fontes</b></summary><ul class="ctx">${b.itens.map(li).join('')}</ul></details>`).join('');
  const A = R.mudou && R.mudou.contexto && R.mudou.contexto.anterior, LA = (A && A.leitura) || {};
  if (A && ((LA.contra || []).length || (LA.favor || []).length)) h += `<details><summary><b>Como estava na pesquisa anterior, de ${fD(A.data)}</b></summary>`
    + [['Jogava contra a queda dos juros longos', 'contra'], ['Jogava a favor', 'favor']].map(([t, k]) => (LA[k] || []).length ? `<p class="peq" style="margin:10px 0 0"><b>${t}</b></p><ul class="ctx">${LA[k].map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '').join('') + '</details>';
  return h;
}

// ====================================================================================================
// 9c. O QUE MUDOU (bloco R.mudou, montado no PC: cada número comparado no ritmo em que ele muda)
// ====================================================================================================
const LEIT = {normal:'Oscilação normal', acima:'Acima do habitual', forte:'Movimento forte'};
const fDiaMes = iso => iso ? String(iso).slice(8,10) + '/' + String(iso).slice(5,7) : '—';
const fN2 = v => Math.abs(v).toLocaleString('pt-BR', {minimumFractionDigits:2, maximumFractionDigits:2});
const fSig2 = v => !num(v) ? '—' : (Math.abs(v) < 0.005 ? 'igual' : (v > 0 ? '+' : '−') + fN2(v));
const fxC = f => !f || !num(f.min) || !num(f.max) ? '—' : (Math.round(f.min * 100) === Math.round(f.max * 100) ? Math.round(f.min * 100) + '%' : Math.round(f.min * 100) + '% a ' + Math.round(f.max * 100) + '%');
const corInv = v => !num(v) || Math.abs(v) < 0.005 ? '' : (v < 0 ? 'pos' : 'neg');   // juros, dólar e inflação: cair ajuda os swaps
function mudouSaida(S){
  if (!S) return '';
  const H = S.habitual, tres = [['desde ' + fDiaMes((S.dia || {}).data), (S.dia || {}).delta], ['em 7 dias', (S.semana || {}).delta], ['em 30 dias', (S.mes || {}).delta]];
  return `<div class="card"><div class="bloco-t">Todo dia · valor de saída</div>
    <div class="grande ${cor(S.hoje)}">${fRs(S.hoje)}</div>
    <div class="sub-p">Soma estimada dos três swaps em ${fD(S.data)}.</div>
    <div class="tres3">${tres.map(([r, v]) => `<div>${r}<b class="${cor(v)}">${fRs(v)}</b></div>`).join('')}</div>
    ${S.leitura ? `<p style="margin:12px 0 0">Variação do dia: <span class="tend">${LEIT[S.leitura]}</span></p>` : ''}
    ${H ? `<p class="peq" style="margin:8px 0 0">Nos ${H.pregoes} dias úteis anteriores, a soma variou até ${fR(H.comum).replace(' ', '\u00a0')} em três de cada quatro dias e passou de ${fR(H.raro).replace(' ', '\u00a0')} em um de cada dez. Um dia sozinho não mostra tendência: compare com a semana e o mês.</p>` : ''}
    <div class="tw"><table class="tm"><tr><th>Swap</th><th>No dia</th><th>7 dias</th><th>30 dias</th></tr>
    ${(S.por_swap || []).map(x => `<tr><td>${esc(x.rotulo)}</td>${['dia', 'semana', 'mes'].map(k => `<td class="${cor(x[k])}">${fRs(x[k])}</td>`).join('')}</tr>`).join('')}</table></div></div>`;
}
function mudouMercado(rot, obs, B, fV, fDl, fH){
  if (!B) return '';
  const c = (k, r) => { const x = B[k]; return `<div>${r}<b class="${corInv(x && x.delta)}">${x ? fDl(x.delta) : '—'}</b></div>`; };
  return `<div class="mm"><div class="of"><div><b>${rot}</b><div class="peq">${obs}</div></div><div class="d">${fV(B.hoje)}<div class="peq">${fDiaMes(B.data)}</div></div></div>
    <div class="tres3">${c('dia', 'desde ' + fDiaMes((B.dia || {}).data))}${c('semana', 'em 7 dias')}${c('mes', 'em 30 dias')}</div>
    ${B.leitura ? `<p class="peq" style="margin:6px 0 0">Variação do dia: <b>${LEIT[B.leitura].toLowerCase()}</b>${B.habitual ? ' (em três de cada quatro dias, varia até ' + fH(B.habitual.comum) + ')' : ''}.</p>` : ''}</div>`;
}
function mudouExpect(E){
  if (!E || !E.itens || !E.itens.length) return '';
  const c = v => `<td class="${corInv(v)}">${fSig2(v)}</td>`;
  return `<div class="card"><div class="bloco-t">Toda semana · o que o mercado espera</div>
    <p class="peq" style="margin:0 0 6px">Pesquisa do Banco Central com bancos e consultorias, com respostas até ${fD(E.data)}. É divulgada uma vez por semana.</p>
    <div class="tw"><table class="tm"><tr><th>Previsão</th><th>Agora</th><th>1 semana</th><th>4 semanas</th></tr>
    ${E.itens.map(x => `<tr><td>${esc(x.rotulo)}</td><td>${fP2(x.agora)}</td>${c(x.semana)}${c(x.mes)}</tr>`).join('')}</table></div>
    <p class="peq" style="margin:8px 0 0">As duas últimas colunas mostram quanto a previsão mudou, em pontos. Previsão subindo semana após semana afasta o corte de juros.</p></div>`;
}
function mudouInfl(I){
  if (!I || (!I.br && !I.eua)) return '';
  const l = (rot, x) => x ? `<div class="of"><div><b>${rot}</b><div class="peq">em 12 meses, até ${fMesAno(x.mes)}</div></div><div class="d">${fP2(x.valor)}<div class="peq ${corInv(x.delta)}">${fVar(x.delta)}</div><div class="peq">${MESES_EXT[+String(x.mes_anterior).slice(5, 7) - 1]}: ${fP2(x.anterior)}</div></div></div>` : '';
  return `<div class="card"><div class="bloco-t">Todo mês · inflação</div>${l('Brasil (IPCA)', I.br)}${l('Estados Unidos', I.eua)}
    <p class="peq" style="margin:8px 0 0">Cada índice sai uma vez por mês. Entre uma divulgação e outra, o número não muda.</p></div>`;
}
function mudouSim(M){
  if (!M || !M.itens || !M.itens.length) return '';
  const A = M.anterior, jl = o => num(o.juros_longos) ? ' (juros longos em ' + fP2(o.juros_longos) + ')' : '';
  let h = `<div class="card"><div class="bloco-t">A cada 7 dias · chances da simulação</div>
    <p class="peq" style="margin:0 0 6px">Chance de chegar a zero até jan/2030. Simulação feita com os juros de ${fD(M.data)}${jl(M)}${A ? '. A anterior usou os de ' + fD(A.data) + jl(A) : ''}.</p>`;
  h += A ? `<div class="tw"><table class="tm"><tr><th>Chance</th><th>Antes</th><th>Agora</th></tr>${M.itens.map(x => `<tr><td>${esc(x.rotulo)}</td><td>${fxC(x.antes)}</td><td><b>${fxC(x.agora)}</b></td></tr>`).join('')}</table></div>`
         : M.itens.map(x => `<div class="of"><div>${esc(x.rotulo)}</div><div class="d">${fxC(x.agora)}</div></div>`).join('')
           + '<p class="peq" style="margin:8px 0 0">Ainda não há simulação anterior guardada. A comparação aparece quando ela for refeita: a cada 7 dias, ou antes, se chegar valor novo do banco ou se as metas mudarem.</p>';
  h += (M.ressalvas || []).map(r => `<p class="peq" style="margin:8px 0 0">${esc(r)}</p>`).join('');
  return h + '<p class="peq" style="margin:8px 0 0">As chances aparecem em faixa porque dependem de hipóteses. Refazer a simulação todo dia só faria a faixa oscilar, sem informação nova.</p></div>';
}
function mudouCtx(C){
  if (!C) return '';
  const A = C.anterior;
  return `<div class="card"><div class="bloco-t">Quando você pede · contexto de mercado</div>
    <p style="margin:0">Pesquisa de ${fD(C.data)}${A ? '. A anterior é de ' + fD(A.data) + ' e fica logo abaixo da atual, para comparar' : ''}.</p>
    ${A ? '' : '<p class="peq" style="margin:6px 0 0">Ainda não há pesquisa anterior guardada. Cada pesquisa passa a ficar guardada com a data, e a próxima já aparece junto com esta.</p>'}
    <div class="acoes"><button type="button" class="btn" data-ir="inflacao">Ver o contexto de mercado</button></div></div>`;
}
function renderMudou(){
  const sec = $('tela-mudou');
  if (!R) { sec.innerHTML = vazioResumo(); return; }
  const M = R.mudou;
  if (!M) { sec.innerHTML = '<div class="card"><h2>O que mudou</h2><p class="mut">O resumo enviado pelo PC ainda não traz este quadro. Ele entra na próxima atualização (20h30).</p></div>'; return; }
  const J = M.juros || {}, S = M.saida;
  const merc = mudouMercado('Juros longos no Brasil', 'é o que move o valor de saída dos swaps', J.br_longo, fP2, fVar, fPP)
             + mudouMercado('Juros de 10 anos nos EUA', 'quando sobem, puxam os juros daqui para cima', J.eua_10a, fP2, fVar, fPP)
             + mudouMercado('Dólar', 'dólar em alta pressiona a inflação', J.dolar, v => 'R$ ' + fN2(v), v => !num(v) ? '—' : Math.abs(v) < 0.005 ? 'igual' : (v > 0 ? 'subiu R$ ' : 'caiu R$ ') + fN2(v), v => 'R$ ' + fN2(v));
  let h = '<p class="mut">Cada número aparece comparado no ritmo em que ele realmente muda. Comparar tudo com a véspera mostraria mais ruído do que informação.</p>';
  h += mudouSaida(S);
  if (merc) h += `<div class="card"><div class="bloco-t">Todo dia · juros e dólar</div>${merc}<p class="peq" style="margin:8px 0 0">Verde: o movimento ajuda os seus swaps. Vermelho: atrapalha.</p></div>`;
  h += mudouExpect(M.expectativa) + mudouInfl(M.inflacao) + mudouSim(M.simulacao) + mudouCtx(M.contexto);
  if (S && S.ultimos && S.ultimos.length) h += `<div class="card"><div class="bloco-t">Últimos ${S.ultimos.length} dias úteis</div>
    <div class="tw"><table class="tm"><tr><th>Dia</th><th>Juros longos</th><th>Soma</th><th>No dia</th></tr>
    ${S.ultimos.map(u => `<tr><td>${fDiaMes(u.data)}</td><td>${fP2(u.juros)}</td><td>${fRs(u.soma)}</td><td class="${cor(u.dia)}">${fRs(u.dia)}</td></tr>`).join('')}</table></div>
    <p class="peq" style="margin:8px 0 0">Série refeita com a calibração atual, pelo último valor informado pelo banco; por isso pode diferir do que o app mostrou em cada dia. O registro do que foi mostrado em cada dia, com opção de baixar, fica na tela Dados.</p></div>`;
  h += '<p class="nota">Comparações feitas pelo app com dados públicos e com a estimativa própria do valor de saída. O valor que vale é a cotação que o banco informar. Nada aqui é previsão.</p>';
  sec.innerHTML = h;
  sec.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => abrir(b.dataset.ir));
}

// ====================================================================================================
// 10. O QUE PEDIR AO BANCO
// ====================================================================================================
function renderRoteiro(){
  const sec = $('tela-roteiro');
  if (!R) { sec.innerHTML = vazioResumo(); return; }
  const itens = R.roteiro || [];
  if (!itens.length) { sec.innerHTML = '<div class="card"><p>Nenhum item neste resumo.</p></div>'; return; }
  const nResp = itens.filter(i => i.resposta).length;
  sec.innerHTML = '<p class="mut">Pedidos que vale fazer ao assessor. Cada botão só abre o rascunho: quem envia é você.' + (nResp ? ` O banco já respondeu ${nResp} de ${itens.length}; a resposta e o que ainda falta aparecem em cada cartão.` : '') + '</p>' + itens.map((it, i) => `<div class="card" data-i="${i}">
    <h2>${esc(it.titulo)}</h2><p class="peq">${esc(it.porque)}</p>
    ${it.resposta ? `<div class="resp"><div class="bloco-t">O banco respondeu em ${fD(it.resposta.data)}</div><p>${esc(it.resposta.texto)}</p>${it.resposta.falta ? `<p><b>Ainda falta:</b> ${esc(it.resposta.falta)}</p>` : ''}</div>` : '<p class="peq" style="margin:8px 0 0"><span class="chip sem_sinal">Sem resposta registrada</span></p>'}
    <details style="margin:8px 0"><summary>Ver a mensagem</summary><textarea class="msgbox" readonly rows="7" style="margin-top:10px"></textarea></details>
    <div class="acoes"><a class="btn prim" data-mail target="_blank" rel="noopener" href="#">Abrir e-mail</a><a class="btn" data-wa target="_blank" rel="noopener" href="#">Abrir WhatsApp</a><button type="button" class="btn" data-copiar>Copiar mensagem</button></div></div>`).join('');
  sec.querySelectorAll('.card[data-i]').forEach(c => {
    const it = itens[+c.dataset.i], ta = c.querySelector('textarea'), txt = String(it.mensagem || '').replace(/\{saudacao\}/g, saud()),
          L = linksContato(it.titulo || 'Pedido', txt);
    ta.value = txt;
    c.querySelector('[data-mail]').href = L.mail; c.querySelector('[data-wa]').href = L.wa;
    c.querySelector('[data-copiar]').onclick = e => copiarTexto(ta, e.currentTarget);
  });
}

// ====================================================================================================
// 10a. AGENDA DE ALERTAS (o PC monta os itens em resumo.agenda; aqui só se mostra e se guarda a decisão)
//      Decisões: tabela agenda_decisoes (só inserir e ler; vale a mais recente de cada item em cada período).
// ====================================================================================================
const AG_FREQ = [
  {id:'diario',    rot:'Todo dia',        sub:'Olhe depois das 21h, quando os dados do dia já entraram. Os botões só aparecem quando há algo para decidir.'},
  {id:'semanal',   rot:'Toda semana',     sub:'Um pedido ao assessor e uma leitura do mercado.'},
  {id:'quinzenal', rot:'A cada 15 dias',  sub:'Novo swap e respostas que o banco ainda deve.'},
  {id:'mensal',    rot:'Todo mês',        sub:'Melhor depois do dia 12, quando a inflação do mês anterior já saiu.'},
];
const CHAVE_AG = 'agendaDecisoesV1';
let AG_DEC = null, AG_HIST = [], AG_ERRO = '', AG_ABRIR = null;
const isoD = d => d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
const fDM = d => String(d.getDate()).padStart(2,'0') + '/' + String(d.getMonth()+1).padStart(2,'0');
// período em que uma decisão vale: o dia dos dados, a semana (segunda a domingo), a quinzena (1–15, 16–fim) ou o mês
function cicloDe(freq){
  const h = new Date(); h.setHours(12, 0, 0, 0);
  if (freq === 'diario') { const d = (R && R.data_curva) || isoD(h); return {chave:'D' + d, inicio:d, rot:'dados de ' + fD(d)}; }
  if (freq === 'semanal') {
    const s = new Date(h); s.setDate(h.getDate() - ((h.getDay() + 6) % 7)); const f = new Date(s); f.setDate(s.getDate() + 6);
    return {chave:'S' + isoD(s), inicio:isoD(s), rot:'semana de ' + fDM(s) + ' a ' + fDM(f)};
  }
  if (freq === 'quinzenal') {
    const q = h.getDate() <= 15 ? 1 : 2, ini = new Date(h.getFullYear(), h.getMonth(), q === 1 ? 1 : 16), ult = new Date(h.getFullYear(), h.getMonth() + 1, 0).getDate();
    return {chave:'Q' + isoD(ini), inicio:isoD(ini), rot:'de ' + (q === 1 ? '1 a 15' : '16 a ' + ult) + ' de ' + MESES_EXT[h.getMonth()]};
  }
  const ini = new Date(h.getFullYear(), h.getMonth(), 1);
  return {chave:'M' + isoD(ini).slice(0, 7), inicio:isoD(ini), rot:MESES_EXT[h.getMonth()] + ' de ' + h.getFullYear()};
}
async function carregarDecisoes(){
  AG_ERRO = '';
  if (LOCAL || !sb) { try { AG_HIST = JSON.parse(localStorage.getItem(CHAVE_AG) || '[]'); if (!Array.isArray(AG_HIST)) AG_HIST = []; } catch(e) { AG_HIST = []; } }
  else {
    const { data, error } = await sb.from('agenda_decisoes').select('item,ciclo,frequencia,decisao,titulo,criado_em').order('id', {ascending:false}).limit(400);
    if (error) { AG_ERRO = txtErro(error); AG_HIST = []; } else AG_HIST = data || [];
  }
  AG_DEC = {}; AG_HIST.forEach(r => { const k = r.item + '|' + r.ciclo; if (!AG_DEC[k]) AG_DEC[k] = r; });   // a lista vem da mais recente para a mais antiga
}
async function guardarDecisao(it, ciclo, decisao){
  const reg = {item:it.id, ciclo:ciclo.chave, frequencia:it.freq, decisao, titulo:String(it.titulo || '').slice(0, 200)};
  if (!LOCAL && sb) { const ins = await sb.from('agenda_decisoes').insert(reg); if (ins.error) return txtErro(ins.error); }
  const linha = {...reg, criado_em:new Date().toISOString()};
  AG_HIST.unshift(linha); AG_DEC[it.id + '|' + ciclo.chave] = linha;
  if (LOCAL || !sb) { try { localStorage.setItem(CHAVE_AG, JSON.stringify(AG_HIST.slice(0, 300))); } catch(e) {} }
  return null;
}
function estadoItem(it){
  const c = cicloDe(it.freq), d = AG_DEC && AG_DEC[it.id + '|' + c.chave];
  const dec = d && d.decisao !== 'reaberto' ? d.decisao : null;
  const feito = !dec && !!(it.prova && it.prova.data && it.prova.data >= c.inicio);
  return {c, d, dec, feito, pend: !dec && !feito && !!it.decidir};
}
const itensAgenda = () => (R && R.agenda && Array.isArray(R.agenda.itens)) ? R.agenda.itens : [];
function marcarAgenda(){
  pendNaSituacao();
  const n = String(AG_DEC ? itensAgenda().filter(it => estadoItem(it).pend).length : 0);
  const b = document.querySelector('#nav button[data-s="agenda"]'), m = $('barra').querySelector('[data-mais]');
  if (b) b.dataset.n = n; if (m) m.dataset.n = 0;
  const ba = $('barra').querySelector('[data-s="agenda"]'); if (ba) ba.dataset.n = n;
}
function cartaoAgenda(it){
  const e = estadoItem(it), chip = e.dec === 'acatado' || e.feito ? 'ok' : (e.dec === 'descartado' ? 'normal' : it.estado);
  const cab = `<span class="chip ${esc(chip)}">${esc(e.dec === 'acatado' ? 'ACATADO' : e.dec === 'descartado' ? 'DESCARTADO' : e.feito ? 'JÁ FEITO' : it.sinal)}</span><h2>${esc(it.titulo)}</h2>`;
  if (e.dec === 'descartado')
    return `<div class="card ag feito" data-ag="${esc(it.id)}">${cab}<div class="ag-st"><span>Descartado em ${fdt(e.d.criado_em)}. Volta no próximo período.</span><button type="button" class="link" data-dec="reaberto">Desfazer</button></div><div class="msg" data-agmsg></div></div>`;
  let pe;
  if (e.dec) pe = `<div class="ag-st"><span>Acatado em ${fdt(e.d.criado_em)}.</span><button type="button" class="link" data-dec="reaberto">Desfazer</button></div>`;
  else if (e.feito) pe = `<div class="ag-st"><span>Já feito neste período: ${esc(it.prova.texto)}.</span></div>`;
  else if (it.decidir) pe = `<div class="decisao"><button type="button" class="btn prim" data-dec="acatado">Acatar</button><button type="button" class="btn" data-dec="descartado">Descartar</button></div>`;
  else pe = '<div class="ag-st"><span>Nada a decidir hoje.</span></div>';
  const msgBloco = it.mensagem ? `<details data-msg><summary>Ver a mensagem ao assessor</summary>
      ${it.nota_mensagem ? `<p class="peq" style="margin:8px 0 0">${esc(it.nota_mensagem)}</p>` : ''}
      <textarea class="msgbox" rows="8" style="margin-top:8px" aria-label="Mensagem ao assessor"></textarea>
      <div class="acoes"><a class="btn prim" data-mail target="_blank" rel="noopener" href="#">Abrir e-mail</a><a class="btn" data-wa target="_blank" rel="noopener" href="#">Abrir WhatsApp</a><button type="button" class="btn" data-copiar>Copiar mensagem</button>${it.diario ? '<button type="button" class="btn precisa-login" data-anotar>Anotar no diário</button>' : ''}</div>
      <p class="nota" style="margin:0">Os botões só abrem o rascunho. Quem envia é você.</p></details>` : '';
  const anotar = !it.mensagem && it.diario ? '<button type="button" class="btn precisa-login" data-anotar>Anotar no diário</button>' : '';
  const ir = it.tela ? `<button type="button" class="btn" data-ir="${esc(it.tela.id)}">${esc(it.tela.rotulo)}</button>` : '';
  return `<div class="card ag ${esc(it.estado)}${e.dec || e.feito ? ' feito' : ''}" data-ag="${esc(it.id)}">${cab}
    <p>${esc(it.leitura)}</p>
    <details><summary>Por que isso importa</summary><p class="peq" style="margin:8px 0 0">${esc(it.porque)}</p></details>
    ${msgBloco}${ir || anotar ? `<div class="acoes">${ir}${anotar}</div>` : ''}${pe}<div class="msg" data-agmsg></div></div>`;
}
function renderAgenda(){
  const sec = $('tela-agenda');
  if (!R) { sec.innerHTML = vazioResumo(); return; }
  const itens = itensAgenda();
  if (!itens.length) { sec.innerHTML = '<div class="card"><h2>A agenda ainda não chegou</h2><p class="mut">Ela é montada pelo PC junto com os números do dia. Aparece aqui depois da próxima atualização (20h30).</p></div>'; return; }
  if (!AG_DEC) { sec.innerHTML = '<div class="card"><p>Carregando a agenda…</p></div>'; carregarDecisoes().then(() => { marcarAgenda(); if (ATUAL === 'agenda') renderAgenda(); }); return; }
  const est = itens.map(it => ({it, e:estadoItem(it)})), pend = est.filter(x => x.e.pend), alertas = pend.filter(x => x.it.estado === 'alerta').length;
  const peso = x => (x.e.pend ? 0 : 10) + ({alerta:0, atencao:1, normal:2, sem_sinal:3}[x.it.estado] ?? 2);
  let h = `<div class="hero ${alertas ? 'prej' : pend.length ? 'zero' : 'luc'}"><span class="rot">${pend.length ? (pend.length === 1 ? '1 item espera a sua decisão' : pend.length + ' itens esperam a sua decisão') : 'Nada pendente agora'}</span>
      <span class="peq">${alertas ? (alertas === 1 ? 'Um deles é alerta: ' : alertas + ' deles são alertas: ') + 'o mercado se mexeu ou um swap chegou perto da meta.' : 'Nenhum alerta de mercado neste momento.'}</span></div>
    <p class="mut"><b>Acatar</b> = vou levar em conta ou vou pedir ao assessor. <b>Descartar</b> = desta vez não; o item volta no próximo período. O app só organiza e monta as mensagens: a decisão e o envio são seus.</p>
    <details><summary>Como ler os alertas</summary><p class="peq" style="margin:8px 0 0"><b>Juros longos caem:</b> os swaps que você já tem melhoram. É a janela de <b>saída</b>: veja qual chegou perto da meta e peça a cotação firme.<br><b>Juros longos sobem:</b> os swaps atuais pioram, e a taxa fixa de um novo swap fica mais alta. É a janela de <b>entrada</b>, mas um novo swap aumenta a exposição: ele só dá lucro, e só ajuda a compensar os atuais, se os juros caírem depois da entrada.</p></details>`;
  if (AG_ERRO) h += `<div class="aviso" role="alert">Não foi possível ler as decisões guardadas (${esc(AG_ERRO)}). Os itens aparecem como pendentes.</div>`;
  if (LOCAL) h += '<p class="nota">Nesta versão do PC, sem login, as decisões ficam guardadas só neste computador.</p>';
  AG_FREQ.forEach(f => {
    const grupo = est.filter(x => x.it.freq === f.id).sort((a, b) => peso(a) - peso(b) || a.it.ordem - b.it.ordem);
    if (!grupo.length) return;
    const np = grupo.filter(x => x.e.pend).length;
    h += `<div class="sec-ag"><h2>${f.rot}</h2><span class="peq">${esc(cicloDe(f.id).rot)} · ${np ? (np === 1 ? '1 pendente' : np + ' pendentes') : 'nada pendente'}</span></div><p class="peq" style="margin:0 0 8px">${f.sub}</p>`
       + grupo.map(x => cartaoAgenda(x.it)).join('');
  });
  const rg = (R.agenda && R.agenda.regras) || {};
  h += `<div class="card"><div class="bloco-t">Lembretes no calendário do celular</div>
      <p class="peq">Cria quatro lembretes que se repetem: dias úteis às 21h, segundas às 9h, dias 1 e 16 às 9h e dia 12 às 9h. Cada um traz o atalho para esta tela. O arquivo não leva nenhum valor seu.</p>
      <div class="acoes"><button type="button" class="btn" data-ics>Baixar os lembretes</button></div>
      <p class="nota" style="margin:0">Abra o arquivo baixado e confirme a inclusão no calendário. Para parar, apague os eventos no calendário.</p></div>
    <details><summary>Decisões anteriores</summary><div data-hist></div></details>
    <p class="nota">Regras dos alertas: juros longos mexendo ${fPP(rg.movimento_forte_pp ?? 0.5)} ou mais em sete dias; swap que chega perto, encosta ou passa da meta; distância até a meta caindo ${fPP(rg.aproximacao_pp ?? 0.5)} ou mais em sete dias; inflação em alta. São leituras de números, não recomendações.</p>`;
  sec.innerHTML = h;
  const DEC = {acatado:'acatado', descartado:'descartado', reaberto:'reaberto (desfeito)'};
  sec.querySelector('[data-hist]').innerHTML = AG_HIST.length
    ? AG_HIST.slice(0, 40).map(r => `<div class="of"><div><b>${esc(r.titulo || r.item)}</b><div class="peq">${fdt(r.criado_em)}</div></div><div class="d">${esc(DEC[r.decisao] || r.decisao)}</div></div>`).join('')
    : '<p class="peq" style="margin:8px 0 0">Nenhuma decisão registrada ainda.</p>';
  sec.querySelector('[data-ics]').onclick = baixarLembretes;
  sec.querySelectorAll('.card[data-ag]').forEach(c => {
    const it = itens.find(x => x.id === c.dataset.ag), ta = c.querySelector('textarea'), m = c.querySelector('[data-agmsg]');
    if (ta) {
      ta.value = String(it.mensagem || '').replace(/\{saudacao\}/g, saud());
      const liga = (sel, k) => { const a = c.querySelector(sel); a.addEventListener('click', () => { a.href = linksContato(it.assunto || it.titulo, ta.value)[k]; }); a.href = linksContato(it.assunto || it.titulo, ta.value)[k]; };
      liga('[data-mail]', 'mail'); liga('[data-wa]', 'wa');
      c.querySelector('[data-copiar]').onclick = ev => copiarTexto(ta, ev.currentTarget);
    }
    const an = c.querySelector('[data-anotar]');
    if (an) an.onclick = () => { PRE_DIARIO = {swap:it.diario.swap, tipo:it.diario.tipo, texto: ta ? ta.value : (it.diario.texto || '')}; abrir('diario'); };
    const ir = c.querySelector('[data-ir]'); if (ir) ir.onclick = () => abrir(ir.dataset.ir);
    c.querySelectorAll('[data-dec]').forEach(b => b.onclick = async () => {
      c.querySelectorAll('[data-dec]').forEach(x => x.disabled = true); m.textContent = 'Guardando…'; m.className = 'msg';
      const erro = await guardarDecisao(it, cicloDe(it.freq), b.dataset.dec);
      if (erro) { m.textContent = 'Não foi possível guardar: ' + erro; m.className = 'msg err'; c.querySelectorAll('[data-dec]').forEach(x => x.disabled = false); return; }
      AG_ABRIR = b.dataset.dec === 'acatado' ? it.id : null;
      marcarAgenda(); renderAgenda();
    });
  });
  if (AG_ABRIR) {      // acabou de acatar: deixa a mensagem aberta e o cartão à vista
    const c = [...sec.querySelectorAll('.card[data-ag]')].find(x => x.dataset.ag === AG_ABRIR); AG_ABRIR = null;
    if (c) { const d = c.querySelector('[data-msg]'); if (d) d.open = true; c.scrollIntoView({block:'center'}); }
  }
}
// lembretes que se repetem, em arquivo de calendário (.ics): só texto genérico e o atalho do app
function baixarLembretes(){
  const p2 = n => String(n).padStart(2, '0'), dia = d => d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate());
  const prox = teste => { const d = new Date(); for (let i = 0; i < 45; i++) { d.setDate(d.getDate() + 1); if (teste(d)) break; } return d; };
  const link = LOCAL ? 'https://asalesr.github.io/painel-swaps/#agenda' : location.origin + location.pathname + '#agenda';
  const u = new Date(), carimbo = u.getUTCFullYear() + p2(u.getUTCMonth() + 1) + p2(u.getUTCDate()) + 'T' + p2(u.getUTCHours()) + p2(u.getUTCMinutes()) + p2(u.getUTCSeconds()) + 'Z';
  const txt = s => String(s).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n');
  const EV = [
    {id:'diario',    hora:'210000', rr:'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', d:prox(d => d.getDay() >= 1 && d.getDay() <= 5), t:'Swaps: ver a agenda do dia (1 minuto)', ds:'Os dados do dia já entraram. Veja se algum swap ou os juros longos pedem decisão.'},
    {id:'semanal',   hora:'090000', rr:'FREQ=WEEKLY;BYDAY=MO',             d:prox(d => d.getDay() === 1),                   t:'Swaps: pedir o valor de mercado', ds:'Pedir ao assessor o valor de mercado (o valor para sair) de cada swap, todos no mesmo momento. Ler a semana.'},
    {id:'quinzenal', hora:'090000', rr:'FREQ=MONTHLY;BYMONTHDAY=1,16',     d:prox(d => d.getDate() === 1 || d.getDate() === 16), t:'Swaps: proposta de novo swap e respostas pendentes', ds:'Pedir a proposta oficial de um novo swap e cobrar as respostas por escrito em aberto. Se cair em fim de semana, fazer no dia útil seguinte.'},
    {id:'mensal',    hora:'090000', rr:'FREQ=MONTHLY;BYMONTHDAY=12',       d:prox(d => d.getDate() === 12),                 t:'Swaps: extrato do mês, inflação e decisão do mês', ds:'Pedir o extrato oficial e a posição das garantias, ler a inflação do mês e anotar a decisão do mês no diário.'},
  ];
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Painel de Juros//Agenda de alertas//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH']
    .concat(...EV.map(e => ['BEGIN:VEVENT', 'UID:agenda-' + e.id + '@painel-de-juros', 'DTSTAMP:' + carimbo, 'DTSTART:' + dia(e.d) + 'T' + e.hora, 'DURATION:PT15M',
      'RRULE:' + e.rr, 'SUMMARY:' + txt(e.t), 'DESCRIPTION:' + txt(e.ds + '\n' + link), 'URL:' + link,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + txt(e.t), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT']), ['END:VCALENDAR']).join('\r\n') + '\r\n';
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], {type:'text/calendar;charset=utf-8'})); a.download = 'lembretes_swaps.ics';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  return ics;
}

// ====================================================================================================
// 10b. DIÁRIO DO ASSESSOR (tabela contatos_assessor: só inserir e ler; ninguém altera nem apaga)
// ====================================================================================================
let PRE_DIARIO = null, DIARIO = [];
const D_SWAP = {s30a:'2030 menor', s35:'2035', s30b:'2030 maior', carteira:'Os três (carteira)', novo:'Proposta de novo swap', geral:'Assunto geral'};
const D_TIPO = {cotacao:'Pedido de cotação', ordem_condicionada:'Pedido de encerramento com valor mínimo', ordem_mercado:'Pedido de encerramento a mercado',
                pergunta:'Pergunta ou pedido de documento', resposta_banco:'Resposta do banco', outro:'Outro'};
const D_CANAL = {email:'e-mail', whatsapp:'WhatsApp', telefone:'telefone', presencial:'pessoalmente', outro:'outro'};
const hojeISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); };
function renderDiario(){
  $('dLista').innerHTML = DIARIO.length ? DIARIO.map(r => `<div class="card">
      <div class="peq"><b>${fD(r.data_contato)}</b> · ${esc(D_SWAP[r.swap] || r.swap)} · ${esc(D_TIPO[r.tipo] || r.tipo)} · por ${esc(D_CANAL[r.canal] || r.canal)}</div>
      ${r.cotacao_informada != null ? `<div style="margin-top:6px">Valor informado pelo banco: <b class="${cor(+r.cotacao_informada)}">${fRs(+r.cotacao_informada)}</b></div>` : ''}
      <p style="white-space:pre-wrap;overflow-wrap:anywhere;margin:8px 0 0">${esc(String(r.texto || '').replace(/^PROPOSTA(_ARQUIVO)?\|[^\n]*\n?/, ''))}</p>
      <div class="nota" style="margin:6px 0 0">anotado em ${fdt(r.criado_em)}</div></div>`).join('')
    : '<div class="card"><p class="mut">Nenhum registro ainda.</p></div>';
}
async function mostrarDiario(){
  const m = (t, tipo='') => { $('dMsg').textContent = t; $('dMsg').className = 'msg ' + tipo; };
  if (!$('dData').value) $('dData').value = hojeISO();
  if (PRE_DIARIO) { $('dSwap').value = PRE_DIARIO.swap; $('dTipo').value = PRE_DIARIO.tipo; $('dTexto').value = PRE_DIARIO.texto; $('dCanal').value = 'email'; PRE_DIARIO = null; m('Confira, ajuste o que for preciso e toque em Registrar.'); }
  $('dCot').oninput = () => { const v = lerMeta($('dCot').value);
    $('dCotPrev').innerHTML = v == null ? '' : isNaN(v) ? 'valor não reconhecido' : 'banco informou: <b class="' + cor(v) + '">' + fRs(v) + '</b>' + (v < 0 ? ' (contra você)' : v > 0 ? ' (a seu favor)' : ''); };
  $('dBtn').onclick = async () => {
    const cot = lerMeta($('dCot').value), texto = $('dTexto').value.trim();
    if (!$('dData').value) return m('Informe a data do contato.', 'err');
    if ($('dData').value > hojeISO()) return m('A data não pode ser no futuro.', 'err');
    if (!texto) return m('Escreva o que foi pedido ou respondido.', 'err');
    if (cot != null && (isNaN(cot) || Math.abs(cot) > 2000000)) return m('O valor informado não foi reconhecido.', 'err');
    $('dBtn').disabled = true; m('Registrando…');
    const ins = await sb.from('contatos_assessor').insert({data_contato: $('dData').value, swap: $('dSwap').value, tipo: $('dTipo').value,
      canal: $('dCanal').value, texto: texto.slice(0, 2000), cotacao_informada: cot});
    $('dBtn').disabled = false;
    if (ins.error) return m('Não foi possível registrar: ' + txtErro(ins.error), 'err');
    m('Registrado.', 'ok'); $('dTexto').value = ''; $('dCot').value = ''; $('dCotPrev').textContent = '';
    carregarDiario();
  };
  $('dCsv').onclick = () => baixarCSV('diario_assessor.csv', DIARIO);
  carregarDiario();
}
async function carregarDiario(){
  const { data, error } = await sb.from('contatos_assessor').select('data_contato,swap,tipo,canal,cotacao_informada,texto,criado_em').order('data_contato', {ascending:false}).order('id', {ascending:false}).limit(200);
  if (error) { $('dLista').innerHTML = '<div class="card"><p>Erro ao ler o diário: ' + esc(txtErro(error)) + '</p></div>'; return; }
  DIARIO = data || []; renderDiario();
}

// ====================================================================================================
// 11. TELAS TÉCNICAS DO CELULAR (movidas sem alteração: Dados e Enviar)
// ====================================================================================================
const brl = v => v==null ? '—' : (v<0?'−':'+') + 'R$ ' + Math.abs(Math.round(v)).toLocaleString('pt-BR');
const cl = v => v==null ? '' : (v<0 ? 'neg' : 'pos');
const pc = v => v==null ? '—' : (+v).toLocaleString('pt-BR', {minimumFractionDigits:2, maximumFractionDigits:2}) + '%';
function baixarCSV(nome, linhas){
  if (!linhas.length) return;
  const cols = Object.keys(linhas[0]);
  const txt = [cols.join(';'), ...linhas.map(r => cols.map(c => r[c]==null ? '' : String(r[c]).replace('.', ',')).join(';'))].join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + txt], {type:'text/csv'})); a.download = nome; a.click();
}
async function mostrarDados(){
  $('dados').classList.remove('hidden');
  $('info').textContent = 'Dados guardados no banco (Supabase)';
  const [s, h] = await Promise.all([
    sb.from('sinais').select('*').order('data_curva', {ascending:false}).limit(60),
    sb.from('historico_diario').select('*').order('data', {ascending:false}).limit(400)]);
  if (s.error || h.error) { $('dados').textContent = 'Não foi possível ler: ' + txtErro(s.error || h.error); return; }
  const S = s.data, Hh = h.data;
  $('dados').innerHTML = `
    <h1>Registro das atualizações</h1>
    <div class="tw"><table><tr><th>Curva de</th><th>Valor de saída</th><th>Dia</th><th>Semana</th><th>Mês</th><th>Precisa cair</th></tr>
    ${S.map(r=>`<tr><td>${r.data_curva.split('-').reverse().join('/')}</td><td class="${cl(r.total)}">${brl(r.total)}</td><td class="${cl(r.var_dia)}">${brl(r.var_dia)}</td><td class="${cl(r.var_semana)}">${brl(r.var_semana)}</td><td class="${cl(r.var_mes)}">${brl(r.var_mes)}</td><td>${(+r.falta_pontos).toLocaleString('pt-BR',{maximumFractionDigits:2})} p.</td></tr>`).join('')}
    </table></div>
    <p><button id="csvS">Baixar registro (CSV)</button></p>
    <h1 style="margin-top:22px">Histórico diário (últimos 60 dias)</h1>
    <div class="tw"><table><tr><th>Data</th><th>Longa</th><th>Média</th><th>Curta</th><th>2035</th><th>2030 menor</th><th>2030 maior</th><th>Total</th></tr>
    ${Hh.slice(0,60).map(r=>`<tr><td>${r.data.split('-').reverse().join('/')}</td><td>${pc(r.longa)}</td><td>${pc(r.media)}</td><td>${pc(r.curta)}</td><td class="${cl(r.s35)}">${brl(r.s35)}</td><td class="${cl(r.s30a)}">${brl(r.s30a)}</td><td class="${cl(r.s30b)}">${brl(r.s30b)}</td><td class="${cl(r.total)}">${brl(r.total)}</td></tr>`).join('')}
    </table></div>
    <p><button id="csvH">Baixar histórico completo (CSV)</button></p>
    <p class="mut">Estimativas do modelo do painel, calibrado no valor oficial do banco. O valor oficial é o que o banco informar.</p>`;
  $('csvS').onclick = () => baixarCSV('sinais.csv', S);
  $('csvH').onclick = async () => { const all = await sb.from('historico_diario').select('*').order('data'); baixarCSV('historico_diario.csv', all.data || []); };
}
// ---------- metas de saída
// aqui o sinal é o que você digitar: "-20.000" = perda de 20 mil; "0" = zero; "5.000" = ganho de 5 mil
function lerMeta(txt){
  let t = String(txt == null ? '' : txt).trim().replace(/R\$|\s/g,'').replace(/−/g,'-');
  if (!t) return null;
  const neg = t.startsWith('-'); t = t.replace(/^[-+]/,'');
  const v = numBR(t); if (!isFinite(v)) return NaN;
  return neg && v !== 0 ? -v : v;
}
const fMeta = v => v == null ? '—' : (+v === 0 ? 'zero (sem perda)' : (v<0?'−':'+') + 'R$ ' + Math.abs(+v).toLocaleString('pt-BR',{maximumFractionDigits:0}));
const LIM_META = {m30a:100000, m35:400000, m30b:300000};
[['m30a','pm30a'],['m35','pm35'],['m30b','pm30b']].forEach(([i,p]) => $(i).addEventListener('input', () => {
  const v = lerMeta($(i).value);
  $(p).innerHTML = v == null ? '' : isNaN(v) ? 'valor não reconhecido' : Math.abs(v) > LIM_META[i] ? '<span class="neg">valor fora do limite</span>' : 'nova meta: <b class="'+(v<0?'neg':'pos')+'">'+fMeta(v)+'</b>';
}));
async function carregarMetas(){
  const { data, error } = await sb.from('metas_saida').select('criado_em,s35,s30a,s30b,status').order('criado_em',{ascending:false}).limit(8);
  if (error) { $('mHist').innerHTML = '<tr><td>Não foi possível ler: '+esc(txtErro(error))+'</td></tr>'; return; }
  const vig = {}; (data||[]).slice().reverse().forEach(r => { if (String(r.status).startsWith('aplicado')) ['s30a','s35','s30b'].forEach(k => { if (r[k] != null) vig[k] = r[k]; }); });
  $('m30a').placeholder = 'atual: ' + fMeta(vig.s30a); $('m35').placeholder = 'atual: ' + fMeta(vig.s35); $('m30b').placeholder = 'atual: ' + fMeta(vig.s30b);
  $('mHist').innerHTML = '<tr><th>Pedido em</th><th>2030 menor</th><th>2035</th><th>2030 maior</th><th>Situação</th></tr>' +
    (data||[]).map(r => '<tr><td>'+fdt(r.criado_em)+'</td><td>'+fMeta(r.s30a)+'</td><td>'+fMeta(r.s35)+'</td><td>'+fMeta(r.s30b)+'</td><td style="white-space:normal;text-align:left">'+esc(r.status)+'</td></tr>').join('');
}
$('mBtn').onclick = async () => {
  const mMsg = (t, tipo='') => { $('mMsg').textContent = t; $('mMsg').className = 'msg ' + tipo; };
  const v = {s30a: lerMeta($('m30a').value), s35: lerMeta($('m35').value), s30b: lerMeta($('m30b').value)};
  if (Object.values(v).every(x => x == null)) return mMsg('Digite pelo menos uma meta.', 'err');
  if (Object.values(v).some(x => x != null && isNaN(x))) return mMsg('Algum valor não foi reconhecido.', 'err');
  if ((v.s30a!=null && Math.abs(v.s30a)>LIM_META.m30a) || (v.s35!=null && Math.abs(v.s35)>LIM_META.m35) || (v.s30b!=null && Math.abs(v.s30b)>LIM_META.m30b)) return mMsg('Valor fora do limite para o tamanho do swap.', 'err');
  $('mBtn').disabled = true; mMsg('Salvando…');
  const ins = await sb.from('metas_saida').insert(v);
  $('mBtn').disabled = false;
  if (ins.error) return mMsg('Não foi possível salvar: ' + txtErro(ins.error), 'err');
  mMsg('Metas salvas. O PC aplica na próxima atualização.', 'ok');
  ['m30a','m35','m30b'].forEach(i => { $(i).value = ''; }); ['pm30a','pm35','pm30b'].forEach(i => $(i).textContent = '');
  carregarMetas();
};
// ---------- envio pelo celular
// valor digitado como no extrato do banco: "-12.345,67", "R$ 12.345,67" ou "12345.67".
// Sem sinal = prejuízo (negativo), como aparece no print. Só fica positivo se digitar "+".
// Formato estrito: qualquer coisa fora dele ("-" sozinho, "88,774", "1,234.56", "1e5") é recusada.
function numBR(t){
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) return Number(t.replace(/\./g,'').replace(',', '.'));   // 12.345,67
  if (/^\d+(,\d{1,2})?$/.test(t)) return Number(t.replace(',', '.'));                                     // 12345,67 ou 12345
  if (/^\d+\.\d{2}$/.test(t)) return Number(t);                                                           // 12345.67
  return NaN;
}
function lerValor(txt){
  let t = String(txt == null ? '' : txt).trim().replace(/R\$|\s/g,'').replace(/−/g,'-');
  if (!t) return null;
  const pos = t.startsWith('+'); t = t.replace(/^[-+]/,'');
  const v = numBR(t); if (!isFinite(v)) return NaN;
  return pos ? v : (v === 0 ? 0 : -v);
}
const fmtR = v => (v<0?'−':'+') + 'R$ ' + Math.abs(v).toLocaleString('pt-BR',{minimumFractionDigits:2, maximumFractionDigits:2});
function prever(){
  let soma = 0, ok = true;
  [['e35','p35'],['e30a','p30a'],['e30b','p30b']].forEach(([i,p]) => {
    const v = lerValor($(i).value);
    if (v == null) { $(p).textContent = ''; ok = false; }
    else if (isNaN(v)) { $(p).textContent = 'valor não reconhecido'; ok = false; }
    else { $(p).innerHTML = 'será registrado como <b class="'+(v<0?'neg':'pos')+'">'+fmtR(v)+'</b>'; soma += v; }
  });
  const tt = lerValor($('eTot').value);
  $('pTot').innerHTML = ok ? ('soma dos 3: <b>'+fmtR(soma)+'</b>' + (tt!=null && !isNaN(tt) ? (Math.abs(tt-soma)<=2 ? ' · <span class="pos">confere</span>' : ' · <span class="neg">não confere com o total</span>') : '')) : '';
}
['e35','e30a','e30b','eTot'].forEach(i => $(i).addEventListener('input', prever));
async function mostrarEnviar(){
  $('enviar').classList.remove('hidden');
  carregarMetas();
  $('info').textContent = 'Os envios ficam numa área privada; só o seu login grava e lê.';
  if (!$('eData').value) $('eData').value = new Date(Date.now() - new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
  document.querySelectorAll('#eTipo input').forEach(r => r.onchange = () => document.querySelectorAll('#eTipo .tipo').forEach(l => l.classList.toggle('on', l.querySelector('input').checked)));
  const { data, error } = await sb.from('posicao_informada').select('criado_em,data_ref,s35,s30a,s30b,arquivo,status,tipo').order('criado_em',{ascending:false}).limit(10);
  $('eHist').innerHTML = error ? '<tr><td>Não foi possível ler: '+esc(txtErro(error))+'</td></tr>' :
    '<tr><th>Enviado</th><th>Posição de</th><th>O que é</th><th>Total</th><th>Situação</th></tr>' +
    (data||[]).map(r => { const vs = [r.s35,r.s30a,r.s30b].filter(x=>x!=null), todos3 = vs.length === 3, t = vs.length ? vs.reduce((a,b)=>a+(+b),0) : null;
      return '<tr><td>'+fdt(r.criado_em)+'</td><td>'+r.data_ref.split('-').reverse().join('/')+'</td><td>'+(r.tipo==='saida'?'Cotação de saída':'Valor de mercado')+'</td><td class="'+(t==null?'':cl(t))+'">'+(t==null?'só arquivo':brl(t)+(todos3?'':' ('+vs.length+' swap'+(vs.length>1?'s':'')+')'))+'</td><td style="white-space:normal;text-align:left">'+esc(r.status)+'</td></tr>'; }).join('');
}
$('eBtn').onclick = async () => {
  const eMsg = (t, tipo='') => { $('eMsg').textContent = t; $('eMsg').className = 'msg ' + tipo; };
  const data_ref = $('eData').value, arq = $('eArq').files[0];
  const vals = ['e35','e30a','e30b'].map(i => lerValor($(i).value));
  const tipo = (document.querySelector('#eTipo input:checked') || {}).value === 'saida' ? 'saida' : 'marcacao';
  const algum = vals.some(v => v != null), validos = !vals.some(v => v != null && isNaN(v));
  const todos = tipo === 'saida' ? (algum && validos) : vals.every(v => v != null && !isNaN(v));     // cotação de saída pode ser de um swap só
  if (!data_ref) return eMsg('Informe a data da posição.', 'err');
  if (!validos) return eMsg('Algum valor não foi reconhecido.', 'err');
  if (!arq && !todos) return eMsg(tipo === 'saida' ? 'Anexe o arquivo ou preencha a cotação de pelo menos um swap.' : 'Anexe o arquivo ou preencha os 3 valores.', 'err');
  if (tipo === 'marcacao' && algum && !todos) return eMsg('Preencha os 3 valores (ou deixe os 3 em branco e envie só o arquivo).', 'err');
  if (arq && arq.size > 10*1024*1024) return eMsg('Arquivo maior que 10 MB.', 'err');
  const tot = lerValor($('eTot').value);
  if (tipo === 'marcacao' && todos && tot != null && !isNaN(tot) && Math.abs(tot - vals.reduce((a,b)=>a+b,0)) > 2) return eMsg('A soma dos 3 valores não confere com o total. Confira antes de enviar.', 'err');
  $('eBtn').disabled = true; eMsg('Enviando…');
  try {
    let caminho = null;
    if (arq) {
      const ext = (arq.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g,'');
      caminho = data_ref + '_' + Date.now() + '.' + ext;
      const up = await sb.storage.from('entrada').upload(caminho, arq, { contentType: arq.type || undefined, upsert:false });
      if (up.error) throw up.error;
    }
    const ins = await sb.from('posicao_informada').insert({ data_ref, arquivo: caminho,
      s35: todos ? vals[0] : null, s30a: todos ? vals[1] : null, s30b: todos ? vals[2] : null, tipo,
      total_informado: (tipo === 'marcacao' && todos && tot!=null && !isNaN(tot)) ? tot : null, observacao: $('eObs').value.trim() || null });
    if (ins.error) throw ins.error;
    eMsg('Enviado. O PC vai processar na próxima atualização (20h30).', 'ok');
    ['eArq','e35','e30a','e30b','eTot','eObs'].forEach(i => $(i).value = ''); prever();
    mostrarEnviar();
  } catch (e) { eMsg('Não foi possível enviar: ' + txtErro(e), 'err'); }
  finally { $('eBtn').disabled = false; }
};
if (sb) sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') { limparAparelho(true); location.reload(); } });

// ====================================================================================================
// 12. PARTIDA
// ====================================================================================================
if (LOCAL) {
  try { mostrarAppLocal(); }
  catch (e) { $('app').classList.remove('hidden'); $('conteudo').innerHTML = '<div class="card"><h2>Não foi possível ler o resumo local</h2><p class="mut">' + esc(e.message || e) + '</p></div>'; }
} else iniciar();

// ---------- conexão: aviso no topo e busca dos números quando a internet volta
function marcarRede(){ if (LOCAL) return; const el = $('estado'); el.textContent = navigator.onLine ? '' : 'sem conexão'; el.className = 'estado' + (navigator.onLine ? '' : ' fora'); }
async function recarregarDados(){
  await carregarResumo(); await carregarDecisoes(); marcarAgenda();
  // não refaz telas com formulário, para não apagar o que está sendo digitado
  if (ATUAL && !['doc', 'dados', 'enviar', 'diario', 'novo', 'swap'].includes(telaAtual().tipo)) { const y = scrollY; await abrir(ATUAL); scrollTo(0, y); } else if (ATUAL) renderFaixa(telaAtual());
}
addEventListener('offline', marcarRede);
addEventListener('online', () => { marcarRede(); if (!LOCAL && !$('app').classList.contains('hidden')) recarregarDados(); });
marcarRede();

// ---------- PC: janela deixada aberta pega os números novos ao voltar para ela
if (LOCAL) { const aberto = Date.now(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && Date.now() - aberto > 36e5) location.reload(); }); }

// ---------- app instalado: abre sem conexão (sw.js) e avisa quando há versão nova; quem troca é a pessoa, para não perder o que digitou
(function () {
  if (LOCAL || !('serviceWorker' in navigator) || !isSecureContext) return;
  const tinha = !!navigator.serviceWorker.controller; let pediu = false;
  const avisar = r => { if (!r.waiting || !tinha) return; $('novaVersao').classList.remove('hidden');
    $('atualizarApp').onclick = () => { pediu = true; r.waiting && r.waiting.postMessage('assumir'); }; };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (pediu) location.reload(); });
  navigator.serviceWorker.register('sw.js', {updateViaCache: 'none'}).then(r => {
    avisar(r);
    r.addEventListener('updatefound', () => { const n = r.installing; n && n.addEventListener('statechange', () => { if (n.state === 'installed') avisar(r); }); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update().catch(() => {}); });
  }).catch(() => {});
})();
