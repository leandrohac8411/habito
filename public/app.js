import {bibleApi,downloadEdition} from './bible-data.js';
import {createCloud,configured,enableApple} from './cloud-sync.js';
import {importGuest} from './sync-model.js';
import {renderShareCard,toBlob,TEMPLATE_NAMES,FONT_OPTIONS,PALETTES} from './share-card.js';
import {icons} from './icons.js';
import * as devo from './devotional.js';
const root=document.querySelector('#app'),phone=root.querySelector('.phone'),main=root.querySelector('main'),dock=root.querySelector('.dock'),sheet=root.querySelector('.sheet'),selection=root.querySelector('.selection'),header=root.querySelector('header');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function ico(name){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(icons[name]||[]).map(([tag,attrs])=>'<'+tag+' '+Object.entries(attrs).map(([k,v])=>k+'="'+esc(v)+'"').join(' ')+'/>').join('')+'</svg>'}
const STORE='habito-novo-v1';
// Notas de estudo (texto próprio, em public/study/v1/study.json), carregadas uma vez.
let studyData={},bookIntros={};const studyReady=Promise.all([fetch('/study/v1/study.json').then(r=>r.ok?r.json():{}).then(d=>{studyData=d}),fetch('/study/v1/books.json').then(r=>r.ok?r.json():{}).then(d=>{bookIntros=d})]).catch(()=>{});
// Fundos do leitor: cor sólida ou foto do próprio projeto (com escurecimento para o texto).
const BG_OPTIONS=[
 {id:'',label:'Padrão'},
 {id:'white',label:'Branco',bg:'#ffffff',fg:'#1d2024',soft:'#6b7075',line:'#e4e6e9',card:'#f3f4f6',accent:'#22415c'},
 {id:'ink',label:'Grafite',bg:'#1f252b',fg:'#f3eee4',soft:'#a7abb0',line:'#38404a',card:'#2a3139',accent:'#e2d5be'},
 {id:'nuvens',label:'Nuvens',img:'/assets/fundos/nuvens-rosa.jpg',thumb:'/assets/fundos/nuvens-rosa-mini.jpg',dim:.22,fg:'#fff',soft:'#f1ecea',line:'#ffffff45',card:'#ffffff24',accent:'#fff'},
 {id:'lua',label:'Lua',img:'/assets/fundos/ceu-lua.jpg',thumb:'/assets/fundos/ceu-lua-mini.jpg',dim:.12,fg:'#fff',soft:'#f1ecea',line:'#ffffff45',card:'#ffffff24',accent:'#fff'},
 {id:'lilas',label:'Lilás',img:'/assets/fundos/ceu-lilas.jpg',thumb:'/assets/fundos/ceu-lilas-mini.jpg',dim:.22,fg:'#fff',soft:'#f1ecea',line:'#ffffff45',card:'#ffffff24',accent:'#fff'},
 {id:'cerejeira',label:'Cerejeira',img:'/assets/fundos/cerejeira.jpg',thumb:'/assets/fundos/cerejeira-mini.jpg',dim:.26,fg:'#fff',soft:'#f1ecea',line:'#ffffff45',card:'#ffffff24',accent:'#fff'},
 {id:'campo',label:'Campo',img:'/assets/fundos/campo.jpg',thumb:'/assets/fundos/campo-mini.jpg',dim:.3,fg:'#fff',soft:'#f1ecea',line:'#ffffff45',card:'#ffffff24',accent:'#fff'},
 {id:'montanha',label:'Montanha',img:'/assets/fundos/montanha.jpg',thumb:'/assets/fundos/montanha-mini.jpg',dim:.3,fg:'#fff',soft:'#f1ecea',line:'#ffffff45',card:'#ffffff24',accent:'#fff'},
 {id:'marazul',label:'Mar azul',img:'/assets/fundos/mar-azul.jpg',thumb:'/assets/fundos/mar-azul-mini.jpg',dim:0.12,fg:'#fff',soft:'#f1ecea',line:'#ffffff45',card:'#ffffff24',accent:'#fff'},
 {id:'marescuro',label:'Ondas',img:'/assets/fundos/mar-escuro.jpg',thumb:'/assets/fundos/mar-escuro-mini.jpg',dim:0.12,fg:'#fff',soft:'#f1ecea',line:'#ffffff45',card:'#ffffff24',accent:'#fff'},
 {id:'estrelas',label:'Estrelas',img:'/assets/fundos/estrelas.jpg',thumb:'/assets/fundos/estrelas-mini.jpg',dim:0.12,fg:'#fff',soft:'#f1ecea',line:'#ffffff45',card:'#ffffff24',accent:'#fff'},
 {id:'rosas',label:'Rosas',img:'/assets/fundos/rosas.jpg',thumb:'/assets/fundos/rosas-mini.jpg',dim:0.12,fg:'#fff',soft:'#f1ecea',line:'#ffffff45',card:'#ffffff24',accent:'#fff'},
 {id:'coast',label:'Mar',img:'/assets/coast.jpg',fg:'#f6f1e8',soft:'#dcd6ca',line:'#ffffff38',card:'#ffffff1f',accent:'#f0d9a8'},
 {id:'wheat',label:'Trigo',img:'/assets/wheat.jpg',fg:'#f6f1e8',soft:'#dcd6ca',line:'#ffffff38',card:'#ffffff1f',accent:'#f0d9a8'}
];
const defaults={edition:'BL',theme:'light',readerTheme:'light',readerBg:'',size:22,font:'serif',extras:false,read:{},resume:{},annotations:{},reader:{},colors:[['Amarelo','#f5d16e'],['Pêssego','#efa38c'],['Rosa','#eda7b5'],['Verde','#a9d3a5'],['Azul','#99bedf'],['Lilás','#c1addd']],goal:10,showStudy:true};
let activeUid=null;
const localKey=uid=>uid?STORE+':'+uid:STORE;
function getLocal(uid){try{return {...structuredClone(defaults),...JSON.parse(localStorage.getItem(localKey(uid))||'{}')}}catch{return structuredClone(defaults)}}
let state=getLocal(null);
function saveLocal(){try{localStorage.setItem(localKey(activeUid),JSON.stringify(state))}catch{toast('O navegador não conseguiu salvar as alterações.')}}
function persist(){saveLocal();cloud.queue(state)}
const cloud=createCloud({defaults,getLocal,onAccount:async(u,s)=>{activeUid=u?.uid||null;state=s;await loadBooks();await go(nav==='settings'?'settings':'feed')},onState:async s=>{const changed=state.edition!==s.edition;state=s;saveLocal();if(changed){await loadBooks();await go(nav)}else if(sheet.hidden&&nav!=='search')renderPage(true)},onStatus:s=>{const el=document.querySelector('#sync-status');if(el)el.textContent=s}});
let editions=[],books=[],nav='feed',previous='feed',book='GEN',chapter=1,focus=false,selected=[],feedRows=[],feedGroups=[],feedEdition='',cursor=0,more=true,loading=false,readerRows=[],searchRows=[],query='',searchTimer,savedTab='marks',apiMode='',renderEpoch=0,feedObserver;
let currentEdition=()=>editions.find(t=>t.code===state.edition);
let bookName=(code)=>books.find(b=>b.code===code)?.name||code;
let key=(v,ed=state.edition)=>[ed,v.book,v.chapter,v.verse_start].join(':');
let reference=(v)=>bookName(v.book)+' '+v.chapter+':'+v.verse_start+(v.verse_end!==v.verse_start?'–'+v.verse_end:'');
let readSet=()=>state.read[state.edition]??={};
let annotation=(v,ed=state.edition)=>state.annotations[key(v,ed)];
let total=()=>books.filter(b=>state.extras||b.section!=='EXTRA').reduce((a,b)=>a+Number(b.rows),0);
let readCount=()=>Object.values(readSet()).filter(v=>!v.extra||state.extras).length;
function toast(text){let el=document.createElement('div');el.textContent=text;el.setAttribute('role','status');el.style.cssText='position:absolute;bottom:95px;left:22px;right:22px;padding:11px;border-radius:10px;background:#222;color:white;font-size:12px;text-align:center;z-index:50';phone.append(el);setTimeout(()=>el.remove(),2600)}
const api=bibleApi;
async function init(){try{const r=await api('translations');editions=r.translations;apiMode=r.storage;if(!editions.some(e=>e.code===state.edition))state.edition='BL';await loadBooks();await go('feed');cloud.start()}catch(e){header.innerHTML='<div class="header-title">Hábito Novo</div>';main.innerHTML='<div class="error-box">'+esc(e.message)+'<br>Conecte-se à internet e recarregue a página.</div>'}}
async function loadBooks(){books=(await api('books',{edition:state.edition})).books;const r=state.reader[state.edition];book=books.some(b=>b.code===r?.book)?r.book:books[0].code;chapter=r?.chapter||1}
function applyReaderBg(){const s=phone.style,props=['--bg','--fg','--soft','--line','--card','--accent','background-image','background-color','background-size','background-position'];
 const o=BG_OPTIONS.find(x=>x.id===state.readerBg);
 if((nav!=='bible'&&nav!=='feed')||!o||!o.id){props.forEach(p=>s.removeProperty(p));phone.classList.remove('bg-image');return}
 phone.classList.toggle('bg-image',!!o.img);
 if(o.img){s.setProperty('background-image','linear-gradient('+(o.dim?'rgba(8,14,20,'+o.dim+'),rgba(8,14,20,'+o.dim+')':'rgba(8,14,20,.42),rgba(8,14,20,.6)')+'),url("'+o.img+'")');s.setProperty('background-size','cover');s.setProperty('background-position','center bottom');s.setProperty('--bg','#1b2026')}
 else{s.setProperty('background-color',o.bg);s.setProperty('--bg',o.bg)}
 s.setProperty('--fg',o.fg);s.setProperty('--soft',o.soft);s.setProperty('--line',o.line);s.setProperty('--card',o.card);s.setProperty('--accent',o.accent)}
