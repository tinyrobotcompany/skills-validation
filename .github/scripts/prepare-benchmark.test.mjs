import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,existsSync,rmSync} from 'node:fs';
import {prepare} from '../../scripts/prepare-benchmark.mjs';
test('export omits repository history, tests and answers and creates four explicit treatments',()=>{
 const dir=mkdtempSync('.artifacts/export-test-');
 try{
  const manifest=prepare(dir);
  assert.equal(manifest.configurations.length,4);
  assert.equal(manifest.isolationVerified,false);
  assert.ok(!existsSync(dir+'/subject/.git'));
  assert.ok(!existsSync(dir+'/subject/tests'));
  assert.ok(!existsSync(dir+'/subject/answer-key.json'));
  assert.ok(existsSync(dir+'/subject/backend/Application.cs'));
  assert.equal(JSON.parse(readFileSync(dir+'/manifest.json')).subjectHash,manifest.subjectHash);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
