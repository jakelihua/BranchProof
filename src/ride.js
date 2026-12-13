// A cable car crossing the bay during the second scene. The animation follows the replay clock.
const rainPic=document.createElement('canvas');
rainPic.width=480;rainPic.height=208;rainPic.hidden=true;$('#playPic').append(rainPic);
function cableRide(t){
 const ctx=rainPic.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const p=still?.5:Math.max(0,Math.min(1,t/5500)),storm=Math.min(1,p*1.8);
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
 ctx.clearRect(0,0,480,208);
 rect(0,0,480,208,'rgba(32,40,83,'+(.22+.27*storm)+')');
 const height=x=>81-x*.172+13*Math.sin(Math.PI*x/480);
 const dark='#211b38';
 for(let i=0;i<480;i++){
  rect(i,height(i),1,2,dark);rect(i,height(i)-4,1,1,'#33213b');
 }
 const x=Math.round(112+p*235),y=Math.round(height(x));
 rect(x-8,y-5,16,8,dark);rect(x-5,y-3,10,2,'#9e7c82');
 rect(x-2,y+3,4,14,dark);rect(x-12,y+13,24,6,dark);
 ctx.save();ctx.translate(x,y+17);ctx.rotate(Math.sin(p*11)*.03);
 rect(-23,0,46,41,dark);rect(-26,4,52,32,dark);
 rect(-22,2,44,35,'#d44131');rect(-24,5,48,28,'#f36737');
 rect(-21,4,42,3,'#ffae49');rect(-24,8,48,18,dark);
 for(let k=-1;k<=1;k++){rect(k*15-6,10,12,14,'#fcb56e');rect(k*15-6,10,12,6,'#ffe4a5');rect(k*15-6,10,2,14,'#c47769')}
 rect(0,12,5,6,dark);rect(-2,14,5,4,dark);rect(2,15,3,3,'#f9b180');rect(-2,18,7,6,'#de5721');
 rect(-24,28,48,2,'#ffdd89');rect(-20,34,40,3,'#a63647');rect(-21,38,42,2,dark);ctx.restore();
 for(let i=0;i<220*storm;i++){
  let u=(i*97+(i*i%37)-p*175+480)%480,v=(i*71+(i*i%193)+p*(690+i%5*61))%208;
  for(let j=0;j<3;j++)rect(u-j*.42,v+j*2,1,2,'#caddff7a')
 }
}
