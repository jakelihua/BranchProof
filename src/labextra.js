function compareOne(){
 const {p,original,cert}=review;
 if(cert.flip==null)return;
 for(let i=0;i<p.length;i++){
  const el=$('[data-choose="'+i+'"]');
  p[i]=i===cert.flip?cert.to:original[i];
  el.value=p[i];el.closest('label').classList.toggle('changed',p[i]!==original[i]);
 }
 verifyLive()
}
function exportWitness(){
 const {rows,idx,kind,begin,n,warm}=labState,r=rows[idx][kind];
 const {i,original,cert}=review,rule=NIGHT_RULES[i],v=r.first[i],d=nightCheck(original);
 const lines=['# 夜航篇 · '+rule[0]+' '+rule[1],'','《雾港末班船》 · night-1 · 离线复核单','',
 '## 发现来源','',(warm?'基线补漏':'同预算对照')+'，起始种子 '+begin+'，'+n+' 轮，每组每轮 '+r.budget+' 条。'+(warm?'各组先按角色偏好运行相同的 90 条路线。':''),
 '选择「'+AGENTS[kind]+'」，种子 '+r.seed+'，第 '+v.at+' 条路线由「'+AGENTS[v.source]+'」首次发现。','',
 '## 判断依据','',rule[2],'','原版显示「'+d.original[i]+'」，对照版与独立预期均为「'+d.control[i]+'」。'+rule[3],'',
 '## 最少固定选项','',
 '从这条路线固定 '+cert.keep.length+' 项后，其余选项任意组合，全部 '+cert.ways+' 条路线均复现。对 19,683 条路线和 512 种固定位置组合做过复核。这是该样本中保证触发的最小条件数，完整游戏仍需走完九步。','',
 '| 步骤 | 场景 | 发现时的动作 | 复现要求 |','|---|---|---|---|'];
 original.forEach((a,k)=>lines.push('| '+(k+1)+' | '+VOYAGE[k][0]+' | '+VOYAGE[k][a+1]+' | '+(cert.keep.includes(k)?'固定':'任意')+' |'));
 lines.push('','路线编码 `'+original.join('')+'`。每位对应一步，0、1、2 分别对应菜单从上到下的三个选项。');
 if(cert.flip!=null){
  const p=original.slice();p[cert.flip]=cert.to;
  const c=nightCheck(p);
  lines.push('','## 单步对照','','只将第 '+(cert.flip+1)+' 步改为「'+VOYAGE[cert.flip][cert.to+1]+'」。原版显示「'+c.original[i]+'」，对照版显示「'+c.control[i]+'」，该项矛盾消失。')
 }
 lines.push('','以上结论仅限本地合成剧本。精简计算发生在搜索结束之后，未计入搜索预算。');
 saveLab('夜航复核单-'+rule[0]+'-'+r.seed+'.md','\ufeff'+lines.join('\n')+'\n','text/markdown;charset=utf-8')
}
