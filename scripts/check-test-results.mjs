import {readFileSync} from 'node:fs';
for(const file of process.argv.slice(2)){
 const xml=readFileSync(file,'utf8'),total=/<Counters[^>]*\btotal="(\d+)"/.exec(xml);
 if(!total||Number(total[1])===0)throw Error('No tests discovered: '+file);
}
if(process.argv.length<3)throw Error('TRX files required');
