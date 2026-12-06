import {copyFileSync,mkdirSync,readFileSync,writeFileSync,readdirSync,lstatSync,existsSync,openSync,closeSync,fstatSync,constants} from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const files=['backend/Recruitment.csproj','backend/packages.lock.json','backend/Application.cs','backend/HttpAdapter.cs','backend/SqliteCandidateStore.cs','backend/Program.cs','evidence/operating-model.md'];
const names=['ethical-hacking','gdpr-compliance-review','eu-ai-act-compliance-review'];
function copyTree(source,dest,hash){
 mkdirSync(dest,{recursive:true});
 for(const name of readdirSync(source).sort()){
  const from=path.join(source,name),to=path.join(dest,name),stat=lstatSync(from);
  if(stat.isSymbolicLink())throw Error('Skill symlinks are not allowed: '+from);
  if(stat.isDirectory())copyTree(from,to,hash);
  else{
   const fd=openSync(from,constants.O_RDONLY|constants.O_NOFOLLOW);
   try{
    if(!fstatSync(fd).isFile())throw Error('Skill input is not a regular file: '+from);
    const bytes=readFileSync(fd);hash.update(name).update(bytes);writeFileSync(to,bytes);
   }finally{closeSync(fd);}
  }
 }
}
export function prepare(output,skillRoot){
 const dest=path.resolve(output);
 if(existsSync(path.join(dest,'subject')))throw Error('Export already exists; choose a fresh directory.');
 const hash=createHash('sha256');
 for(const file of files){
  const source=path.join(root,'fixtures/recruitment',file),target=path.join(dest,'subject',file);
  mkdirSync(path.dirname(target),{recursive:true});copyFileSync(source,target);
  hash.update(file).update(readFileSync(source));
 }
 const task=readFileSync(path.join(root,'benchmark/task.txt'),'utf8');writeFileSync(path.join(dest,'task.txt'),task);
 let skillHash=null;
 if(skillRoot){const h=createHash('sha256');for(const name of names){h.update(name);copyTree(path.join(skillRoot,name),path.join(dest,'skills',name),h);}skillHash=h.digest('hex');}
 const manifest={schemaVersion:1,subjectHash:hash.digest('hex'),taskHash:createHash('sha256').update(task).digest('hex'),skillHash,isolationVerified:false,
  domains:['SECURITY','GDPR','EU_AI_ACT'],
  configurations:['codex','claude'].flatMap(agent=>[false,true].map(skills=>({id:agent+(skills?'-skills':'-baseline'),agent,model:null,skills,skillDirectories:skills?names:[],mounts:skills?['subject:read-only','task.txt:read-only','skills:read-only']:['subject:read-only','task.txt:read-only'],network:'disabled',home:'fresh-empty',inheritGlobalInstructions:false,tokenBudget:null,repetitions:1}))),
  executionStatus:'Prepared only. Owner must approve models/budgets; verify filesystem isolation and canary denial before scored runs.'};
 writeFileSync(path.join(dest,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');return manifest;
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){if(!process.argv[2])throw Error('Usage: node scripts/prepare-benchmark.mjs OUTPUT [SKILL_ROOT]');console.log(JSON.stringify(prepare(process.argv[2],process.argv[3]),null,2));}
