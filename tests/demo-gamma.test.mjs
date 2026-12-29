import test from 'node:test';
import assert from 'node:assert/strict';
import {be,xe,We,Ge,formatQuery} from '../src/engine/advanced.js';
import {interpret} from '../src/multiplayer/questions.js';
import {story} from '../src/learning/stories.js';
for(const [lang,presence,limit] of [
 ['it','Emette raggi gamma?','Emette gamma ≥ 1%?'],
 ['en','Does it emit gamma rays?','Gamma intensity at least 1%?'],
 ['fr','Émet-il des gamma ?','Gamma au moins 1 % ?']
])test('Two gamma predicates '+lang,()=>{
 const q=interpret(limit,lang);
 assert.equal(q.conceptId,'physics.gamma1');
 assert.match(formatQuery(q,lang),/1 *%/);
 assert.equal(We(xe['Rn-222'],presence,lang).yes,true);
 assert.equal(Ge(xe['Rn-222'],q,lang).yes,false);
 assert.equal(Ge(xe['Cs-137'],q,lang).yes,true);
 assert.equal(We(xe['F-18'],presence,lang).yes,false);
 assert.match(story(xe['Rn-222'],lang,'scientist'),/510 ± 2/);
 for(const c of be)assert.equal(Ge(c,q,lang).yes,c.nuclear.gammaLines.some(l=>l.intensityPercent>=1));
});
test('14 supplementary lines, atomic and annihilation photons excluded',()=>{
 const weak=be.filter(c=>c.nuclear.gammaLines.length&&c.nuclear.gammaLines.every(l=>l.intensityPercent<1));
 assert.equal(weak.length,14);
 assert.equal(xe['Rn-222'].nuclear.gammaLines[0].intensityPercent,.076);
});
