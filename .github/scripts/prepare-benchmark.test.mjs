import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,existsSync,rmSync,mkdirSync,writeFileSync,symlinkSync} from 'node:fs';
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

test('skills are frozen by content and symlinked inputs are refused',()=>{
 const base=mkdtempSync('.artifacts/skills-test-');
 try {
  for(const name of ['ethical-hacking','gdpr-compliance-review','eu-ai-act-compliance-review']){mkdirSync(base+'/'+name);writeFileSync(base+'/'+name+'/SKILL.md','# Skill');}
  const manifest=prepare(base+'/export',base);
  assert.match(manifest.skillHash,/^[a-f0-9]{64}$/);
  symlinkSync('SKILL.md',base+'/ethical-hacking/link.md');
  assert.throws(()=>prepare(base+'/refused',base),/symlinks/);
 }finally{rmSync(base,{recursive:true,force:true});}
});
