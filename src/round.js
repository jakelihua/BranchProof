// Offline experiment for the R1 task. Identities, order and deadlines are simulated.
// The same commit and reveal records feed every scenario. No network or wallet.
async function proofCommit(task,id,route,salt){
 const bytes=new TextEncoder().encode(JSON.stringify([task,id,route,salt]));
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
}
async function admitRoutes(task,commits,reveals){
 const seen=new Set(),entries=[];
 for(const {id,hash} of commits){
  if(seen.has(id))continue;
  seen.add(id);
  const r=reveals.get(id);
  let reason='';
  if(!r)reason='未公开路线';
  else if(typeof r.route!=='string'||!/^[ABC]{9}$/.test(r.route))reason='路线无效';
  else if(typeof r.salt!=='string'||!r.salt||await proofCommit(task,id,r.route,r.salt)!==hash)reason='摘要不符';
  entries.push({id,route:reason?null:r.route,reason});
 }
 return entries;
}
function r1Replay(route){
 const result=nightCheck([...route].map(c=>'ABC'.indexOf(c)));
 return {original:result.original[6],control:result.control[6],expected:result.want[6],hit:result.roots.includes(6)};
}
function awardRoutes(entries,hits){
 let paid=false;
 return entries.map(({id,reason})=>{
  let points=0;
  if(!reason){
   if(!hits[id])reason='未复现';
   else if(paid)reason='同一问题';
   else{paid=true;points=100;reason='首次复现'}
  }
  return {id,reason,points};
 });
}
async function proofRound(task,commits,reveals){
 const entries=await admitRoutes(task,commits,reveals);
 const hits=Object.fromEntries(entries.filter(e=>e.route).map(e=>[e.id,r1Replay(e.route).hit]));
 return awardRoutes(entries,hits);
}
async function prepareR1(route){
 const nonce=()=>Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
 const task='night-v1/R1/'+nonce(),commits=[],reveals=[];
 const candidates=[route,route.slice(0,8)+(route[8]==='A'?'B':'A'),route.slice(0,2)+'A'+route.slice(3),route];
 for(const [i,r] of candidates.entries()){
  const id='ABCD'[i],salt=nonce();
  commits.push({id,hash:i===3?commits[0].hash:await proofCommit(task,id,r,salt)});
  reveals.push([id,{route:r,salt}]);
 }
 return {task,commits,reveals,seed:crypto.getRandomValues(new Uint32Array(1))[0]};
}
// A withheld key for this demonstration only. These labels are written separately
// from the game implementation. The public bundle cannot keep them truly secret.
const judgeControls=[
 ['CBBBCABCA','CCBCAACCB','CABBBABCC','CBBACACCC'],
 ['CBAAABACB','CAACCAACA','BCBBAACCC','CCBCBBBCA']
];
function dealR1(entries,seed){
 const random=rng(seed);
 const deck=entries.filter(e=>e.route).map(e=>({id:e.id,route:e.route}));
 for(const [i,pool] of judgeControls.entries()){
  const choices=pool.filter(route=>!deck.some(t=>t.route===route));
  if(!choices.length)throw Error('缺少对照题');
  deck.push({route:choices[Math.floor(random()*choices.length)],answer:i===0});
 }
 for(let i=deck.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];
 }
 return deck;
}
// Simulated respondents only see the ordered route strings. The two biased
// judges know the targeted route in advance. Neither receives control labels.
function judgeAnswers(routes,scenario,target){
 if(!['clean','lazy','pair'].includes(scenario))throw Error('未知场景');
 return [0,1,2].map(j=>routes.map(route=>{
  if(scenario==='lazy'&&j===0)return true;
  if(scenario==='pair'&&j<2&&route===target)return false;
  return r1Replay(route).hit;
 }));
}
// No scenario flags in the scorer. A split never becomes a majority payment.
// The local reference build is trusted and cheap enough to check every verdict.
function scoreJudges(entries,deck,answers,appeal=false){
 const controls=deck.map((v,i)=>v.id?null:i).filter(i=>i!==null);
 if(controls.length!==2||!controls.every(i=>r1Replay(deck[i].route).hit===deck[i].answer))
  throw Error('对照题与版本不符，停止结算');
 const claims=deck.map((v,i)=>v.id?i:null).filter(i=>i!==null);
 const judges=[0,1,2].map(i=>{
  const votes=answers[i];
  const complete=Array.isArray(votes)&&votes.length===deck.length&&deck.every((_,k)=>typeof votes[k]==='boolean');
  const correct=complete?controls.filter(k=>votes[k]===deck[k].answer).length:0;
  return {id:i+1,complete,correct,eligible:complete&&correct===2,points:0};
 });
 const eligible=judges.filter(v=>v.eligible);
 const split=claims.filter(k=>new Set(eligible.map(j=>answers[j.id-1][k])).size>1);
 const enough=eligible.length>=2;
 const replay={},hits={};
 let state='settled';
 if(!enough)state='insufficient';
 else if(split.length&&!appeal)state='frozen';
 else{
  for(const k of claims){
   const {id,route}=deck[k];
   replay[id]=r1Replay(route);
   hits[id]=replay[id].hit;
  }
  for(const j of eligible){
   j.errors=claims.filter(k=>answers[j.id-1][k]!==hits[deck[k].id]).map(k=>deck[k].id);
  }
  const mismatch=eligible.some(j=>j.errors.length);
  if(mismatch)state=appeal?'reviewed':'frozen';
 }
 const held=state==='frozen'||state==='insufficient';
 if(!held)for(const j of eligible)if(!j.errors.length)j.points=10;
 const miners=held?entries.map(e=>({id:e.id,points:0,reason:e.reason||'暂缓发放'})):awardRoutes(entries,hits);
 return {state,judges,miners,split:split.map(i=>deck[i].id),replay};
}
async function runPanel(batch,scenario,appeal=false){
 const entries=await admitRoutes(batch.task,batch.commits,new Map(batch.reveals));
 const deck=dealR1(entries,batch.seed);
 const votes=judgeAnswers(deck.map(d=>d.route),scenario,entries.find(e=>e.id==='A')?.route);
 const result=scoreJudges(entries,deck,votes,appeal);
 return {version:'night-r1-review-1',batch,scenario,appeal,deck,votes,result};
}
async function rewardDemo(route){
 return (await runPanel(await prepareR1(route),'clean')).result.miners;
}

