const colors=['#8595ab','#5489cb','#258f80','#9874ca','#f35c26'];
const labState={rows:null,idx:0,kind:4,warm:false,busy:false,seq:0,universe:null};
const labButton=(act,text,ic='',css='link',arg='')=>'<button class="'+css+'" data-lab="'+act+'" data-val="'+arg+'">'+(ic?icon(ic):'')+text+'</button>';
const mark=k=>'<i class="spot" style="--clr:'+colors[k]+'"></i>';
const fmt=x=>x.toFixed(2),signed=x=>(x>0?'+':'')+fmt(x);
function backToBench(){
 hideLive();
 $('#lab').hidden=true;$('#bench').hidden=false;
 $('[data-lab=open]').classList.remove('current');$('[data-act=home]').classList.add('current');
}
function enterLab(){
 hideLive();
 halt();render();if(dialog.open)dialog.close();$('#notice').hidden=true;
 $('#bench').hidden=true;$('#lab').hidden=false;window.scrollTo(0,0);
 $('[data-lab=open]').classList.add('current');$('[data-act=home]').classList.remove('current');
 if(!labState.rows&&!labState.busy)runLab()
}
function resetLab(){setMode(false)}
function setMode(warm){
 labState.warm=warm;
 $('[data-lab=cold]').setAttribute('aria-pressed',!warm);
 $('[data-lab=warm]').setAttribute('aria-pressed',warm);
 $('#origin').value=warm?20000:10000;$('#limit').value=warm?30:90;$('#rounds').value=100;runLab()
}
function disableLab(busy){
 labState.busy=busy;
 $('#lab').querySelectorAll('.labbar button,.labbar select,.labbar input,[data-lab=repeat],[data-lab=export]').forEach(b=>b.disabled=busy);
 if(!busy&&!labState.rows)$('#lab [data-lab=export]').disabled=true
}
function runLab(){
 if(!$('#origin').reportValidity())return;
 const begin=+$('#origin').value,budget=+$('#limit').value,n=+$('#rounds').value,warm=labState.warm;
 const version=++labState.seq;
 labState.rows=null;labState.idx=0;labState.kind=4;disableLab(true);
 $('#labbody').innerHTML='<section class="card labwait"><h2 style="justify-content:center">正在搜索与重放</h2><progress max="'+n+'" value="0"></progress><p>本机核对 19,683 条路线，检查对照版与九条规则</p></section>';
 const rows=[];
 function batch(){
  if(version!==labState.seq)return;
  try{
   labState.universe=census();
   if(labState.universe.total!==NIGHT_RULES.length)throw Error('样本根因不完整');
   requestAnimationFrame(advance)
  }catch(e){fail(e)}
 }
 function fail(e){disableLab(false);$('#labbody').textContent='实验已停止。'+e.message}
 function advance(){
  if(version!==labState.seq)return;
  try{
   const now=performance.now();
   do{
    const seed=begin+rows.length;
    rows.push(AGENTS.map((_,k)=>trial(seed,budget,k,true,warm)));
   }while(rows.length<n&&performance.now()-now<12);
   $('.labwait progress').value=rows.length;
   $('.labwait p').textContent='完成 '+rows.length+' / '+n+' 轮 · 五组已验证 '+(rows.length*budget*5).toLocaleString('en-US')+' 条'+(warm?'追加':'')+'路线';
   if(rows.length<n){requestAnimationFrame(advance);return}
   Object.assign(labState,{rows,begin,budget,n,stats:aggregate(rows)});
   disableLab(false);paintLab()
  }catch(e){fail(e)}
 }
 requestAnimationFrame(batch)
}
function paintLab(){
 const {rows,budget,begin,n,kind,idx,warm}=labState;if(!rows)return;
 const s=aggregate(rows,kind===3?3:4),activeRun=rows[idx][kind];
 const {best,team,delta,w,t,l}=s;
 const subtitle=warm?'各组先按角色偏好走相同的 90 条，再追加 '+budget+' 条。只计新根因。':'每组每轮走 '+budget+' 条路线，协作组共用这份预算。每个根因只计一次。';
 const phrase=team.name+'比最强单策略「'+best.name+'」'+(delta===0?'持平':delta>0?'多发现':'少发现');
 const barMax=warm?Math.max(1,Math.ceil(Math.max(...s.arms.map(a=>a.mean)))):9;
 const bars=s.arms.map(a=>'<button data-lab="pick" data-val="'+a.k+'" class="bar" aria-pressed="'+(a.k===kind)+'" style="--clr:'+colors[a.k]+'"><span>'+mark(a.k)+a.name+'</span><span class="rail"><i style="width:'+(100*a.mean/barMax)+'%"></i></span><b>'+fmt(a.mean)+'</b><small>'+(a.cost===null?'—':fmt(a.cost))+'</small></button>').join('');
 const found=activeRun.first.map((x,i)=>x&&{...x,i}).filter(Boolean).sort((a,b)=>a.at-b.at);
 const hits=found.map(({at,source,i})=>'<button class="hitrow" data-lab="hit" data-val="'+i+'" title="'+AGENTS[source]+' · '+NIGHT_RULES[i][0]+'">'+avatar(source+1)+'<small>#'+at+'</small><strong>'+NIGHT_RULES[i][1]+'</strong><span class="see row">复核 '+icon('right')+'</span></button>').join('');
 const indices=rows.map((r,i)=>'<option value="'+i+'" '+(idx===i?'selected':'')+'>种子 '+r[kind].seed+' · '+r[kind].score+' 项</option>').join('');
 const run=AGENTS[kind];
 $('#labbody').innerHTML='<div class="labgrid">'+
 '<section class="card"><div class="head"><h2>'+icon('chart')+(warm?'平均新增根因':'平均发现根因')+'<span class="num">'+n+' 轮</span></h2>'+labButton('curve','发现曲线','route')+'</div>'+
 '<p class="labsub">'+subtitle+'</p><div class="plot"><div class="bar hd"><span>搜索方式</span><span></span><span>根因数</span><span title="总路线数除以各轮新增根因数之和">路线 / 根因</span></div>'+bars+'</div>'+
 '<div class="outcome"><strong class="'+(delta<0?'loss':delta>0?'gain':'')+'">'+signed(delta)+'</strong><div><span>'+phrase+(delta!==0?' '+fmt(Math.abs(delta))+' 个根因':'')+'</span><small>逐轮比较　'+w+' 胜　'+t+' 平　'+l+' 负</small></div></div></section>'+
 '<section class="card"><div class="head"><h2>'+icon('search')+'首次命中</h2><select class="rselect" aria-label="查看某轮的结果" id="rselect">'+indices+'</select></div>'+
 '<div class="labstat"><div><b class="row">'+mark(kind)+run+'　'+activeRun.score+' 项</b><p>'+(warm?'基线已知 '+activeRun.known.length+' 项 · ':'')+'本轮 '+activeRun.claims+' 次违规，排除重复与已知</p></div>'+labButton('allocation','分工明细','layers')+'</div>'+
 '<div class="hitlist">'+(hits||'<div class="labempty">'+icon('search')+'这轮没有发现新根因。<br>可切换种子，查看其他轮次。</div>')+'</div><div class="summaryrow"><span>点策略行切换结果</span>'+labButton('matrix','全部根因','layout')+'</div></section></div>';
 $('#rselect').onchange=e=>{labState.idx=+e.target.value;paintLab()}
}
function methodLab(){
 show('夜航篇 · 实验设计','<div class="note">一轮使用同一个种子，独立运行五组。九次三选一，共 19,683 条路线。每条路线都跑原版、对照版，再按动作独立推导九项预期。只有原版不符、对照版通过才记一次发现。</div>'+
 '<h3>三种本地算法</h3><p>随机漫游从未走过的路线中抽样。组合覆盖每次生成 16 条候选，挑出能覆盖最多未见三步组合的一条。角色偏好轮流扮演邮差、守灯人和电台员，去程随机，其余选择有 54% 概率优先本职，其余均匀抽样。</p>'+
 '<h3>两种协作方式</h3><p>均分协作按顺序轮换。动态协作先各试一次，之后按每条路线的新增根因数和探索奖励分配下一次机会。两组各自共享已走路线和组合覆盖记录。调度器只接收新增数量。</p>'+
 '<h3>如何读结果</h3><p>左侧选一行，右侧查看某一轮及具体复现路径。最强单策略按整批平均值决定，同分取列表中较早的一项。选「均分协作」可查看其胜负。路线 / 根因等于总路线数除以各轮独立发现数之和。补漏模式先运行角色偏好 90 次，基线不计入追加预算或新增根因。</p>'+
 '<h3>实验限制</h3><p>这是合成剧本，九个预埋逻辑错误分别对应九个规则。完整穷举用于自检和事后复核，搜索算法不读取答案。复核会检查所有 512 组固定位置，找出能保证复现的最少固定选项。部分错误由连续同类选择触发，角色偏好可能占优。各组路线数相同，计算开销有差异。单机顺序运行，未接入模型、外部节点或测试网，不能据此推断真实成本或子网优势。</p><div class="row actions">'+labButton('dismiss','返回实验','check','btn dark')+'</div>')
}
function curveLab(){
 const {arms,budget,n}=labState.stats;
 const w=460,h=202,X=i=>35+408*i/budget,Y=v=>174-155*v/9;
 const grid=[0,3,6,9].map(y=>'<path d="M35 '+Y(y)+'H443" stroke="#e3e6ea"/><text x="10" y="'+(Y(y)+4)+'">'+y+'</text>').join('');
 const axis=Array.from({length:7},(_,i)=>'<text x="'+X(i*budget/6)+'" y="194" text-anchor="middle">'+i*budget/6+'</text>').join('');
 const curves=arms.map(a=>'<polyline points="'+a.meanCurve.map((v,i)=>X(i)+','+Y(v)).join(' ')+'" fill="none" stroke="'+colors[a.k]+'" stroke-width="2.2" stroke-linejoin="round"/>').join('');
 show('累计发现曲线','<p>横轴为每组已用路线，纵轴为 '+n+' 轮的平均'+(labState.warm?'新增':'独立')+'根因数。</p><svg class="diagram" role="img" aria-label="各组累计发现的平均根因数量" viewBox="0 0 '+w+' '+h+'" font-size="11" fill="#757e8b">'+grid+axis+curves+'</svg><div class="legend">'+AGENTS.map((v,k)=>'<span>'+mark(k)+v+'</span>').join('')+'</div><table class="log" style="margin-top:15px"><thead><tr><th>已用路线</th>'+[1,2,3].map(x=>'<th>'+x*budget/3+'</th>').join('')+'</tr></thead><tbody>'+arms.map(a=>'<tr><td>'+a.name+'</td>'+[1,2,3].map(x=>'<td>'+fmt(a.meanCurve[x*budget/3])+'</td>').join('')+'</tr>').join('')+'</tbody></table>')
}
function hitMatrix(){
 const {arms,n}=labState.stats;
 show('每个根因的命中轮数','<p>共 '+n+' 轮。每个格子表示有多少轮发现了该根因。点击非零数字，可复核该组首次发现的路线。</p><table class="log labtable"><thead><tr><th>预埋根因</th>'+['随机','覆盖','角色','均分','动态'].map(a=>'<th>'+a+'</th>').join('')+'</tr></thead><tbody>'+NIGHT_RULES.map(([key,name],i)=>{
  const max=Math.max(...arms.map(a=>a.counts[i]));
  return '<tr><td>'+key+' '+name+'</td>'+arms.map(a=>'<td class="'+(!a.counts[i]?'faint':a.counts[i]===max?'lead':'')+'">'+(a.counts[i]?labButton('example',a.counts[i],'','',a.k+'-'+i):'0')+'</td>').join('')+'</tr>'
 }).join('')+'</tbody></table><div class="note">橙色表示该根因的最高命中轮数。穷举核验显示，全部 '+labState.universe.size.toLocaleString('en-US')+' 条路线里有 '+labState.universe.failed+' 条会发生至少一种剧情矛盾，对照版全部通过。</div>')
}
function allocation(){
 const {rows,kind,idx}=labState,r=rows[idx][kind];
 show(AGENTS[kind]+' · 种子 '+r.seed,'<p>每个新根因只为第一个发现它的策略记一次贡献。夜航篇所有路线均为九步，独立统计，不并入工作台的模拟积分。</p><table class="log"><thead><tr><th>策略</th><th>已用路线</th><th>新增根因</th><th>贡献占比</th></tr></thead><tbody>'+r.uses.map((u,k)=>'<tr><td>'+mark(k)+' '+AGENTS[k]+'</td><td>'+u+'</td><td>'+r.credit[k]+'</td><td>'+(r.score?Math.round(100*r.credit[k]/r.score)+'%':'—')+'</td></tr>').join('')+'</tbody></table><div class="note">走了 '+r.budget+' 条路线，记录到 '+r.claims+' 次违规。排除 '+(r.claims-r.score)+' 次重复或基线已知问题，得到 '+r.score+' 个新增根因。</div><h3>每格代表一次路线预算</h3><div style="display:flex;gap:4px;flex-wrap:wrap">'+r.log.map((v,i)=>'<span title="第 '+(i+1)+' 条 · '+AGENTS[v.source]+' · '+(v.roots.map(k=>NIGHT_RULES[k][0]).join('、')||'无违规')+'" style="width:12px;height:12px;border-radius:3px;background:'+colors[v.source]+'"></span>').join('')+'</div><div class="row actions">'+labButton('dismiss','关闭','','btn')+labButton('evidence','导出本轮路线','download','btn dark')+'</div>')
}
let review;
function reviewRoute(i){
 const {rows,idx,kind}=labState,r=rows[idx][kind],v=r.first[i],p=toVoyage(v.id);
 const cert=reduceWitness(p,i);review={i,p:[...p],original:p,cert};
 show(NIGHT_RULES[i][0]+' · '+NIGHT_RULES[i][1],'<p>'+AGENTS[kind]+' · 种子 '+r.seed+' · 第 '+v.at+' 条由「'+AGENTS[v.source]+'」发现</p>'+
 '<div class="cert"><b>固定标出的 '+cert.keep.length+' 项</b>，其余任选，'+cert.ways+' 种走法全部复现。'+labButton('receipt','导出复核单','download')+'</div><div class="sailpick">'+p.map((v,k)=>'<label class="'+(cert.keep.includes(k)?'fixed':'')+'">'+(k+1)+'　'+VOYAGE[k][0]+'<select data-choose="'+k+'">'+VOYAGE[k].slice(1).map((a,m)=>'<option value="'+m+'" '+(v===m?'selected':'')+'>'+a+'</option>').join('')+'</select></label>').join('')+'</div><div class="labproof" id="liveproof"></div><div class="row actions">'+labButton('revert','恢复原路径','rotate','btn')+(cert.flip!=null?labButton('flip','改一步对照','branch','btn dark'):'')+'</div>');
 document.querySelectorAll('[data-choose]').forEach(e=>e.onchange=()=>{const k=Number(e.dataset.choose);review.p[k]=+e.value;e.closest('label').classList.toggle('changed',review.p[k]!==p[k]);verifyLive()});verifyLive()
}
function verifyLive(){
 const {i,p,original}=review,d=nightCheck(p),rule=NIGHT_RULES[i],hit=d.roots.includes(i),same=original.every((x,j)=>x===p[j]);
 $('#liveproof').innerHTML='<div class="blurb"><b>'+(same?'原始路线':'改动后重跑')+' · '+(hit?'已复现矛盾':'该矛盾未复现')+'</b><span class="count">路线 '+p.join('')+'</span></div><p>'+rule[2]+'</p><div class="compare" style="margin-top:10px"><span><small>原版</small><b>'+d.original[i]+'</b></span>'+icon('right')+'<span><small>对照版</small><b>'+d.control[i]+'</b></span></div><p>'+(hit?rule[3]:'当前路线满足这条规则。')+' 可改动任一步实时复核。</p>'
}
function saveLab(name,data,mime){
 const url=URL.createObjectURL(new Blob([data],{type:mime})),a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);dialog.close();notify('已生成 '+name)
}
function csvLab(){
 const {rows,warm,budget,n,begin}=labState;
 const csv=[['模式','种子','组别','追加前基线路线数','本轮预算','新增根因','全部违规次数','随机用量','覆盖用量','角色用量','随机贡献','覆盖贡献','角色贡献','基线已知',...NIGHT_RULES.map(r=>r[0]+'首次路线_九位三进制')]];
 for(const runs of rows)for(const r of runs)csv.push([warm?'基线补漏':'同预算对照',r.seed,AGENTS[r.kind],warm?90:0,budget,r.score,r.claims,...r.uses,...r.credit,r.known.map(k=>NIGHT_RULES[k][0]).join(' '),...r.first.map(v=>v?'p'+toVoyage(v.id).join(''):'')]);
 saveLab('搜索对照-'+begin+'-'+n+'轮-'+budget+'条.csv','\ufeff'+csv.map(r=>r.join(',')).join('\r\n'),'text/csv;charset=utf-8')
}
function evidenceLab(){
 const {rows,idx,kind}=labState,r=rows[idx][kind];
 const detail=v=>({...v,actions:toVoyage(v.id),description:routeName(toVoyage(v.id)),keys:v.roots.map(k=>NIGHT_RULES[k][0])});
 saveLab('夜航轨迹-'+r.seed+'-'+AGENTS[kind]+'.json',JSON.stringify({version:'night-1',groups:AGENTS,choices:VOYAGE,rules:NIGHT_RULES,...r,warmLog:r.warmLog.map(detail),log:r.log.map(detail)},null,2),'application/json')
}
document.addEventListener('click',event=>{
 const el=event.target.closest('[data-lab]');if(!el)return;
 const a=el.dataset.lab,v=el.dataset.val;
 switch(a){
 case 'open':enterLab();break;
 case 'repeat':runLab();break;
 case 'cold':case 'warm':setMode(a==='warm');break;
 case 'shuffle':$('#origin').value=Math.floor(Math.random()*9999900);runLab();break;
 case 'method':methodLab();break;
 case 'export':csvLab();break;
 case 'curve':curveLab();break;
 case 'matrix':hitMatrix();break;
 case 'pick':labState.kind=+v;paintLab();break;
 case 'allocation':allocation();break;
 case 'hit':reviewRoute(+v);break;
 case 'receipt':exportWitness();break;
 case 'flip':compareOne();break;
 case 'revert':reviewRoute(review.i);break;
 case 'example':{
  const [k,i]=v.split('-').map(Number);labState.kind=k;labState.idx=labState.rows.findIndex(row=>row[k].first[i]);paintLab();reviewRoute(i);break
 }
 case 'evidence':evidenceLab();break;
 case 'dismiss':dialog.close();break;
 }
});
$('#rounds').onchange=runLab;$('#limit').onchange=runLab;
$('#origin').addEventListener('keydown',e=>{if(e.key==='Enter')runLab()});
$('#origin').addEventListener('input',()=>{if(!labState.busy){$('#lab [data-lab=export]').disabled=true;$('#labbody').innerHTML='<section class="card labempty">种子已修改。按回车或点「重新运行」更新结果。</section>';labState.rows=null}});

