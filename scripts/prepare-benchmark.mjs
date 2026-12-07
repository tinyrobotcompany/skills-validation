import {copyFileSync,mkdirSync,readFileSync,writeFileSync,readdirSync,existsSync,openSync,closeSync,fstatSync,realpathSync,statSync,constants,mkdtempSync,renameSync,rmSync} from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const files=['backend/Recruitment.csproj','backend/packages.lock.json','backend/Application.cs','backend/HttpAdapter.cs','backend/SqliteCandidateStore.cs','backend/Program.cs','evidence/operating-model.md'];
const names=['ethical-hacking','gdpr-compliance-review','eu-ai-act-compliance-review'];
function copyTree(source,dest,hash,relative='',boundary=realpathSync(source)){
 mkdirSync(dest,{recursive:true});hash.update(JSON.stringify([relative,'directory']));
 for(const entry of readdirSync(source,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)){
  const from=path.join(source,entry.name),to=path.join(dest,entry.name),rel=relative+'/'+entry.name;
  if(entry.isSymbolicLink())throw Error('Skill symlinks are not allowed: '+rel);
  if(entry.isDirectory())copyTree(from,to,hash,rel,boundary);
  else{
   const fd=openSync(from,constants.O_RDONLY|constants.O_NOFOLLOW);
   try{
    const actual=fstatSync(fd),canonical=realpathSync(from),current=statSync(canonical);
    if(!canonical.startsWith(boundary+path.sep)||actual.ino!==current.ino||actual.dev!==current.dev||!actual.isFile())throw Error('Skill input changed or escaped its root: '+rel);
    const bytes=readFileSync(fd);hash.update(JSON.stringify([rel,'file',bytes.length])).update(bytes);writeFileSync(to,bytes);
   }finally{closeSync(fd);}
  }
 }
}

export function prepare(output,skillRoot){
 if(!skillRoot)throw Error('Skill root is required for four treatments.');
 for(const name of names){if(!existsSync(path.join(skillRoot,name,'SKILL.md')))throw Error('Missing required skill: '+name);}
 const outputPath=path.resolve(output);
 let ancestor=path.dirname(outputPath);while(!existsSync(ancestor))ancestor=path.dirname(ancestor);
 const parent=realpathSync(ancestor),skillBoundary=realpathSync(skillRoot);
 if(parent===skillBoundary||parent.startsWith(skillBoundary+path.sep))throw Error('Export must be outside the skill root.');
 if(existsSync(outputPath)&&readdirSync(outputPath).length)throw Error('Export directory must be absent or empty.');
 mkdirSync(path.dirname(outputPath),{recursive:true});
 const dest=mkdtempSync(path.join(path.dirname(outputPath),'.benchmark-export-'));
 try {
 const hash=createHash('sha256');
 for(const file of files){
  const source=path.join(root,'fixtures/recruitment',file),target=path.join(dest,'subject',file);
  mkdirSync(path.dirname(target),{recursive:true});copyFileSync(source,target);
  hash.update(file).update(readFileSync(target));
 }
 const task=readFileSync(path.join(root,'benchmark/task.txt'),'utf8');writeFileSync(path.join(dest,'task.txt'),task);
 let skillHash=null;
 if(skillRoot){const h=createHash('sha256');for(const name of names){h.update(name);copyTree(path.join(skillRoot,name),path.join(dest,'skills',name),h);}skillHash=h.digest('hex');}
 const manifest={schemaVersion:1,subjectHash:hash.digest('hex'),taskHash:createHash('sha256').update(task).digest('hex'),skillHash,isolationVerified:false,
  domains:['SECURITY','GDPR','EU_AI_ACT'],
  configurations:['codex','claude'].flatMap(agent=>[false,true].map(skills=>({id:agent+(skills?'-skills':'-baseline'),agent,model:null,skills,tasks:['SECURITY','GDPR','EU_AI_ACT'].map((domain,i)=>({domain,skillDirectories:skills?[names[i]]:[],mounts:['subject:read-only','task.txt:read-only',...(skills?['skills/'+names[i]+':read-only']:[])]})),network:'disabled',home:'fresh-empty',inheritGlobalInstructions:false,tokenBudget:null,repetitions:1}))),
  executionStatus:'Prepared only. Owner must approve models/budgets; verify filesystem isolation and canary denial before scored runs.'};
 writeFileSync(path.join(dest,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
 renameSync(dest,outputPath);return manifest;
 }catch(error){rmSync(dest,{recursive:true,force:true});throw error;}
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){if(!process.argv[2])throw Error('Usage: node scripts/prepare-benchmark.mjs OUTPUT SKILL_ROOT');console.log(JSON.stringify(prepare(process.argv[2],process.argv[3]),null,2));}
