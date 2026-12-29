import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import worker from './worker.js';
const db=new DatabaseSync(process.argv[2]||':memory:');db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const env={ORIGIN:'https://test.invalid',ACTIVE:'true',STUDY:'synthetic',VERSION:'rrci-it-1.0',INFO:'Demo',DB:{prepare(q){const stmt=db.prepare(q);return {bind(...v){return {first:()=>stmt.get(...v),run:()=>stmt.run(...v)}}}}}};
let code;
async function call(op,data,ok=true){
 const res=await worker.fetch(new Request(env.ORIGIN,{method:'POST',headers:{Origin:env.ORIGIN},body:JSON.stringify({study:env.STUDY,code,op,data,version:env.VERSION})}),env);
 assert.equal(res.ok,ok,op);return res.json()
}
for(let i=0;i<32;i++){
 code=crypto.randomUUID();env.INVITES=JSON.stringify([createHash('sha256').update(code).digest('hex')]);
 const join={adult:true,confirm:true};
 await call('join',{},false);const pre=await call('join',join);assert.equal(pre.phase,'pre');
 await call('post',[],false);await call('pre',[],false);
 const answers=p=>p.items.map((q,j)=>({id:q.id,value:q.choices.length?(i+j)%2:'',reason:q.reasons.length?0:null,order:q.choices.map((_,k)=>k),whyOrder:q.reasons.map((_,k)=>k),ms:2300}));
 const game=await call('pre',answers(pre));assert.equal(game.phase,'game');await call('pre',answers(pre),false);
 if(i===0){await call('withdraw');continue}
 if(i===1)continue;
 const post=await call('game',{events:[[6,110,0,0,0,0]],outcome:'won'});
 assert.equal(post.phase,'post');assert.equal((await call('post',answers(post))).phase,'wait');await call('delayed',[],false);
 db.exec("UPDATE pilot SET post_at=post_at-691200000 WHERE phase='delayed'");
 const delayed=await call('status');assert.equal(delayed.phase,'delayed');assert.equal((await call('delayed',answers(delayed))).phase,'done')
}
console.log('32 synthetic flows verified')
