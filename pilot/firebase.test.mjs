import assert from 'node:assert/strict';
import worker from './worker.js';
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
const code=crypto.randomUUID(),token=createHash('sha256').update(code).digest('hex');
const env={STUDY:'rrci-it-1',VERSION:'rrci-it-1.0',ACTIVE:'true',INFO:'synthetic only',ORIGIN:'https://test.invalid',INVITES:JSON.stringify([token]),RTDB_URL:'https://simulation.firebaseio.com',RESEARCH_UID:'simulated',FB_KEY:'stub'};
let stored=null,rev=1,conflict=false;
globalThis.fetch=async (url,options)=>{
 if(String(url).startsWith('https://identitytoolkit.googleapis.com/'))return Response.json({localId:'simulated',idToken:'fake'});
 assert.equal(url.pathname,'/research/rrci-it-1/'+token+'.json');
 if(options.method==='PUT'){
  if(conflict||options.headers['if-match']!==String(rev))return new Response(null,{status:412});
  stored=JSON.parse(options.body);rev++;
 }
 return Response.json(stored,{headers:{ETag:String(rev)}});
};
async function call(op,data,ok=true){
 const r=await worker.fetch(new Request(env.ORIGIN,{method:'POST',headers:{Origin:env.ORIGIN},body:JSON.stringify({study:env.STUDY,version:env.VERSION,code,op,data})}),env);
 assert.equal(r.ok,ok,op);return r.json()
}
const answers=p=>p.items.map(q=>({id:q.id,value:q.choices.length?0:'',reason:q.reasons.length?0:null,order:q.choices.map((_,i)=>i),whyOrder:q.reasons.map((_,i)=>i),ms:500}));
await call('info');await call('join',{adult:false,confirm:true},false);assert.equal(stored,null);
const pre=await call('join',{adult:true,confirm:true});assert.equal(pre.items.length,13);
assert.equal(stored.consent.confirmed,true);
conflict=true;await call('pre',answers(pre),false);conflict=false;
await call('pre',answers(pre));await call('pre',answers(pre),false);
const post=await call('game',{outcome:'lost',events:[[6,111,0,0,0,0]]});assert.equal(post.items.length,13);
assert.equal((await call('post',answers(post))).phase,'wait');
stored.post_at-=8*86400000;
const delayed=await call('status');assert.equal(delayed.items.length,8);
assert.equal((await call('delayed',answers(delayed))).phase,'done');
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({[token]:stored}),{flag:'wx'});
env.ACTIVE='false';await call('withdraw');assert.equal(stored,null);
console.log('Simulated Firebase REST flow passed');