function renderChrome(){phone.className='phone '+(nav==='bible'?state.readerTheme+' reader-mode'+(focus?' focus-mode':''):state.theme);if(nav==='feed'){phone.classList.add('feed-mode');if(main.scrollTop>20)phone.classList.add('compact')}applyReaderBg();main.classList.toggle('devo-screen',nav==='devocional');
 const names={feed:'hábito novo',explore:'Explorar',search:'Pesquisar',bible:'Bíblia',saved:'Salvos',profile:'Perfil',settings:'Ajustes',devocional:'Devocional'};
 if(nav==='bible'){header.innerHTML='<button class="reader-top-name" data-act="pick">'+esc(bookName(book)+' '+chapter)+ico('chevron-down')+'</button><button class="translation-pill" data-act="translations" aria-label="Escolher tradução">'+esc(state.edition)+'</button><button class="header-icon" data-act="readerprefs" aria-label="Ajustes de leitura">Aa</button><button class="header-icon" data-act="focus" aria-label="Modo imersivo">'+ico('maximize-2')+'</button>'}
 else header.innerHTML=(['search','settings','devocional'].includes(nav)?'<button class="header-icon" data-act="back" aria-label="Voltar">'+ico('chevron-left')+'</button>':'')+'<div class="header-title">'+(nav==='feed'?'<button class="feed-where" id="feed-where" data-act="pick">'+esc(feedWhere())+ico('chevron-down')+'</button>':names[nav])+'</div>'+(nav==='feed'?'<button class="header-icon" data-act="bg-sheet" aria-label="Personalizar">'+ico('palette')+'</button>':'')+(nav!=='search'?'<button class="header-icon" data-nav="search" aria-label="Pesquisar">'+ico('search')+'</button>':'')+(nav!=='settings'?'<button class="header-icon" data-nav="settings" aria-label="Ajustes">'+ico('settings-2')+'</button>':'');
 dock.innerHTML=[['feed','house','Feed'],['explore','compass','Explorar'],['bible','book-open','Bíblia'],['saved','bookmark','Salvos'],['profile','user-round','Perfil']].map(([n,i,t])=>'<button data-nav="'+n+'" class="'+(n===(nav==='search'||nav==='devocional'?'explore':nav==='settings'?'profile':nav)?'active':'')+'">'+ico(i)+t+'</button>').join('');
 root.querySelector('.focus-toggle').innerHTML=ico('minimize-2');sheet.querySelector('[data-act=close]').innerHTML=ico('x');renderSelection();
}
function closeSheet(){sheet.hidden=true}
function openSheet(title,html){sheet.querySelector('.sheet-head span').textContent=title;sheet.querySelector('.sheet-text').innerHTML=html;sheet.hidden=false}
function line(icon,title,sub,act,id=''){return '<button class="line" data-act="'+act+'" data-id="'+esc(id)+'"><span class="leadicon">'+ico(icon)+'</span><span class="linetext"><strong>'+esc(title)+'</strong>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</span>'+ico('chevron-right')+'</button>'}
function credit(ed=state.edition){const t=editions.find(x=>x.code===ed);if(!t)return'';return '<details class="credit-link"><summary>'+esc(t.code+' · '+t.license)+' · créditos</summary><p>'+esc(t.credit)+'</p><p><a href="'+esc(t.license_url)+'" target="_blank" rel="noopener noreferrer">Licença / edição de origem</a> · <a href="'+esc(t.source_page)+'" target="_blank" rel="noopener noreferrer">Fonte</a></p></details>'}
async function go(next){const token=++renderEpoch;feedObserver?.disconnect();if(next==='search'||next==='settings'||next==='devocional'){if(nav!==next)previous=nav}if(nav!==next){focus=false;selected=[]}nav=next;closeSheet();renderChrome();main.scrollTop=0;
 if(next==='feed'){feedRows=[];feedGroups=[];feedEdition=state.edition;cursor=state.resume[state.edition]||0;more=true;loading=false;main.innerHTML='<div class="loader">Carregando passagens…</div>';await loadFeed(token);return}
 if(next==='devocional'){main.innerHTML='<div class="loader">Carregando…</div>';await paintDevo(token);return}
 if(next==='bible'){main.innerHTML='<div class="loader">Carregando capítulo…</div>';await loadChapter(token);return}
 renderPage();
}
function renderPage(keep=false){let y=main.scrollTop;renderChrome();const map={devocional:()=>'<div class="loader">Carregando…</div>',feed:feedPage,bible:biblePage,explore:explorePage,search:searchPage,saved:savedPage,profile:profilePage,settings:settingsPage};main.innerHTML=map[nav]();if(nav==='devocional')paintDevo();if(nav==='search'){main.querySelector('.query').value=query;renderResults()}main.scrollTop=keep?y:0;if(nav==='feed'){observeFeed();observeReads()}renderSelection();updateRail()}
function fail(e){main.innerHTML='<div class="error-box">'+esc(e.message)+'<button class="primary" data-act="retry">Tentar novamente</button></div>'}
async function loadFeed(token=renderEpoch){if(loading||!more)return;loading=true;try{const r=await api('feed',{edition:state.edition,after:cursor,limit:60,extras:state.extras?1:0});await studyReady;if(token!==renderEpoch)return;feedRows.push(...r.verses);feedGroups.push(...groupRows(r.verses));cursor=r.cursor;let next=state.resume[state.edition]||0;for(const v of feedRows){if(v.position<=next)continue;if(!readSet()[key(v)])break;next=v.position}if(next!==(state.resume[state.edition]||0)){state.resume[state.edition]=next;persist()}more=r.more;renderPage(true)}catch(e){if(token===renderEpoch){if(!feedRows.length)fail(e);else toast(e.message)}}finally{if(token===renderEpoch)loading=false}}
function groupRows(rows){const groups=[];let g=[];for(const v of rows){if(g.length&&(v.book!==g[0].book||v.chapter!==g[0].chapter||g.length>=4||g.reduce((n,x)=>n+x.text.length,0)+v.text.length>500||g[0].position===1)){groups.push(g);g=[]}g.push(v)}if(g.length)groups.push(g);return groups}
const contexts={'GEN:1':'O capítulo apresenta o relato da criação, da luz à organização da terra. Leia os trechos seguintes para acompanhar a sequência.','GEN:2':'A narrativa apresenta o jardim do Éden e a criação do ser humano.','GEN:3':'O relato aborda a desobediência humana e suas consequências.','PSA:23':'O salmo utiliza a imagem do pastor para expressar confiança no cuidado de Deus.','LUK:19':'O capítulo inclui o encontro de Jesus com Zaqueu.','1CO:13':'Paulo trata da importância do amor na vida cristã.'}
function groupRef(g){let a=g[0],b=g.at(-1);return bookName(a.book)+' '+a.chapter+':'+a.verse_start+(b.verse_end!==a.verse_start?'–'+b.verse_end:'')}
function verseHtml(v,number=true){const a=annotation(v);return (number?'<sup>'+v.verse_start+(v.verse_end!==v.verse_start?'–'+v.verse_end:'')+'</sup> ':'')+(v.text===''?'<span class="verse-missing">[Referência sem texto nesta edição]</span>':'<span class="highlight" '+(a?.color?'style="background:'+esc(a.color)+'55"':'')+'>'+esc(v.text)+'</span>')}
// Introdução do capítulo no feed: só aparece no primeiro grupo do capítulo.
function feedIntro(first){const s=studyData[first.book+':'+first.chapter];if(!s?.intro||first.verse_start!==1)return'';return studyCard('intro','Antes de começar','',s.intro)}
// Fotos de início de livro (primeiro versículo do capítulo 1). Cada livro recebe uma foto pela ordem canônica.
const PHOTOS=['/assets/coast.jpg','/assets/wheat.jpg',...Array.from({length:15},(_,i)=>'/assets/capitulos/'+String(i+1).padStart(2,'0')+'.jpg')];
// Introdução curta do livro, antes do primeiro trecho de cada livro.
function bookIntroHtml(first){const bi=bookIntros[first.book];return(first.chapter===1&&first.verse_start===1&&state.showStudy&&bi)?studyCard('intro','Sobre o livro',bi.title,bi.intro):''}
function feedCard(g){const first=g[0],id=first.position,all=g.every(v=>readSet()[key(v)]),photo=first.verse_start===1&&first.chapter===1,photoPick=PHOTOS[((books.find(b=>b.code===first.book)?.canon_order||1)-1)%PHOTOS.length];
 const body=g.map((v,i)=>'<section class="vscreen" data-vs="'+v.position+'"><div class="verse-art">'+verseHtml(v,false)+'</div><div class="vref">— '+esc(reference(v))+'</div>'+'</section>').join('');
 return '<article data-group="'+id+'">'+(photo?'<div class="bookcover" style="background-image:linear-gradient(0deg,#06131fc2,#07162520 90%),url(\''+photoPick+'\')"><span>'+esc(bookName(first.book))+'</span></div>':'')+bookIntroHtml(first)+'<div class="textpost">'+body+'</div></article>'
}
function feedPage(){const n=readCount(),t=total(),percent=t?n/t*100:0;return '<div class="readingtop"><div class="progress-label"><button data-act="translations">'+esc(state.edition)+' '+ico('chevron-down')+'</button><small>Sua jornada · '+n.toLocaleString('pt-BR')+' / '+t.toLocaleString('pt-BR')+' versículos lidos</small></div><div class="track" style="margin:9px 0 0"><div style="width:'+percent+'%"></div></div>'+credit()+'</div>'+feedGroups.map(feedCard).join('')+(more?'<button class="feed-load" data-act="load-more" id="feed-more">Carregar próximos trechos</button>':'<div class="empty">Você chegou ao fim desta edição. '+(n===t?'Leitura concluída!':'Consulte sua jornada no Perfil.')+'</div>') }
function observeFeed(){feedObserver?.disconnect();const b=main.querySelector('#feed-more');if(b&&'IntersectionObserver'in window){feedObserver=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)&&!loading)loadFeed()},{root:main,rootMargin:'250px'});feedObserver.observe(b)}}
// Barra lateral do feed: livro atual, um traço por capítulo (aceso se há leitura registrada) e o % do livro.
const rail=document.createElement('aside');rail.className='feed-rail';rail.hidden=true;phone.append(rail);
function readCounts(){const byChapter={},byBook={};for(const k of Object.keys(readSet())){const [,bk,ch]=k.split(':');byChapter[bk+':'+ch]=(byChapter[bk+':'+ch]||0)+1;byBook[bk]=(byBook[bk]||0)+1}return {byChapter,byBook}}
const pct=(n,t)=>t?(n/t*100).toLocaleString('pt-BR',{maximumFractionDigits:2})+'%':'0%';
// Feed: um versículo por tela. A barra lateral mostra os versículos do capítulo; o Explicar vale para o versículo em vista.
let curVerse=null;
const explainPill=document.createElement('button');explainPill.className='explain-pill';explainPill.dataset.act='explain-verse';explainPill.hidden=true;explainPill.innerHTML=ico('lightbulb')+'Explicar';phone.append(explainPill);
// Ações do versículo na tela: coluna no canto inferior esquerdo, como na referência.
const feedActions=document.createElement('div');feedActions.className='feed-actions';feedActions.hidden=true;phone.append(feedActions);
// Capítulo completo para a barra do feed (a Bíblia já usa o mesmo endpoint). Enquanto carrega, usa só os versículos do feed.
const chapCache=new Map(),chapPending=new Set();
function chapterFor(v){const k=state.edition+':'+v.book+':'+v.chapter;if(chapCache.has(k))return chapCache.get(k);
 if(!chapPending.has(k)){chapPending.add(k);api('chapter',{edition:state.edition,book:v.book,chapter:v.chapter}).then(r=>{chapCache.set(k,r.verses);chapPending.delete(k);updateRail()}).catch(()=>chapPending.delete(k))}
 return null}
