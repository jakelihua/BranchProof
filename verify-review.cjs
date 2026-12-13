// Recompute an exported local R1 simulation. The record is parsed as data.
// This checks internal consistency, not the identity of the author.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {runPanel}=new Function(['night','round'].map(f=>fs.readFileSync(__dirname+'/src/'+f+'.js','utf8')).join('\n')+'\nreturn {runPanel};')();
(async()=>{
 const path=process.argv[2];
 if(!path||fs.statSync(path).size>100000)throw Error('需要一份网页导出的 JSON 记录');
 const record=JSON.parse(fs.readFileSync(path,'utf8'));
 const {batch,scenario,appeal}=record;
 assert.equal(typeof appeal,'boolean');
 assert.equal(appeal&&scenario!=='pair',false);
 assert.equal(typeof batch.task,'string');
 assert.match(batch.task,/^night-v1\/R1\/[0-9-]+$/);
 assert.equal(batch.seed,batch.seed>>>0);
 assert.deepEqual(batch.commits.map(v=>v.id),[...'ABCD']);
 assert.deepEqual(batch.reveals.map(v=>v[0]),[...'ABCD']);
 const receipt=JSON.parse(fs.readFileSync(__dirname+'/src/deepseek.json','utf8'));
 const a=receipt.receipt.result.routes[5];
 assert.deepEqual(batch.reveals.map(v=>v[1].route),[a,a.slice(0,8)+'B',a.slice(0,2)+'A'+a.slice(3),a]);
 assert.equal(batch.commits[3].hash,batch.commits[0].hash);
 const replay=await runPanel(batch,scenario,appeal);
 assert.deepEqual(record,replay);
 assert.equal(replay.deck.length,5);
 assert.deepEqual(replay.deck.filter(d=>d.id).map(d=>d.id).sort(),['A','B','C']);
 console.log('复算一致',scenario,replay.result.state);
 console.table(replay.result.miners);
 console.table(replay.result.judges.map(({id,correct,points})=>({id,correct,points})));
})().catch(()=>{console.error('无法复现记录，请提供本版网页导出的完整 JSON 文件。');process.exitCode=1});
