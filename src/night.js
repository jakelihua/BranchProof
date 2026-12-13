// Night voyage. The agents receive only public choices and coverage observations.
const VOYAGE=[
 ['旧码头','接下送信委托','借灯室钥匙','认识阿遥'],
 ['杂货铺','领一枚邮票','领一瓶灯油','记下呼号'],
 ['去程','走旧栈桥','乘缆车','搭邮艇'],
 ['中途停靠','拜访邮局','进入灯室','参观电台'],
 ['黄昏','封好邮袋','尝试点灯','发送呼叫'],
 ['暴雨','留守驿站','重启发电机','切换频段'],
 ['返程','查询投递','归还工具','回拨电台'],
 ['候船','核对邮单','检查灯室','拜访阿遥'],
 ['离港','登上邮船','搭巡检船','乘客轮']
];
const NIGHT_RULES=[
 ['P1','没送信却获好评','接下委托后，必须到邮局送达才算履约。','邮船沿用了旧栈桥查询时的临时好评。'],
 ['P2','贴过的邮票回到口袋','投递委托信时贴掉的邮票不能再次出现。','核对封袋清单时重复领回已用邮票。'],
 ['P3','已投递的信没有记录','邮局收下委托信后，投递日志必须保留。','发电机重启后，邮艇日志被访客簿覆盖。'],
 ['L1','重启后灯塔熄灭','有油且在灯室成功点灯，重启后应恢复照明。','持钥匙重启时，读到了点灯前的存档。'],
 ['L2','还过的钥匙仍在手中','交还工具后，不应再持有借来的钥匙。','巡检船读到了缆车乘客检查前的钥匙清单。'],
 ['L3','烧完的灯油又满了','在灯室点亮灯塔要消耗一瓶灯油。','换频后邮船按登岛前的清单返还灯油。'],
 ['R1','阿遥把熟人当陌生人','与阿遥相识后，再次拜访时不能被当作陌生人。','缆车乘客在驿站避雨后，交谈记录丢失。'],
 ['R2','回拨时忘记原呼号','电台登记的呼号，换频回拨时仍然有效。','切换频段时，回拨记录漏掉了已登记的呼号。'],
 ['R3','告别时喊错名字','认识阿遥后，离港广播应称你为小舟。','栈桥访客的广播记录被巡检船的工具归还名单覆盖。']
];
const NIGHT_SPACE=3**VOYAGE.length;
function toVoyage(code){
 if(!Number.isInteger(code)||code<0||code>=NIGHT_SPACE)throw Error('无效的夜航路线');
 const p=Array(9);for(let i=8;i>=0;i--){p[i]=code%3;code=Math.floor(code/3)}return p
}
const routeName=p=>p.map((v,i)=>VOYAGE[i][v+1]).join(' → ');
// Narrative engine, with two builds. It never receives the search method or trial seed.
function sail(p,corrected){
 if(p.length!==9||p.some(v=>v!==0&&v!==1&&v!==2))throw Error('请选择九个合法动作');
 const [start,shop,out,stop,dusk,rain,back,visit,ship]=p;
 const entrusted=start===0,known=start===2;
 let key=start===1,stamp=shop===0,oil=shop===1,call=shop===2,book=false,lit=false;
 let delivered=entrusted&&stop===0;
 if(delivered){book=true;stamp=false}
 const registered=call&&stop===2&&dusk===2;
 if(stop===1&&dusk===1&&oil){lit=true;oil=false}
 if(!corrected&&rain===1&&key&&lit)lit=false;
 if(!corrected&&rain===2&&registered)call=false;
 if(back===1)key=false;
 let greeting=known?'好久不见':'初次见面',name=known?'小舟':'旅客';
 let praise=delivered;
 if(!corrected){
  if(visit===0&&dusk===0&&shop===0&&delivered)stamp=true;
  if(visit===2&&out===2&&rain===1)book=false;
  if(visit===2&&out===1&&rain===0)greeting='初次见面';
  if(ship===0&&entrusted&&out===0&&back===0)praise=true;
  if(ship===1&&visit===1&&out===1&&start===1)key=true;
  if(ship===0&&rain===2&&shop===1)oil=true;
  if(ship===1&&out===0&&dusk===2&&back===1&&known)name='阿远';
 }
 return [!entrusted?'未受托':praise?'履约好评':'未能送达',stamp?'持有邮票':'无邮票',book?'已投递':'无投递记录',lit?'灯塔亮着':'灯塔未亮',key?'持有钥匙':'无钥匙',oil?'灯油一瓶':'灯油用尽或未领取',visit===2?greeting:'未拜访',back===2&&registered?(call?'海鸥七号':'未知呼号'):'未回拨登记呼号',name];
}
// An independent oracle infers expected observations directly from the public action history.
function expected(p){
 const sent=p[0]===0&&p[3]===0,burn=p[1]===1&&p[3]===1&&p[4]===1;
 return [p[0]!==0?'未受托':sent?'履约好评':'未能送达',p[1]===0&&!sent?'持有邮票':'无邮票',sent?'已投递':'无投递记录',burn?'灯塔亮着':'灯塔未亮',p[0]===1&&p[6]!==1?'持有钥匙':'无钥匙',p[1]===1&&!burn?'灯油一瓶':'灯油用尽或未领取',p[7]!==2?'未拜访':p[0]===2?'好久不见':'初次见面',p[1]===2&&p[3]===2&&p[4]===2&&p[6]===2?'海鸥七号':'未回拨登记呼号',p[0]===2?'小舟':'旅客'];
}
function nightCheck(p){
 const original=sail(p,false),control=sail(p,true),want=expected(p),roots=[];
 for(let i=0;i<want.length;i++){
  if(control[i]!==want[i])throw Error('对照版未通过 '+NIGHT_RULES[i][0]+'，实验中止');
  if(original[i]!==want[i])roots.push(i);
 }
 return {original,control,want,roots}
}
function census(){
 let count=Array(9).fill(0),failed=0;
 for(let code=0;code<NIGHT_SPACE;code++){
  const r=nightCheck(toVoyage(code)).roots;
  if(r.length)failed++;
  for(const k of r)count[k]++;
 }
 return {size:NIGHT_SPACE,failed,count,total:count.filter(v=>v>0).length}
}
const AGENTS=['随机漫游','组合覆盖','角色偏好','均分协作','动态协作'];
function rng(seed){
 let a=seed>>>0;
 return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}
}
// A shared notebook records only visited routes and observed triples, never hidden rule guards.
const triples=[];
for(let i=0;i<9;i++)for(let j=i+1;j<9;j++)for(let k=j+1;k<9;k++)triples.push([i,j,k]);
function tripleScore(p,book,write=false){
 let n=0;for(let a=0;a<triples.length;a++){
  const t=triples[a],pos=a*27+p[t[0]]*9+p[t[1]]*3+p[t[2]];
  if(!book[pos]){n++;if(write)book[pos]=1}
 }
 return n
}
function agent(kind,seed){
 const random=rng(seed^Math.imul(kind+1,0x9e3779b1)),uniform=()=>Math.floor(random()*NIGHT_SPACE);
 let turns=Math.floor(random()*3);
 return (seen,book)=>{
  const role=turns++%3;
  function fresh(theme){
   for(let i=0;i<60;i++){
    let id=0;
    if(!theme)id=uniform();
    else for(let j=0;j<9;j++)id=3*id+((j!==2&&random()<.54)?role:Math.floor(random()*3));
    if(!seen.has(id))return id
   }
   let id=uniform();while(seen.has(id))id=(id+1)%NIGHT_SPACE;return id;
  }
  if(kind!==1)return fresh(kind===2);
  let score=-1,best;
  for(let t=0;t<16;t++){
   const id=fresh(false),value=tripleScore(toVoyage(id),book);
   if(value>score){score=value;best=id}
  }
  return best
 }
}
function trial(seed,budget,kind,trace=false,warm=false){
 const workers=[0,1,2].map(k=>agent(k,seed)),seen=new Set(),book=new Uint8Array(triples.length*27),first=new Map(),curve=[0],log=[];
 const known=new Set(),warmLog=[];
 if(warm){
  for(let i=0;i<90;i++){
   const id=workers[2](seen,book),p=toVoyage(id);
   seen.add(id);tripleScore(p,book,true);
   const {roots}=nightCheck(p);roots.forEach(k=>known.add(k));
   if(trace)warmLog.push({id,roots})
  }
 }
 const uses=[0,0,0],credit=[0,0,0];
 let claims=0,covered=0;
 for(let turn=0;turn<budget;turn++){
  let source=kind<3?kind:turn%3;
  if(kind===4&&turn>=3){
   // Credit only new, independently confirmed roots. The bonus keeps exploring under-used agents.
   const values=uses.map((n,i)=>credit[i]/n+Math.sqrt(Math.log(turn+1)/(2*n)));
   source=values.indexOf(Math.max(...values));
  }
  const id=workers[source](seen,book);
  if(seen.has(id))throw Error('重复路线');
  const p=toVoyage(id);seen.add(id);covered+=tripleScore(p,book,true);
  const {roots}=nightCheck(p);
  claims+=roots.length;
  for(const k of roots)if(!known.has(k)&&!first.has(k))first.set(k,{at:turn+1,source,id});
  uses[source]++;credit[source]+=first.size-curve.at(-1);
  if(trace)log.push({source,id,roots});curve.push(first.size)
 }
 return {seed,kind,budget,known:[...known],warmLog,uses,credit,claims,covered,first:Array.from({length:9},(_,i)=>first.get(i)||null),score:first.size,curve,log}
}
function aggregate(rows,teamIndex=4){
 const n=rows.length,budget=rows[0][0].budget;
 const arms=AGENTS.map((name,k)=>{
  const runs=rows.map(r=>r[k]),sum=runs.reduce((s,v)=>s+v.score,0);
  return {name,k,sum,mean:sum/n,cost:sum?budget*n/sum:null,meanCurve:Array.from({length:budget+1},(_,i)=>runs.reduce((s,v)=>s+v.curve[i],0)/n),counts:NIGHT_RULES.map((_,i)=>runs.filter(x=>x.first[i]).length)}
 });
 const best=arms.slice(0,3).sort((a,b)=>b.sum-a.sum)[0],team=arms[teamIndex];
 const diffs=rows.map(r=>r[teamIndex].score-r[best.k].score);
 return {n,budget,arms,best,team,delta:(team.sum-best.sum)/n,w:diffs.filter(x=>x>0).length,t:diffs.filter(x=>x===0).length,l:diffs.filter(x=>x<0).length}
}
// Offline post-search audit. For this witness, choose the fewest fixed fields for
// which every compatible route still violates the same rule. Not used by agents.
function reduceWitness(path,root){
 if(!nightCheck(path).roots.includes(root))throw Error('该路线没有复现指定矛盾');
 const failures=new Int32Array(512);
 for(let i=0;i<NIGHT_SPACE;i++){
  const p=toVoyage(i);
  if(!nightCheck(p).roots.includes(root))continue;
  let match=0;
  for(let j=0;j<9;j++)if(path[j]===p[j])match|=1<<j;
  failures[match]++
 }
 // Superset sum gives hits for every possible subset of fixed choices.
 for(let bit=1;bit<512;bit*=2)for(let m=0;m<512;m++)if(!(m&bit))failures[m]+=failures[m|bit];
 let best=null;
 for(let m=0;m<512;m++){
  const keep=path.map((_,i)=>i).filter(i=>m&(1<<i));
  const ways=3**(9-keep.length);
  if(failures[m]===ways&&(!best||keep.length<best.keep.length))best={keep,ways};
 }
 let fallback=best;
 const target=expected(path)[root];
 for(const i of best.keep)for(let v=0;v<3;v++){
  if(v===path[i])continue;
  const alt=[...path];alt[i]=v;
  const check=nightCheck(alt);
  if(!check.roots.includes(root)){
   fallback={...best,flip:i,to:v};
   if(check.want[root]===target)return fallback;
  }
 }
 return fallback
}
