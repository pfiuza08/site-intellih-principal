#!/usr/bin/env python3
"""Valida o catálogo e a consistência do acervo público; não modifica arquivos."""
import json
import re
import sys
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public/revista"
errors = []

def require(condition, message):
    if not condition:
        errors.append(message)

def slug(url):
    return urlsplit(url).path.rstrip("/").split("/")[-1].removesuffix(".html")

class Cards(HTMLParser):
    def __init__(self):
        super().__init__()
        self.rows = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "a" and "story-card" in (a.get("class") or "").split():
            self.rows.append((slug(a.get("href", "")), a.get("data-published")))

def read_cards(path):
    parser = Cards()
    parser.feed(path.read_text(encoding="utf-8"))
    return parser.rows

def main():
    data = json.loads((ROOT / "editorial-revista/conteudo/catalogo.json").read_text(encoding="utf-8"))
    rows = data["artigos"]
    ids = [e["id"] for e in data["editorias"]]
    by_slug = {a["slug"]: a for a in rows}
    slugs = [a["slug"] for a in rows]
    require(len(slugs) == len(by_slug), "Slugs duplicados")
    require(len(ids) == len(set(ids)), "Editorias duplicadas")
    require([a["ordem_acervo"] for a in rows] == list(range(1, len(rows)+1)), "Ordem não sequencial")
    require([a["publicado_em"] for a in rows] == sorted((a["publicado_em"] for a in rows), reverse=True), "Ordem cronológica inválida")
    require(set(slugs) == {p.stem for p in (PUBLIC / "artigos").glob("*.html")}, "HTMLs e catálogo divergem")
    for a in rows:
        s = a["slug"]
        require(bool(re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", s)), f"{s}: slug inválido")
        require(a["arquivo_artigo"] == f"public/revista/artigos/{s}.html", f"{s}: arquivo inválido")
        require(a["url"] == f"https://www.intellih.com.br/revista/artigos/{s}", f"{s}: URL inválida")
        require(a["estado"] == "publicado", f"{s}: estado inválido")
        try:
            date.fromisoformat(a["publicado_em"])
        except (ValueError, TypeError):
            errors.append(f"{s}: data inválida")
        require(bool(a["card"]["titulo"] and a["card"]["resumo"] and a["imagem"]["html_figura"]), f"{s}: apresentação incompleta")
        require(bool(a["editorias"]) and set(a["editorias"]).issubset(ids) and len(a["editorias"]) == len(set(a["editorias"])), f"{s}: editorias inválidas")
        require(a["editoria_principal"] is None or a["editoria_principal"] in a["editorias"], f"{s}: editoria principal inválida")
        require(a["especial_parece_inventado"] == ("parece-inventado" in a["editorias"]), f"{s}: especial inconsistente")
    page_size = 12
    def check_group(label, expected, first, directory):
        total = max(1, (len(expected) + page_size - 1) // page_size)
        found = []
        for n in range(1, total + 1):
            p = first if n == 1 else directory / f"{n}.html"
            require(p.is_file(), f"{label}: página {n} ausente")
            if not p.is_file():
                continue
            current = read_cards(p)
            expected_page = expected[(n-1)*page_size:n*page_size]
            require([s for s, _ in current] == expected_page, f"{label}: página {n} diverge")
            found.extend(s for s, _ in current)
            for s, d in current:
                require(s in by_slug and d == by_slug[s]["publicado_em"], f"{label}/{s}: data divergente")
        require(found == expected, f"{label}: acervo paginado diverge")
        if directory.exists():
            require({p.name for p in directory.glob("*.html") if p.stem.isdigit()} == {f"{n}.html" for n in range(2,total+1)}, f"{label}: páginas numeradas obsoletas ou ausentes")
    check_group("home", slugs, PUBLIC / "index.html", PUBLIC / "pagina")
    for e in ids:
        expected = [a["slug"] for a in rows if e in a["editorias"]]
        check_group(e, expected, PUBLIC / "editorias" / (e + ".html"), PUBLIC / "editorias" / e / "pagina")
    locations = [n.text for n in ET.parse(ROOT / "public/sitemap-revista.xml").getroot().findall("{*}url/{*}loc") if n.text and "/revista/artigos/" in n.text]
    require(len(locations) == len(set(locations)) and set(locations) == {a["url"] for a in rows}, "Sitemap diverge do catálogo")
    if errors:
        print("\n".join("ERRO: " + e for e in errors))
        return 1
    print(f"OK: {len(rows)} artigos, {len(ids)} listagens e sitemap consistente.")
    for e in ids:
        print(f"  {e}: {sum(e in a['editorias'] for a in rows)}")
    return 0

if __name__ == "__main__":
    sys.exit(main())
