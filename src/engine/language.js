import {phraseKey} from './phraseKey.js';
import phrases from '../data/phrases.json' with {type:'json'};
const units=[
 [1,'s|sec|second[ois]?|secondes?'],[60,'min|minut[io]|minutes?'],[3600,'h|hrs?|or[ae]|hours?|heures?'],[86400,'d|days?|giorn[oi]|jours?'],[604800,'weeks?|settiman[ae]|semaines?'],[31557600,'y|yrs?|years?|ann[oi]|ans?|annees?']
];
function scale(u){return units.find(([,rule])=>new RegExp('^(?:'+rule+')$').test(u))?.[0]}
const aliases=[
 [/\b(?:controlli non distruttivi|non destructive testing|non-destructive[- ]testing|industrial radiography|inspect welds|controle non destructif|inspection des soudures)\b/,'industry.radiography'],
 [/\b(?:cattura (?:un |un.?)?elettrone orbitale|captures? an orbital electron|capture un electron orbital|cattura elettronica|electron capture|capture electronique)\b/,'physics.electron_capture'],
 [/\b(?:positron emission tomography|tomografia (?:a|ad) emissione di positroni|tomographie par emission de positons?)\b/,'medical.pet'],
 [/\b(?:emettitore di positroni|positron emitter|emetteur de positons?)\b/,'physics.beta_plus'],
 [/\b(?:si trova in natura|naturally occurring|occurs? naturally|existe a l.etat naturel|present dans la nature)\b/,'nature.natural'],
 [/\b(?:non[- ]?metall[oi]|non[- ]?metal)\b/,'chemistry.nonmetal'],
 [/\b(?:isomeric transition|transizione isomerica|transition isomerique|mode de desintegration it)\b/,'physics.isomeric_transition'],
 [/\b(?:alpha emitter|emettitore alfa|emetteur alpha)\b/,'physics.alpha'],
 [/\b(?:beta minus emitter|emetteur beta moins|emettitore beta meno|electrons beta)\b/,'physics.beta_minus'],
 [/\b(?:applications contre le cancer|cancer treatment|trattamento oncologico)\b/,'medical.cancer']
];
export function understand(text,lang,neg){
 const key=phraseKey(text),base={type:'parsed',original:text,language:lang,negated:false};
 const concept=(id,negated=false)=>({...base,queryType:'concept',conceptId:id,negated});
 const ask=reason=>({type:'clarify',reason});
 const initial=key.match(/^(?:(?:il |le |the |does the )?(nome|nom|name|simbolo|symbole|symbol) (?:inizia con|commence(?:-t-il)? par|starts? with)) ['"]?([a-z])['"]?$/);
 if(initial)return {...base,queryType:'text',property:initial[1].startsWith('s')?'symbolStartsWith':'nameStartsWith',conceptId:initial[1].startsWith('s')?'identity.symbol_starts_with':'identity.name_starts_with',value:initial[2]};
 const color=key.match(/^(?:la scheda contiene una zona|la fiche comporte-t-elle une zone|does the card have(?: an?)?) +([a-z]+)(?: area)?$/);
 if(color){
 const id=({gialla:'yellow',jaune:'yellow',yellow:'yellow',blue:'blue',blu:'blue',bleue:'blue',orange:'orange',arancione:'orange',rossa:'red',rouge:'red',red:'red',verde:'green',verte:'green',green:'green'})[color[1]];
 if(id)return concept('visual.'+id);
 }
 if(Object.hasOwn(phrases,key))return concept(phrases[key]);
 let s=key.replace(/(\d),(\d)/g,'$1.$2').replace(/≥/g,'>=').replace(/≤/g,'<=').replace(/\b(?:un|una|une|one|an|a) (?=hour|day|week|year|minute|second|or[ae]\b|giorno|anno|settimana|heure|jour|semaine|an\b)/g,'1 ').replace(/un'ora/g,'1 ora');
 if(/\bnombre de masse atomique\b/.test(s))return ask('ambiguous_mass');
 if(/\b(?:n,\s*γ|n,\s*gamma)\s*\)/.test(s)&&/sezione d.urto|cross section|section efficace/.test(s)&&!/\d/.test(s)&&!/\b(?:non|not|pas|and|et|ou|or)\b/.test(s)&&/scheda|card|fiche/.test(s))return concept('expert.ngatlas_capture_data');
 const op=s.match(/^(?:ha |has |is |est-ce que )?(z|a|n|t½|t1\/2|τ)\s*(>=|<=|>|<|=)\s*(\d+(?:\.\d+)?)\s*([a-z]*)$/);
 if(op){
 const [,p,o,v,u]=op,atom=/^[zan]$/.test(p);
 if(atom?(u||!Number.isInteger(+v)):!scale(u))return ask('units');
 return {...base,queryType:'numeric',property:atom?p.toUpperCase():p==='τ'?'meanLifeSeconds':'halfLifeSeconds',operator:o==='='?'==':o,value:+v*(atom?1:scale(u))};
 }
 const half=/\b(?:emivita|tempo di dimezzamento|half[ -]?life|demi[ -]?vie|periode radioactive)\b|t½/.test(s);
 const mean=/\b(?:mean[ -]?life|vita media|vie moyenne)\b/.test(s);
 if(half&&mean)return ask('two_quantities');
 if(half||mean){
 const property=half?'halfLifeSeconds':'meanLifeSeconds';
 const range=s.match(/\b(?:tra|fra|between|entre) (\d+(?:\.\d+)?)\s*([a-z]*) (?:e|and|et) (\d+(?:\.\d+)?)\s*([a-z]+)$/);
 if(range&&!/\se\s/i.test(text.split(/\b(?:tra|fra|between|entre)\b/i)[0])&&!/\b(?:non|not|ne|pas|without|sans|no)\b/.test(s)&&!/[?]|\b(?:and|et|oppure|or|ou|alfa|alpha|beta|gamma|pet|spect|tep)\b/.test(s.slice(0,range.index))){
 const min=+range[1]*scale(range[2]||range[4]),max=+range[3]*scale(range[4]);
 return min<=max?{...base,queryType:'range',property,min,max}:ask('units');
 }
 const m=s.match(/(>=|<=|>|<|=|at least|at most|no more than|no less than|almeno|al massimo|non oltre|non piu di|non meno di|au moins|au plus|pas plus de|pas moins de|under|over|above|below|less than|more than|shorter than|longer than|piu di|meno di|superiore a|inferiore a|plus de|moins de|superieure? a|inferieure? a)\s*(\d+(?:\.\d+)?)\s*([a-z]+)$/);
 if(m&&!/\se\s/i.test(text)&&scale(m[3])&&!/\d|\b(?:non|ne|not|pas|and|or|et|ou|o|beta|alpha|alfa|gamma|pet|spect|tep)\b/.test(s.slice(0,m.index))){
 const k=m[1],operator=/^(>=|at least|no less than|almeno|non meno di|au moins|pas moins de)$/.test(k)?'>=':/^(<=|at most|no more than|al massimo|non oltre|non piu di|au plus|pas plus de)$/.test(k)?'<=':k==='='?'==':/^(<|under|below|less|shorter|meno|inferior|inferieur|moins)/.test(k)?'<':'>';
 return {...base,queryType:'numeric',property,operator,value:+m[2]*scale(m[3])};
 }
 }
 if(/\b(?:and|or|et|ou|oppure|solo|only|seulement|exclusivement|o)\b/.test(s)||/\se\s/i.test(text)||/\d/.test(s))return null;
 const matches=aliases.filter(([re])=>re.test(s));
 if(matches.length>1)return ask('compound_question');
 if(matches.length&&/\b(?:pure|puro|soltanto|esclusivamente|exclusively)\b/.test(s))return ask('exclusive_decay');
 if(matches.length)return concept(matches[0][1],neg(s.replace(/non distruttivi|non destructif|non[- ]destructive/g,'ndt').replace(/non[- ]?metal\w*/g,'metal')));
 return null;
}
export function hint(reason,lang){
 const hints={
 ambiguous_mass:['Intendi Z (protoni) o A (nucleoni)?','Do you mean Z (protons) or A (nucleons)?','Veux-tu dire Z (protons) ou A (nucléons) ?'],
 beta_ambiguous:['Intendi β− (elettroni) oppure β+ (positroni)?','Do you mean β− (electrons) or β+ (positrons)?','Parles-tu de β− (électrons) ou de β+ (positons) ?'],
 compound_question:['Chiedi una proprietà alla volta.','Ask about one property at a time.','Pose une question sur une seule propriété à la fois.'],
 units:['Controlla unità ed estremi. Esempio: T½ < 2 h.','Check units and bounds. Try T½ < 2 h.','Vérifie les unités et les bornes. Essaie T½ < 2 h.'],
 two_quantities:['Scegli emivita T½ o vita media τ.','Choose half-life T½ or mean life τ.','Choisis la demi-vie T½ ou la vie moyenne τ.']
 };
 return hints[reason]?.[['it','en','fr'].indexOf(lang)];
}
