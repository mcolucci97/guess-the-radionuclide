import test from 'node:test';
import assert from 'node:assert/strict';
import {be,Ge} from '../src/engine/advanced.js';
test('All cards match the displayed decay modes',()=>{
assert.equal(be.length,59);
for(const c of be)for(const [id,m] of Object.entries({alpha:'alpha',beta_minus:'beta-',beta_plus:'beta+',electron_capture:'ec',isomeric_transition:'it',spontaneous_fission:'sf',gamma:'gamma'})){
 const q=Ge(c,{type:'parsed',queryType:'concept',conceptId:'physics.'+id,negated:false});
 if(q.type==='ok')assert.equal(c.modes.includes(m),q.yes,c.id+' '+m);
}
assert.equal(be.find(c=>c.id==='K-40').intensities['beta+'],.001)
});
