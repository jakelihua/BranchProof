const fs=require('node:fs'),read=name=>fs.readFileSync('src/'+name,'utf8');
const html=read('index.html').replace('</style>',()=>read('lab.css')+read('live.css')+read('pitch.css')+'</style>').replace('<dialog',()=>read('lab.html')+read('live.html')+read('pitch.html')+'<dialog').replace('/*BUNDLE*/',()=>['engine','art','icons','night','ui','lab','labextra','live','pitch','ride','round'].map(n=>read(n+'.js')).join('\n')).replace('/*RECEIPT*/null',()=>JSON.stringify(['deepseek','ds2','q1'].map(n=>JSON.parse(read(n+'.json')))));
fs.writeFileSync('index.html',html);
fs.writeFileSync('paired.html',read('paired.html').replace('/*LOGIC*/',()=>read('night.js')+'\n'+read('paired.js')));
