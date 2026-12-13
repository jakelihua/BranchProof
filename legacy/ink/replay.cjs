// Independent execution path: feed only choices to inkjs, inspect printed dialogue.
const {Compiler,Story}=require('inkjs/full');
const fs=require('node:fs'),assert=require('node:assert/strict');
const text=fs.readFileSync(__dirname+'/harbor.ink','utf8');
const builds=[text,text.replace('patched = false','patched = true')].map(src=>new Compiler(src).Compile().ToJson());
const routes=require('../src/deepseek.json').receipt.result.routes;
function play(route,build){
  assert.match(route,/^[ABC]{9}$/);
  const story=new Story(build);
  let output='';
  function read(){while(story.canContinue)output+=story.Continue().trim()}
  read();
  for(const id of route){
    assert.equal(story.currentChoices.length,3);
    story.ChooseChoiceIndex('ABC'.indexOf(id));read();
  }
  assert.equal(story.currentChoices.length,0);
  return output;
}
function test(route){
  const expected=route[7]!=='C'?'未拜访':route[0]==='C'?'好久不见':'初次见面';
  const [before,after]=builds.map(build=>play(route,build));
  assert.equal(after,expected,route);
  if(before!==expected)assert.equal(before,'初次见面');
  return before!==expected;
}
assert.deepEqual(routes.map(test),[false,false,false,false,false,true]);
const hit=routes[5];
assert.equal(test(hit.slice(0,2)+'A'+hit.slice(3)),false);
let count=0;
function enumerate(path=''){
  if(path.length===9){assert.equal(test(path),true,path);count++;return}
  for(const choice of ([0,2,5,7].includes(path.length)?hit[path.length]:'ABC'))enumerate(path+choice);
}
enumerate();
assert.equal(count,243);
console.log('PASS inkjs: route 6/6',hit,builds.map(b=>play(hit,b)),count,'matching paths, plus bridge control.');
