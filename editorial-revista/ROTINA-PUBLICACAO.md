# Rotina de publicação — Revista Intellih

1. Criar o HTML integral do artigo, com URL, fontes, imagem e SEO. Preservar slugs existentes.
2. Registrar o artigo em `editorial-revista/conteudo/catalogo.json`, com data, ordem editorial, editorias, título, resumo, palavras-chave e figura do card. Manter ordem decrescente e renumerar ordem_acervo.
3. Na raiz do repositório, executar `node editorial-revista/gerar-listagens.mjs` (Node 18+). O gerador atualiza home, seis listagens paginadas, carrossel de cinco artigos, três chamadas secundárias e sitemap. Não modifica artigos nem áreas institucionais.
4. Executar `node editorial-revista/gerar-listagens.mjs --check` e `python3 editorial-revista/validar_catalogo.py` para conferir consistência. Fazer commit único com catálogo, artigos, imagens e arquivos gerados. Confirmar implantação na Vercel.
5. Não editar manualmente listagens geradas; alterações de layout devem ser feitas nos templates ou CSS. Não executar o antigo build.py de prévia em produção.

A busca continua restrita à página exibida. O índice global de busca é uma etapa posterior. O gerador é executado antes de cada commit editorial; o pipeline atual da Vercel foi preservado.

## Layout das editorias

O gerador renderiza a capa de cada editoria com cabeçalho, navegação entre editorias, um destaque (primeira publicação) e os demais artigos da primeira página. O destaque conta como um dos 12 artigos, sem duplicação. Páginas seguintes usam grade uniforme. Os estilos estão no bloco `Editorias — sistema editorial responsivo` de `public/revista/assets/style.css`. A classificação temática e a busca global continuam etapas separadas.
