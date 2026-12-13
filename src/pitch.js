// A single stored, signed run powers the whole presentation. No inference or remote calls.
const faceRows=[
'         kkkkkkk         ',
'       kkrrrrrrrkk       ',
'      krrrttttrrrrk      ',
'    kkrrtttttttrrrkkk    ',
'   krrrttttrrtttrrrrkk   ',
'  krrrtttrrrrrrrrrrrrk   ',
'  krrrtrrrrkrroorrkkrrk  ',
' krorrrrrrkfkrorrrkyykk  ',
' krrkrrrrkffkkrrkrkyyk   ',
' krrkrrkkfffffkkffkrrrk  ',
' krrkrkfffffffffffrkrrk  ',
' krrkkffkkfffffkkffkrrk  ',
' krrkffkwwkfffkwwkfkrrk  ',
' krrkffkbwkfffkbwkfkrrk  ',
' krrokffbbfffffbbffkork  ',
' krrokfpppfffffpppfkork  ',
' krrorkfffffkkffffkrork  ',
' krrorrkkfffffffkkrrorrk ',
'krrrorrokkaaaaakkorrorrk ',
'krrorokkkgggggggkkkroork ',
'krrrkkgggglllllggggkkrrk ',
' kkkgggggggggggggggggkk  ',
'  kllggggggyygggggggllk  ',
'  klllgkgggyyggggkglllk  '];
function face(){
 const ink={k:'#352436',r:'#953e35',t:'#d97643',o:'#632b32',f:'#ffcf97',p:'#f48b71',a:'#e88e65',g:'#156b6a',l:'#3eada0',w:'#fff9de',b:'#422536',y:'#ffe17b'};
 return '<svg viewBox="0 0 25 25" shape-rendering="crispEdges" aria-hidden="true">'+faceRows.map((row,y)=>[...row].map((v,x)=>ink[v]?'<rect width="1" height="1" x="'+x+'" y="'+(y+1)+'" fill="'+ink[v]+'"/>':'').join('')).join('')+'</svg>'
}
$('#pmark').innerHTML=$('#techHead .brand svg').outerHTML;
document.querySelectorAll('.portrait').forEach(p=>p.innerHTML=face());
for(const target of ['coverPic','playPic']){
 const c=document.createElement('canvas');c.width=480;c.height=208;c.getContext('2d').drawImage($('#sea'),0,0);
 $('#'+target).append(c,$('#bench .shimmer').cloneNode(true));
}
const viewPitch={screen:'',elapsed:0,last:0,paused:false,frame:0,section:-1,completed:0,checks:[],changed:false};
const pitchTimes=[0,4000,9500,14900,20000];
const qaIndex=NIGHT_RULES.findIndex(rule=>rule[0]==='R1');
const storedPaths=captured.receipt.result.routes.map(decodeRoute);
const testedIndex=storedPaths.findIndex(p=>nightCheck(p).roots.includes(qaIndex));
const witness=storedPaths[testedIndex];
let witnessInfo;
function certForPitch(){return witnessInfo||(witnessInfo=reduceWitness(witness,qaIndex))}
function changeView(screen){
 const v=viewPitch;cancelAnimationFrame(v.frame);v.screen=screen;
 halt();if(wasFocus)expand(false);if(dialog.open)dialog.close();$('#notice').hidden=true;
 document.body.classList.toggle('present',screen!=='tools');
 $('#pitch').hidden=screen==='tools';
 for(const name of ['front','story','finalSheet'])$('#'+name).hidden=name!==screen;
 $('#toIntro').hidden=screen==='front';
 window.scrollTo(0,0);
}
function tryBridge(){
 const path=witness.slice();path[2]=0;
 return nightCheck(path)
}
function introState(bridge){
 $('#front').classList.toggle('tried',bridge);
 $('#ordinary').hidden=!bridge;$('#letter').hidden=bridge;$('#toIntro').hidden=!bridge;
 field('imageCaption',bridge?'你的试玩　·　走旧栈桥':'玩家发来的截图（模拟）');
 field('whichVisit',bridge?'走过栈桥，再次见面':'临别时的第二次见面');
 field('coverLine',bridge?tryBridge().original[qaIndex]+'。':'初次见面。');
 field('coverMark',bridge?'✓':'?');
 if(bridge){$('#ordinary .cta').focus({preventScroll:true});window.scrollTo(0,0)}
}
function whyGame(){
 show('为什么做分支验收？','<div class="why-copy"><h3>一句台词，够你把问题再玩出来吗？</h3><p>我做过独立叙事游戏，写过角色记忆和自动化测试。“初次见面”这句话本身没错。只有知道两人之前见过，你才知道故事穿帮了。</p><p>玩家可能没有存档，开发者却得弄清楚，做了哪些选择才能再看到这句错话。分支验收让 AI 尝试不同走法，再由程序逐步重玩，交给工作室一份能照着走的测试报告。</p><h3>谁来找，谁来检查？</h3><p>工作室出题。用 AI 提交路线的测试者叫矿工，负责重玩的程序叫验证器。第一个证明新问题的人获得奖励。</p><p>《雾港末班船》和玩家留言是虚构示例。演示重放已有模型记录，修复版由开发者预先提供。节点和积分在本机模拟。</p><button class="cta" data-pitch="closeWhy">回到试玩</button></div>')
}
function returnFront(){
 changeView('front');introState(false);
 if(location.hash)try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
}
function startPitch(){
 const v=viewPitch;
 changeView('story');Object.assign(v,{elapsed:0,last:performance.now(),paused:false,section:-1,completed:0,checks:[],changed:false});
 showPitchStep();v.frame=requestAnimationFrame(stepTime)
}
function stepTime(time){
 const v=viewPitch;if(v.screen!=='story'||v.paused)return;
 v.elapsed+=Math.max(0,Math.min(time-v.last,160));v.last=time;
 showPitchStep();if(v.screen==='story')v.frame=requestAnimationFrame(stepTime)
}
function showPitchStep(){
 const v=viewPitch,t=v.elapsed;
 const section=pitchTimes.filter(n=>n<=t).length-1;
 const toTest=Math.min(storedPaths.length,Math.max(0,Math.floor((t-4000)/710)));
 while(v.completed<toTest)v.checks.push(nightCheck(storedPaths[v.completed++]));
 if(section>=4){showPaper();return}
 if(section!==v.section){
  v.section=section;rainPic.hidden=section!==1;
  const active=section;
  document.querySelectorAll('.ssteps span').forEach((el,i)=>el.className=i<active?'pastStep':i===active?'on':'');
  document.querySelectorAll('.ssteps i').forEach((el,i)=>el.className=i<active?'pastStep':'');
  const note=$('#explain');
  const scene=(cap,who,line,tag,title,explanation,extra='')=>{
   field('scenecap',cap);field('gameWho',who);field('gameSay',line);
   note.innerHTML='<div class="peyebrow">'+tag+'</div><h1>'+title+'</h1>'+(explanation?'<p>'+explanation+'</p>':'')+extra;
   note.getAnimations().forEach(a=>{a.cancel();a.play()})
  };
  if(section===0)scene('你的试玩　·　走旧栈桥','阿遥',tryBridge().original[qaIndex]+'。','开发者第一次尝试','走栈桥，她认得你。','在驿站避过雨，你回去道别，一切正常。玩家没有存档，让 AI 换路线试试。');
  if(section===1)scene('另一种走法　·　乘缆车','玩家的选择','乘缆车，再到驿站避雨。','重放 DeepSeek 提交的选择','AI 提出了 6 条路线','程序逐条重玩。只要阿遥把见过的人当成陌生人，就记下这条路线。','<div class="routeTiles">'+storedPaths.map((_,i)=>'<div>路线 '+(i+1)+'<b>待检查</b></div>').join('')+'</div>');
  if(section===2){
   const issue=v.checks[testedIndex];scene('再次拜访　·　原版','阿遥',issue.original[qaIndex]+'。','第 '+(testedIndex+1)+' 条路线重现了玩家的问题','换成缆车，她就忘了你。','跟你刚才的走法相比，只有去程变了。我们找到了一种能重现问题的走法。','<div class="verpair"><div class="ok">你走栈桥<strong>「'+tryBridge().original[qaIndex]+'」</strong></div><div class="wrong">AI 乘缆车<strong>「'+issue.original[qaIndex]+'」</strong></div></div>');
  }
  if(section===3){
   const issue=nightCheck(witness);
   scene('再次拜访　·　修复版','阿遥',issue.control[qaIndex]+'。','验收开发者提供的修复版','再坐一次缆车，她认出你了。','开发者修好游戏后，程序用刚才出错的路线，再测一遍。',dialoguePair(issue));
   certForPitch()
  }
 }
 if(section===1)cableRide(t-4000);
 if(section===1)document.querySelectorAll('.routeTiles div').forEach((el,i)=>{
  if(!v.checks[i]||el.className)return;
  const bad=v.checks[i].roots.includes(qaIndex);el.className=bad?'wrong':'ok';el.querySelector('b').textContent=bad?'已重现':'未重现';
 });
 $('#ptime').style.width=(t/200)+'%';
 const fmtTime=n=>'0:'+String(Math.min(20,Math.floor(n/1000))).padStart(2,'0');
 field('clockText',fmtTime(t)+' / 0:20');
 const pause=$('#ppause');
 if(pause.dataset.state!==String(v.paused)){pause.dataset.state=String(v.paused);pause.innerHTML=v.paused?icon('play')+'继续演示':icon('pause')+'暂停'}
 field('padvance',section===3?'查看报告 →':'下一步 →');
}
function pausePitch(){
 const v=viewPitch;v.paused=!v.paused;cancelAnimationFrame(v.frame);showPitchStep();
 if(!v.paused){v.last=performance.now();v.frame=requestAnimationFrame(stepTime)}
}
function jumpPitch(dir){
 const v=viewPitch;v.elapsed=pitchTimes[Math.min(4,Math.max(0,v.section+dir))];v.last=performance.now();showPitchStep()
}
function dialoguePair(result,changed=false){
 return '<div class="verpair"><div class="'+(changed?'ok':'wrong')+'">原版 · 阿遥说<strong>「'+result.original[qaIndex]+'」</strong></div><div class="ok">修复版 · 阿遥说<strong>「'+result.control[qaIndex]+'」</strong></div></div>'
}
function showPaper(){
 changeView('finalSheet');
 const c=certForPitch();
 $('#finalSheet').innerHTML='<article class="paper"><div class="sheethead"><div><div class="sheetTag">'+icon('file')+'开发团队测试报告　/　雾港末班船</div><h1>阿遥忘记了已经见过的玩家</h1></div><div class="portrait">'+face()+'</div></div>'+
 '<p class="sheetdesc" id="sheetMessage"></p>'+
 '<div id="paperCompare"></div><div class="stepsCaption"><h2>哪些选择会让阿遥失忆？</h2><span>9 步里，只需固定这 '+c.keep.length+' 步。</span></div><ol class="keyPath" id="shortPath"></ol>'+
 '<div class="sheetend"><p id="shortSummary" aria-live="polite"></p><button class="btn" data-pitch="swap" id="swapRide"></button></div></article>'+
 '<div class="reportlinks"><button data-pitch="start">'+icon('rotate')+'再看一遍</button><button data-pitch="save">'+icon('download')+'下载测试报告</button><button class="cta" data-reward>谁拿奖励？'+icon('right')+'</button></div>';
 paintPaper()
}
function paintPaper(){
 const c=certForPitch(),p=witness.slice(),changed=viewPitch.changed;
 if(changed)p[c.flip]=c.to;
 const result=nightCheck(p);
 $('#paperCompare').innerHTML=dialoguePair(result,changed);
 $('.sheethead h1').textContent=changed?'改走栈桥，原版也认出了你':'乘缆车后在驿站避雨，阿遥忘了你';
 field('sheetMessage',changed?'这正是你最初没遇到问题的原因。再换回缆车，就能看到两个版本的区别。':'第 6 条路线重现了截图里的对话。开发者可以照着下面的步骤查错，以后发版前再测一次。');
 $('.stepsCaption h2').textContent=changed?'你的对照路线':'怎样重现这个问题？';
 $('.stepsCaption span').textContent=changed?'其他选择和原路线一样。':'9 步里，只需固定这 '+c.keep.length+' 步。';
 $('#shortPath').innerHTML=c.keep.map((j,k)=>'<li style="'+(changed&&j===c.flip?'background:#e7f5ed;color:#147351;border-color:#b2dcc8':'')+'">'+('第 '+(j+1)+' 步　')+VOYAGE[j][p[j]+1]+'</li>').join(icon('right'));
 field('shortSummary',changed?'这次原版也认出了玩家。换成栈桥，记忆错误就消失了。':'其余 5 步各有 3 种选法。系统试完 '+c.ways+' 种组合，原版每次都出错，修复版全部通过。');
 field('swapRide',changed?'恢复乘缆车':'改走栈桥试试');
}
function downloadPaper(){
 const c=certForPitch(),issue=nightCheck(witness),alt=witness.slice();alt[c.flip]=c.to;const other=nightCheck(alt);
 const text=['雾港末班船 · 剧情测试报告','问题 R1　阿遥忘记了已经见过的玩家','', '游戏规则　玩家与阿遥相识后，她应在再次拜访时认出玩家。','发现经过　DeepSeek Flash 提交 '+storedPaths.length+' 条玩家路线，系统在第 '+(testedIndex+1)+' 条发现这一矛盾。','原版回答　「'+issue.original[qaIndex]+'」','修复版回答　「'+issue.control[qaIndex]+'」','','如何重现','在以下完整路线中，只需固定带 ★ 的四个选择。',...witness.map((a,i)=>(c.keep.includes(i)?'★ ':'　 ')+(i+1)+'. '+VOYAGE[i][0]+' · '+VOYAGE[i][a+1]),'','检查结果','其余五个位置各有三种选择。系统验证了所有 '+c.ways+' 条符合条件的路线，原版均出现相同错误，修复版均通过。','单步对照　仅把「'+VOYAGE[c.flip][witness[c.flip]+1]+'」改为「'+VOYAGE[c.flip][c.to+1]+'」，原版就回答「'+other.original[qaIndex]+'」。','修复建议　检查缆车乘客在驿站避雨后，系统是否仍保留与阿遥的交谈记录。','','数据来源　夜航篇合成剧本，DeepSeek 第一轮实测存档。模型原始路线 '+captured.receipt.result.routes[testedIndex]+'。演示重放存档，不产生新的模型请求。'].join('\n');
 saveLab('雾港末班船-阿遥记忆错误-测试报告.txt','\ufeff'+text+'\n','text/plain;charset=utf-8')
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-pitch]')?.dataset.pitch;
 switch(a){
  case 'intro':returnFront();break;
  case 'bridge':introState(true);break;
  case 'why':whyGame();break;
  case 'closeWhy':dialog.close();break;
  case 'start':startPitch();break;
  case 'pause':pausePitch();break;
  case 'advance':jumpPitch(1);break;
  case 'more':changeView('tools');enterModel();break;
  case 'save':downloadPaper();break;
  case 'swap':viewPitch.changed=!viewPitch.changed;paintPaper();break;
 }
});
document.addEventListener('keydown',e=>{
 if($('#pitch').hidden||dialog.open||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
 if(e.key==='Escape'){returnFront();return}
 const v=viewPitch;
 if(v.screen==='story'&&['ArrowLeft','ArrowRight',' '].includes(e.key)){
  e.preventDefault();
  if(e.key===' ')pausePitch();else jumpPitch(e.key==='ArrowLeft'?-1:1);
 }else if(v.screen==='front'&&e.key==='ArrowRight'){e.preventDefault();if($('#ordinary').hidden)introState(true);else startPitch()}
 else if(e.key==='ArrowRight'&&v.screen==='finalSheet'){e.preventDefault();$('[data-reward]').click()}
 else if(e.code==='Space'&&v.screen==='front'&&e.target.tagName!=='BUTTON'){e.preventDefault();if($('#ordinary').hidden)introState(true);else startPitch()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&viewPitch.screen==='story'&&!viewPitch.paused)pausePitch()});
if(['#agent','#lab','#bench'].includes(location.hash)){
 changeView('tools');if(location.hash==='#agent')enterModel();else if(location.hash==='#lab')enterLab();else backToBench()
}else returnFront();
