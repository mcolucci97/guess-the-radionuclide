import test from 'node:test';
import assert from 'node:assert/strict';
import {be} from '../src/engine/advanced.js';
import {story,compareClock} from '../src/learning/stories.js';
import {relationFor} from '../src/learning/content.js';
import {LearningEngine} from '../src/learning/engine.js';
import {MemoryProfileStore} from '../src/learning/profileStore.js';
test('All 59 stories and Scientist comparisons',()=>{
 for(const c of be)for(const l of ['it','en','fr']){
 const text=story(c,l,'scientist')+compareClock(c,be,l);
 assert(!/undefined|NaN|Infinity/.test(text),c.id);assert(text.includes(c.id));assert(text.includes('τ'));
 }
});
test('Scientist calculations have three distinct options and a single key',()=>{
 for(const id of ['nuclide.N','half_life.quantitative'])for(let i=0;i<100;i++){
 const r=relationFor([id],String(i));assert.equal(new Set(r.options.map(o=>o.text.it)).size,3);assert.equal(r.options.filter(o=>o.id===r.correctId).length,1)
 }
});
test('Control suppresses prompts and recap',async()=>{
 const e=new LearningEngine({store:new MemoryProfileStore()});await e.ready;e.control=true;e.start();assert.equal(e.plan({},'answer'),null);assert.equal(e.finish('won'),null);assert.equal(e.match.outcome,'won')
});