function updateRail(){
 const hide=()=>{rail.hidden=true;explainPill.hidden=true;feedActions.hidden=true;curVerse=null};
 if(nav!=='feed'||!feedRows.length){hide();return}
 const probe=main.getBoundingClientRect().top+main.clientHeight*0.5;let cur=null;
 for(const s of main.querySelectorAll('.vscreen')){if(s.getBoundingClientRect().top<=probe)cur=s}
 curVerse=cur?feedRows.find(v=>v.position===+cur.dataset.vs)||null:null;
 if(!curVerse){hide();return}
 const chap=chapterFor(curVerse)||feedRows.filter(v=>v.book===curVerse.book&&v.chapter===curVerse.chapter);
 const done=chap.map(v=>readSet()[key(v)]?1:0).join('');
 const sig=curVerse.book+':'+curVerse.chapter+':'+chap.length+':'+done;
 if(rail.dataset.sig!==sig){
  rail.innerHTML='<div class="ticks">'+chap.map((v,i)=>'<i class="'+(done[i]==='1'?'on':'')+'"></i>').join('')+'<span class="rail-num rail-first"></span><span class="rail-num rail-last"></span><span class="rail-num rail-cur"></span></div>';
  rail.dataset.sig=sig;
 }
 rail.hidden=false;
 const ticksEl=rail.querySelector('.ticks'),ticks=ticksEl.querySelectorAll('i');
 ticks.forEach(t=>t.classList.remove('cur'));
 const idx=chap.findIndex(v=>v.position===curVerse.position),tk=ticks[idx];
 const first=ticks[0],last=ticks[ticks.length-1];
 const place=(sel,el,pos,num)=>{const s=ticksEl.querySelector(sel);if(!s||!el)return;s.textContent=num;s.style.top=pos+'px'};
 place('.rail-first',first,first.offsetTop+first.offsetHeight/2,chap[0].verse_start);
 place('.rail-last',last,last.offsetTop+last.offsetHeight/2,chap.at(-1).verse_start);
 if(tk){tk.classList.add('cur');ticksEl.querySelector('.rail-cur').textContent=curVerse.verse_start;ticksEl.querySelector('.rail-cur').style.top=(tk.offsetTop+tk.offsetHeight/2)+'px'}
 ticksEl.querySelector('.rail-first').hidden=idx===0;ticksEl.querySelector('.rail-last').hidden=idx===ticks.length-1;
 explainPill.hidden=false;
 const where=document.getElementById('feed-where');if(where){where.innerHTML=esc(bookName(curVerse.book)+' '+curVerse.chapter)+ico('chevron-down')}
 const a=annotation(curVerse),asig=curVerse.position+':'+(a?.favorite?1:0)+(a?.note?1:0);
 if(feedActions.dataset.sig!==asig){const b=(act,icon,label,on)=>'<button class="'+(on?'on':'')+'" data-act="'+act+'" data-id="'+curVerse.position+'" aria-label="'+label+'">'+ico(icon)+'</button>';
  feedActions.innerHTML=b('favorite-position','heart','Salvar',a?.favorite)+b('note','message-circle','Anotar',a?.note)+b('share-verse','send','Compartilhar');feedActions.dataset.sig=asig}
 feedActions.hidden=false;
}
// Nome do livro e capítulo no topo do feed (como na referência), atualizado ao rolar.
function feedWhere(){const f=curVerse||feedRows[0];return f?bookName(f.book)+' '+f.chapter:''}
main.addEventListener('scroll',updateRail,{passive:true});
// Altura útil da área de leitura: cada versículo do feed ocupa a tela inteira, sem vizinho à vista.
new ResizeObserver(()=>document.documentElement.style.setProperty('--feed-h',main.clientHeight+'px')).observe(main);
// Lista de livros com progresso por livro (perfil).
const BOOK_GROUPS=[['OT','Antigo Testamento'],['NT','Novo Testamento'],['EXTRA','Livros adicionais']];
function booksHtml(){const {byBook}=readCounts();return BOOK_GROUPS.filter(([s])=>s!=='EXTRA'||state.extras).map(([s,title])=>{const list=books.filter(b=>b.section===s);if(!list.length)return'';return '<div class="sectiontitle">'+title+'</div>'+list.map(b=>{const n=byBook[b.code]||0,done=n>=b.rows;return '<button class="line" data-act="book-open" data-id="'+esc(b.code)+'"><span class="linetext"><strong>'+esc(b.name)+'</strong><small>'+b.chapters+' capítulos</small></span><span class="bk-pct">'+(done?'✓':pct(n,b.rows))+'</span></button>'}).join('')}).join('')}
// Leitura automática: o grupo conta como lido depois de ficar visível por um tempo proporcional ao texto.
const readTimers=new Map(),suppressed=new Set();let readObs;
const dwellMs=g=>Math.min(12000,Math.max(2000,1500+g.reduce((n,v)=>n+v.text.length,0)*10));
function readmarkHtml(id){return '<button class="readmark" data-act="read-group" data-id="'+id+'" aria-label="Desfazer leitura registrada">'+ico('check')+'Lido · desfazer</button>'}
function paintFeedRead(){const n=readCount(),t=total(),el=main.querySelector('.progress-label small'),bar=main.querySelector('.readingtop .track div');if(el)el.textContent='Sua jornada · '+n.toLocaleString('pt-BR')+' / '+t.toLocaleString('pt-BR')+' versículos lidos';if(bar)bar.style.width=(t?n/t*100:0)+'%'}
// Marca sem re-renderizar o feed, para não interromper a rolagem.
function markReadSilently(rows){const set=readSet(),now=new Date().toISOString();for(const v of rows){const k=key(v);if(!set[k])set[k]={position:v.position,extra:books.find(b=>b.code===v.book)?.section==='EXTRA',at:now}}
 let start=state.resume[state.edition]||0;for(const v of (feedEdition===state.edition?feedRows:[])){if(v.position<=start)continue;if(!set[key(v)])break;start=v.position}
 state.resume[state.edition]=start;persist();paintFeedRead();updateRail()}
