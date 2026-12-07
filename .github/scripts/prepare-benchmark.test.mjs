import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,existsSync,rmSync,mkdirSync,writeFileSync,symlinkSync,renameSync} from 'node:fs';
import {prepare} from '../../scripts/prepare-benchmark.mjs';
function fixture(){
 const base=mkdtempSync('.artifacts/export-test-');
 const skills=base+'/skills';mkdirSync(skills);
 for(const name of ['ethical-hacking','gdpr-compliance-review','eu-ai-act-compliance-review']){mkdirSync(skills+'/'+name);writeFileSync(skills+'/'+name+'/SKILL.md','# Skill');}
 return {base,skills,out:base+'/export'};
}
test('export omits history, tests and answers and creates four explicit treatments',()=>{
 const {base,skills,out}=fixture();
 try{
  const manifest=prepare(out,skills);
  assert.equal(manifest.configurations.length,4);assert.equal(manifest.isolationVerified,false);
  for(const name of ['.git','tests','answer-key.json'])assert.ok(!existsSync(out+'/subject/'+name));
  assert.ok(existsSync(out+'/subject/backend/Application.cs'));
  assert.equal(JSON.parse(readFileSync(out+'/manifest.json')).subjectHash,manifest.subjectHash);
  assert.match(manifest.skillHash,/^[a-f0-9]{64}$/);
 }finally{rmSync(base,{recursive:true,force:true});}
});
test('missing skills, stale exports and symlinked inputs fail closed',()=>{
 const {base,skills,out}=fixture();
 try{
  assert.throws(()=>prepare(out),/Skill root/);
  assert.throws(()=>prepare(out,base),/Missing required skill/);
  mkdirSync(out);writeFileSync(out+'/stale','old');
  assert.throws(()=>prepare(out,skills),/absent or empty/);
  symlinkSync('SKILL.md',skills+'/ethical-hacking/link.md');
  assert.throws(()=>prepare(base+'/refused',skills),/symlinks/);
  assert.ok(!existsSync(base+'/refused'));
 }finally{rmSync(base,{recursive:true,force:true});}
});
test('skill hash changes when the same file moves to a different directory',()=>{
 const {base,skills,out}=fixture();
 try{
  mkdirSync(skills+'/ethical-hacking/one');writeFileSync(skills+'/ethical-hacking/one/reference.md','reference');
  const first=prepare(out,skills);
  renameSync(skills+'/ethical-hacking/one',skills+'/ethical-hacking/two');
  const second=prepare(base+'/second',skills);
  assert.notEqual(first.skillHash,second.skillHash);
 }finally{rmSync(base,{recursive:true,force:true});}
});
test('export cannot be created inside its skill inputs',()=>{
 const {base,skills}=fixture();
 try{assert.throws(()=>prepare(skills+'/ethical-hacking/export',skills),/outside the skill root/);assert.ok(!existsSync(skills+'/ethical-hacking/export'));}
 finally{rmSync(base,{recursive:true,force:true});}
});
test('each domain task exposes only its matching skill',()=>{
 const {base,skills,out}=fixture();
 try{const m=prepare(out,skills);for(const config of m.configurations){
  assert.equal(config.tasks.length,3);
  for(const [i,task] of config.tasks.entries())assert.deepEqual(task.skillDirectories,config.skills?[["ethical-hacking"],["gdpr-compliance-review"],["eu-ai-act-compliance-review"]][i]:[]);
 }}finally{rmSync(base,{recursive:true,force:true});}
});
