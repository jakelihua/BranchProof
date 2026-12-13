const fs=require('fs'),assert=require('node:assert/strict');
eval(fs.readFileSync('src/engine.js','utf8')+`
assert.deepEqual(audit(),{paths:12,baseline:2,baselineHits:0,roots:2,controlFailures:0});
assert.equal(selfTest().passed,3);
const guard=fixtures[0].expect[0];fixtures[0].expect[0]='测试自检';
assert.equal(validate(samples()[0]).status,'自检异常');fixtures[0].expect[0]=guard;
assert(selfTest().ok);
const paths=universe();
assert.equal(new Set(paths.map(p=>p.join())).size,12);
for (const p of paths){
 for(const fixed of [true,false]){assert.deepEqual(replay(p,fixed),replay(p,fixed));assert.equal(replay(p,fixed).length,p.length+1)}
 for(const rule in RULES){
  const v=validate({path:p,rule});
  assert.equal(v.regression,false);
  assert.equal(v.hit,rule==='promise'?(p.includes('accept')&&p.includes('bridge')&&p.includes('back')):p.includes('cable'));
  if(v.hit)assert.equal(v.minimum,4);
 }
}
for (const p of [['board'],['accept'],['decline','bridge','give','board'],[],['wait','wait'],['accept','cable','board'],['accept','bridge','back','board','board']])assert.throws(()=>validate({path:p,rule:'promise'}));
let j=samples();const add=(k,n)=>{j[k].result=validate(j[k]);j[k].order=n};
add(2,1);assert.equal(settle(j)[0].points,80);add(0,2);assert.deepEqual(settle(j).map(k=>k.points),[0,100]);add(1,3);add(3,4);
assert.deepEqual(settle(j).map(k=>k.status),['重复','采纳','误报','采纳']);
j.push({...j[0],id:5,order:5});assert.equal(settle(j)[4].points,0);
console.log('Engine OK, 12 complete trajectories × 2 builds × 2 invariants, illegal paths, shortest reassignment & ties');
`);

const game = fs.readFileSync('src/night.js','utf8');
eval(game+'\n'+fs.readFileSync('src/round.js','utf8')+'\n'+fs.readFileSync('checks.js','utf8'));
