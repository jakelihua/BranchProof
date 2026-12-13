const {play,search,score}=require('./model.js'),a=require('node:assert/strict')
a.deepEqual(search(),{path:[0,1,2,4],tested:14})
a.deepEqual(score().map(x=>x.points),[100,0,0,0])
a.equal(play([0,1,4]).error,false);a.equal(play([1,4]),null)
a.equal(play([0,1,2,4]).error,true)
let cases=0
function test(p){
 if(!play(p))return
 cases++
 a.equal(play(p,false).error,false)
 if(p.length<4)a.equal(play(p).error,false)
 if(p.length<5)for(let i=0;i<5;i++)test([...p,i])
}
test([]);console.log('PASS',cases,'legal prefixes, shortest path, controls and rewards')