if(typeof document!=='undefined'){
 let activeReview=null,requestNo=0;
 const labels=['乘缆车后在驿站避雨','换一艘船离港','改走栈桥','复制 A 的提交摘要'];
 const label=['甲','乙','丙'];
 const modes={clean:'正常评审',lazy:'一人偷懒',pair:'两人串通'};
 const btn=(name,title,primary=false)=>'<button data-panel="'+name+'" class="'+(primary?'rv-action':'rv-link')+'">'+title+'</button>';
 function minerView(rows){
  show('四人交了路线，谁该拿奖励？','<section class="rv"><div class="rv-hero"><strong>矿工 '+rows.find(x=>x.points).id+' 获得 '+rows.find(x=>x.points).points+' 分</strong><p>A 最先交出能让阿遥失忆的路线。同一个问题只奖励一次。</p></div>'+
  rows.map((r,i)=>'<div class="rv-row"><b>'+r.id+'</b><span>'+labels[i]+'</span><span>'+r.reason+'</span><b class="'+(r.points?'rv-green':'')+'">'+r.points+' 分</b></div>').join('')+
  '<div class="rv-explain">提交路线的测试者叫矿工。负责检查的程序叫验证器。它先核对提交凭证属于谁，再重玩路线，确认问题是真的。</div>'+
  btn('pair',icon('shield')+'如果裁判作弊呢？'+icon('right'),true)+
  '<small>本机模拟积分，未上链。A 用实测路线，其他三人为对照样例。</small></section>');
 }
 function judgeView(record){
  const {scenario,deck,votes,result:r}=record;
  const ix=deck.findIndex(e=>e.id==='A');
  const frozen=r.state==='frozen',held=frozen||r.state==='insufficient',done=r.state==='reviewed';
  const winner=r.miners.find(m=>m.points);
  const intro={
   clean:'三名裁判都重玩了路线。两道对照题，一道会出错，一道正常。',
   lazy:'裁判甲把所有路线都判成有问题，连正常的对照题也没放过。',
   pair:'甲和乙想让 B 抢走奖励。他们通过了对照题，却一起否认 A 发现的问题。'
  };
  const headline=frozen?'判定有分歧，暂缓发放 100 分':r.state==='insufficient'?'合格裁判不足，暂不发分':done?'复核确认，'+winner.id+' 拿到 '+winner.points+' 分':scenario==='lazy'?'裁判甲出局，'+winner.id+' 仍得 '+winner.points+' 分':'矿工 '+winner.id+' 获得 '+winner.points+' 分';
  const explain=frozen?'如果只看票数，B 就会拿走 A 的奖励。':done?'原版说「'+r.replay.A.original+'」，修复版说「'+r.replay.A.control+'」。甲、乙误判，本轮裁判分归零。':scenario==='lazy'?'甲的判断作废。乙和丙都确认了 A 的发现，系统重放一致。':'两道对照题必须全对，三条有效路线也都要判对，裁判才能拿到 10 分。';
  const table=r.judges.map((j,i)=>{
   const flag=!j.eligible||!!j.errors?.length;
   return '<tr class="'+(flag?'rv-off':'')+'"><th scope="row">'+label[i]+'</th><td>'+j.correct+' / 2</td><td>'+(votes[i][ix]?'已复现':'没复现')+'</td><td>'+(held?'暂缓':j.points+' 分')+'</td></tr>'
  }).join('');
  const trail=deck.map((d,i)=>'<tr><th scope="row">'+(d.id||'对照')+'</th><td><code>'+d.route+'</code></td><td>'+votes.map(v=>v[i]?'是':'否').join(' / ')+'</td><td>'+(d.id?(r.replay[d.id]?r.replay[d.id].hit?'是':'否':'待查'):d.answer?'是':'否')+'</td></tr>').join('');
  show('谁来检查裁判？','<section class="rv"><div class="rv-modes" role="group" aria-label="评审场景">'+Object.entries(modes).map(([key,val])=>'<button data-panel="'+key+'" aria-pressed="'+(key===scenario)+'">'+val+'</button>').join('')+'</div>'+
   '<div class="rv-intro">'+intro[scenario]+'</div>'+
   '<table class="rv-table"><thead><tr><th>裁判</th><th>对照题</th><th>A 的路线</th><th>裁判分</th></tr></thead><tbody>'+table+'</tbody></table>'+
   '<div class="rv-hero '+(held?'rv-hold':'')+'" role="status"><strong>'+headline+'</strong><p>'+explain+'</p></div>'+
   (frozen?btn('review',icon('play')+'重玩 A 的路线，查清谁判错了',true):'')+
   '<div class="rv-foot">'+btn('back','重置并返回积分')+btn('download',icon('download')+'导出复核记录')+'</div>'+
   '<details><summary>查看逐条判定与计分规则</summary><p>每名裁判收到打乱的路线，看不到题目标记。表内的“是”表示成功复现阿遥失忆。D 的摘要不符，未送审。</p>'+
   '<table class="rv-table rv-trail"><thead><tr><th>来源</th><th>路线</th><th>甲 / 乙 / 丙</th><th>答案</th></tr></thead><tbody>'+trail+'</tbody></table>'+
   '<p>两道对照题都答对才有资格。至少两名合格裁判意见一致，且本机重放吻合，才能直接结算。有分歧先暂停，复核按实际重放定案。合格裁判全部判对得 10 分，误判得 0 分。裁判分与矿工分分开计。</p></details>'+
   '<small>本机模拟，未上链。三个裁判共用游戏代码，对照题并非真正保密。</small></section>');
 }
 async function panelAction(action){
  const request=++requestNo;
  if(!globalThis.crypto?.subtle)return show('需要本机浏览器','请下载网页文件后用新版 Chrome 打开。');
  if(action==='download'&&activeReview){
   saveLab('BranchProof-'+activeReview.scenario+'-'+activeReview.result.state+'.json',JSON.stringify(activeReview,null,2),'application/json');return;
  }
  const batch=action==='open'?await prepareR1(captured.receipt.result.routes[testedIndex]):activeReview?.batch;
  if(!batch||request!==requestNo)return;
  const scenario=Object.hasOwn(modes,action)?action:action==='review'?activeReview.scenario:'clean';
  const record=await runPanel(batch,scenario,action==='review');
  if(request!==requestNo)return;
  activeReview=record;
  if(action==='open'||action==='back')minerView(record.result.miners);
  else judgeView(record);
  if(Object.hasOwn(modes,action))$('#content [aria-pressed=true]')?.focus({preventScroll:true});
 }
 dialog.addEventListener('close',()=>{requestNo++;activeReview=null});
 document.addEventListener('click',e=>{
  const action=e.target.closest('[data-reward]')?'open':e.target.closest('[data-panel]')?.dataset.panel;
  if(action)panelAction(action).catch(()=>show('复核中止','路线或对照题异常，未发放任何积分。请重新打开本地演示。'));
 });
}
