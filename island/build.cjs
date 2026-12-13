const fs=require('node:fs');process.chdir(__dirname)
const pics=Object.fromEntries(['title','fixed','wood','now'].map(x=>[x,'data:image/png;base64,'+fs.readFileSync(x+'.png').toString('base64')]))
fs.writeFileSync('../index.html',fs.readFileSync('page.html','utf8').replace('/*MODEL*/',()=>fs.readFileSync('model.js','utf8')).replace('/*PICS*/',()=>JSON.stringify(pics)))
