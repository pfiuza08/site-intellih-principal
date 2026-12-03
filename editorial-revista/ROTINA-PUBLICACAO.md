# Rotina de publicação — Revista Intellih

- Manter o acervo de `public/revista/index.html` completo, com cards em ordem decrescente de publicação. Inserir os novos cards no início da grade, na ordem editorial definida para o lote. Usar `data-published="AAAA-MM-DD"` e preservar os artigos antigos.
- Atualizar as editorias pertinentes com a mesma ordem e contagem real. Os cards são links únicos: não colocar outro elemento `<a>` dentro deles; referências clicáveis e créditos completos ficam no artigo.
- A home exibe apenas os cinco primeiros cards do acervo no carrossel. O HTML inicial tem cinco slides e cinco indicadores; o JavaScript sincroniza os destaques com os cinco primeiros cards, mesmo se o HTML do carrossel estiver desatualizado. A cada lote novo, atualizar também o fallback estático (inclusive controles). Se forem publicados menos de cinco, os artigos recentes anteriores completam o grupo. Não acumular slides.
- Atualizar `public/sitemap-revista.xml` com todas as páginas publicadas, mantendo URLs existentes. Não executar o gerador legado de prévia sobre as páginas de produção, pois ele não representa todo o acervo atual.
- Conferir contagens, HTML, imagens, links, ordem e implantação depois de cada commit.

## Catálogo central

Registrar os novos artigos em `editorial-revista/conteudo/catalogo.json`. Consulte `editorial-revista/CATALOGO-EDITORIAL.md` e execute `python3 editorial-revista/validar_catalogo.py` após sincronizar as listagens. O catálogo centraliza os dados editoriais de apresentação; o HTML conserva o conteúdo integral. Não execute o gerador legado sobre a produção.
