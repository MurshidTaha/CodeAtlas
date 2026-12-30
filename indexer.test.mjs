import test from 'node:test';
import assert from 'node:assert/strict';
import {indexFiles,findReferences,isSource} from './indexer.mjs';
import {sample} from './sample.mjs';
import {buildBM25,rankDense,fuseRankings} from './retrieval.mjs';
test('indexes declarations and exact line numbers',()=>{
 const chunks=indexFiles([{path:'a.py',text:'import os\n\ndef alpha():\n    return 1\n\ndef beta():\n    return alpha()'}]);
 assert.equal(chunks.find(c=>c.symbol==='alpha').start,3);
 assert.equal(chunks.find(c=>c.symbol==='beta').start,6);
 assert.deepEqual(findReferences(chunks,'alpha').map(r=>r.line),[3,7]);
});
test('excludes dependency folders',()=>{assert.equal(isSource('project/node_modules/a.js'),false);assert.equal(isSource('src/app.ts'),true);assert.equal(isSource('.env'),false);});
test('retrieves payment function and references',()=>{
 const chunks=indexFiles(sample);const result=buildBM25(chunks)('charge_card');
 assert.ok(result.length);assert.ok(findReferences(chunks,'charge_card').length>=2);
});
test('semantic and fused rank with known vectors',()=>{
 const docs=[{id:'a'},{id:'b'}];const dense=rankDense(docs,[[1,0],[0,1]],[0,1]);
 assert.equal(dense[0].id,'b');assert.equal(fuseRankings([[{id:'b'}],dense])[0].id,'b');
});
