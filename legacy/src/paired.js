// Paired local search experiment on the same authored chapter and same starting traces.
const R1INDEX=NIGHT_RULES.findIndex(r=>r[0]==='R1');
function pairedTrace(seed){
 if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('无效种子');
 const local=trial(seed,90,2,true,true),team=trial(seed,90,4,true,true);
 const baseline=local.warmLog;
 if(baseline.length!==90||baseline.some((x,i)=>team.warmLog[i].id!==x.id))throw Error('两组初测路线不一致');
 function audit(trace){
  const seen=new Set(),found=new Set();
  let first=null;
  for(const [i,item] of [...trace.warmLog,...trace.log].entries()){
   if(seen.has(item.id))throw Error('组内路线重复');
   seen.add(item.id);
   const hits=nightCheck(toVoyage(item.id)).roots;
   if(hits.join()!==item.roots.join())throw Error('重放判定不一致');
   if(i>=90){
    if(hits.includes(R1INDEX)&&!first)first={at:i-89,id:item.id,source:item.source};
    hits.filter(k=>!trace.known.includes(k)).forEach(k=>found.add(k));
   }
  }
  if(seen.size!==180||found.size!==trace.score)throw Error('预算或去重结果不一致');
  return first;
 }
 const a=audit(local),b=audit(team);
 const missed=!baseline.some(r=>r.roots.includes(R1INDEX));
 if(missed&&(a?.id!==local.first[R1INDEX]?.id||b?.id!==team.first[R1INDEX]?.id))throw Error('首条证据不一致');
 return {seed,baseline,local:local.log,team:team.log,localHit:a,teamHit:b,
   code:missed?(a?1:0)+(b?2:0):4,localScore:local.score,teamScore:team.score};
}
function pairedSample(start,count){
 const buckets=[[],[],[],[],[]],scores=[0,0];
 for(let i=0;i<count;i++){
  const r=pairedTrace(start+i);
  buckets[r.code].push(r.seed);scores[0]+=r.localScore;scores[1]+=r.teamScore;
 }
 return {start,count,buckets,scores};
}
