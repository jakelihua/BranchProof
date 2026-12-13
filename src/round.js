// Local commit/reveal simulation. Identity here is assigned by the harness.
// An actual network must authenticate identities and agree on commit order.
async function proofCommit(task,id,route,salt){
 const bytes=new TextEncoder().encode(JSON.stringify([task,id,route,salt]));
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
}
async function proofRound(task,commits,reveals){
 const rows=[],seen=new Set();
 let awarded=false;
 for(const {id,hash} of commits){
   if(seen.has(id))continue;
   seen.add(id);
   const entry=reveals.get(id);
   let reason='未公开路线',points=0;
   if(entry){
     const {route,salt}=entry;
     if(await proofCommit(task,id,route,salt)!==hash)reason='摘要不符';
     else if(typeof route!=='string'||!/^[ABC]{9}$/.test(route))reason='路线无效';
     else{
       const result=nightCheck([...route].map(c=>'ABC'.indexOf(c)));
       if(!result.roots.includes(6))reason='未复现';
       else if(awarded)reason='同一问题';
       else{awarded=true;reason='首次复现';points=100}
     }
   }
   rows.push({id,reason,points});
 }
 return rows;
}
async function rewardDemo(route){
 const task='night-v1/R1/round-1',commits=[],reveals=new Map();
 const candidates=[route,route.slice(0,8)+(route[8]==='A'?'B':'A'),route.slice(0,2)+'A'+route.slice(3),route];
 for(const [i,r] of candidates.entries()){
   const id='ABCD'[i],salt=Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
   commits.push({id,hash:i===3?commits[0].hash:await proofCommit(task,id,r,salt)});
   reveals.set(id,{route:r,salt});
 }
 return proofRound(task,commits,reveals);
}
async function showRewards(){
 const route=captured.receipt.result.routes[testedIndex];
 if(!globalThis.crypto?.subtle)return show('需要本机浏览器','请下载网页文件后用新版 Chrome 打开。');
 const rows=await rewardDemo(route);
 const labels=['提交原来的第 6 条路线','换一艘船，阿遥仍然失忆','改走栈桥，阿遥认出了玩家','照抄 A 的提交摘要'];
 show('谁能拿到奖励？','<p>4 位模拟矿工找同一个问题，只有最早提交有效证据的人拿到 100 分。</p>'+
 rows.map((r,i)=>'<div style="display:flex;gap:12px;align-items:center;padding:16px 0;border-bottom:1px solid #eee"><b>'+r.id+'</b><div style="flex:1">'+labels[i]+'<br><small>'+r.reason+'</small></div><strong style="color:'+(r.points?'#137559':'#676978')+'">'+r.points+' 分</strong></div>').join('')+
 '<p>先交绑定身份的摘要，截止后再公开路线。验证器按提交顺序核对摘要，再重玩两版游戏。</p><div class="note">本机模拟，未上链。A 使用实测路线，B、C、D 是对照样例。这里始终按原始路线结算。</div>');
}
if(typeof document!=='undefined')document.addEventListener('click',e=>{if(e.target.closest('[data-reward]'))showRewards()});
