import {firebaseClient} from '../multiplayer/firebaseClient.js';
import {ref,get,set,serverTimestamp} from 'firebase/database';
import forms from '../../pilot/forms.json' with {type:'json'};

export async function submit(code,op,data,s){
 if(!/^[a-f0-9]{32}$/.test(code))throw Error();
 const {database,uid}=await firebaseClient();
 const read=async path=>(await get(ref(database,path))).val();
 const key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code))),b=>b.toString(16).padStart(2,'0')).join('');
 const path='rrci/records/'+key;
 if(op==='withdraw'){
  await set(ref(database,path),true);
  s.answers=[];s.events=[];s.engine=null;
  return {phase:'deleted'};
 }
 const cfg=await read('rrci/config');
 if(!cfg?.active||!cfg.info)throw Error();
 if(op==='info'){s.info=cfg.info;return {version:'rrci-it-1.0',info:cfg.info}}
 if(s.info!==cfg.info)throw Error();
 const slot=await read('rrci/slots/'+key);
 if(!slot)throw Error();
 let row=await read(path);
 if(!row&&op==='join'&&data?.adult===true&&data.confirm===true){
  await set(ref(database,path+'/consent'),{uid,at:serverTimestamp(),adult:true,confirmed:true,info:cfg.info});
  row=await read(path);
 }
 if(row?.consent?.uid!==uid)throw Error();
 if(['pre','game','post','delayed'].includes(op)){
  await set(ref(database,path+'/'+op),{at:serverTimestamp(),payload:JSON.stringify(data)});
  row=await read(path);
 }
 const due=row.post?.at+7*86400000;
 const now=Date.now()+((await read('.info/serverTimeOffset'))||0);
 const phase=!row.pre?'pre':!row.game?'game':!row.post?'post':row.delayed?'done':now<due?'wait':now>due+7*86400000?'expired':'delayed';
 const f=phase==='pre'?slot.sequence[0]:phase==='post'?slot.sequence[1]:phase==='delayed'?'D':null;
 return {phase,due,arm:slot.arm,items:f?structuredClone(forms[f]):null};
}
