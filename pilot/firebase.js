// Server only. No Firebase credentials in the game bundle.
let cached;
export async function storage(env,study,token){
 const url=new URL(env.RTDB_URL);
 if(url.protocol!=='https:'||!/^[-a-z0-9]+(?:\.[-a-z0-9]+)?\.(?:firebaseio\.com|firebasedatabase\.app)$/.test(url.hostname)||!/^[-a-zA-Z0-9_]{1,60}$/.test(study))throw Error();
 if(!cached||cached.uid!==env.RESEARCH_UID||cached.until<Date.now()){
  const auth=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+encodeURIComponent(env.FB_KEY),{
   method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({email:env.RESEARCH_EMAIL,password:env.RESEARCH_PASSWORD,returnSecureToken:true})});
  if(!auth.ok)throw Error();
  const v=await auth.json();
  if(!v.localId||v.localId!==env.RESEARCH_UID||!v.idToken)throw Error();
  cached={uid:v.localId,id:v.idToken,until:Date.now()+3000000};
 }
 const path=new URL('/research/'+study+'/'+token+'.json',url);
 path.searchParams.set('auth',cached.id);
 const r=await fetch(path,{headers:{'X-Firebase-ETag':'true'},redirect:'error'});
 const etag=r.headers.get('etag');
 if(!r.ok||!etag)throw Error();
 const prior=await r.json();
 return {row:prior,async put(row){
  const res=await fetch(path,{method:'PUT',redirect:'error',headers:{'if-match':etag,'Content-Type':'application/json'},body:JSON.stringify(row)});
  if(!res.ok)throw Error();
 }};
}
