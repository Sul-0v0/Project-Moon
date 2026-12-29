// 只读取公开画面。用牌面的动作语义和每张牌的固定种子编排效果，沿用回放的同一时间轴。
const CardFX=(()=>{
 const families={
  cut:['刃','slash','#ff9563','M-40 31 Q-12 -16 44 -37 L-15 8 7 3Z'],
  clock:['刻','tick','#ffce5c','M0-40V-30M0-26V0L17 12M-29 27l5-5M29-27l-5 5'],
  frost:['寂','glass','#7eeafd','M0-44 4-9 18 2 1 41-6 8-16-5Z'],
  bloom:['愈','pulse','#91fcd2','M0-43 Q24-25 0-3 Q-24-25 0-43Z'],
  chain:['缚','chain','#df99ff','M-4-36q-11 11 0 21t8 21M4-22Q16-33 4-44T-4-65'],
  ember:['灼','fire','#ff7645','M2 0 Q-12-14 3-42 Q0-29 10-23 Q17-14 2 0Z'],
  guard:['垒','guard','#99beff','M0-40 19-28 16-9 0 2-16-9-19-28Z'],
  shot:['铳','shot','#ffda7c','M-4-44H4L2-16 0-9-2-16ZM0-8V2'],
  book:['页','leaf','#e2acff','M-9-42 5-39 11-32 7-17-13-22ZM-5-35 5-32M-6-30 4-27'],
  storm:['雷','shock','#cfb0ff','M0-48 -9-21 1-24 -6 4 12-32 3-29Z'],
  thorn:['血','gash','#ff5175','M0-46 6-22 17-28 5-15 0 2-5-15-17-28-6-22Z'],
  wing:['翼','wind','#ffe4a0','M0-40Q26-42 0-2Q7-24 0-40ZM0-2 4-19'],
  void:['隙','warp','#7bceff','M3-43 Q28-14-8 0 Q3-7-9-32 Z'],
  seal:['令','seal','#ffdca5','M-10-37h20v20h-20zM0-43v32m-5-17h10']
 }
 const nameThemes=[
  ['clock',/钟|时间|时刻|刻度|协议|时轨|征收|延长|停摆|分针/],['thorn',/血|蔷薇|旋转木马|宴|棘|猎犬/],
  ['ember',/火|焰|熔|灼|燎|炎|燃|烧|净化/],['storm',/雷|电|精神|震地|震源|引爆|冲击/],
  ['book',/书|页|司书|收录|禁阅|终曲|编目|接待/],['bloom',/泪|药|治疗|再生|安瓿|恢复|绽放|回生/],
  ['shot',/铳|枪|弹|猎手|重炮|射手|兔子/],['void',/镜界|空间|扭曲场|次元|超速|折跃|深渊|虚无|螺旋/],
  ['wing',/翼|失乐园|天堂|天启|使徒|降临|白夜|巡游/],['guard',/守护|盾|甲|犀牛|墙|城|卫队/],
  ['cut',/剑|刀|斩|刃|长矛|割|钢|处刑/],['chain',/链|锁|锤|钉|束|缄/],
  ['frost',/苍白|白色|雾|夜|荒原|沉沦|梦魇|噤默|薄暝|丧钟/],['seal',/指挥|命令|指令|终结|印|仪式|调律|审判/]
 ]
 const cache=new Map()
 function style(c){
  if(cache.has(c.id))return cache.get(c.id)
  const seed=hash(c.id+'@'+c.name),r=rng(seed),ops=c.abilities.flatMap(a=>a.steps.map(o=>a.mode+o.k))
  let theme
  if(!c.unit){
   const test=expr=>ops.some(k=>expr.test(k))
   theme=test(/.Z$/)?'cut':test(/.L$/)?'void':test(/.[TE]$/)?'storm':test(/.[BCU]$/)?'chain':test(/.S$/)?'frost':test(/.[IOAG]$/)?'guard':
    test(/[^d][HRN]$/)?'bloom':test(/d[PM]/)?'clock':test(/dD/)?'book':test(/[gb][DX]/)?'ember':test(/[ekjxrz][DX]/)?'shot':test(/.[QFJ]$/)?'wing':null
  }
  theme||=nameThemes.find(([k,re])=>re.test(c.name))?.[0]||(['guard','bloom','clock','shot','void','cut','chain','book','seal','storm','frost','thorn','wing','guard'][c.fi])
  const [mark,sound,color,shape]=families[theme]
  const s={mark,sound,shape,theme,seed,angle:~~(r()*350),spokes:4+~~(r()*7),orbit:1+~~(r()*4),tint:hue(color,c.accent,.23),pitch:.76+r()*.54}
  cache.set(c.id,s);return s
 }
 function seal(look){
  const {spokes:n,shape,angle,orbit}=look
  const rays=Array.from({length:n},(_,i)=>`<path transform="rotate(${i*360/n})" d="${shape}"/>`).join('')
  const bands=Array.from({length:orbit},(_,i)=>`<circle r="${26+6*i}" stroke-dasharray="${7+i*5} ${3+i*2}"/>`).join('')
  return `<svg aria-hidden="true" viewBox="-54 -54 108 108"><g transform="rotate(${angle})">${bands}<g class="fxGlyphs">${rays}</g></g></svg>`
 }
 function pulse(r,c,p,at,len,kind='cast'){
  if(!c||!p)return
  const look=style(c),rare=c.rank===3,kill=kind==='kill'
  cue(r,at,look.sound,(rare?.83:.53)*(kill?.89:1),look.pitch*(kill?.78:1),p)
  if(!rare||r.quiet)return
  const n=putLayer(r,'fxSigil '+look.theme+' '+kind,p.x,p.y,seal(look))
  n.style.setProperty('--burst',look.tint)
  n.style.width=clamp(p.w*(kind==='cast'?2.25:1.85),96,kind==='cast'?innerWidth*.86:345)+'px'
  const sign=look.seed%2===1?1:-1
  motion(r,n,[{opacity:0,scale:.25,rotate:(-45*sign)+'deg'},{opacity:.95,scale:1.15,rotate:'0deg',offset:.22},{opacity:.79,scale:1,offset:.6},{opacity:0,scale:1.3,rotate:(71*sign)+'deg'}],len,at,'ease-out')
  const rnd=rng(look.seed)
  for(let i=0;i<look.spokes+3;i++){
   const a=i*TAU/(look.spokes+3),d=p.w*(.46+rnd()*.57),el=putLayer(r,'fxNeedle '+look.theme,p.x,p.y)
   el.style.background=look.tint
   const tx=Math.round(cs(a)*d),ty=Math.round(sn(a)*d)
   const frame=t=>'translate('+tx*t+'px,'+ty*t+'px) rotate('+(a*180/Math.PI)+'deg)'
   motion(r,el,[{opacity:0,transform:frame(.15)},{opacity:1,offset:.23},{opacity:0,transform:frame(1.17)+' scaleX(.1)'}],len*.82,at+len*.09,'ease-out')
  }
  if(kill){
   const mark=putLayer(r,'fxVictorySeal',p.x,p.y,'斩')
   mark.style.color=look.tint
   motion(r,mark,[{opacity:0,scale:2},{opacity:1,scale:.93,offset:.25},{opacity:.94,scale:1.05,offset:.56},{opacity:0,scale:.89}],len,at)
   cue(r,at+70,'seal',.7,look.pitch,p)
  }
 }
 function cast(r,c,pos,dest,time){
  if(c.rank===3){
   pulse(r,c,pos,145,Math.min(980,time-180))
   if(dest)pulse(r,c,dest,time-315,305,'landing')
  }else pulse(r,c,dest||pos,time-177,150)
 }
 function attack(r,c,a,b,ms){
  if(!c)return
  const look=style(c)
  cue(r,ms*.73,look.sound,c.rank===3?.74:.37,look.pitch*1.12,b)
  if(c.rank!==3||r.quiet)return
  pulse(r,c,a,22,ms*.68,'strike')
  const count=look.theme==='shot'?4:look.theme==='cut'?2:1+look.seed%3
  for(let i=0;i<count;i++){
   const first=ms*(.49+i*.053),time=ms-first
   const el=putLayer(r,'fxMissile '+look.theme,a.x,a.y)
   el.style.setProperty('--burst',look.tint)
   const theta=Math.atan2(b.y-a.y,b.x-a.x)
   const frame=(t,z)=>'translate('+((b.x-a.x)*t-sn(theta)*z)+'px,'+((b.y-a.y)*t+cs(theta)*z)+'px) rotate('+theta+'rad)'
   const side=(i-(count-1)/2)*31
   motion(r,el,[{opacity:0,transform:frame(0,0)},{opacity:1,transform:frame(.38,side),offset:.5},{opacity:1,transform:frame(1,0)+' scaleX(1.55)'}],time,first,'ease-in')
  }
 }
 function impact(r,step,points){
  for(const d of step.items){
   if(!points.get(d.id))continue
   const hitter=d.other?find(r.stage,d.other):null
   const src=hitter&&!hitter.hq?cards[hitter.key]:cards[step.source?.key]
   if(step.departures?.includes(d.id)&&src?.rank===3&&d.p!==hitter?.p){
    pulse(r,src,points.get(d.id),0,Math.min(step.ms,575),'kill')
   }else if(!step.attack&&src?.rank===3&&['hurt','heal','block'].includes(d.kind)){
    pulse(r,src,points.get(d.id),0,415,'hit')
   }else if(d.kind==='heal')cue(r,12,'pulse',.51,1.15,points.get(d.id))
  }
 }
 function flying(r,items){
  const draws=items.filter(e=>e.kind==='draw')
  for(let [i,e] of draws.entries()){
   const own=r.g.seat===e.p,top=e.p!==seats(),side=top?'above':'below',pl=r.stage.p[e.p]
   const source=fxPoint($('.stock.'+side)),slot=own?pl.hand.length-draws.length+i:-1
   const item=slot>=0?pl.hand[slot]:null,card=item?cards[item.key]:null
   const target=item?$('[data-hand="'+item.id+'"]'):$('.hiddenFan.'+side+' .closedLeaf:last-child')
   const dest=fxPoint(target)
   const from=source?.w>0?source:{x:innerWidth*.93,y:top?innerHeight*.12:innerHeight*.82,w:54}
   const to=dest?.w>0?{...dest,x:clamp(dest.x,innerWidth*.15,innerWidth*.85)}:{x:innerWidth*.48,y:top?innerHeight*.05:innerHeight*.94,w:innerWidth*.096}
   const delay=Math.min(105,r.step.ms/(draws.length+3))*i,duration=Math.min(630,r.step.ms-delay-8)
   cue(r,delay,'leaf',.92,1+i*.06,from)
   if(r.quiet)continue
   // 对手、观众的视图只绘制牌背。牌面取自此时自己的手牌投影。
   const el=putLayer(r,'fxDrawCard',from.x,from.y,`<i>${sigil(pl.fs[0])}</i>${card?`<b><img src="${illustration(card)}" alt=""><span>${esc(card.name)}</span></b>`:''}`)
   el.style.setProperty('--drawLight',lightFi(pl.fs[0]))
   const w=clamp(to.w,48,128),dx=to.x-from.x,dy=to.y-from.y
   el.style.width=w+'px'
   if(target&&own)motion(r,target,[{opacity:0},{opacity:0,offset:.82},{opacity:1}],duration,delay)
   const pose=(x,y,angle,scale,flip)=>'translate('+Math.round(x)+'px,'+Math.round(y)+'px) rotate('+angle+'deg) scale('+scale+') perspective(640px) rotateY('+flip+'deg)'
   motion(r,el,[{opacity:0,transform:pose(0,0,top?12:-10,.62,0)},{opacity:1,offset:.12},
    {opacity:1,transform:pose(dx*.46,dy*.37+(top?1:-1)*Math.min(innerHeight*.135,112),top?-16:14,1.12,card?115:0),offset:.47},
    {opacity:1,transform:pose(dx,dy,0,1,card?180:0),offset:.93},{opacity:0,transform:pose(dx,dy,0,1,card?180:0)}],duration,delay,'cubic-bezier(.24,.62,.5,1)')
   cue(r,delay+duration*.84,'paper',.73,.94+i*.05,to)
  }
 }
 function panic(r,e){
  const s=r.stage,me=s.p[0],c=WarCards.panic
  const item=r.next.p[0].hand.find(i=>i.id===e.id)
  if(item&&!me.hand.some(x=>x.id===item.id))me.hand.push({...item})
  me.nhand++;me.remain+=2
  stageBoard(r)
  const dx=innerWidth/2,dy=innerHeight*.47
  const hand=$('[data-hand="'+e.id+'"]'),deck=$('.stock.below')
  const handTo=fxPoint(hand)||{x:dx,y:innerHeight*.88},deckTo=fxPoint(deck)||{x:innerWidth*.91,y:innerHeight*.8}
  const backdrop=putLayer(r,'fxPanicShade',null,null,'<strong>恐 慌</strong><span>难度 5 · 1 张加入手牌，2 张洗入牌库</span>')
  titleLine(r,'难度 5','恐慌 · 负面指令','3 费 · 抽 1 张牌，己方总部失去 1 点血量')
  motion(r,backdrop,[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.78},{opacity:0}])
  cue(r,30,'warp',.68,.69)
  if(r.quiet)return
  const w=clamp(innerWidth*.19,65,120)
  if(hand)motion(r,hand,[{opacity:0},{opacity:0,offset:.82},{opacity:1}],1980)
  for(let i=0;i<3;i++){
   const target=i?deckTo:handTo,dist=(i-1)*w*1.22
   const face=putLayer(r,'fxPanicCard '+(i?'toStock':'toHand'),dx,dy,
    `<img alt="" src="${illustration(c)}"><b>3　恐慌</b><small>${i?'洗入牌库':'加入手牌'}</small>`)
   face.style.width=w+'px'
   const pose=(x,y,a,z,b=0)=>'translate('+x+'px,'+y+'px) perspective(500px) rotateY('+b+'deg) rotate('+a+'deg) scale('+z+')'
   motion(r,face,[
    {opacity:0,transform:pose(0,-60,0,.2,83)},
    {opacity:1,transform:pose(dist,0,(i-1)*8,1.12),offset:.24},
    {opacity:1,transform:pose(dist,0,(i-1)*5,1),offset:.6},
    {opacity:1,transform:pose((target.x-dx+dist)*.5,(target.y-dy)*.3-54,21,.83,i?128:0),offset:.78},
    {opacity:1,transform:pose(target.x-dx,target.y-dy,0,.47,i?180:0),offset:.94},
    {opacity:0,transform:pose(target.x-dx,target.y-dy,0,.33,i?180:0)}],1860,i*155,'ease-in-out')
   cue(r,120+i*145,'gash',.39,.8+i*.14)
   cue(r,1650+i*155,'leaf',.95,.79+i*.14,target)
  }
  if(deck)motion(r,deck,[{scale:1},{scale:1.2},{scale:1},{scale:1.19},{scale:1}],510,1620)
 }
 function phase(r,e){
  const s=r.stage,base=hq(s,1),enemy=WarCards.enemies[e.enemy]
  s.journey=structuredClone(r.next.journey)
  s.front=s.front.filter(u=>u.p===0)
  Object.assign(s.p[1],{back:[base],hand:[],nhand:0,remain:50,fatigue:0,ap:r.next.p[1].ap,reserved:0})
  base.hp=e.n;base.immune=e.immune||0
  stageBoard(r)
  const host=putLayer(r,'fxSecond',null,null,`<img src="${CityArt.hq(enemy.i)}"><div><small>PHASE　II　 /　 第二阶段</small><strong>${enemy.name}</strong><p>${enemy.skills.map(t=>t.name).join(' · ')} 　/　 总部恢复到 30 血</p></div>`)
  host.style.setProperty('--burst',enemy.color)
  motion(r,host,[{opacity:0,transform:'scale(1.15)'},{opacity:1,transform:'none',offset:.19},{opacity:1,offset:.86},{opacity:0,transform:'scale(.95)'}])
  titleLine(r,'第二阶段','敌方总部完全恢复','弃置旧牌并更换 50 张专属牌')
  cue(r,25,'warp',1.32,.68);cue(r,350,'seal',1.2,.62)
 }
 return {style,cast,attack,impact,flying,panic,phase}
})()
