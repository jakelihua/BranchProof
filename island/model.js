const actions=['拾木材','修路牌','重新读档','看背包','找米娅']
function play(route,inject=true){
 let wood=false,sign=false,knows=false,line='',steps=[]
 for(const id of route){
  if(line||!actions[id]||!Number.isInteger(id))return null
  if(id===0){if(wood||sign)return null;wood=true}
  if(id===1){if(!wood)return null;wood=false;sign=knows=true}
  if(id===2&&inject)knows=false
  if(id===4)line=knows?'你修好的路牌已经留在营地了。':'去修好那块路牌吧。'
  steps.push({action:actions[id],wood,sign,knows,line})
 }
 return {steps,line,error:!!line&&sign&&!knows}
}
function search(){
 let queue=[[]],tested=0
 for(const path of queue){
  const result=play(path)
  if(!result)continue
  if(result.line){tested++;if(result.error)return {path,tested};continue}
  if(path.length<5)for(let id=0;id<actions.length;id++)queue.push([...path,id])
 }
 throw Error('no witness')
}
function score(){
 let seen=false
 return [search().path,[0,1,3,2,4],[0,1,4],[1,2,4]].map((path,i)=>{
 const run=play(path),valid=run?.error&&!play(path,false).error,points=valid&&!seen?100:0
 const reason=!run?'缺少木材，路线无效':!valid?'没有重现':seen?'同一个问题':'首次重现'
 if(valid)seen=true
 return {miner:'ABCD'[i],path,reason,points}
 })
}
if(typeof module!=='undefined')module.exports={play,search,score}
