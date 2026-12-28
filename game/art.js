// 在低分辨率栅格中逐行填色，整数放大时保留台阶、色带和像素颗粒。
const TAU=Math.PI*2,cs=Math.cos,sn=Math.sin
function hue(a,b,t){
 const n=parseInt(a.slice(1),16),m=parseInt(b.slice(1),16)
 let k=0;for(const i of [0,8,16])k+=Math.round((n>>i&255)*(1-t)+(m>>i&255)*t)<<i
 return '#'+k.toString(16).padStart(6,'0')
}
function hash(str){let n=11;for(let x of str)n=(Math.imul(31,n)+x.charCodeAt(0))|0;return n>>>0}
function pixels(w,h,seed=7,node=null){
 const canvas=node||document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d'),rand=rng(seed)
 const rnd=(a,b)=>Math.floor(rand()*(b-a+1))+a,one=a=>a[rnd(0,a.length-1)]
 c.imageSmoothingEnabled=false
 function rect(x,y,a,b,color){
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))
 }
 function pt(x,y,t){rect(x,y,1,1,t)}
 function line(x,y,a,b,t,weight=1){
  x=Math.round(x);a=Math.round(a);y=Math.round(y);b=Math.round(b)
  let dx=Math.abs(a-x),dy=-Math.abs(b-y),sx=x<a?1:-1,sy=y<b?1:-1,err=dx+dy
  for(let steps=0;steps<1500;steps++){
   rect(x,y,weight,weight,t)
   if(x===a&&y===b)return
   let e=err*2;if(e>=dy){err+=dy;x+=sx}if(e<=dx){err+=dx;y+=sy}
  }
 }
 function poly(t,...a){
  if(Array.isArray(a[0]))a=a[0]
  let ymin=1e3,ymax=-1e3
  for(let i=1;i<a.length;i+=2){ymin=Math.min(ymin,a[i]);ymax=Math.max(ymax,a[i])}
  for(let y=Math.floor(ymin);y<Math.ceil(ymax);y++){
   let cross=[]
   for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
    let y1=a[i+1],y2=a[j+1]
    if(y1<=y&&y2>y||y2<=y&&y1>y)cross.push(Math.round(a[i]+(a[j]-a[i])*(y-y1)/(y2-y1)))
   }
   cross.sort((a,b)=>a-b)
   for(let i=0;i<cross.length-1;i+=2)rect(cross[i],y,cross[i+1]-cross[i]+1,1,t)
  }
 }
 function path(t,...a){for(let i=2;i<a.length;i+=2)line(a[i-2],a[i-1],a[i],a[i+1],t)}
 function oval(x,y,r,q,t){
  r=Math.max(.5,r);q=Math.max(.5,q)
  for(let i=-Math.floor(q);i<=q;i++){let dx=Math.round(r*Math.sqrt(1-(i/q)**2));rect(x-dx,y+i,1+2*dx,1,t)}
 }
 function ring(x,y,r,t,q=r,lo=0,hi=TAU){
  let last=null,n=Math.ceil(Math.max(r,q)*Math.abs(hi-lo)*1.5)
  for(let i=0;i<=n;i++){
   const a=lo+(hi-lo)*i/n,dx=x+cs(a)*r,dy=y+sn(a)*q
   if(last)line(...last,dx,dy,t)
   last=[dx,dy]
  }
 }
 function glow(x,y,r,t,alpha=1,m='source-over'){
  c.save();c.globalAlpha=alpha;c.globalCompositeOperation=m
  const g=c.createRadialGradient(Math.round(x),Math.round(y),0,x,y,Math.max(r,1))
  g.addColorStop(0,t);g.addColorStop(.35,t+'89');g.addColorStop(1,t+'00')
  c.fillStyle=g;c.fillRect(Math.floor(x-r),Math.floor(y-r),Math.ceil(2*r+1),Math.ceil(2*r+1));c.restore()
 }
 function wash(y,Y,...colors){
  const g=c.createLinearGradient(0,y,0,Y)
  colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k))
  c.fillStyle=g;c.fillRect(0,y,w,Y-y)
 }
 function star(x,y,t='#fff4b2',s=3){
  rect(x-s,y,1+2*s,1,t);rect(x,y-s-1,1,3+2*s,t)
  if(s>=3)rect(x-1,y-1,3,3,t)
 }
 function diamond(x,y,u,v,col){poly(col,x-u,y,x,y-v,x+u,y,x,y+v)}
 function cog(x,y,r,n,dark,light,angle=0){
  for(let j=0;j<n;j++){
   let a=j/n*TAU+angle,u=1.23/n
   poly(dark,...[[-u,r-3],[-u*.72,r+2],[u*.72,r+2],[u,r-3]].flatMap(([v,q])=>[x+cs(a+v)*q,y+sn(a+v)*q]))
  }
  oval(x,y,r,r,dark);oval(x,y,r-3,r-3,light);oval(x,y,r-4,r-4,dark)
  ring(x,y,r-1,light,r-1,3.4,5.8)
 }
 function mist(n,x0,y0,x1,y1,colors){
  for(let j=0;j<n;j++){let x=rnd(x0,x1),y=rnd(y0,y1),t=one(colors);if(rand()<.024)star(x,y,t,1);else pt(x,y,t)}
 }
 return {c,w,h,canvas,rand,rnd,one,rect,line,pt,poly,oval,path,ring,glow,wash,star,diamond,cog,mist}
}
function shelf(g,x,y,w,h,tint){
 const {rect,line,rnd,one}=g
 rect(x,y,w,h,'#100d10')
 const a=['#431d1a','#363024','#3f2722','#1e2522','#211a20','#482924','#38211c','#462226','#2d2023']
 for(let i=0;i<h-4;i+=14){
  let end=y+i+12
  for(let j=x+2;j<x+w-3;){
   let ht=rnd(5,11),t=hue(one(a),tint,.1),u=rnd(2,4)
   rect(j,end-ht,u-1,ht,t);rect(j,end-ht,1,ht,hue(t,tint,.15))
   if(rnd(0,3))rect(j,end-ht+1,u-1,1,hue(t,tint,.41))
   if(u>2)rect(j,end-2,u-1,1,hue(t,tint,.27));j+=u
  }
  rect(x,end,w,2,'#211311');line(x,end,x+w-1,end,hue('#342224',tint,.33))
 }
 rect(x,y,3,h,'#1a1010');rect(x+1,y,1,h,hue('#55331e',tint,.2))
 rect(x+w-2,y,2,h,'#100c0b')
}
function lantern(g,x,y,s=1,col='#ffc664'){
 const {rect,poly,line,glow}=g
 line(x,-1,x,y,'#100f13')
 poly('#191116',x-4*s,y,x,y-4*s,x+4*s,y,x+2*s,y+8*s,x,y+10*s,x-2*s,y+8*s)
 rect(x-2*s,y,s*5,s*7,col);rect(x,y,1,s*7,'#fffaad')
 line(x-4*s,y,x+4*s,y,'#e59d48');rect(x-2*s,y+7*s,s*5,1,'#b4612a');glow(x,y+4*s,20*s,col,.52,'lighter')
}
function drawHall(){
 const g=pixels(512,288,93,document.querySelector('#hall')),{w,h,wash,rect,poly,c,line,ring,glow,mist}=g
 wash(0,h,'#16121a','#543524','#201610','#0e0c0e')
 for(let x=0;x<=512;x+=32){
  shelf(g,x,0,32,246,'#ab7c41')
  for(const i of [58,155,243]){
   rect(x,i,32,6,'#170e0c');rect(x,i,32,1,'#855225');rect(x,i+3,32,1,'#472918')
  }
 }
 for(const x of [0,83,171,253,336,424,505]){
  rect(x-6,0,16,288,'#170d0a')
  for(const k of [0,2,8,10])rect(x-6+k,0,1,288,'#583216')
  for(const h of [42,133,229]){
   poly('#2e1c10',x-13,h-8,x+16,h-8,x+9,h,x-5,h)
   rect(x-13,h-7,30,1,'#936334');rect(x-7,h,18,2,'#925923')
   ring(x+45,h+35,43,'#392518',56,Math.PI,TAU)
  }
  lantern(g,x+2,79,1)
 }
 glow(256,34,190,'#ffbe5d',.26);glow(256,252,120,'#bf702a',.22)
 wash(251,288,'#0b090987','#0a0a0a')
 for(let x=0;x<570;x+=38)line(256+(x-256)*.78,251,x,288,'#39231c')
 for(let y of [256,264,276])rect(0,y,w,1,'#4a3022')
 mist(440,0,0,w,h,['#edb35c88','#c47d3466','#fff4bd77'])
}
function drawDial(g,x,y,r){
 const {oval,line,glow,ring,diamond,poly,pt,cog,star}=g
 const umber='#452921',bronze='#9b5729',yellow='#ffd271',shine='#fff3bc'
 glow(x,y,r+44,'#fc8b27',.58,'lighter')
 cog(x,y,r,54,umber,'#e49241',.04)
 for(const [q,col] of [[r-1,bronze],[r-2,shine],[r-3,umber],[r-5,yellow],[r-6,bronze],[r-7,'#512621'],[r-17,yellow],[r-18,umber],[r-21,'#ffab40'],[r-26,'#ffce62'],[r-31,'#fff09a']])oval(x,y,q,q,col)
 for(let j=0;j<60;j++){
  const a=j/60*TAU,dx=cs(a),dy=sn(a),q=r-6
  line(x+(q-1)*dx,y+(q-1)*dy,x+(q-(j%5?3:5))*dx,y+(q-(j%5?3:5))*dy,yellow)
 }
 const nums=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
 nums.forEach((num,i)=>{
  let a=i*TAU/12-Math.PI/2+Math.PI/2
  function ml(x1,y1,x2,y2){
   const v=(x1,y1)=>[x+x1*cs(a)-y1*sn(a),y+x1*sn(a)+y1*cs(a)]
   line(...v(x1,y1),...v(x2,y2),shine)
  }
  let q=-r+11,n=-num.length*1.72
  for(const char of num){
   if(char==='I'){ml(n+1,q,n+1,q+4);n+=3}
   else{ml(n,q,n+(char==='X'?3:1),q+5);ml(n+3,q,n+(char==='X'?0:1),q+5);n+=5}
  }
 })
 for(let j=0;j<24;j++){
  let a=j/24*TAU,d=cs(a),e=sn(a),l=r-18
  let v=(q,k)=>[x+d*q-e*k,y+e*q+d*k]
  poly(j%2?'#ffb748':'#ad5526',...v(6,0),...v(l-14,-4),...v(l,0),...v(l-14,3))
  line(...v(3,0),...v(l-2,0),j%2?'#ffeb91':umber)
  if(j%3===0)diamond(x+d*(r-4),y+e*(r-4),2,3,shine)
 }
 for(let q of [14,18,r-19,r-22,r-28])ring(x,y,q,umber)
 glow(x,y,41,'#ffc640',.42,'lighter')
 for(const [a,l] of [[3.67,r-29],[-1.07,r-10]]){
  let v=(q,k)=>[x+cs(a)*q-sn(a)*k,y+sn(a)*q+cs(a)*k]
  poly('#3f201a',...v(-8,0),...v(l*.62,-3),...v(l,0),...v(l*.62,3))
  line(...v(9,0),...v(l-4,0),'#ffd563')
 }
 oval(x,y,6,6,umber);diamond(x,y,3,4,yellow)
 star(x,y,shine,1)
}
function bookArt(type){
 const g=pixels(204,122,type==='decks'?172:28),{c,w,h,rnd,one,rand,wash,glow,poly,line,rect,path,ring,oval,pt,mist,star,diamond}=g
 const jade=type==='decks',gold='#edb457',pale='#ffed9b',dark='#201116'
 wash(0,h,...(jade?['#091918','#204c43','#112821']:['#200f19','#73301c','#200e13']))
 for(let i=0;i<7;i++)shelf(g,i*33-5,-4,33,89,jade?'#43a998':'#ce6e30')
 wash(0,85,...(jade?['#0b3535cb','#1a504783','#092023a8']:['#3b0b1a66','#380e1499','#190c15ab']))
 rect(0,84,w,40,jade?'#0e2927':'#311214');rect(0,84,w,1,jade?'#51947e':'#a45538')
 for(let x=0;x<200;x+=20)line(x,85,(x-110)*1.8+110,122,'#140e14')
 glow(109,61,94,jade?'#34cca6':'#ee5529',.51,'lighter')
 if(jade){
  ring(112,66,54,'#81c896');ring(112,66,56,'#58ae93')
  for(let j=0;j<36;j++){
   let a=j*TAU/36
   line(112+cs(a)*52,66+sn(a)*52,112+cs(a)*(j%3?56:61),66+sn(a)*(j%3?56:61),'#84d99e')
  }
  for(let i=0;i<3;i++){
   let [x,y,rot,color]=[[67,67,-.56,'#763625'],[148,65,.48,'#264b65'],[107,56,-.09,'#135849']][i]
   c.save();c.translate(x,y);c.rotate(rot)
   rect(-26,-37,55,80,'#0a1113');rect(-25,-39,52,78,gold);rect(-24,-38,50,76,'#271813');rect(-22,-36,46,72,pale);rect(-21,-35,44,70,color)
   rect(-18,-31,38,63,'#171a1c')
   for(let k=-1;k<=1;k+=2){
    for(let v=-1;v<=1;v+=2){
     let a=k*18,b=v*29;diamond(a,b,4,6,gold);diamond(a,b,2,4,'#1c2321');pt(a,b,pale)
     path(gold,k*16,v*20,k*16,v*27,k*9,v*27,k*6,v*30)
    }
    diamond(0,k*27,4,6,gold);diamond(0,k*27,2,4,color)
   }
   for(const radius of [14,17])ring(0,0,radius,gold)
   oval(0,0,13,13,color)
   for(let a=0;a<16;a++){
    let u=a*TAU/16
    line(cs(u)*11,sn(u)*11,cs(u)*15,sn(u)*15,pale)
   }
   if(i===0){oval(0,0,7,7,pale);oval(3,-2,6,6,color)}
   if(i===1){diamond(0,0,4,13,pale);rect(-6,6,13,1,gold)}
   if(i===2){
    diamond(0,0,6,21,gold);diamond(0,0,20,5,pale);diamond(0,0,8,12,'#071f21')
    diamond(0,0,5,10,pale);diamond(0,0,3,7,'#42c5a2');rect(-1,-3,2,5,'#c4ffd7')
    line(-20,-35,18,-35,pale);line(22,-35,22,34,'#ffdd85')
   }
   c.restore()
  }
  glow(110,55,24,'#80e7b2',.38,'lighter')
  for(let [x,y,s] of [[138,24,3],[44,50,2],[73,18,2],[157,78,2],[181,34,1]])star(x,y,pale,s)
 }else{
  function candle(x,y,h){
   rect(x-3,y,7,h,'#b56639');rect(x-2,y,4,h,'#f5ba60');rect(x-3,y,6,5,'#ffe08c')
   line(x,y-4,x,y,'#4e2015');poly('#ffa224',x-3,y-7,x+1,y-17,x+3,y-6,x,y-2)
   oval(x,y-7,1,4,'#fffbd2');glow(x,y-8,31,'#ff901d',.64,'lighter')
   rect(x-6,y+h,13,2,'#a14e24');rect(x-4,y+h-2,9,2,gold)
  }
  candle(51,45,32);candle(62,32,47);candle(181,55,30)
  for(let v of [1,-1]){
   c.save();c.translate(111,0);c.scale(v,1)
   poly('#250f17',0,44,42,40,64,87,54,99,0,105)
   poly('#913518',0,47,46,40,66,85,61,94,0,101)
   for(let j=0;j<5;j++){
    let d=11-j*2
    poly(['#9b552b','#e29441','#90431e','#d98836','#f4ca77'][j],0,48+d,12,43+d,31,42+d,43,39+d,60,83+d,27,83+d,9,86+d,0,91+d)
   }
   poly('#ffea97',0,49,16,44,31,45,43,40,54,77,41,63,15,60,6,71,0,91)
   poly('#d39345',0,49,7,46,4,56,1,91)
   path('#fff4bd',1,48,13,44,28,44,43,40,59,84)
   for(let j=0;j<10;j++)for(let x=8;x<39+j;x+=rnd(2,7)){
    let y=52+3*j-Math.floor(Math.sin(x/15)*3)-Math.floor(x/16)
    line(x,y,x+rnd(1,3),y,one(['#9b5628','#833627','#bb7f39']))
   }
   c.restore()
  }
  poly('#9d2e18',113,67,118,63,127,102,123,98,121,104)
  rect(155,78,15,16,'#241620');rect(158,73,10,7,gold);rect(160,74,7,5,'#1b0e18')
  poly('#fab45a',162,76,151,52,144,30,143,9,153,16,162,30,163,41,160,38,165,47)
  poly('#fff1ba',162,72,151,49,147,31,144,11,153,23,156,30,160,47)
  path('#86402a',164,79,157,46,149,24,145,13)
  for(let j=0;j<7;j++)line(149+j,26+4*j,152+j,30+4*j,'#ce762e')
  glow(107,61,47,'#ff9135',.2,'lighter')
 }
 mist(115,0,0,w-1,h-1,jade?['#fff99d','#75e8ad','#f4c77399']:['#ffae37','#e06228','#ffce6388'])
 return g.canvas.toDataURL()
}
