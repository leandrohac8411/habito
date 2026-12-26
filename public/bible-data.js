// Static corpus: one indexed release, with lazy per-book loads.
const ROOT='/bible/v1', memory=new Map(), inflight=new Map();
// Cache em memória limitado (LRU): guarda só os últimos arquivos usados; o restante fica no IndexedDB.
const MEMORY_LIMIT=8;
function remember(url,data){memory.delete(url);memory.set(url,data);while(memory.size>MEMORY_LIMIT)memory.delete(memory.keys().next().value);return data}
let dbPromise;
function db(){if(!('indexedDB'in globalThis))return Promise.resolve(null);if(!dbPromise)dbPromise=new Promise(resolve=>{try{const r=indexedDB.open('habito-novo-bible',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>resolve(r.result);r.onerror=()=>resolve(null);r.onblocked=()=>resolve(null)}catch{resolve(null)}});return dbPromise}
async function cached(url){try{const d=await db();if(!d)return null;return await new Promise(resolve=>{const r=d.transaction('files').objectStore('files').get(url);r.onsuccess=()=>resolve(r.result??null);r.onerror=()=>resolve(null)})}catch{return null}}
async function cache(url,data){try{const d=await db();if(!d)return false;return await new Promise(resolve=>{const t=d.transaction('files','readwrite');t.objectStore('files').put(data,url);t.oncomplete=()=>resolve(true);t.onerror=t.onabort=()=>resolve(false)})}catch{return false}}
async function get(url){if(memory.has(url))return remember(url,memory.get(url));if(inflight.has(url))return inflight.get(url);const p=(async()=>{let data=await cached(url);if(!data){const r=await fetch(url);if(!r.ok)throw Error('Conteúdo não disponível. Conecte-se à internet para baixar esta passagem.');data=await r.json();await cache(url,data)}return remember(url,data)})();inflight.set(url,p);try{return await p}finally{inflight.delete(url)}}
const norm=s=>String(s).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const num=(v,d,min,max)=>Number.isInteger(Number(v))&&v!==undefined&&v!==''?Math.min(max,Math.max(min,Number(v))):d;
export async function bibleApi(endpoint,p={}){
 const translations=await get(ROOT+'/translations.json');
 if(endpoint==='translations')return {translations,storage:'static+indexeddb'};
 const edition=p.edition||'BL',translation=translations.find(t=>t.code===edition);if(!translation)throw Error('Tradução desconhecida.');
 const books=await get(ROOT+'/'+edition+'/books.json');
 const load=async b=>{if(!books.some(x=>x.code===b))throw Error('Livro desconhecido.');return get(ROOT+'/'+edition+'/'+b+'.json')};
 if(endpoint==='books')return {books};
 if(endpoint==='chapter'){const verses=(await load(p.book||'GEN')).filter(v=>v.chapter===Number(p.chapter||1));if(!verses.length)throw Error('Capítulo não encontrado.');return {verses,translation}}
 if(endpoint==='feed'){const after=num(p.after,0,0,100000),limit=num(p.limit,60,1,120),eligible=books.filter(b=>b.last>after&&(Number(p.extras)===1||b.section!=='EXTRA')).sort((a,b)=>a.first-b.first);let rows=[];for(const b of eligible){const vs=await load(b.code);for(const v of vs){if(v.position>after){rows.push(v);if(rows.length>limit)break}}if(rows.length>limit)break}const more=rows.length>limit;rows=rows.slice(0,limit);return {verses:rows,more,cursor:rows.at(-1)?.position??after,translation}}
 if(endpoint==='search'){const q=norm((p.q||'').trim().slice(0,150)),limit=num(p.limit,50,1,100);if(!q)return {verses:[]};const ref=q.match(/^(.+?)\s+(\d+)(?::(\d+)(?:[-–](\d+))?)?$/);if(ref){const b=books.find(b=>norm(b.name)===ref[1]||norm(b.code)===ref[1]);if(b){let vs=(await load(b.code)).filter(v=>v.chapter===+ref[2]);if(ref[3])vs=vs.filter(v=>v.verse_end>=+ref[3]&&v.verse_start<=+(ref[4]||ref[3]));return {verses:vs.slice(0,limit),translation}}}let rows=[];const words=q.split(/\s+/);for(const b of books){for(const v of await load(b.code)){const t=norm(v.text);if(words.every(w=>t.includes(w)))rows.push(v);if(rows.length>=limit)break}if(rows.length>=limit)break}return {verses:rows,translation}}
 throw Error('Operação indisponível.');
}
export async function downloadEdition(edition,onProgress=()=>{}){const {books}=await bibleApi('books',{edition});let durable=true;for(let i=0;i<books.length;i++){const url=ROOT+'/'+edition+'/'+books[i].code+'.json';const data=await get(url);if(!(await cache(url,data)))durable=false;onProgress(i+1,books.length)}return {durable,books:books.length}}
