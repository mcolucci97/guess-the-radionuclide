import fs from 'node:fs';
import {ze} from '../src/engine/advanced.js';
for(let l of ['it','en','fr']){
let total=0,bad=[];
for(let r of fs.readFileSync('training/parser-corpus-v2.jsonl','utf8').trim().split('\n').map(JSON.parse)){
 if(r.lang!==l||r.split!==(process.argv[2]||'test'))continue;
 total++;let q=ze(r.text,l);if(!Object.entries(r.target).every(([k,v])=>q[k]===v))bad.push([r.text,r.target.conceptId||r.target.property||r.target.type,q.conceptId||q.property||q.type])
}
console.log(l,total-bad.length,'of',total,bad.slice(0,Number(process.argv[3]||0)))}
