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

1. Criar ou editar o artigo HTML, preservando o slug de matérias existentes.
2. Registrar ou atualizar sua entrada em `conteudo/catalogo.json`. Manter a ordem cronológica decrescente, a ordem editorial para empates e renumerar `ordem_acervo`.
3. Até que o gerador novo seja implementado, sincronizar a home, as editorias e o sitemap no mesmo commit. O carrossel continua limitado aos cinco artigos mais recentes.
4. Executar `python3 editorial-revista/validar_catalogo.py` na raiz do repositório para detectar divergências.
5. Não utilizar o gerador legado de prévia para sobrescrever as páginas de produção. Os arquivos JSON antigos permanecem como histórico, não como catálogo completo.

Próxima etapa: alimentar um gerador de páginas estáticas a partir deste catálogo e implementar paginação e busca global. A centralização atual não altera o layout nem automatiza o build.
