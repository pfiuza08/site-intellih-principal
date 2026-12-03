#!/usr/bin/env node
// Gera apenas as listagens e o sitemap da Revista, a partir do catálogo. Node 18+; sem dependências.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
function editorialLayout(html, section, name, group, pageRows, n, total, definitions, navHtml){
 const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
 const displayDate=s=>s.split("-").reverse().join("/");
 const descriptions={
 "ciencia":"O que a pesquisa revela sobre o Universo, a Terra e as grandes perguntas da ciência.",
 "tecnologia":"Engenharia, invenções e tecnologias que transformam a maneira como vivemos.",
 "natureza":"Animais, plantas, oceanos e os fenômenos que revelam a diversidade da Terra.",
 "cultura":"História, patrimônio, arte e ideias que ajudam a compreender as sociedades.",
 "inteligencia-artificial":"Fundamentos, pesquisas, aplicações e limites da inteligência artificial.",
 "parece-inventado":"Fatos que parecem impossíveis, explicados com evidências, contexto e curiosidade."
 };
 const special=section==="parece-inventado";
 const count=group.length;
 const full= n===1;
 const lastDate=group[0]?.publicado_em;
 const browse=definitions.map(e=>`<a href="/revista/editorias/${esc(e.id)}"${e.id===section?' class="is-current" aria-current="page"':""}>${esc(e.nome)}</a>`).join("");
 const cover=(a,index)=>{
   const variant=a.variantes_editoriais?.[section], d=variant?{...a.card,...variant}:a.card;
   let figure=variant?.html_figura||a.imagem.html_figura;
   if(!figure||/<a(?:\s|>)/i.test(figure))throw Error("Figura inválida "+a.slug);
   const lead=full&&index===0;
   const secondary=full&&pageRows.length===12&&index>0&&index<3;
   figure=figure.replace(/<img\b[^>]*>/gi,tag=>tag.replace(/\s(?:loading|fetchpriority)="[^"]*"/gi,"").replace(/>$/,` loading="${lead?"eager":"lazy"}"${lead?' fetchpriority="high"':""}>`));
   const search=[d.termos_busca,d.titulo,d.resumo,d.rotulo].filter(Boolean).join(" ");
   return `<a class="story-card" href="/revista/artigos/${esc(a.slug)}" data-search-card data-search="${esc(search)}" data-published="${esc(a.publicado_em)}"${lead?' data-editorial-featured="true"':secondary?' data-editorial-secondary="true"':""}>${figure}<div class="editorial-card-copy">${lead?'<span class="editorial-feature-label">ÚLTIMA PUBLICAÇÃO</span>':""}<span class="eyebrow">${esc(d.rotulo||name)}</span><h3>${esc(d.titulo)}</h3><p>${esc(d.resumo)}</p><div class="editorial-card-meta"><time datetime="${esc(a.publicado_em)}">${displayDate(a.publicado_em)}</time>${d.meta?`<span>${esc(d.meta)}</span>`:""}</div>${lead?'<span class="editorial-read">Ler artigo <span aria-hidden="true">↗</span></span>':""}</div></a>`;
 };
 const start=(n-1)*12+1,end=Math.min(n*12,count);
 const main=`<main id="conteudo" class="editorial-page editorial-${esc(section)}"><section class="editorial-masthead${full?"":" editorial-masthead-compact"}" aria-labelledby="editorial-title"><div class="wrap"><div class="editorial-breadcrumb"><a href="/revista">Revista Intellih</a><span aria-hidden="true"> / </span><span>${esc(name)}</span></div><div class="editorial-masthead-grid"><div><div class="editorial-kicker">${special?"ESPECIAL · REVISTA INTELLIH":"EDITORIA · REVISTA INTELLIH"}</div><h1 id="editorial-title">${esc(name)}${n>1?` <span class="editorial-page-number">· Página ${n}</span>`:""}</h1><p>${esc(descriptions[section]||name)}</p></div><div class="editorial-masthead-meta"><strong>${count}</strong><span>${count===1?"artigo publicado":"artigos publicados"}</span>${lastDate?`<small>Atualizado em <time datetime="${esc(lastDate)}">${displayDate(lastDate)}</time></small>`:""}</div></div></div></section><div class="editorial-browse"><nav class="wrap" aria-label="Explore outras editorias">${browse}</nav></div><section class="collection editorial-collection"><div class="wrap" data-collection><div class="divider-title editorial-section-title"><div><span class="editorial-kicker">${full?"DO MAIS RECENTE AO MAIS ANTIGO":"ACERVO EDITORIAL"}</span><h2>${full?"Últimas publicações":"Mais publicações"}</h2></div><span class="meta">${count?`${start}–${end} de ${count} artigos`:"Nenhum artigo publicado"}</span></div><div class="cards editorial-cards${full&&pageRows.length?" editorial-cards-featured":""}">${pageRows.map(cover).join("")}</div><p class="search-empty" data-search-empty>Nenhum artigo desta página corresponde à busca.</p>${navHtml}<div class="editorial-endnote"><span>Revista Intellih · Conhecimento com contexto e evidências.</span><a href="/revista">Ver todas as publicações ↗</a></div></div></section></main>`;
 if(!/<main id="conteudo">[\s\S]*?<\/main>/.test(html))throw Error("Template principal ausente "+section);
 return html.replace(/<main id="conteudo">[\s\S]*?<\/main>/,()=>main);
}
function globalSearchMarkup(html){
 return html.replace(/<form data-search-form\b[^>]*>/g,'<form data-search-form role="search" action="/revista/busca" method="get">')
 .replace(/<input id="busca"[^>]*>/g,'<input id="busca" name="q" type="search" placeholder="Busque em toda a Revista" autocomplete="off" maxlength="200">')
 .replace(/Buscar artigos exibidos nesta página/g,"Buscar em todo o acervo da Revista")
 .replace(/<p class="search-hint">[\s\S]*?<\/p>/g,'<p class="search-hint">Pesquise títulos, assuntos e palavras-chave em todas as editorias.</p>');
}
function validateTaxonomy(cat){
 const taxonomy=cat.taxonomia;
 if(taxonomy?.versao!==1||!Array.isArray(taxonomy.temas)||!taxonomy.temas.length)throw Error("Taxonomia ausente");
 const ids=new Set(taxonomy.temas.map(t=>t.id));
 if(ids.size!==taxonomy.temas.length||taxonomy.temas.some(t=>!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t.id)||!t.nome||!t.descricao))throw Error("Taxonomia inválida");
 for(const a of cat.artigos){
   if(!Array.isArray(a.temas)||a.temas.length<1||a.temas.length>3||new Set(a.temas).size!==a.temas.length||a.tema_principal!==a.temas[0]||a.temas.some(t=>!ids.has(t)))throw Error("Classificação temática inválida: "+a.slug);
 }
}
function buildSearchIndex(cat){
 const names=Object.fromEntries(cat.editorias.map(e=>[e.id,e.nome]));
 const themeNames=Object.fromEntries(cat.taxonomia.temas.map(t=>[t.id,t.nome]));
 const rows=cat.artigos.filter(a=>a.estado==="publicado").slice().sort((a,b)=>b.publicado_em.localeCompare(a.publicado_em)||a.ordem_acervo-b.ordem_acervo);
 return {versao:1,editorias:cat.editorias.map(e=>({id:e.id,nome:e.nome})),temas:cat.taxonomia.temas.map(t=>({id:t.id,nome:t.nome})),artigos:rows.map(a=>{
   const variants=Object.values(a.variantes_editoriais||{});
   const thematicNames=a.temas.map(t=>themeNames[t]);
   return {slug:a.slug,url:"/revista/artigos/"+a.slug,titulo:a.card.titulo,resumo:a.card.resumo,rotulo:a.card.rotulo||"",editorias:a.editorias,nomes_editorias:a.editorias.map(e=>names[e]).filter(Boolean),publicado_em:a.publicado_em,ordem:a.ordem_acervo,imagem:a.imagem?.url||null,alt:a.imagem?.alt||"",tema_principal:a.tema_principal,temas:a.temas,termos:[a.card.termos_busca,...variants.flatMap(v=>[v.titulo,v.resumo,v.rotulo,v.termos_busca]),...thematicNames].filter(Boolean).join(" ")};
 })};
}
function buildSearchPage(template){
 const main=`<main id="conteudo" class="revista-search-page"><section class="editorial-masthead"><div class="wrap"><div class="editorial-breadcrumb"><a href="/revista">Revista Intellih</a><span aria-hidden="true"> / </span><span>Busca</span></div><div class="editorial-kicker">ACERVO · REVISTA INTELLIH</div><h1>Encontre o que quer descobrir</h1><p>Pesquise em todas as editorias da Revista Intellih, dos artigos mais recentes aos mais antigos.</p></div></section><section class="wrap revista-search-body" aria-label="Busca no acervo"><form id="revista-search-form" class="revista-global-form" action="/revista/busca" method="get" role="search"><label for="revista-q">O que você procura?</label><div class="revista-search-input"><input id="revista-q" name="q" type="search" placeholder="Ex.: Marte, inteligência artificial, oceanos" maxlength="200" autocomplete="off"><button type="submit">Buscar</button></div><div class="revista-search-filters"><div><label for="revista-editoria">Editoria</label><select id="revista-editoria" name="editoria"><option value="">Todas as editorias</option></select></div><div><label for="revista-ordem">Ordenar por</label><select id="revista-ordem" name="ordem"><option value="relevancia">Relevância</option><option value="recentes">Mais recentes</option></select></div></div></form><div class="divider-title revista-search-results-heading"><h2>Resultados</h2><span id="revista-search-status" class="meta" role="status" aria-live="polite">Carregando o acervo…</span></div><div id="revista-search-results" class="revista-search-results" aria-busy="true"></div><div id="revista-search-pagination" class="revista-pagination" hidden></div><noscript><p>A busca precisa de JavaScript. Você também pode <a href="/revista">navegar pelo acervo paginado</a>.</p></noscript></section></main>`;
 let html=globalSearchMarkup(template)
 .replace(/<meta name="robots" content="[^"]*">/,'<meta name="robots" content="noindex,follow">')
 .replace(/<title>[\s\S]*?<\/title>/,'<title>Buscar artigos | Revista Intellih</title>')
 .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g,'$1Pesquise artigos em todas as editorias da Revista Intellih."')
 .replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*"/g,'$1Buscar artigos | Revista Intellih"')
 .replace(/(<link rel="canonical" href=")[^"]*"/,'$1https://www.intellih.com.br/revista/busca"')
 .replace(/(<meta property="og:url" content=")[^"]*"/,'$1https://www.intellih.com.br/revista/busca"')
 .replace(/ class="active" aria-current="page"/g,"")
 .replace(/<main id="conteudo">[\s\S]*?<\/main>/,()=>main)
 .replace(/<script src="\/revista\/assets\/analytics\.js" defer><\/script>/,'<script src="/revista/assets/busca.js" defer></script>')
 .replace(/ · <button type="button" data-analytics-settings>Preferências de medição<\/button>/,"");
 if(!html.includes('id="revista-search-results"')||!html.includes('/revista/assets/busca.js')||html.includes("<!-- REVISTA:GRID -->"))throw Error("Busca template inválido");
 return html;
}
function renderTopics(cat,template,out){
 const ROOT="public/revista/", BASE="https://www.intellih.com.br",PAGE=12;
 const h=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
 const rows=cat.artigos.filter(a=>a.estado==="publicado").slice().sort((a,b)=>b.publicado_em.localeCompare(a.publicado_em)||a.ordem_acervo-b.ordem_acervo);
 const definitions=new Map(cat.taxonomia.temas.map(t=>[t.id,t]));
 const active=cat.taxonomia.paginas_ativas||[];
 if(new Set(active).size!==active.length||active.some(id=>!definitions.has(id)||!definitions.get(id).introducao_editorial))throw Error("Páginas temáticas inválidas");
 const groups=active.map(id=>({t:definitions.get(id),articles:rows.filter(a=>a.temas.includes(id))}));
 if(groups.some(g=>!g.articles.length))throw Error("Tema ativo vazio; revisar antes de publicar.");
 const url=(id,n=1)=>"/revista/temas/"+id+(n>1?"/pagina/"+n:"");
 const files={},urls=[],stats={};
 const overview="/revista/temas";
 const date=s=>s.split("-").reverse().join("/");
 const groupCard=g=>`<a class="topic-tile" href="${url(g.t.id)}"><span class="topic-tile-label">TEMA · ${g.articles.length} artigos</span><h3>${h(g.t.nome)}</h3><p>${h(g.t.descricao)}</p><span class="topic-tile-link">Explorar tema ↗</span></a>`;
 function topicNav(current){
   return `<div class="editorial-browse"><nav class="wrap" aria-label="Navegação por temas"><a href="${overview}"${!current?' class="is-current" aria-current="page"':""}>Todos os temas</a>${groups.map(g=>`<a href="${url(g.t.id)}"${current===g.t.id?' class="is-current" aria-current="page"':""}>${h(g.t.nome)}</a>`).join("")}</nav></div>`;
 }
 function shell(main,title,description,canonical){
   let html=template.replace(/<title>[\s\S]*?<\/title>/,`<title>${h(title)}</title>`).replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g,(_,p)=>p+h(description)+'"').replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*"/g,(_,p)=>p+h(title)+'"').replace(/(<link rel="canonical" href=")[^"]*"/,(_,p)=>p+BASE+canonical+'"').replace(/(<meta property="og:url" content=")[^"]*"/,(_,p)=>p+BASE+canonical+'"').replace(/ class="active" aria-current="page"/g,"").replace(/<main id="conteudo">[\s\S]*?<\/main>/,()=>main);
   html=html.replace(/<form data-search-form\b[^>]*>/g,'<form data-search-form role="search" action="/revista/busca" method="get">').replace(/<input id="busca"[^>]*>/g,'<input id="busca" name="q" type="search" placeholder="Busque em toda a Revista" autocomplete="off" maxlength="200">').replace(/Buscar artigos exibidos nesta página/g,"Buscar em todo o acervo da Revista").replace(/<p class="search-hint">[\s\S]*?<\/p>/g,'<p class="search-hint">Pesquise títulos, assuntos e palavras-chave em todas as editorias.</p>');
   if(!html.includes('rel="canonical" href="'+BASE+canonical+'"')||html.includes("<!-- REVISTA:GRID -->")||!html.includes('content="index,follow"'))throw Error("Metadados temáticos inválidos "+canonical);
   return html;
 }
 function mast(name,desc,tail="",id=""){
   return `<section class="editorial-masthead"><div class="wrap"><div class="editorial-breadcrumb"><a href="/revista">Revista Intellih</a><span aria-hidden="true"> / </span>${id?`<a href="${overview}">Temas</a><span aria-hidden="true"> / </span><span>${h(name)}</span>`:'<span>Temas</span>'}</div><div class="editorial-masthead-grid"><div><span class="editorial-kicker">EXPLORE POR TEMA · REVISTA INTELLIH</span><h1>${h(name)}${tail}</h1><p>${h(desc)}</p></div></div></div></section>`;
 }
 function card(a,i,n){
   const d=a.card,lead=i===0&&n===1;
   let fig=a.imagem.html_figura;
   if(!fig||/<a(?:\s|>)/i.test(fig))throw Error("Figura inválida "+a.slug);
   fig=fig.replace(/<img\b[^>]*>/gi,t=>t.replace(/\s(?:loading|fetchpriority)="[^"]*"/gi,"").replace(/>$/,` loading="${lead?"eager":"lazy"}"${lead?' fetchpriority="high"':""}>`));
   return `<a class="story-card" href="/revista/artigos/${h(a.slug)}" data-published="${h(a.publicado_em)}"${lead?' data-editorial-featured="true"':""}>${fig}<div class="editorial-card-copy">${lead?'<span class="editorial-feature-label">ÚLTIMA PUBLICAÇÃO</span>':""}<span class="eyebrow">${h(d.rotulo)}</span><h3>${h(d.titulo)}</h3><p>${h(d.resumo)}</p><div class="editorial-card-meta"><time datetime="${h(a.publicado_em)}">${date(a.publicado_em)}</time>${d.meta?`<span>${h(d.meta)}</span>`:""}</div>${lead?'<span class="editorial-read">Ler artigo ↗</span>':""}</div></a>`;
 }
 function pagination(id,n,total,count){
   if(total===1)return "";
   const visible=[...new Set([1,total,n-2,n-1,n,n+1,n+2].filter(p=>p>=1&&p<=total))].sort((a,b)=>a-b);
   let nums="",last=0;for(const p of visible){if(last&&p-last>1)nums+='<span class="page-ellipsis">…</span>';nums+=p===n?`<span class="page-current" aria-current="page">${p}</span>`:`<a href="${url(id,p)}" aria-label="Página ${p}">${p}</a>`;last=p;}
   return `<nav class="revista-pagination" aria-label="Paginação do tema"><p class="page-summary">Página ${n} de ${total} · ${(n-1)*PAGE+1}–${Math.min(n*PAGE,count)} de ${count} artigos</p><div class="page-links">${n>1?`<a href="${url(id,n-1)}" rel="prev">‹ Anterior</a>`:""}${nums}${n<total?`<a href="${url(id,n+1)}" rel="next">Próxima ›</a>`:""}</div></nav>`;
 }
 const intro="Uma forma de navegar pelo conhecimento além das editorias. Explore coleções de artigos sobre assuntos que atravessam ciência, tecnologia, natureza, cultura e inteligência artificial.";
 const directory=`<main id="conteudo" class="editorial-page topic-page">${mast("Explore por tema",intro)}${topicNav("")}<section class="collection"><div class="wrap"><div class="divider-title"><h2>Temas disponíveis</h2><span class="meta">${groups.length} coleções</span></div><div class="topic-grid">${groups.map(groupCard).join("")}</div><p class="topic-note">Os temas reúnem artigos de diferentes editorias. Novas coleções serão publicadas conforme o acervo crescer.</p></div></section></main>`;
 files[ROOT+"temas.html"]=shell(directory,"Explore por tema | Revista Intellih",intro,overview);urls.push(BASE+overview);
 for(const g of groups){
   const count=g.articles.length,total=Math.ceil(count/PAGE),id=g.t.id;stats[id]={artigos:count,paginas:total};
   for(let n=1;n<=total;n++){
     const current=g.articles.slice((n-1)*PAGE,n*PAGE);
     const title=g.t.nome+(n>1?" — Página "+n:"")+" | Revista Intellih";
     const desc=n===1?g.t.introducao_editorial:g.t.descricao+" Página "+n+" de "+total+" da coleção temática.";
     const main=`<main id="conteudo" class="editorial-page topic-page">${mast(g.t.nome,g.t.introducao_editorial,n>1?` <span class="editorial-page-number">· Página ${n}</span>`:"",id)}${topicNav(id)}<section class="collection editorial-collection"><div class="wrap"><div class="divider-title editorial-section-title"><div><span class="editorial-kicker">DO MAIS RECENTE AO MAIS ANTIGO</span><h2>${n===1?"Artigos sobre o tema":"Mais artigos sobre o tema"}</h2></div><span class="meta">${(n-1)*PAGE+1}–${Math.min(n*PAGE,count)} de ${count} artigos</span></div><div class="cards editorial-cards">${current.map((a,i)=>card(a,i,n)).join("")}</div>${pagination(id,n,total,count)}<div class="editorial-endnote"><a href="${overview}">← Explorar outros temas</a><a href="/revista">Ver todas as publicações ↗</a></div></div></section></main>`;
     const html=shell(main,title,desc,url(id,n));
     const matches=[...html.matchAll(/<a class="story-card" href="\/revista\/artigos\/([^"]+)"/g)].map(m=>m[1]);
     if(matches.join("|")!==current.map(a=>a.slug).join("|")||new Set(matches).size!==matches.length||n<total&&!html.includes('href="'+url(id,n+1)+'"'))throw Error("Paginação temática inválida "+id);
     files[ROOT+"temas/"+id+(n===1?".html":"/pagina/"+n+".html")]=html;urls.push(BASE+url(id,n));
   }
 }
 // Integrate the directory on the front page and link only relevant published themes from each section.
 const homePath=ROOT+"index.html";
 const homeBlock=`<section class="section topic-home" data-topic-discovery><div class="wrap"><div class="divider-title"><h2>Explore por tema</h2><a href="${overview}">Todos os temas ↗</a></div><div class="topic-grid">${groups.map(groupCard).join("")}</div></div></section>`;
 if(!out[homePath]?.includes('<section class="section section-cream" data-collection>'))throw Error("Âncora de temas na capa ausente");
 out[homePath]=out[homePath].replace(/<section class="section topic-home" data-topic-discovery>[\s\S]*?<\/section>/,"").replace('<section class="section section-cream" data-collection>',homeBlock+'<section class="section section-cream" data-collection>');
 for(const e of cat.editorias){
   const p=ROOT+"editorias/"+e.id+".html";
   const links=groups.map(g=>({g,n:g.articles.filter(a=>a.editorias.includes(e.id)).length})).filter(x=>x.n>=2).sort((a,b)=>b.n-a.n||a.g.t.id.localeCompare(b.g.t.id)).map(({g})=>`<a href="${url(g.t.id)}">${h(g.t.nome)}</a>`).join("");
   const block=`<section class="topic-editorial-strip" data-topic-discovery><div class="wrap"><h2>Explore por tema</h2><nav aria-label="Temas relacionados">${links}<a class="topic-all-link" href="${overview}">Todos os temas ↗</a></nav></div></section>`;
   if(!out[p]?.includes('<section class="collection editorial-collection">'))throw Error("Âncora de editoria ausente "+e.id);
   out[p]=out[p].replace(/<section class="topic-editorial-strip" data-topic-discovery>[\s\S]*?<\/section>/,"").replace('<section class="collection editorial-collection">',block+'<section class="collection editorial-collection">');
 }
 return {files,urls,stats};
}
function generate(cat,templates,oldSitemap){
 validateTaxonomy(cat);
 const PAGE=12, BASE="https://www.intellih.com.br", PREFIX="public/revista/";
 const h=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
 const rows=cat.artigos.slice().sort((a,b)=>b.publicado_em.localeCompare(a.publicado_em)||a.ordem_acervo-b.ordem_acervo);
 const ids=cat.editorias.map(e=>e.id);
 const slugs=new Set(rows.map(a=>a.slug));
 if(slugs.size!==rows.length||rows.some(a=>a.estado!=="publicado"||!a.card?.titulo||!a.card?.resumo||!a.imagem?.html_figura||!a.editorias?.length||a.editorias.some(e=>!ids.includes(e))||a.url!==BASE+"/revista/artigos/"+a.slug||!/^\d{4}-\d{2}-\d{2}$/.test(a.publicado_em)))throw Error("Catálogo inválido");
 const href=a=>"/revista/artigos/"+a.slug;
 const path=(section,n)=>section==="home"?(n===1?"/revista":"/revista/pagina/"+n):(n===1?"/revista/editorias/"+section:"/revista/editorias/"+section+"/pagina/"+n);
 const file=(section,n)=>section==="home"?(n===1?PREFIX+"index.html":PREFIX+"pagina/"+n+".html"):(n===1?PREFIX+"editorias/"+section+".html":PREFIX+"editorias/"+section+"/pagina/"+n+".html");
 function card(a,section){
   const v=a.variantes_editoriais?.[section], d=v?{...a.card,...v}:a.card, figure=v?.html_figura||a.imagem.html_figura;
   if(/<a(?:\s|>)/i.test(figure))throw Error("Link aninhado na figura "+a.slug);
   return `<a class="story-card" href="${href(a)}" data-search-card data-search="${h(d.termos_busca||[d.titulo,d.resumo,d.rotulo].join(" "))}" data-published="${h(a.publicado_em)}">${figure}<span class="eyebrow">${h(d.rotulo)}</span><h3>${h(d.titulo)}</h3><p>${h(d.resumo)}</p>${d.meta?`<div class="meta">${h(d.meta)}</div>`:""}</a>`;
 }
 function navigation(section,n,total,count){
   if(total===1)return "";
   const visible=[...new Set([1,total,...Array.from({length:5},(_,i)=>n-2+i)].filter(x=>x>=1&&x<=total))].sort((a,b)=>a-b);
   const link=(p,t,extra="")=>`<a href="${path(section,p)}" ${extra}>${t}</a>`;
   let nums="",last=0;for(const p of visible){if(last&&p-last>1)nums+='<span class="page-ellipsis" aria-hidden="true">…</span>';nums+=p===n?`<span class="page-current" aria-current="page">${p}</span>`:link(p,p,`aria-label="Página ${p}"`);last=p;}
   return `<nav class="revista-pagination" aria-label="Paginação do acervo"><p class="page-summary">Página ${n} de ${total} · ${((n-1)*PAGE)+1}–${Math.min(n*PAGE,count)} de ${count} artigos</p><div class="page-links">${n>1?link(n-1,"‹ Anterior",'rel="prev" class="page-direction"'):""}${nums}${n<total?link(n+1,"Próxima ›",'rel="next" class="page-direction"'):""}</div></nav>`;
 }
 function slides(rows){
   const latest=rows.slice(0,5);
   const slides=latest.map((a,i)=>{
      const d=a.card,fig=a.imagem.html_figura;
      // Preserve entire image-box including special montages, picture sources and styled crops.
      const media=fig.replace(/^<figure\b[^>]*>/i,"").replace(/<\/figure>\s*$/i,"").replace(/<figcaption\b[\s\S]*?<\/figcaption>/gi,"").replace(/<span class="image-tag"[^>]*>[\s\S]*?<\/span>/gi,"").replace(/<img\b[^>]*>/gi,t=>t.replace(/\s(?:loading|fetchpriority)="[^"]*"/g,"").replace(/>$/,` loading="${i===0?"eager":"lazy"}"${i===0?' fetchpriority="high"':""}>`));
      return `<article class="feature-slide${i===0?" is-active":""}" data-feature-slide aria-hidden="${i!==0}"><a class="feature-slide-link" href="${href(a)}"${i?' tabindex="-1"':""}><div class="feature-media">${media}</div><div class="feature-content"><span class="eyebrow">${h(d.rotulo)} · Últimas publicações</span><h2>${h(d.titulo)}</h2><p>${h(d.resumo)}</p><span class="feature-read">Ler artigo <span aria-hidden="true">↗</span></span></div></a></article>`;
   }).join("");
   const dots=latest.map((_,i)=>`<button type="button" class="feature-dot${i===0?" is-active":""}" data-feature-dot="${i}" aria-label="Mostrar artigo ${i+1}" aria-current="${i===0}"></button>`).join("");
   const rail=rows.slice(5,8).map(a=>`<a class="rail-item" href="${href(a)}"><div><span class="eyebrow">${h(a.card.rotulo)}</span><h3>${h(a.card.titulo)}</h3>${a.card.meta?`<span class="meta">${h(a.card.meta)}</span>`:""}</div></a>`).join("");
   return `<section class="wrap lead-grid" aria-label="Destaques"><div class="feature-carousel" role="region" aria-roledescription="carrossel" aria-label="Cinco artigos mais recentes"><div class="feature-slides">${slides}</div><div class="feature-controls"><button class="feature-arrow" type="button" data-feature-prev aria-label="Artigo anterior">‹</button><div class="feature-dots" aria-label="Selecionar artigo">${dots}</div><span class="feature-count" data-feature-count>1 de ${latest.length}</span><button class="feature-arrow" type="button" data-feature-next aria-label="Próximo artigo">›</button></div></div><aside class="lead-rail">${rail}<div class="rail-note"><b>O que é a Revista Intellih?</b><p>Uma seleção editorial: fatos, conceitos e descobertas com explicação e fontes.</p></div></aside></section>`;
 }
 const out={}, stats={}, latestDate=rows[0]?.publicado_em||"2026-12-03", listUrls=[];
 const groups=[["home","Acervo da Revista Intellih",rows],...cat.editorias.map(e=>[e.id,e.nome,rows.filter(a=>a.editorias.includes(e.id))])];
 for(const [section,name,group] of groups){
   const total=Math.max(1,Math.ceil(group.length/PAGE)); stats[section]={artigos:group.length,paginas:total};
   for(let n=1;n<=total;n++){
      const primary=section==="home"&&n===1, t=primary?templates.home:section==="home"?templates.archive:templates[section];
      const pageRows=group.slice((n-1)*PAGE,n*PAGE);
      let html=t;
      const canonical=BASE+path(section,n);
      const title=section==="home"?(primary?"Inteligência para entender o mundo | Intellih Revista":`Acervo da Revista Intellih — Página ${n}`):`${name}${n>1?` — Página ${n}`:""} | Revista Intellih`;
      html=html.replace(/<title>[\s\S]*?<\/title>/,`<title>${h(title)}</title>`).replace(/(<link rel="canonical" href=")[^"]*"/,`$1${canonical}"`).replace(/(<meta property="og:url" content=")[^"]*"/,`$1${canonical}"`).replace(/(<meta property="og:title" content=")[^"]*"/,`$1${h(title)}"`).replace(/(<meta name="twitter:title" content=")[^"]*"/,`$1${h(title)}"`);
      if(n>1){
         const desc=`${name}: página ${n} de ${total}, com publicações em ordem cronológica.`;
         html=html.replace(/(<meta name="description" content=")[^"]*"/,`$1${h(desc)}"`).replace(/(<meta property="og:description" content=")[^"]*"/,`$1${h(desc)}"`).replace(/(<meta name="twitter:description" content=")[^"]*"/,`$1${h(desc)}"`).replace(/(<h1>)([\s\S]*?)(<\/h1>)/,(_,p,x,z)=>p+x+` <span class="page-heading-number">· Página ${n}</span>`+z);
      }
      if(primary)html=html.replace("<!-- REVISTA:LEAD -->",slides(rows)).replace(/edição de \d{2}\/\d{2}\/\d{4} · \d+ artigos/,`edição de ${latestDate.split("-").reverse().join("/")} · ${rows.length} artigos`);
      html=html.replace(/<span class="meta">\d+ (?:leituras|artigo\(s\))<\/span>/,`<span class="meta">${group.length} artigos no acervo</span>`);
      if(!html.includes("<!-- REVISTA:GRID -->"))throw Error("Template missing marker "+section);
      if(section==="home"){
      html=html.replace("<!-- REVISTA:GRID -->",`<div class="cards">${pageRows.map(a=>card(a,section)).join("")}</div>${navigation(section,n,total,group.length)}`);
      }else{
         html=editorialLayout(html,section,name,group,pageRows,n,total,cat.editorias,navigation(section,n,total,group.length));
      }
      if(section==="home"&&!primary)html=html.replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${h(`Acervo da Revista Intellih, página ${n}. Explore os artigos publicados em ordem cronológica.`)}">`);
      html=html.replace("A busca filtra os artigos exibidos nesta página. A busca em todo o acervo ficará para a próxima etapa.","A busca filtra os artigos desta página. Use a paginação abaixo para explorar outras publicações.");
      if(!html.includes(`rel="canonical" href="${canonical}"`))throw Error("Canonical incorreto "+canonical);
      const cardLinks=[...html.matchAll(/<a class="story-card" href="([^"]+)"/g)].map(m=>m[1]);
      if(cardLinks.join("|")!==pageRows.map(href).join("|"))throw Error("Cards incorretos "+canonical);
      if(primary&&((html.match(/<article class="feature-slide(?: is-active)?"/g)||[]).length!==Math.min(5,rows.length)))throw Error("Carrossel inválido");
      if(total>1&&n<total&&!html.includes(`href="${path(section,n+1)}"`))throw Error("Link de paginação ausente");
      out[file(section,n)]=globalSearchMarkup(html);listUrls.push(canonical);
   }
 }
 const thematic=renderTopics(cat,templates.archive,out);
 Object.assign(out,thematic.files);listUrls.push(...thematic.urls);stats.temas=thematic.stats;
 const prior=Object.fromEntries([...oldSitemap.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map(m=>[m[1],m[2]]));
 const links=[...listUrls.map(url=>[url,latestDate]),...rows.map(a=>[a.url,prior[a.url]||a.publicado_em])];
 if(new Set(links.map(x=>x[0])).size!==links.length)throw Error("Sitemap duplicado");
 out["public/sitemap-revista.xml"]='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+links.map(([url,date])=>`  <url><loc>${h(url)}</loc><lastmod>${h(date)}</lastmod></url>`).join("\n")+'\n</urlset>\n';
 out["public/revista/assets/indice-busca.json"]=JSON.stringify(buildSearchIndex(cat))+"\n";
 out["public/revista/busca.html"]=buildSearchPage(templates.archive);
 return {out,stats,urls:links.length,articleCount:rows.length};
}
const cat=JSON.parse(read('editorial-revista/conteudo/catalogo.json'));
const templates=Object.fromEntries(Object.entries({"home":"home.html","archive":"acervo.html","ciencia":"ciencia.html","tecnologia":"tecnologia.html","natureza":"natureza.html","cultura":"cultura.html","inteligencia-artificial":"inteligencia-artificial.html","parece-inventado":"parece-inventado.html"}).map(([id,name])=>[id,read('editorial-revista/templates/'+name)]));
const result=generate(cat,templates,read('public/sitemap-revista.xml'));
const check=process.argv.includes('--check');
let differences=[];
for(const [name,content] of Object.entries(result.out)){const dest=path.join(ROOT,name);if(check){if(!fs.existsSync(dest)||fs.readFileSync(dest,'utf8')!==content)differences.push(name);}else{fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,content,'utf8');}}
// Remove apenas páginas numeradas geradas que ficaram fora do catálogo (em caso de redução).
const dirs=['public/revista/pagina',...cat.editorias.map(e=>'public/revista/editorias/'+e.id+'/pagina'),...(cat.taxonomia.paginas_ativas||[]).map(id=>'public/revista/temas/'+id+'/pagina')];for(const dir of dirs){const abs=path.join(ROOT,dir);if(!fs.existsSync(abs))continue;for(const name of fs.readdirSync(abs)){if(/^\d+\.html$/.test(name)&&!(dir+'/'+name in result.out)){if(check)differences.push(dir+'/'+name);else fs.unlinkSync(path.join(abs,name));}}}
console.log(JSON.stringify({artigos:result.articleCount,listagens:result.stats,urls_sitemap:result.urls},null,2));
if(differences.length){console.error('Listagens fora de sincronia:',differences);process.exitCode=1;}
