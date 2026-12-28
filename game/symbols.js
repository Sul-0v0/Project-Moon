function symbol(g,k,x,y,size,col,light,shine,seed){
 const {c,rnd,one,rect,pt,line,path,poly,oval,ring,glow,wash,star,diamond,cog}=g
 const ink='#090c17',shadow=hue(ink,col,.21),steel=hue(col,'#8895a5',.54),tint=hue(ink,col,.67),white='#fff3c8',gold='#e1ad5d',hot='#ff7840'
 c.save();c.translate(x,y);c.scale(size,size)
 const disk=(x,y,r,b,f=ink)=>{oval(x,y,r,r,ink);oval(x,y,r-2,r-2,b);oval(x,y,r-3,r-3,f)}
 const slab=(x,y,w,h,color,edge=ink)=>{
  rect(x-2,y-2,w+4,h+4,edge);rect(x,y,w,h,color);rect(x,y,w,1,light);rect(x,y,1,h,light);rect(x+w-2,y+2,2,h-2,shadow)
 }
 function cutGem(x,y,r,color=light){diamond(x,y,r+1,r+3,ink);diamond(x,y,r,r+2,col);diamond(x,y,r-2,r,color);line(x-r+2,y,x,y-r+1,white)}
 function blade(){
  c.rotate((seed%4-1.4)*.14)
  line(-25,24,4,-3,ink,6);line(-24,25,4,-2,gold,2);line(-22,26,3,0,shadow,2)
  cutGem(-22,26,4,gold)
  poly(ink,-22,0,-15,-2,2,15,1,23,-6,18,-7,13,-16,6)
  path(gold,-21,0,-15,1,-1,15,1,21)
  poly(ink,-13,6,21,-25,34,-30,29,-14,-4,16)
  poly(steel,-11,6,21,-23,31,-27,26,-15,-5,14)
  poly(shadow,-8,11,30,-27,24,-16,-5,13)
  poly(shine,-11,6,21,-23,32,-28,12,-8,-9,8)
  line(-5,13,27,-15,light);line(-6,8,20,-15,col,2)
  cutGem(-9,10,4)
  star(19,-20,white,2)
 }
 function leaf(side,a,l,b,color){
  c.save();c.scale(side,1);c.rotate(a)
  poly(ink,0,0,l*.45,-b-2,l+2,-b-7,l*.8,1,l*.36,b/2+2)
  poly(color,0,0,l*.45,-b,l,-b-5,l*.77,0,l*.36,b/2)
  line(0,0,l-3,-b-4,light)
  c.restore()
 }
 function bottle(x,y,kind){
  c.save();c.translate(x,y)
  rect(-7,-20,15,14,ink);rect(-5,-17,11,12,tint)
  poly(ink,-6,-11,-15,-2,-15,15,-10,21,11,21,15,16,15,-2,7,-11)
  poly(steel,-5,-10,-13,-1,-13,14,-9,19,10,19,13,15,13,-2,6,-10)
  rect(-10,-2,21,18,shadow);poly(col,-11,5,-3,2,5,5,11,2,11,15,8,17,-8,17,-11,14)
  rect(-8,-22,17,6,ink);rect(-6,-21,13,4,gold);rect(-4,-19,11,2,'#914329')
  path(shine,-4,-14,-4,-10,-11,-3,-11,12,-9,15)
  line(11,-1,11,3,light)
  for(let i=0;i<3;i++)rect(rnd(-7,7),rnd(6,13),2,2,shine)
  if(kind==='药'){rect(-2,-3,5,14,white);rect(-6,1,13,5,white)}
  c.restore()
 }
 function wing(){
  for(let i=4;i>=0;i--){
   poly(ink,-1,7+i*3,8,-1+i*4,29-i*3,-21+i*10,24-i*3,-6+i*8,14-i*2,3+i*5)
   poly(i%2?light:shine,1,7+i*3,10,i*4,27-i*3,-17+i*10,22-i*3,-6+i*8,13-i*2,3+i*5)
  }
 }
 function pages(right){
  c.save();if(right)c.scale(-1,1)
  poly(ink,0,-13,-10,-19,-23,-18,-27,13,-11,13,0,20)
  poly('#bd7844',0,-11,-9,-17,-22,-16,-25,11,-11,11,0,16)
  poly(shine,0,-11,-9,-16,-21,-15,-23,8,-12,9,0,14)
  line(-22,10,-2,14,gold)
  for(let i=0;i<7;i++)line(-18,-11+i*3,-rnd(3,11),-10+i*3,i===0?'#a54025':'#9d704e')
  c.restore()
 }
 function fire(x,h,f){
  poly(f,x-11,20,x-16,8,x-9,-3,x-8,4,x-1,-h,x+4,1,x+11,-9,x+15,10,x+8,20)
 }
 switch(k){
 case '剑':case '刃':case '刀':case '刺':
  if(k==='刀'||k==='刺'){c.scale(.87,.75);c.rotate(.13)}
  if(k==='刃'){c.scale(-1,1);c.rotate(-.32)}
  blade();break
 case '矛':case '钉':case '棒':case '笔':case '针':case '弹':case '烛':{
  if(k!=='烛')c.rotate((seed%3+2)*.23)
  if(k==='矛'){
   slab(-2,-13,5,49,shadow);poly(ink,0,-34,-8,-13,0,0,8,-13);diamond(0,-15,6,16,light);poly(shadow,0,-31,5,-15,0,-3);rect(-5,-1,11,3,gold)
   poly(col,1,0,14,3,17,11,22,13,20,14,12,10,8,4)
  }else if(k==='钉'){
   poly(ink,-7,-19,7,-19,4,12,0,32,-5,17);poly(steel,-5,-17,5,-17,3,12,0,29,-3,16)
   poly(light,-5,-17,-1,-17,0,26,-3,13);slab(-13,-23,27,6,shadow)
   rect(0,-15,2,25,'#812b29');pt(1,18,hot)
  }else if(k==='针'){
   line(0,-32,0,-9,white);slab(-6,-12,13,26,steel);rect(-5,-10,11,17,col)
   for(let i=-8;i<6;i+=3)rect(2,i,3,1,ink)
   rect(-3,-10,2,19,shine);slab(-9,13,19,2,shadow);slab(-2,16,5,7,shadow);slab(-7,23,14,3,steel)
  }else if(k==='笔'){
   slab(-3,-25,7,43,shadow);rect(-3,4,7,3,gold)
   poly(gold,-5,13,5,13,0,29);line(0,27,0,18,ink)
  }else if(k==='弹'){
   for(const x0 of [-12,0,12]){
    let y0=x0===0?-5:1
    slab(x0-4,y0-5,9,26,'#b46131')
    rect(x0-2,y0-5,2,24,white);rect(x0-5,y0+15,11,2,ink)
    poly(ink,x0-5,y0-5,x0-4,y0-14,x0,y0-21,x0+5,y0-14,x0+5,y0-5)
    poly(x0===0?col:gold,x0-4,y0-7,x0-3,y0-14,x0,y0-19,x0+4,y0-13,x0+4,y0-7)
    line(x0-3,y0-8,x0-2,y0-13,white)
   }
  }else if(k==='烛'){
   slab(-6,-4,13,24,'#c68541');rect(-6,-4,11,5,white);line(0,-8,0,-4,ink)
   poly(hot,-5,-14,3,-29,6,-14,1,-7);oval(1,-13,2,5,white);glow(1,-15,23,'#ffb324',.67,'lighter')
   slab(-15,20,32,3,gold)
  }else{
   slab(-3,-25,7,49,shadow);slab(-6,-26,13,31,steel)
   for(let i=-23;i<3;i+=6){rect(-6,i,13,3,shadow);rect(-4,i,2,2,light)}
   rect(-5,9,10,2,gold)
  }break}
 case '锤':case '斧':case '镰':case '镐':{
  c.rotate(.52);slab(-3,-17,7,48,'#612c22')
  if(k==='锤'){
   slab(-21,-21,43,17,shadow)
   for(let i of [-20,14]){rect(i,-22,7,20,steel);rect(i,-22,1,20,white)}
   for(let i=-11;i<14;i+=6)line(i,-8,i+4,-18,col,2)
  }else{
   poly(ink,-19,-17,6,-23,22,-25,25,-10,20,6,10,-3,6,-9,-19,-6)
   poly(steel,-16,-16,5,-20,20,-23,23,-10,19,2,9,-9,-15,-8)
   poly(shadow,-16,-16,17,-20,18,-9,13,-8,6,-13,-16,-10)
   path(shine,20,-23,23,-11,19,2)
   if(k==='镰'||k==='镐')poly(light,16,-17,24,-14,27,10,20,21,22,4)
  }
  cutGem(0,-13,4)
  break}
 case '枪':case '炮':case '弓':{
  c.rotate(-.46)
  if(k==='弓'){
   line(0,-28,0,28,light);path(ink,0,-28,11,-20,18,0,11,20,0,28)
   path(gold,1,-28,15,-17,21,0,15,17,1,28);line(-18,0,30,0,shine,2);poly(steel,26,-5,36,0,26,5);break
  }
  poly(ink,-35,-6,-21,-8,14,-9,15,5,3,6,6,16,-3,17,-9,5,-17,6,-22,15,-30,14,-27,5,-38,7)
  slab(-21,-7,39,11,shadow);slab(14,-6,22,7,ink)
  rect(19,-4,16,2,steel);slab(33,-8,5,10,shadow)
  rect(-16,-5,24,4,steel);rect(-15,-1,10,2,col);rect(-18,3,33,1,steel)
  poly('#694238',-34,-5,-20,-5,-21,1,-35,4)
  poly(tint,-7,5,2,5,5,15,-2,14)
  if(k==='炮'){slab(-18,-14,48,21,shadow);slab(25,-15,11,24,steel);rect(-15,-10,35,4,col);rect(-13,-5,33,1,shine)}
  else{slab(-12,-14,16,4,shadow);rect(3,-15,3,6,col)}
  star(40,-4,shine,3);break}
 case '盾':{
  poly(ink,0,-26,23,-18,20,9,13,19,0,28,-13,19,-20,9,-23,-18)
  for(let i of [1,.88,.77]){
   poly(i===1?steel:i>.8?ink:tint,0,-24*i,21*i,-16*i,18*i,9*i,12*i,17*i,0,26*i,-12*i,17*i,-18*i,9*i,-21*i,-16*i)
  }
  poly(shadow,0,-18,15,-11,12,10,0,19)
  cutGem(0,-2,7);path(shine,-18,-16,0,-23,19,-16);line(0,8,0,20,gold)
  for(let i of [-14,14])rect(i,-13,2,2,white);break}
 case '手':case '拳':case '爪':{
  c.rotate(-.37)
  slab(-12,2,25,20,shadow)
  for(let j=0;j<4;j++){
   let x0=-13+j*7,y0=-18+Math.abs(j-1)*3
   slab(x0,y0,6,k==='手'?21:16,steel)
   rect(x0,y0+6,6,2,ink);rect(x0,y0+9,6,2,col)
   if(k==='爪')poly(shine,x0,y0,x0+6,y0,x0+8,y0-15)
  }
  slab(-17,1,19,7,tint);rect(-11,17,24,4,gold);break}
 case '旗':
  line(-17,-24,-17,31,ink,4);line(-16,-24,-16,29,shine)
  diamond(-15,-26,3,6,light)
  poly(ink,-13,-20,-1,-23,21,-17,30,-20,26,8,12,10,-5,4,-13,7)
  poly(tint,-12,-18,-1,-21,21,-15,28,-18,24,6,12,8,-5,2,-12,5)
  path(shine,-12,-16,0,-19,21,-13,27,-16);cutGem(6,-7,6);break
 case '齿':case '机':case '轮':case '电':case '靶':case '环':case '波':case '封':case '球':{
  for(const [dx,dy,r] of [[-19,-9,10],[18,9,8],[0,0,21]]){
   if(dx&&!'齿机轮'.includes(k))continue
   if('齿机'.includes(k))cog(dx,dy,r,12,ink,steel)
   else disk(dx,dy,r+2,light,shadow)
   ring(dx,dy,r-4,col)
   if('轮靶齿'.includes(k)){
    for(let j=0;j<8;j++)line(dx+cs(j*TAU/8)*(r-5),dy+sn(j*TAU/8)*(r-5),dx,dy,gold)
    disk(dx,dy,5,shine,col)
   }
  }
  if(k==='电')poly(shine,6,-20,-10,2,-2,1,-7,22,11,-5,1,-3)
  if(k==='机'){slab(-13,-7,26,13,steel);rect(-11,-4,22,6,ink);rect(-5,-3,10,4,hot);glow(0,0,8,hot,.5,'lighter')}
  if(k==='靶'){ring(0,0,12,shine);line(-30,0,30,0,shine);line(0,30,0,-30,shine)}
  if(k==='封'){rect(-10,-10,21,21,'#af2422');for(let i of [-6,-1,4]){rect(i,-7,2,15,shine);rect(-6,i,12,1,light)}}
  if(k==='波'){for(let j=-24;j<=24;j+=4){let h=rnd(3,14);rect(j,-h,2,h*2,light)}}
  if('环球'.includes(k)){
   ring(0,0,30,gold,7);ring(0,0,8,shine,18)
   cutGem(0,0,6);glow(0,0,18,col,.8,'lighter')
  }
  break}
 case '钟':drawDial(g,0,0,28);break
 case '沙':{
  poly(ink,-17,-24,17,-24,15,-14,4,-1,15,13,17,23,-17,23,-14,12,-4,0,-15,-13)
  poly(steel,-13,-22,13,-22,12,-13,1,-1,14,15,12,22,-12,22,-13,15,-1,-1,-11,-14)
  poly(shadow,-10,-21,11,-21,11,-13,0,-2,-10,-14)
  poly(gold,-9,-12,10,-13,0,-2);poly(gold,-12,19,0,11,12,19)
  line(0,0,0,13,white);slab(-19,-25,39,5,'#91522a');slab(-19,21,39,4,'#91522a')
  line(-16,-17,-16,20,gold,2);line(16,-17,16,20,gold,2);break}
 case '锁':case '链':case '网':
  for(let a of [-.92,.83]){
   c.save();c.rotate(a)
   for(let i=-42;i<48;i+=11){
    ring(0,i,5,ink,8);ring(0,i,4,steel,7);ring(0,i,3,shine,6);rect(-1,i+4,2,5,gold)
   }
   c.restore()
  }
  if(k!=='链'){
   for(let i=7;i<12;i++)ring(0,-9,i,i<9?ink:steel,14,Math.PI,TAU)
   slab(-14,-9,29,26,tint);oval(0,0,4,4,ink);rect(-2,1,5,10,ink)
  }
  break
 case '瓶':case '药':case '杯':bottle(0,0,k);glow(0,3,23,col,.3,'lighter');break
 case '滴':
  poly(ink,0,-30,-15,-1,-16,10,-10,20,0,24,11,20,16,10,14,-2)
  poly(tint,0,-26,-13,0,-14,10,-8,18,0,22,10,18,14,9,12,-2)
  poly(col,0,-19,-8,1,-9,10,0,16,8,9,8,-2)
  path(white,-3,-12,-11,3,-10,10,-6,14);oval(-2,11,3,2,shine);glow(1,1,22,col,.44,'lighter');break
 case '管':
  for(let i of [-1,0,1]){
   c.save();c.translate(i*17,Math.abs(i)*4);c.rotate(i*.12)
   slab(-5,-21,11,38,shadow);rect(-4,-10,9,25,i?col:light);rect(-3,-18,1,31,white)
   rect(-1,0,2,2,white);slab(-6,-24,13,6,steel);slab(-6,15,13,5,tint);c.restore()
  }break
 case '书':case '信':case '卡':case '卷':case '纸':case '框':case '镜':{
  if(k==='书'){pages(true);pages(false);line(0,-12,0,17,'#90452a');break}
  c.rotate((seed%5-2)*.1)
  if(k==='信'){slab(-25,-14,51,30,shine);path('#935237',-25,-13,0,5,25,-13);oval(0,1,6,6,'#882322');star(0,1,gold,1);break}
  if(k==='镜'||k==='框'){
   slab(-19,-24,39,48,gold);slab(-16,-21,33,42,tint)
   poly(light,-14,-18,7,-18,-15,13);line(13,-14,-11,19,light,2)
   if(k==='框'){oval(2,-3,6,8,ink);poly(ink,-10,17,-7,7,4,2,11,8,14,18)}
   for(let i of [-1,1])diamond(i*14,0,3,5,shine)
   break
  }
  slab(-18,-22,37,45,k==='卡'?shadow:shine)
  if(k==='卡'){ring(0,0,14,gold);cutGem(0,0,9);for(const n of [-1,1])diamond(n*12,n*17,3,3,gold)}
  else{
   for(let i=0;i<9;i++)rect(-12,-16+i*4,rnd(12,25),1,one([tint,shadow,'#8b5534']))
   oval(9,13,6,6,'#963021');diamond(9,13,3,3,shine)
   if(k==='卷')for(let i of [-20,20])slab(-21,i,42,3,gold)
  }break}
 case '石':case '星':case '晶':case '月':
  if(k==='月'){oval(0,0,21,21,shine);oval(8,-6,19,19,midnight());star(9,1,gold,3)}
  else if(k==='星'){diamond(0,0,8,29,shine);diamond(0,0,28,7,light);diamond(0,0,7,11,shadow);star(0,0,white,4)}
  else{for(let i of [1,-1])cutGem(14*i,10,9);cutGem(0,-4,19);line(-5,-15,3,9,light)}
  glow(0,0,32,col,.42,'lighter');break
 case '翼':case '蝶':case '羽':
  if(k==='蝶'){
   for(let i=0;i<2;i++){c.scale(-1,1);poly(ink,0,0,19,-21,28,-20,25,-2,13,5,21,14,14,22,5,17)
    poly(col,2,-1,19,-17,25,-18,22,-4,6,4);oval(12,11,6,6,light);diamond(18,-8,3,6,shine)}
   line(0,-8,0,14,ink,3)
  }else{wing();if(k==='翼'){c.scale(-1,1);wing();cutGem(0,5,5)}}
  break
 case '树':case '花':case '叶':
  line(0,24,0,-10,ink,4);line(1,22,1,-9,light)
  for(let n of [1,-1])for(let j=0;j<(k==='树'?4:2);j++){c.save();c.translate(0,14-j*7);leaf(n,-j*.13,24-j*2,6,j%2?tint:col);c.restore()}
  if(k==='花'){
   for(let j=0;j<8;j++)oval(cs(j*.785)*10,-8+sn(j*.785)*9,6,6,j%2?light:shine)
   oval(0,-8,7,7,gold);diamond(0,-8,4,5,'#a94c36')
  }break
 case '心':case '眼':case '面':case '牙':case '角':case '叉':
  if(k==='心'){
   oval(-9,-6,13,13,ink);oval(9,-6,13,13,ink);poly(ink,-21,-1,0,24,21,-1)
   oval(-9,-6,11,11,col);oval(9,-6,11,11,col);poly(col,-19,-1,0,21,19,-1)
   path(white,-23,0,-9,0,-4,-9,0,8,5,-2,9,0,24,0)
  }else if(k==='眼'){
   poly(ink,-33,0,-12,-13,7,-15,32,0,11,14,-10,13)
   poly(shine,-27,0,-9,-11,6,-11,27,0,10,11,-9,10)
   disk(0,0,12,col,tint);diamond(0,0,3,10,ink);rect(-4,-6,3,4,white)
   for(let j=-2;j<=2;j++)line(j*7,-12,j*8,-20+Math.abs(j)*4,ink,2)
  }else if(k==='叉'){for(let j of [-1,1]){line(j*18,-18,-j*18,18,ink,7);line(j*18,-18,-j*18,18,col,5);line(j*18,-18,-j*18,18,light)}}
  else{
   poly(ink,-21,-15,-7,-13,0,-9,19,-16,17,8,4,22,-5,22,-19,7)
   for(let i of [1,-1]){c.scale(-1,1)
    poly(i===1?steel:light,0,-6,17,-12,14,7,3,19,0,18)
    poly(ink,2,2,15,-4,9,5,4,5);pt(8,2,hot)
    if(k==='角')poly(shine,11,-9,22,-16,24,-26,27,-14,16,-4)
    if(k==='牙')poly(shine,3,8,10,8,4,27)
   }
  }break
 case '爆':case '火':case '焰':
  if(k==='爆'){
   for(let i=0;i<29;i++){let a=i/29*TAU,l=rnd(13,39);poly(i%3?hot:shine,0,0,cs(a)*l,sn(a)*l,cs(a+.2)*14,sn(a+.2)*14)}
   glow(0,0,30,hot,.84,'lighter');star(0,0,white,8)
  }else{fire(0,28,hot);c.scale(.62,.84);fire(1,18,gold);c.scale(.6,.65);fire(1,14,white);glow(0,6,25,hot,.58,'lighter')}break
 case '秤':
  slab(-2,-21,5,44,gold);slab(-13,20,26,5,shadow)
  line(-24,-12,23,-17,gold,3);diamond(0,-17,4,8,light)
  for(let j of [-1,1]){path(shine,j*21-9,8,j*21,-13,j*21+9,8);poly(gold,j*21-10,8,j*21+10,8,j*21+6,14,j*21-5,14)}break
 case '碗':case '盒':case '琴':case '棺':case '灯':case '柱':case '笼':{
  if(k==='碗'){oval(0,-3,25,11,ink);poly(shadow,-25,-4,25,-4,13,16,-13,16);oval(0,-4,22,8,shine);oval(0,-3,19,6,tint)
   for(let i of [-10,0,10])path(light,i,-16,i-2,-21,i+2,-25);break}
  if(k==='棺'){c.rotate(.4);poly(ink,-9,-26,-16,-12,-11,25,12,25,16,-12,10,-26)
   path(gold,-7,-23,-13,-11,-9,21,10,21,13,-11,8,-23,-7,-23);rect(-1,-16,3,31,light);rect(-8,-8,17,3,light);break}
  if(k==='灯'){line(0,-40,0,-18,ink,2);slab(-11,-14,23,31,shadow);rect(-8,-10,17,22,shine);rect(-1,-12,2,27,ink)
   poly(ink,-17,-13,0,-24,17,-13);rect(-16,16,33,3,gold);glow(0,0,33,'#ffae33',.8,'lighter');break}
  if(k==='柱'){slab(-10,-27,21,56,steel);for(let i of [-7,-1,5])rect(i,-22,3,43,shadow);slab(-15,-28,31,5,tint);slab(-14,21,29,6,tint);break}
  if(k==='笼'){ring(0,-5,18,ink,19,Math.PI,TAU);for(let j=-4;j<5;j++)rect(j*4,-16+Math.abs(j)*2,2,37-Math.abs(j)*2,ink)
   slab(-20,18,41,4,steel);rect(-18,-4,37,2,gold);cutGem(0,1,6);break}
  slab(-23,-14,47,31,shadow);slab(-25,-18,51,9,tint)
  for(let i of [-16,13])rect(i,-15,4,31,steel)
  if(k==='琴'){for(let j=-20;j<=18;j+=4){rect(j,0,3,14,white);if(j%3)rect(j,0,2,7,ink)}}
  else cutGem(0,-2,7);break}
 case '楼':case '街':case '门':case '闸':case '轨':case '车':{
  if(k==='车'||k==='轨'){
   for(let n of [-1,1]){line(0,-4,n*38,43,ink,5);line(0,-4,n*38,43,light,2)}
   for(let i=11;i<45;i+=6)line(-i,i,i,i,steel,2)
   if(k==='轨')break
   slab(-25,-20,50,39,shadow);slab(-23,-15,46,14,light);rect(-2,-17,4,20,ink)
   for(let i of [-18,18]){oval(i,9,4,3,shine);glow(i,9,15,light,.74,'lighter')}
   rect(-8,6,16,8,ink);rect(-6,9,12,1,gold);rect(-13,-24,26,4,col)
  }else if(k==='楼'||k==='街'){
   for(let i=-2;i<=2;i++){let x=i*18,y=Math.abs(i)*10-26+rnd(-4,5)
    slab(x-9,y,18,65,shadow);poly(ink,x-11,y,x,y-10,x+10,y);for(let j=0;j<4;j++)for(let n=0;n<3;n++)rect(x-6+n*5,y+4+8*j,3,4,one([tint,shine,light]))}
  }else{
   slab(-23,-24,46,57,shadow);slab(-17,-19,34,49,tint);rect(-1,-19,2,49,shine)
   if(k==='闸'){for(let i=-24;i<24;i+=6)rect(i,-20,2,50,ink);slab(-23,0,46,7,steel);for(let i=-22;i<19;i+=8)line(i,6,i+6,0,ink,3)}
   else{cutGem(0,0,7);glow(0,0,31,col,.75,'lighter')}
  }break}
 default: throw Error('未绘制题材 '+k)
 }
 c.restore()
 function midnight(){return shadow}
}
