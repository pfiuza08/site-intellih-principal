# Rotina de publicação — Revista Intellih

1. Criar o HTML integral do artigo, com URL, fontes, imagem e SEO. Preservar slugs existentes.
2. Registrar o artigo em `editorial-revista/conteudo/catalogo.json`, com data, ordem editorial, editorias, título, resumo, palavras-chave e figura do card. Manter ordem decrescente e renumerar ordem_acervo.
3. Na raiz do repositório, executar `node editorial-revista/gerar-listagens.mjs` (Node 18+). O gerador atualiza home, seis listagens paginadas, carrossel de cinco artigos, três chamadas secundárias e sitemap. Não modifica artigos nem áreas institucionais.
4. Executar `node editorial-revista/gerar-listagens.mjs --check` e `python3 editorial-revista/validar_catalogo.py` para conferir consistência. Fazer commit único com catálogo, artigos, imagens e arquivos gerados. Confirmar implantação na Vercel.
5. Não editar manualmente listagens geradas; alterações de layout devem ser feitas nos templates ou CSS. Não executar o antigo build.py de prévia em produção.

A busca global usa o índice `public/revista/assets/indice-busca.json` e a página `/revista/busca`, ambos atualizados pelo gerador. O gerador é executado antes de cada commit editorial; o pipeline atual da Vercel foi preservado.

## Layout das editorias

O gerador renderiza a capa de cada editoria com cabeçalho, navegação entre editorias, um destaque (primeira publicação) e os demais artigos da primeira página. O destaque conta como um dos 12 artigos, sem duplicação. Páginas seguintes usam grade uniforme. Os estilos estão no bloco `Editorias — sistema editorial responsivo` de `public/revista/assets/style.css`. A classificação temática está implementada no catálogo; as coleções temáticas publicadas são geradas automaticamente.

## Busca global

O gerador cria um índice leve (sem duplicação por editoria) a partir do catálogo e a página de busca, com `noindex,follow` e fora do sitemap. O motor pesquisa no navegador títulos, resumos, rótulos, palavras-chave e variantes editoriais; não indexa o corpo integral nem exige serviços externos. O app.js conecta a busca do cabeçalho à página de resultados. Artigos antigos que só carregam analytics.js recebem o app.js por um carregador independente de consentimento; isso não inicia medição. A página de busca não carrega GA4, evitando transmitir consultas ao Analytics. Manter esses arquivos em cada publicação.

## Classificação temática

Ao registrar um artigo, escolher `tema_principal` e até dois temas complementares do vocabulário em `taxonomia.temas`. Manter o principal como primeiro elemento da lista `temas`. Consultar `TAXONOMIA-EDITORIAL.md`. O gerador e o validador verificam a classificação; o índice de busca incorpora os nomes dos temas. Não ativar novos temas automaticamente.

## Páginas temáticas
O catálogo contém `taxonomia.paginas_ativas`: IDs explicitamente aprovados para publicação, cada qual com `introducao_editorial`. Ativar apenas após revisão de coerência e volume (referência: oito artigos). Uma vez publicado, o tema continua ativo para preservar sua URL; a remoção exige decisão editorial e tratamento de redirecionamentos. O gerador atualiza o diretório /revista/temas, as coleções paginadas (12 por página), a navegação temática da capa e das primeiras páginas das editorias, e o sitemap. Os artigos mantêm URL canônica original, sem cópias. Não editar as páginas geradas manualmente.
