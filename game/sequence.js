// 引擎只结算一次。这条时间轴只读公开日志，不重复提交、抽牌、扣费或选择随机目标。
let resolution=null
const fxUnit=id=>$('#arena .formation [data-unit="'+Number(id)+'"]')
const fxPoint=el=>{
 const b=el?.getBoundingClientRect()
 return b&&{x:b.left+b.width/2,y:b.top+b.height/2,w:b.width,h:b.height}
}
const fxSide=p=>p<0?'战场':game.seat<0?who(p):p===game.seat?'我方':'敌方'
const fxName=(s,id)=>{const u=find(s,id);return u?fxSide(u.p)+label(u):''}
const fxPan=p=>p?clamp((p.x/innerWidth-.5)*1.5,-.52,.52):0
const noMotion=()=>db.light||matchMedia('(prefers-reduced-motion: reduce)').matches
function resolutionSteps(events,next){
 // 直接消灭只记入战报。阵亡不另占用一个画面，场上去留由真实的 death 事件决定。
 events=events.filter(e=>!e.destroyed)
 const list=[],push=(kind,e,ms,opts={})=>list.push({kind,e,ms,...opts})
 const applied=new Set(['hurt','heal','block','buff'])
 const final=next.phase==='over'&&next.reason.includes('总部')&&[0,1].some(p=>hq(next,p).hp<=0)
 let source=null,lead=null
 for(let i=0;i<events.length;i++){
  const e=events[i],c=cards[e.key],k=e.kind
  if(k==='deploy'||k==='order'||k==='counter'){
   const modes=k==='counter'?c.abilities.map(a=>a.mode):[]
   const targeted=k==='order'||modes.includes('t')||modes.includes('x')
   const targets=e.targets?[...e.targets]:targeted&&e.id?[e.id]:[]
   if(e.other&&modes.includes('t')&&modes.includes('x')&&!targets.includes(e.other))targets.push(e.other)
   const ms=k==='deploy'?(e.spawn?1110:Math.min(1920,1290+(c?.desc.length||0)*11)):Math.min(3660,1850+(c?.desc.length||0)*28)
   push(k,e,ms,{targets});source=e;lead=null
  }else if(k==='move'||k==='retreat'){
   push(k,e,k==='move'?1000:840);source=e;lead=null
  }else if(k==='strike'){
   const ambush=e.ambush??e.msg.includes('伏击')
   push(k,e,765,{from:ambush?e.other:e.id,to:ambush?e.id:e.other,ambush})
   source=e;lead=null
  }else if(k==='skill'||k==='coop'){
   source=e;lead=e
   if(!applied.has(events[i+1]?.kind)&&!['skill','coop'].includes(events[i+1]?.kind)){
    push('skill',e,795);lead=null
   }
  }else if(applied.has(k)){
   const items=[e],attack=list.at(-1),first=attack?.kind==='strike'&&attack.ambush
   // 攻击和回击同拍，伏击先结算。先制击杀后不会演出虚假的反击。
   while(applied.has(events[i+1]?.kind)&&!first){
    const b=events[i+1]
    if(items.some(a=>a.id===b.id&&a.kind!=='buff'&&b.kind!=='buff'))break
    items.push(events[++i])
   }
   push('impact',e,lead?960:events[i+1]?.kind==='death'?635:800,{items,source,lead,attack:attack?.kind==='strike'?attack:null})
   lead=null
   if(first&&['hurt','block'].includes(events[i+1]?.kind)&&events[i+1].id===attack.e.other)
    push('strike',attack.e,565,{from:attack.e.id,to:attack.e.other,respond:true})
  }else if(k==='death'){
   // 群伤牌可在扣血与统一清场之间抽牌。越过这类信息提示，绝不越过反制或急救。
   let index=list.length-1
   while(index>0&&list[index].kind==='info')index--
   const last=list[index]
   if(last)(last.departures??=[]).push(e.id)
   lead=null
  }else if(k==='result'&&final){
   push('finish',e,2290,{items:[0,1].map(p=>hq(next,p)).filter(u=>u.hp<=0),source})
  }else if(k==='panic'){
   push('panic',e,2310);source=null;lead=null
  }else if(k==='phase'){
   push('phase',e,2950);source=null;lead=null
  }else if(k==='turn'){
   push('turn',e,690);source=null;lead=null
  }else if(['draw','burn','resource','fatigue','note'].includes(k)){
   const items=[e]
   while(['draw','burn','resource'].includes(events[i+1]?.kind)&&e.p===events[i+1].p)items.push(events[++i])
   if(k==='draw'&&items.length===1&&list.at(-1)?.kind==='turn')list.at(-1).draw=e
   else push('info',e,Math.min(1250,665+items.length*110),{items,source})
  }
 }
 return list.some(step=>!['turn','info'].includes(step.kind)||step.draw||step.items?.some(i=>i.kind==='draw'))?list:[]
}
function nextPlaybackRate(){
 return playbackRates[(playbackRates.indexOf(db.speed)+1)%playbackRates.length]
}
function showRate(){
 if(!resolution)return
 const {bar,root,paused}=resolution
 root.dataset.paused=String(paused)
 const b=$('[data-act=pauseResolution]',bar)
 b.innerHTML=paused?'<i class="playTri"></i>继续':'<i class="pauseBars"></i>暂停'
 b.setAttribute('aria-pressed',String(paused))
 const rate=$('[data-act=cycleRate]',bar)
 rate.textContent=db.speed+'×'
 rate.title='切换到 '+nextPlaybackRate()+'×'
 rate.setAttribute('aria-label','当前播放速度 '+db.speed+' 倍，'+rate.title)
}
function changePlaySpeed(value){
 if(!battleSpeedChoices.some(([n])=>value===n))return
 db.speed=value;save()
 if(!value)finishResolution()
 else showRate()
}
function pauseResolution(){
 const r=resolution
 if(!r)return
 r.paused=!r.paused;showRate()
 if(r.paused){cancelAnimationFrame(r.raf);quietAction()}
 else{r.last=performance.now();r.raf=requestAnimationFrame(tickResolution)}
}
function clearScene(r){
 for(const a of r.anims)a.cancel()
 r.anims=[];r.cues=[];r.paint=null
 r.scene.replaceChildren()
}
function releaseResolution(r){
 cancelAnimationFrame(r.raf);clearScene(r);r.root.remove()
 r.g.presenting=false;r.arena.inert=false;delete r.arena.dataset.playing
 resolution=null
}
function abortResolution(){
 if(resolution)releaseResolution(resolution)
 quietAction()
}
function finishResolution(skipped=true){
 const r=resolution
 if(!r)return
 if(skipped)quietAction()
 releaseResolution(r)
 if(r.g!==game||screen!=='battle')return
 r.g.finalCut=r.steps.some(a=>a.kind==='finish')
 r.g.state=r.next
 syncBoard([])
 const receipt=aidReceipt(r.events)
 if(!skipped&&receipt&&r.next.phase!=='over')showReceipt(receipt)
 r.done?.()
}
Object.assign(actMap,{
 skipResolution:()=>finishResolution(),pauseResolution,
 cycleRate(){changePlaySpeed(nextPlaybackRate())}
})
document.addEventListener('keydown',e=>{
 if(!resolution||dialog.open||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.key==='Escape'||e.code==='Space'||e.key===' '){
  e.preventDefault();e.stopImmediatePropagation()
  if(!e.repeat)e.key==='Escape'?finishResolution():pauseResolution()
 }
},true)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&resolution&&!resolution.paused)finishResolution()})
window.addEventListener('resize',()=>{
 const r=resolution
 if(!r||!r.before||Math.abs(innerWidth-r.width)<3&&Math.abs(innerHeight-r.height)<3)return
 // 旋转手机或调整窗口时，从本段起点重新排版，只恢复画面，不重播声音。
 try{
  r.width=innerWidth;r.height=innerHeight
  clearScene(r);r.stage=structuredClone(r.before)
  stageBoard(r);showScene(r,r.step)
  for(const cue of r.cues)cue.played=cue.at<=r.time
  for(const a of r.anims)a.currentTime=r.time
  r.paint?.(r.time)
 }catch(err){console.error('演出布局刷新失败',err);finishResolution()}
})
function playResolution(events,next,done){
 const g=game
 if(!g||g.presenting||screen!=='battle')return
 if(g.campaign)Campaign.record(g)
 const steps=db.speed&&!document.hidden?resolutionSteps(events,next):[]
 if(!steps.length&&events.some(e=>e.kind==='panic'))toast('难度 5 · 恐慌 1 张已加入手牌，2 张已洗入牌库')
 if(!steps.length){
  g.state=next;syncBoard(document.hidden?[]:events);done?.();return
 }
 const arena=$('#arena')
 releasePress();clearHints();stopArrow();clearTimeout(burstTimer)
 $('.battleNotice').hidden=true;g.receiptUntil=0;drag=null;g.choice=null
 g.presenting=true;arena.inert=true;arena.dataset.playing='true'
 const root=document.createElement('div')
 root.id='resolution';root.className=noMotion()?'quiet':''
 root.innerHTML=`<div class="fxScene" inert></div>
 <div class="fxLine" role="status" aria-live="polite" aria-atomic="true"></div>
 <div class="fxControls">${glyph(db.volume?'audio':'mute','audio',db.volume?'静音':'取消静音')}
 <button type="button" data-act="cycleRate" title="切换速度"></button>
 <button type="button" data-act="pauseResolution" title="空格暂停或继续"></button>
 <button type="button" data-act="skipResolution" title="跳过当前演出，同步最新战局（Esc）">跳过${ico('action',15)}</button>
 <div class="fxProgress"><b></b></div></div>`
 app.append(root)
 const stage=JSON.parse(JSON.stringify({...g.state,phase:'play',log:[]}))
 if(g.state.phase==='swap'&&next.phase==='play'){
  // 换牌本身不播放抽取动画。只从可见结果中还原本回合新抽的牌。
  for(let p=0;p<2;p++){
   const dealt=events.filter(e=>e.p===p&&e.kind==='draw')
   const panic=events.some(e=>e.p===p&&e.kind==='panic')
   const added=dealt.length+(panic?1:0)
   const m=stage.p[p],after=next.p[p]
   m.hand=structuredClone(after.hand.slice(0,Math.max(0,after.hand.length-added)))
   m.nhand=after.nhand-added;m.remain=after.remain+dealt.filter(e=>!e.key).length-(panic?2:0);m.ready=true
  }
 }
 const r=resolution={width:innerWidth,height:innerHeight,root,arena,g,next,events,done,stage,steps,scene:$('.fxScene',root),line:$('.fxLine',root),bar:$('.fxControls',root),progress:$('.fxProgress b',root),
  paused:false,quiet:root.classList.contains('quiet'),anims:[],cues:[],at:0,time:0,last:0,elapsed:0,total:steps.reduce((n,a)=>n+a.ms,0)}
 showRate()
 tickResolution(performance.now())
}
function tickResolution(now){
 const r=resolution
 if(!r||r.paused)return
 if(game!==r.g||screen!=='battle'){abortResolution();return}
 try{
  if(r.last)r.time+=Math.max(0,Math.min(80,now-r.last))*db.speed
  r.last=now
  if(r.step&&r.time>=r.step.ms){
   r.time=0;r.elapsed+=r.step.ms
   clearScene(r)
   for(const id of r.step.departures||[])removeFromLine(r.stage,find(r.stage,id))
   if(++r.at>=r.steps.length){finishResolution(false);return}
   r.step=null
  }
  if(!r.step){
   r.step=r.steps[r.at]
   r.root.dataset.step=r.step.kind
   r.root.dataset.side=r.step.e.p===seats()?'self':'foe'
   r.line.replaceChildren()
   r.before=structuredClone(r.stage)
   showScene(r,r.step)
  }
  for(const cue of r.cues)if(!cue.played&&cue.at<=r.time){
   cue.played=true;fx(cue.name,cue.level,cue.pitch,cue.pan,true)
  }
  for(const a of r.anims)a.currentTime=r.time
  if(r.paint)r.paint(r.time)
  r.progress.style.transform='scaleX('+((r.elapsed+r.time)/r.total)+')'
  r.raf=requestAnimationFrame(tickResolution)
 }catch(err){
  console.error('战斗画面未能播放，已同步最终战局',err)
  if(resolution===r)finishResolution()
 }
}
function motion(r,el,frames,duration=r.step.ms,delay=0,easing='linear'){
 if(!el||r.quiet)return
 const a=el.animate(frames,{duration,delay,easing,fill:'both'})
 a.pause();a.currentTime=0;r.anims.push(a)
}
function cue(r,at,name,level=1,pitch=1,point){
 r.cues.push({at,name,level,pitch,pan:fxPan(point)})
}
function titleLine(r,tag,body,detail=''){
 r.line.innerHTML=`<b>${esc(tag)}</b><strong>${esc(body)}</strong>${detail?'<span>'+esc(detail)+'</span>':''}`
}
function stageBoard(r){
 // 只在同步构造 DOM 时读取回放副本，联机请求始终使用上一个完整版本。
 const original=r.g.state
 try{r.g.state=r.stage;syncBoard([])}
 finally{r.g.state=original}
}
function putLayer(r,cls,x,y,html=''){
 const el=document.createElement('div');el.className=cls
 if(Number.isFinite(x)){el.style.left=x+'px';el.style.top=y+'px'}
 if(html)el.innerHTML=html
 r.scene.append(el);return el
}
function highlightUnit(id,cls='fxLit'){
 const el=fxUnit(id)
 if(el)el.classList.add('fxLit',cls)
 return el
}
function removeFromLine(s,u){
 if(!u)return
 let a=row(s,u),i=a.indexOf(u)
 if(i>=0)a.splice(i,1)
}
function indicate(r,p,style,scale=1){
 if(!p)return
 const el=putLayer(r,'fxHalo '+style,p.x,p.y)
 el.style.width=p.w*scale+'px';el.style.height=p.h*scale+'px'
 return el
}
function stageDraw(r,e){
 const m=r.stage.p[e.p]
 if(e.kind==='burn'){
  if(e.fromDeck)m.remain=Math.max(0,m.remain-1)
  return
 }
 if(!e.key)m.remain=Math.max(0,m.remain-1)
 m.nhand++
 // 仅从该座位本来就能看到的手牌恢复抽牌，旁观者和对手仍只能看到张数。
 const item=r.next.p[e.p].hand.find(x=>(!e.key||e.key===x.key)&&!m.hand.some(y=>x.id===y.id))
 if(item)m.hand.push({...item,armed:0})
}
function showScene(r,step){
 const {kind:k,e,items}=step,s=r.stage,u=find(s,e.id),p=e.p,m=s.p[p]
 if(!r.at)stageBoard(r)
 switch(k){
  case 'order':case 'counter':case 'deploy':return revealCard(r,step)
  case 'move':case 'retreat':return slideTroop(r,step,u)
  case 'strike':return startStrike(r,step)
  case 'impact':return showDamage(r,step)
  case 'finish':return showHeadquartersCut(r,step)
  case 'panic':return CardFX.panic(r,e)
  case 'phase':return CardFX.phase(r,e)
  case 'turn':
   if(s.turn&&p!==s.active)expireTurn(s,s.active)
   s.turn=e.turn;s.active=p;m.round=e.round||m.round+1;m.ap=m.cap=e.cap||m.cap;m.reserved=0
   for(const a of units(s,p)){a.moves=0;a.hits=0}
   if(step.draw)stageDraw(r,step.draw)
   stageBoard(r);titleLine(r,fxSide(p)+'回合',e.msg)
   if(step.draw)CardFX.flying(r,[step.draw])
   cue(r,0,'turn',.86)
   break
  case 'skill':
   stageBoard(r);highlightUnit(e.id);titleLine(r,fxSide(p)+'技能',e.msg)
   cue(r,15,'add',1.1,1.27,fxPoint(fxUnit(e.id)))
   break
  case 'info':{
   const descriptions=[]
   for(const a of items){
    if(a.kind==='draw'||a.kind==='burn')stageDraw(r,a)
    if(a.kind==='fatigue')m.fatigue++
    if(a.kind==='resource'){
     const n=Number(a.msg.match(/\d+/)?.[0])
     if(a.msg.includes('上限'))m.cap=n
     else m.ap=Math.min(m.cap,m.ap+n)
    }
    descriptions.push(a.msg)
   }
   stageBoard(r)
   CardFX.flying(r,items)
   highlightUnit(step.source?.id)
   const msg=descriptions.every(a=>a==='抽取 1 张牌')?'抽取 '+items.length+' 张牌':descriptions.join(' · ')
   titleLine(r,fxSide(p),msg)
   cue(r,0,'tap',.93,.85);break
  }
 }
}

