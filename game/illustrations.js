// 每张卡以固定种子构图。场景由所属阵营决定，物件由题材指定。
const artMemo=new Map()
const lightFi=i=>hue(factions[i].color,'#fff2d5',i===9||i===10?.43:.21)
function setting(g,fi,dark,mid,base,lit,shine,accent,object){
 const {c,w,h,rnd,one,rand,poly,rect,pt,path,line,ring,diamond,cog,glow,wash,mist,oval}=g
 const horizon=rnd(36,52),x=rnd(24,102),a=rnd(3,18)
 wash(0,h,dark,mid,base,mid)
 glow(x,horizon-15,61,lit,.6,'lighter')
 const highrise=(offset,t,col,light)=>{
  for(let i=-8;i<w;){
   let q=rnd(6,16),y=rnd(t,t+23)
   rect(i,y,q,h-y,col)
   if(rand()>.4)rect(i+2,y-3,q-6,3,col)
   if(rand()>.5)line(i+3,y-7,i+3,y,col)
   for(let k=i+2;k<i+q-2;k+=4)for(let j=y+2;j<horizon+4;j+=4)if(rand()>.45)rect(k,j,1+rnd(0,1),2,light)
   i+=q+rnd(1,4)
  }
 }
 function arches(step,top){
  for(let x=-a;x<167;x+=step){
   rect(x,0,5,h,dark);rect(x+4,0,1,h,mid);rect(x-1,top-4,8,3,dark)
   rect(x+step/2,top-10,1,h,dark)
   for(let y of [top,top+10,top+24])rect(x,y,step,1,mid)
   for(let r of [0,3,4])ring(x+step/2,top,step/2-1-r,r===0?lit:dark,13-r,Math.PI,TAU)
   diamond(x+step/2,top-4,2,4,lit)
  }
 }
 switch(fi){
  case 0:case 1:{
   rect(0,0,w,10,dark)
   for(let i=-a;i<w;i+=22){
    let y=rnd(9,20)
    rect(i,y,21,50,dark);rect(i+1,y,19,43,mid);rect(i+3,y+4,15,36,dark)
    rect(i+4,y+5,13,34,base);rect(i+5,y+6,11,33,mid)
    poly(lit+'80',i+5,y+6,i+14,y+6,i+5,y+17)
    rect(i+1,y,18,1,lit)
    rect(i+6,y-6,10,3,dark);rect(i+7,y-5,8,1,lit)
    rect(i+3,y+28,12,11,dark)
    for(let n=0;n<3;n++)rect(i+4,y+29+n*3,rnd(2,7),1,one([accent,base,mid]))
    if(fi) {rect(i+8,y+13,6,2,lit);rect(i+10,y+11,2,6,lit)}
    else {rect(i+7,y+11,7,7,mid);line(i+8,y+16,i+11,y+12,accent);pt(i+12,y+15,accent)}
   }
   for(let j=0;j<3;j++){
    let x=j*54-5
    path(dark,x-13,1,x-5,12,x+6,12,x+11,3,x+18,8,x+28,3)
    rect(x+15,6,18,2,shine);glow(x+21,7,14,base,.48,'lighter')
   }
   break
  }
  case 2:{
   let sunX=one([27,94]);drawDial(g,sunX,20,30)
   highrise(0,26,mid,base);highrise(0,37,dark,lit)
   for(let i=0;i<4;i++){let a=rnd(0,118);rect(a,rnd(11,26),5,41,dark);rect(a,23,5,1,base)}
   cog(3,56,18,21,dark,mid);cog(122,56,25,23,dark,mid)
   break
  }
  case 3:{
   highrise(0,21,mid,accent)
   for(let j=0;j<30;j++){
    let x=rnd(0,128),y=rnd(0,37)
    line(x-17,y+4,x,y,one([lit+'66',dark+'66',accent+'88']))
   }
   for(let j=0;j<13;j++){let x0=rnd(-5,127),y0=rnd(42,56)
    rect(x0,y0,20,13,dark);line(x0+2,y0-3,x0+19,y0-6,dark,2);rect(x0+3,y0-3,10,3,dark)}
   break
  }
  case 4:{
   for(let i=0;i<17;i++){let x0=rnd(0,w);line(x0,0,64,40,mid);line(x0*1.4-26,h,64,40,lit)}
   for(const u of [14,33,53,65]){
    const m=u*.49;path(dark,64-u,62,64-u,34-m,72-u,27-m,56+u,27-m,64+u,34-m,64+u,62)
    line(64-u,35-m,64-u,38,lit);rect(57,30-m,14,2,shine)
   }
   for(let i=-20;i<137;i+=28){rect(i,33,27,22,dark);rect(i+2,35,22,9,lit);rect(i+5,35,1,9,base);rect(i,47,27,2,accent)}
   break
  }
  case 5:{
   oval(x,19,13,13,shine);for(let j=0;j<3;j++)for(let k=-15;k<w;k+=13){
    let y=rnd(21,42)+j*7;poly([base,mid,dark][j],k-23,y+17,k,y,k+22,y+18,k+27,h,k-23,h)}
   for(let k=0;k<2;k++){
    let i=k?109:12
    for(let j=0;j<3;j++){
     let y=40-j*10
     rect(i-8,y,17,12,dark);rect(i-6,y,3,5,lit)
     poly(dark,i-22+j*5,y-4,i-10,y-3,i,y-10,i+11,y-3,i+22-j*5,y-4,i+10,y+2,i-11,y+2)
    }
    line(i,16,i,4,dark)
   }
   for(let j=0;j<16;j++){let i=rnd(0,127),y=rnd(1,57);line(i,y,i+2,y+1,lit)}
   break
  }
  case 6:case 7:{
   if(fi===7){for(let j=-5;j<132;j+=30)shelf(g,j,0,30,70,accent);glow(x,20,55,base,.43,'lighter')}
   arches(rnd(21,29),21)
   for(const i of [5,114]){
    rect(i,0,9,65,dark);rect(i+2,0,1,65,mid);rect(i-2,14,13,1,base)
    lantern(g,i+7,30,1,'#f9ae55')
   }
   break
  }
  case 10:{
   oval(x,18,12,12,shine)
   for(let z=0;z<13;z++){let i=rnd(0,117),y=rnd(6,28);rect(i,y,rnd(4,32),rnd(1,3),mid+'99')}
   for(let i=-8;i<137;i+=15){
    let y=rnd(22,44)
    rect(i,y,19,54-y,dark);poly(dark,i-2,y,i+8,y-13,i+18,y);rect(i+10,y-12,3,9,dark)
    for(let n=1;n<4;n++)rect(i+n*4,y+2,2,4,one([lit,mid,'#fdc871']))
   }
   for(let j=0;j<52;j++){let i=rnd(0,130),y=rnd(0,60);line(i,y,i-2,y+4,lit+'69')}
   break
  }
  case 11:{
   let n=one([25,101])
   ring(n,21,18,lit);ring(n,21,21,mid)
   for(let j=0;j<14;j++){let a=TAU*j/14;line(n,21,n+cs(a)*19,21+sn(a)*19,mid);diamond(n+cs(a)*19,21+sn(a)*19,2,3,lit)}
   line(n,22,n-12,47,dark,2);line(n,22,n+12,47,dark,2)
   for(let i=-15;i<135;i+=41){
    let y=rnd(31,46)
    rect(i,y,37,15,mid);for(let j=0;j<6;j++)poly(j%2?base:dark,i+18,y-23,i+j*6,y,i+6+j*6,y)
    rect(i+18,y-30,1,10,dark);poly(accent,i+19,y-30,i+28,y-27,i+19,y-25)
   }
   break
  }
  default:{
   highrise(0,8,mid,lit+'99');highrise(0,22,dark,base)
   for(let i=-2;i<w;i+=6)rect(i,49,rnd(2,6),5,dark)
   if(fi===8||fi===12){
    path(dark,0,1,24,12,38,13,68,10,101,19,128,8)
    for(let i of [5,110]){rect(i,0,14,57,dark);rect(i+4,12,6,21,accent);for(let y=14;y<34;y+=5)rect(i+5,y,4,2,dark)}
   }
   if(fi===9){rect(0,37,128,16,mid);rect(0,39,128,3,lit);for(let i=10;i<128;i+=16)rect(i,37,2,10,dark)}
  }
 }
 wash(47,70,'#09091400',dark)
 for(let i=0;i<65;i++){
  let y=rnd(52,69),a=rnd(-5,w);rect(a,y,rnd(1,11),1,one([base+'80',accent+'55',lit+'33',dark]))
 }
 wash(0,70,'#0908123d','#0e0c1422','#0c081278')
}
function actor(g,fi,variant,x,y,size,base,light,accessory='人'){
 const {c,rect,poly,line,oval,diamond,pt,glow,path}=g
 const shadow='#080b14',shade=hue(shadow,base,.19),leather=hue(shadow,base,.39),rim=hue(base,'#fff7d2',.43)
 c.save();c.translate(x,y);c.scale(size,size)
 if(variant%2)c.scale(-1,1)
 if([3,4,6].includes(fi)||accessory==='盔'||accessory==='甲'){
  poly(shadow,-11,3,-9,-5,0,-9,10,-6,14,0,13,11,8,18,0,17,-8,12)
  poly(leather,-9,3,-6,-4,3,-7,10,-4,13,1,4,-1)
  poly(shade,-11,3,-4,0,6,1,13,4,1,6,-3,17,-9,11)
  line(-8,-2,1,-8,rim);line(3,-7,11,-4,light)
  poly('#14111a',7,8,12,7,12,11,9,14,6,13)
  line(4,5,12,4,light,2);glow(8,6,7,base,.62,'lighter')
  if(fi===3&&variant%3===0){line(-7,-3,-12,-17,shadow,3);line(-4,-2,-3,-16,shadow,3)}
 }else{
  poly(shadow,-10,4,-7,-4,0,-8,9,-6,13,1,10,2,11,7,13,9,10,10,9,15,3,14,2,23,-9,20,-6,12)
  poly(leather,-4,2,6,-3,10,1,9,6,12,8,10,9,9,13,5,13,0,9,-3,8)
  path(rim,10,3,10,6,12,8,10,9,9,13,5,13)
  line(6,5,9,4,light)
  if(variant%3===2||fi===2||fi===10||fi===8){
   poly(shadow,-11,3,-10,-9,4,-12,9,-10,12,-1,19,0,9,3,-10,6,-18,6)
   line(-10,-1,10,-5,base,2);line(-10,-9,4,-12,rim)
   path(light,-5,5,11,2,19,0)
  }else{
   poly(shadow,-14,3,-9,-4,-13,-4,-3,-9,4,-7,8,-9,9,-5,15,-2,11,-1,12,5,7,1,6,6,1,2,-2,8,-5,5,-7,15,-16,14,-11,12)
   poly(shade,-9,-1,-5,-5,1,-6,8,-5,12,-3,5,-3,6,0,2,-2,-6,3)
   path(light,0,-8,5,-7,8,-9,9,-5,15,-2)
   if(variant%4===1)poly(leather,-7,4,-11,11,-28,24,-9,18,-5,8)
  }
 }
 poly(shadow,-11,10,-4,14,6,16,15,12,12,21,24,25,30,51,-33,53,-32,31,-14,23)
 poly(shade,-15,22,-10,17,3,21,10,24,4,35,-9,28,-18,32,-22,45,-29,47,-26,31)
 poly(leather,-17,16,-11,13,-4,16,0,21,-11,18)
 poly(base,-12,11,-6,14,6,17,14,13,12,18,0,20,-10,16)
 poly(shade,6,21,11,21,23,25,11,27,3,42)
 if(fi===6||accessory==='甲'||accessory==='盾'){
  poly(leather,-29,28,-17,24,-8,27,-8,36,-19,39,-31,36)
  path(rim,-29,28,-17,24,-8,27,-8,34);line(-27,34,-20,36,base,2)
 }else{path(base,-25,31,-16,25,-7,29,0,35);line(-20,41,-18,31,leather,3)}
 line(13,21,22,24,rim);line(3,21,1,39,base);rect(6,27,5,2,light)
 if(accessory==='旗')poly(base,-13,13,-26,16,-44,9,-57,11,-42,12,-26,21,-12,18)
 c.restore()
}
function illustration(card){
 const alt=Skins.cardArt(card);if(alt)return alt
 if(artMemo.has(card.id))return artMemo.get(card.id)
 if(printedArt[card.id]){
  const bytes=Uint8Array.from(atob(printedArt[card.id]),c=>c.charCodeAt(0))
  const url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}))
  printedArt[card.id]='';artMemo.set(card.id,url);return url
 }
 const seed=hash(card.id+card.name),g=pixels(128,70,seed)
 const {c,w,h,rnd,one,rand,poly,rect,pt,path,line,ring,diamond,cog,glow,wash,mist,oval,star}=g
 const fi=card.fi,art=card.art,team=factions[fi].color,acc=card.accent
 const color=hue(team,acc,.34),dark=hue('#080711',color,.105),mid=hue('#080b17',color,.38),base=hue('#111523',color,.79)
 const light=hue(color,'#fff5cc',.5),shine=hue(acc,'#ffefb9',.69)
 setting(g,fi,dark,mid,base,light,shine,acc,art)
 const right=seed%2,character='人队盔甲'.includes(art)
 const held=card.unit&&'枪矛盾旗棒锤剑刀斧爪镰刃钉弓拳棍'.includes(art)
 if(character||held){
  let x0=held?(right?88:40):rnd(48,79),s=held?1.1:1.32
  if(art==='队'||card.rank===3||'盔人'.includes(art)&&seed%3===0){
   actor(g,fi,seed+2,21,33,.74,base,shine,art);actor(g,fi,seed+1,105,34,.74,base,shine,art)
  }
  glow(x0,31,40,light,.39,'lighter')
  actor(g,fi,seed,x0,24,s,acc,shine,art)
  if(held){
   c.save();if(right){c.translate(128,0);c.scale(-1,1)}
   symbol(g,art,82,36,.96,acc,light,shine,seed);c.restore()
  }
 }else{
  let x0=rnd(54,74),y0=rnd(32,37)
  if('楼街闸门车轨'.includes(art))x0=64
  glow(x0,y0,41,dark,.65)
  if(card.type==='反制'||card.rank===3){
   for(const q of [26,29])ring(x0,y0,q,acc+'bd')
   for(let j=0;j<12;j++){
    let t=TAU*j/12;diamond(x0+cs(t)*27,y0+sn(t)*27,j%3?1:2,j%3?1:3,shine)
   }
  }
  if(card.type==='指令'){
   for(let j=0;j<13;j++){let a=rnd(0,111),y=rnd(7,68);line(a,y,a+18,y-7,acc+'60')}
  }
  symbol(g,art,x0,y0,1,acc,light,shine,seed)
 }
 mist(48,0,0,127,65,[shine,base,light+'99',acc+'99'])
 wash(55,70,'#09091300','#09080dc2')
 if(card.rank===3)for(let i=0;i<4;i++)star(rnd(3,124),rnd(6,52),'#ffecaf',1)
 const url=g.canvas.toDataURL()
 if(artMemo.size>325){for(let [id,src] of artMemo)if(!src.startsWith("blob:")){artMemo.delete(id);break}}
 artMemo.set(card.id,url);return url
}