function autoRead(a){const id=+a.dataset.group,g=findGroup(id);if(!g||suppressed.has(id)||g.every(v=>readSet()[key(v)]))return;markReadSilently(g)}
function observeReads(){readTimers.forEach(clearTimeout);readTimers.clear();readObs?.disconnect();if(!('IntersectionObserver' in window))return;
 readObs=new IntersectionObserver(es=>{for(const e of es){const a=e.target,id=+a.dataset.group;if(e.isIntersecting){if(readTimers.has(a))continue;const g=findGroup(id);if(!g)continue;readTimers.set(a,setTimeout(()=>{readTimers.delete(a);autoRead(a)},dwellMs(g)))}else{clearTimeout(readTimers.get(a));readTimers.delete(a);suppressed.delete(id)}}},{root:main});
 main.querySelectorAll('article[data-group]').forEach(a=>readObs.observe(a))}
document.addEventListener('visibilitychange',()=>{if(document.hidden){readTimers.forEach(clearTimeout);readTimers.clear()}else if(nav==='feed')observeReads()});
function findGroup(id){return feedGroups.find(g=>g[0].position===id)}
function toggleRead(rows){const set=readSet(),all=rows.every(v=>set[key(v)]);for(const v of rows){const k=key(v);if(all)delete set[k];else set[k]={position:v.position,extra:books.find(b=>b.code===v.book)?.section==='EXTRA',at:new Date().toISOString()}}
 // Advance only across an uninterrupted sequence of loaded, read records.
 if(all){const prior=state.resume[state.edition]||0;if(rows[0].position<=prior)state.resume[state.edition]=Math.max(0,rows[0].position-1)}
 else{let start=state.resume[state.edition]||0;for(const v of (feedEdition===state.edition?feedRows:[])){if(v.position<=start)continue;if(!set[key(v)])break;start=v.position}state.resume[state.edition]=start}
 persist();renderPage(true)}
let targetVerse=0;
async function loadChapter(token=renderEpoch){try{const r=await api('chapter',{edition:state.edition,book,chapter});await studyReady;if(token!==renderEpoch)return;readerRows=r.verses;selected=[];state.reader[state.edition]={book,chapter};persist();renderPage();if(targetVerse){main.querySelector('[data-verse="'+targetVerse+'"]')?.scrollIntoView({block:'start'});targetVerse=0}}catch(e){if(token===renderEpoch)fail(e)}}
async function openVerse(v,ed=state.edition){if(ed!==state.edition){state.edition=ed;persist();await loadBooks()}book=v.book;chapter=v.chapter;targetVerse=v.verse_start;await go('bible')}
const studyCard=(kind,label,title,text)=>'<aside class="study-card '+kind+'"><span class="study-label">'+esc(label)+'</span>'+(title?'<strong>'+esc(title)+'</strong>':'')+String(text).split(/\n\n+/).map(p=>'<p>'+esc(p)+'</p>').join('')+'</aside>';
function studyBlock(b,c,kind){const s=studyData[b+':'+c];if(!s)return'';if(kind==='intro')return s.intro?studyCard('intro','Antes de começar','',s.intro):'';if(kind==='curiosity')return s.curiosity?studyCard('curiosity','Curiosidade',s.curiosity.title,s.curiosity.text):'';return''}
function studyNotes(b,c,verse){const s=studyData[b+':'+c];return(s?.notes||[]).filter(n=>n.verse===verse).map(n=>studyCard('note','Destaque',n.title,n.text)).join('')}
function biblePage(){const b=books.find(x=>x.code===book),idx=books.findIndex(x=>x.code===book);return '<div class="reader-page"><div class="eyebrow">'+esc(state.edition)+'</div><div class="chapter-heading">'+esc(bookName(book)+' '+chapter)+'</div>'+(state.showStudy?studyBlock(book,chapter,'intro'):'')+readerRows.map(v=>{const a=annotation(v);return '<button class="verse-line '+(selected.some(s=>s.position===v.position)?'selected ':'')+(state.font==='sans'?'sans':'')+'" data-act="select" data-id="'+v.position+'" data-verse="'+v.verse_start+'" style="--readerSize:'+state.size+'px">'+verseHtml(v)+'</button>'+(a?.note?'<button class="note-inline" data-act="note" data-id="'+v.position+'">'+ico('notebook-pen')+esc(a.note)+'</button>':'')+(state.showStudy?studyNotes(book,chapter,v.verse_start):'')}).join('')+(state.showStudy?studyBlock(book,chapter,'curiosity'):'')+credit()+'<button class="readbtn reader-done" data-act="read-chapter">'+ico('check')+(readerRows.every(v=>readSet()[key(v)])?'Capítulo lido':'Marcar capítulo como lido')+'</button><div class="reader-nav"><button data-act="prev-chapter" '+(idx===0&&chapter===1?'disabled':'')+'>'+ico('chevron-left')+'Anterior</button><button data-act="next-chapter" '+(idx===books.length-1&&chapter===b?.chapters?'disabled':'')+'>Próximo'+ico('chevron-right')+'</button></div></div>'}
const sortedSel=()=>[...selected].sort((x,y)=>x.position-y.position);
function renderSelection(){selection.hidden=!selected.length||nav!=='bible';dock.style.display=selection.hidden&&!(nav==='bible'&&focus)?'flex':'none';main.style.paddingBottom=selection.hidden?(nav==='bible'&&focus?'24px':'108px'):'190px';if(selection.hidden)return;const a=selected.length===1?annotation(selected[0]):undefined;selection.innerHTML='<div class="selection-head"><span>'+esc(labelFor(sortedSel()))+'</span><button data-act="deselect" aria-label="Fechar seleção">'+ico('x')+'</button></div><div class="swatches">'+state.colors.map(([n,c])=>'<button class="swatch" data-color="'+esc(c)+'" aria-label="'+esc(n)+'" style="background:'+esc(c)+'">'+(a?.color===c?ico('check'):'')+'</button>').join('')+'</div><div class="sel-tools">'+(selected.length===1?'<button data-act="note" data-id="'+selected[0].position+'">'+ico('notebook-pen')+' Nota</button>':'')+'<button data-act="favorite-selected">'+ico('bookmark')+' '+(a?.favorite?'Salvo':'Salvar')+'</button><button data-act="clear-highlight">'+ico('eraser')+' Limpar</button><button data-act="assist-selected">'+ico('sparkles')+' Assistente</button><button data-act="share-selected">'+ico('send')+' Enviar</button></div>'}
function updateAnnotation(v,patch){const k=key(v);const a={...state.annotations[k],edition:state.edition,verse:v,name:bookName(v.book),...patch};if(!a.color&&!a.note&&!a.favorite)delete state.annotations[k];else state.annotations[k]=a;persist();renderPage(true)}
function note(v){openSheet('Nota · '+reference(v),'<div class="note-reference">'+esc(v.text)+'</div><label>Sua reflexão</label><textarea class="note-box" id="note-value" maxlength="4000" placeholder="Escreva sua reflexão...">'+esc(annotation(v)?.note||'')+'</textarea><button class="primary" data-act="save-note" data-id="'+v.position+'">Salvar nota</button>')}
const topics=[{name:'Paz e ansiedade',term:'ansiedade',refs:['Filipenses 4:6–7','Mateus 6:25–34','1 Pedro 5:7']},{name:'Gratidão',term:'gratidão',refs:['1 Tessalonicenses 5:18','Salmos 100']},{name:'Família',term:'família',refs:['Efésios 6:1–4','1 Coríntios 13']},{name:'Perdão',term:'perdão',refs:['Efésios 4:32','Mateus 6:14–15']},{name:'Histórias bíblicas',term:'histórias',refs:['Gênesis 1','1 Samuel 17','Lucas 19:1–10']},{name:'Devocionais',term:'devocional',refs:['Salmos 23','Salmos 46','Mateus 6:25–34']},{name:'Fé e esperança',term:'fé',refs:['Hebreus 11:1','Romanos 15:13','Salmos 23']},{name:'Zaqueu',term:'subiu na árvore',refs:['Lucas 19:1–10']}];
// Estudos com notas próprias (public/study/v1/study.json), na ordem escolhida aqui.
const studyPicks=['GEN:1','PSA:23','LUK:19','JHN:1'];
function studyLines(){return studyPicks.filter(k=>studyData[k]).map(k=>{const [code,ch]=k.split(':');const ref=bookName(code)+' '+ch;const title=studyData[k].notes?.[0]?.title||ref;return line('book-open',title,ref,'ref-search',ref)}).join('')}
function explorePage(){return '<div class="content"><button class="searchbar" data-nav="search">'+ico('search')+' Pesquise um tema ou passagem</button><div class="sectiontitle">Explore por tema</div><div class="photo-grid"><button class="tile sea" data-term="ansiedade">Paz e ansiedade</button><button class="tile wheat" data-term="gratidão">Gratidão</button><button class="tile book" data-act="devo-home">Devocionais</button><button class="tile story" data-term="histórias">Histórias<br>bíblicas</button></div><div class="sectiontitle">Assuntos</div><div class="chips">'+topics.slice(2,7).filter(t=>t.term!=='devocional').map(t=>'<button data-term="'+esc(t.term)+'">'+esc(t.name)+'</button>').join('')+'</div><div class="sectiontitle">Estude as Escrituras</div>'+studyLines()+'</div>'}
function norm(s){return s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase()}
function searchPage(){return '<div class="content"><div class="searchbar">'+ico('search')+'<input class="query" placeholder="Tema, versículo ou pergunta" aria-label="Pesquisar na Bíblia"><button data-act="clear-search" aria-label="Limpar">'+ico('x')+'</button></div><div class="chips">'+['Homem que subiu na árvore','Ansiedade','Salmos 23','João 3:16'].map(t=>'<button data-term="'+esc(t)+'">'+esc(t)+'</button>').join('')+'</div><div class="results"></div></div>'}
let resultTab='text';
const refRow=(label,sub,act,id)=>'<button class="ref-row" data-act="'+act+'" data-id="'+esc(id)+'"><span><strong>'+esc(label)+'</strong><small>'+esc(sub)+'</small></span>'+ico('chevron-right')+'</button>';
const verseRow=(v,i)=>'<div class="hit"><button class="hit-main" data-act="search-hit" data-id="'+i+'"><span class="hit-ref">'+esc(reference(v)+' · '+state.edition)+'</span><span class="hit-text">'+esc(v.text.slice(0,180))+(v.text.length>180?'…':'')+'</span></button><button class="hit-share" data-act="search-share" data-id="'+i+'" aria-label="Gerar imagem">'+ico('send')+'</button></div>';
function renderResults(){const el=main.querySelector('.results');if(!el)return;const q=norm(query);const match=topics.filter(t=>q&&(q.includes(norm(t.term))||q===norm(t.name)));
 let h='';
 if(match.length)h+='<div class="result-label">Referências por contexto</div>'+match.flatMap(t=>t.refs.map(r=>refRow(r,t.name,'ref-search',r))).join('');
 if(!query){h+='<div class="result-label">Sugestões</div>'+refRow('Gênesis 1','A criação','ref-search','Gênesis 1');el.innerHTML=h;return}
 h+='<div class="seg result-tabs">'+[['text','Texto'],['images','Imagens']].map(([k,t])=>'<button data-result-tab="'+k+'" class="'+(resultTab===k?'on':'')+'">'+t+'</button>').join('')+'</div>';
 if(!searchRows.length)h+='<div class="empty">Nenhum resultado textual.</div>';
 else if(resultTab==='text')h+=searchRows.map(verseRow).join('');
 else h+='<div class="card-grid">'+searchRows.slice(0,12).map((v,i)=>'<button class="card-thumb" data-act="search-share" data-id="'+i+'" data-thumb="'+i+'" aria-label="Gerar imagem de '+esc(reference(v))+'"></button>').join('')+'</div>';
 el.innerHTML=h;if(resultTab==='images'&&searchRows.length)fillThumbs()}
