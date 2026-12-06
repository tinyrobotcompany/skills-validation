import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
test('TRX gate rejects empty or malformed discovery and accepts executed tests',()=>{
 const dir=mkdtempSync('.artifacts/trx-');
 try{for(const [xml,status] of [['<Counters total="0"/>',1],['bad',1],['<Counters total="1"/>',0]]){
  const file=dir+'/test.trx';writeFileSync(file,xml);
  assert.equal(spawnSync(process.execPath,['scripts/check-test-results.mjs',file]).status,status);
 }}finally{rmSync(dir,{recursive:true,force:true});}
});
