import {storage} from './firebase.js';
import forms from './forms.json' with {type:'json'};
const day=86400000;
export function validate(form,answers){
 return Array.isArray(answers)&&answers.length===forms[form].length&&forms[form].every((q,i)=>{
 const r=answers[i],valid=(a,n)=>Number.isInteger(a)&&a>=0&&a<n;
 const order=(a,n)=>Array.isArray(a)&&a.length===n&&new Set(a).size===n&&a.every(x=>valid(x,n));
 return r&&Object.keys(r).every(k=>['id','value','reason','order','whyOrder','ms'].includes(k))&&r.id===q.id&&Number.isSafeInteger(r.ms)&&r.ms>=0&&order(r.order,q.choices.length)&&order(r.whyOrder,q.reasons.length)&&(q.choices.length?valid(r.value,q.choices.length):typeof r.value==='string'&&r.value.length<=500)&&(q.reasons.length?valid(r.reason,q.reasons.length):r.reason===null)
 })
}
export default {async fetch(req,env){
 const headers={'Access-Control-Allow-Origin':env.ORIGIN,'Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'};
 const reply=(obj,status=200)=>Response.json(obj,{status,headers}),fail=()=>reply({error:'Operazione non disponibile. Verifica codice e fase.'},409);
 if(!env.ORIGIN||req.headers.get('Origin')!==env.ORIGIN)return new Response(null,{status:403});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST'||!env.STUDY||!env.VERSION)return fail();
 try{
 const raw=await req.text();if(raw.length>32000)return fail();
 const {study,code,op,data,version}=JSON.parse(raw);
 if(!['rrci-it-1','synthetic'].includes(study)||env.VERSION!=='rrci-it-1.0')return fail();
 if(typeof code!=='string'||study!==env.STUDY||!/^[-_a-zA-Z0-9]{24,80}$/.test(code||''))return fail();
 const token=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code))),b=>b.toString(16).padStart(2,'0')).join('');
 const sql=(q,...args)=>env.DB.prepare(q).bind(...args),get=()=>sql('SELECT * FROM pilot WHERE study=? AND token=?',study,token).first();
 const permitted=JSON.parse(env.INVITES||'[]').includes(token);
 if(!permitted)return fail();
 const fb=env.RTDB_URL?await storage(env,study,token):null;
 let row=fb?fb.row:await get(),now=Date.now();
 if(op==='withdraw'&&row){if(fb)await fb.put(null);else await sql('DELETE FROM pilot WHERE study=? AND token=?',study,token).run();return reply({phase:'deleted'})}
 if(env.ACTIVE!=='true'||!env.INFO||!JSON.parse(env.INVITES||'[]').includes(token))return fail();
 if(op==='info')return reply({info:env.INFO,version:env.VERSION});
 if(version!==env.VERSION)return fail();
 if(op==='join'&&(!data?.adult||data.adult!==true||data.confirm!==true))return fail();
 if(op==='join'&&!row){
 const bit=crypto.getRandomValues(new Uint8Array(1))[0];
 if(fb){
 row={study,token,pid:crypto.randomUUID(),arm:bit&1?'learning':'control',sequence:bit&2?'AB':'BA',version,phase:'pre',created:now,updated:now,consent:{adult:true,confirmed:true,at:now,version,info:env.INFO}};
 await fb.put(row);
 }else{
 await sql('INSERT OR IGNORE INTO pilot(study,token,pid,arm,sequence,version,phase,created,updated) VALUES(?,?,?,?,?,?,?,?,?)',study,token,crypto.randomUUID(),bit&1?'learning':'control',bit&2?'AB':'BA',version,'pre',now,now).run();row=await get()}
 }
 if(!row||row.version!==version)return fail();
 if(op!=='join'&&op!=='status'){
 if(op!==row.phase||!['game','pre','post','delayed'].includes(op))return fail();
 if(op==='delayed'&&(now-row.post_at<7*day||now-row.post_at>14*day))return fail();
 let value;
 if(op==='game'){
 if(!['won','lost'].includes(data.outcome)||!Array.isArray(data.events)||data.events.length>500||!data.events.every(e=>Array.isArray(e)&&e.length===6&&e.every(Number.isSafeInteger))||!data.events.some(e=>e[0]===6))return fail();
 value={outcome:data.outcome,events:data.events};
 }else{
 const form=op==='delayed'?'D':row.sequence[op==='pre'?0:1];
 if(!validate(form,data))return fail();value=data
 }
 const next={pre:'game',game:'post',post:'delayed',delayed:'done'}[op];
 if(fb){
 row={...row,[op]:JSON.stringify(value),phase:next,updated:now,...(op==='post'?{post_at:now}:{})};
 await fb.put(row);
 }else{
 await sql('UPDATE pilot SET '+op+'=?,phase=?,updated=?'+(op==='post'?',post_at=?':'')+' WHERE study=? AND token=? AND phase=?',JSON.stringify(value),next,now,...(op==='post'?[now]:[]),study,token,op).run();row=await get();}
 }
 const elapsed=now-row.post_at;
 const phase=row.phase==='delayed'?(elapsed<7*day?'wait':elapsed>14*day?'expired':'delayed'):row.phase;
 const form=phase==='pre'?row.sequence[0]:phase==='post'?row.sequence[1]:phase==='delayed'?'D':null;
 return reply({phase,items:forms[form],arm:phase==='game'?row.arm:undefined,due:row.post_at?row.post_at+7*day:null});
 }catch{return fail()}
}};
