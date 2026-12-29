// 外观只改变插画及画布。费用、目标、阵营和对战记录均沿用原始卡牌。
const Skins=(()=>{
 // 旧套装 ID 保留，已有藏品自动换成新版本；仅 000 级可进入超框图集。
 const legends=all.filter(c=>c.rank===3),routes=WarCards.extra.filter(c=>c.rank===3)
 const numbers=new Map([...legends.map((c,i)=>[c.id,i]),...routes.map((c,i)=>[c.id,i+112])])
 const byFaction=factions.map(f=>legends.filter(c=>c.fi===f.idx))
 const sheets={}
 ;['relic','night','glass','lamps','flame'].forEach((id,i)=>sheets[id]=byFaction.map(a=>a[i].id))
 const rest=byFaction.flatMap(a=>a.slice(5))
 for(let i=0;i<3;i++)sheets['folio'+i]=rest.slice(i*11,i*11+11).map(c=>c.id)
 for(let i=0;i<20;i++)sheets['echo'+i]=routes.slice(i*16,i*16+16).map(c=>c.id)
 const visible=item=>(item.cards||[]).filter(k=>!cards[k].expedition||Voyage.unlocked(db.journey,cards[k]))
 const items=[]
 function add(kind,id,name,desc,source='free',price=0){
  const item={kind,id,name,desc,source,price}
  if(kind==='card')item.cards=sheets[id]||[]
  items.push(item)
 }
 add('ui','library','黄铜书库','暖色灯火、深木书架与黄铜书脊。')
 add('ui','jade','碧水长桥','青瓦拱桥下，灯笼倒映在水面。')
 add('ui','signal','零点站台','深蓝站台，夜雨中亮起冰蓝信号灯。')
 add('ui','velvet','绯红剧院','绒幕向两侧拉开，金色吊灯照亮剧场。','shop',180)
 add('ui','petal','春山来信','白墙黛瓦，浅红花瓣落入重山。','shop',180)
 add('ui','luna','群星仪','穹顶下，银色刻度环绕行星与星轨。','draw')
 add('ui','sol','白昼温室','午后阳光穿过玻璃拱廊与层叠藤叶。','draw')
 add('field','table','书房牌桌','深色桌毡与木质桌沿。')
 add('field','docks','雾港泊位','海雾漫过吊机与货轮，岸边亮起橙色灯火。')
 add('field','rail','雨夜列车','雨珠划过车窗，对向列车在高架桥下掠过。','shop',140)
 add('field','gala','不夜巡游','摩天轮、彩旗与旋转木马围绕着露天广场。','shop',160)
 add('field','wild','雷暴荒原','乌云压低，紫电照亮远处的山庄。','draw')
 add('field','kiln','铸造车间','铁链与铆钉悬在炉火上方，钢水沿导槽流淌。','draw')
 add('hq','map','都市图章','在纸质街区图上加盖各阵营的印章。')
 add('hq','silk','水映楼台','以水面和倒影描绘十四处总部。')
 add('hq','press','晨报头版','朝阳下的楼宇化为赭色印刷版画。','shop',160)
 add('hq','storm','长夜电光','闪电划过各区，建筑轮廓在雨夜中显现。','shop',160)
 add('hq','vaulted','琉璃圣堂','各区地标镶嵌在彩色花窗内。','draw')
 add('hq','snow','雪夜灯火','厚雪压住屋檐，灯光从窗里透出。','draw')
 add('card','original','初版插画','使用全部卡牌原有的插画。')
 add('card','relic','秘藏陈列室','超框初藏 · 取自十四个阵营的典藏异画。')
 add('card','night','夜访都市','长夜中的武装、追兵与无人的城。','shop',220)
 add('card','glass','彩窗拾光','锋锐刀光和流动的金色线条越过画框。','shop',240)
 add('card','lamps','灯下众生','聚光灯下，定格交锋之前的片刻。','draw')
 add('card','flame','朱印武技','以火花与金箔记录战场奇观。','draw')
 ;['余烬卷','逆时卷','暮光卷'].forEach((name,i)=>add('card','folio'+i,'超框 · '+name,'战役通行证限定 · 基础 000 级卡异画。','pass'))
 ;['收容与急救','时轨与兽群','折跃与深宅','钉锤与书页','五指与巴士','荒丘与庆典','后巷与巢','双灯与刀锋','站台与船帆','鸣雷与霓虹','四方与指令','逆鳞与尖钉','空穗与狂猎','礼法与血债','画框与深林','天环与重石','总类与乐团','并肩与禁忌','苍白与失谐','静默与裁决'].forEach((name,i)=>{
  add('card','echo'+i,'蚀刻 · '+name,'战役通行证限定 · '+(i<7?'战役':'敌方')+' 000 级卡异画。解锁对应卡牌后可查看。','pass')
 })
 add('field','portlight','满月雾港','海雾中的灯塔，金色波光穿过旧码头。','pass')
 add('field','endgate','星门书阁','星空下，最后的门扉通向无名之地。','pass')
 // 每个环境均有独立构图。色谱依次为阴影、底色、反光、主色、暖光。
 const palettes={
  library:['#100e0c','#241c14','#885b37','#e6bc75','#ffe4a1'],
  jade:['#081619','#123337','#347874','#89e3bd','#ffd68c'],
  signal:['#080f1c','#132647','#3268a2','#72d5ff','#ffbd83'],
  velvet:['#160911','#41101f','#a22d42','#ff9793','#ffd480'],
  petal:['#190f20','#3f293c','#a66572','#ffc1ca','#ffdea1'],
  luna:['#0b0b20','#27234f','#6550a1','#c0aeff','#ffdfae'],
  sol:['#191512','#393327','#967f47','#ffebae','#fff4db'],
  docks:['#06161c','#12333e','#325971','#92bccd','#ffab60'],
  rail:['#090f24','#102838','#244f6c','#60bebf','#ffb95a'],
  gala:['#180c21','#37153e','#853159','#fb8268','#ffd98c'],
  wild:['#0e0c1d','#251f3f','#594e83','#c4abff','#ffd38c'],
  kiln:['#180c10','#371619','#762b1b','#ff8134','#ffe698'],
  silk:['#08141b','#13313c','#397a8c','#a8f0d0','#fadc92'],
  press:['#281714','#56301b','#bf7242','#edb97a','#ffefc9'],
  storm:['#0a1028','#15274a','#375b96','#89c8ff','#f6e4ff'],
  vaulted:['#140d1d','#372045','#925381','#ed8d6e','#ffcc64'],
  snow:['#102133','#27415d','#66849f','#bfdff1','#ffbd5e']
 }
 const canvases=new Map(),plates=new Map()
 const current={}
 const defaultItem=kind=>items.find(i=>i.kind===kind)
 function memo(key,w,h,paint){
  if(!canvases.has(key)){
   const g=pixels(w,h,hash('skins.'+key))
   paint(g)
   const uri=g.canvas.toDataURL('image/png')
   canvases.set(key,uri)
  }
  return canvases.get(key)
 }
 // 每幅单独载入，仅在第一次放大时创建 URL。
 function plate(id){
  if(!numbers.has(id))return null
  if(!plates.has(id)){
   const url=CityArt.image('foil'+numbers.get(id))
   if(url)plates.set(id,url)
  }
  return plates.get(id)||null
 }
 const isFoil=card=>card?.rank===3&&!!current.alts?.has(card.id)&&!!plate(card.id)
 let useOriginal=false
 function original(id){
  useOriginal=true
  try{return illustration(cards[id])}finally{useOriginal=false}
 }
 function cardArt(card){
  if(useOriginal||!isFoil(card))return null
  return plate(card.id)
 }

 // 天际线、屋顶和水面共用画笔。大幅场景绘制在 480 × 300 的像素网格。
 function studio(g,id){
  const {w,h,c,rect,line,oval,ring,star,diamond,glow,pt,poly,rnd,rand,one,path,mist,wash}=g
  const [ink,base,mid,light,fire]=palettes[id]
  const sky=(n=175)=>{wash(0,h,ink,base,mid,base,ink);mist(n,0,0,w,.61*h,[light+'7a',light+'46',fire+'75'])}
  function moon(x,y,r,col=light){
   glow(x,y,r*3.2,col,.38,'lighter')
   oval(x,y,r,r,col);ring(x,y,r,'#fffbe8c9')
   for(let i=0;i<r*2;i++){
    const dx=rnd(-r*.73,r*.73),dy=rnd(-r*.73,r*.73)
    if(Math.hypot(dx,dy)<r*.84)oval(x+dx,y+dy,rnd(1,r*.11),rnd(1,r*.06),mid+'27')
   }
  }
  function hills(y,size,col){
   let last=y
   for(let x=-2;x<=w+6;x+=4){
    const yy=y-(.6*sn(x*.033)+.25*cs(x*.099)+.16*sn(x*.184))*size+rnd(-3,2)
    poly(col,x-4,last,x,yy,x,h,x-4,h);last=yy
   }
  }
  function lights(x,y,a,b,s,col=fire){
   for(let j=1;j<b-2;j+=s+1)for(let i=1;i<a-2;i+=s)if(rand()>.41)
    rect(x+i,y+j,Math.max(1,s-2),s-1,one([col+'a6',col+'60',col+'30',light+'39']))
  }
  function town(y,scale=1,depth=.4){
   const side=hue(ink,mid,depth*.7),face=hue(ink,mid,depth)
   for(let x=-12;x<w;){
    const a=rnd(8,22)*scale,b=rnd(12,77)*scale
    rect(x,y-b,a,b,face);rect(x,y-b,a*.3,b,side)
    rect(x-1,y-b-1,a+2,1,side);rect(x+a*.4,y-b-4,a*.32,3,face)
    lights(x+a*.34,y-b+1,a*.66,b-2,Math.max(2,Math.round(scale*4)))
    if(rand()>.58){line(x+a*.5,y-b-19*scale,x+a*.5,y-b,side);pt(x+a*.5,y-b-19*scale,fire)}
    x+=a+rnd(-1,2)
   }
   rect(0,y-1,w,h-y+1,side)
  }
  function water(y){
   wash(y,h,mid,base,ink)
   for(let j=0;j<h-y;j++)if(rand()>.13){
    c.globalAlpha=rand()*.4+.24
    c.drawImage(g.canvas,0,y-j-1,w,1,rnd(-4,4),y+j,w,1)
   }
   c.globalAlpha=1
   for(let j=0;j<w;j++)rect(rnd(0,w),rnd(y,h),rnd(1,Math.max(3,Math.round(w/29))),1,one([ink+'82',light+'35',base+'56']))
  }
  function pagoda(x,y,a,b,n=3){
   const tile=hue(ink,mid,.36)
   for(let j=0;j<n;j++){
    const top=y-j*b,r=a-j*a*.16
    rect(x-.65*r,top-b,r*1.3,b,ink)
    for(let i=-2;i<=2;i++){
     const X=x+i*r*.23
     rect(X-r*.08,top-b+1,r*.16,b*.73,i%2?mid:fire+'c9')
     line(X-r*.09,top-b+2,X-r*.09,top-1,tile)
    }
    const t=top-b-1
    poly(ink,x-r,t-5,x-r*.85,t-1,x-r*.54,t-3,x,t-b*.73,x+r*.54,t-3,x+r*.85,t-1,x+r,t-5,x+.9*r,t+2,x-.9*r,t+2)
    path(mid,x-r,t-5,x-r*.85,t-1,x-r*.54,t-3,x,t-b*.73,x+r*.54,t-3,x+r*.85,t-1,x+r,t-5)
    rect(x-r*.77,t+1,r*1.55,1,tile)
    for(let s of [-1,1]){pt(x+s*r*.87,t+3,fire);pt(x+s*r*.87,t+4,fire)}
   }
   line(x,y-b*(n+.44),x,y-b*(n+.9)-3,ink)
  }
  function rain(count){
   for(let i=0;i<count;i++){
    let x=rnd(0,w+7),y=rnd(-9,h),d=rnd(2,11)
    line(x,y,x-d*.37,y+d,one([light+'72',light+'33',light+'21']))
   }
  }
  function bolt(x,y,x2,y2,depth=0){
   let a=x,b=y
   for(let i=1;i<=9;i++){
    let dx=x+i*(x2-x)/9+rnd(-6,6),dy=y+i*(y2-y)/9
    line(a,b,dx,dy,light,depth?1:2)
    line(a,b,dx,dy,'#e9f1ff')
    glow(a,b,14,light,.34,'lighter')
    if(!depth&&(i===3||i===6))bolt(dx,dy,dx+rnd(-33,30),dy+(y2-y)*.33,1)
    a=dx;b=dy
   }
  }
  function wheel(x,y,r){
   for(let s of [-1,1]){
    line(x,y,x+s*r*.56,y+r+4,ink,4)
    line(x+s,y,x+s*r*.54,y+r+3,fire+'9a')
   }
   for(let a of [r,r-2,r-8,r*.35])ring(x,y,a,a===r-2?fire:ink)
   for(let j=0;j<16;j++){
    const a=TAU*j/16,dx=x+cs(a)*r,dy=y+sn(a)*r
    line(x,y,dx,dy,ink);line(x+1,y,dx+1,dy,fire+'b0')
    rect(dx-2,dy,5,6,ink);rect(dx-1,dy+1,3,3,j%2?fire:light)
    glow(dx,dy+2,7,fire,.37,'lighter')
   }
   oval(x,y,r*.12,r*.12,ink);star(x,y,fire,3)
  }
  function hall(x,y,n=3){
   for(let i=-1;i<=1;i++){
    const a=n*5,b=n*(i?6:10),p=x+i*a-3*n
    rect(p,y-b,6*n,b,ink)
    poly(ink,p-n,y-b,p+3*n,y-b-3*n,p+7*n,y-b)
    lights(p+1,y-b+1,n*6,b,3)
    path(mid,p-n,y-b,p+3*n,y-b-3*n,p+7*n,y-b)
    if(i)rect(p+n,y-b-3*n,n,4*n,ink)
   }
  }
  function bloom(x,y,dir,col,leaf=false){
   function stem(x,y,d,s,k){
    let a=x+cs(d)*s,b=y+sn(d)*s
    line(x,y,a,b,ink,Math.max(1,k-1))
    if(k>1){
     stem(a,b,d+rand()*.6,s*.79,k-1)
     stem(a,b,d-rand()*.6,s*.68,k-1)
     if(k===4)stem(a,b,d+rand()-.5,s*.52,k-1)
    }
    if(k<3)for(let i=0;i<6;i++){
     const m=a+rnd(-11,11),n=b+rnd(-9,9),t=one(col)
     if(leaf)poly(t,m,n,m+4,n-3,m+10,n-3,m+6,n+2)
     else{oval(m,n,rnd(2,5),rnd(1,3),t);pt(m-2,n-1,light)}
    }
   }
   stem(x,y,dir,49,6)
  }
  return {sky,moon,hills,town,water,pagoda,rain,bolt,wheel,hall,bloom,lights}
 }
 function backdrop(id){
  if(id==='portlight'||id==='endgate')return CityArt.floor(id==='portlight'?1:4)
  if(id==='library')return hallThumb||(hallThumb=document.querySelector('#hall').toDataURL())
  return memo('wall-'+id,480,300,g=>{
   const {w,h,c,rect,line,oval,ring,star,diamond,glow,pt,poly,rnd,rand,one,path,mist,wash}=g
   const {sky,moon,hills,town,water,pagoda,rain,bolt,wheel,hall,bloom,lights}=studio(g,id)
   const [ink,base,mid,light,fire]=palettes[id]
   sky()
   if(id==='jade'){
    moon(309,78,43,'#ffe9bd')
    hills(123,30,mid);hills(143,36,hue(base,mid,.53))
    pagoda(103,161,54,20,4);pagoda(402,174,37,17,3)
    hills(174,19,base)
    for(let i=0;i<4;i++){
     const x=i*152+7
     for(let r=60;r<74;r++)ring(x,203,r,r===73?mid:ink,r*.81,Math.PI,TAU)
     for(let j=-74;j<=74;j+=8){
      const y=192-54*Math.sqrt(1-(j/74)**2)
      line(x+j,y-9,x+j,y,ink,2)
      pt(x+j,y-9,fire)
     }
    }
    water(203)
    for(const x of [18,49,434,464])lantern(g,x,rnd(41,107),1.65,fire)
    bloom(-16,5,.12,[ink,base,'#224c43','#315a4f'],true)
    bloom(490,-5,2.86,[ink,base,'#27413f','#355949'],true)
   }
   if(id==='signal'){
    glow(250,100,156,light,.72)
    town(164,.93,.5);town(187,1.11,.18)
    wash(187,h,base,ink)
    for(const s of [-1,1]){
     const x=240+s*160
     for(const u of [24,75,112,228,311])line(240+s*u*.13,188,240+s*u,300,mid,2)
     for(let i=0;i<22;i++){let y=189+i*i*.28;line(240+s*(y-185)*.14,y,240+s*(y-185)*1.24,y,ink,2)}
     poly(ink,240+s*62,173,240+s*264,40,240+s*273,236,240+s*62,191)
     for(let i=0;i<8;i++){
      let k=71*Math.pow(1.19,i),X=240+s*k,Y=180-(k-62)*.4
      poly(i%3===1?light:fire,X,Y,X+s*k*.15,Y-k*.054,X+s*k*.15,Y+k*.22,X,Y+k*.24)
      glow(X,Y,k*.26,i%3===1?light:fire,.34)
     }
     line(240+s*62,190,240+s*263,222,light,2)
     rect(x,0,5,105,ink);line(x,0,228,0,ink,5)
     line(x,86,x-s*150,0,ink,4)
     for(let i=0;i<3;i++){
      line(240+s*37,145-i*14,240+s*266,18-i*12,ink,2)
      line(240+s*37,148-i*14,240+s*266,21-i*12,mid)
     }
     for(let j=0;j<5;j++){
      const X=240+s*(58+j*42),Y=123-j*21
      line(X,Y,X,Y+14,ink,2);rect(X-4,Y+10,9,4,light)
      glow(X,Y+10,28,light,.52,'lighter')
     }
    }
    for(let j=0;j<250;j++){
     let y=rnd(206,299),x=240+one([-1,1])*rnd(90,234)
     rect(x,y,rnd(1,15),1,one([light+'55',fire+'77',mid]))
    }
    rain(580)
   }
   if(id==='rail'){
    // 侧窗外的高架列车。远景的光带向左拉长，车内的扶手、水珠与座椅保持锐利。
    wash(0,h,'#07101e','#163a50','#576472','#f99e55','#172c37',ink)
    glow(78,118,81,'#ffab63',.38,'lighter')
    town(169,.77,.55)
    for(let x=-2;x<w+25;x+=83){
     for(let j=0;j<8;j++)ring(x,174,38+j,'#182634',64+j,Math.PI,TAU)
     rect(x+36,142,13,94,'#182634')
     rect(x+37,146,2,70,'#485868')
     rect(x+28,134,29,9,'#1e3040')
     for(let i=0;i<4;i++){
      let X=x+i*21,Y=92
      rect(X,Y,1,11,ink);star(X,Y,fire,1);glow(X,Y,10,fire,.56,'lighter')
     }
    }
    rect(0,99,w,10,'#162332')
    rect(0,103,w,1,fire+'a9')
    for(let i=0;i<155;i++){
     const x=rnd(-28,w),y=rnd(85,193)
     rect(x,y,rnd(3,33),1,one([fire+'5b',light+'5b',ink+'77']))
    }
    // 另一条线上相向驶过的车头。
    poly('#111d2c',9,182,18,171,60,148,101,131,127,128,480,128,480,207,24,207)
    poly('#5d7d87',7,178,26,164,66,144,97,130,130,124,480,124,480,130,114,130,66,146)
    poly('#23394b',20,170,95,133,122,132,81,169)
    poly(light,20,170,48,156,40,167)
    poly('#122536',50,161,99,135,112,135,81,161)
    poly('#cc753e',10,185,74,174,480,172,480,179,67,179,10,189)
    rect(72,171,409,1,fire)
    for(let x=120;x<w+2;x+=108){
     rect(x,130,2,75,ink);rect(x+3,130,1,75,mid)
     for(let j=0;j<4;j++){
      let k=x+9+j*24
      rect(k,138,19,23,'#0c1720');rect(k+1,139,17,21,fire)
      rect(k+1,147,17,13,'#e58a4e')
      rect(k+1,141,17,1,'#ffe5a1')
      rect(k,140,1,19,mid)
      if(rand()>.33){
       const y=rnd(147,153)
       oval(k+9,y,3.5,4,'#312532');rect(k+4,y+3,11,157-y,'#312532')
      }
      glow(k+8,151,20,fire,.4,'lighter')
     }
    }
    star(26,184,'#fff6c4',3);glow(26,185,30,fire,.67,'lighter')
    for(let i=0;i<45;i++)rect(rnd(-50,w),rnd(130,210),rnd(4,72),1,one([fire+'63',light+'48',ink+'ce']))
    rect(0,199,w,40,ink)
    for(let y of [200,203,211,220,230])rect(0,y,w,1,mid)
    rain(690)
    for(let i=0;i<258;i++){
     let x=rnd(3,478),y=rnd(27,218),a=rnd(1,2)
     line(x-2,y+2,x+2,y-rnd(2,10),light+'50')
     oval(x,y,a,a+1,'#08162972');pt(x-1,y-1,'#c6eff9c0');pt(x,y+2,'#eddab78c')
    }
    // 铜质扶手和窗框。
    wash(0,33,ink,'#3c302a','#21191a',ink)
    for(let y of [3,15,22,27,30,220,225,228]){
     rect(0,y,w,3,ink);rect(0,y,w,1,'#735033')
    }
    for(let s of [-1,1]){
     let x=240+s*183
     rect(x-6,30,13,191,ink);rect(x-6,32,1,187,'#734f38')
     rect(x+2,32,1,185,mid)
     for(let i=0;i<2;i++){
      const X=x-s*(44+75*i)
      rect(X-2,23,5,31,'#382b28');rect(X,23,1,31,fire)
      for(let q=0;q<5;q++)ring(X,62,13-q,q===1?fire:'#795330',14-q)
     }
     rect(x-6,216,12,7,'#725435')
    }
    rect(0,231,w,69,ink)
    for(let x=-10;x<w;x+=57){
     rect(x,239,54,61,'#2a2733');rect(x+2,241,50,59,'#182635')
     rect(x+3,240,46,1,'#956543');rect(x+5,249,2,51,mid+'63')
     for(let i=0;i<5;i++)rect(x+8+8*i,252,1,42,ink)
    }
    rect(0,237,w,1,'#775430')
   }
   if(id==='velvet'){
    for(let j=0;j<3;j++)for(let x=0;x<520;x+=48){
     rect(x,0,6,280,ink)
     ring(x+26,74+66*j,22,mid,35,Math.PI,TAU)
     for(let a of [-5,-2,0,2])rect(x+1,88+66*j+a,46,1,a===0?fire:ink)
     lantern(g,x+26,52+66*j,.6,fire)
    }
    for(let x=0;x<w;x++){
     let d=Math.abs(x-240)/240,y=26+d**3*135
     let shade=hue(base,mid,(.6+.38*sn(x*.48))*(.7+.3*cs(x*.14)))
     rect(x,0,1,y,shade)
     rect(x,y-5,1,2,fire);rect(x,y-10,1,1,fire+'87')
    }
    for(let s of [-1,1])for(let j=0;j<10;j++){
     let X=240+s*(176+j*8)
     poly(j%2?base:mid,X,0,X+s*12,0,X+s*25,184,X+4,300,X-8,300,X+s*18,185)
     line(X,0,X+s*18,185,ink)
    }
    for(let j=0;j<3;j++){
     const y=81+j*27,r=81-j*18
     ring(240,y,r,fire,13);ring(240,y+3,r,mid,13)
     for(let i=-4;i<=4;i++){
      const X=240+i*r*.24,Y=y+Math.sqrt(16-i*i)*3
      diamond(X,Y-6,2,8,fire);star(X,Y-10,'#fff5d7',2);glow(X,Y-7,24,fire,.48,'lighter')
      diamond(X,Y+10,2,9,light)
     }
    }
    line(240,0,240,151,fire,2);star(240,157,fire,6)
    wash(237,h,ink+'00',ink)
   }
   if(id==='petal'){
    wash(0,h,base,mid,'#ffd1ae','#b57579',base);moon(157,85,40,'#fff1bd')
    hills(123,46,'#aa6b79');hills(146,35,'#7e526d')
    pagoda(360,209,65,19,4);pagoda(110,206,39,14,3)
    hills(193,36,base);hills(217,35,ink)
    water(231)
    const pink=['#723447','#a44b63','#c67382','#efacaa','#ffd3bd']
    for(let side of [0,1])for(let j=0;j<4;j++)bloom(side?512:-29,20+j*26,(side?Math.PI:0)+rand()-.5,pink)
    for(let j=0;j<170;j++)diamond(rnd(0,w),rnd(0,h),rnd(1,3),rnd(1,2),one(pink))
   }
   if(id==='luna'){
    for(let j=0;j<85;j++){
     const x=rnd(0,w),y=x*.32+rnd(-30,65)
     glow(x,y,17,one(['#c072bb','#8d63d8','#69a1fa']),.15,'lighter')
    }
    mist(1800,0,0,w,h,[light+'aa',fire+'ad','#fff9ce54'])
    for(let i=0;i<28;i++)star(rnd(0,w),rnd(0,260),'#fff4df',rnd(1,3))
    for(let r of [46,75,102,119,133,185,219,222]){
     ring(239,165,r,light+'7b',r*.71)
     const a=rnd(11,58)*.1
     moon(239+cs(a)*r,165+sn(a)*r*.71,rnd(4,10),one([fire,light,mid]))
    }
    moon(239,164,37,fire);glow(239,164,49,fire,.5,'lighter')
    for(let q of [260,264,277]){
     ring(240,219,q,mid,q*.82)
     ring(240,219,q-1,fire,q*.82)
    }
    for(let i=0;i<150;i++){
     const a=i*TAU/300+Math.PI
     line(240+cs(a)*261,219+sn(a)*214,240+cs(a)*(i%5?265:274),219+sn(a)*(i%5?217:225),fire)
    }
    town(303,.71,.1)
   }
   if(id==='sol'){
    wash(0,h,'#af7c4d','#f6cf91','#fff2ca','#9e8156','#34311f')
    moon(313,75,33,'#fff9d6');glow(313,75,132,'#fff4c5',.9,'lighter')
    for(let n=0;n<3;n++){
     const span=251-n*66
     for(let i=-5;i<=5;i++){
      const x=240+span*i*.185,y=166-Math.sqrt(1-(i*.185)**2)*span*.607
      line(x,y,240+i*33,0,base,2)
      line(x,y,x,226,base);line(x+2,y,x+2,226,mid)
     }
     for(let d=0;d<5;d++)ring(240,166,span-d,d===3?light:base,span*.61-d,Math.PI,TAU)
    }
    const leaves=['#192819','#28351d','#49522a','#647134','#919042']
    for(let s of [-1,1])for(let j=0;j<5;j++){
     bloom(240+s*250,j*17-22,(s===1?2.4:.7)+rand()-.5,leaves,true)
     bloom(240+s*(190-j*34),315,-1.1-rand(),leaves,true)
    }
    glow(265,100,144,'#fff4b4',.56,'lighter')
    mist(225,0,0,480,300,['#fff8bb','#e8a65f'])
   }

   if(id==='docks'){
    wash(0,h,ink,base,mid,'#7294a1',base,ink)
    town(166,.63,.46);town(195,.86,.34)
    for(let s of [-1,1]){
     const x=240+s*190,y=s>0?36:76
     for(let dx of [-8,8])line(x+dx,y,x+dx*1.5,188,ink,4)
     for(let j=0;j<9;j++)line(x+(j%2?8:-8),y+12*j,x+(j%2?-8:8),y+12*(j+1),ink,3)
     line(x+s*31,y+33,x-s*121,y+33,ink,8)
     for(let d of [-121,-65,30])line(x+s*d,y+34,x,y,ink,2)
     for(let d of [-54,-63])line(x+s*d,y+36,x+s*d,y+89,ink)
     rect(x-s*58-13,y+86,28,13,mid);rect(x-s*58-13,y+86,28,2,fire)
     star(x,y,fire,3);glow(x,y,20,fire,.68)
     lantern(g,x,y+42,1.3,fire)
    }
    for(let i=0;i<4;i++){
     const x=95+110*i,y=181+5*(i%2)
     poly(ink,x-60,y-8,x+52,y-8,x+41,y+8,x-41,y+8)
     rect(x-19,y-22,48,16,ink);rect(x-9,y-27,18,5,ink)
     rect(x+15,y-34,7,16,ink);lights(x-20,y-22,48,15,4)
    }
    water(196)
    for(let i=0;i<8;i++)glow(rnd(0,w),rnd(160,213),42,light,.21)
    line(0,268,480,268,ink,6)
    for(let x=0;x<w;x+=24)rect(x,262,3,40,ink)
   }
   if(id==='gala'){
    moon(324,68,30,'#ffefa5')
    town(217,.75,.19);wheel(394,130,84);wheel(122,155,54)
    for(let x=-20;x<503;x+=84){
     for(let i=0;i<7;i++)poly(i%2?mid:base,x+i*12,213,x+42,145,x+i*12+12,213)
     rect(x,211,84,2,fire)
     for(let j=0;j<9;j++){let X=x+j*10;star(X,215,fire,1);glow(X,215,9,fire,.31)}
     line(x+42,147,x+42,130,ink)
     poly(light,x+42,131,x+64,133,x+42,138)
    }
    for(let offset of [0,25]){
     let old=0
     for(let x=-10;x<w+17;x+=14){
      const y=offset+13+34*Math.abs(sn((x+offset*4)*.017))
      line(x-14,old,x,y,ink,2)
      poly(one([light,mid,fire,'#f2d28c']),x,y,x+10,y,x+5,y+15)
      star(x,y,fire,1);glow(x,y,11,fire,.5)
      old=y
     }
    }
    wash(230,h,base,ink)
    for(let i=0;i<44;i++)line(240+(i-22)*5,230,240+(i-22)*19,300,mid+'55')
    for(let y=236;y<300;y+=12)rect(0,y,w,1,fire+'52')
    mist(350,0,0,w,h,[fire+'90',light+'d0','#77d4d8a0'])
   }
   if(id==='wild'){
    moon(91,84,38)
    hills(129,52,mid)
    for(let i=0;i<170;i++){
     const x=rnd(-28,495),y=rnd(1,49)
     oval(x,y,rnd(18,44),rnd(13,39),one([ink+'ce',base+'99',mid+'38']))
    }
    bolt(334,15,369,133);bolt(132,34,72,152)
    hills(163,36,base);hall(380,170,4);hills(186,27,hue(ink,base,.48))
    for(let i=0;i<1820;i++){
     const x=rnd(0,w),y=rnd(184,h)
     line(x,y,x+4,y-5,one([ink,mid+'9a',base,light+'70']))
    }
    for(let x=0;x<w;x+=21)line(x,221,x+3,246,ink,3)
    for(let y of [225,232])line(0,y,w,y,ink,2)
    rain(410)
   }
   if(id==='kiln'){
    wash(0,h,ink,base,mid,light,mid,base)
    town(160,.9,.37);town(190,1.18,.13)
    for(let x=5;x<w;x+=40){
     const y=rnd(159,178)
     rect(x,y-30,36,116,ink)
     rect(x+3,y-27,29,61,mid)
     rect(x+5,y-22,25,54,light)
     rect(x+6,y+5,23,28,fire)
     for(let j=x+4;j<x+31;j+=6)rect(j,y-22,2,54,ink)
     glow(x+16,y+11,34,light,.79,'lighter')
    }
    for(let s of [-1,1]){
     const x=240+s*194
     for(let i=0;i<17;i++){
      const r=i%2?2:6
      for(let k=0;k<3;k++)ring(x,14*i,r-k,k===0?mid:ink,10-k)
     }
     for(let k=0;k<2;k++){
      const X=240+s*(k?83:179),y=k?37:234
      g.cog(X,y,k?35:54,24,ink,mid)
      for(let i=0;i<8;i++)line(X,y,X+cs(i*TAU/8)*30,y+sn(i*TAU/8)*30,mid,2)
      oval(X,y,12,12,ink);ring(X,y,13,mid)
     }
    }
    for(let i=0;i<6;i++){
     const x=i*96
     poly(ink,x-10,300,x*.7+68,235,x*.7+112,235,x+69,300)
     line(x+69,300,x*.7+112,235,fire,2)
    }
    mist(575,0,0,w,h,[light,fire,mid])
   }
  })
 }
 let hallThumb=''

 // 每个阵营保留对应的塔楼、园门、站台、游乐场或街廓轮廓。
 function post(id,fi){
  if(id==='map')return districtMap(fi)
  return memo(id+'-'+fi,150,144,g=>{
   const {w,h,rect,line,poly,rnd,one,star,oval,glow,ring,mist,wash}=g
   const [ink,base,mid,light,fire]=palettes[id],color=hue(factions[fi].color,fire,.31)
   const {sky,moon,hills,town,water,pagoda,rain,bolt,wheel,hall,lights}=studio(g,id)
   sky(74)
   if(id==='silk'){moon(106,45,23,fire);hills(80,23,mid);hills(93,24,base)}
   if(id==='storm'){town(100,.68,.6);bolt(23,0,58,72);bolt(126,2,98,66)}
   if(id==='press'){
    wash(0,144,mid,fire,light)
    for(let i=0;i<34;i++){
     const p=TAU*i/34
     poly(mid+'a1',77,66,77+cs(p)*130,66+sn(p)*130,77+cs(p+.061)*130,66+sn(p+.061)*130)
    }
    moon(78,64,32,fire);town(107,.74,.41)
   }
   if(id==='snow'){
    moon(43,45,19);hills(80,33,mid);town(104,.58,.37)
    for(let i=0;i<15;i++){
     const x=rnd(0,148),y=rnd(55,88)
     poly(base,x,y,x-9,107,x+9,107)
     poly(light,x,y,x-5,y+17,x+3,y+15)
    }
   }
   if(id==='vaulted'){
    for(let j=0;j<30;j++){
     const a=TAU*j/30,b=TAU*(j+1)/30
     poly(one([color,mid,fire,'#4272ad','#723891','#3a966e']),75,68,75+cs(a)*120,68+sn(a)*120,75+cs(b)*120,68+sn(b)*120)
     line(75,68,75+cs(a)*120,68+sn(a)*120,ink,2)
    }
    for(const r of [35,37,56,59,64,65])ring(75,68,r,ink)
    oval(75,68,34,34,fire);ring(75,68,30,mid)
   }
   const Y=99,trim=id==='snow'?light:hue(mid,fire,.34),stone=hue(ink,mid,.39)
   function lamp(x,y,size=7){
    line(x,y,x,Y,ink);rect(x-1,y-1,3,4,ink)
    rect(x,y,1,2,fire);glow(x,y,size,fire,.59,'lighter')
   }
   function portal(x,y,r){
    oval(x,y,r,r,trim);rect(x-r,y,r*2+1,Y-y,trim)
    oval(x,y,r-1,r-1,ink);rect(x-r+1,y,r*2-1,Y-y,ink)
    rect(x-r+2,y+1,2*r-3,Y-y-1,fire);line(x,y,x,Y,base)
    glow(x,y,9,fire,.24,'lighter')
   }
   function tower(x,a,b,spire=0){
    const l=x-a/2,t=Y-b
    rect(l,t,a,b,ink);rect(l+2,t+1,a*.25,b-1,base)
    rect(l+a-3,t+2,2,b-2,stone)
    for(let y=t+7;y<Y-1;y+=5)rect(l+1,y,a-2,1,mid+'4d')
    rect(l-1,t,a+2,2,trim);lights(l+1,t+4,a-1,b-3,4,color)
    rect(l-1,t+2,a+2,1,ink);rect(l,t+3,a,1,stone)
    for(let y=t+6;y<Y-3;y+=10){
     rect(l+1,y,1,3,trim+'89')
     rect(l+a-3,y+1,2,2,fire+'9a')
    }
    if(spire){
     poly(ink,l-1,t,x,t-spire,l+a+1,t)
     poly(stone,l-1,t,x,t-spire,x-a*.11,t)
     line(l-1,t,x,t-spire,trim);line(x,t-spire,l+a,t,stone)
     line(x,t-spire-4,x,t-spire+1,ink);star(x,t-spire-3,fire,1)
     if(spire>11)line(x-a*.22,t-spire*.25,x+a*.34,t-spire*.25,mid+'9c')
    }
   }
   switch(fi){
    case 0:
     for(let i=0;i<6;i++){let a=44+i*8;rect(75-a/2,45+i*9,a,10,ink);rect(76-a/2,47+i*9,a-2,2,color)}
     for(let x of [26,124])tower(x,12,62)
     for(let x=36;x<114;x+=6){rect(x,82,2,3,trim);rect(x,91,2,3,trim)}
     ring(75,62,16,ink);oval(75,62,15,15,base);ring(75,62,12,color);ring(75,62,9,mid)
     star(75,62,fire,5);glow(75,62,14,color,.51,'lighter');portal(75,93,5);break
    case 1:
     for(let x of [43,75,107]){
      let y=x===75?38:57
      tower(x,27,Y-y)
      oval(x,y,13,6,ink);ring(x,y,10,mid,3)
      for(let a of [-7,0,7]){
       rect(x+a-2,y+5,4,Y-y-6,color+'cf');rect(x+a-1,y+5,1,Y-y-8,fire+'a6')
       for(let d=y+9;d<Y;d+=12)rect(x+a-2,d,4,1,ink+'ba')
      }
      glow(x,y+17,17,color,.38,'lighter')
     }break
    case 2:
     tower(45,18,26,9);tower(105,18,26,9);tower(75,30,54,19)
     oval(75,61,15,15,ink);ring(75,61,15,trim);oval(75,61,12,12,fire)
     for(let k=0;k<12;k++){
      const angle=TAU*k/12,r=k%3?10:9
      line(75+cs(angle)*r,61+sn(angle)*r,75+cs(angle)*11,61+sn(angle)*11,base)
     }
     line(75,61,80,53,ink,2);line(75,61,69,57,ink,2)
     rect(75,61,2,2,mid);rect(57,77,37,2,trim);rect(58,79,35,1,ink)
     portal(75,91,4);glow(75,61,26,fire,.19,'lighter');break
    case 3:
     tower(74,95,28);tower(75,34,43)
     for(let x of [40,109]){tower(x,14,60);line(x,43,x,29,ink,2);star(x,29,color,2)}
     rect(49,64,50,6,color)
     for(let x=54;x<100;x+=9)line(x,65,x-4,69,ink,3)
     rect(61,85,28,15,base);for(let y=87;y<99;y+=3)rect(61,y,28,1,trim);break
    case 4:
     for(let i=0;i<4;i++)ring(74,90,54-i,i===3?color:ink,47-i,Math.PI,TAU)
     for(let x=23;x<135;x+=13){line(x,92,74,45,base);line(x,92,x,75,ink,2)}
     poly(ink,21,75,105,75,132,87,21,91);rect(22,78,91,3,color);rect(21,92,112,6,ink)
     for(let x=24;x<99;x+=9)rect(x,78,2,4,base)
     line(22,89,126,86,mid);star(125,86,fire,2);glow(125,86,11,fire,.64,'lighter')
     break
    case 5:
     pagoda(75,Y,49,14,3)
     for(let x of [36,50,100,114]){line(x,83,x,94,ink);oval(x,89,2,3,'#ee6b3c');glow(x,89,8,fire,.52,'lighter')}
     break
    case 6:
     hall(75,Y,3);tower(50,13,41,26);tower(100,13,41,26)
     ring(75,70,7,color);line(75,59,75,85,color);line(68,65,82,65,color)
     portal(75,90,5);break
    case 7:
     for(let j=0;j<8;j++){
      let a=34+6*j,y=38+j*8
      rect(75-a/2,y,a,7,ink);rect(75-a/2-2,y+6,a+4,1,color)
      for(let i=0;i<a-5;i+=5)rect(77-a/2+i,y+1,2,3,fire+'bb')
     }
     for(let x of [64,86])line(x,38,x,99,mid)
     line(75,23,75,39,ink,2);star(75,27,color,3);portal(75,92,4);break
    case 8:
     for(let j=-2;j<=2;j++)tower(75+j*17,15,58-12*Math.abs(j),7)
     break
    case 9:
     tower(52,42,30);tower(95,37,38);tower(109,9,53)
     rect(40,70,64,22,ink);for(let j=0;j<7;j++)rect(43+8*j,73,6,8,fire)
     rect(41,84,64,3,color)
     for(let x of [51,96]){oval(x,94,7,7,ink);ring(x,94,4,mid)}break
    case 10:
     hall(75,Y,4);tower(104,13,45,18);portal(75,91,5)
     for(let i=-1;i<=1;i++)line(64+20*i,78,86+20*i,78,trim)
     break
    case 11:
     wheel(80,64,31)
     for(let x of [33,113])for(let j=0;j<4;j++)poly(j%2?ink:color,x+j*8-16,99,x,66,x+j*8-8,99)
     break
    case 12:
     for(let x of [13,36,55,95,116,136])tower(x,21,rnd(37,66))
     for(let i=0;i<5;i++){let y=39+i*10;line(20,y,71,y+10,ink);line(71,y+10,132,y-5,ink);star(71,y+11,fire,1)}
     break
    case 13:
     for(let i=0;i<7;i++)tower(23+i*17,19,[28,55,36,62,47,35,51][i],i%2?9:0)
   }
   for(let s of [-1,1]){
    const x=75+s*56
    lamp(x,85,11);lamp(x-10*s,92);lamp(x-25*s,95)
    for(let j=0;j<4;j++)rect(x-3+j,97-j,7-2*j,2,ink)
   }
   rect(0,Y,w,47,ink);rect(0,Y,w,1,mid)
   if(id==='silk')water(Y+1)
   else if(id==='press'||id==='storm'){
    for(let i=-9;i<=9;i++)line(75+i*5,Y+1,75+i*17,h,stone)
    for(let y of [104,112,125,143])rect(0,y,w,1,stone)
   }
   if(id==='storm')rain(235)
   if(id==='snow'){
    for(let i=0;i<18;i++)oval(rnd(0,w),rnd(103,124),rnd(8,33),rnd(4,11),one([mid,light,'#f7efdb']))
    mist(285,0,0,w,h,[light,'#ffffff','#e5f4ff'])
   }
   if(id==='press'){
    for(let j=0;j<h;j+=3)rect(0,j,w,1,ink+'48')
    mist(600,0,0,w,h,[ink+'35',light+'44'])
   }
   if(id==='vaulted'){
    for(let d=0;d<6;d++)ring(75,70,67+d,d===1?fire:ink,67+d)
   }
   glow(75,84,24,color,.15,'lighter')
  })
 }
 function hqArt(fi){
  if(!current.hq||current.hq.id==='map')return null
  return post(current.hq.id,Number(fi))
 }

 function artFor(item,i){
  if(!item||!Number.isInteger(i)||i<0)return null
  if(item.kind==='card'){
   const k=visible(item)[i]
   return k?(plate(k)||original(k)):null
  }
  if(i>=factions.length)return null
  if(item.kind==='hq')return post(item.id,i)
  return null
 }
 function picture(src){
  return '<img decoding="async" draggable="false" alt="" src="'+src+'">'
 }
 function preview(item){
  const {id,kind}=item
  let inside='',extra=''
  if(kind==='card'){
   const slots=item.cards.length?visible(item):['T-033','LCB-051','WH-008','LM-003']
   inside=[0,1,2,3].map(n=>{
    const i=Math.floor(n*slots.length/4),key=slots[i]
    return picture((item.cards.length&&plate(key))||(!item.cards.length&&original(key))||CityArt.image('foil'+(103+n)))
   }).join('')
  }else if(kind==='hq'){
   inside=[5,2,11].map(fi=>picture(post(id,fi))).join('')
  }else if(id==='table'){
   extra=' style="background-image:var(--deskTexture)"'
  }else{
   inside=picture(backdrop(id))
   if(kind==='ui'){
    const [ink,base,mid,light,fire]=palettes[id]
    extra=' style="--sample-accent:'+light+';--sample-ink:'+ink+';--sample-rim:'+mid+';--sample-bright:'+fire+'"'
    inside+='<i><b></b><b></b><b></b><b></b></i>'
   }
  }
  return '<span class="skinPreview skinPreview-'+kind+'" aria-hidden="true"'+extra+'>'+inside+'</span>'
 }
 function apply(){
  current.alts=new Set(items.filter(i=>i.kind==='card'&&Vault.equipped(i)).flatMap(i=>i.cards))
  for(const kind of ['ui','field','card','hq']){
   const item=Vault.active(kind)||defaultItem(kind)
   const prop='data-skin-'+kind
   current[kind]=item
   if(item===defaultItem(kind)||item.id===defaultItem(kind).id)document.body.removeAttribute(prop)
   else document.body.setAttribute(prop,item.id)
  }
  const {style}=document.body
  const [ink,base,mid,accent,warm]=palettes[current.ui.id]
  for(const [k,v] of Object.entries({ink,base,mid,accent,warm}))style.setProperty('--skin-'+k,v)
  for(const kind of ['ui','field']){
   const name='--skin-'+kind
   if(current[kind].id===defaultItem(kind).id)style.removeProperty(name)
   else style.setProperty(name,'url("'+backdrop(current[kind].id)+'")')
  }
 }
 const ownedThemes=()=>items.filter(i=>i.kind==='ui'&&Vault.owned(i))
 // 提示仍保留的音乐滑条数值与当前静音状态之间的关系。
 function muteNotice(){
  const panel=document.querySelector('#dialog.pmSettings')
  if(!panel)return
  const warn=panel.querySelector('#musicWarn'),main=panel.querySelector('#volume'),music=panel.querySelector('#musicVolume')
  if(!warn||!main||!music)return
  let note=panel.querySelector('.musicMuteNote')
  if(+main.value>0&&+music.value>0){note?.remove();return}
  if(!note){
   note=document.createElement('p')
   note.className='musicMuteNote'
   note.setAttribute('role','status')
   warn.after(note)
  }
  const text=+main.value===0?'主音量为 0，音乐和音效均已静音。':'音乐为 0，战斗音乐和试听均已静音。'
  if(note.textContent!==text)note.textContent=text
 }
 document.addEventListener('input',e=>{
  if(e.target.matches('#dialog.pmSettings :is(#volume,#musicVolume)'))muteNotice()
 })
 function chooser(){
  queueMicrotask(muteNotice)
  const group=ownedThemes()
  const pos=Math.max(0,group.findIndex(i=>i.id===current.ui?.id)),item=group[pos]||defaultItem('ui')
  const action=(by,name,icon)=>'<button type="button" aria-label="'+name+'" title="'+name+'" data-theme-step="'+by+'">'+ico(icon,23)+'</button>'
  return '<div class="skinChooser" role="group" aria-label="切换已拥有的界面主题">'+action(-1,'上一套主题','left')+
   preview(item)+'<span class="skinChoiceText" aria-live="polite"><small>界面主题 <em>'+(pos+1)+' / '+group.length+'</em></small><strong>'+item.name+'</strong></span>'+
   action(1,'下一套主题','right')+'</div>'
 }
 function changeTheme(button,delta){
  const group=ownedThemes(),pos=group.findIndex(i=>i.id===current.ui?.id)
  const panel=button.closest('.skinChooser')
  if(!panel||!group.length||!Vault.equip(group[(pos+delta+group.length)%group.length]))return
  const keyboard=document.activeElement===button
  panel.outerHTML=chooser()
  if(keyboard)document.querySelector('.skinChooser [data-theme-step="'+delta+'"]')?.focus({preventScroll:true})
 }
 document.addEventListener('click',e=>{
  const button=e.target.closest('.skinChooser [data-theme-step]')
  if(button)changeTheme(button,Number(button.dataset.themeStep))
 })
 document.addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return
  const button=e.target.closest('.skinChooser [data-theme-step]')
  if(button){e.preventDefault();changeTheme(button,e.key==='ArrowLeft'?-1:1)}
 })
 return {items,preview,apply,cardArt,hqArt,chooser,artFor,visible,isFoil}
})()
