const clone=x=>structuredClone(x);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const prefs=s=>Object.fromEntries(Object.entries(s).filter(([k])=>!['read','annotations'].includes(k)));
const keys=(a,b)=>new Set([...Object.keys(a||{}),...Object.keys(b||{})]);
export function diffState(a,b){
 const out={};
 if(!equal(prefs(a),prefs(b)))out.prefs={kind:'prefs',payload:JSON.stringify(prefs(b))};
 for(const k of keys(a.annotations,b.annotations)){if(!equal(a.annotations?.[k],b.annotations?.[k]))out['annotation-'+k.replaceAll(':','-')]={kind:'annotation',payload:b.annotations?.[k]?JSON.stringify(b.annotations[k]):''}}
 for(const ed of keys(a.read,b.read))for(const k of keys(a.read?.[ed],b.read?.[ed])){
  const before=a.read?.[ed]?.[k],after=b.read?.[ed]?.[k];if(equal(before,after))continue;
  const [e,book,ch,v]=k.split(':');if(!e||!book||!ch||!v)continue;
  const id='read-'+[e,book,ch].join('-');out[id]??={kind:'read',entries:{}};out[id].entries[v]=after?JSON.stringify(after):'';
 }
 return out;
}
export function mergePatch(a,b){const o=clone(a);for(const [id,d] of Object.entries(b)){o[id]=d.kind==='read'?{kind:'read',entries:{...o[id]?.entries,...d.entries}}:clone(d)}return o}
export function applyDocs(base,docs){const s=clone(base);for(const [id,d] of Object.entries(docs)){try{
 if(id==='prefs'&&d.kind==='prefs'){const p=JSON.parse(d.payload);for(const k of Object.keys(base))if(k!=='read'&&k!=='annotations'&&Object.hasOwn(p,k))s[k]=p[k]}
 else if(d.kind==='annotation'&&id.startsWith('annotation-')){const k=id.slice(11).replaceAll('-',':');if(d.payload)s.annotations[k]=JSON.parse(d.payload);else delete s.annotations[k]}
 else if(d.kind==='read'&&id.startsWith('read-')){const [ed,book,ch]=id.slice(5).split('-');s.read[ed]??={};for(const [v,p] of Object.entries(d.entries||{})){const k=[ed,book,ch,v].join(':');if(p)s.read[ed][k]=JSON.parse(p);else delete s.read[ed][k]}}
 }catch{ /* Ignore malformed remote records individually. */ }}return s}
export function importGuest(account,guest){const s=clone(account);for(const [ed,r] of Object.entries(guest.read||{}))s.read[ed]={...r,...s.read[ed]};for(const [k,a] of Object.entries(guest.annotations||{})){s.annotations[k]={...a,...s.annotations[k]}}return s}
