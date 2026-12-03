# Taxonomia editorial — Revista Intellih

## Objetivo
Organizar o acervo por assuntos transversais às editorias, enriquecer a busca e preparar páginas temáticas. O especial Parece Inventado? continua sendo uma seleção editorial, não um tema. Editorias, títulos, conteúdo e URLs publicados permanecem intactos.

## Regras
- O vocabulário controlado reside em `conteudo/catalogo.json`, na propriedade `taxonomia.temas`. Cada tema tem identificador estável, nome e definição.
- Cada artigo tem exatamente um `tema_principal` e a lista `temas`, com 1 a 3 IDs distintos, começando pelo principal. Use complementares apenas quando o assunto tiver tratamento substantivo no artigo. Não classificar por simples menções.
- Não confundir `editoria_principal` com `tema_principal`: a primeira representa a seção editorial; o segundo, o assunto do artigo.
- Não criar novo tema para cada entidade, pessoa, espécie ou tecnologia. Usar termos de busca para detalhes específicos. Criar novo tema apenas quando nenhum existente for adequado e houver justificativa editorial; revisar as definições para evitar sinônimos e sobreposição excessiva.
- A classificação inicial utilizou títulos, resumos, rótulos e termos de busca cadastrados. Não substitui auditoria factual ou releitura dos textos integrais.
- Um artigo conta uma única vez por tema. As contagens de temas não são aditivas, pois são multirrótulo.
- Quando um tema atingir pelo menos oito artigos coerentes, considerar uma página temática rastreável com descrição editorial própria. O limiar é indicativo; não gerar páginas vazias, duplicadas ou de baixa qualidade automaticamente. Esta etapa não cria páginas temáticas nem altera o layout.

## Vocabulário inicial

| Tema | Definição | Artigos associados |
|---|---|---:|
| Astronomia e espaço | Corpos celestes, cosmologia, observações astronômicas e exploração espacial. | 21 |
| Física e química | Fenômenos físicos, matéria, moléculas, energia e propriedades de materiais. | 10 |
| Saúde e medicina | Pesquisa biomédica, diagnósticos, tratamentos, metabolismo e saúde humana. | 6 |
| Neurociência | Cérebro, neurônios, circuitos e métodos de investigação do sistema nervoso. | 2 |
| Biodiversidade | Animais, plantas, fungos, microrganismos, espécies e suas características. | 8 |
| Ecologia e conservação | Ecossistemas, poluição, conservação, espécies invasoras e impactos ambientais. | 4 |
| Geologia e geociências | Rochas, relevo, crateras, vulcanismo, processos geológicos e riscos geofísicos. | 8 |
| Clima e meteorologia | Atmosferas, fenômenos meteorológicos, clima e suas mudanças, inclusive em outros planetas. | 7 |
| Oceanos e águas continentais | Oceanos, rios, lagos, gelo flutuante e processos aquáticos. | 6 |
| Engenharia e infraestrutura | Projeto, materiais, construção, dispositivos e infraestrutura física. | 5 |
| Robótica | Robôs, sensores, automação física e sistemas bioinspirados. | 4 |
| Computação e conectividade | Computadores, software, simulação, redes, satélites de comunicação e infraestrutura digital. | 8 |
| Energia e mobilidade | Produção de energia, veículos, transportes e tecnologias de mobilidade. | 2 |
| História, arqueologia e patrimônio | Vestígios históricos, arqueologia, construções antigas, acervos e patrimônio cultural. | 5 |
| Artes e cultura | Literatura, artes, música, cinema, jogos e práticas culturais. | 4 |
| Fundamentos de IA | Conceitos, tipos de sistemas, arquiteturas e funcionamento de IA. | 4 |
| Pesquisa e aplicações de IA | Métodos, ferramentas, experimentos científicos e aplicações concretas de IA. | 9 |
| Avaliação e confiabilidade da IA | Verificação, erros, evidências, avaliação, controle e supervisão de IA. | 4 |
| Economia e sociedade | Mercados, políticas, acesso, comportamento coletivo e prevenção social de riscos. | 4 |
| Segurança e privacidade digital | Vulnerabilidades, proteção de dados, privacidade e segurança de sistemas digitais. | 2 |

## Publicação
Cadastrar os temas junto com o artigo, executar o gerador e o validador. Os nomes dos temas entram nos termos de busca, sem alterar o algoritmo de relevância, a interface de busca ou seus filtros atuais. A geração e o validador rejeitam classificações ausentes ou inconsistentes. O relatório de classificação inicial está em `conteudo/auditoria-taxonomia-2026-12-03.json`.
