"""Monta index.html a partir de fonte/painel.html (o mesmo painel do Claude) + fonte/site.js.
Uso: python3 scripts/montar_site.py
"""
import pathlib, re

R = pathlib.Path(__file__).resolve().parent.parent
p = (R / 'fonte/painel.html').read_text(encoding='utf-8')
logo = (R / 'fonte/logo.b64').read_text().strip()
site = (R / 'fonte/site.js').read_text(encoding='utf-8')

estilo = re.search(r'<style>(.*?)</style>', p, re.S).group(1)
i = p.index('</style>') + len('</style>')
j = p.index('<script>')
corpo = p[i:j].strip().replace('__LOGO__', logo)
script = p[j + len('<script>'):p.rindex('</script>')].replace('__LOADERS__', '')
corpo = corpo.replace(' Carrega todos os cards a cada abertura, por isso esta aba pode levar um ou dois minutos.', ' Atualizado uma vez por dia, junto com o resto do painel.')

corpo = re.sub(r'<div class="sel-foot">.*?</div>',
               '<div class="sel-foot">Atualizado todo dia às 7h. CD Extrema.<br><span data-atualizado></span><br>'
               '<button type="button" class="sel-sair" data-sair>Sair</button></div>', corpo, count=1, flags=re.S)

login_css = """
[hidden]{display:none!important}
html,body{margin:0;background:#F8FAFC}
.dash-skeleton{color:transparent!important;background:linear-gradient(90deg,#eef2f7,#f8fafc,#eef2f7);border-radius:6px}
.sel-sair{margin-top:10px;background:transparent;border:1px solid #B7A3FF;color:#fff;border-radius:6px;padding:4px 12px;font:inherit;font-size:12px;cursor:pointer}
#login{min-height:100vh;display:grid;place-items:center;background:#1A1A2E;font-family:'Calibri','Inter',-apple-system,'Segoe UI',system-ui,sans-serif}
.lg-card{background:#fff;border-radius:12px;padding:36px 40px;width:min(380px,92vw);box-shadow:0 20px 60px rgba(0,0,0,.35);border-top:6px solid #8866FF}
.lg-card img{width:120px;display:block;margin:0 auto 18px;background:#1A1A2E;padding:10px 14px;border-radius:8px}
.lg-card h1{font-size:20px;margin:0 0 4px;color:#0F172A;text-align:center}
.lg-card p{font-size:13px;color:#64748B;margin:0 0 20px;text-align:center}
.lg-card label{font-size:12px;letter-spacing:.5px;text-transform:uppercase;color:#64748B;font-weight:600}
.lg-card input[type=password]{width:100%;box-sizing:border-box;font:inherit;font-size:15px;padding:10px 12px;border:1px solid #E2E8F0;border-radius:8px;margin:6px 0 12px}
.lg-card input[type=password]:focus{outline:2px solid #8866FF;border-color:#8866FF}
.lg-lembrar{display:flex;gap:8px;align-items:center;font-size:13px!important;text-transform:none!important;letter-spacing:0!important;font-weight:400!important;color:#1E293B!important;margin-bottom:16px}
.lg-card button{width:100%;background:#8866FF;color:#fff;border:0;border-radius:8px;padding:11px;font:inherit;font-size:15px;font-weight:600;cursor:pointer}
.lg-card button:hover{background:#6F4FE0}
.lg-msg{font-size:13px;margin-top:12px;min-height:18px;text-align:center;color:#64748B}
.lg-msg.erro{color:#E11D48}
.lg-bar{height:5px;background:linear-gradient(90deg,#8866FF,#3FC4EE);margin:22px -40px -36px;border-radius:0 0 12px 12px}
"""

login = f"""<div id="login">
  <form class="lg-card" id="login-form" autocomplete="off">
    <img alt="Selia" src="data:image/png;base64,{logo}">
    <h1>Painel Essential Nutrition</h1>
    <p>Operação Selia · CD Extrema · acesso restrito</p>
    <label for="senha">Senha</label>
    <input type="password" id="senha" name="senha" required autofocus placeholder="Digite a senha do painel">
    <label class="lg-lembrar"><input type="checkbox" name="lembrar"> Lembrar neste navegador</label>
    <button type="submit">Acessar painel</button>
    <div class="lg-msg" id="login-msg" role="status"></div>
    <div class="lg-bar"></div>
  </form>
</div>"""

html = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Painel Essential Nutrition — Selia</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js"></script>
<style>{estilo}{login_css}</style>
</head>
<body>
{login}
<div id="app" hidden>
{corpo}
</div>
<script>
{site}
</script>
<script>
{script}
window.addEventListener('beforeprint', () => window.dispatchEvent(new Event('resize')));
</script>
</body>
</html>
"""
(R / 'index.html').write_text(html, encoding='utf-8')
print('index.html', len(html))
