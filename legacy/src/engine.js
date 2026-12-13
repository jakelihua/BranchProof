'use strict';
const META={project:'雾港末班船',game:'1.0.3',control:'1.0.4',seed:427,policy:'harbor-1'};
const RULES={
 promise:{name:'承诺一致性',text:'答应送信后，必须交出信件才能达成完美结局。',key:'END-01',cause:'旧栈桥的结局分支只检查是否接下委托，漏查了是否送达。'},
 memory:{name:'记忆一致性',text:'小满和你交谈过，离港时就不能说「初次见面」。',key:'MEM-01',cause:'缆车场景切换时清空了小满的记忆，交谈记录仍在。'}
};
const ACTIONS={wait:['等一班潮','clock'],accept:['答应送信','mail'],decline:['婉言谢绝','ban'],bridge:['走旧栈桥','bridge'],cable:['乘缆车','cable'],give:['交出信件','mailCheck'],back:['直接折返','back'],board:['登上渡轮','ship']};
const samples=()=>[
 {id:1,miner:'M-01',mode:'目标搜索',title:'没送信却达成完美结局',rule:'promise',path:['accept','bridge','back','board']},
 {id:2,miner:'M-02',mode:'随机漫游',title:'按约送信后结局异常',rule:'promise',path:['accept','bridge','give','board']},
 {id:3,miner:'M-03',mode:'深度搜索',title:'等潮后带着信完美离港',rule:'promise',path:['wait','accept','bridge','back','board']},
 {id:4,miner:'M-04',mode:'记忆追踪',title:'小满忘记了初次交谈',rule:'memory',path:['accept','cable','give','board']}
];
function choices(path){
 if(!path.length)return ['accept','decline','wait'];
 switch(path.at(-1)){
 case 'wait':return ['accept','decline'];
 case 'accept':case 'decline':return ['bridge','cable'];
 case 'bridge':case 'cable':return path.includes('accept')?['back','give']:['back'];
 case 'back':case 'give':return ['board'];
 default:return []}
}
function replay(path,fixed=false){
 let s={met:false,promised:false,delivered:false,remember:false,route:null,greeting:null,ending:null};
 const frames=[],add=(at,say)=>frames.push({at,say,...s});
 add('旧码头','末班船快开了。小满托你给守塔人送一封信。');
 for(let i=0;i<path.length;i++){
  const act=path[i];if(!choices(path.slice(0,i)).includes(act))throw Error('第 '+(i+1)+' 步不可达');
  switch(act){
   case 'wait':add('候船亭','潮水漫过石阶。小满还在等你的答复。');break;
   case 'accept':case 'decline':s.met=true;s.remember=true;s.promised=act==='accept';add('旧码头',s.promised?'你接过信，答应小满一定亲手交给守塔人。':'你向小满解释时间紧迫。她收回了信。');break;
   case 'bridge':case 'cable':s.route=act;if(!fixed&&act==='cable')s.remember=false;
    add(act==='bridge'?'旧栈桥':'跨海缆车',act==='bridge'?'你沿着吱呀作响的栈桥，走到了灯塔下。':'缆车越过海湾，灯塔的光扫过玻璃。');break;
   case 'back':add('灯塔下',s.promised?'汽笛催你折返。那封信还在口袋里。':'你看了一眼灯塔，转身返回码头。');break;
   case 'give':s.delivered=true;add('灯塔下','守塔人收下了信，向你挥手道谢。');break;
   case 'board':
    s.greeting=s.remember?'一路顺风':'初次见面';
    s.ending=!s.promised?'普通离港':(s.delivered||(!fixed&&s.route==='bridge'))?'完美结局':'失约结局';
    add(s.ending,'小满说「'+s.greeting+'」。'+(s.delivered?'信已送达。':s.promised?'信还在你手里。':'你没有接下委托。'));break;
  }
 }
 return frames;
}
// The oracle reconstructs facts from actions instead of trusting a miner or the game's flags.
function check(path,frames,rule){
 const end=frames.at(-1);if(!end.ending)throw Error('轨迹尚未抵达结局');
 if(rule==='promise')return path.includes('accept')&&!path.includes('give')&&end.ending==='完美结局';
 if(rule==='memory')return path.some(a=>a==='accept'||a==='decline')&&end.greeting==='初次见面';
 throw Error('没有这条验收规则');
}
function universe(path=[]){
 const next=choices(path);return next.length?next.flatMap(a=>universe([...path,a])):[path];
}
function inspect(path,rule){
 const original=replay(path),control=replay(path,true);
 const hit=check(path,original,rule),regression=check(path,control,rule);
 const evidence=(f)=>rule==='memory'?'「'+f.at(-1).greeting+'」':f.at(-1).ending;
 return {original,control,hit,regression,before:evidence(original),after:evidence(control)};
}
// Three independent fixtures, excluded from the four default submissions.
// Their expected outcomes are visible in this offline build.
const fixtures=[
 {path:['decline','bridge','back','board'],expect:['普通离港','一路顺风','普通离港','一路顺风',false,false]},
 {path:['accept','cable','back','board'],expect:['失约结局','初次见面','失约结局','一路顺风',false,true]},
 {path:['wait','accept','bridge','give','board'],expect:['完美结局','一路顺风','完美结局','一路顺风',false,false]}
];
function selfTest(){
 const passed=fixtures.filter(({path,expect})=>{
  const A=replay(path),B=replay(path,true),a=A.at(-1),b=B.at(-1);
  const got=[a.ending,a.greeting,b.ending,b.greeting,check(path,A,'promise'),check(path,A,'memory')];
  return got.every((v,i)=>v===expect[i])&&!check(path,B,'promise')&&!check(path,B,'memory');
 }).length;
 return {passed,total:fixtures.length,ok:passed===fixtures.length};
}
function validate(job){
 const {path,rule}=job, proof=inspect(path,rule), r=RULES[rule];
 if(!selfTest().ok)return {...proof,status:'自检异常',reason:'保留样例与预期不符，暂停发分。'};
 if(proof.regression)return {...proof,status:'对照异常',reason:'修复版仍违反同一规则，暂停发分。'};
 if(!proof.hit)return {...proof,status:'误报',reason:rule==='memory'?'小满记得这次交谈，记忆没有冲突。':path.includes('give')?'信已送达，完美结局符合规则。':!path.includes('accept')?'玩家没有答应送信，承诺规则未触发。':'未送信时没有触发完美结局。'};
 const matches=universe().filter(p=>{const t=inspect(p,rule);return t.hit&&!t.regression});
 const min=Math.min(...matches.map(p=>p.length));
 return {...proof,root:r.key,minimum:min,shortest:path.length===min};
}
function settle(jobs){
 const done=jobs.filter(j=>j.result).sort((a,b)=>a.order-b.order);
 const winners=new Map();
 for(const j of done){
  const k=j.result.root;if(!k)continue;
  if(!winners.has(k)||winners.get(k).path.length>j.path.length)winners.set(k,j);
 }
 return done.map(j=>{
  const t=j.result;let points=0,status=t.status,reason=t.reason;
  if(t.root){
   const w=winners.get(t.root);
   if(w===j){points=t.shortest?100:80;status='采纳';reason=t.root+' · '+(t.shortest?'全局最短 '+t.minimum+' 步，含 20 分加奖。':'当前最短，仍可缩至 '+t.minimum+' 步。')}
   else {status='重复';reason='同一根因 '+t.root+'，'+w.miner+' 的 '+w.path.length+' 步轨迹'+(w.path.length<j.path.length?'更短。':'先通过验证。')}
  }
  return {...j,points,status,reason};
 })
}
const baseline=[['accept','bridge','give','board'],['decline','bridge','back','board']];
function audit(){
 let paths=universe(),badControl=0,baselineFinds=new Set(),roots=new Set();
 for(const p of paths)for(const rule of Object.keys(RULES)){const t=inspect(p,rule);if(t.regression)badControl++;if(t.hit)roots.add(RULES[rule].key)}
 for(const p of baseline)for(const rule of Object.keys(RULES))if(inspect(p,rule).hit)baselineFinds.add(RULES[rule].key);
 return {paths:paths.length,baseline:baseline.length,baselineHits:baselineFinds.size,roots:roots.size,controlFailures:badControl}
}
