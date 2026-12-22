// Atualiza os dados do painel Essential Nutrition e grava dados.enc.json (criptografado com a senha do site).
// Roda no GitHub Actions (Node 20+). Segredos usados:
//   METABASE_URL       ex.: https://metabase.selia.com.br
//   METABASE_API_KEY   chave de API do Metabase  (ou METABASE_USER + METABASE_PASSWORD)
//   CLICKUP_TOKEN      token pessoal do ClickUp (pk_...)
//   NF_TROCAS          (opcional) JSON com o de-para das NFs trocadas: {aviso, obs, trocas: [[inicial, estorno, pedido, [novas]]]}
//   PAINEL_SENHA       senha de acesso ao site
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = (k, obrig = true) => { const v = process.env[k]; if (obrig && !v) throw new Error(`Falta o segredo ${k}`); return v; };
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

// ---------------- Metabase ----------------
const MB = (env('METABASE_URL')).replace(/\/+$/, '');
let mbHeaders = {'Content-Type': 'application/json'};
async function mbLogin() {
  if (process.env.METABASE_API_KEY) { mbHeaders['x-api-key'] = process.env.METABASE_API_KEY; return; }
  const r = await fetch(`${MB}/api/session`, {method: 'POST', headers: mbHeaders, body: JSON.stringify({username: env('METABASE_USER'), password: env('METABASE_PASSWORD')})});
  if (!r.ok) throw new Error(`Login no Metabase falhou (${r.status})`);
  mbHeaders['X-Metabase-Session'] = (await r.json()).id;
}
async function mbCard(id) {
  // consulta aninhada sobre a pergunta salva, com limite alto de linhas
  const body = {database: 2, type: 'query', query: {'source-table': `card__${id}`}, constraints: {'max-results': 200000, 'max-results-bare-rows': 200000}};
  for (let t = 1; t <= 3; t++) {
    const r = await fetch(`${MB}/api/dataset`, {method: 'POST', headers: mbHeaders, body: JSON.stringify(body)});
    const j = r.ok ? await r.json() : null;
    if (j && j.data && Array.isArray(j.data.rows) && j.status !== 'failed') return {cols: j.data.cols.map((c) => ({name: c.name})), rows: j.data.rows, truncated: false};
    log(`  card ${id}: tentativa ${t} falhou (${r.status}) ${j && j.error ? j.error : ''}`);
    await new Promise((s) => setTimeout(s, 5000 * t));
  }
  throw new Error(`Pergunta ${id} do Metabase não respondeu`);
}

// carrega os loaders do painel (mesma lógica da versão no Claude)
const loaders = {};
vm.runInNewContext(fs.readFileSync(path.join(RAIZ, 'scripts/loaders.js'), 'utf8'), {dash: {loader: (id, o) => { loaders[id] = o; }}, Math, JSON, String, Number, Array, Map, Object, Error, Date});

// ---------------- ClickUp ----------------
const LISTA = '901714988747';
const F_AREA = 'e77d8432-3689-4593-b415-1ab04d3394ac', F_CAT = '4562b56b-5089-492f-b1ea-3577819066c8', F_PED = '145dce2c-1546-4797-a640-38835e90432b';
async function cu(url) {
  for (let t = 1; t <= 5; t++) {
    const r = await fetch(`https://api.clickup.com/api/v2${url}`, {headers: {Authorization: env('CLICKUP_TOKEN')}});
    if (r.status === 429) { await new Promise((s) => setTimeout(s, 15000)); continue; }
    if (!r.ok) throw new Error(`ClickUp ${url} → ${r.status} ${await r.text()}`);
    return r.json();
  }
  throw new Error(`ClickUp ${url}: limite de requisições`);
}
const numPed = (s) => { const m = String(s || '').replace(/ESSN-/gi, '').match(/(?:^|\D)([67]0{2,3}\d{6,7})(?!\d)/); return m && m[1].length === 10 ? m[1] : null; };
const opcao = (t, fid) => { // nome da opção escolhida num campo de lista suspensa
  const f = (t.custom_fields || []).find((x) => x.id === fid); if (!f || f.value == null || f.value === '') return null;
  const ops = (f.type_config && f.type_config.options) || [];
  const o = ops.find((x) => x.id === f.value) || ops.find((x) => String(x.orderindex) === String(f.value));
  return o ? (o.name || o.label) : null;
};
const texto = (t, fid) => { const f = (t.custom_fields || []).find((x) => x.id === fid); return f && f.value != null ? String(f.value) : null; };
async function clickup() {
  const tarefas = [];
  for (let page = 0; page < 200; page++) {
    const j = await cu(`/list/${LISTA}/task?include_closed=true&subtasks=true&page=${page}`);
    tarefas.push(...(j.tasks || []));
    if (j.last_page || !(j.tasks || []).length) break;
  }
  log(`  ClickUp: ${tarefas.length} cards`);
  const tis = new Map();
  for (let i = 0; i < tarefas.length; i += 100) {
    const ids = tarefas.slice(i, i + 100).map((t) => 'task_ids=' + t.id).join('&');
    const j = await cu(`/task/bulk_time_in_status/task_ids?${ids}`);
    Object.entries(j || {}).forEach(([id, v]) => tis.set(id, v));
  }
  const iso = (ms) => (ms ? new Date(+ms).toISOString() : null);
  return tarefas.map((t) => {
    const h = (tis.get(t.id) || {}).status_history || [];
    const min = (s) => h.filter((x) => String(x.status).toLowerCase() === s).reduce((a, x) => a + (+(x.total_time && x.total_time.by_minute) || 0), 0);
    const st = String((t.status && t.status.status) || '').toLowerCase();
    const created = +t.date_created || null, closed = st === 'finalizado' && (t.date_closed || t.date_done) ? +(t.date_closed || t.date_done) : null;
    return {id: t.id, status: st, area: opcao(t, F_AREA) || 'Sem área', categoria_sac: (opcao(t, F_CAT) || 'Sem categoria').trim(),
      pedido: numPed(texto(t, F_PED)) || numPed(t.name),
      criado_em: iso(created), finalizado_em: iso(closed),
      horas_resolucao: created && closed ? Math.round((closed - created) / 36e4) / 10 : null,
      horas_aguardando_cliente: Math.round(min('aguardando cliente') / 6) / 10,
      horas_pendente: Math.round(min('pendente') / 6) / 10,
      horas_em_andamento: Math.round(min('em andamento') / 6) / 10,
      horas_ag_externo: Math.round(min('ag. externo') / 6) / 10,
      horas_bloqueado: Math.round(min('bloqueado') / 6) / 10};
  });
}

