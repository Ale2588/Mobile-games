#!/usr/bin/env python3
"""Small Hours app · prepara app/www/ a partire dal sito.

Uso:  python3 app/tools/prepare_www.py
1. Esegue tools/build.py (lo stesso build del sito, senza modifiche) che genera dist/.
2. Copia dist/ in app/www/.
3. Solo nella copia per l'app:
   - sostituisce i link a Google Fonts con i font locali di app/shell/fonts/;
   - aggiunge app/shell/app-bridge.js a ogni pagina e a ogni gioco;
   - sostituisce la pagina radice con una che aspetta il ripristino dei salvataggi.
Il sito pubblicato e i file sorgente non vengono toccati. Nessuna dipendenza esterna.
"""
import os, re, shutil, subprocess, sys
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
ROOT = APP.parent
DIST = ROOT / "dist"
WWW = APP / "www"
SHELL = APP / "shell"

# <link ...> che puntano a Google Fonts (foglio di stile o preconnect).
FONT_LINK = re.compile(r"<link\b[^>]*fonts\.(?:googleapis|gstatic)\.com[^>]*>\s*", re.I)
HEAD_END = re.compile(r"</head>", re.I)

ROOT_PAGE = """<!DOCTYPE html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Small Hours</title><meta name="theme-color" content="#07080b">
<style>html,body{margin:0;height:100%;background:#07080b}</style>
<script src="app-shell/app-bridge.js"></script>
<script>(window.SHApp?SHApp.ready:Promise.resolve()).then(function(){var l;
try{l=JSON.parse(localStorage.getItem('sh:v1:profile')||'{}').lang}catch(e){}
if(!l){l=(navigator.languages||[navigator.language||'en']).some(function(x){return /^it/i.test(x)})?'it':'en'}
location.replace(l+'/index.html');});</script></head><body></body></html>
"""


def rel(target, html_file):
    return os.path.relpath(target, html_file.parent).replace(os.sep, "/")


def main():
    subprocess.run([sys.executable, str(ROOT / "tools" / "build.py")], check=True)
    if WWW.exists():
        shutil.rmtree(WWW)
    shutil.copytree(DIST, WWW)
    (WWW / ".nojekyll").unlink(missing_ok=True)
    shutil.copytree(SHELL, WWW / "app-shell")
    shell = WWW / "app-shell"

    pages = fonts = 0
    for f in sorted(WWW.rglob("*.html")):
        if shell in f.parents:
            continue
        if f == WWW / "index.html":
            f.write_text(ROOT_PAGE)
            pages += 1
            continue
        s = f.read_text(encoding="utf-8")
        tags = f'<link rel="stylesheet" href="{rel(shell / "fonts" / "fonts.css", f)}">\n'
        s, n = FONT_LINK.subn("", s)
        if n:
            fonts += 1
        else:
            tags = ""
        tags += f'<script src="{rel(shell / "app-bridge.js", f)}"></script>\n'
        if HEAD_END.search(s):
            s = HEAD_END.sub(lambda m: tags + m.group(0), s, count=1)
        else:  # documenti senza </head> esplicito: in testa, dopo <meta charset>
            s = re.sub(r"(<meta charset=[^>]*>)", lambda m: m.group(1) + tags, s, count=1, flags=re.I)
            if tags not in s:
                s = tags + s
        f.write_text(s, encoding="utf-8")
        pages += 1

    left = [str(p.relative_to(WWW)) for p in WWW.rglob("*.html") if re.search(r"fonts\.(googleapis|gstatic)\.com", p.read_text(encoding="utf-8"))]
    if left:
        sys.exit("Link a Google Fonts rimasti in: " + ", ".join(left))
    print(f"app/www pronto: {pages} documenti, {fonts} con font resi locali")


if __name__ == "__main__":
    main()
