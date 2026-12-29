import {firebaseClient} from '../multiplayer/firebaseClient.js';
import {ref,get,set,serverTimestamp} from 'firebase/database';
import forms from '../../pilot/forms.json' with {type:'json'};

export async function submit(code,op,data,s){
 code=code.replace(/[\s\u200b-\u200d\ufeff]/g,'').toLowerCase();
 s.stage='C01 · Incolla un solo codice di 32 caratteri esadecimali da codici.txt.';
 if(!/^[a-f0-9]{32}$/.test(code))throw Error();
 s.stage='A01 · Avvio Firebase o autenticazione anonima non riusciti.';
 const {database,uid}=await firebaseClient();
 const read=async path=>(await get(ref(database,path))).val();
 if(op!=='withdraw'){
 s.stage='R01 · Lettura di rrci/config non riuscita. Controlla le regole pubblicate.';
 const cfg=await read('rrci/config');
 s.stage='R02 · rrci/config assente. Verifica dove hai importato rrci.json.';
 if(!cfg)throw Error();
 s.stage='R03 · rrci/config/active deve essere il valore booleano true.';
 if(cfg.active!==true)throw Error();
 s.stage='R04 · Informativa mancante in rrci/config/info.';
 if(typeof cfg.info!=='string'||!cfg.info.trim())throw Error();
 if(op==='info'){s.info=cfg.info;return {version:'rrci-it-1.0',info:cfg.info}}
 s.stage='R05 · Informativa aggiornata. Riapri la pagina.';
 if(s.info!==cfg.info)throw Error();
 }
 s.stage='C02 · Verifica del codice non disponibile. Usa HTTPS.';
 const key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code))),b=>b.toString(16).padStart(2,'0')).join('');
 const path='rrci/records/'+key;
 if(op==='withdraw'){
  s.stage='P04 · Ritiro non confermato.';
  await set(ref(database,path),true);
  s.answers=[];s.events=[];s.engine=null;
  return {phase:'deleted'};
 }
 s.stage='I01 · Impossibile leggere gli inviti in rrci/slots.';
 const slot=await read('rrci/slots/'+key);
 s.stage='I02 · Codice assente dalla coorte importata.';
 if(!slot)throw Error();
 s.stage='P01 · Accesso al record negato. Usa il browser iniziale e verifica le regole.';
 let row=await read(path);
 if(!row&&op==='join'&&data?.adult===true&&data.confirm===true){
  s.stage='P02 · Salvataggio consenso non confermato.';
  await set(ref(database,path+'/consent'),{uid,at:serverTimestamp(),adult:true,confirmed:true,info:s.info});
  row=await read(path);
 }
 if(row?.consent?.uid!==uid)throw Error();
 if(['pre','game','post','delayed'].includes(op)){
  s.stage='P03 · Invio fase non confermato. Riprendi per controllare.';
  await set(ref(database,path+'/'+op),{at:serverTimestamp(),payload:JSON.stringify(data)});
  row=await read(path);
 }
 const due=row.post?.at+7*86400000;
 const now=Date.now()+(row.post?((await read('.info/serverTimeOffset').catch(()=>0))||0):0);
 const phase=!row.pre?'pre':!row.game?'game':!row.post?'post':row.delayed?'done':now<due?'wait':now>due+7*86400000?'expired':'delayed';
 const f=phase==='pre'?slot.sequence[0]:phase==='post'?slot.sequence[1]:phase==='delayed'?'D':null;
 return {phase,due,arm:slot.arm,items:f?structuredClone(forms[f]):null};
}
