# Painel Essential Nutrition — Selia

Site do painel operacional da Essential Nutrition (CD Extrema), publicado no GitHub Pages.

- **Endereço:** https://camilaferreira-design.github.io/camila2026-code/
- **Acesso:** por senha. Os dados ficam em `dados.enc.json`, **criptografados com a senha** (AES-256-GCM). Sem a senha, o arquivo não pode ser lido.
- **Atualização:** todo dia às 7h (Brasília), pela automação em *Actions → Atualizar dados do painel*. Para atualizar na hora, abra essa automação e clique em **Run workflow**.

## Configuração (uma vez)

Em **Settings → Secrets and variables → Actions → New repository secret**, crie:

| Nome | O que é |
|---|---|
| `PAINEL_SENHA` | A senha que as pessoas vão digitar para abrir o site |
| `METABASE_URL` | `https://metabase.selia.com.br` |
| `METABASE_API_KEY` | Chave de API do Metabase (pedir ao admin do Metabase). **Ou**, no lugar dela, `METABASE_USER` e `METABASE_PASSWORD` |
| `CLICKUP_TOKEN` | Token pessoal do ClickUp (ClickUp → Settings → Apps → API Token, começa com `pk_`) |
| `NF_TROCAS` | Opcional. Lista (JSON) das NFs trocadas pelo cliente, que aparecem grifadas em Operação CD. Fica só no arquivo criptografado |

Depois, em **Settings → Pages**: *Deploy from a branch* → `main` → `/ (root)`.

## Como funciona

- `scripts/atualizar.mjs` busca as perguntas salvas na coleção **"Painel Essential — site"** do Metabase (ids em `scripts/cards.json`) e os cards da lista Essential do ClickUp, aplica os mesmos cálculos do painel (`scripts/loaders.js`) e grava `dados.enc.json`.
- Se uma fonte falhar num dia, o site mantém o dado anterior dela.
- `dados/ra*.csv`: indicadores do Reclame Aqui (atualizados manualmente / pela tarefa mensal).
- `index.html` é gerado por `scripts/montar_site.py` a partir de `fonte/painel.html` (o mesmo painel do Claude) e `fonte/site.js`.
- Nenhum dado pessoal de cliente final (nome, CPF, contato) nem título de card vai para o site.

## Trocar a senha

Atualize o segredo `PAINEL_SENHA` e rode **Run workflow**. Quem tinha marcado "Lembrar neste navegador" vai precisar digitar a senha nova.
