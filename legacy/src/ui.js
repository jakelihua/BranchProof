const $=q=>document.querySelector(q),dialog=$('#dialog'),field=(id,value)=>$('#'+id).textContent=value;
document.querySelectorAll('[data-icon]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.icon)));
harbor($('#sea'),META.seed);
$('.shimmer').innerHTML=Array.from({length:16},(_,i)=>'<i style="left:'+(36+Math.sin(i*77)*5+Math.cos(i*4)*2)+'%;top:'+(58+(i*31)%19)+'%;animation-delay:-'+i*.31+'s"></i>').join('');
let jobs=samples(),active=0,step=0,running=false,auto=false,speed=1,timer,queue=[],noticeTimer,draft,wasFocus=false;
const job=()=>jobs[active],finished=()=>settle(jobs),label=key=>ACTIONS[key][0],summary=j=>j.path.map(label).join(' → ');
const statusClass={'采纳':'good','重复':'dup','误报':'bad','对照异常':'bad','自检异常':'bad','验证中':'running','待验证':'idle'};
function badge(s){return '<span class="status '+statusClass[s]+'">'+s+'</span>'}
function notify(text){clearTimeout(noticeTimer);field('notice',text);$('#notice').hidden=false;noticeTimer=setTimeout(()=>$('#notice').hidden=true,2600)}
function button(act,text,ic='',css='btn'){return '<button class="'+css+'" data-act="'+act+'">'+(ic?icon(ic):'')+text+'</button>'}
function show(title,body){field('dialogtitle',title);$('#content').innerHTML=body;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function render(){
 const j=job(),p=j.path,done=finished(),record=done.find(x=>x.id===j.id),end=step===p.length,now=replay(p.slice(0,step)).at(-1);
 const phase=$('#phase');phase.className='chip '+(end?'done':running?'run':'');phase.textContent=end?'重放完成':running?'正在重放':step?'已暂停':'等待重放';
 field('place',now.at);field('words',now.say);field('count',step+' / '+p.length);field('total',jobs.length);
 $('#track').style.setProperty('--edge',(50/p.length)+'%');
 $('#track').innerHTML=p.map((a,i)=>'<button class="node '+(i+1===step?'active':i<step?'past':'')+'" data-act="jump" data-i="'+(i+1)+'" title="重放至第 '+(i+1)+' 步"><i>'+icon(ACTIONS[a][1])+'</i>'+label(a)+'</button>').join('');
 $('[data-act=prev]').disabled=!step;$('[data-act=next]').disabled=end;
 $('#speed').innerHTML=speed+'× '+icon('down');
 $('#run').innerHTML=running&&!end?icon('pause')+'暂停重放':end?icon('rotate')+'再次重放':icon('play')+(step?'继续重放':'重放并验证');
 $('#auto').innerHTML=auto?icon('stop')+'停止演示':icon('fast')+'自动演示';
 $('#expand').innerHTML=icon(wasFocus?'shrink':'expand');$('#expand').title=wasFocus?'退出大图 (Esc)':'展开场景';$('#expand').ariaLabel=$('#expand').title;
 const list=$('#list'),scroll=list.scrollTop;
 list.innerHTML=jobs.map((m,i)=>{
  const res=done.find(x=>x.id===m.id),selected=i===active;
  return '<button class="job '+(selected?'chosen':'')+'" aria-pressed="'+selected+'" data-act="choose" data-i="'+i+'">'+avatar(m.id)+'<span class="copy"><strong>'+m.title+'</strong><small>'+m.miner+'　·　'+m.mode+'　·　'+m.path.length+' 步</small></span>'+badge(selected&&running&&!end?'验证中':res?res.status:'待验证')+'</button>'
 }).join('');list.scrollTop=scroll;
 const title='<div class="head"><h2>'+icon('shield')+'验证器判定</h2>';
 const rule=RULES[j.rule];
 if(record&&end){
  const t=record.result;
  $('#verdict').innerHTML=title+'<div class="row">'+badge(record.status)+'<b class="score" style="'+(record.points?'':'color:#686e7b')+'">+'+record.points+' 分</b></div></div>'+
  '<div class="compare"><span><small>原版</small><b>'+t.before+'</b></span>'+icon('right')+'<span><small>对照版</small><b>'+t.after+'</b></span></div><div class="resultline"><p>'+record.reason+'</p>'+button('proof','证据 ↗','','link')+'</div>';
 }else{
  let state=step?(j.rule==='promise'?'承诺 '+(now.promised?'已接下':'未接下')+'　·　信件 '+(now.delivered?'已送达':now.promised?'未送达':'未领取'):'交谈 '+(now.met?'已发生':'未发生')+'　·　小满 '+(now.remember?'记得':'不记得')):rule.text;
  $('#verdict').innerHTML=title+'<span class="count">'+(step?'第 '+step+' 步':'等待重放')+'</span></div><div class="detail"><strong>'+rule.name+' <span> / '+rule.key+'</span></strong><p>'+state+'</p></div>';
 }
}
function halt(){clearTimeout(timer);auto=false;running=false;queue=[]}
function verify(j){
 if(!j.result)j.order=finished().length+1;
 j.result=validate(j);
}
function setStep(i){step=Math.min(job().path.length,Math.max(i,0));if(step===job().path.length)verify(job());render()}
function reveal(){const el=$('.job.chosen'),list=$('#list');if(el.getBoundingClientRect().top<list.getBoundingClientRect().top||el.getBoundingClientRect().bottom>list.getBoundingClientRect().bottom)list.scrollTop=el.getBoundingClientRect().top-list.getBoundingClientRect().top+list.scrollTop-4}
function choose(i){halt();active=i;step=job().result?job().path.length:0;render();reveal()}
function tick(){
 setStep(step+1);
 if(step>=job().path.length){
  running=false;render();
  if(auto)timer=setTimeout(nextJob,Math.max(1350,2400/speed));
  else if(wasFocus)expand(false);
 }else timer=setTimeout(tick,(auto?810:1170)/speed);
}
function start(){if(step===job().path.length)step=0;running=true;render();reveal();timer=setTimeout(tick,560/speed)}
function mobileView(){
 if(innerWidth<=960&&$('.scene').getBoundingClientRect().top>65) $('.scene').scrollIntoView({block:'start',behavior:'smooth'});
}
function nextJob(){
 if(!queue.length){halt();render();ledger();return}
 active=queue.shift();step=0;start()
}
function autoplay(){
 if(auto){halt();render();return}
 halt();if(wasFocus)expand(false);
 queue=jobs.map((j,i)=>i).filter(i=>!jobs[i].result);
 if(!queue.length)queue=jobs.map((j,i)=>i);
 auto=true;mobileView();nextJob();
}
function expand(on){wasFocus=on;document.body.classList.toggle('focus',on);render()}
function ledger(){
 const rows=finished(),points=rows.reduce((n,j)=>n+j.points,0),wins=rows.filter(j=>j.points>0).length;
 show('积分结算 · 本地模拟','<div class="metrics"><div><b>'+rows.length+' / '+jobs.length+'</b>已验证提交</div><div><b>'+wins+'</b>独立根因</div><div><b>'+points+'</b>模拟总分</div></div>'+
 (rows.length?rows.map(j=>'<div class="ledger">'+avatar(j.id)+'<div><b>'+j.miner+'　'+j.title+'</b><small>'+j.reason+'</small></div>'+badge(j.status)+'<span class="points">+'+j.points+'</span></div>').join(''):'<div class="note">还没有结算记录。自动演示会依次重放待验证的提交。</div>')+
 '<p style="margin-top:15px;font-size:13px">每个根因只奖励一条轨迹。最短者得 80 分，达到全局最短再加 20 分。同长时保留先验证者，后续更短的轨迹会替换原获奖者。</p><div class="row actions">'+'<button class="btn" data-lab="open">'+icon('search')+'搜索实验</button>'+(rows.length?button('download','导出报告','download','btn dark'):button('demo','自动演示','fast','btn dark'))+'</div>');
}
function proof(){
 const j=job(),r=RULES[j.rule],rec=finished().find(x=>x.id===j.id),p=j.path.slice(0,step),a=replay(p),b=replay(p,true);
 const result=step===j.path.length&&rec;
 const msg=f=>f.ending?(f.ending+' · '+f.greeting):j.rule==='promise'?(f.delivered?'信已送达':f.promised?'信未送达':'未接下委托'):(f.remember?'记得交谈':f.met?'忘记交谈':'尚未交谈');
 show('重放记录 · '+j.miner,'<div class="note"><b>'+r.key+'　'+r.name+'</b><br>'+r.text+'</div><p>'+summary(j)+'</p>'+
 '<h3>逐步对照 · '+step+' / '+j.path.length+'</h3><table class="log"><thead><tr><th>动作</th><th>原版 v1.0.3</th><th>对照 v1.0.4</th></tr></thead><tbody>'+
 a.map((f,i)=>'<tr><td>'+(i?label(p[i-1]):'起点')+'</td><td '+(msg(f)!==msg(b[i])?'style="color:#dc4c16"':'')+'>'+msg(f)+'</td><td>'+msg(b[i])+'</td></tr>').join('')+'</tbody></table>'+
 (result?'<h3>'+rec.status+'　+'+rec.points+' 分</h3><p>'+rec.reason+'</p>'+(rec.result.root?'<p>'+r.cause+'</p>':''):'<p>重放至终点后，验证器会比较两个版本并结算。</p>')+
 '<div class="row actions">'+button('close','关闭')+button('rerun','从头重放','rotate','btn dark')+'</div>')
}
function guide(){
 const a=audit(),q=selfTest();
 show('验证机制','<div class="note"><b>小型叙事游戏团队购买什么？</b><br>一份能重现剧情错误的验收报告。开发者提供可重置的游戏版本、对照版和规则，矿工提交玩家选项，验证器复跑并结算。</div>'+
 '<h3>01　同一份输入，两个版本</h3><p>固定场景种子 0427。剧情本身没有随机分支。验证器检查每一步是否合法，从动作独立还原事实，只有原版违反指定规则且对照版通过，才算有效。</p>'+
 Object.values(RULES).map(r=>'<div class="note"><b>'+r.key+'　'+r.name+'</b><br>'+r.text+'</div>').join('')+
 '<p>验证器自检通过 '+q.passed+' / '+q.total+'。每次验证前，都用预设队列以外的三条样例核对两版结局、台词和规则。自检失败则该提交不计分。</p>'+
 '<h3>02　同一根因只奖励一次</h3><p>样本中每条规则对应一个已知逻辑错误。按根因分组，当前最短轨迹得 80 分，达到穷举下界再加 20 分。等长时先验证者胜出，误报和重复均为零分。</p>'+
 '<h3>03　为什么尝试多种搜索策略？</h3><p>本地冒烟测试只走旧栈桥，分别验收送达和谢绝两条常规路线，命中 '+a.baselineHits+' 个根因。改走缆车或接信后折返，才会暴露另外的状态组合。大项目可以把不同搜索方向分给不同贡献者。</p>'+
 '<div class="note">本机即时复核了全部 '+a.paths+' 条路径 × 2 条规则。原版共 '+a.roots+' 个根因，对照版违规 '+a.controlFailures+' 次。此小样本可在本地穷举，无法证明分布式搜索有成本优势。</div><p>工作台的四个矿工和策略标签是预设示例。「搜索实验」里的三种本地算法会自行生成路线。重放、规则校验、去重、积分均在浏览器中运行。模型实测另支持只读测试网区块。无链上注册或代币结算。</p><div class="row actions">'+button('close','明白了','check','btn dark')+'</div>');
}
function edit(fresh){
 draft={path:[...(fresh?samples()[0]:job()).path],rule:fresh?'promise':job().rule};
 editor()
}
function editor(){
 const p=draft.path,offset=+(p[0]==='wait');
 function options(title,at,items){return '<label class="option"><span>'+title+'</span><select data-step="'+at+'">'+items.map(a=>'<option value="'+a+'" '+(p[at]===a?'selected':'')+'>'+label(a)+'</option>').join('')+'</select></label>'}
 show('新建玩家轨迹','<p>修改后作为新矿工提交，原记录保留。验证器只检查你选择的那条规则。</p><h3>预期不变量</h3><div class="row">'+Object.entries(RULES).map(([k,r])=>'<button data-act="rule" data-rule="'+k+'" class="choice '+(draft.rule===k?'sel':'')+'">'+r.name+'</button>').join('')+'</div><div class="note">'+RULES[draft.rule].text+'</div>'+
 '<h3>玩家选择 · '+p.length+' 步</h3><label class="option"><span>出发前</span><select data-step="-1"><option value="go">立即出发</option><option value="wait" '+(offset?'selected':'')+'>等一班潮</option></select></label>'+
 options('旧码头',offset,['accept','decline'])+options('路线',offset+1,['bridge','cable'])+options('灯塔下',offset+2,choices(p.slice(0,offset+2)))+options('离港',offset+3,['board'])+
 '<div class="row actions">'+button('close','取消')+button('submit','提交并重放','play','btn primary')+'</div>');
}
dialog.addEventListener('change',e=>{
 if(!e.target.hasAttribute('data-step'))return;
 const i=Number(e.target.dataset.step),v=e.target.value,p=draft.path;
 if(i===-1){if(v==='wait')p.unshift(v);else p.shift()}else p[i]=v;
 if(p.includes('decline'))p[p.length-2]='back';
 editor()
});
function submit(){
 const id=jobs.length+1;
 jobs.push({id,miner:'M-'+String(id).padStart(2,'0'),title:'复核'+RULES[draft.rule].name,mode:'自定义',rule:draft.rule,path:[...draft.path]});
 dialog.close();choose(jobs.length-1);mobileView();start()
}
function report(){
 const n=finished().length;
 if(n===jobs.length){download();return}
 show('导出验收报告','<p>已验证 '+n+' / '+jobs.length+' 条提交。报告包含玩家选择、两版状态、拒绝原因和模拟积分。格式为 Markdown，可用文本编辑器打开。</p><div class="row actions">'+(n?button('download','仅导出已验证项'):button('close','取消'))+button('all','验证剩余并导出','download','btn dark')+'</div>')
}
function download(){
 const rows=finished(),a=audit(),q=selfTest();
 const lines=['# 雾港末班船 · BranchProof 剧情测试报告','','原版 v'+META.game+' ｜ 对照 v'+META.control+' ｜ 画面种子 0427 ｜ 规则集 '+META.policy,'','共验证 '+rows.length+' / '+jobs.length+' 条提交，采纳 '+rows.filter(j=>j.points).length+' 个根因，合计 '+rows.reduce((s,j)=>s+j.points,0)+' 模拟分。','矿工身份与策略为预设或手工输入，验证和结算在本地执行，未接入测试网。','','每个根因的最短轨迹得 80 分，全局最短加 20 分，同长先验证者获奖。误报及重复为 0 分。','验证器保留样例自检通过 '+q.passed+' / '+q.total+'。两条常规基线命中 '+a.baselineHits+' 个根因。全量复核 '+a.paths+' 条路径、每条 2 个规则，对照版违规 '+a.controlFailures+' 次。','','## 复现步骤','','在同一 HTML 中点击「新建提交」，选择下方规则并按序设置动作。没有「等一班潮」时选「立即出发」。提交后点「证据」查看逐步对照。先重置，再按下列顺序验证可复现积分。'];
 rows.forEach(j=>{
  const t=j.result,r=RULES[j.rule];
  lines.push('','## '+j.order+'. '+j.miner+' ｜ '+j.title+' ｜ '+j.status+' +'+j.points,'',r.key+' '+r.name+'。'+r.text,'',summary(j),'','动作 ID  '+j.path.join(' / '),'','原版 '+t.before+' → 对照 '+t.after+'。'+j.reason);
  if(t.root)lines.push('','根因 '+t.root+'。'+r.cause+'最短可复现步数为 '+t.minimum+'。');
  lines.push('','| 动作 | 原版 | 对照版 |','|---|---|---|');
  const state=f=>[f.promised?'承诺送信':'无承诺',f.delivered?'已送达':'未送达',f.met?(f.remember?'记得交谈':'忘记交谈'):'未交谈',f.ending,f.greeting].filter(Boolean).join(' · ');
  t.original.forEach((f,i)=>lines.push('| '+(i?label(j.path[i-1]):'初始')+' | '+state(f)+' | '+state(t.control[i])+' |'));
 });
 const url=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\n')+'\n'],{type:'text/markdown;charset=utf-8'})),el=document.createElement('a');
 el.download='雾港末班船-验收报告.md';el.href=url;document.body.append(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);dialog.close();notify('已生成 '+rows.length+' 条验收记录')
}
document.addEventListener('click',event=>{
 const el=event.target.closest('[data-act]');if(!el)return;
 const action=el.dataset.act,i=Number(el.dataset.i);
 switch(action){
 case 'auto':autoplay();return;
 case 'speed':speed=({1:1.5,1.5:2,2:.5,.5:1})[speed];render();return;
 case 'expand':expand(!wasFocus);return;
 case 'run':if(running){halt();render()}else{halt();start()}return;
 case 'close':dialog.close();return;
 case 'choose':choose(i);if(innerWidth<=960)$('.scene').scrollIntoView({behavior:'smooth'});return;
 }
 halt();render();
 switch(action){
 case 'home':backToBench();window.scrollTo({top:0,behavior:'smooth'});break;
 case 'reset':
  if(!$('#live').hidden){selectReceipt(captured,true);liveMessage();return}
  if(!$('#lab').hidden){resetLab();return}
  if(jobs.length>4)show('重置演示？','<p>将清除本轮积分和 '+(jobs.length-4)+' 条自定义轨迹，恢复四条预设提交。</p><div class="row actions">'+button('close','取消')+button('clear','重置演示','rotate','btn dark')+'</div>');
  else resetDemo();break;
 case 'clear':dialog.close();resetDemo();break;
 case 'next':setStep(step+1);break;
 case 'prev':setStep(step-1);break;
 case 'jump':setStep(i);break;
 case 'proof':proof();break;
 case 'ledger':ledger();break;
 case 'guide':guide();break;
 case 'create':case 'edit':edit(action==='create');break;
 case 'rule':draft.rule=el.dataset.rule;editor();break;
 case 'submit':submit();break;
 case 'rerun':dialog.close();step=0;start();break;
 case 'demo':dialog.close();autoplay();break;
 case 'report':report();break;
 case 'download':download();break;
 case 'all':jobs.filter(j=>!j.result).forEach(verify);step=job().path.length;render();download();break;
 }
});
function resetDemo(){jobs=samples();speed=1;choose(0);notify('已恢复四条预设提交')}
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}});
document.addEventListener('keydown',e=>{
 if(!$('#pitch').hidden||!$('#live').hidden||!$('#lab').hidden||dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
 if(e.key==='Escape'&&wasFocus){expand(false);return}
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('#run').click()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();halt();setStep(step+(e.key==='ArrowRight'?1:-1))}
});
render();
