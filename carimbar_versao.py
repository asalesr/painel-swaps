"""Escreve a versão (hash do conteúdo) em index.html e sw.js. Rodar depois de qualquer mudança: python carimbar_versao.py
É a mudança da versão que faz o celular perceber que há app novo."""
import hashlib
import pathlib
import re

AQUI = pathlib.Path(__file__).resolve().parent


def le(n):
    return (AQUI / n).read_bytes().replace(b"\r\n", b"\n")


def sem_versao(b):
    return re.sub(rb"\?v=\w+", b"?v=", re.sub(rb"const VERSAO = '\w*'", b"const VERSAO = ''", b))


def versao():
    h = hashlib.sha256()
    for n in ("index.html", "app.css", "app.js", "sw.js", "manifest.webmanifest"):
        h.update(sem_versao(le(n)))
    return h.hexdigest()[:10]


if __name__ == "__main__":
    v = versao()
    for n in ("index.html", "sw.js"):
        t = le(n).decode("utf-8")
        t = re.sub(r"(app\.(?:css|js))\?v=\w+", rf"\1?v={v}", t) if n == "index.html" else re.sub(r"const VERSAO = '\w*'", f"const VERSAO = '{v}'", t)
        (AQUI / n).write_bytes(t.encode("utf-8"))
    print("versão", v)
