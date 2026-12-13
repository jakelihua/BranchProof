// BranchProof. Standalone, finite model of one signpost rule. No game code or saves.
'use strict'
const actions=['拾木材','修路牌','重新读档','看背包','找米娅']
const challenges={load:'读档后忘记',bag:'看背包后忘记',clean:'关闭故障'}
const searchStrategies={breadth:'短路线优先',repaired:'已修路牌优先'}
const task='island/signpost/v2', rule='REPAIRED_SIGN/ASK_AGAIN', limit=5
const correct='你修好的路牌已经留在营地了。', wrong='去修好那块路牌吧。'
function play(path,variant='clean'){
  if(!Array.isArray(path)||path.length>limit||!Object.hasOwn(challenges,variant))return null
  let wood=false, sign=false, knows=false, line=''
  const steps=[]
  for(const id of path){
    if(line||!Number.isInteger(id)||id<0||id>=actions.length)return null
    if(id===0){if(wood||sign)return null;wood=true}
    if(id===1){if(!wood)return null;wood=false;sign=true;knows=true}
    if((variant==='load'&&id===2)||(variant==='bag'&&id===3))knows=false
    if(id===4)line=knows?correct:wrong
    steps.push({action:actions[id],wood,sign,knows,line})
  }
  // The oracle uses the world fact and visible dialogue, never the internal memory flag.
  return {steps,sign,line,error:sign&&line===wrong}
}
function rng(seed){
  let x=seed>>>0
  return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}
}
// Tabular Q-learning in the clean sandbox. The learning objective is to finish
// a conversation with a repaired sign. No access to the hidden fault variant.
function train(seed=427,episodes=640){
  const rand=rng(seed), Q=Array.from({length:3*limit},()=>Array(actions.length).fill(0))
  const state=p=>{const last=play(p).steps.at(-1);return 3*p.length+(last?.sign?2:last?.wood?1:0)}
  for(let i=0;i<episodes;i++){
    let path=[]
    for(let t=0;t<limit;t++){
      const row=Q[state(path)]
      const legal=actions.map((_,id)=>id).filter(id=>play([...path,id]))
      const a=rand()<0.50?legal[Math.floor(rand()*legal.length)]:legal.reduce((x,y)=>row[x]>=row[y]?x:y)
      path.push(a)
      const result=play(path)
      const done=!result||!!result.line||path.length===limit
      const reward=result.line&&result.sign?10:done?-3:(a===0||a===1)?1:-1
      const future=done?0:Math.max(...Q[state(path)].filter((_,id)=>play([...path,id])))
      row[a]+=0.22*(reward+0.9*future-row[a])
      if(done)break
    }
  }
  const path=[]
  while(path.length<limit){
    const row=Q[state(path)]
    path.push(actions.map((_,id)=>id).filter(id=>play([...path,id])).reduce((x,y)=>row[x]>=row[y]?x:y))
    const r=play(path)
    if(!r)break
    if(r.line&&r.sign)return {path,Q,episodes,seed}
  }
  throw Error('未学到可用的任务路线')
}
// Three different test heuristics augment the learned task. D is a negative control.
function proposals(base){
  const beforeTalk=ids=>[...base.slice(0,-1),...ids,base.at(-1)]
  return [
    {id:'A',strategy:'只读档',path:beforeTalk([2])},
    {id:'B',strategy:'看背包再读档',path:beforeTalk([3,2])},
    {id:'C',strategy:'只看背包',path:beforeTalk([3])},
    {id:'D',strategy:'复制 A 的凭证',path:beforeTalk([2])}
  ]
}
async function digest(round,entry){
  const bytes=new TextEncoder().encode(JSON.stringify([task,rule,round,entry.id,entry.path,entry.salt]))
  const buf=await globalThis.crypto.subtle.digest('SHA-256',bytes)
  return Array.from(new Uint8Array(buf),v=>v.toString(16).padStart(2,'0')).join('')
}
function nonce(){return Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16))).join('-')}
async function lockEntries(proposed){
  const round=nonce()
  const entries=proposed.map(row=>({...row,salt:nonce()}))
  const seals=await Promise.all(entries.map(async e=>({id:e.id,hash:await digest(round,e)})))
  return {task,rule,round,entries,seals}
}
async function prepare(){
  const agent=train()
  const packet=await lockEntries(proposals(agent.path))
  const {entries,seals}=packet
  seals[3].hash=seals[0].hash
  entries[3].salt=entries[0].salt
  return {...packet,agent}
}
// The search receives observations from the executor, independent of the fault setting.
function searchRoutes(replay,budget=Infinity,strategy='breadth'){
  if(budget!==Infinity&&(!Number.isSafeInteger(budget)||budget<1))throw RangeError('执行预算须为正整数')
  if(!Object.hasOwn(searchStrategies,strategy))throw Error('未知搜索策略')
  let executed=0,tested=0
  const pending=[[]], repaired=[]
  let nextPending=0,nextRepaired=0
  while(nextRepaired<repaired.length||nextPending<pending.length){
    if(executed===budget)return {path:null,executed,tested,status:'budget'}
    const path=nextRepaired<repaired.length?repaired[nextRepaired++]:pending[nextPending++]
    executed++
    const result=replay(path)
    if(!result)continue
    if(result.line){
      tested++
      if(result.error)return {path,executed,tested,status:'found'}
    }else if(path.length<limit){
      const queue=strategy==='repaired'&&result.sign?repaired:pending
      for(let i=0;i<actions.length;i++)queue.push([...path,i])
    }
  }
  return {path:null,executed,tested,status:'exhausted'}
}
function baseline(variant){
  const {path,tested}=searchRoutes(path=>play(path,variant))
  return {path,tested}
}
async function judge(packet,variant='load'){
  if(!Object.hasOwn(challenges,variant)||packet.task!==task||packet.rule!==rule)throw Error('任务不匹配')
  const rows=[],seen=new Set()
  for(const seal of packet.seals){
    const entry=packet.entries.find(x=>x.id===seal.id)
    const row={id:seal.id,path:entry?.path,points:0,hits:0,falsePositives:0,eligible:false}
    rows.push(row)
    if(seen.has(row.id)){row.reason='同一身份重复提交';continue}
    seen.add(row.id)
    if(!entry||typeof entry.salt!=='string'||await digest(packet.round,entry)!==seal.hash){
      row.reason='身份与凭证不符';continue
    }
    const runs=[play(row.path,variant),play(row.path,variant)]
    const controls=[play(row.path),play(row.path)]
    if(!runs.every(x=>x?.line)){row.reason='路线无效';continue}
    row.hits=runs.filter(x=>x.error).length
    row.falsePositives=controls.filter(x=>x.error).length
    row.test=runs[0];row.control=controls[0]
    row.eligible=row.hits===2&&row.falsePositives===0
    row.reason=row.eligible?'同一问题，路线更长':'没有重现'
  }
  // One registered root per round. A stable sort breaks ties by seal order.
  const eligible=rows.filter(x=>x.eligible).sort((a,b)=>a.path.length-b.path.length)
  const winner=eligible[0]
  if(winner){
    winner.points=100;winner.reason='最短有效路线'
    for(const row of eligible.slice(1))if(row.path.length===winner.path.length)row.reason='同长，锁定较晚'
  }
  return {variant,rows,winner:winner?.id||null,total:winner?100:0}
}
async function experiment(){
  const packet=await prepare()
  const results={}
  for(const v of Object.keys(challenges))results[v]=await judge(packet,v)
  return {packet,results}
}
async function searchExperiment(variant,budget,strategy='breadth'){
  if(!Object.hasOwn(challenges,variant))throw Error('任务不匹配')
  const search={variant,budget,strategy,...searchRoutes(path=>play(path,variant),budget,strategy)}
  if(!search.path)return {search}
  const packet=await lockEntries([{id:'搜索器',strategy:searchStrategies[strategy],path:search.path}])
  return {search,packet,result:await judge(packet,variant)}
}
async function compareStrategies(budget){
  const runs=[]
  for(const strategy of Object.keys(searchStrategies)){
    for(const variant of Object.keys(challenges)){
      const {search,result}=await searchExperiment(variant,budget,strategy)
      runs.push({...search,verified:result?.rows[0].eligible??false})
    }
  }
  return runs
}
if(typeof module!=='undefined')module.exports={actions,challenges,train,play,judge,prepare,baseline,experiment,digest,searchRoutes,searchExperiment,compareStrategies}
