import fs from 'node:fs';
import {phraseKey} from '../src/engine/phraseKey.js';
const map=new Map();
for(const row of fs.readFileSync('training/parser-corpus-v2.jsonl','utf8').trim().split('\n').map(JSON.parse)){
 if(row.split!=='train'||row.target.queryType!=='concept'||row.target.negated)continue;
 const key=phraseKey(row.text),id=row.target.conceptId;
 if(key.length<6)continue;
 map.set(key,map.has(key)&&map.get(key)!==id?null:id);
}
fs.writeFileSync('src/data/phrases.json',JSON.stringify(Object.fromEntries([...map].filter(([,v])=>v).sort()),null,1)+'\n');
