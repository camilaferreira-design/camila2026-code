dash.loader('vendas_mes', {
  description: 'Uma linha por mês e status do pedido.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.map((r) => ({mes: String(r.order_date).slice(0, 7), status: r.order_status || 'Sem status', pedidos: +r.pedidos, valor: Math.round(+r.valor * 100) / 100, brindes: Math.round(+r.brindes * 100) / 100}));
    return {data, columns: ["mes", "status", "pedidos", "valor", "brindes"], truncated: !!a.truncated};
  }
});
dash.loader('vendas_semana', {
  description: 'Uma linha por semana do pedido.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.map((r) => ({semana: String(r.order_date).slice(0, 10), pedidos: +r.pedidos, valor: Math.round(+r.valor * 100) / 100}));
    return {data, columns: ["semana", "pedidos", "valor"], truncated: !!a.truncated};
  }
});
dash.loader('otd_mensal', {
  description: 'Uma linha por mês do pedido; no prazo = pedidos − atrasados.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.map((r) => ({mes: String(r.order_date).slice(0, 7), pedidos: +r.pedidos, no_prazo: +r.pedidos - +r.atrasados, atrasados: +r.atrasados, gmv: Math.round(+r.gmv), frete: Math.round(+r.frete * 100) / 100}));
    return {data, columns: ["mes", "pedidos", "no_prazo", "atrasados", "gmv", "frete"], truncated: !!a.truncated};
  }
});
dash.loader('otd_semana', {
  description: 'Uma linha por semana do pedido; no prazo = pedidos − atrasados.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.map((r) => ({semana: String(r.order_date).slice(0, 10), no_prazo: +r.pedidos - +r.atrasados, atrasados: +r.atrasados}));
    return {data, columns: ["semana", "no_prazo", "atrasados"], truncated: !!a.truncated};
  }
});
dash.loader('transp_mes', {
  description: 'Uma linha por mês e transportadora, com o nome padronizado.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.map((r) => { const n = String(r.carrier_hierarchy || 'Sem transportadora').toUpperCase(); const nome = {'BESTMILE EXPRESS - NEXT DAY': 'Bestmile Next Day', 'BESTMILE EXPRESS - SAME DAY': 'Bestmile Same Day', 'CORREIOS': 'Correios', 'TOTAL EXPRESS': 'Total Express', 'GFL': 'GFL'}[n] || r.carrier_hierarchy; return {mes: String(r.order_date).slice(0, 7), transportadora: nome, no_prazo: +r.pedidos - +r.atrasados, atrasados: +r.atrasados}; });
    return {data, columns: ["mes", "transportadora", "no_prazo", "atrasados"], truncated: !!a.truncated};
  }
});
dash.loader('despacho', {
  description: 'Uma linha por semana e faixa de horas até o despacho.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.map((r) => ({semana: String(r.order_date).slice(0, 10), faixa: r.faixa, pedidos: +r.pedidos, horas_media: Math.round(+r.horas_media * 10) / 10, atrasados: +r.atrasados, base_otd: +r.base_otd, no_prazo: +r.base_otd - +r.atrasados}));
    return {data, columns: ["semana", "faixa", "pedidos", "horas_media", "atrasados", "base_otd", "no_prazo"], truncated: !!a.truncated};
  }
});
dash.loader('uf', {
  description: 'Uma linha por mês e UF de destino.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.map((r) => ({mes: String(r.order_date).slice(0, 7), uf: r.state || 'Sem UF', pedidos: +r.pedidos, no_prazo: +r.pedidos - +r.atrasados, atrasados: +r.atrasados, gmv: Math.round(+r.gmv)}));
    return {data, columns: ["mes", "uf", "pedidos", "no_prazo", "atrasados", "gmv"], truncated: !!a.truncated};
  }
});
dash.loader('dias_atraso', {
  description: 'Agrupa os dias úteis de atraso em faixas por mês; linhas sem dias úteis informados ficam de fora.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = (() => { const lab = (d) => d <= 0 ? 'Menos de 1 dia útil' : d === 1 ? '1 dia útil' : d === 2 ? '2 dias úteis' : d === 3 ? '3 dias úteis' : d <= 5 ? '4 a 5 dias úteis' : '6 ou mais dias úteis'; const m = new Map(); rows.filter((r) => r.dias_uteis_atraso != null).forEach((r) => { const k = String(r.order_date).slice(0, 7) + '|' + lab(+r.dias_uteis_atraso); m.set(k, (m.get(k) || 0) + +r.pedidos); }); return Array.from(m, ([k, v]) => ({mes: k.split('|')[0], dias_de_atraso: k.split('|')[1], pedidos: v})); })();
    return {data, columns: ["mes", "dias_de_atraso", "pedidos"], truncated: !!a.truncated};
  }
});
dash.loader('fora_metrica', {
  description: 'Uma linha por mês e tipo de pedido.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.map((r) => ({mes: String(r.order_date).slice(0, 7), tipo: ({'VENDA DE PRODUTOS - ESSENTIAL NUTRITION': 'Venda', 'REENVIO': 'Reenvio', 'BONIFICAÇÃO': 'Bonificação'})[r.order_type] || r.order_type || 'Sem tipo', pedidos: +r.pedidos, atrasados: +r.atrasados}));
    return {data, columns: ["mes", "tipo", "pedidos", "atrasados"], truncated: !!a.truncated};
  }
});
dash.loader('estoque_diario', {
  description: 'Uma linha por dia (id_date AAAAMMDD). Empenho vem negativo do WMS e vira positivo; disponível = picking (NOR) − empenho; outros = total − picking.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.map((r) => { const s = String(r.id_date); const e = Math.abs(+r.empenho || 0), n = +r.normal || 0; return {data: s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6, 8), pecas: +r.pecas, disponivel: Math.max(0, n - e), empenho: e, outros: Math.max(0, +r.pecas - n), skus: +r.skus}; });
    return {data, columns: ["data", "pecas", "disponivel", "empenho", "outros", "skus"], truncated: !!a.truncated};
  }
});
dash.loader('estoque_hoje', {
  description: 'Mantém só o dia mais recente; uma linha por finalidade e faixa de validade.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = (() => { const max = Math.max(...rows.map((r) => +r.id_date)); const s = String(max); return rows.filter((r) => +r.id_date === max).map((r) => ({data: s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6, 8), finalidade: r.apartamentofinalidade || 'Sem finalidade', validade: r.validade, pecas: +r.pecas})); })();
    return {data, columns: ["data", "finalidade", "validade", "pecas"], truncated: !!a.truncated};
  }
});
dash.loader('abc_saidas', {
  description: 'Uma linha por SKU; o nome vem do item com mais unidades, sem colchetes nem sufixo de grade.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = (() => { const m = new Map(); rows.forEach((r) => { const k = String(r.cod_produto); const o = m.get(k) || {sku: k, produto: '', qtd_total: 0, qtd_venda: 0, receita: 0, _n: -1}; const nm = String(r.sku_nome || '').replace(/^\[(.*)\].*$/, '$1').trim(); if (+r.qtd_total > o._n && nm) { o.produto = nm; o._n = +r.qtd_total; } o.qtd_total += +r.qtd_total || 0; o.qtd_venda += +r.qtd_venda || 0; o.receita += +r.receita || 0; m.set(k, o); }); return [...m.values()].map(({_n, ...o}) => ({...o, receita: Math.round(o.receita * 100) / 100})); })();
    return {data, columns: ["sku", "produto", "qtd_total", "qtd_venda", "receita"], truncated: !!a.truncated};
  }
});
dash.loader('abc_estoque', {
  description: 'Mantém o dia mais recente; uma linha por SKU. Disponível = endereços NOR (picking) menos empenho; outros = demais finalidades.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = (() => { const max = Math.max(...rows.map((r) => +r.id_date)); const s = String(max); const m = new Map(); rows.filter((r) => +r.id_date === max).forEach((r) => { const k = String(r.codexterno); const o = m.get(k) || {sku: k, data: s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6, 8), normal: 0, empenho: 0, outros: 0}; if (r.apartamentofinalidade === 'NOR') { o.normal += +r.pecas || 0; o.empenho += Math.abs(+r.empenho || 0); } else o.outros += +r.pecas || 0; m.set(k, o); }); return [...m.values()].map((o) => ({...o, disponivel: Math.max(0, o.normal - o.empenho)})); })();
    return {data, columns: ["sku", "data", "normal", "empenho", "outros", "disponivel"], truncated: !!a.truncated};
  }
});
dash.loader('nf_receb', {
  description: 'Uma linha por NF; dias parado = dias corridos desde a inclusão no WMS até hoje.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.map((r) => { const inc = r.inclusao ? String(r.inclusao).slice(0, 10) : null; const dias = inc ? Math.max(0, Math.floor((Date.now() - Date.parse(inc + 'T00:00:00-03:00')) / 864e5)) : null; return {nf: String(r.nrnotafiscal), tipo: r.tiponfe === 'ENTRADA' ? 'Entrada' : r.tiponfe === 'DEVOLUCAO' ? 'Devolução' : (r.tiponfe || '—'), situacao: r.situacao === 'AGUARDANDO RECEBIMENTO' ? 'Aguardando recebimento' : r.situacao === 'EM CONFERENCIA' ? 'Em conferência' : r.situacao === 'PARADO NA DOCA' ? 'Parado na doca' : (r.situacao || '—'), emissao: r.emissao ? String(r.emissao).slice(0, 10) : null, inclusao: inc, dias_parado: dias, skus: +r.skus || 0, pecas_nf: +r.pecas_nf || 0, pecas_recebidas: +r.pecas_recebidas || 0}; });
    return {data, columns: ["nf", "tipo", "situacao", "emissao", "inclusao", "dias_parado", "skus", "pecas_nf", "pecas_recebidas"], truncated: !!a.truncated};
  }
});
dash.loader('ins_cadastro', {
  description: 'Uma linha por insumo cadastrado.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.map((r) => ({codigo: String(r.IDSkuCompany), nome: r.SkuName || '', status: r.TypeStatusSku || ''}));
    return {data, columns: ["codigo", "nome", "status"], truncated: !!a.truncated};
  }
});
dash.loader('ins_estoque', {
  description: 'Dia mais recente; uma linha por insumo. Disponível = endereços NOR; outros = quarentena, falta e demais.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = (() => { const max = Math.max(...rows.map((r) => +r.id_date)); const s = String(max); const m = new Map(); rows.filter((r) => +r.id_date === max).forEach((r) => { const k = String(r.codexterno); const o = m.get(k) || {codigo: k, data: s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6, 8), disponivel: 0, outros: 0}; if (r.apartamentofinalidade === 'NOR') o.disponivel += +r.pecas || 0; else o.outros += +r.pecas || 0; m.set(k, o); }); return [...m.values()]; })();
    return {data, columns: ["codigo", "data", "disponivel", "outros"], truncated: !!a.truncated};
  }
});
dash.loader('ins_dropsize', {
  description: 'Só pedidos com peças positivas.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.filter((r) => +r.pecas > 0).map((r) => ({pecas: +r.pecas, pedidos: +r.pedidos}));
    return {data, columns: ["pecas", "pedidos"], truncated: !!a.truncated};
  }
});
dash.loader('ins_volumes', {
  description: 'Uma linha por dia.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.map((r) => ({dia: String(r.datainclusao).slice(0, 10), pedidos: +r.pedidos || 0, volumes: +r.volumes || 0, pedidos_com_volume: +r.pedidos_com_volume || 0}));
    return {data, columns: ["dia", "pedidos", "volumes", "pedidos_com_volume"], truncated: !!a.truncated};
  }
});
dash.loader('ins_drop_mes', {
  description: 'Só pedidos com peças positivas; mês no formato AAAA-MM.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.filter((r) => +r.pecas > 0).map((r) => ({mes: String(r.order_date).slice(0, 7), pecas: +r.pecas, pedidos: +r.pedidos}));
    return {data, columns: ["mes", "pecas", "pedidos"], truncated: !!a.truncated};
  }
});
dash.loader('ins_vol_mes', {
  description: 'Uma linha por mês.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.map((r) => ({mes: String(r.datainclusao).slice(0, 7), pedidos: +r.pedidos || 0, volumes: +r.volumes || 0, pedidos_com_volume: +r.pedidos_com_volume || 0}));
    return {data, columns: ["mes", "pedidos", "volumes", "pedidos_com_volume"], truncated: !!a.truncated};
  }
});
dash.loader('ins_est_dia', {
  description: 'Uma linha por insumo e dia.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.map((r) => { const s = String(r.id_date); return {codigo: String(r.codexterno), dia: s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6, 8), pecas: +r.pecas || 0}; });
    return {data, columns: ["codigo", "dia", "pecas"], truncated: !!a.truncated};
  }
});
dash.loader('ocorrencias', {
  description: 'Uma linha por mês, transportadora, UF e tipo de ocorrência; grupo: Clima (intempéries, fatores naturais, chuva), Destinatário ausente, Endereço, Recusa ou Outros.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.map((r) => { const t = String(r.type_occurrence || '').trim(); const u = t.toUpperCase(); const grupo = /INTEMP|NATURA|CHUVA|CLIM|ENCHENTE|ALAG|TEMPESTADE/.test(u) ? 'Clima' : /AUSENTE|NÃO ATENDIDO|NAO ATENDIDO|FECHADO|ESPERA|RETIRADA/.test(u) ? 'Destinatário ausente ou fechado' : /ENDERE|LOCALIZADO|DESCONHECIDO|MUDOU|NUMERO|ACESSO/.test(u) ? 'Endereço ou destinatário' : /RECUS/.test(u) ? 'Recusa' : 'Outros'; return {mes: String(r.order_date).slice(0, 7), transportadora: r.carrier_hierarchy || 'Sem transportadora', uf: r.state || '—', ocorrencia: t, grupo, pedidos: +r.pedidos || 0, atrasados: +r.atrasados || 0}; });
    return {data, columns: ["mes", "transportadora", "uf", "ocorrencia", "grupo", "pedidos", "atrasados"], truncated: !!a.truncated};
  }
});
dash.loader('ped_blocos', {
  description: 'Uma linha por bloco e dia; blocos vazios saem.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.filter((r) => r.bloco).map((r) => ({bloco: String(r.bloco), dia: String(r.order_date).slice(0, 10), pedidos: +r.pedidos || 0}));
    return {data, columns: ["bloco", "dia", "pedidos"], truncated: !!a.truncated};
  }
});
dash.loader('pecas_semana', {
  description: 'Uma linha por semana (segunda-feira).',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.map((r) => ({semana: String(r.order_date).slice(0, 10), pecas: +r.pecas || 0, pecas_venda: +r.pecas_venda || 0, pedidos: +r.pedidos || 0}));
    return {data, columns: ["semana", "pecas", "pecas_venda", "pedidos"], truncated: !!a.truncated};
  }
});
dash.loader('despacho_pecas', {
  description: 'Uma linha por semana e faixa.',
  fn: ({answer}) => {
    const txt = typeof answer === 'string' ? answer : null;
    let a = answer;
    if (txt) { const i = txt.indexOf('{'), j = txt.lastIndexOf('}'); if (i < 0 || j < i) throw new Error(txt.slice(0, 300)); a = JSON.parse(txt.slice(i, j + 1)); }
    if (a && a.error) throw new Error(typeof a.error === 'string' ? a.error : (a.error.message || 'Erro no Metabase'));
    if (!a || !Array.isArray(a.cols) || !Array.isArray(a.rows)) throw new Error('Resposta do Metabase sem linhas');
    const cols = a.cols.map((c) => c.name);
    const rows = a.rows.map((r) => Object.fromEntries(cols.map((c, i) => [c, r[i]])));
    const data = rows.map((r) => ({semana: String(r.order_date).slice(0, 10), faixa: r.faixa, pecas: +r.pecas || 0}));
    return {data, columns: ["semana", "faixa", "pecas"], truncated: !!a.truncated};
  }
});
