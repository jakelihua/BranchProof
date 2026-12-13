const fixed=x=>x.toFixed(2);
const censusData=census(),out=[];
assert.deepEqual(censusData.count,[162,81,81,81,81,81,243,81,81]);
assert.equal(censusData.failed,968);
const all=Array.from({length:NIGHT_SPACE},(_,i)=>{const p=toVoyage(i);assert.equal(parseInt(p.join(''),3),i);const r=nightCheck(p);assert.deepEqual(r.control,r.want);return {p,hits:r.roots}});
for(let k=0;k<9;k++){
 const {p}=all.find(r=>r.hits.includes(k)),cert=reduceWitness(p,k);
 const ways=all.filter(r=>cert.keep.every(j=>r.p[j]===p[j]));
 assert.equal(ways.length,cert.ways);assert(ways.every(r=>r.hits.includes(k)));
 for(const drop of cert.keep)assert(all.some(r=>!r.hits.includes(k)&&cert.keep.every(j=>j===drop||r.p[j]===p[j])));
 const alt=p.slice();alt[cert.flip]=cert.to;assert(!nightCheck(alt).roots.includes(k));
 console.log(NIGHT_RULES[k][0],cert);
}
function batch(begin,n,budget,warm){
 const rows=Array.from({length:n},(_,i)=>AGENTS.map((_,k)=>trial(begin+i,budget,k,true,warm)));
 for(const row of rows){
  for(const r of row){
   assert.deepEqual(r.warmLog,row[0].warmLog);
   assert.equal(r.uses.reduce((a,b)=>a+b),budget);assert.equal(r.credit.reduce((a,b)=>a+b),r.score);
   assert.equal(new Set([...r.warmLog,...r.log].map(v=>v.id)).size,budget+(warm?90:0));
   const existing=new Set(r.known);
   assert.equal(existing.size,new Set(r.warmLog.flatMap(v=>v.roots)).size);
   const fresh=new Set();
   r.log.forEach((v,index)=>{
    assert.deepEqual(v.roots,all[v.id].hits);
    v.roots.forEach(k=>{if(!existing.has(k)&&!fresh.has(k)){assert.equal(r.first[k].at,index+1);fresh.add(k)}});assert.equal(r.curve[index+1],fresh.size)
   });
   assert.equal(fresh.size,r.score)
  }
 }
 assert.deepEqual(trial(begin,budget,4,true,warm),rows[0][4]);
 return rows
}
const head=['| 每组预算 | 随机漫游 | 组合覆盖 | 角色偏好 | 均分协作 | 动态协作 | 动态对最强单策略（胜 / 平 / 负） |','|---:|---:|---:|---:|---:|---:|---:|'];
const txt=s=>'| '+s.budget+' | '+s.arms.map(a=>fixed(a.mean)).join(' | ')+' | '+[s.w,s.t,s.l].join(' / ')+' |';
const early=aggregate(batch(427,30,90,false));
assert.equal(early.arms[2].mean,5.7);assert.equal(early.arms[3].mean,5.7);
out.push('# 夜航篇｜同预算搜索实验','','**在这个合成剧本中，协作没有稳定胜过最强单策略。** 每组 90 条路线时，角色偏好平均发现 5.76 个根因，动态协作 5.51 个。增加到 180 条后，三者接近，均分协作 7.06 个，动态协作 7.00 个，角色偏好 6.96 个。','','## 从零开始搜索','','每格为 100 轮平均独立根因数，满分 9。五组使用相同的种子序列 10000–10099，每轮各自获得一份完整预算。两种协作组在组内共享预算。','',...head);
let main;
for(const b of [30,90,180]){
 const r=batch(10000,100,b,false),s=aggregate(r);
 if(b===90)main=r;out.push(txt(s))
}
const s=aggregate(main);
assert.equal(s.team.sum,551);assert.equal(s.best.sum,576);
const paired=main.reduce((a,r)=>{
 for(let i=0;i<9;i++){const l=!!r[s.best.k].first[i],h=!!r[4].first[i];if(l&&h)a[0]++;else if(l)a[1]++;else if(h)a[2]++}return a
},[0,0,0]);
console.log('paired',paired);
out.push('','各预算下最强单策略均为角色偏好。90 条预算时，动态协作与角色偏好共同发现 '+paired[0]+' 个「种子、根因」组合。只有动态协作发现 '+paired[2]+' 个，只有角色偏好发现 '+paired[1]+' 个。同一根因在不同轮会分别计数。整部剧本只有 9 个根因。','','### 每种策略在哪些地方容易漏测','','下表记录每组在 100 轮里有多少轮命中过该项。预算为每组每轮 90 条。末列来自全量穷举，分母为 19,683 条路线。','','| 根因 | 随机 | 覆盖 | 角色 | 均分 | 动态 | 可复现路线 |','|---|---:|---:|---:|---:|---:|---:|');
NIGHT_RULES.forEach(([k,n],i)=>out.push('| '+k+' '+n+' | '+s.arms.map(a=>a.counts[i]).join(' | ')+' | '+censusData.count[i]+' |'));
out.push('','例如 R3「告别时喊错名字」由跨任务选择触发，随机漫游命中 39 轮，角色偏好只命中 19 轮。R2「回拨时忘记原呼号」需要持续执行电台任务，角色偏好命中 100 轮，随机漫游命中 28 轮。','','每个发现消耗的平均路线数按总路线数除以各轮独立根因数之和计算。'+s.arms.map(a=>a.name+' '+fixed(a.cost)).join('，')+'。此指标不包含各算法生成候选路线的开销。','','## 基线补漏','','使用另一批种子 20000–20099。先让角色偏好策略测试 90 条路线。所有组在同样的历史上继续测试，排除已有的路线和根因。表内只计追加预算下的新增根因。','',...head);
for(const b of [30,90,180]){
 const r=batch(20000,100,b,true),s=aggregate(r);out.push(txt(s));console.log(s.best.name);
}
out.push('','追加 30 条时，均分协作平均新增 0.58 个根因，同样预算下最强单策略组合覆盖为 0.56 个。差距很小，无法据此承诺节省成本。','','## 如何复核','','1. 在 [BranchProof](../index.html) 中选择「项目说明 → 查看技术详情 → 搜索实验」，切换模式和路线预算，保持默认种子与 100 轮。点「导出数据」获得 500 行逐轮结果。每个路线编码去掉前缀 p 后，九位数字分别代表九个三选一菜单中的 0、1、2 号选项。','2. 点策略行与种子，打开「分工明细」可导出该轮全部动作的 JSON。选「全部根因」可查看命中矩阵，点任意非零数字重放首个证据。','3. 默认同预算模式选动态协作、种子 10000，复核第 15 条 R2。参见[导出的单项复核单](夜航复核单-R2.md)。固定五项，另外四个位置任意选择，共 81 条都可复现。','','## 方法和限制','','- 预实验以 427–456 共 30 个种子、每组 90 条路线比较三种单策略和均分协作，最强单策略与均分协作都为 5.70。之后增加动态分配，使用上面两批新种子。各预算共用种子，较小预算对应较大预算的前段，不能把三档当作三个独立数据集。','- 随机漫游不重复抽取。组合覆盖从每批 16 条未运行候选中挑能新增最多三步组合的路线。角色偏好轮流偏向邮差、守灯人和电台员，去程均匀随机，其余每步有 54% 概率选本职，其余情况从三项均匀选。','- 均分协作轮流执行。动态协作每人先试一次，再按「每条平均新增根因 + √(ln(已用总次数 + 1) / (2 × 自己的已用次数))」决定下一条由谁探索。只向发现新根因的策略记贡献。','- 每次运行对照两版并根据玩家动作另算期望。穷举核对了 19,683 条路径，原版有 968 条至少触发一项矛盾，对照版均符合预期。完整穷举和事后精简不向搜索算法提供答案，不计入搜索预算。','- 三种算法在浏览器内顺序执行，计算成本不同。100 个种子仅改变搜索顺序，剧情和规则始终相同。样本偏向部分同主题动作，外推到其他游戏需要新剧本验证。本实验没有测试真实多节点网络、模型推理、经济收益或去中心化优势。');
(async()=>{
 const routes=JSON.parse(fs.readFileSync('src/deepseek.json')).receipt.result.routes;
 const decode=r=>[...r].map(c=>'ABC'.indexOf(c));
 const route=routes[5];
 assert.deepEqual(routes.map(r=>nightCheck(decode(r)).roots),[[],[],[],[],[],[6]]);
 const cert=reduceWitness(decode(route),6);
 assert.deepEqual(cert.keep,[0,2,5,7]);
 assert.equal(cert.ways,243);
 const rows=await rewardDemo(route);
 assert.deepEqual(rows.map(r=>r.points),[100,0,0,0]);
 assert.deepEqual(rows.map(r=>r.reason),['首次复现','同一问题','未复现','摘要不符']);
 const salt='test',hash=await proofCommit('one','A',route,salt);
 const submit=(task,route)=>proofRound(task,[{id:'A',hash}],new Map([['A',{route,salt}]]));
 assert.equal((await submit('two',route))[0].points,0);
 assert.equal((await submit('one','AAAAAAAAA'))[0].points,0);
 assert.equal((await proofRound('one',[{id:'A',hash}],new Map()))[0].points,0);
 // Evaluate all possible 3 × 5 binary ballots in one fixed R1 batch.
 const batch=await prepareR1(route);
 batch.seed=427;
 const admitted=await admitRoutes(batch.task,batch.commits,new Map(batch.reveals));
 const counts={settled:0,insufficient:0,frozen:0},points=items=>items.map(x=>x.points);
 for(const [idx,pool] of judgeControls.entries())for(const code of pool)assert.equal(r1Replay(code).hit,idx===0);
 for(const scenario of ['clean','lazy','pair']){
  const run=await runPanel(batch,scenario);
  assert.deepEqual(run,await runPanel(batch,scenario));
  assert.equal(run.result.state,scenario==='pair'?'frozen':'settled');
  assert.deepEqual(points(run.result.judges),{clean:[10,10,10],lazy:[0,10,10],pair:[0,0,0]}[scenario]);
  assert.deepEqual(points(run.result.miners),[scenario==='pair'?0:100,0,0,0]);
  assert.equal(run.deck.length,5);
  assert(!run.deck.some(d=>d.id==='D'));
  if(scenario==='pair'){
   assert.deepEqual(run.result.split,['A']);
   const review=await runPanel(batch,scenario,true);
   assert.deepEqual(run.votes,review.votes);
   assert.equal(review.result.state,'reviewed');
   assert.deepEqual(points(review.result.miners),[100,0,0,0]);
   assert.deepEqual(points(review.result.judges),[0,0,10]);
  }
 }
 const deck=dealR1(admitted,427),right=deck.map(d=>r1Replay(d.route).hit);
 assert.equal(scoreJudges(admitted,deck,[right,,right]).state,'settled');
 assert.equal(scoreJudges(admitted,deck,[right,[],right.slice(1)],true).state,'insufficient');
 const wrongKey=structuredClone(deck);wrongKey.find(x=>!x.id).answer=false;
 wrongKey.filter(x=>!x.id).forEach(d=>d.answer=!r1Replay(d.route).hit);
 assert.throws(()=>scoreJudges(admitted,wrongKey,[right,right,right]),/对照题/);
 for(let bits=0;bits<32768;bits++){
  const votes=[0,1,2].map(i=>right.map((_,k)=>!!(bits&(1<<(5*i+k)))));
  const first=scoreJudges(admitted,deck,votes);
  const qualified=votes.filter(v=>deck.every((d,k)=>d.id||v[k]===right[k]));
  const perfect=v=>v.every((x,k)=>x===right[k]);
  const expectedState=qualified.length<2?'insufficient':qualified.every(perfect)?'settled':'frozen';
  assert.equal(first.state,expectedState);
  counts[first.state]++;
  assert.deepEqual(points(first.miners),[first.state==='settled'?100:0,0,0,0]);
  if(first.state!=='settled')assert.deepEqual(points(first.judges),[0,0,0]);
  const after=scoreJudges(admitted,deck,votes,true);
  assert.deepEqual(points(after.miners),[qualified.length>=2?100:0,0,0,0]);
  assert.deepEqual(points(after.judges),votes.map(v=>qualified.length>=2&&perfect(v)?10:0));
 }
 console.log('R1 exhaustively tested 32768 binary vote patterns',counts);
 console.table(rows);
 console.log('PASS: 19683 routes, 243 R1 witnesses, 100-seed experiments and reward rules');
})().catch(e=>{console.error(e);process.exitCode=1});
