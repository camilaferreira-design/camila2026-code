// Runtime do site estático: substitui o "dash" do painel no Claude.
// Os dados vêm de dados.enc.json, descriptografados no navegador com a senha.
(() => {
  const draws = new Map(), calcs = new Map();
  let base = {}, gerado = null, params = {mes: '', abc_curva: '', abc_status: '', nf_tipo: '', desp_base: 'pedidos'}, versao = 0, cache = new Map();
  const ok = (data) => ({status: 'ok', data});
  const erro = (msg) => ({status: 'error', error: msg, data: []});
  function valor(id, pilha = []) {
    if (Object.prototype.hasOwnProperty.call(base, id)) return ok(base[id]);
    const c = calcs.get(id); if (!c) return erro('Fonte ' + id + ' sem dados');
    const k = id + '@' + versao; if (cache.has(k)) return cache.get(k);
    if (pilha.includes(id)) return erro('ciclo');
    const ins = (c.inputs || []).map((i) => valor(i, pilha.concat(id)));
    let r;
    if (ins.some((x) => x.status !== 'ok')) r = erro('Uma das fontes não carregou');
    else { try { r = ok(c.fn(...ins.map((x) => x.data)) || []); } catch (e) { console.error(id, e); r = erro(String(e)); } }
    cache.set(k, r); return r;
  }
  let pend = null;
  function desenhar() {
    pend = null;
    draws.forEach((fn, id) => document.querySelectorAll(`[data-draw="${id}"]`).forEach((el) => {
      if (el.closest('[hidden]') && !el.closest('#painel-topo')) return;
      try { fn(el); } catch (e) { console.error('desenho', id, e); }
      el.classList.remove('dash-skeleton');
    }));
  }
  const agendar = () => { if (!pend) pend = requestAnimationFrame(desenhar); };
  window.dash = {
    loader() {}, calc(id, o) { calcs.set(id, o); }, draw(id, fn) { draws.set(id, fn); },
    data: (id) => (gerado ? valor(id) : {status: 'loading', data: []}),
    params: () => params,
    setParams(p) { params = Object.assign({}, params, p); versao++; cache = new Map(); agendar(); },
    setLink(id) { try { history.replaceState(null, '', '#' + id); } catch (e) {} agendar(); },
    _carregar(d) { base = d.datasets || {}; gerado = d.gerado_em; versao++; cache = new Map(); agendar(); }
  };
  let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(agendar, 200); });
})();

// ---------- login e descriptografia ----------
(() => {
  const SAL = new TextEncoder().encode('selia-painel-essential-v1');
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const tob64 = (u) => btoa(String.fromCharCode(...new Uint8Array(u)));
  const LS = 'painel-essential-chave';
  async function chaveDe(senha, iter) {
    const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveBits']);
    return crypto.subtle.deriveBits({name: 'PBKDF2', salt: SAL, iterations: iter, hash: 'SHA-256'}, k, 256);
  }
  async function abrir(bruta, arq) {
    const k = await crypto.subtle.importKey('raw', bruta, 'AES-GCM', false, ['decrypt']);
    const pt = await crypto.subtle.decrypt({name: 'AES-GCM', iv: b64(arq.iv)}, k, b64(arq.ct));
    const txt = await new Response(new Blob([pt]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    return JSON.parse(txt);
  }
  let arquivo = null;
  async function buscar() {
    if (arquivo) return arquivo;
    const r = await fetch('dados.enc.json?t=' + Date.now(), {cache: 'no-store'});
    if (!r.ok) throw new Error('sem-dados');
    return (arquivo = await r.json());
  }
  const tela = document.getElementById('login'), form = document.getElementById('login-form'), msg = document.getElementById('login-msg');
  function entrar(d) {
    tela.hidden = true; document.getElementById('app').hidden = false;
    const dt = new Date(d.gerado_em);
    const f = dt.toLocaleString('pt-BR', {timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'});
    document.querySelectorAll('[data-atualizado]').forEach((el) => { el.textContent = 'Dados de ' + f; });
    const falhas = Object.keys(d.erros || {});
    if (falhas.length) console.warn('Fontes com erro na última atualização:', d.erros);
    window.dash._carregar(d);
  }
  async function tentarLembrado() {
    const s = localStorage.getItem(LS) || sessionStorage.getItem(LS); if (!s) return false;
    try { entrar(await abrir(b64(s), await buscar())); return true; } catch (e) { localStorage.removeItem(LS); sessionStorage.removeItem(LS); return false; }
  }
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault(); msg.textContent = 'Abrindo…'; msg.className = 'lg-msg';
    const senha = form.senha.value;
    try {
      const arq = await buscar();
      const bruta = await chaveDe(senha, arq.iter || 250000);
      const d = await abrir(bruta, arq);
      (form.lembrar.checked ? localStorage : sessionStorage).setItem(LS, tob64(bruta));
      form.senha.value = ''; entrar(d);
    } catch (e) {
      msg.className = 'lg-msg erro';
      msg.textContent = e.message === 'sem-dados' ? 'Os dados ainda não foram gerados. Rode a atualização no GitHub (Actions → Atualizar dados do painel).' : 'Senha incorreta. Tente novamente.';
    }
  });
  document.querySelectorAll('[data-sair]').forEach((b) => b.addEventListener('click', () => { localStorage.removeItem(LS); sessionStorage.removeItem(LS); location.reload(); }));
  tentarLembrado();
})();
