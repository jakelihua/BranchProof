/* Original pixel landscape. Integer coordinates keep the shoreline crisp at every scale. */
function harbor(canvas,seed=427){
 const w=480,h=208,c=canvas.getContext('2d');canvas.width=w;canvas.height=h;
 let n=seed; const rand=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296),int=(x,y)=>Math.floor(x+rand()*(y-x+1)),pick=a=>a[int(0,a.length-1)];
 function box(x,y,a,b,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))}
 function line(x,y,X,Y,col,s=1){let d=Math.max(1,Math.ceil(Math.max(Math.abs(x-X),Math.abs(y-Y))));for(let i=0;i<=d;i++)box(x+(X-x)*i/d,y+(Y-y)*i/d,s,s,col)}
 function oval(x,y,rx,ry,col){for(let i=-ry;i<=ry;i++){let a=Math.round(Math.sqrt(1-i*i/(ry*ry))*rx);box(x-a,y+i,a*2+1,1,col)}}
 function gradient(y,H,colors){let g=c.createLinearGradient(0,y,0,y+H);colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));box(0,y,w,H,g)}
 gradient(0,120,['#6569b3','#b790cf','#ffaaa0','#ffce8a','#ffe293'])
 const sun=193;let glow=c.createRadialGradient(sun,95,21,sun,95,100);glow.addColorStop(0,'#ffed91');glow.addColorStop(.36,'#ffbe6188');glow.addColorStop(1,'#ffad6600');box(0,0,w,120,glow);
 function cloud(x,y,r,t,colors){
  let parts=[[0,0,1,.17]];for(let i=0;i<16;i++)parts.push([rand()*1.7-.85,rand()*.17,.06+rand()*.33,.18+rand()*.8]);
  for(let X=-r;X<=r;X++){let u=X/r,a=0;
   for(let [v,b,l,m] of parts) if(Math.abs(u-v)<l)a=Math.max(a,(m*Math.sqrt(1-((u-v)/l)**2)-b)*(1-.85*Math.abs(u)));
   let k=Math.floor(a*t+rand()*.8),j=Math.floor(Math.sin(X/10)+rand()*.9);
   if(k>0){box(X+x,y-k,1,k+j,colors[0]);box(X+x,y-k,1,Math.max(1,Math.floor(k*.76)+j),colors[1]);if(k>6)box(X+x,y-k,1,Math.floor(k*.37),colors[2])}
  }
  for(let i=0;i<r*.38;i++)box(x+int(-r,r),y+int(-2,4),int(2,17),1,pick(colors.slice(0,2)))
 }
 const cl1=['#ffc390','#ff9998','#eb8fa7'], cl2=['#ff9a98','#bc7bb1','#8e70b2'];
 cloud(39,65,94,48,cl1);cloud(295,71,64,21,cl1);cloud(423,55,101,39,cl1)
 cloud(14,49,108,53,cl2);cloud(95,29,56,14,cl2);cloud(437,27,135,41,cl2);cloud(264,16,41,9,cl2);
 for(let i=0;i<90;i++)box(int(0,480),int(48,106),int(1,22),1,pick(['#fff0a957','#ffb39986','#ff8b8655']))
 oval(sun,94,23,23,'#ffef96');oval(sun,94,22,22,'#fffed6')
 for(let i=0;i<15;i++)box(int(152,202),int(94,114),int(9,43),1,'#ffdb867d')
 function hills(points,col,rough=1){
 let t=0;
 for(let i=1;i<points.length;i++){
 let [x,y]=points[i-1],[X,Y]=points[i];for(let j=x;j<X;j++){t=t*.82+(rand()-.5)*rough;let l=y+(Y-y)*(j-x)/(X-x)+t;box(j,l,1,121-l,col)}
 }}
 hills([[0,86],[52,87],[83,98],[105,91],[123,96],[135,105],[163,111],[175,117],[215,118],[239,109],[263,106],[294,88],[308,91],[321,88],[354,103],[480,66]],'#ec9492',2)
 hills([[0,66],[16,69],[54,96],[77,97],[94,103],[112,105],[126,110],[161,119],[212,120],[265,111],[297,100],[324,104],[352,80],[480,83]],'#b17eaa',2.5)
 function pine(x,y,s,dark,lit){
 box(x,y-s,1,s,dark);for(let i=1;i<s*.91;i++){let b=(i*.18+1)*(.48+rand()*.67);box(x-b,y-s+i,b*2,1,dark);if(rand()>.6)box(x-b,y-s+i,1,1,lit)}
 }
 for(let x=0;x<95;x++){let y=83+Math.floor(x*.36+2*Math.sin(x/7)+rand()*3);box(x,y,1,121-y,'#756297');if(rand()<.52)pine(x,y+2,int(4,16),'#756297','#936799')}
 for(let i=0;i<37;i++){let x=int(12,128),y=108+x*.07-int(1,7);box(x,y,6,121-y,'#8f6c9c');box(x,y,4,1,'#ce8192');box(x+1,y+2,1,1,'#ffe192')}
 gradient(120,88,['#faab8d','#a07fba','#595493','#332f61'])
 for(let i=0;i<1300;i++){let y=int(120,202),x=int(0,w);box(x,y,int(1,Math.floor((y-109)/4)),1,pick(['#564e9e55','#ffc09677','#e790b788','#383e7b66']))}
 for(let i=0;i<355;i++){let y=int(120,202),a=(y-120)*.63+19,x=sun+(rand()-rand())*a;box(x-int(1,9),y,int(2,16),1,Math.abs(x-sun)<a*.48?pick(['#fff4aa','#fffed2','#ffd883','#ffbc74']):'#ffac84')}
 for(let i=0;i<26;i++)box(int(265,440),int(120,135),int(15,62),1,'#62579999')
 // The headland
 let stone=['#242344','#363060','#58417a','#81567c','#b46a79'];
 function rock(x,y,r,s){let b=int(-3,3);for(let i=0;i<s;i++){let z=Math.min(1,.55+i*.1),X=x-r*z+b*i/s;box(X,y+i,2*r*z,1,stone[0]);box(X,y+i,r*.69,1,stone[1]);box(X,y+i,r*.27,1,stone[2]);if(i<2)box(X,y+i,r*z,1,stone[i?3:4])}}
 for(let i=0;i<38;i++)rock(int(295,479),int(124,141),int(2,13),int(2,6))
 for(let x=308;x<w;x++){let y= Math.max(88,127-(x-308)*.71)+Math.sin(x/6)*1.8+int(-2,1);box(x,y,1,138-y,'#29274d')}
 for(let i=0;i<152;i++){let x=int(308,480),y=Math.max(88,127-(x-308)*.71)+Math.sin(x/6)*1.8;rock(x,y+int(0,Math.max(0,129-y)),int(4,14),int(6,13))}
 for(let x=306;x<w;x++){let y=Math.max(88,127-(x-308)*.71)+Math.sin(x/6)*1.8+int(-2,1);box(x,y,1,int(4,9),'#62416a');box(x,y,1,int(1,4),'#e08663')}
 for(let x=398;x<485;x+=int(2,5))pine(x,94,int(9,28)+(x-398)*.33|0,'#302756','#825075')
 for(let x=322;x<370;x+=6){let f=z=>Math.max(88,126-(z-308)*.71)+Math.sin(z/6)*2; box(x,f(x)-5,1,6,'#493050');line(x,f(x)-4,x+6,f(x+6)-4,'#493050')}
 // Lantern and keeper's home
 const ink='#2c244a',side='#655078',red='#b34150',orange='#fa7750',gold='#ffdb85';
 function house(x,y,s){box(x,y-10,s,11,side);box(x,y-10,10,11,'#ffbd80');box(x+s-6,y-18,3,9,ink)
 for(let i=0;i<8;i++){box(x-2+i,y-10-i,s+3-i,1,i==0?ink:red);box(x-2+i,y-10-i,14-2*i,1,i==0?ink:'#ffbf84');box(x-2+i,y-10-i,2,1,orange);box(x+11-i,y-10-i,2,1,ink)}
 for(let i=2;i<s-1;i+=6){box(x+i,y-7,4,6,ink);box(x+i+1,y-6,2,4,'#ffdf78')}box(x-1,y,1+s,2,ink)}
 house(385,90,24)
 for(let i=0;i<49;i++){let r=6+Math.floor(i/10),y=41+i,b=i>=13&&i<23||i>=37;box(375-r,y,2*r+1,1,ink);box(376-r,y,2*r-1,1,b?red:'#f9bd91');box(376-r,y,r*.68,1,b?orange:'#fff1b8');box(378,y,r-3,1,b?'#802f50':'#a97687')}
 for(let y of [47,68,81])box(373,y,3,y==81?9:5,ink);
 box(366,39,19,3,ink);box(364,37,23,2,ink);box(369,26,13,11,ink);box(370,27,10,9,gold);box(371,28,7,7,'#ffffcb');box(377,27,1,9,orange);
 for(let i=0;i<8;i++)box(366+i,25-i,19-2*i,1,i<2?ink:i%2?red:'#8f3850');
 box(375,13,1,7,ink);box(374,16,3,3,ink);box(364,32,23,1,ink);for(let x=364;x<388;x+=4)box(x,32,1,6,ink);
 for(let i=0;i<100;i++)box(370-i,30-i*.038,1,2+.1*i,'rgba(255,241,150,'+(.4-i*.004)+')')
 house(348,96,19)
 for(let i=0;i<80;i++){let x=int(270,479);box(x,int(138,151),int(3,26),1,pick(['#3a325b','#584272','#493969']))}
 // Passenger ferry
 function ship(x,y){for(let i=0;i<7;i++)box(x+i,y+i,52-i*1.7,1,i<2?'#b54e52':ink)
 box(x+9,y-8,39,8,'#ffbe85');box(x+13,y-14,23,7,'#ffce91');box(x+10,y-15,28,2,ink)
 for(let i=0;i<7;i++){box(x+11+i*5,y-6,4,4,ink);box(x+11+i*5,y-6,2,3,gold);if(i<4)box(x+14+i*5,y-12,4,4,ink)}
 box(x+6,y-9,43,2,ink);box(x+31,y-20,5,5,red);box(x+31,y-20,5,2,ink);box(x+19,y-24,1,10,ink);box(x+20,y-23,6,3,red);line(x+1,y,x+19,y-20,side);box(x+1,y+7,53,1,'#ffd492')
 for(let i=0;i<36;i++)box(x+int(2,46),y+int(8,16),int(2,11),1,pick(['#403365aa','#ffb57599','#41326a88']))}
 ship(235,134)
 for(let [x,y,s] of [[126,54,4],[144,63,3],[156,49,2],[232,73,3],[248,66,2],[286,83,2],[117,68,2],[314,41,3]]){line(x-s,y-2,x,y,ink);line(x,y,x+s,y-3,ink)}
 // Wooden jetty
 for(let x=0;x<78;x++){
 let y=105+Math.floor(x*.35)+int(-1,1);box(x,y,1,147-y,ink);
 if(x%3===0)pine(x,y+5,int(9,28)+Math.floor((75-x)*.17),ink,'#684567')
}
for(let x=0;x<89;x++)box(x,130+Math.sin(x*.45)*2+int(-2,1),1,17,ink)
 for(let i=0;i<11;i++){let y=146+3*i;box(0,y,139+i*2,3,ink);box(0,y,138+i*2,2,i<3?'#965875':'#654267');for(let j=0;j<5;j++)box(int(0,122),y,int(6,20),1,'#bd716e')}
 box(0,177,159,14,ink)
 function post(x,y){box(x,y,7,51,'#191934');box(x+5,y,2,35,'#6f4561');box(x-1,y,9,2,'#d17c62');for(let j=4;j<9;j+=2)box(x-1,y+j,9,1,'#9e6364')}
 for(let x of [17,54,91,128]){post(x,132);for(let j=0;j<37;j++)box(x+3+j,137+6*Math.sin(j*Math.PI/37),1,1,ink)}
 // Traveler in a saffron raincoat
 let px=103,py=113;
 let hero=['      BBBBB    ','    BBBBBBBB   ','   BBBBBBBBBO  ','   BBBBBBBBBB  ','   BBBBBBFBBBO ','   BBBBBBFYB   ','   BBBBBBYYB   ','    BBBBFFY    ','   RRRRRRRRR   ','  BRRROOOOOO   ','  BBOOOOOOOOY  ',' BBBOOOOOOROY  ',' BBRROOOOOROY  ',' BBYRROOOOROY  ',' BBYRROOOOBOY  ',' BBYRROOOOBOY  ',' BBYRROOOOBYF  ','  BBOOOOOOOYB  ','  BBOOOOOOOOY  ','  BROOOOOOOOY  ','  BROOOOOOOOY  ',' BROOOOOOOOOY  ',' BRRRRRRRRRRY  ','  BBBBBBBBBB   ','   BBBB BBBB   ','   BBBB BBBB   ','   BBBB  BBB   ','   BBBB  BBB   ','   BBBB  BBB   ','  BBBBB  BBBB  ','  BBBBBB BBBBB '];
 for(let j=0;j<hero.length;j++)[...hero[j]].forEach((p,i)=>{if(p!=' ')box(px+i,py+j*1.25,1,2,({B:'#1d1939',R:'#c44532',F:'#ffad6e',Y:'#ffdf81',O:'#ff8b23'})[p])})
 for(let j=0;j<21;j++)box(109-j,123+Math.sin(j*.29)*2+j*.16,1,3-j*.09,'#e44932')
 post(144,143);post(41,143)
 // Foreground silhouettes
 for(let x=430;x<495;x+=3)pine(x,207,int(20,50)+Math.floor((x-430)*.85),'#1e1b3c','#493560')
 for(let i=0;i<154;i++){let x=int(0,480),y=211-Math.max(0,60-x, x-388)*.45+int(-5,6);oval(x,y,int(4,14),int(4,10),'#191934')}
}
