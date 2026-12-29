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
// 专属牌画采用方幅像素画布。透视地面、城市剪影、战术符号和人物按卡牌种子分别布置。
function expeditionPrint(card,seed){
 const g=pixels(152,152,seed),{c,rnd,rand,one,glow,star,poly,rect,path,line,pt,oval,diamond,cog,ring,wash,mist}=g
 const fi=card.fi,theme=card.accent,team=factions[fi].color
 const warm=['#fac46d','#faf1b3','#f58c70','#b1e6ff','#ffbc9a','#9d92ff','#96f3c6']
 const accent=hue(theme,one(warm),.09+rand()*.24),brass=one(warm),paper=hue(accent,'#fff8ce',.72)
 const tint=hue(team,accent,card.foe>=0?.82:.48)
 const dark=hue('#070817',tint,.06),night=hue(dark,tint,.2),stone=hue(night,tint,.3),lit=hue(tint,'#fff0be',.25)
 const peak=card.rank===3,x=rnd(26,126),y=rnd(26,49),phase=rand()*6,mark=({人:'眼',队:'旗',盔:'面',甲:'盾'})[card.emblem]||card.emblem
 const kind=card.foe>=0?WarCards.enemies[card.foe].id.split('2')[0]:null
 const bg=({dawn:5,shi:12,town:4,ahab:4,lei:8,ricardo:12,hana:13,yan:7,xiao:5,kromer:6,dong:1,hunt:10,valen:8,matthias:12,callisto:7,bird:10,white:6,priest:11,librarian:7,ensemble:11,silence:12,head:13})[kind]??fi
 wash(0,152,dark,stone,night,dark)
 glow(x,y,75,lit,.8,'lighter');mist(130,0,0,151,96,[accent+'aa',lit+'88',paper+'56'])
 // 月轮、钟盘、浮灯、折跃环。
 const lunar=one([0,1,2,3])
 const q=peak?25:rnd(12,22)
 if(lunar===0||bg===10){
  oval(x,y,q,q,paper);oval(x+5,y-6,q-1,q-1,night);glow(x,y,39,lit,.21,'lighter')
 }else if(lunar===1||bg===2){
  cog(x,y,q,16,night,lit,phase);ring(x,y,q-5,accent)
  for(let i=0;i<12;i++){let t=i*TAU/12;line(x+cs(t)*(q-4),y+sn(t)*(q-4),x+cs(t)*(q-7),y+sn(t)*(q-7),paper)}
  line(x,y,x+q*.45,y-q*.3,paper,2);line(x,y,x-4,y-q*.82,accent)
 }else{
  glow(x,y,45,brass,.55,'lighter');ring(x,y,q,paper);ring(x,y,q+3,lit)
  star(x,y,paper,q*.32);for(let i of [-1,1])diamond(x+i*q,y,2,6,paper)
 }
 for(let i=0;i<23;i++)rect(rnd(-24,143),rnd(1,76),rnd(15,39),rnd(1,3),one([night,stone,lit])+'4a')
 for(let i=-4;i<152;){
  const w=rnd(6,17),h=rnd(27,73),top=100-h
  rect(i,top,w,h,night);rect(i+1,top+1,w-2,h,stone)
  if(bg===5||bg===6||bg===10)poly(night,i-3,top+3,i+w*.5,top-11,i+w+3,top+3)
  else line(i+2,top,i+2,top-rnd(1,10),night)
  for(let a=i+2;a<i+w-1;a+=4)for(let b=top+4;b<89;b+=6)rect(a,b,2,3,one([dark,night,night,accent,brass])+'bb')
  i+=w+1
 }
 const backdrop=pixels(128,70,seed+35)
 setting(backdrop,bg,dark,night,stone,lit,paper,accent,mark)
 c.globalAlpha=.8;c.drawImage(backdrop.canvas,-8,20,168,92);c.globalAlpha=1
 wash(82,152,dark+'00',night,dark)
 for(let i=-6;i<=6;i++)line(76+i*5,91,76+i*33,151,stone+'94')
 for(let v of [94,98,104,113,126,144])rect(0,v,152,1,stone+'80')
 for(let i=0;i<75;i++)rect(rnd(-12,151),rnd(90,151),rnd(3,14),1,one([brass,accent,paper,stone])+'41')
 const facing=seed%2?1:-1,cx=76+facing*rnd(-4,5),cy=card.unit?64:74
 const flash=peak?brass:accent
 glow(cx,cy,69,flash,.52,'lighter')
 // 环形刻印。同色命令与反制通过不同的边缘轮廓区分。
 if(!card.unit||peak){
  const sp=peak?12:8,rad=rnd(45,55)
  for(let i=0;i<sp;i++){
   const a=phase+i*TAU/sp,r=rad+rnd(-4,7),u=cx+cs(a)*r,v=cy+sn(a)*r
   line(cx+cs(a)*(r*.84),cy+sn(a)*(r*.84),u,v,lit+'ae')
   if(card.type==='反制')diamond(u,v,2,5,paper)
   else star(u,v,peak?paper:lit,1)
  }
  for(let j=0;j<5;j++){
   const a=phase+j*TAU/5
   ring(cx,cy,rad,lit+'dd',rad,a,a+.78);ring(cx,cy,rad+2,paper+'9d',rad+2,a+.19,a+.73)
  }
 }
 for(let i=0;i<10;i++){
  const u=rnd(4,151),v=rnd(14,143)
  line(u,v,u+facing*rnd(10,32),v-rnd(5,21),one([brass,lit,accent])+'5c')
 }
 c.save()
 if(facing<0){c.translate(152,0);c.scale(-1,1)}
 if(card.unit){
  const squad=card.art==='队'||card.rank===3||seed%6===0,backTint=hue(stone,brass,.13)
  if(squad){
   actor(g,bg,seed^33,17,76,1.2,backTint,lit,'盔')
   actor(g,bg,seed^8,133,70,1.4,backTint,lit,'人')
  }
  const held=!'人队盔甲'.includes(card.art)
  const px=held?rnd(39,59):rnd(64,88),py=rnd(43,59)
  if(!squad||peak)symbol(g,mark,116,36,.77,stone,lit,paper,seed)
  glow(px,py,41,dark,.5)
  c.save();c.translate(px,py);c.rotate((rand()-.5)*.25)
  actor(g,bg,seed-(seed%2),0,0,held?2.14:2.62,accent,paper,card.art);c.restore()
  const k=held?card.art:mark
  glow(105,90,50,dark,.73)
  symbol(g,k,held?100:111,rnd(76,94),held?1.74:1.1,flash,lit,paper,seed)
  if(card.role==='机动')for(let j=0;j<5;j++){const a=rnd(97,133);line(1,a,80,a-28,lit+'7c',1)}
 }else{
  if(card.type==='反制'){
   for(let i of [-1,1])for(let j=0;j<3;j++){
    const a=18+j*11
    path(flash+'c2',76+i*(57-j*3),a,76+i*(67-j*4),76,76+i*(57-j*3),152-a)
   }
  }else{
   for(let i=0;i<5;i++){const a=rnd(9,121);poly(peak?brass+'48':lit+'40',0,a+15,80,a-4,15,a+26)}
  }
  oval(76,121,47,6,dark+'88')
  glow(76,74,62,dark,.72)
  c.save();c.translate(76,75);c.rotate((rand()-.5)*.37)
  symbol(g,mark,0,0,1.92,accent,lit,paper,seed);c.restore()
 }
 c.restore()
 wash(111,152,dark+'00',dark+'60',dark+'df')
 const flare=rnd(20,130)
 glow(flare,107,29,flash,.46,'lighter')
 for(let i=0;i<(peak?54:24);i++){
  const u=rnd(0,152),v=rnd(34,147),s=one([1,2,3]),tone=one([brass,accent,paper,lit])
  line(u,v,u+facing*s,v-s,tone+'b7')
 }
 for(let j=0;j<card.rank+1;j++){
  const a=rnd(8,143),b=rnd(34,137)
  star(a,b,paper,one([1,2]));glow(a,b,12,lit,.62,'lighter')
 }
 return g.canvas.toDataURL()
}

function illustration(card){
 const alt=Skins.cardArt(card);if(alt)return alt
 if(artMemo.has(card.id))return artMemo.get(card.id)
 if(printedArt[card.id]){
  const bytes=Uint8Array.from(atob(printedArt[card.id]),c=>c.charCodeAt(0))
  const url=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}))
  printedArt[card.id]='';artMemo.set(card.id,url);return url
 }
 const seed=hash(card.id+card.name)
 if(card.expedition){
  const url=expeditionPrint(card,seed)
  if(artMemo.size>325){for(let [id,src] of artMemo)if(!src.startsWith('blob:')){artMemo.delete(id);break}}
  artMemo.set(card.id,url);return url
 }
 const g=pixels(128,70,seed)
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
