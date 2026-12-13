const fs=require('node:fs'),assert=require('node:assert/strict');
const src=['night','paired'].map(f=>fs.readFileSync(__dirname+'/src/'+f+'.js','utf8')).join('\n');
const {pairedTrace,pairedSample,toVoyage,nightCheck,routeName,trial,AGENTS}=new Function(src+'\nreturn {pairedTrace,pairedSample,toVoyage,nightCheck,routeName,trial,AGENTS}')();
const encode=id=>toVoyage(id).map(x=>'ABC'[x]).join('');
for(const [start,n,expected] of [[20000,100,[1,3,8,24,64]],[30000,1000,[50,73,70,170,637]]]){
 const {buckets,scores}=pairedSample(start,n);
 assert.deepEqual(buckets.map(b=>b.length),expected);
 assert.equal(new Set(buckets.flat()).size,n);
 console.log(start,n,'neither / local only / team only / both / known',expected);
 const sums=AGENTS.map((_,k)=>Array.from({length:n},(_,i)=>trial(start+i,90,k,false,true).score).reduce((a,b)=>a+b));
 assert.deepEqual([sums[2],sums[4]],scores);
 assert.deepEqual(sums,n===100?[122,126,119,122,124]:[1139,1210,1057,1182,1161]);
 console.log('new issues summed across rounds',sums);
 for(const code of [2,1,3,0]){
  const result=pairedTrace(buckets[code][0]);
  console.log('example',code,result.seed,...[result.localHit,result.teamHit].map(h=>h?[encode(h.id),h.at,AGENTS[h.source]]:'no hit'))
 }
}
if(process.argv[2]){
 const seed=Number(process.argv[2]);
 assert(Number.isInteger(seed)&&seed>=30000&&seed<=30999,'Use a seed in 30000…30999');
 const r=pairedTrace(seed);
 console.log('seed',seed,'outcome code',r.code);
 for(const key of ['baseline','local','team']){
  const hit=r[key].find(x=>x.roots.includes(6));
  if(hit){
   const p=toVoyage(hit.id),v=nightCheck(p);
   console.log(key,encode(hit.id),routeName(p),v.original[6],v.control[6]);
  }else console.log(key,'no R1 in 90 routes');
 }
 if(process.argv[3])assert.deepEqual(JSON.parse(fs.readFileSync(process.argv[3],'utf8')),r,'Export differs from replay');
}
console.log('PASS paired replay');
