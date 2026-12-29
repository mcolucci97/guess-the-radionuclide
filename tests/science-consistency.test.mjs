import test from 'node:test';
import assert from 'node:assert/strict';
import {be,xe,Ge,qe,ze,formatQuery} from '../src/engine/advanced.js';
import {matchesStrategy} from '../src/tutorial/science.js';
import {propertyText} from '../src/learning/gameplay.js';
const query=id=>({type:'parsed',queryType:'concept',conceptId:'physics.'+id,negated:false});
test('Nuclear line list, icon and affirmative/negative answers agree',()=>{
 for(const card of be){
  const q=query('gamma'),yes=card.nuclear.gammaLines.some(l=>l.intensityPercent>=1);
  assert.equal(Ge(card,q).yes,yes,card.id);
  assert.equal(Ge(card,{...q,negated:true}).yes,!yes);
  assert.equal(card.modes.includes('gamma'),yes);
 }
 assert.equal(Ge({},query('gamma')).type,'unsupported');
 for(const lang of ['it','en','fr'])assert.match(formatQuery(query('gamma'),lang),/1 *%/);
});
test('All beta branches agree across the tutorial and game',()=>{
 for(const c of be)for(const [key,id] of [['betaMinus','beta_minus'],['betaPlus','beta_plus']]){
 const result=Ge(c,query(id));assert.equal(matchesStrategy(c,key),result.type==='ok'?result.yes:null,c.id);
 }
});
test('Quantitative Scientist suggestions and mean life feedback',()=>{
 for(const lang of ['it','en','fr']){
 const questions=qe('adult','expert',lang);
 assert.equal(ze(questions[3],lang).property,'N');
 assert.equal(ze(questions[4],lang).property,'halfLifeSeconds');
 assert.match(propertyText(xe['F-18'],{property:'meanLifeSeconds'},lang),/τ.*2[.,]64/);
 }
});
