import React,{useState,useRef} from 'react';
import {LearningEngine} from '../learning/engine.js';
import {MemoryProfileStore} from '../learning/profileStore.js';
import {EVENT_TYPES} from '../learning/events.js';
const h=React.createElement;
const shuffle=a=>a.map((_,i)=>i).reduce((r,i)=>{r.splice(Math.floor(Math.random()*(i+1)),0,i);return r},[]);
const button=(text,onClick,disabled=false)=>h('button',{type:'button',onClick,disabled,style:{padding:12,border:'1px solid #176a78',borderRadius:10,margin:'5px 0',textAlign:'left',opacity:disabled?.5:1}},text);
export default function Pilot({Game}){
 const study=new URL(location.href).searchParams.get('pilot');
 const preview=study==='preview';
 const [code,C]=useState(''),[page,P]=useState(preview?{phase:'info',info:'Anteprima per il ricercatore. Tutte le domande sono reali. Nessun dato viene inviato allo studio. Ricaricando si perde la prova.'}:{phase:'code'}),[err,E]=useState(''),[busy,B]=useState(false),[agree,A]=useState(false),[index,I]=useState(0),[choice,V]=useState(null),[why,W]=useState(null);
 const session=useRef({}),s=session.current;
 async function send(op,data){
 if(s.busy)return;s.busy=true;B(true);E('');
 try{
 let p;
 if(preview){
 const forms=(await import('../../pilot/forms.json',{with:{type:'json'}})).default;
 const route={join:['pre','A'],pre:['game'],game:['post','B'],post:['wait'],status:['delayed','D'],delayed:['done'],withdraw:['deleted']}[op];
 p={phase:route[0],items:structuredClone(forms[route[1]]||null),arm:'learning'};
 if(op==='withdraw'){s.answers=[];s.events=[];s.engine=null}
 }else{
 const cfg=await fetch('./pilot-config.json',{cache:'no-store'}).then(r=>r.json());
 if(study!=='rrci-it-1'||cfg.version!=='rrci-it-1.0'||cfg.enabled!==true||!/^https:\/\//.test(cfg.endpoint))throw Error();
 const res=await fetch(cfg.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({study,code:code.trim(),version:s.version,op,data}),signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw Error();p=await res.json();}
 if(op==='info'){if(p.version!=='rrci-it-1.0')throw Error();s.version=p.version;p.phase='info'}
 if(p.items){s.answers=[];I(0);V(null);W(null);p.items=p.items.map(q=>({...q,order:shuffle(q.choices),whyOrder:shuffle(q.reasons)}));s.start=Date.now()}
 if(p.phase==='game'){
 s.events=[];s.begin=Date.now();
 const research={recordEvent(e){const a=e.payload;s.events.push([EVENT_TYPES.indexOf(e.type),Date.now()-s.begin,a.yesCount??-1,a.noCount??-1,a.candidateCountBefore??-1,a.candidateCountAfter??-1])}};
 s.engine=new LearningEngine({store:new MemoryProfileStore(),research});await s.engine.ready;
 s.engine.control=p.arm==='control';
 }
 P(p)
 }catch{E('Invio non confermato. Verifica la connessione e il codice. Riprendi per controllare la fase salvata.')}finally{s.busy=false;B(false)}
 }
 const q=page.items?.[index],phase=page.phase;
 function next(){
 s.answers[index]={id:q.id,value:choice??"",reason:why,order:q.order,whyOrder:q.whyOrder,ms:Math.max(0,Date.now()-s.start)};
 if(index===page.items.length-1)return send(phase,s.answers);
 I(index+1);V(null);W(null);s.start=Date.now()
 }
 const withdraw=button('Ritira e cancella i dati',()=>{if(confirm('Eliminare definitivamente le risposte associate al codice?'))send('withdraw')},busy||(!preview&&!code));
 const notice=err&&h('div',{role:'alert'},err,s.version&&button('Riprendi fase salvata',()=>send('status'),busy));
 if(phase==='game')return h(React.Fragment,null,h('div',{style:{padding:8}},preview?'Anteprima · Una partita':'Studio · Una partita',preview&&button('Simula fine partita',()=>send('game')),withdraw,notice),h(Game,{pilot:s.engine,onPost:()=>send('game',{events:s.events,outcome:s.engine.match.outcome})}));
 return h('main',{lang:'it',style:{maxWidth:720,margin:'5vh auto',padding:24,display:'grid',gap:12,lineHeight:1.55,background:'white',color:'#173550'}},
 h('h1',{style:{fontSize:24,fontWeight:700}},preview?'RRCI 1.0 · Anteprima di collaudo':'RRCI 1.0 · Studio sulla radioattività'),
 phase==='code'&&h(React.Fragment,null,'Inserisci il codice personale anche per tornare al test differito.',h('input',{placeholder:'Codice personale',value:code,style:{padding:12,border:'1px solid'},onChange:e=>C(e.target.value)}),button('Leggi le informazioni',()=>send('info'),busy||!code)),
 phase==='info'&&h(React.Fragment,null,!preview&&h('p',null,'Partecipazione facoltativa. Una partita con o senza aiuti assegnati a caso, due prove da 13 domande e un richiamo da 8 tra 7 e 14 giorni. Conserva il codice personale. Per rifiutare puoi tornare al gioco normale senza iscriverti.'),h('p',{style:{whiteSpace:'pre-wrap'}},page.info),h('label',null,h('input',{type:'checkbox',checked:agree,onChange:e=>A(e.target.checked)}),preview?' Avvia la simulazione senza iscrivermi.':' Sono maggiorenne, ho letto le informazioni e scelgo volontariamente di partecipare.'),button(preview?'Avvia anteprima':'Partecipa o riprendi',()=>send('join',{adult:true,confirm:agree}),!agree||busy)),
 q&&h(React.Fragment,null,h('progress',{value:index+1,max:page.items.length}),h('p',null,({pre:'Prima della partita',post:'Dopo la partita',delayed:'A distanza'})[phase]+' · '+(index+1)+' / '+page.items.length),h('strong',null,q.text),
 q.order.length?q.order.map(i=>button((choice===i?'● ':'○ ')+q.choices[i],()=>V(i),busy)):h(React.Fragment,null,'Evita nomi e informazioni personali. Puoi lasciare vuoto.',h('textarea',{maxLength:500,style:{border:'1px solid',padding:12},value:choice??'',onChange:e=>V(e.target.value)})),
 q.why&&h('strong',null,q.why),...q.whyOrder.map(i=>button((why===i?'● ':'○ ')+q.reasons[i],()=>W(i),busy)),
 button(index+1===page.items.length?(preview?'Prosegui':'Invia risposte'):'Avanti',next,busy||!!q.order.length&&choice===null||!!q.whyOrder.length&&why===null)),
 phase==='wait'&&preview&&button('Simula il giorno 7',()=>send('status')),phase==='wait'&&!preview&&'Grazie. Conserva il codice e torna con lo stesso link dal '+new Date(page.due).toLocaleString('it')+' per sette giorni.',
 phase==='done'&&'Grazie, lo studio è concluso.',phase==='expired'&&'La finestra per il test differito è terminata.',phase==='deleted'&&'Dati eliminati.',notice,phase!=='deleted'&&!preview&&withdraw,h('a',{href:'./'},'Esci e torna al gioco normale'));
}
