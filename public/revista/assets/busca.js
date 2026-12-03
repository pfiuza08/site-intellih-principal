(function(){
'use strict';
function rankArticles(articles,query,section,order){
 const normalize=v=>String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
 const stop=new Set(["a","o","as","os","um","uma","uns","umas","de","do","da","dos","das","e","em","no","na","nos","nas","por","para","com","que","como","qual","quais","sobre"]);
 const phrase=normalize(query);
 const all=phrase.split(/\s+/).filter(Boolean);
 const useful=all.filter(t=>!stop.has(t));
 const tokens=[...new Set(useful.length?useful:all)];
 const matches=(field,term)=>field.split(" ").some(word=>word===term||(term.length>=4&&word.startsWith(term)));
 return articles.filter(a=>!section||a.editorias.includes(section)).map(a=>{
   const title=normalize(a.titulo),summary=normalize(a.resumo),topics=normalize([a.rotulo,...a.nomes_editorias].join(" ")),keys=normalize(a.termos);
   let score=0;
   for(const token of tokens){const t=matches(title,token),s=matches(summary,token),p=matches(topics,token),k=matches(keys,token);if(!t&&!s&&!p&&!k)return null;score+=(t?12:0)+(p?6:0)+(s?4:0)+(k?2:0);}
   if(phrase&&tokens.length>1){if((" "+title+" ").includes(" "+phrase+" "))score+=18;if((" "+summary+" ").includes(" "+phrase+" "))score+=6;}
   return {a,score};
 }).filter(Boolean).sort((x,y)=>(order==="recentes"?0:y.score-x.score)||y.a.publicado_em.localeCompare(x.a.publicado_em)||x.a.ordem-y.a.ordem).map(x=>x.a);
}
const form=document.getElementById('revista-search-form'),input=document.getElementById('revista-q'),section=document.getElementById('revista-editoria'),order=document.getElementById('revista-ordem'),status=document.getElementById('revista-search-status'),results=document.getElementById('revista-search-results'),pager=document.getElementById('revista-search-pagination');
if(!form||!input||!section||!order||!status||!results||!pager)return;
const PAGE=12;
let index=null;
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
function state(){
 const p=new URLSearchParams(location.search),ed=p.get('editoria')||'';
 return {q:(p.get('q')||'').slice(0,200),editoria:index?.editorias.some(e=>e.id===ed)?ed:'',ordem:p.get('ordem')==='recentes'?'recentes':'relevancia',page:Math.max(1,Math.min(1000000,parseInt(p.get('pagina'),10)||1))};
}
function url(s,n=1){
 const p=new URLSearchParams();if(s.q.trim())p.set('q',s.q.trim());if(s.editoria)p.set('editoria',s.editoria);if(s.ordem==='recentes')p.set('ordem','recentes');if(n>1)p.set('pagina',String(n));return '/revista/busca'+(p.size?'?'+p.toString():'');
}
function thumb(a){
 const box=el('div','revista-search-thumb');
 if(a.imagem&&(/^https:\/\//.test(a.imagem)||/^\/revista\/assets\//.test(a.imagem))){
   const img=el('img');img.src=a.imagem;img.alt=a.alt||'';img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>{img.remove();box.classList.add('revista-thumb-empty');},{once:true});box.append(img);
 }else box.classList.add('revista-thumb-empty');
 return box;
}
function card(a){
 const link=el('a','revista-search-result');link.href='/revista/artigos/'+a.slug;
 const body=el('div','revista-search-copy');body.append(el('span','eyebrow',a.rotulo||a.nomes_editorias.join(' · ')),el('h3','',a.titulo),el('p','',a.resumo));
 const meta=el('div','revista-search-meta');const date=el('time','',a.publicado_em.split('-').reverse().join('/'));date.dateTime=a.publicado_em;meta.append(date,el('span','','Ler artigo ↗'));body.append(meta);link.append(thumb(a),body);return link;
}
function render(){
 if(!index)return;
 const s=state();input.value=s.q;section.value=s.editoria;order.value=s.ordem;
 const found=rankArticles(index.artigos,s.q,s.editoria,s.ordem),pages=Math.max(1,Math.ceil(found.length/PAGE)),n=Math.min(s.page,pages);
 results.replaceChildren();pager.replaceChildren();results.setAttribute('aria-busy','false');
 status.textContent=found.length+' '+(found.length===1?'artigo encontrado':'artigos encontrados');
 if(!found.length){
   const empty=el('div','revista-search-empty');empty.append(el('h3','','Nenhum artigo encontrado'),el('p','','Tente palavras mais gerais, retire um termo ou selecione todas as editorias.'));const reset=el('a','', 'Ver todo o acervo');reset.href='/revista/busca';empty.append(reset);results.append(empty);pager.hidden=true;return;
 }
 for(const a of found.slice((n-1)*PAGE,n*PAGE))results.append(card(a));
 pager.hidden=pages===1;if(pages===1)return;
 pager.append(el('p','page-summary','Página '+n+' de '+pages+' · '+((n-1)*PAGE+1)+'–'+Math.min(n*PAGE,found.length)+' de '+found.length+' artigos'));
 const links=el('nav','page-links');links.setAttribute('aria-label','Paginação dos resultados');
 const add=(p,label)=>{const a=el('a','',label);a.href=url(s,p);links.append(a);};
 if(n>1)add(n-1,'‹ Anterior');
 const nums=[...new Set([1,pages,n-2,n-1,n,n+1,n+2].filter(p=>p>=1&&p<=pages))].sort((a,b)=>a-b);let last=0;
 for(const p of nums){if(last&&p-last>1)links.append(el('span','page-ellipsis','…'));if(p===n){const current=el('span','page-current',String(p));current.setAttribute('aria-current','page');links.append(current);}else add(p,String(p));last=p;}
 if(n<pages)add(n+1,'Próxima ›');pager.append(links);
}
form.addEventListener('submit',e=>{if(!index)return;e.preventDefault();const s={q:input.value.slice(0,200),editoria:section.value,ordem:order.value};history.pushState(null,'',url(s));render();});
for(const control of [section,order])control.addEventListener('change',()=>{if(!index)return;history.pushState(null,'',url({q:input.value.slice(0,200),editoria:section.value,ordem:order.value}));render();});
pager.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();history.pushState(null,'',a.href);render();results.scrollIntoView({block:'start'});});
window.addEventListener('popstate',render);
input.value=(new URLSearchParams(location.search).get('q')||'').slice(0,200);
fetch('/revista/assets/indice-busca.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Falha ao carregar índice');return r.json();}).then(data=>{
 if(data.versao!==1||!Array.isArray(data.artigos)||!Array.isArray(data.editorias))throw Error('Índice inválido');
 index={...data,artigos:data.artigos.filter(a=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.slug)&&Array.isArray(a.editorias)&&Array.isArray(a.nomes_editorias))};
 for(const e of index.editorias){const opt=el('option','',e.nome);opt.value=e.id;section.append(opt);}
 render();
}).catch(()=>{status.textContent='Não foi possível carregar a busca.';results.setAttribute('aria-busy','false');const box=el('div','revista-search-empty');box.append(el('p','','Atualize a página para tentar novamente ou navegue pelo acervo.'));const link=el('a','','Acessar a Revista');link.href='/revista';box.append(link);results.replaceChildren(box);});
})();