// ---------------- CSV do Reclame Aqui ----------------
const csv = (f) => { const [cab, ...ls] = fs.readFileSync(path.join(RAIZ, 'dados', f), 'utf8').trim().split(/\r?\n/); const c = cab.split(',');
  return ls.map((l) => { const v = l.split(','); return Object.fromEntries(c.map((k, i) => [k, v[i]])); }); };

// ---------------- principal ----------------
const saida = {gerado_em: new Date().toISOString(), datasets: {}, erros: {}};
await mbLogin();
const cards = JSON.parse(fs.readFileSync(path.join(RAIZ, 'scripts/cards.json'), 'utf8'));
for (const [id, card] of Object.entries(cards)) {
  try {
    const answer = await mbCard(card);
    const r = loaders[id].fn({answer});
    saida.datasets[id] = r.data;
    log(`  ${id}: ${r.data.length} linhas`);
  } catch (e) { saida.erros[id] = String(e.message || e); log(`  ${id}: ERRO ${e.message}`); }
}
try { saida.datasets.clickup = await clickup(); } catch (e) { saida.erros.clickup = String(e.message || e); log('  clickup: ERRO', e.message); }
saida.datasets.ra = csv('ra.csv');
saida.datasets.ra_historico = csv('ra_historico.csv');
saida.datasets.ra_principais = csv('ra_principais.csv');

// de-para das NFs trocadas (fica só no arquivo criptografado; o repositório é público)
try {
  const t = JSON.parse(env('NF_TROCAS', false) || '{"trocas":[]}');
  saida.datasets.nf_trocas = t.trocas.flatMap(([inicial, estorno, pedido, novas]) => novas.map((nf, i) => ({
    nf: String(nf), aviso: t.aviso || '',
    obs: String(t.obs || '').replace('{inicial}', inicial).replace('{estorno}', estorno).replace('{pedido}', pedido) + (i ? ` ${i + 1}ª nota nova desta troca.` : '')
  })));
  log(`  nf_trocas: ${saida.datasets.nf_trocas.length} linhas`);
} catch (e) { delete saida.datasets.nf_trocas; saida.erros.nf_trocas = 'NF_TROCAS não é um JSON válido'; log('  nf_trocas: ERRO, confira o segredo NF_TROCAS'); }

// mantém o dado anterior de uma fonte que falhou hoje
const ARQ = path.join(RAIZ, 'dados.enc.json');
const SENHA = env('PAINEL_SENHA');
const SAL = Buffer.from('selia-painel-essential-v1');
const chave = crypto.pbkdf2Sync(SENHA, SAL, 250000, 32, 'sha256');
if (Object.keys(saida.erros).length && fs.existsSync(ARQ)) {
  try {
    const e = JSON.parse(fs.readFileSync(ARQ, 'utf8'));
    const ct = Buffer.from(e.ct, 'base64'), iv = Buffer.from(e.iv, 'base64');
    const d = crypto.createDecipheriv('aes-256-gcm', chave, iv); d.setAuthTag(ct.subarray(ct.length - 16));
    const antigo = JSON.parse(zlib.gunzipSync(Buffer.concat([d.update(ct.subarray(0, ct.length - 16)), d.final()])).toString('utf8'));
    for (const id of Object.keys(saida.erros)) if (antigo.datasets && antigo.datasets[id]) { saida.datasets[id] = antigo.datasets[id]; log(`  ${id}: mantido o dado de ${antigo.gerado_em}`); }
  } catch (e) { log('  não deu para reaproveitar o arquivo anterior:', e.message); }
}
if (Object.keys(saida.datasets).length < 5) throw new Error('Quase nenhuma fonte respondeu; arquivo anterior mantido.');

const iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', chave, iv);
const ct = Buffer.concat([c.update(zlib.gzipSync(Buffer.from(JSON.stringify(saida)))), c.final(), c.getAuthTag()]);
fs.writeFileSync(ARQ, JSON.stringify({v: 1, iter: 250000, iv: iv.toString('base64'), ct: ct.toString('base64'), gerado_em: saida.gerado_em}));
log(`Pronto: ${Object.keys(saida.datasets).length} fontes, ${Object.keys(saida.erros).length} com erro.`);
if (Object.keys(saida.erros).length) process.exitCode = 0;
