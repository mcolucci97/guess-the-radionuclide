import React,{useState,useEffect,useRef} from 'react';
import {LearningEngine} from '../learning/engine.js';
import {MemoryProfileStore} from '../learning/profileStore.js';
const h=React.createElement;
const text=lang=>(it,en,fr)=>({it,en,fr}[lang]||en);
const box={background:'#eef9f8',color:'#11364a',border:'1px solid #98d4ce',borderRadius:18,padding:18,lineHeight:1.55,margin:'16px auto',maxWidth:680};
const btn=(label,onClick,disabled=false,alt=false)=>h('button',{type:'button',onClick,disabled,style:{padding:'10px 15px',margin:'8px 8px 0 0',border:'1px solid #126b70',borderRadius:12,fontWeight:700,color:alt?'#12575c':'white',background:alt?'white':'#126b70',opacity:disabled?.45:1}},label);
const remember=()=>{try{sessionStorage.setItem('rn-demo-seen','1')}catch{}};
export function Invite({lang}){
 const t=text(lang);
 const [open,set]=useState(()=>{try{return !sessionStorage.getItem('rn-demo-seen')}catch{return true}});
 function close(){remember();set(false)}
 const [live,setLive]=useState(false);
 useEffect(()=>{let mounted=true;fetch('./pilot-config.json',{cache:'no-store'}).then(r=>r.json()).then(c=>{if(mounted&&c.enabled===true&&c.version==='rrci-it-1.0'&&/^https:\/\//.test(c.endpoint))setLive(true)}).catch(()=>{});return()=>{mounted=false}},[]);
 const label=t('Partecipa alla ricerca','Take part in research','Participer à la recherche');
 if(!open)return btn(label+(live?' · RRCI':' · Demo'),()=>set(true),false,true);
 return h('aside',{style:box,lang},h('small',null,live?'RRCI 1.0 · IT · 18+':'DEMO · '+t('Iscrizioni chiuse','Enrolment closed','Inscriptions fermées')),
 h('h2',{style:{fontSize:21,fontWeight:800}},label),
 live&&h('div',null,h('p',null,t('Studio volontario in italiano per adulti con codice. Leggi l’informativa prima di decidere.','Voluntary study in Italian for adults with a code. Read the information before deciding.','Étude volontaire en italien pour adultes munis d’un code. Consultez la notice avant de décider.')),
 btn(t('Accedi con il codice','Enter with code','Accéder avec le code'),()=>{remember();location.assign('?pilot=rrci-it-1')})),
 !live&&h('p',null,t('Il gioco aiuta a capire la radioattività? Prova il percorso dello studio senza iscriverti. Nessuna risposta viene inviata.','Does the game help you understand radioactivity? Try the study without enrolling. No answers are sent.','Le jeu aide-t-il à comprendre la radioactivité ? Essayez le parcours sans inscription. Aucune réponse ne sera envoyée.')),
 btn(t('Prova la demo breve','Short demo','Démo courte'),()=>{remember();location.assign('?demo='+lang)}),
 btn(t('Continua senza partecipare','Continue without participating','Continuer sans participer'),close,false,true));
}
export function Demo({Game,lang}){
 const t=text(lang),[phase,set]=useState('info'),[ok,agree]=useState(false),[scores,save]=useState([]),[engine,start]=useState(null);
 const top=useRef(null);
 useEffect(()=>{top.current?.focus();window.scrollTo(0,0)},[phase]);
 const exit=()=>{save([]);start(null);agree(false);set('exit');location.replace('?lang='+lang)};
 const cancel=btn(t('Esci e cancella la prova','Exit and clear demo','Quitter et effacer la démo'),exit,false,true);
 const title=t('Studio sull’apprendimento','Learning study','Étude sur l’apprentissage');
 const step={pre:t('Prima della partita','Before the game','Avant la partie'),post:t('Dopo la partita','After the game','Après la partie'),delayed:t('A distanza','Follow-up','À distance')};
 const questions={
 pre:[t('Dopo una emivita, quanti nuclei iniziali restano in media su 100, senza nuovi apporti?','After one half-life, how many of 100 original nuclei remain on average?','Après une période, combien des 100 noyaux initiaux reste-t-il en moyenne ?'),['25','50','75'],1],
 post:[t('Quanti dei 200 nuclei iniziali restano in media dopo due emivite?','How many of 200 original nuclei remain on average after two half-lives?','Combien des 200 noyaux initiaux reste-t-il en moyenne après deux périodes ?'),['50','100','150'],0],
 delayed:[t('In un campione isolato con un solo radionuclide che decade in un nucleo stabile, da 80 Bq a quanti Bq dopo una emivita?','An isolated sample contains one radionuclide decaying to a stable daughter. Starting at 80 Bq, what activity remains after one half-life?','Un échantillon isolé contient un seul radionucléide donnant un noyau stable. Quelle activité reste-t-il après une période si elle valait 80 Bq au départ ?'),['20 Bq','80 Bq','40 Bq'],2]};
 function begin(){
 const e=new LearningEngine({store:new MemoryProfileStore(),research:{recordEvent(){}}});
 e.control=Math.random()<.5;start(e);set('pre');
 }
 const q=questions[phase];
 const heading=h('h1',{ref:top,tabIndex:-1,style:{fontSize:22,fontWeight:800}},'DEMO · '+(step[phase]||title));
 if(phase==='game')return h(React.Fragment,null,h('aside',{style:box},heading,engine.control?t('Controllo','Control','Témoin'):t('Aiuti didattici','Learning aids','Aides pédagogiques'),h('br'),btn(t('Simula fine partita','Simulate game end','Simuler la fin de partie'),()=>set('post')),cancel),h(Game,{pilot:engine,initialLang:lang,onPost:()=>set('post'),postLabel:step.post}));
 return h('main',{style:box,lang},heading,
 phase==='info'&&h(React.Fragment,null,
 h('p',null,t('Vogliamo confrontare il gioco con e senza aiuti didattici. Il gruppo viene assegnato a caso. La prova include una domanda prima, una dopo e un richiamo simulato a 7 giorni.','We compare play with and without learning aids. Assignment is random. Try one question before, one after and a simulated follow-up at day 7.','Nous comparons le jeu avec et sans aides pédagogiques. Le groupe est tiré au sort. Une question avant, une après et un rappel simulé à 7 jours.')),
 h('p',{style:{margin:'16px 0'}},t('È una simulazione facoltativa. Non presti consenso alla ricerca. Le risposte di esempio restano in memoria fino all’uscita o al ricaricamento. Puoi interrompere quando vuoi.','This optional simulation does not enrol you or record research consent. Practice answers stay in memory until you exit or reload. Stop at any time.','Cette simulation facultative ne vous inscrit pas et ne recueille aucun consentement de recherche. Les réponses restent en mémoire jusqu’à la sortie ou au rechargement. Arrêt possible à tout moment.')),
 h('label',null,h('input',{type:'checkbox',checked:ok,onChange:e=>agree(e.target.checked)}),' ',t('Ho capito e voglio provare la demo.','I understand and want to try the demo.','Je comprends et souhaite essayer la démo.')),h('br'),
 btn(t('Inizia','Start','Commencer'),begin,!ok)),
 q&&h('section',{key:phase},h('p',null,q[0]),...q[1].map((v,i)=>btn(v,()=>{save([...scores,i===q[2]]);set(({pre:'game',post:'wait',delayed:'done'})[phase])}))),
 phase==='wait'&&btn(t('Simula il ritorno dopo 7 giorni','Simulate return after 7 days','Simuler le retour après 7 jours'),()=>set('delayed')),
 phase==='done'&&h('div',null,h('strong',null,t('Prova conclusa','Demo complete','Démo terminée')), ...Object.keys(step).map((k,i)=>h('p',{key:k},step[k]+' · '+(scores[i]?'✓':'×')+' · '+questions[k][1][questions[k][2]])),
 h('p',null,t('A ogni emivita il valore atteso si dimezza. Questi esempi non misurano l’efficacia del gioco.','The expected value halves each half-life. These examples do not measure game effectiveness.','La valeur attendue est divisée par deux à chaque période. Ces exemples ne mesurent pas l’efficacité du jeu.'))),
 cancel);
}
