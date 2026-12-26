import {firebaseConfig,enableApple} from './firebase-config.js';
import {diffState,mergePatch,applyDocs} from './sync-model.js';
const base='https://www.gstatic.com/firebasejs/13.5.1/';
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch{return d}};
const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
export const configured=Boolean(firebaseConfig.apiKey&&firebaseConfig.projectId&&firebaseConfig.authDomain&&firebaseConfig.appId);
export {enableApple};
export function createCloud({defaults,getLocal,onAccount,onState,onStatus}){
 let auth,db,A,F,user=null,baseline=structuredClone(defaults),pending={},generation=0,timer,flight=null,ready=false,status=configured?'Conectando…':'Firebase não configurado';
 const report=s=>{status=s;onStatus?.(s)};
 const key=uid=>'habito-novo-v1:pending:'+uid;
 const collection=uid=>F.collection(db,'users',uid,'sync');
 const schedule=()=>{clearTimeout(timer);if(user&&ready)timer=setTimeout(()=>flush().catch(()=>{}),1200)};
 async function flush(){
  if(!user||!ready)return;if(flight)return flight;
  const uid=user.uid,g=generation;const snapshot=structuredClone(pending);if(!Object.keys(snapshot).length)return;
  const job=(async()=>{try{report('Sincronizando…');const records=Object.entries(snapshot);for(let i=0;i<records.length;i+=300){if(g!==generation)return;const batch=F.writeBatch(db);for(const [id,d] of records.slice(i,i+300))batch.set(F.doc(collection(uid),id),{...d,updatedAt:F.serverTimestamp()},{merge:true});await batch.commit()}if(g!==generation)return;
   for(const [id,d] of Object.entries(snapshot))if(JSON.stringify(pending[id])===JSON.stringify(d))delete pending[id];write(key(uid),pending);report(Object.keys(pending).length?'Alterações pendentes':'Sincronizado');
  }catch(e){if(g===generation)report('Pendente · verifique a conexão');throw e}})();
  flight=job;try{await job}finally{if(flight===job){flight=null;if(g===generation&&Object.keys(pending).length&&status==='Alterações pendentes')schedule()}}
 }
 async function refresh(){
  if(!user)return;const uid=user.uid,g=generation;report('Sincronizando…');
  try{const snapshot=await F.getDocsFromServer(collection(uid));if(g!==generation)return;const docs=Object.fromEntries(snapshot.docs.map(d=>[d.id,d.data()]));const s=applyDocs(defaults,mergePatch(docs,pending));baseline=structuredClone(s);await onState(s);if(g!==generation)return;report(Object.keys(pending).length?'Alterações pendentes':'Sincronizado');schedule()}
  catch(e){if(g===generation)report('Sem conexão · dados locais');throw e}
 }
 async function start(){
  if(!configured)return;
  try{const [app,a,f]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore.js'].map(n=>import(base+n)));A=a;F=f;const instance=app.initializeApp(firebaseConfig);auth=A.getAuth(instance);db=F.getFirestore(instance);
   A.onAuthStateChanged(auth,async u=>{generation++;clearTimeout(timer);flight=null;ready=false;user=u;pending=u?read(key(u.uid),{}):{};baseline=getLocal(u?.uid);await onAccount(u,structuredClone(baseline));ready=true;if(u){try{await refresh()}catch{schedule()}}else report('Modo visitante')},()=>report('Falha na autenticação'));
   addEventListener('online',()=>{if(user)syncNow().catch(()=>{})});
   A.getRedirectResult(auth).catch(e=>report('Falha no login: '+e.code));
  }catch(e){report('Não foi possível iniciar Firebase');console.error(e)}
 }
 function queue(s){if(!user)return;const patch=diffState(baseline,s);baseline=structuredClone(s);if(!Object.keys(patch).length)return;pending=mergePatch(pending,patch);try{write(key(user.uid),pending)}catch{report('Armazenamento local cheio');return}report('Alterações pendentes');schedule()}
 async function signIn(provider){if(!configured||!auth)throw Error('Configure o Firebase e recarregue o aplicativo.');const p=provider==='apple'?new A.OAuthProvider('apple.com'):new A.GoogleAuthProvider();try{await A.signInWithPopup(auth,p)}catch(e){if(['auth/popup-blocked','auth/operation-not-supported-in-this-environment'].includes(e.code))await A.signInWithRedirect(auth,p);else throw e}}
 async function signOut(){if(!auth)return;await A.signOut(auth)}
 async function syncNow(){await flush();await refresh()}
 return {start,queue,signIn,signOut,syncNow,get user(){return user},get status(){return status}};
}
