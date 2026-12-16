#!/usr/bin/env python3
"""Small Hours app · scarica una volta i font Google usati dal sito e dai giochi.

Uso:  python3 app/tools/fetch_fonts.py
Scrive app/shell/fonts/*.woff2 e app/shell/fonts/fonts.css (sottoinsiemi latin e
latin-ext: bastano per italiano e inglese). I file vanno salvati nel repository:
l'app li usa al posto di fonts.googleapis.com, così funziona offline.
Da rilanciare solo se un gioco aggiunge un font o un peso nuovo.
Licenza dei font: SIL Open Font License.
"""
import re, urllib.request
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "shell" / "fonts"
# Unione di tutte le famiglie e i pesi richiesti nel repository.
CSS_URL = ("https://fonts.googleapis.com/css2"
           "?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;1,9..144,400"
           "&family=Inter:wght@400;500;600;700"
           "&family=Cormorant+Garamond:wght@500;700&display=swap")
# Un browser moderno: Google risponde con woff2 e unicode-range.
UA = "Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36"
KEEP = ("latin", "latin-ext")


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=60).read()


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    css = get(CSS_URL).decode()
    blocks = re.findall(r"/\* ([\w-]+) \*/\s*(@font-face\s*{[^}]*})", css)
    out, files = [], {}
    for subset, block in blocks:
        if subset not in KEEP:
            continue
        fam = re.search(r"font-family:\s*'([^']+)'", block).group(1)
        style = re.search(r"font-style:\s*(\w+)", block).group(1)
        src = re.search(r"url\((https://[^)]+\.woff2)\)", block).group(1)
        name = files.get(src)
        if not name:
            name = f"{fam.lower().replace(' ', '-')}-{style}-{subset}-{len(files)}.woff2"
            (OUT / name).write_bytes(get(src))
            files[src] = name
        out.append(f"/* {subset} */\n" + block.replace(src, name))
    (OUT / "fonts.css").write_text("/* Generato da app/tools/fetch_fonts.py. Non modificare a mano. */\n" + "\n".join(out) + "\n")
    print(f"{len(out)} @font-face, {len(files)} file in {OUT}")


if __name__ == "__main__":
    main()
