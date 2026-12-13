const LIVE_TOKEN="";
const snapshots=/*RECEIPT*/null,captured=snapshots[0];
const modelState={connected:false,key:false,local:false,data:captured,snapshot:true,busy:false,provider:'deepseek',theme:2,slot:0,block:null,seed:427,flipped:false,history:[],prior:null};
const liveBtn=(act,name,ic='',css='link',disabled=false)=>'<button data-live="'+act+'" class="'+css+'" '+(disabled?'disabled':'')+'>'+(ic?icon(ic):'')+name+'</button>';
const liveLabels=['邮差 · 承诺与物品','守灯人 · 照明与工具','电台员 · 记忆与呼号'];
const decodeRoute=code=>[...code].map(c=>'ABC'.indexOf(c));
function livePost(path,payload={}){
 if(!LIVE_TOKEN)return Promise.reject(Error('offline'));
 return fetch('/'+path,{method:'POST',cache:'no-store',redirect:'error',headers:{'Content-Type':'application/json','X-Harbor':LIVE_TOKEN},body:JSON.stringify(payload),signal:AbortSignal.timeout(85000)}).then(r=>{if(!r.ok)throw Error('service');return r.json()})
}
const liveErrors={offline:'请用python3 sdk/service.py 开启实时服务。当前可以离线复核实测回执。',missing_key:'本次启动未输入 DeepSeek 密钥。重启本机服务后在终端隐藏输入。',missing_local:'未找到本地模型，或本地推理服务启动失败。请检查运行目录。',network:'模型请求没有完成，请检查网络。',format:'模型没有按要求返回路线，未填入替代结果。',sdk:'本机 SDK 请求或签名校验失败。',testnet:'测试网没有返回通过校验的区块。未更改种子。',http_401:'模型认证失败。请重启服务并在终端重新输入密钥。',http_402:'模型服务返回余额不足。',http_429:'模型服务暂时限流。',busy:'上一条任务还在运行。'};
function liveMessage(text=''){field('liveMessage',text);$('#liveMessage').hidden=!text}
function hideLive(){$('#live').hidden=true;$('[data-live=open]').classList.remove('current');$('.tools .dot').textContent='本机演示'}
function selectReceipt(data,snapshot){
 const m=modelState;
 const seen=new Set(),codes=new Set();
 m.rows=data.receipt.result.routes.map(code=>{
  if(!/^[ABC]{9}$/.test(code))throw Error('format');
  const path=decodeRoute(code),r=nightCheck(path);
  const fresh=r.roots.filter(k=>!seen.has(k));r.roots.forEach(k=>seen.add(k));const repeated=codes.has(code);codes.add(code);return {code,path,r,fresh,repeated}
 });
 m.distinct=codes.size;m.total=seen.size;m.data=data;m.snapshot=snapshot;m.flipped=false;m.slot=Math.max(0,m.rows.findIndex(r=>r.r.roots.length));
 paintModel()
}
async function enterModel(){
 const m=modelState;halt();render();dialog.close();$('#bench').hidden=true;$('#lab').hidden=true;$('#live').hidden=false;
 document.querySelectorAll('nav button').forEach(e=>e.classList.toggle('current',e.dataset.live==='open'));
 if(!m.rows)selectReceipt(captured,true);else paintModel();
 window.scrollTo(0,0);
 if(!LIVE_TOKEN)return;
 try{
  const state=await livePost('status');m.connected=true;m.key=state.deepseek;m.local=state.local;
  if(!m.key&&m.local)m.provider='local';
 }catch{m.connected=false;liveMessage('服务没有响应。仍可复核下方记录。')}
 paintModel()
}
function paintTools(){
 const m=modelState,b=m.block;
 const ok=m.provider==='deepseek'?m.key:m.local;
 const hint=!m.connected?'当前展示已保存的真实响应，复核不调用 API。实时接入请运行 python3 sdk/service.py。':m.provider==='deepseek'?'每次点击调用 DeepSeek 一次，可能计费。仅发送虚构剧情菜单、任务编号及同一任务上一轮的路线与判定。':'仅调用本机模型。首次加载可能需要几秒。';
 $('.tools .dot').textContent=m.connected?'SDK 本机在线':'离线复核';
 $('#liveTools').innerHTML='<div class="liveHead"><div class="liveOptions"><select aria-label="选择模型" id="provider" '+(m.busy?'disabled':'')+'><option value="deepseek">DeepSeek Flash</option><option value="local">本地 Qwen 1.5B</option></select><select aria-label="选择任务" id="theme" '+(m.busy?'disabled':'')+'>'+liveLabels.map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('')+'</select></div><div class="liveOptions"><span class="count">'+(b?'区块 '+b.height:'本机种子 '+m.seed)+'</span>'+liveBtn('getblock','读取测试网','branch','link',m.busy)+liveBtn('infer',m.busy?'处理中…':!m.connected?'如何实时运行':m.provider==='deepseek'?'运行 DeepSeek':'运行本地模型','play','btn primary',m.busy)+'</div></div><p class="liveHint">'+hint+(m.connected&&!ok?' 当前模型未就绪。':'')+'</p>';
 $('#provider').value=m.provider;$('#theme').value=m.theme;
 $('#provider').onchange=e=>{m.provider=e.target.value;m.history=[];paintTools()};
 $('#theme').onchange=e=>{m.theme=+e.target.value;m.history=[];paintTools()}
}
function paintModel(){
 if($('#live').hidden)return;
 const m=modelState,{block,receipt}=m.data,{result,challenge}=receipt;
 paintTools();
 const list=m.rows.map(({code,r,fresh,repeated},i)=>{
  const val=fresh.length?'新发现':r.roots.length||repeated?'重复':'通过';
  return '<button class="reply" data-live="slot" data-i="'+i+'" aria-pressed="'+(m.slot===i)+'"><small>#'+(i+1)+'</small><code>'+code+'</code><span>'+(r.roots.map(k=>NIGHT_RULES[k][1]).join('、')||'九项均符合预期')+'</span><span class="status '+(fresh.length?'good':r.roots.length||repeated?'dup':'idle')+'">'+val+'</span></button>'
 }).join('');
 $('#liveBoard').innerHTML='<section class="card"><div class="head"><h2>'+icon('layers')+(challenge.provider==='deepseek'?'DeepSeek Flash':'本地 Qwen 1.5B')+'</h2><span class="status '+(m.snapshot?'dup':'good')+'">'+(m.snapshot?'实测存档 '+(snapshots.indexOf(m.data)+1):'本次响应')+'</span></div><div class="labsub">'+liveLabels[challenge.theme]+'　·　'+(block?'测试网区块 '+block.height:'本地任务')+'　·　种子 '+challenge.seed+'</div><div class="metrics"><div><b>'+m.rows.length+'</b>有效路线</div><div><b>'+m.total+'</b>独立根因</div><div><b>'+(result.input+result.output)+'</b>Token 用量</div></div><div>'+(list||'<p class="labsub">模型未给出有效路线，本轮不计分。</p>')+'</div><p class="liveFoot">A / B / C 分别代表每一步的三个选项。本轮去重后 '+m.distinct+' 条，仅首次发现计分。'+(result.invalid?'已排除 '+result.invalid+' 条格式错误的路线。':'')+'</p></section>'+
 '<section class="card"><div class="head"><h2>'+icon('shield')+'验证器复核</h2>'+liveBtn('proof','传输凭证','file')+'</div><div id="liveProof"></div><div class="summaryrow"><span>SDK '+receipt.sdk+' · 本机签名已校验</span>'+liveBtn('again','重放本轮','rotate')+'</div></section>';
 paintProof()
}
function paintProof(){
 const m=modelState,row=m.rows[m.slot],el=$('#liveProof');if(!row){el.textContent='无有效样本';return}
 const root=row.r.roots[0],p=row.path.slice(),cert=root===undefined?null:reduceWitness(p,root);
 if(m.flipped&&cert?.flip!=null)p[cert.flip]=cert.to;
 const check=nightCheck(p);
 el.innerHTML='<div class="labsub">第 '+(m.slot+1)+' 条路线　·　'+(cert?'固定橙色 '+cert.keep.length+' 项，原路线有 '+cert.ways+' 种复现走法':'九项规则均通过')+'</div><div class="actgrid">'+p.map((a,j)=>'<div class="'+(cert?.keep.includes(j)?'keyact':'')+'" '+(p[j]!==row.path[j]?'style="background:#e0f6eb;border-color:#7bd4ae"':'')+'><small>0'+(j+1)+' '+VOYAGE[j][0]+'</small><b>'+VOYAGE[j][a+1]+'</b></div>').join('')+'</div>'+
 (cert?row.r.roots.map(k=>'<div class="labproof"><div class="blurb"><b>'+NIGHT_RULES[k][0]+' · '+(check.roots.includes(k)?NIGHT_RULES[k][1]:'该矛盾已消失')+'</b>'+(k===root&&cert.flip!=null?liveBtn('flip',m.flipped?'恢复模型路线':'改一步对照','branch'):'')+'</div><div class="compare"><span><small>原版</small><b>'+check.original[k]+'</b></span>'+icon('right')+'<span><small>对照版</small><b>'+check.control[k]+'</b></span></div><p>'+NIGHT_RULES[k][2]+'</p></div>').join(''):'<div class="labproof">原版、对照版和独立预期一致。<p>该路线未命中预埋的剧情矛盾。</p></div>')
}
async function doLive(action){
 const m=modelState;if(m.busy)return;
 if(!m.connected){liveGuide();return}
 if(action==='infer'&&((m.provider==='deepseek'&&!m.key)||(m.provider==='local'&&!m.local))){liveMessage(liveErrors[m.provider==='deepseek'?'missing_key':'missing_local']);return}
 m.busy=true;paintTools();liveMessage(action==='getblock'?'正在核对测试网创世区块和最新已确认区块…':'正在通过本机 Bittensor SDK 请求模型。下方保留上次记录，直到新结果完成验签。');
 try{
  if(action==='getblock'){
   const b=await livePost('block');if(b.error)throw Error(b.error);
   m.block=b;m.seed=b.seed;m.history=[];m.theme=b.seed%3;liveMessage('已读取测试网区块 '+b.height+'。种子 '+b.seed+' 选中'+liveLabels[m.theme]+'，下一轮生效。');return
  }
  const t={provider:m.provider,theme:m.theme,seed:m.seed,history:m.history};
  const r=await livePost('voyage',t);if(r.error||r.result?.error)throw Error(r.error||r.result.error);
  if(!r.verified||r.challenge.seed!==t.seed||r.challenge.provider!==t.provider)throw Error('sdk');
  selectReceipt({block:m.block,receipt:r},false);
  m.history=m.rows.map(v=>[v.code,v.r.roots.map(k=>NIGHT_RULES[k][0])]);
  liveMessage('本轮完成，'+m.rows.length+' 条有效路线，发现 '+m.total+' 个独立根因。再运行一次会带上这一轮的反馈。')
 }catch(e){liveMessage((liveErrors[e.message]||'请求未完成，请检查本机服务。')+' 下方仍为上次记录。')}
 finally{m.busy=false;if(!$('#live').hidden)paintTools()}
}
function liveGuide(){
 const m=modelState;
 show('如何运行模型','<p>单独打开 HTML 可以复核首轮真实响应。在仓库根目录运行 python3 sdk/service.py，在终端隐藏输入 DeepSeek 密钥，浏览器会打开本机服务。按回车跳过密钥可使用已安装的本地模型。</p><h3>实时流程</h3><p>选择任务后点击运行。每次最多验证六条路线，第二次会回传上一轮的动作与判定。验证器重放原版与对照版，独立推导预期。模型没有收到错误触发条件。</p><h3>测试网的作用</h3><p>点击「读取测试网」才联网读取区块。区块哈希前八位按十六进制转整数，除以一千万取余作为种子。新任务默认按种子选择主题，可手动更换。SDK 使用本机临时身份，验证器和矿工均未链上注册。</p><div class="note">DeepSeek 请求可能产生费用。密钥不写入网页或文件，关闭服务后需要重新输入。终端按 Control + C 退出。</div><div class="row actions">'+(m.key?liveBtn('forget','清除本次密钥','','btn'):'')+liveBtn('dismiss','知道了','check','btn dark')+'</div>')
}
document.addEventListener('click',async event=>{
 const btn=event.target.closest('[data-live]');if(!btn)return;
 const m=modelState,a=btn.dataset.live;
 if(a==='open'){enterModel();return}
 if(a==='dismiss'){dialog.close();return}
 if(a==='about'){liveGuide();return}
 if(a==='slot'){m.slot=+btn.dataset.i;m.flipped=false;paintModel();return}
 if(a==='again'){selectReceipt(m.data,m.snapshot);notify('已重新执行两版剧情及九项规则');return}
 if(a==='sample'){
  show('载入实测存档','<p>三份原始响应均经本机 SDK 签名校验。载入后将重新执行剧情验证，不调用模型。</p><div style="display:grid;gap:10px;margin-top:17px">'+snapshots.map((x,i)=>{
   const r=x.receipt,k=new Set(r.result.routes.flatMap(code=>nightCheck(decodeRoute(code)).roots));
   return '<button class="btn" data-live="load" data-i="'+i+'">'+(i+1)+'　'+(i===2?'Qwen':'DeepSeek')+' · '+liveLabels[r.challenge.theme].split(' ')[0]+' · '+k.size+' 个根因</button>'
  }).join('')+'</div>');return
 }
 if(a==='load'){dialog.close();selectReceipt(snapshots[+btn.dataset.i],true);liveMessage();return}
 if(a==='flip'){m.flipped=!m.flipped;paintProof();return}
 if(a==='forget'){await livePost('forget');m.key=false;dialog.close();paintTools();liveMessage('已清除进程中的 DeepSeek 密钥。');return}
 if(a==='receipt'){saveLab('模型签名回执-'+m.data.receipt.challenge.seed+'.json',JSON.stringify(m.data,null,2),'application/json');return}
 if(a==='proof'){
  const {block:b,receipt:r}=m.data;
  show('本机传输凭证','<p>使用临时密钥，通过 Dendrite 向本机 Axon 发送 VoyageTask。服务端已核对矿工对任务与结果的签名。回执不证明模型来源或链上身份。</p><h3>模型与用量</h3><p>'+r.result.model+' · 输入 '+r.result.input+' · 输出 '+r.result.output+'</p><h3>矿工公钥</h3><div class="keyinfo">'+r.miner+'</div><h3>验证器公钥</h3><div class="keyinfo">'+r.validator+'</div><h3>任务与结果签名</h3><div class="keyinfo">'+r.signature+'</div>'+(b?'<h3>测试网区块 '+b.height+'</h3><div class="keyinfo">'+b.hash+'</div>':'<p>本次使用本机种子。</p>')+'<div class="row actions">'+liveBtn('receipt','导出签名回执','download','btn dark')+'</div>');return
 }
 if(a==='getblock'||a==='infer')doLive(a)
});

