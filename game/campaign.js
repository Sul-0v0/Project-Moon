// 每关的三张招牌牌先入组，其余沿用正式构筑器。对手同样遵守 50 张和联盟上限。
const Campaign=(()=>{
 const scenes=['B-070','K-018','W-082','V-014','T-055','N-082','L-081','NEST-070','H-085','WH-006','LM-035','LCB-051','R-070','LIB-064']
 const stages=[
  ['后巷疾行',[12,8,13],0,[4,17,9],'留一张低费单位抢前线，别让迅捷单位直冲总部。',100,30],
  ['检查站',[1,13,4],1,[12,5,22],'警备员会伏击。先用指令清除，再进攻守护目标。',105,30],
  ['跃迁列车',[4,12,9],0,[1,7,12],'留出支援位。被迫撤退的单位还可以再度登场。',110,35],
  ['弹药压制',[8,12,6],1,[1,7,16],'拇指士兵阵亡后会补充弹药，优先处理增伤的副头目。',115,35],
  ['时轨钟楼',[2,9,0],1,[41,1,25],'被束缚的单位仍可回击。分散火力，避免只靠一名主攻手。',120,40],
  ['终结仪式',[6,8,2],1,[15,2,60],'留意束缚后的群体伤害。分批部署，别让整条阵线一起倒下。',125,40],
  ['收容设施',[0,3,4],2,[66,18,67],'薄暝兼有重甲与伏击。保留抑制，赶在失乐园强化全队前破阵。',145,50],
  ['大湖港船',[13,1,2],0,[73,71,75],'港船有重甲。用抑制或不受重甲影响的技能打开缺口。',135,45],
  ['大观园',[5,8,3],0,[81,17,77],'先解协力单位，趁仙皇虫强化全队前抢占前线。',140,50],
  ['荒芜狂猎',[10,7,8],0,[70,9,90],'沉沦会削弱攻击。让带沉沦的单位先撤退，避开雷光的亡语。',145,50],
  ['永恒庆典',[11,1,6],1,[69,72,66],'再生可突破原始血量。集中攻击，别留给游行队伍恢复的机会。',150,55],
  ['金枝回收',[9,3,2],0,[1,21,34],'留出应付震颤的行动点，尽早拆掉巴士与先遣组的协力。',155,55],
  ['第四集团军',[3,4,12],1,[63,1,38],'拆散协力组合。驯鹿队长在回合结束时能打出额外伤害。',165,60],
  ['图书馆接待',[7,10,3],2,[95,25,40],'先用低费行动试探反制。终曲会持续伤害全队，留一张解牌。',180,70]
 ].map(([name,fs,style,picks,tip,first,again],i)=>{
  const main=factions[fs[0]],tier=i<3?0:i<6?1:i<12?2:3
  return {i,name,fs,style,tip,first,again,tier,way:main.ways[style],
   keys:picks.map(n=>main.mark+'-'+String(n).padStart(3,'0'))}
 })
 const N=stages.length,ratings=['入门','进阶','精锐','终局']
 function rival(i,rand=Math.random){
  const s=stages[i]
  const core=s.keys.flatMap(k=>Array(Math.min(cards[k].limit,1+Math.floor(i/6))).fill(k))
  return build(s.fs,s.style,core,rand)
 }
 function choose(v,g){
  const {tier}=stages[g.campaign.i]
  // 入门只规划低费牌，进阶评估整手，精锐在总部受威胁时推演下一步，终局全程推演。
  if(!tier){
   const own=v.p[1],hand=own.hand.slice().filter(h=>cards[h.key].type!=='反制')
   hand.sort((a,b)=>cards[a.key].cost-cards[b.key].cost)
   const candidate=hand.filter(h=>cards[h.key].cost<=own.ap)
   const cut={...own,hand:candidate.slice(0,2)}
   return think({...v,p:[v.p[0],cut]},1,0)
  }
  return think(v,1,tier===3||tier===2&&hq(v,1).hp<=10?1:0)
 }
 let selected=0
 const isStage=i=>Number.isInteger(i)&&i>=0&&i<N
 const allowed=d=>!!d&&!validate(d)
 function validRun(r){
  if(!r||!isStage(r.i)||typeof r.id!=='string'||!r.id||!allowed(r.deck))return false
  try{
   const s=r.truth
   return ['swap','play'].includes(s.phase)&&[0,1].includes(s.active)&&s.p.length===2&&
    s.p[0].fs.every((fi,j)=>fi===r.deck.fs[j])&&
    s.p.every(p=>p.fs.length===3&&p.fs.every(i=>factions[i])&&p.back.some(u=>u.hq)&&p.hand.every(h=>cards[h.key])&&p.deck.every(k=>cards[k]))&&
    s.p[1].fs.every((f,j)=>f===stages[r.i].fs[j])&&units(s,0).concat(units(s,1)).every(u=>cards[u.key])&&
    Array.isArray(s.log)&&s.queue.length===0&&Array.isArray(r.history)
  }catch{return false}
 }
 // 在首次访问时迁移，旧版存档中的常规卡组和资产保持不变。
 let checked
 function progress(){
  if(checked&&checked===db.campaign)return checked
  const old=db.campaign||{},wins=stages.map((_,i)=>Number.isSafeInteger(old.wins?.[i])&&old.wins[i]>0?old.wins[i]:0)
  const active=validRun(old.active)&&old.active.i<=cleared({wins})&&old.active.id!==old.receipt?.id?old.active:null
  return checked=db.campaign={wins,active,deck:typeof old.deck==='string'?old.deck:'',receipt:old.receipt||null}
 }
 const canResume=()=>!!progress().active
 const cleared=p=>{const locked=p.wins.findIndex(n=>!n);return locked===-1?N:locked}
 const next=p=>p.active?.i??Math.min(N-1,cleared(p))
 const pickDeck=p=>[getD(p.deck),current(),...db.decks].find(allowed)
 const amount=(p,s)=>p.wins[s.i]?s.again:s.first
 function start(i,d){
  const p=progress()
  if(!isStage(i)||i>cleared(p))return toast('请先通过上一关')
  if(!allowed(d))return pick()
  const ai=rival(i),truth=newGame([d,ai],i<3?{first:0}:{})
  act(truth,1,swapAI(view(truth,1),1))
  db.current=p.deck=d.uid
  p.active={id:uid(),i,deck:{uid:d.uid,name:d.name,fs:d.fs.slice(),ids:d.ids.slice()},truth,history:[]}
  save()
  resume(p.active)
 }
 function resume(r){
  const s=stages[r.i]
  enterBattle({truth:r.truth,state:view(r.truth,0),seat:0,online:false,deck:r.deck.uid,
   names:['我方','AI · '+factions[s.fs[0]].name],theme:s.way,history:r.history,
   campaign:{id:r.id,i:r.i,label:'闯关 '+num(r.i+1)}})
  if(r.truth.phase==='play'&&r.truth.active===1)scheduleAI()
 }
 function record(g){
  if(!g?.campaign||g.online||g.seat!==0)return
  const p=progress(),r=p.active,t=g.truth
  // 同一场的点击、动画结束和重复查看结算共用一张回执。只有仍在进行的对局能改金币。
  if(!r||g.campaign.id!==r.id||g.campaign.i!==r.i)return
  if(t.phase!=='over'){r.truth=t;r.history=g.history;save();return}
  const i=r.i,s=stages[i],win=t.winner===0,reward=win?amount(p,s):0
  p.receipt={id:r.id,i,first:win&&!p.wins[i],reward}
  p.active=null
  if(win){p.wins[i]++;db.coins+=reward}
  save()
 }
 function back(g){
  const p=progress(),i=g.campaign.i
  open(p.receipt?.id===g.campaign.id&&p.receipt.first?Math.min(i+1,N-1):i)
 }
 function quit(g){
  if(g.presenting)finishResolution()
  if(g.truth.phase==='over')return result(g)
  clearTimeout(g.aiTimer)
  modal('暂停闯关',`<p class="asktext">第 ${num(g.campaign.i+1)} 关 · ${stages[g.campaign.i].name}。保存后可从这一步继续，认输将放弃本局奖励。</p>
   <div class="actionline cpActions">${btn('认输','cpGiveUp','','flag','warn')}${btn('继续战斗','dismiss')}${btn('保存离开','cpPark','','save','primary')}</div>`,'CAMPAIGN',()=>{if(game===g)scheduleAI()},'small')
 }
 function result(g){
  record(g)
  const p=progress(),i=g.campaign.i,t=g.truth,win=t.winner===0,r=p.receipt?.id===g.campaign.id?p.receipt:null
  const final=i===N-1,pass=win&&!final
  fx(win?'win':'lose')
  const title=win?final?'全线通关':r?.first?'首次通关':'重玩胜利':t.winner<0?'平局':'挑战失败'
  const text=win?pass?'下一关 · '+stages[i+1].name:'已通过全部 14 关，可回到地图重玩。':'没有获得金币，重试不消耗资源。'
  modal('闯关结算',`<div class="cpEnd ${win?'win':''}"><div>第 ${num(i+1)} 关　/　${stages[i].name}</div>
   <h1>${title}</h1><p>${esc(t.reason)} · ${t.turn} 回合</p>
   ${win&&r?'<div class="cpEarn">'+coin()+' +'+r.reward+'<small>现有 '+balance()+' 金币</small></div>':''}
   <p>${text}</p></div><div class="actionline cpActions">${btn('战斗记录','showLog','','log')}${btn('关卡地图','leaveBattle','','flag')}${btn(pass?'下一关':win?'重玩本关':'重试本关','cpAgain',pass?i+1:i,'go','primary')}</div>`,'CAMPAIGN',null,'finish')
 }

 // 站牌和路线使用同一套百分比坐标。原生像素图在两条线路间复用，窗口缩放无需重绘。
 const pos=[[11,65],[34,75],[58,61],[86,69],[81,28],[49,37],[19,23]]
 const W=560,H=334
 const cache=[]
 function skyline(part){
  if(cache[part])return cache[part]
  const g=pixels(W,H,5391+part*892),{rect,poly,line,pt,oval,ring,glow,one,rnd,rand,star,wash}=g
  const dark='#101119',plum=part?'#251e40':'#402a35',sky=part?'#9dd7ef':'#ffcd87'
  const light=part?'#96bcf3':'#ffa858',roof=part?'#75649d':'#98604b',obsidian='#0d0d14'
  wash(0,H,...(part?['#0d162a','#2c436a','#775589','#294760','#0f1421']:['#312131','#995643','#e69553','#8d5a48','#251624']))
  const moon=part?360:335
  glow(moon,58,117,sky,.47,'lighter')
  oval(moon,58,29,29,sky)
  ring(moon,58,34,sky+'70')
  if(part)oval(moon-6,54,26,26,'#49547a')
  for(let k=0;k<(part?96:28);k++)star(rnd(0,W),rnd(0,92),one([sky+'a0',sky+'55',sky+'aa']),k%11?0:1)
  for(let k=0;k<48;k++){
   const x=rnd(-75,W),y=rnd(4,83),w=rnd(6,80),shade=one([plum+'74',roof+'88',sky+'42'])
   rect(x,y,w,rnd(1,3),shade);rect(x+w*.19,y-2,w*.6,2,shade)
  }
  function tower(x,y,w,bottom,ink,edge,lights,step=5){
   rect(x,y,w,bottom-y,ink)
   rect(x+w-3,y+2,3,bottom-y-2,edge+'6a')
   rect(x-1,y,w+2,1,edge)
   rect(x+2,y-3,w*.46,3,ink)
   if(rand()>.55){line(x+3,y-9,x+3,y,ink);pt(x+3,y-9,light)}
   for(let j=y+4;j<bottom-2;j+=step){
    if((j-y)%31===0)rect(x-1,j,w+2,2,dark)
    for(let i=x+2;i<x+w-3;i+=4)if(rand()>.47)rect(i,j,rnd(1,2),2,one(lights))
   }
  }
  const rows=[[41,106,plum+'66',roof+'82'],[66,123,plum+'ab',plum],[96,157,plum,dark]]
  for(const [a,b,ink,edge] of rows)for(let x=-4;x<W;){
   const w=rnd(6,21)
   tower(x,rnd(a,b)+Math.round(18*sn(x*.032)),w,220,ink,edge,[sky+'53',light+'72',ink+''],6)
   x+=w+rnd(-3,3)
  }
  // 远景的跨城高架与塔尖。
  for(let x=0;x<W;x+=56){
   ring(x+26,169,28,dark,39,Math.PI,TAU)
   rect(x-2,135,4,64,dark)
   for(let i=x;i<x+56;i+=7)rect(i,128,1,5,plum)
  }
  rect(0,132,W,4,dark);rect(0,128,W,1,plum);rect(0,131,W,1,light)
  const x=part?87:220
  tower(x,70,24,185,dark,roof,[light+'55',light])
  poly(dark,x-4,72,x+12,39,x+27,72)
  rect(x+11,28,2,22,dark);star(x+12,28,sky,2)
  if(!part){
   oval(x+12,84,9,9,sky);ring(x+12,84,8,plum)
   line(x+12,84,x+16,82,plum);line(x+12,84,x+9,78,plum)
  }else{
   for(let f of [-8,29]){rect(x+f,83,6,88,dark);poly(dark,x+f-2,84,x+f+3,59,x+f+8,84)}
   for(let f of [6,11,16])rect(x+f,77,2,19,sky)
  }
  // 黄昏的烟囱和夜色中的游乐园分属两张地图。
  if(part){
   const x=346,y=112,r=51
   for(let off of [-2,0,3])ring(x,y,r+off,off?plum:'#e99ed4')
   for(let n=0;n<18;n++){
    const a=n*TAU/18,i=x+r*cs(a),j=y+r*sn(a)
    line(x,y,i,j,plum);rect(i-3,j,6,5,dark);rect(i-2,j+1,4,2,'#ffbaa4')
   }
   line(x,y,x-20,168,dark,3);line(x,y,x+20,168,dark,3);oval(x,y,5,5,sky)
  }else{
   for(let b of [125,147,483,505]){
    const t=rnd(79,110)
    for(let j=1;j<12;j++)oval(b+j*5,t-j*3,3+j,j/2,plum+'86')
    rect(b-4,t,9,174-t,plum);rect(b-4,t,2,174-t,roof)
    rect(b-6,t,13,3,dark);rect(b-3,t-1,7,1,sky)
    for(let j=t+5;j<156;j+=14)rect(b-4,j,9,4,dark)
   }
  }
  for(let b=-14;b<W;){
   const w=rnd(12,35)
   tower(b,rnd(124,177),w,200,dark,roof,[light+'83',light,sky+'6f',plum])
   b+=w+rnd(-2,5)
  }
  // 水面、沿岸的栈桥和前景屋顶。
  wash(193,334,...(part?['#122238','#34456c','#15172d']:['#463036','#905643','#211b29']))
  for(let j=0;j<80;j++){
   const x=rnd(0,W),t=one([sky+'58',light+'51',plum+'97',sky+'92'])
   for(let k=0;k<rnd(7,21);k++)rect(x+rnd(-4,4),194+rnd(0,74),rnd(1,8),1,t)
  }
  for(let b=-3;b<W;b+=12)rect(b,190,2,9,dark)
  rect(0,190,W,3,obsidian)
  for(let j=0;j<5;j++){
   const x=rnd(30,530),y=rnd(207,256)
   poly(dark,x,y,x+26,y,x+20,y+5,x+6,y+5);rect(x+7,y-5,9,5,dark);rect(x+11,y-9,1,6,dark)
   rect(x+9,y-4,4,2,sky);line(x+26,y+2,x+41,y+2,sky+'6f')
  }
  for(let x=-24;x<W;){
   const w=rnd(18,43),y=rnd(227,297)-Math.round(60*Math.abs(x-W/2)/W)
   tower(x,y,w,H,obsidian,roof,[sky+'ae',light,plum,'#573931'],7)
   if(rand()>.4)rect(x+4,y+7,4,18,light+'ac')
   x+=w+rnd(-1,5)
  }
  for(const x of [12,29,483,534]){
   const y=rnd(192,262)
   rect(x,y,3,H-y,obsidian);rect(x-6,y+2,15,2,dark)
   for(let n=0;n<2;n++)for(let j=Math.max(0,x-116);j<Math.min(W,x+125);j++)pt(j,y+5+n*3+13*Math.sin((j-x)*Math.PI/127),dark)
  }
  for(let i=0;i<670;i++)pt(rnd(0,W),rnd(0,H),one(['#f5d69927','#12092155']))
  rect(0,0,W,H,part?'#0a0b1714':'#0a0b1724')
  cache[part]=g.canvas.toDataURL()
  return cache[part]
 }
 function train(part){
  const key='train'+part
  if(cache[key])return cache[key]
  const {canvas,rect,line,poly}=pixels(99,12)
  const rail=part?'#a7c9e7':'#dd9765',windows=part?'#bcf5ff':'#ffcf83',ink='#241d2b'
  for(let x=1;x<88;x+=30){
   rect(x,2,29,8,ink);rect(x,1,29,1,rail);rect(x,8,29,1,rail)
   rect(x+4,10,4,2,ink);rect(x+21,10,4,2,ink)
   for(let j=2;j<28;j+=4)rect(x+j,4,3,2,windows)
  }
  poly(ink,90,2,96,7,96,10,90,10)
  line(89,1,95,7,rail);rect(95,8,3,1,'#ffec9b')
  return cache[key]=canvas.toDataURL()
 }
 function track(part,n){
  const key='track'+part+'-'+clamp(n-part*7,0,6)
  if(cache[key])return cache[key]
  const g=pixels(W,H,4),{line,rect}=g
  const points=pos.map(([x,y])=>[Math.round(x*W/100),Math.round(y*H/100)])
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[u,v]=points[i],done=n>=part*7+i
   const bend=x+Math.round((u-x)*.54)
   const p=i===4?[[x,y],[x+17,y-15],[x+17,v+18],[u,v]]:[[x,y],[bend,y],[u,v]]
   for(let j=1;j<p.length;j++){
    const [a,b]=p[j-1],[c,d]=p[j]
    line(a-2,b-2,c-2,d-2,'#100e15',5)
    line(a-1,b-1,c-1,d-1,done?'#b47439':'#48434b',3)
    line(a,b,c,d,done?'#ffe4a0':'#a09a98')
    const ticks=Math.round(Math.hypot(c-a,d-b)/8)
    for(let k=0;k<ticks;k++)rect(a+(c-a)*k/ticks-1,b+(d-b)*k/ticks-1,3,3,done?'#fff1b5':'#908584')
   }
  }
  return cache[key]=g.canvas.toDataURL()
 }

 const coin=()=>'<i class="cpCoin" aria-hidden="true"></i>'
 const balance=()=>db.coins.toLocaleString('zh-CN')
 const place=i=>'第 '+num(i+1)+' 关'
 function entry(){
  const p=progress(),done=cleared(p),i=next(p),s=stages[i],all=done===N
  return `<button type="button" class="cpBanner" ${actAttr('campaign')} style="--cpCity:url(${skyline(i>=7?1:0)})">
   <span class="cpChapterNote">${i>=7?'下篇 · 星夜':'上篇 · 烟霭'}<i></i>${place(i)}　${s.name}</span>
   <span class="cpFlag">${ico('flag')}</span><span class="cpTitle"><b>闯关模式</b><small>${p.active?'对局已保存 · '+place(i):all?'全线通关 · 任选关卡重玩':'都市巡行 · 已通关 '+done+' / '+N}</small></span>
   <span class="cpBannerPrize">${coin()} ${p.wins[i]?'再胜':'首通'} +${amount(p,s)}</span>
   <span class="cpGo">${p.active?'继续闯关':done?'查看路线':'进入闯关'}${ico('go')}</span></button>`
 }
 function station(j,part,n,p){
  const [x,y]=pos[j],i=part*7+j,s=stages[i],locked=i>n,complete=!!p.wins[i],now=p.active?.i===i
  const status=now?'进行中':locked?'未解锁':complete?'已通关':'可挑战'
  return `<button type="button" ${actAttr('cpStation',i)} class="cpStop${locked?' locked':''}${complete?' done':''}${now?' savedRun':''}" style="left:${x}%;top:${y}%"
   aria-label="${place(i)}，${s.name}，${status}" aria-pressed="${selected===i}" title="${status}">
   <b>${num(i+1)}</b><small>${s.name}</small>${complete||now?'<i>'+ico(now?'save':'check')+'</i>':''}</button>`
 }
 function open(i){
  const p=progress(),done=cleared(p)
  selected=isStage(i)?i:next(p)
  const s=stages[selected],part=Math.floor(selected/7),d=pickDeck(p),r=p.active
  const pending=r?.i===selected,locked=selected>done,won=p.wins[selected],f=factions[s.fs[0]],focus=document.activeElement
  const wasNode=focus?.dataset?.act==='cpStation'
  const tab=(j,title)=>`<button type="button" class="cpTab" ${actAttr('cpChapter',j)} aria-pressed="${j===part}">${title}<span>${clamp(done-j*7,0,7)} / 7</span></button>`
  const artwork=k=>`<img draggable="false" src="${illustration(cards[k])}" alt="">`
  const selectedDeck=pending?r.deck:d
  const phase=pending?(r.truth.phase==='swap'?'起手换牌':'第 '+r.truth.turn+' 回合'):''
  const action=pending?'继续战斗':!d?'快速组牌并挑战':won?'重玩本关':'开始挑战'
  if(screen!=='campaign')setPage('campaign')
  else dismiss()
  app.innerHTML=pageHeader('闯关模式','都市巡行','duel',`<button class="cpWallet" title="打开藏品商店" ${actAttr('vault','shop')}>${coin()}${balance()}<small>金币</small></button>`)+`
  <div class="cpLayout">
   <section class="cpAtlas">
    <div class="cpTabs">${tab(0,'上篇 · 烟霭')}${tab(1,'下篇 · 星夜')}</div>
    <div class="cpMap" aria-label="都市路线图">
     <img draggable="false" src="${skyline(part)}" alt="">
     <div class="cpHighway" aria-hidden="true"><img draggable="false" src="${train(part)}" alt=""></div>
     <img draggable="false" src="${track(part,done)}" alt="">
     ${pos.map((_,j)=>station(j,part,done,p)).join('')}
    </div>
    <div class="cpBelow">
     <span>通关 <b>${num(done)}</b> / ${N}</span>
     <span class="cpTicks">${stages.map((_,i)=>'<i class="'+(p.wins[i]?'filled':i===done?'next':'')+'"></i>').join('')}</span>
     ${r&&r.i!==selected?btn('回到暂存关卡','cpStation',r.i,'save','sm'):btn(done===N?'终点':'当前关卡','cpStation',Math.min(done,N-1),'target','sm')}
    </div>
   </section>
   <aside class="cpFile" style="--cpAccent:${lightFi(f.idx)}">
    <header class="cpFileTop">
     <div class="cpFigure">${artwork(scenes[selected])}</div>
     <div><span>${place(selected)} <em>·</em> ${ratings[s.tier]}</span><h2>${s.name}</h2>
      <p>${pending?'已暂存 · '+phase:locked?'通过第 '+num(selected)+' 关后解锁':won?'已通关 '+won+' 次':'待挑战'}</p>
     </div>
    </header>
    <div class="cpIntel">
     <div class="cpFormation"><strong>${f.name}</strong><span>${s.way}</span></div>
     <p class="cpAlliance">联盟　${s.fs.slice(1).map(fi=>factions[fi].name).join(' · ')}</p>
     <div class="cpPicks">${s.keys.map(k=>`<button type="button" ${actAttr('inspect',k)} aria-label="查看${cards[k].name}" title="${cards[k].name}">${artwork(k)}<span>${cards[k].name}</span></button>`).join('')}</div>
     <p class="cpTip">${s.tip}</p>
    </div>
    <div class="cpPay"><span>${coin()}${won?'重玩通关':'首次通关'} <strong>+${amount(p,s)}</strong></span><small>${won?'首通 +'+s.first+' 已领取':'重玩 +'+s.again}</small></div>
    <button class="cpDeck" ${actAttr('cpDeck')} type="button">${ico('decks')}<span><small>${pending?'暂存卡组':'出战卡组'}</small><b>${esc(selectedDeck?.name||'尚未构筑')}</b></span><em>${pending?'重新挑战':selectedDeck?'更换':'自行构筑'}</em>${ico('right')}</button>
    <div class="cpAction">${locked?btn('前往第 '+num(done+1)+' 关','cpStation',done,'go','big'):btn(action,'cpPlay',selected,pending?'go':'cross','primary big')}</div>
   </aside>
  </div>
  ${!canStore?'<p class="red">当前浏览器无法保存，关闭页面会失去进度。</p>':''}`
  if(wasNode)app.querySelector('.cpStop[aria-pressed=true]')?.focus({preventScroll:true})
 }
 function pick(){
  const p=progress(),d=pickDeck(p),pending=p.active?.i===selected
  const list=db.decks.filter(allowed).map(t=>`<button class="cpOption" type="button" ${actAttr('cpPick',t.uid)} aria-pressed="${t.uid===d?.uid}">
   <img alt="" src="${illustration(cards[t.ids[0]])}"><span><b>${esc(t.name)}</b><small>${t.fs.map(fi=>factions[fi].name).join(' · ')}</small></span>
   ${ico(t.uid===d?.uid?'check':'right')}</button>`).join('')
  modal(pending?'选择卡组重新挑战':'选择出战卡组',`${pending?'<p class="asktext">重新挑战将替换当前暂存。已获得的金币和已通关的进度不受影响。</p>':''}
   <div class="cpOptions">${list||'<p>请先保存一套 50 张的合法卡组。</p>'}</div>
   <div class="actionline">${btn('关闭','dismiss')}${btn('添加卡组','buildForDuel','','plus','primary')}</div>`,'50 CARDS',null,'small')
 }
 function fresh(d){
  const p=progress(),i=selected
  if(!allowed(d))return pick()
  if(i>cleared(p))return toast('请先通过上一关')
  if(!p.active)return start(i,d)
  agree('重新开始挑战','将替换第 '+num(p.active.i+1)+' 关的暂存对局，已通关记录保留。确定使用「'+esc(d.name)+'」开始第 '+num(i+1)+' 关吗？',()=>start(i,d),'开始挑战')
 }
 Object.assign(actMap,{
  campaign:()=>open(),
  cpChapter(v){
   const p=progress(),base=+v*7
   open(clamp(next(p),base,base+6))
  },
  cpStation:v=>open(+v),
  cpDeck:pick,
  cpPick(id){
   const p=progress(),d=getD(id)
   if(!allowed(d))return toast('请选择合法卡组')
   if(p.active?.i===selected)return fresh(d)
   p.deck=d.uid;save();open(selected)
  },
  cpPlay(v){
   const p=progress()
   if(screen!=='campaign'||selected!==+v||selected>cleared(p))return
   if(p.active?.i===selected)return resume(p.active)
   fresh(pickDeck(p)||starterDeck())
  },
  cpAgain(v){
   if(!game?.campaign||game.truth.phase!=='over')return
   leaveBattle()
   if(selected!==+v)open(+v)
   fresh(pickDeck(progress()))
  },
  cpPark(){if(!game?.campaign)return;record(game);leaveBattle()},
  cpGiveUp(){if(!game?.campaign)return;dismiss();clearTimeout(game.aiTimer);sendMove({kind:'concede'})}
 })
 return {entry,choose,record,back,quit,result,canResume}
})()