async function runSearch(){const q=query,ed=state.edition;searchRows=[];if(!q.trim()){renderResults();return}try{const r=await api('search',{edition:ed,q});if(nav==='search'&&q===query&&ed===state.edition){searchRows=r.verses;renderResults()}}catch(e){toast(e.message)}}
function savedPage(){const arr=Object.entries(state.annotations).filter(([k,a])=>savedTab==='marks'?a.color:savedTab==='notes'?a.note:a.favorite);return '<div class="content"><div class="seg">'+[['marks','Destaques'],['notes','Notas'],['favorites','Favoritos']].map(([k,t])=>'<button data-saved="'+k+'" class="'+(savedTab===k?'on':'')+'">'+t+'</button>').join('')+'</div>'+(arr.length?arr.map(([k,a])=>'<div class="savedrow"><span class="mark" style="background:'+esc(a.color||'#b6bbc4')+'"></span><button class="linetext" data-act="saved-open" data-id="'+esc(k)+'"><strong>'+esc(a.name+' '+a.verse.chapter+':'+a.verse.verse_start+' · '+a.edition)+'</strong><small>'+esc(savedTab==='notes'?a.note:a.verse.text)+'</small></button><button class="remove" data-act="saved-remove" data-id="'+esc(k)+'" aria-label="Remover">'+ico('x')+'</button></div>').join(''):'<div class="empty">Nenhum item nesta coleção. Toque em um versículo para adicionar.</div>')+'</div>'}
const localDay=d=>{const x=new Date(d);return [x.getFullYear(),x.getMonth(),x.getDate()].join('-')};
function profilePage(){let n=readCount(),t=total();const all=Object.values(state.annotations),today=Object.values(readSet()).filter(x=>x.at&&localDay(x.at)===localDay(Date.now())).length;return '<div class="content"><div class="profilehead"><div class="initial">H</div><div><h3>Minha jornada</h3><span>'+esc(cloud.user?.displayName||cloud.user?.email||'Modo visitante · dados neste aparelho')+'</span></div></div><div class="statbox"><small>'+esc(currentEdition().title)+'</small><div class="stat">'+(t?(n/t*100).toLocaleString('pt-BR',{maximumFractionDigits:2}):0)+'%</div><div class="track"><div style="width:'+(t?n/t*100:0)+'%"></div></div><small>'+n.toLocaleString('pt-BR')+' / '+t.toLocaleString('pt-BR')+' versículos lidos</small><button class="primary" data-nav="feed">Continuar leitura</button></div><div class="metrics"><div class="metric"><strong>'+all.filter(a=>a.color).length+'</strong><small>Destaques</small></div><div class="metric"><strong>'+all.filter(a=>a.note).length+'</strong><small>Notas</small></div><div class="metric"><strong>'+today+' / '+state.goal+'</strong><small>Meta diária</small></div><div class="metric"><strong>'+all.filter(a=>a.favorite).length+'</strong><small>Favoritos</small></div></div>'+line('user-round','Minha conta',cloud.user?'Conta conectada':'Entrar e sincronizar','account')+line('bookmark','Minha biblioteca','Marcações e reflexões','saved-page')+line('book-open','Livros da Bíblia','Progresso por livro','books-sheet')+line('settings-2','Ajustes','Aparência, traduções e dados','settings-page')+'</div>'}
function themes(which){let active=which==='reader'?state.readerTheme:state.theme;return '<div class="theme-choice">'+[['light','Claro','#fdfbf6','#2d2a26'],['dark','Escuro','#181b1e','#f3eee4'],['sepia','Sépia','#f4ead6','#44382c']].map(([id,t,bg,fg])=>'<button data-'+(which==='reader'?'reader-theme':'theme')+'="'+id+'" class="'+(active===id?'on':'')+'"><span class="theme-sample" style="background:'+bg+';color:'+fg+'">Aa</span>'+t+'</button>').join('')+'</div>'}
function settingsPage(){return '<div class="content"><div class="sectiontitle" style="margin-top:5px">Conta e sincronização</div><div class="notice" id="sync-status">'+esc(cloud.status)+'</div>'+line('user-round','Minha conta',cloud.user?.email||'Entrar ou continuar como visitante','account')+'<div class="sectiontitle">Leitura</div>'+line('book-open','Tradução bíblica',currentEdition().title,'translations')+line('download','Leitura offline','Baixar a tradução atual','offline-download')+line('sun-moon','Aparência do leitor',({light:'Claro',dark:'Escuro',sepia:'Sépia'})[state.readerTheme],'readerprefs')+line('sun-moon','Fundo do feed e da Bíblia','Cor ou foto de fundo','bg-sheet')+line('palette','Cores dos destaques','Editar nomes das cores','palette')+(state.edition==='BPM'?line('book-open','Livros adicionais',state.extras?'Incluídos no progresso':'Somente 66 livros no feed','extras'):'')+'<div class="sectiontitle">Aparência do aplicativo</div>'+themes('app')+'<div class="sectiontitle">Minha jornada</div>'+line('check-circle-2','Meta diária',state.goal+' registros','goal')+line('download','Exportar meus dados','Notas, destaques e progresso','export')+'<div class="sectiontitle">Sobre</div>'+line('info','Créditos das traduções','Fontes e licenças','credits')+line('shield-check','Privacidade','Dados e sincronização','privacy')+'<div class="sectiontitle">Gerenciamento de dados</div>'+line('trash-2','Apagar conteúdo pessoal','Escolha o que deseja remover','clear-data')+'<div class="meta">Hábito Novo · MVP 0.2.0</div></div>'}
function translationSheet(){openSheet('Traduções',editions.map(t=>'<button class="line" data-edition="'+t.code+'"><span class="linetext"><strong>'+esc(t.title)+'</strong><small>'+esc(t.code+' · '+t.license+(t.code==='BPM'?' · edição em revisão':'')+(t.code==='ALM1911'?' · edição histórica':''))+'</small></span>'+ico(state.edition===t.code?'check':'chevron-right')+'</button>').join(''))}
function bgChoice(){return '<label>Fundo da leitura</label><div class="bg-choice">'+BG_OPTIONS.map(o=>{const sw=o.img?'background:url("'+(o.thumb||o.img)+'") center bottom/cover;color:#fff':'background:'+(o.bg||'var(--card)')+';color:'+(o.fg||'var(--fg)');return '<button data-act="reader-bg" data-id="'+o.id+'" class="'+(state.readerBg===o.id?'on':'')+'"><span class="bg-swatch" style=\''+sw+'\'>Aa</span>'+esc(o.label)+'</button>'}).join('')+'</div>'}
function openBgSheet(){openSheet('Personalizar',bgChoice()+'<p class="small-muted">Vale para o feed e para a Bíblia.</p><button class="primary" data-act="close">Concluir</button>')}
function prefs(){openSheet('Ajustes de leitura',themes('reader')+bgChoice()+'<div class="font-controls"><span>Tamanho</span><button data-size="-1">A−</button><b>'+state.size+'</b><button data-size="1">A+</button></div><div class="font-controls"><span>Tipo de letra</span><button data-font="serif" style="font-family:Georgia">Aa</button><button data-font="sans">Aa</button><small>'+ (state.font==='serif'?'Serifada':'Sem serifa')+'</small></div><div class="font-controls"><span>Notas de estudo</span><button data-act="toggle-study" class="'+(state.showStudy?'on':'')+'">'+(state.showStudy?'Mostrar':'Ocultar')+'</button><small>Só na Bíblia</small></div><button class="primary" data-act="close">Concluir</button>')}
async function passagePicker(){openSheet('Ir para passagem','<label>Livro</label><select id="book-pick">'+books.map(b=>'<option value="'+esc(b.code)+'" '+(b.code===book?'selected':'')+'>'+esc(b.name)+'</option>').join('')+'</select><div class="picker-grid"><div><label>Capítulo</label><select id="chapter-pick"></select></div><div><label>Versículo</label><select id="verse-pick"></select></div></div><button class="primary" data-act="pick-open">Abrir passagem</button>');await updatePicker(true)}
async function updatePicker(first=false){const b=sheet.querySelector('#book-pick'),c=sheet.querySelector('#chapter-pick'),v=sheet.querySelector('#verse-pick');if(!b||!c||!v)return;let old=first?chapter:+c.value||1;const max=books.find(x=>x.code===b.value)?.chapters||1;c.innerHTML=Array.from({length:max},(_,i)=>'<option '+(i+1===Math.min(old,max)?'selected':'')+'>'+(i+1)+'</option>').join('');v.innerHTML='<option>…</option>';try{const r=await api('chapter',{edition:state.edition,book:b.value,chapter:c.value});if(sheet.querySelector('#verse-pick')===v)v.innerHTML=r.verses.map(x=>'<option value="'+x.verse_start+'">'+x.verse_start+(x.verse_end!==x.verse_start?'–'+x.verse_end:'')+'</option>').join('')}catch(e){toast(e.message)}}
let pendingShare=null;
// Rótulo da referência: intervalo contínuo (Rute 4:4–6) ou lista (Rute 4:4, 6).
function labelFor(vs){if(vs.length===1||vs.every((v,i)=>i===0||v.verse_start===vs[i-1].verse_end+1))return groupRef(vs);return bookName(vs[0].book)+' '+vs[0].chapter+':'+vs.map(v=>v.verse_start+(v.verse_end!==v.verse_start?'–'+v.verse_end:'')).join(', ')}
// Estúdio de compartilhamento: modelo, cor e fonte mudam a prévia na hora.
let shareCtx=null,shareOpts={tpl:0,font:'serif',color:0},shareTok=0;
async function shareCardSheet(verses){
 if(!verses?.length)return;
 shareCtx={verses,title:labelFor(verses),ed:currentEdition()};
 openSheet('Imagem para compartilhar',studioHtml());
 await paintShare();
}
function studioHtml(){
 const {tpl,font,color}=shareOpts;
 return '<div class="share-studio"><img class="share-preview" id="share-img" alt="Prévia da imagem">'
  +'<div class="share-nav"><button class="share-arrow" data-act="share-tpl" data-id="-1" aria-label="Modelo anterior">‹</button>'
  +'<div><small>Modelo '+(tpl+1)+' de '+TEMPLATE_NAMES.length+'</small><strong id="share-tpl-name">'+esc(TEMPLATE_NAMES[tpl])+'</strong></div>'
  +'<button class="share-arrow" data-act="share-tpl" data-id="1" aria-label="Próximo modelo">›</button></div>'
  +'<div class="share-row"><label>Cor</label><div class="share-swatches">'+PALETTES.map((p,i)=>'<button class="share-swatch'+(i===color?' on':'')+'" style="background:'+p.bg+'" data-act="share-color" data-id="'+i+'" aria-label="'+p.name+'"></button>').join('')+'</div></div>'
  +'<div class="share-row"><label>Fonte</label><div class="share-fonts">'+FONT_OPTIONS.map(f=>'<button class="share-font f-'+f.key+(f.key===font?' on':'')+'" data-act="share-font" data-id="'+f.key+'">'+f.label+'</button>').join('')+'</div></div>'
  +'<div class="share-actions"><button class="primary" data-act="share-image">Compartilhar</button><button class="feed-load" data-act="download-image">Baixar PNG</button></div></div>';
}
async function paintShare(){
 if(!shareCtx)return;
 const tok=++shareTok,{verses,title,ed}=shareCtx,{tpl,font,color}=shareOpts;
 const name=sheet.querySelector('#share-tpl-name');
 if(name){
  name.textContent=TEMPLATE_NAMES[tpl];
  sheet.querySelector('.share-nav small').textContent='Modelo '+(tpl+1)+' de '+TEMPLATE_NAMES.length;
  sheet.querySelectorAll('.share-swatch').forEach((el,i)=>el.classList.toggle('on',i===color));
  sheet.querySelectorAll('.share-font').forEach(el=>el.classList.toggle('on',el.dataset.id===font));
 }
 try{
  const canvas=await renderShareCard({verses,reference:title,edition:ed,template:tpl,font,color});
  const blob=await toBlob(canvas);
  if(tok!==shareTok)return;
  pendingShare={blob,title,credit:ed.title+' · '+ed.license,name:'habito-novo-'+title.replace(/[^\p{L}\p{N}]+/gu,'-').toLowerCase()+'.png'};
  const img=sheet.querySelector('#share-img');
  if(img){if(img.dataset.url)URL.revokeObjectURL(img.dataset.url);img.dataset.url=URL.createObjectURL(blob);img.src=img.dataset.url}
 }catch{toast('Não foi possível gerar a imagem.')}
}
function downloadShare(){if(!pendingShare)return;const a=document.createElement('a');a.href=URL.createObjectURL(pendingShare.blob);a.download=pendingShare.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
async function nativeShare(){if(!pendingShare)return;const file=new File([pendingShare.blob],pendingShare.name,{type:'image/png'});if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file],title:pendingShare.title,text:pendingShare.credit}).catch(()=>{});else downloadShare()}
// Assistente Bíblico: reflexão ou contexto gerados pela função /api/assist (Groq).
let assistCtx=null;
function assistOptions(){return '<div class="assist-options"><button class="assist-opt" data-act="assist-run" data-id="reflection">'+ico('lightbulb')+'<span class="assist-txt"><strong>Criar reflexão</strong><small>Uma reflexão sobre o versículo</small></span></button><button class="assist-opt" data-act="assist-run" data-id="context">'+ico('sparkles')+'<span class="assist-txt"><strong>Assistente Bíblico</strong><small>Contexto e palavras-chave</small></span></button></div>'}
function assistSheet(vs){
 if(!vs?.length)return;
 assistCtx={vs,ref:labelFor(vs)};
 openSheet('Assistente Bíblico','<p class="assist-intro">'+esc(assistCtx.ref)+'</p>'+assistOptions());
}
// Monta a resposta estruturada: título, seções (ou parágrafos) e palavras-chave.
function assistDoc(d,quote=''){
 const ps=a=>(Array.isArray(a)?a:[]).map(p=>'<p>'+esc(p)+'</p>').join('');
 if(Array.isArray(d.explicacao)){
  // estudo completo: versículo em destaque, título, seções nomeadas
  const sec=(t,body)=>body?'<section><h3>'+t+'</h3>'+body+'</section>':'';
  const pers=(d.personagens||[]).map(p=>'<div><dt>'+esc(p.nome||'')+'</dt><dd>'+esc(p.descricao||'')+'</dd></div>').join('');
  return '<article class="assist-doc assist-study">'
   +'<div class="assist-kicker">Assistente Bíblico</div>'
   +'<h2 class="assist-title">'+esc(d.titulo||'')+'</h2>'
   +'<div class="assist-divider"><i></i></div>'
   +(quote?'<blockquote class="assist-quote">'+esc(quote)+'</blockquote>':'')
   +sec('Introdução',ps(d.introducao))
   +sec('Contexto histórico-cultural e autoria',ps(d.contexto))
   +sec('Personagens e locais',pers?'<dl class="assist-kw">'+pers+'</dl>':'')
   +sec('Explicação e significado do texto',ps(d.explicacao))
   +sec('Teologia da passagem',ps(d.teologia))
   +sec('Devocional',ps(d.devocional))
   +'</article>';
 }
 const head='<h2>'+esc(d.titulo||'')+'</h2>';
 if(Array.isArray(d.paragrafos))return '<article class="assist-doc">'+head+ps(d.paragrafos)+'</article>';
 const secs=(d.secoes||[]).map(s=>'<section><h3>'+esc(s.titulo||'')+'</h3>'+ps(s.paragrafos)+'</section>').join('');
 const kws=(d.palavras||[]).length?'<h3 class="assist-kw-h">Palavras-chave</h3><dl class="assist-kw">'+d.palavras.map(k=>'<div><dt>'+esc(k.palavra||'')+'</dt><dd>'+esc(k.significado||'')+'</dd></div>').join('')+'</dl>':'';
 return '<article class="assist-doc">'+head+secs+kws+'</article>';
}
async function runAssist(mode){
 if(!assistCtx)return;
 const {vs,ref}=assistCtx, box=sheet.querySelector('.sheet-text');
 box.innerHTML='<div class="notice">Pensando…</div>';
 try{
  const r=await fetch('/api/assist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode,reference:ref,text:vs.map(v=>v.text).join(' ')})});
  const data=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(data.error||'Não foi possível gerar agora.');
  const doc=data.data?assistDoc(data.data,vs.map(v=>v.text).join(' ')):'<div class="assist-result">'+String(data.text||'').split(/\n\n+/).map(p=>'<p>'+esc(p)+'</p>').join('')+'</div>';
  box.innerHTML=doc+'<button class="feed-load" data-act="assist-back">Voltar</button>';
 }catch(e){
  box.innerHTML='<div class="notice">'+esc(e.message||'Não foi possível gerar agora.')+'</div>'+assistOptions();
 }
}
const thumbs=new Map();
async function fillThumbs(){const token=query,rows=searchRows.slice(0,12),ed=state.edition;for(let i=0;i<rows.length;i++){if(nav!=='search'||resultTab!=='images'||query!==token)return;const v=rows[i],k=ed+':'+key(v,ed);let url=thumbs.get(k);if(!url){const c=await renderShareCard({verses:[v],reference:reference(v),edition:currentEdition(),scale:.32});url=c.toDataURL('image/png');thumbs.set(k,url)}const el=main.querySelector('[data-thumb="'+i+'"]');if(el)el.innerHTML='<img src="'+url+'" alt="'+esc(reference(v))+'">'}}
function exportData(){const blob=new Blob([JSON.stringify({version:1,exportedAt:new Date().toISOString(),state,translationCredits:editions},null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='habito-novo-meus-dados.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function chooseColorNames(){openSheet('Minhas cores',state.colors.map(([n,c],i)=>'<div class="palette-row"><span class="swatch" style="background:'+esc(c)+'"></span><input data-color-name="'+i+'" value="'+esc(n)+'" maxlength="35" aria-label="Nome da cor"></div>').join('')+'<button class="primary" data-act="save-colors">Salvar</button>')}
function clearData(){openSheet('Apagar conteúdo','<p>Escolha os dados que serão removidos do perfil atual (inclusive da nuvem, se conectado).</p>'+line('trash-2','Todas as notas','','confirm-clear','notes')+line('trash-2','Todos os destaques','','confirm-clear','marks')+line('trash-2','Todos os favoritos','','confirm-clear','favorites')+line('trash-2','Todo o progresso','','confirm-clear','read'))}
function position(n){return (nav==='bible'?readerRows:feedRows).find(v=>v.position===n)}
root.addEventListener('input',e=>{if(e.target.matches('.query')){query=e.target.value;clearTimeout(searchTimer);searchTimer=setTimeout(runSearch,260)}})
root.addEventListener('change',e=>{if(e.target.id==='book-pick'||e.target.id==='chapter-pick')updatePicker()})
// ---------- devocionais (telas ligadas a public/devotional.js) ----------
let devoProgress=devo.readProgress(),devoView='reader',devoId=null,devoDays={};
const saveDevo=()=>{if(!devo.writeProgress(devoProgress))toast('O navegador não conseguiu salvar o devocional.')};
const nowIso=()=>new Date().toISOString();
async function loadDevoDay(id){if(!id)return null;if(devoDays[id])return devoDays[id];const day=await devo.loadDay(id);if(day)devoDays[id]=day;return day}
// Decide o que mostrar: primeiro acesso, o que é um devocional, ou o devocional em si.
async function paintDevo(token){
 if(token!==undefined&&token!==renderEpoch)return;
 if(devoView==='intro'){main.innerHTML=devo.introHtml();return}
 if(devoView==='home'){const catalog=await devo.loadCatalog();if(token!==undefined&&token!==renderEpoch)return;main.innerHTML=devo.homeHtml({catalog,progress:devoProgress,bookName,edition:state.edition});return}
 if(devoView==='what'){main.innerHTML=devo.whatHtml();return}
 const day=await loadDevoDay(devoId);
 if(token!==undefined&&token!==renderEpoch)return;
 if(!day){main.innerHTML='<div class="devo-card"><p class="devo-muted">Os primeiros devocionais serão publicados em breve.</p></div>';return}
 if(devoView==='done'){main.innerHTML=devo.doneHtml(day);return}
 const verses=await devo.passageVerses(day.mainPassage[0],state.edition);
 const step=devoProgress.items[day.id]?.step??0;
 main.innerHTML=devo.readerHtml({day,verses,bookName,progress:devoProgress,mode:devoProgress.mode,step,credit:credit()});
}
async function nextDevoId(){const cat=await devo.loadCatalog();return cat?devo.nextDevotional(cat,devoProgress)?.id||null:null}
async function devoAct(b){
 const act=b.dataset.act,id=b.dataset.id;
 if(id)devoId=id;
 if(act==='devo-home'){
  devoId=await nextDevoId();
  devoView=!Object.keys(devoProgress.items).length?'intro':'home';
  await go('devocional');return;
 }
 if(act==='devo-what'){devoView='what';devoId=await nextDevoId();await go('devocional');return}
 if(act==='devo-start'){
  if(!Object.keys(devoProgress.items).length){devoView='intro';await go('devocional');return}
  devoView='reader';devoProgress=devo.openItem(devoProgress,id,nowIso());saveDevo();await go('devocional');return;
 }
 if(act==='devo-open'){devoView='reader';devoProgress=devo.openItem(devoProgress,id,nowIso());saveDevo();await go('devocional');return}
 if(act==='devo-onboard'){
  const choice=b.dataset.choice;
  if(choice==='later'){await go(previous==='devocional'?'explore':previous);return}
  devoId=devoId||await nextDevoId();devoView='reader';
  // Sem devocional publicado, não gravamos a escolha: a orientação continua disponível quando houver conteúdo.
  if(!devoId){await go('devocional');return}
  devoProgress={...devoProgress,onboarding:'completed',mode:choice==='new'?'guided':'free'};
  devoProgress=devo.openItem(devoProgress,devoId,nowIso());
  saveDevo();await go('devocional');return;
 }
 if(act==='devo-mode'){devoProgress={...devoProgress,mode:b.dataset.mode};saveDevo();await paintDevo();return}
 if(act==='devo-step'){devoProgress=devo.setStep(devoProgress,id,Number(b.dataset.step));saveDevo();await paintDevo();main.scrollTop=0;return}
 if(act==='devo-complete'){devoProgress=devo.markCompleted(devoProgress,id,nowIso());saveDevo();devoView='done';await paintDevo();main.scrollTop=0;return}
}
root.addEventListener('input',e=>{const t=e.target;if(!t.dataset||!t.dataset.devoNote)return;devoProgress=devo.setNote(devoProgress,t.dataset.id,t.dataset.devoNote,t.value,nowIso());saveDevo()});
root.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const id=b.dataset.id,n=Number(id),act=b.dataset.act;
 try{
 if(act&&act.startsWith('devo-')){await devoAct(b);return}
 if(b.dataset.nav){await go(b.dataset.nav);if(nav==='search')runSearch();return}
 if(b.dataset.term){query=b.dataset.term;await go('search');runSearch();return}
 if(b.dataset.resultTab){resultTab=b.dataset.resultTab;renderResults();return}
 if(b.dataset.saved){savedTab=b.dataset.saved;renderPage();return}
 if(b.dataset.theme){state.theme=b.dataset.theme;persist();renderPage(true);return}
 if(b.dataset.readerTheme){state.readerTheme=b.dataset.readerTheme;persist();renderPage(true);prefs();return}
 if(b.dataset.size){state.size=Math.max(16,Math.min(32,state.size+Number(b.dataset.size)));persist();renderPage(true);prefs();return}
 if(b.dataset.font){state.font=b.dataset.font;persist();renderPage(true);prefs();return}
 if(b.dataset.edition){state.edition=b.dataset.edition;persist();await loadBooks();await go(nav==='bible'?'bible':nav);return}
 if(b.dataset.color&&selected.length){for(const v of selected)updateAnnotation(v,{color:b.dataset.color});return}
 switch(act){
 case'account':{const u=cloud.user;openSheet('Minha conta',u?'<h3>'+esc(u.displayName||u.email||'Conta conectada')+'</h3><p id="sync-status">'+esc(cloud.status)+'</p><button class="primary" data-act="sync-now">Sincronizar agora</button><button class="feed-load" data-act="import-guest">Importar dados do visitante</button><button class="feed-load" data-act="logout">Sair da conta</button>':'<p>Leia sem conta. Entre para sincronizar suas notas e progresso entre dispositivos.</p>'+(!configured?'<div class="notice">Firebase ainda não configurado.</div>':'<button class="primary" data-act="login-google">Entrar com Google</button>'+(enableApple?'<button class="feed-load" data-act="login-apple">Entrar com Apple</button>':'')));break}
 case'login-google':await cloud.signIn('google');break;case'login-apple':await cloud.signIn('apple');break;
 case'logout':await cloud.signOut();break;
 case'sync-now':await cloud.syncNow();toast('Sincronização concluída.');break;
 case'import-guest':if(cloud.user){state=importGuest(state,getLocal(null));persist();closeSheet();renderPage(true);toast('Dados do visitante importados.')}break;
 case'offline-download':{openSheet('Leitura offline','<p id="offline-progress">Preparando download…</p>');const result=await downloadEdition(state.edition,(n,t)=>{const el=sheet.querySelector('#offline-progress');if(el)el.textContent=n+' de '+t+' livros baixados'});const el=sheet.querySelector('#offline-progress');if(el)el.textContent=result.durable?'Tradução disponível neste aparelho, enquanto o navegador preservar os dados.':'Download concluído, mas o navegador não confirmou a gravação offline.';break}
 case'back':await go(previous==='search'||previous==='settings'?'feed':previous);break;
 case'close':closeSheet();break;case'retry':await go(nav);break;
 case'load-more':await loadFeed();break;case'read-group':{const g=findGroup(n)||[];const wasRead=g.length&&g.every(v=>readSet()[key(v)]);toggleRead(g);if(wasRead)suppressed.add(n);break}case'read-chapter':toggleRead(readerRows);break;
 case'open-position':await openVerse(position(n));break;case'favorite-position':{let v=position(n);updateAnnotation(v,{favorite:!annotation(v)?.favorite});break}
 case'pick':await passagePicker();break;case'pick-open':{const v={book:sheet.querySelector('#book-pick').value,chapter:+sheet.querySelector('#chapter-pick').value,verse_start:+sheet.querySelector('#verse-pick').value};await openVerse(v);break}
 case'translations':translationSheet();break;case'readerprefs':prefs();break;case'focus':focus=!focus;selected=[];renderPage(true);break;
 case'select':{const i=selected.findIndex(s=>s.position===n);if(i>=0)selected.splice(i,1);else{const v=readerRows.find(x=>x.position===n);if(v)selected.push(v)}renderPage(true);const last=selected.at(-1);if(last&&i<0)main.querySelector('[data-verse="'+last.verse_start+'"]')?.scrollIntoView({block:'center',behavior:'smooth'});break}
 case'deselect':selected=[];renderPage(true);break;case'clear-highlight':for(const v of selected)updateAnnotation(v,{color:null});break;case'favorite-selected':{const on=!selected.every(v=>annotation(v)?.favorite);for(const v of selected)updateAnnotation(v,{favorite:on});break}
 case'note':note(position(n));break;case'save-note':{const val=sheet.querySelector('#note-value').value.trim();updateAnnotation(position(n),{note:val});closeSheet();selected=[];renderPage(true);break}
 case'prev-chapter':case'next-chapter':{const i=books.findIndex(x=>x.code===book);if(act==='next-chapter'){if(chapter<books[i].chapters)chapter++;else if(i+1<books.length){book=books[i+1].code;chapter=1}}else{if(chapter>1)chapter--;else if(i>0){book=books[i-1].code;chapter=books[i-1].chapters}}await go('bible');break}
 case'share-group':await shareCardSheet(findGroup(n)||[]);break;case'share-verse':if(curVerse)await shareCardSheet([curVerse]);break;
 case'assist-selected':if(selected.length)assistSheet(sortedSel());break;
 case'assist-run':await runAssist(b.dataset.id);break;
 case'assist-back':openSheet('Assistente Bíblico','<p class="assist-intro">'+esc(assistCtx?.ref||'')+'</p>'+assistOptions());break;
 case'share-tpl':shareOpts.tpl=(shareOpts.tpl+n+TEMPLATE_NAMES.length)%TEMPLATE_NAMES.length;await paintShare();break;
 case'share-color':shareOpts.color=n;await paintShare();break;
 case'share-font':shareOpts.font=b.dataset.id;await paintShare();break;
 case'share-image':await nativeShare();break;case'download-image':downloadShare();break;
 case'share-selected':if(selected.length)await shareCardSheet(sortedSel());break;
 case'ref-search':query=id;await go('search');runSearch();break;case'clear-search':query='';searchRows=[];renderPage();break;case'search-hit':await openVerse(searchRows[n]);break;case'search-share':await shareCardSheet([searchRows[n]]);break;
 case'books-sheet':openSheet('Livros da Bíblia',booksHtml());break;
 case'book-open':await openVerse({book:id,chapter:1,verse_start:1});break;
 case'saved-page':await go('saved');break;case'settings-page':await go('settings');break;case'saved-open':{const a=state.annotations[id];await openVerse(a.verse,a.edition);break}
 case'saved-remove':{const a=state.annotations[id];if(savedTab==='notes')a.note='';else if(savedTab==='marks')a.color=null;else a.favorite=false;if(!a.note&&!a.color&&!a.favorite)delete state.annotations[id];persist();renderPage(true);break}
 case'palette':chooseColorNames();break;case'save-colors':sheet.querySelectorAll('[data-color-name]').forEach(el=>state.colors[+el.dataset.colorName][0]=el.value.trim()||state.colors[+el.dataset.colorName][0]);persist();closeSheet();break;
 case'goal':openSheet('Meta diária','<label>Registros por dia</label><select id="goal-value">'+[5,10,15,20,30,50].map(x=>'<option '+(x===state.goal?'selected':'')+'>'+x+'</option>').join('')+'</select><button class="primary" data-act="save-goal">Salvar</button>');break;case'save-goal':state.goal=+sheet.querySelector('#goal-value').value;persist();closeSheet();renderPage(true);break;
 case'reader-bg':{state.readerBg=b.dataset.id;persist();renderPage(true);const fromSettings=sheet.querySelector('.sheet-head span')?.textContent==='Fundo';if(fromSettings)openBgSheet();else prefs();break}
 case'bg-sheet':openBgSheet();break;
 case'explain-verse':if(curVerse)assistSheet([curVerse]);break;
 case'toggle-study':state.showStudy=!state.showStudy;persist();renderPage(true);prefs();break;
 case'extras':state.extras=!state.extras;persist();renderPage(true);break;
 case'credits':openSheet('Créditos e licenças',editions.map(t=>'<h3>'+esc(t.title)+'</h3><p>'+esc(t.credit)+'</p><p><a href="'+esc(t.license_url)+'" target="_blank" rel="noopener">Licença / edição</a> · <a href="'+esc(t.source_page)+'" target="_blank" rel="noopener">Fonte</a></p>').join(''));break;
 case'privacy':openSheet('Privacidade','<p>Como visitante, os dados ficam neste navegador. Ao entrar, notas, destaques e progresso da conta são sincronizados no Firebase. Os dados do visitante são separados; você decide se deseja importá-los.</p>');break;
 case'export':exportData();break;case'clear-data':clearData();break;case'confirm-clear':openSheet('Confirmar exclusão','<p>Esta ação apaga o conteúdo escolhido do perfil atual, incluindo a nuvem se conectado, e não pode ser desfeita. Exporte seus dados antes, se desejar.</p><button class="primary" data-act="do-clear" data-id="'+esc(id)+'">Confirmar exclusão</button><button class="feed-load" data-act="close">Cancelar</button>');break;
 case'do-clear':if(id==='read'){state.read={};state.resume={}}else{for(const [k,a] of Object.entries(state.annotations)){if(id==='notes')a.note='';if(id==='marks')a.color=null;if(id==='favorites')a.favorite=false;if(!a.note&&!a.color&&!a.favorite)delete state.annotations[k]}}persist();closeSheet();renderPage(true);break;
 }
 }catch(err){toast(err.message||'Não foi possível realizar a ação.')}
});
// Cabeçalho compacto só no feed, depois de rolar; volta ao topo completo ao subir.
main.addEventListener('scroll',()=>{const on=phone.classList.contains('compact');if(!on&&nav==='feed'&&main.scrollTop>60)phone.classList.add('compact');else if(on&&(nav!=='feed'||main.scrollTop<=20))phone.classList.remove('compact')},{passive:true});
init();
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('/sw.js').catch(()=>{});
