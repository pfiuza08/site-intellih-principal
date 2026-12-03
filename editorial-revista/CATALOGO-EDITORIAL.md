# Catálogo editorial central

O arquivo `conteudo/catalogo.json` reúne o acervo publicado em um único catálogo, sem alterar páginas públicas ou URLs. A migração preserva os cards da home, as associações a editorias, variantes dos cards, imagens e datas, reconciliadas com o sitemap e com os arquivos HTML existentes.

## Contrato

- `slug`: identidade única; `url`: endereço canônico conforme sitemap; `arquivo_artigo`: arquivo HTML integral.
- `publicado_em` e `ordem_acervo`: data e desempate editorial (1 = primeiro no acervo). Datas iguais preservam a ordem anterior.
- `editorias`: associações efetivas; `editoria_principal`: editoria explicitada pelo rótulo, ou nula quando não identificada. `especial_parece_inventado`: associação ao especial.
- `card`: título, resumo, rótulo, leitura e texto de busca. São os dados de apresentação, não necessariamente os metadados SEO do artigo.
- `imagem`: dados encontrados na figura do card, inclusive HTML original para preservar montagens, créditos e recortes. Campos desconhecidos são nulos.
- `variantes_editoriais`: diferenças de apresentação encontradas nas listagens específicas.

O corpo dos artigos, H1, metadados SEO completos, fontes, créditos integrais e estilos especiais continuam nos respectivos HTMLs. Assim, não duplicamos nem reescrevemos o conteúdo. O relatório de auditoria registra os limites da migração; não comprova licenças ou disponibilidade de imagens remotas.

## Fluxo editorial

Consultar ROTINA-PUBLICACAO.md. O novo gerador de listagens (`gerar-listagens.mjs`) usa este catálogo e os templates em `templates/`. Executar antes de cada publicação. Cada página contém até 12 artigos, o carrossel da home contém até cinco e o sitemap inclui as páginas numeradas. O HTML integral de cada artigo continua intacto. Não usar o build.py legado sobre produção.

## Índice de busca

`gerar-listagens.mjs` também gera `public/revista/assets/indice-busca.json` e `public/revista/busca.html`. O índice é derivado exclusivamente do catálogo, com um registro por slug. Consulte a rotina de publicação.

## Classificação temática

O catálogo inclui `taxonomia.temas`, `tema_principal` e `temas`. Todos os artigos devem ter de um a três temas controlados, sem duplicação e com o principal na primeira posição. Consultar `TAXONOMIA-EDITORIAL.md`. O gerador também inclui os nomes dos temas no índice de busca.
