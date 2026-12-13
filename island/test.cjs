const {play,train,judge,prepare,baseline,digest,actions,searchRoutes,searchExperiment,compareStrategies}=require('./model.js')
const a=require('node:assert/strict')
async function main(){
  const packet=await prepare()
  a.deepEqual(train().path,[0,1,4])
  for(const seed of Array.from({length:100},(_,i)=>i))a.deepEqual(train(seed).path,[0,1,4])
  const checks={load:[0,1,2,4],bag:[0,1,3,4],clean:null}
  const witness={}
  for(const [v,p] of Object.entries(checks)){
    const result=await judge(packet,v)
    const brute=baseline(v)
    a.deepEqual(brute.path,p)
    a.equal(result.winner,{load:'A',bag:'C',clean:null}[v])
    a.deepEqual(result.rows.map(x=>x.points),{load:[100,0,0,0],bag:[0,0,100,0],clean:[0,0,0,0]}[v])
    a.equal(result.rows[3].reason,'身份与凭证不符')
    if(p){
      const row=result.rows.find(x=>x.points===100)
      a.deepEqual(row.path,p);a.equal(row.hits,2);a.equal(row.falsePositives,0)
      a.equal(result.rows[1].eligible,true)
      a.equal(result.rows[1].path.length,5)
      a.equal(play(p.toSpliced(2,1),v).error,false)
    }
    const {search,packet:submission,result:verified}=await searchExperiment(v,600)
    a.deepEqual(search.path,p)
    a.equal(search.tested,brute.tested)
    a.equal(search.status,p?'found':'exhausted')
    if(p){
      a.deepEqual(submission.entries[0].path,p)
      a.equal(verified.rows[0].hits,2)
      a.equal(verified.rows[0].falsePositives,0)
      a.equal(verified.rows[0].eligible,true)
      const short=await searchExperiment(v,search.executed-1)
      a.equal(short.search.status,'budget')
      a.equal(short.search.executed,search.executed-1)
      a.equal(short.result,undefined)
    }else{
      a.equal(search.executed,556)
      a.equal(verified,undefined)
      a.equal((await searchExperiment(v,556)).search.status,'exhausted')
    }
    witness[v]={testedByBFS:brute.tested,shortest:p?.map(i=>actions[i]),winner:result.winner,points:result.rows.map(x=>x.points)}
  }
  let prefixes=0,completed=0
  function test(p){
    const ok=play(p)
    if(!ok)return
    prefixes++;if(ok.line)completed++
    a.equal(ok.error,false)
    for(const [v,id] of [['load',2],['bag',3]]){
      const expected=Boolean(ok.sign&&ok.line&&p.lastIndexOf(id)>p.indexOf(1))
      a.equal(play(p,v).error,expected)
      if(p.length<4)a.equal(expected,false)
    }
    if(p.length<5)for(let i=0;i<5;i++)test([...p,i])
  }
  test([])
  a.equal(prefixes,414);a.equal(completed,111)
  let calls=0
  const capped=searchRoutes(path=>{calls++;return play(path,'load')},30)
  a.equal(capped.status,'budget');a.equal(capped.path,null)
  a.equal(capped.executed,30);a.equal(calls,30)
  a.throws(()=>searchRoutes(()=>null,0),RangeError)
  const tightComparison=await compareStrategies(30)
  a.deepEqual(tightComparison.map(run=>[run.status,run.executed,run.verified]),[
    ['budget',30,false],['budget',30,false],['budget',30,false],
    ['found',18,true],['found',23,true],['budget',30,false]
  ])
  for(const strategy of ['breadth','repaired']){
    const complete=await searchExperiment('clean',600,strategy)
    a.equal(complete.search.status,'exhausted')
    a.equal(complete.search.executed,556)
    a.equal(complete.search.tested,111)
    a.equal(complete.result,undefined)
  }
  for(const bad of [[1,4],[0,1,2,3,2,4],[0,4,4],[-1],[5],['1']])a.equal(play(bad),null)
  const change=structuredClone(packet)
  change.entries[0].path=[0,1,3,4]
  a.equal((await judge(change)).rows[0].reason,'身份与凭证不符')
  change.round+='x'
  a.equal((await judge(change)).winner,null)
  const tie=structuredClone(packet)
  tie.entries[1].path=tie.entries[0].path.slice()
  tie.seals[1].hash=await digest(tie.round,tie.entries[1])
  a.equal((await judge(tie)).winner,'A')
  tie.seals.reverse()
  a.equal((await judge(tie)).winner,'B')
  const reverse=structuredClone(packet)
  reverse.seals.reverse()
  a.equal((await judge(reverse)).winner,'A')
  const duplicate=structuredClone(packet)
  duplicate.seals.push(packet.seals[0])
  a.equal((await judge(duplicate)).rows.at(-1).reason,'同一身份重复提交')
  // Independent recomputation for a JSON downloaded via the public demo.
  if(process.argv[2]){
    const d=JSON.parse(require('node:fs').readFileSync(process.argv[2],'utf8'))
    a.deepEqual(await judge(d,d.result.variant),d.result)
    if(d.search){
      const reported={strategy:'breadth',...d.search}
      const {search}=await searchExperiment(d.result.variant,reported.budget,reported.strategy)
      a.deepEqual(search,reported)
      a.deepEqual(search.path,d.result.rows[0].path)
    }
    console.log('Submitted transcript replays correctly. Source identity is not certified.')
  }
  console.log(JSON.stringify({prefixes,completed,witness},null,2))
}
main().catch(e=>{console.error(e);process.exitCode=1})
