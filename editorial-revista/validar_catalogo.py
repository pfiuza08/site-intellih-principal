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
    taxonomy = data.get("taxonomia", {})
    themes = taxonomy.get("temas", [])
    theme_ids = [t["id"] for t in themes]
    require(taxonomy.get("versao") == 1 and bool(themes), "Taxonomia ausente")
    require(len(theme_ids) == len(set(theme_ids)), "IDs de temas duplicados")
    for t in themes:
        require(bool(re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", t["id"])) and bool(t.get("nome")) and bool(t.get("descricao")), "Tema inválido: " + t["id"])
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
        ts = a.get("temas", [])
        require(isinstance(ts, list) and 1 <= len(ts) <= 3 and len(ts) == len(set(ts)) and set(ts).issubset(theme_ids), f"{s}: temas inválidos")
        require(bool(ts) and a.get("tema_principal") == ts[0], f"{s}: tema principal inválido")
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
    active = taxonomy.get("paginas_ativas", [])
    require(len(active) == len(set(active)) and set(active).issubset(theme_ids), "Temas ativos inválidos")
    thematic_urls = {"https://www.intellih.com.br/revista/temas"}
    require((PUBLIC / "temas.html").is_file(), "Diretório de temas ausente")
    for t in active:
        expected = [a["slug"] for a in rows if t in a["temas"]]
        require(bool(expected), f"{t}: tema ativo vazio")
        check_group(t, expected, PUBLIC / "temas" / (t + ".html"), PUBLIC / "temas" / t / "pagina")
        thematic_urls.add("https://www.intellih.com.br/revista/temas/" + t)
        for n in range(2, (len(expected)+page_size-1)//page_size + 1):
            thematic_urls.add(f"https://www.intellih.com.br/revista/temas/{t}/pagina/{n}")
    sitemap_all = [n.text for n in ET.parse(ROOT / "public/sitemap-revista.xml").getroot().findall("{*}url/{*}loc") if n.text]
    thematic_found = [u for u in sitemap_all if u == "https://www.intellih.com.br/revista/temas" or "/revista/temas/" in u]
    require(set(thematic_found) == thematic_urls and len(thematic_found) == len(thematic_urls), "Sitemap temático divergente")
    search_index = json.loads((PUBLIC / "assets/indice-busca.json").read_text(encoding="utf-8"))
    indexed = search_index["artigos"]
    require([a["slug"] for a in indexed] == slugs, "Índice de busca diverge do catálogo")
    require([t["id"] for t in search_index.get("temas", [])] == theme_ids, "Taxonomia do índice diverge")
    for a in indexed:
        original = by_slug.get(a["slug"])
        require(original is not None and a.get("temas") == original.get("temas") and a.get("tema_principal") == original.get("tema_principal"), f"{a['slug']}: índice temático divergente")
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
