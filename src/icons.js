const icons={
layout:'M3 4h18v16H3zM3 9h18M10 9v11',chart:'M4 20v-7h4v7zm6 0V4h4v16zm6 0V9h4v11z',
book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
rotate:'M3 4v6h6M3 10a9 9 0 1 1 2 8',branch:'M6 3v12m0 0c0-7 12 0 12-8M6 15a3 3 0 1 1 0 6 3 3 0 1 1 0-6M18 2a3 3 0 1 1 0 6 3 3 0 1 1 0-6',
seed:'M5 9h16M3 15h16M10 3 6 21M18 3l-4 18',shield:'M12 2 3.6 5v6c0 5 4 9 8.4 11 4.4-2 8.4-6 8.4-11V5zM8 12l3 3 5-6',
download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',expand:'M8 4H4v4M16 4h4v4M8 20H4v-4m12 4h4v-4',shrink:'M4 8h4V4M16 4v4h4M4 16h4v4m8 0v-4h4',
route:'M6 15a3 3 0 1 1 0 6 3 3 0 1 1 0-6M18 3a3 3 0 1 1 0 6 3 3 0 1 1 0-6M9 18h8a3 3 0 0 0 0-6H7a3 3 0 0 1 0-6h8',
edit:'m14 5 5 5M4 16 16.8 3.2q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z',
prev:'M5 5v14M19 5 9 12l10 7z',next:'M19 5v14M5 5l10 7-10 7z',down:'m6 9 6 6 6-6',play:'M6 4v16l13-8z',pause:'M7 5h3v14H7zm7 0h3v14h-3z',stop:'M5 5h14v14H5z',fast:'M3 5v14l9-7zm10 0v14l9-7z',
layers:'M2 7 12 2l10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',plus:'M12 4v16M4 12h16',
cpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h5',x:'M6 6l12 12M6 18 18 6',
mail:'M2 5h20v14H2zM2 6l10 7L22 6',mailCheck:'M11 19H2V5h20v7M2 6l10 7L22 6M14 18l2.5 2.5L22 15',
bridge:'M2 15h20M5 20V4m14 0v16M2 10l3-5q7 12 14 0l3 5M9 10v5m6-5v5',back:'m9 4-6 6 6 6M3 10h11a6 6 0 0 1 6 6v4',
ship:'M12 2v3M5 12V6h14v6M5 18l-3-5 10-4 10 4-3 5M2 20q2 2 5 0 2 2 5 0 2 2 5 0 3 2 5 0M12 9v7',
ban:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M6 6l12 12',cable:'M2 6l20-4M12 4v5M4 9h16v11H4zM4 16h16m-8-7v7',
clock:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18M12 7v5l3 2',right:'M3 12h18m-6-6 6 6-6 6',
check:'M4 12l5 5L20 6',search:'M10 3a7 7 0 1 0 0 14 7 7 0 1 0 0-14M15 15l6 6'
};
function icon(name){return '<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="'+(['play','pause','stop','fast'].includes(name)?'currentColor':'none')+'"><path d="'+icons[name]+'"/></svg>'}
function avatar(id){
 const designs=[
 ['#ffe6cd','#ee7d2d','#ffb44f',['.#........#.','.#o#....#o#.','.#oo####oo#.','.#woyyyyoW#.','.#oooooOOo#.','#oooooooooo#','#oo#oooo#oo#','#ww#owwo#ww#','.#www##www#.','..#wwwwww#..','...######...']],
 ['#e6e3ff','#7972be','#a4a0ec',['..#......#..','.#o#....#o#.','.#oo####oo#.','.#oyyyyyyo#.','#yyyyyyyyyy#','#y##yyyy##y#','#y##yyyy##y#','#yyyy##yyyy#','.#yywwwwyy#.','..#wwwwww#..','...######...']],
 ['#dff1dc','#60ae63','#a3d96e',['..##....##..','.#yy#..#yy#.','#ywwy##ywwy#','#yw#yyyy#wy#','#yyyyyyyyyy#','#yyyyyyyyyy#','#yo#yyyy#oy#','#yyy####yyy#','.#wwwwwwww#.','..#wwwwww#..','...######...']],
 ['#dceeff','#395a87','#5482b7',['....####....','..##yyyy##..','.#yyoooooy#.','.#ooowwooo#.','#oowwwwwwoo#','#oww#ww#wwo#','#oww#ww#wwo#','#owwwrrwwwo#','#oowwwwwwoo#','.#oowwwwoo#.','..########..']],
 ['#ffe3e8','#e686a4','#ffadc1',['...######...','..#yyyyyy#..','.#y#yyyy#y#.','#ywwyyyywwy#','#yyyyyyyyyy#','#yy#yyyy#yy#','#yy#yyyy#yy#','#oyywwwwyyo#','.#yyw##wyy#.','..#yyyyyy#..','...######...']]
 ];
 const [bg,o,y,rows]=designs[Math.min(id-1,4)];let blocks='';
 rows.forEach((r,j)=>[...r.toLowerCase()].forEach((p,i)=>{if(p!=='.')blocks+='<rect x="'+(i+1)+'" y="'+(j+2)+'" width="1" height="1" fill="'+({'#':'#302941',w:'#fff5de',r:'#ffaf39',o,y})[p]+'"/>'}));
 return '<span aria-hidden="true" class="avatar" style="background:'+bg+'"><svg shape-rendering="crispEdges" viewBox="0 0 14 14">'+blocks+'</svg></span>'
}