// 先从手牌区域起牌、读牌，再送至目标。反制未触发前日志中没有牌名。
function revealCard(r,step){
 const {e,ms,targets}=step,c=cards[e.key],s=r.stage,pl=s.p[e.p]
 const deploy=e.kind==='deploy',counter=e.kind==='counter',mine=e.p===seats()
 const copies=pl.hand.filter(a=>!e.spawn&&a.key===e.key&&(!counter||a.armed))
 const item=counter?copies.sort((a,b)=>a.armed-b.armed)[0]:copies.find(a=>!r.next.p[e.p].hand.some(x=>x.id===a.id))||copies[0]
 const from=fxPoint(item&&$('[data-hand="'+Number(item.id)+'"]'))||{x:innerWidth*.5,y:innerHeight*(mine?.97:.015)}
 const tag=counter?'反制触发':deploy?e.spawn?'召唤':'部署':'使用指令'
 if(!e.spawn){
  if(item)pl.hand.splice(pl.hand.indexOf(item),1)
  pl.nhand=Math.max(0,pl.nhand-1)
 }
 if(deploy){
  const u=e.actor||{p:e.p,id:e.id,key:c.id,hp:c.defense,buff:0,flags:{...c.flags},coop:[...c.coop],born:pl.round,moves:0,hits:0,sink:0,trem:0,burst:0,cheap:0}
  const final=pl.back.length
  pl.back.splice(e.at??final,0,structuredClone(u))
 }
 if(!counter)pl.ap=Math.max(0,pl.ap-e.n)
 stageBoard(r)
 const dest=deploy?highlightUnit(e.id):null
 const aim=targets.map(i=>fxName(s,i)).filter(Boolean)
 for(const i of targets)highlightUnit(i,'fxMarked')
 const point=fxPoint(dest||fxUnit(targets[0]))
 const veil=putLayer(r,'fxVeil')
 const frame=putLayer(r,'fxReveal',null,null,
  `<div class="fxBill"><em>${fxSide(e.p)}</em><strong>${tag}</strong></div>${cardFace(c,{mode:'inspect'})}`)
 const card=$('.cardf',frame)
 const message=aim.join('、')|| (deploy?fxSide(e.p)+'支援阵线':'')
 if(message){
  const button=putLayer(r,'fxRecipient',null,null,ico(deploy?'decks':'target',18)+'<span>'+esc(message)+'</span>')
  frame.append(button)
 }
 const pos=fxPoint(card)
 CardFX.cast(r,c,pos,point,ms)
 const src=`translate(${clamp(from.x-pos.x,-innerWidth*.45,innerWidth*.45)}px,${from.y-pos.y}px) scale(.33) rotate(${mine?10:-11}deg)`
 const out=point?`translate(${point.x-pos.x}px,${point.y-pos.y}px) scale(${point.w/pos.w})`:'scale(1.12)'
 const finish=deploy?ms-338:ms-235
 const enter=deploy?285:245
 motion(r,veil,[{opacity:0},{opacity:1,offset:.14},{opacity:1,offset:finish/ms},{opacity:0}])
 motion(r,card,[{transform:src,opacity:.35,easing:'cubic-bezier(.18,.74,.26,1)'},{transform:'scale(1.026)',opacity:1,offset:enter/ms},{transform:'none',opacity:1,offset:(enter+95)/ms},{transform:'none',opacity:1,offset:finish/ms,easing:'cubic-bezier(.58,.03,.64,.98)'},{opacity:0,transform:out}])
 for(const el of $$('.fxBill,.fxRecipient',frame)){
  motion(r,el,[{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none',offset:.14},{opacity:1,transform:'none',offset:finish/ms},{opacity:0,transform:'translateY(-6px)'}])
 }
 titleLine(r,fxSide(e.p)+tag,c.name,message)
 cue(r,0,counter?'counter':'move',counter?1.13:.84,counter?.9:.84,from)
 cue(r,enter-60,counter?'turn':deploy?'tap':'add',.88,counter?1.37:1,point)
 if(dest){
  motion(r,dest,[{opacity:0,transform:'scale(1.18)'},{opacity:1,transform:'scale(.96)',offset:.58},{opacity:1,transform:'none'}],225,ms-240)
  cue(r,ms-139,'drop',1.24,.84,point)
  const halo=indicate(r,point,'fxLanding')
  motion(r,halo,[{opacity:0,scale:1.3},{opacity:1,scale:1.08,offset:.45},{opacity:0,scale:1.04}],260,ms-270)
 }else if(point){
  const halo=indicate(r,point,'fxLanding')
  motion(r,halo,[{opacity:0,scale:1.3},{opacity:1,scale:1,offset:.72},{opacity:.6,scale:1.02}],235,finish)
 }
}
function pathTrail(r,a,b,style){
 const dx=b.x-a.x,dy=b.y-a.y
 const ray=putLayer(r,'fxTrail '+style,a.x,a.y)
 ray.style.width=Math.hypot(dx,dy)+'px'
 ray.style.rotate=Math.atan2(dy,dx)+'rad'
 return ray
}
function slideTroop(r,step,u){
 if(!u)return
 const {e,ms,kind}=step,s=r.stage,pl=s.p[u.p],old=fxPoint(fxUnit(e.id))
 const advance=e.line?e.line==='front':!s.front.includes(u),leave=kind==='retreat'
 const prior=new Map($$('#arena .unit').map(el=>[el.dataset.unit,fxPoint(el)]))
 removeFromLine(s,u)
 if(!leave){
  const a=advance?s.front:pl.back
  a.splice(e.at??a.length,0,u);pl.ap=Math.max(0,pl.ap-e.n)
  if(advance)u.moves++
 }
 if(!leave)stageBoard(r)
 const el=highlightUnit(e.id,'fxMoving'),dest=fxPoint(el)
 titleLine(r,fxSide(e.p)+(leave?'撤回':'移动'),label(u),leave?'返回手牌':advance?'进入前线':'退至支援阵线')
 if(!old||!dest)return
 if(leave){
  motion(r,el,[{transform:'none',opacity:1},{transform:'translateY(-12px) scale(1.14)',opacity:1,offset:.28},{transform:'translateY('+(e.p===seats()?1:-1)*innerHeight*.41+'px) scale(.5)',opacity:0}])
  cue(r,205,'move',.95,1,old);return
 }
 const dx=old.x-dest.x,dy=old.y-dest.y
 const path=pathTrail(r,old,dest,'slidePath')
 const start=indicate(r,old,'oldSlot')
 motion(r,start,[{opacity:.8},{opacity:.55,offset:.48},{opacity:0}])
 motion(r,path,[{opacity:0,scale:'0 1'},{opacity:1,scale:'1 1',offset:.62},{opacity:0,scale:'1 1'}])
 for(const other of $$('#arena .unit')){
  const was=prior.get(other.dataset.unit)
  if(!was||other===el)continue
  const x=was.x-fxPoint(other).x
  if(Math.abs(x)>1)motion(r,other,[{translate:x+'px 0'},{translate:'0 0'}],545,125,'ease-in-out')
 }
 const startPos=`translate(${dx}px,${dy}px)`
 motion(r,el,[{transform:startPos},{transform:startPos+' scale(1.12) rotate(-3deg)',offset:.21,easing:'cubic-bezier(.4,.04,.2,1)'},{transform:`translate(${dx*.46+dest.w*.22}px,${dy*.46}px) scale(1.21) rotate(3deg)`,offset:.48},{transform:'scale(1.07)',offset:.74},{transform:'scale(.95)',offset:.82},{transform:'none'}])
 const halo=indicate(r,dest,'fxLanding')
 motion(r,halo,[{opacity:0,scale:.88},{opacity:1,scale:1.04,offset:.42},{opacity:0,scale:1.26}],300,660)
 cue(r,12,'tap',.85,.72,old);cue(r,250,'move',1.24,.76,old);cue(r,ms-213,'deploy',1.23,.73,dest)
}
function startStrike(r,step){
 const {e,from,to,ambush,respond,ms}=step,s=r.stage
 if(!respond){
  s.p[e.p].ap=Math.max(0,s.p[e.p].ap-e.n)
  const attacker=find(s,e.id)
  if(attacker)attacker.hits++
 }
 stageBoard(r)
 const source=highlightUnit(from,'fxMoving'),target=highlightUnit(to,'fxMarked')
 const a=fxPoint(source),b=fxPoint(target),actor=find(s,from),victim=find(s,to)
 titleLine(r,fxSide(actor?.p??e.p)+(ambush?'伏击先制':'攻击'),label(actor),'→ '+label(victim))
 if(!a||!b)return
 CardFX.attack(r,cards[actor?.key],a,b,ms)
 const dx=b.x-a.x,dy=b.y-a.y,dist=Math.max(1,Math.hypot(dx,dy))
 const close=['近战','机动'].includes(cards[actor.key]?.role)
 const reach=Math.min(dist*(close?.41:.22),a.w*(close?.88:.42))
 const lunge=n=>`translate(${dx*n/dist}px,${dy*n/dist}px)`
 const end=lunge(reach)+' scale(1.085) rotate('+(dx<0?-2:2)+'deg)'
 step.recoil=end
 const trail=pathTrail(r,a,b,'strikePath')
 motion(r,trail,[{clipPath:'inset(0 100% 0 0)',opacity:.15},{clipPath:'inset(0 5% 0 0)',opacity:.82,offset:.37},{clipPath:'inset(0 5% 0 0)',opacity:.58,offset:.72},{clipPath:'inset(0 0 0 19%)',opacity:1}])
 const sight=indicate(r,b,'fxSight')
 sight.innerHTML='<i></i><i></i><i></i><i></i>'
 motion(r,sight,[{opacity:.4,scale:1.5},{opacity:1,scale:1,offset:.41},{scale:1.05,offset:.77},{scale:.94}])
 motion(r,source,[{transform:'none',easing:'ease-out'},{transform:lunge(-a.w*.18)+' scale(1.146)',offset:.4},{transform:lunge(-a.w*.21)+' scale(1.16)',offset:.68,easing:'cubic-bezier(.55,0,.85,.32)'},{transform:end,offset:.94},{transform:end}])
 if(!r.quiet){
  const streak=pathTrail(r,a,b,'attackStreak')
  motion(r,streak,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 3%)'}],ms*.21,ms*.79,'ease-in')
 }
 cue(r,0,ambush?'counter':'tap',ambush?.75:.87,.73,a)
 cue(r,ms*.65,'move',1.45,close?.84:1.17,a)
}
function sparkDust(r,p,tint,count=12){
 if(!p||r.quiet)return
 for(let i=0;i<count;i++){
  const dir=i*2.4-.34,len=p.w*(.41+((i*13)%9)/11)
  const el=putLayer(r,'fxDust',p.x,p.y)
  el.style.background=i%3?tint:'#fff6be'
  const end=`translate(${Math.cos(dir)*len}px,${Math.sin(dir)*len}px) rotate(${dir}rad)`
  motion(r,el,[{opacity:0,transform:'none'},{opacity:1,offset:.13},{opacity:0,transform:end}],365+i%4*45,i%3*19,'ease-out')
 }
}
function showDamage(r,step){
 const {items,e,source,attack,lead}=step,s=r.stage,byId=new Map()
 for(const item of items){
  let u=find(s,item.id)
  if(!u)continue
  if(!byId.has(item.id))byId.set(item.id,{before:u.hp,entries:[]})
  byId.get(item.id).entries.push(item)
  if(Number.isFinite(item.hp))u.hp=item.hp
  if(item.actor)Object.assign(u,structuredClone(item.actor))
 }
 stageBoard(r)
 const damaged=items.some(a=>a.kind==='hurt'),blocked=items.find(a=>a.kind==='block'),healed=items.some(a=>a.kind==='heal')
 const main=attack?.to||e.id
 const before=byId.get(main)?.before,victim=find(s,main)
 const tag=lead?'技能':attack?.ambush?'伏击':attack&&items.length>1?'交战':healed?'恢复':damaged?'命中':blocked?'抵挡':'状态'
 const sub=lead?.msg||(!attack&&cards[source?.key]?.name)||''
 const text=byId.size===1&&victim?label(victim):byId.size>1?byId.size+' 个目标':''
 let detail=byId.size>1&&attack?'攻击与回击':byId.size===1&&victim&&victim.hp!==before?'血量 '+before+' → '+victim.hp:e.msg
 if(!damaged&&blocked)detail=blocked.immune?'免疫':blocked.armor?'重甲抵消':'无伤'
 if(e.kind==='buff'&&byId.size===1)detail=e.msg.slice(label(victim).length).replace(/^ · /,'')
 if(attack&&byId.size===2){
  const entry=id=>{
   const x=byId.get(id),unit=find(s,id)
   return label(unit)+' '+(x.before===unit.hp?'无伤':x.before+' → '+unit.hp)
  }
  titleLine(r,'交战',entry(attack.to),'回击 · '+entry(attack.from))
 }else titleLine(r,tag,sub||text,sub&&text?text+' · '+detail:detail)
 // 在施加冲刺位移前记录各自卡位，让回击数字始终归属攻击者。
 const anchors=new Map([...byId.keys()].map(id=>[id,fxPoint(fxUnit(id))]))
 CardFX.impact(r,step,anchors)
 if(attack){
  const el=highlightUnit(attack.from,'fxMoving')
  if(attack.recoil&&!step.departures?.includes(attack.from))motion(r,el,[{transform:attack.recoil},{transform:attack.recoil,offset:.32},{transform:'none'}],340,0,'ease-out')
 }else if(source?.id&&source.kind==='skill')highlightUnit(source.id)
 for(const [id,group] of byId){
  const el=highlightUnit(id),p=anchors.get(id)
  if(!p)continue
  const a=group.entries.find(a=>a.kind!=='buff')||group.entries[0]
  const hurt=a.kind==='hurt',heal=a.kind==='heal',block=a.kind==='block'
  const tint=hurt?'#ff7952':heal?'#8bffd0':block?'#93d5ff':'#ffe49a'
  const caption=attack&&id===attack.from?'回击':a.armor&&hurt?'重甲 −'+a.armor:''
  const change=hurt?'−'+a.n:heal?'+'+a.n:block?a.immune?'免疫':a.armor?'格挡':'抵消':a.msg.split(' · ').at(-1)
  const drop=el.classList.contains('hq')?p.y-p.h*.14:p.y+p.h*.165
  const badge=putLayer(r,'fxNumber '+a.kind,p.x,drop,`<b>${esc(change)}</b>${caption?'<small>'+esc(caption)+'</small>':''}`)
  badge.style.setProperty('--hit',tint)
  badge.style.width=Math.max(48,p.w*1.08)+'px'
  motion(r,badge,[{opacity:0,scale:1.75},{opacity:1,scale:.96,offset:.13},{opacity:1,scale:1.05,offset:.24},{opacity:1,scale:1,translate:'0 -4px',offset:.8},{opacity:0,scale:1,translate:'0 -11px'}])
  if(step.departures?.includes(id)){
   // 在原位置保留伤害数字。单位本身直接离场，不摇晃、淡出或生成残影。
   el.style.visibility='hidden'
  }else if(hurt||block){
   sparkDust(r,p,tint,byId.size>4?6:14)
   motion(r,el,[{filter:'brightness(1.78)',translate:'0 0'},{filter:'brightness(1.65)',translate:'0 0',offset:.28},{filter:'brightness(1.1)',translate:'6px 1px',offset:.38},{translate:'-5px -2px',offset:.54},{translate:'2px 0',offset:.73},{filter:'none',translate:'0 0'}],330)
  }else{
   const halo=indicate(r,p,heal?'fxHeal':'fxLanding')
   motion(r,halo,[{opacity:.1,scale:.94},{opacity:1,scale:1,offset:.3},{opacity:0,scale:1.14}],615)
  }
 }
 const point=fxPoint(fxUnit(main))
 if(damaged)cue(r,0,'strike',1.15,attack?.ambush?1.25:.93,point)
 if(blocked)cue(r,0,'counter',damaged?.78:1.18,1.43,fxPoint(fxUnit(blocked.id)))
 if(healed)cue(r,36,'add',1.33,1.12,point)
 if(!healed&&!damaged&&!blocked)cue(r,12,'tap',1.2,1.26,point)
}

// 手绘笔势。低分辨率印版叠加飞白和缺口，避免依赖玩家电脑上的书法字体。
let slashPlate
function slashMark(){
 if(slashPlate)return slashPlate
 const cvs=document.createElement('canvas'),size=cvs.width=cvs.height=188
 const c=cvs.getContext('2d'),rand=rng(701626)
 const strokes=[
 'M7 48 Q32 50 76 27 L87 29 86 36 73 41 81 36 40 54 20 61 14 56Z',
 'M55 8 L70 12 65 23 Q47 50 27 78 L54 70 75 65 80 70 76 74 34 87 20 94 11 86 19 75 Q41 50 57 15Z',
 'M49 57 L61 53 64 60 56 105 50 129 50 118 44 148 39 157 34 145 Q47 80 49 57Z',
 'M3 120 L12 121 41 110 82 90 74 98 81 97 Q46 117 17 136 L8 132Z',
 'M148 6 L159 19 151 26 133 31 138 26 119 34 91 41 105 33 93 36 136 14Z',
 'M83 31 L101 39 Q94 114 53 153 L57 142 Q76 118 82 66 L85 43Z',
 'M77 79 L97 73 158 49 173 47 182 55 173 60 161 60 118 73 127 68 94 84 82 87Z',
 'M123 71 L135 65 143 71 138 85 126 150 120 164 124 143 116 173 111 183 108 176 Q109 148 120 106 L127 78Z',
 'M95 35 L137 14 143 11 122 24Z M134 65 L176 51 164 58Z M43 131 L36 164 42 149Z M59 48 L20 85 30 69Z M142 88 L137 124 131 143Z'
 ]
 const ink=new Path2D(strokes.join(' '))
 const colors=c.createLinearGradient(20,0,90,182)
 colors.addColorStop(0,'#ffb039');colors.addColorStop(.22,'#ff6031');colors.addColorStop(.52,'#ff3822');colors.addColorStop(.84,'#cb160e');colors.addColorStop(1,'#ff5934')
 c.fillStyle=colors;c.fill(ink);c.save();c.clip(ink)
 for(let i=0;i<1150;i++){
  const x=rand()*size,y=rand()*size
  c.fillStyle=i%2?'#50030858':'#ffe49068'
  c.fillRect(x|0,y|0,i%11===0?3:1,1)
 }
 c.globalCompositeOperation='destination-out'
 for(let i=0;i<170;i++){
  const x=rand()*size,y=rand()*size
  c.strokeStyle=i%3?'#000b':'#000'
  c.lineWidth=.33+rand()*1.17
  c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*(i%2?2:10),y-rand()*(i%2?16:5));c.stroke()
 }
 c.restore()
 c.lineWidth=.85;c.strokeStyle='#ffb968b0';c.stroke(ink)
 for(let i=0;i<88;i++){
  let x=rand()*size,y=rand()*size
  if(Math.hypot(x-94,y-88)>91||rand()<.64)continue
  c.fillStyle=i%4?'#f54323':'#ffdca1';c.fillRect(x|0,y|0,i%4===0?2:1,1)
 }
 return slashPlate=cvs.toDataURL()
}
function paintCut(r,host,hit){
 const c=document.createElement('canvas')
 c.className='slashDust';host.append(c)
 const width=c.width=Math.min(976,Math.ceil(innerWidth/2)),height=c.height=Math.min(600,Math.ceil(innerHeight/2))
 const ctx=c.getContext('2d'),random=rng(649),cx=width/2,cy=height*.46
 const colors=['#ff3120','#ff6c38','#e34025','#ffc65c','#ffedb8']
 const sparks=Array.from({length:156},(_,i)=>{
  const angle=(i%2?Math.PI:0)-.32+(random()-.5)*(i%4===0?4.9:1.08)
  const d=(random()*.75+.18)*Math.max(width*.55,height*.57)
  return {x:Math.cos(angle)*d,y:Math.sin(angle)*d,delay:random()*145,duration:410+random()*1650,
   size:random()*2+.7,color:colors[i%5],drift:random()*4,wide:i%9===0}
 })
 const paint=ms=>{
  ctx.clearRect(0,0,width,height)
  let t=ms-hit
  if(t < -158)return
  ctx.save();ctx.translate(cx,cy);ctx.rotate(-.30)
  const len=width+height*.27
  const move=clamp((t+157)/201,0,1)
  const thickness=t<0?2:1+Math.max(0,1-t/490)**2*27
  const polygon=(h,color,shift=0)=>{
   ctx.fillStyle=color;ctx.beginPath()
   ctx.moveTo(-len,7+shift);ctx.lineTo(-len*.04,-h+shift);ctx.lineTo(len,-8+shift)
   ctx.lineTo(len*.03,h*.63+shift);ctx.closePath();ctx.fill()
  }
  ctx.beginPath();ctx.rect(-len,-80,len*2*move,160);ctx.clip()
  ctx.globalAlpha=clamp(1-t/1510,0,1)
  polygon(thickness*1.8,'#9c130f');polygon(thickness,'#ff5a22');polygon(thickness*.43,'#fff2bd')
  polygon(thickness*.1,'#ff622a',9);polygon(thickness*.064,'#ffbb5e',-18)
  ctx.restore()
  if(t<0)return
  for(const p of sparks){
   const f=(t-p.delay)/p.duration
   if(f<=0||f>=1)continue
   const ease=1-(1-f)**2.6
   const x=cx+p.x*ease,y=cy+p.y*ease+f*f*74
   ctx.globalAlpha=Math.min(1,(1-f)*2.1)
   ctx.fillStyle=p.color
   if(p.wide){
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(p.y,p.x)+p.drift*f)
    ctx.fillRect(-2,-1,Math.ceil((1-f)*12),Math.ceil(p.size*1.2))
    ctx.restore()
   }else ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(p.size),Math.ceil(p.size*.7))
  }
  ctx.globalAlpha=1
 }
 if(r.quiet)paint(hit+441)
 else r.paint=paint
}
function showHeadquartersCut(r,step){
 const {items,source}=step,s=r.stage,t=items[0]
 if(!t?.hq||t.hp>0)return
 const hit=534
 stageBoard(r)
 const tag=items.length>1?'双方总部同时陷落':fxSide(t.p)+'总部陷落'
 const foe=WarCards.enemies[s.journey?.enemy]
 const name=items.map(x=>x.p===1&&foe?foe.hall:registry[s.p[x.p].fs[0]][1]).join(' · ')
 const side=s.p[t.p].fs[0],face=t.p===1&&foe?CityArt.foeCard(foe,0):headquartersCard(side,0,true,fxSide(t.p))
 const center=fxPoint(fxUnit(t.id))
 const killer=cards[source?.key]
 const sourceArt=killer?'<img alt="" src="'+illustration(killer)+'">':''
 for(const a of items){
  const el=highlightUnit(a.id,'fxMarked')
  motion(r,el,[{opacity:1,filter:'none'},{opacity:.75,filter:'grayscale(1) brightness(1.3)',offset:.65},{opacity:0}],hit)
 }
 const host=putLayer(r,'fxCoup lastBlow',null,null,
 `<div class="executionField"><div class="cutGrain"></div>
    <div class="cutScenery">${sourceArt}</div>
    <div class="cutPortrait"><div class="fxHQSeal" style="${factionTone(side)}">${sigil(side)}</div></div>
    <div class="cutTear"></div></div>
  <div class="cutGlass"><div>${face}</div><div>${face}</div></div>
  <div class="cutStamp"><img alt="斩" src="${slashMark()}"></div>
  <div class="cutVerdict"><strong>${esc(tag)}</strong><span>${esc(name)}</span></div>`)
 titleLine(r,'斩',tag,name)
 const stamp=$('.cutStamp',host),glass=$('.cutGlass',host),field=$('.executionField',host),verdict=$('.cutVerdict',host)
 const mid=fxPoint(glass),start=center?`translate(${center.x-mid.x}px,${center.y-mid.y}px) scale(${center.w/mid.w})`:'scale(.44)'
 motion(r,host,[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.83},{opacity:0}])
 motion(r,field,[{clipPath:'inset(49% 0 49% 0)'},{clipPath:'inset(0 0 0 0)',offset:.27},{clipPath:'inset(0 0 0 0)',offset:.82},{clipPath:'inset(48% 0 48% 0)'}])
 motion(r,glass,[{transform:start},{transform:'scale(1.08) rotate(-3deg)',offset:.82},{transform:'scale(1.04) rotate(-3deg)'}],hit,0,'ease-out')
 $$('.cutGlass>div',host).forEach((el,i)=>{
  const d=i?1:-1
  motion(r,el,[{transform:'none',opacity:1},{opacity:1,transform:`translate(${d*6}%,${d*7}%)`,offset:.13},
   {opacity:.51,transform:`translate(${d*26}%,${d*23}%) rotate(${d*7}deg)`,offset:.47},{opacity:0,transform:`translate(${d*49}%,${d*33}%) rotate(${d*14}deg)`}],970,hit,'ease-out')
 })
 motion(r,stamp,[{opacity:0,transform:'scale(2.5) rotate(-13deg)'},{opacity:1,transform:'scale(.91) rotate(1deg)',offset:.44},{opacity:1,transform:'none'}],260,hit+20,'ease-out')
 motion(r,verdict,[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],195,hit+74,'ease-out')
 motion(r,$('.cutScenery',host),[{translate:'-5% 0'},{translate:'3% 0'}])
 motion(r,$('.cutPortrait',host),[{translate:'6% 0'},{translate:'-2% 0'}])
 motion(r,host,[{translate:'0 0'},{translate:'-5px 3px'},{translate:'5px -2px'},{translate:'-2px 1px'},{translate:'0 0'}],168,hit+12)
 paintCut(r,host,hit)
 cue(r,hit-172,'move',1.3,.69,center)
 cue(r,hit-40,'counter',.88,.73,center)
 cue(r,hit,'strike',1.45,.67,center)
 cue(r,hit+78,'drop',1.12,.68)
 cue(r,hit+130,'lose',1.28,.82);cue(r,hit+321,'turn',.66,.54)
}
