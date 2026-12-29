// 战场 UI 只读玩家视图。离线与联机共用选择、预览、提交和动画。
let drag=null,ignoreClicksTo=0,confirmationTimer,burstTimer
const boardShell=()=>`<div id="arena"></div><svg id="pointerline" viewBox="0 0 ${innerWidth} ${innerHeight}" preserveAspectRatio="none" aria-hidden="true" hidden><defs><marker id="arrowhead" markerWidth="8" markerHeight="8" refX="6.3" refY="3.5" orient="auto"><path fill="#ffe5a2" stroke="#724322" stroke-width=".4" d="M0 0L7 3.5 0 7 2.2 3.5Z"/></marker></defs><path class="track" stroke="#1a0c06" stroke-width="6"></path><path class="line" stroke="#ffe9a8" stroke-width="2.8" marker-end="url(#arrowhead)"></path></svg><div id="floatPreview" hidden></div><div class="battleNotice" hidden></div>`
const seats=()=>game.seat<0?0:game.seat
const ours=p=>game.seat===p
const playing=()=>game&&!game.presenting&&game.seat===game.state.active&&game.state.phase==='play'&&!game.busy
function launchAI(id){
 const d=getD(id);if(!d||validate(d)){toast('请选择合法卡组');return}
 db.current=d.uid;save()
 const ai=build(),truth=newGame([d,ai])
 act(truth,1,swapAI(view(truth,1),1))
 enterBattle({truth,state:view(truth,0),seat:0,online:false,deck:id,names:['我方','AI · '+factions[ai.fs[0]].name],theme:ai.way})
}
function enterBattle(o){
 abortResolution();clearTimeout(game?.aiTimer);setPage('battle');drag=null
 game={presenting:false,choice:null,swaps:[],busy:false,overSeen:false,menu:false,history:[],...o}
 app.innerHTML=boardShell()
 syncBoard([])
}
function sendMove(a){
 if(!game||game.seat<0||game.busy||game.presenting)return
 clearHints();stopArrow()
 game.choice=null
 if(game.online){netMove(a);return}
 const {truth,seat}=game,n=truth.log.length
 if(!act(truth,seat,a)){toast('行动无效，未消耗费用');syncBoard([]);return}
 if(a.kind==='arm'||a.kind==='cancel'){
  const i=truth.p[seat].hand.find(i=>i.id===a.id)
  game.history.push({p:seat,msg:cards[i.key].name+(a.kind==='arm'?' 已激活':' 已取消'),no:n+.01,turn:truth.turn,kind:'secret'})
  fx(a.kind==='arm'?'add':'tap')
 }
 playResolution(truth.log.slice(n),view(truth,seat),scheduleAI)
}
function scheduleAI(){
 const g=game
 if(!g||g.presenting||g.reading||g.online||g.truth.phase!=='play'||g.truth.active!==1)return
 clearTimeout(g.aiTimer)
 g.aiTimer=setTimeout(()=>{
  if(g!==game||g.presenting||g.reading||g.truth.phase!=='play'||g.truth.active!==1)return
  const s=g.truth,n=s.log.length
  let action
  try{
   const v=view(s,1,n)
   action=g.campaign?Campaign.choose(v,g):think(v,1,1)
   if(!action||!act(s,1,action))act(s,1,{kind:'end'})
  }catch(e){console.error(e);act(s,1,{kind:'end'})}
  playResolution(s.log.slice(n),view(s,0),scheduleAI)
 },db.speed===0?190:Math.round(390/db.speed))
}
function promptLine(){
 const s=game.state,ch=game.choice
 if(s.phase==='over')return '对局已结束 · 可查阅战斗记录'
 if(game.seat<0)return '观战中 · 双方手牌和反制均隐藏'
 if(game.busy)return '正在同步…'
 if(!playing())return game.online?'对方回合':'AI 正在行动'
 if(!ch)return game.allowed.length===1?'本回合已无可用行动':'选择手牌或场上单位'
 if(ch.kind==='unit'){
  const list=game.allowed.filter(a=>a.id===ch.id)
  return '每次行动 '+stats(s,find(s,ch.id)).fee+' 点　'+[list.some(a=>a.kind==='advance')?'选择前线位置':'',list.some(a=>a.kind==='strike')?'选择攻击目标':''].filter(Boolean).join('　或　')
 }
 const card=cards[s.p[game.seat].hand.find(x=>x.id===ch.id)?.key]
 if(!card)return ''
 if(card.unit&&ch.at==null)return '部署支付 '+card.cost+' 点，选择金色空位'
 return card.picks.length?('选择'+targetNames[card.picks[ch.targets.length]]+(card.picks.length>1?'　'+(ch.targets.length+1)+' / '+card.picks.length:'')):'点击确认使用「'+card.name+'」'
}
function validActions(){
 let ch=game.choice
 return ch?game.allowed.filter(a=>a.id===ch.id&&(ch.at==null||a.at===ch.at)&&ch.targets.every((t,i)=>t===a.targets?.[i])):[]
}
function thinkingTargets(){
 const ch=game.choice,actions=validActions(),at=ch?.targets?.length||0
 const atStage=ch?.kind==='hand'&&ch.at==null&&actions.some(a=>a.at!==undefined)
 game.gaps=ch&&(atStage||ch.kind==='unit')?actions.filter(a=>a.at!=null).map(a=>a.at):[]
 game.targets=ch&&!atStage?actions.map(a=>a.targets?.[at]).filter(Boolean):[]
 game.direct=!!(ch?.kind==='hand'&&!atStage&&actions.length===1&&!actions[0].targets.length&&actions[0].at==null)
}
const fronts=['我方支援','敌方支援']

const fanStyle=(i,n)=>{
 const j=i-(n-1)/2,step=Math.min(5,31/Math.max(1,n-1))
 return '--offset:'+j+';--bend:'+Math.round(j*j*step*18)/100+';--angle:'+(step*j)+'deg;--z:'+(i+1)
}
function playerBar(p){
 const s=game.state,pl=s.p[p],f=factions[pl.fs[0]],n=pl.nhand||0
 let top=p!==seats(),hidden=top||game.seat<0
 return `<div class="playerbar ${top?'their':'mine'} ${s.active===p?'active':''}" style="${factionTone(f.idx)};--owner:${lightFi(f.idx)}">
 <div class="apbar" title="可用行动点 / 行动点上限"><b>${pl.ap}</b><span>行动点<small>/ ${pl.cap}</small></span></div>
 <div class="identity">${sigil(f.idx)}<div><strong>${esc(game.names[p])}</strong><span>${f.name} · 手牌 ${n}</span></div></div>
 ${pl.fatigue?`<em>疲劳 ${pl.fatigue}</em>`:''}
 </div>
 <div class="stock ${top?'above':'below'}" title="剩余牌库 ${pl.remain} 张" style="${factionTone(f.idx)};--owner:${lightFi(f.idx)}">${sigil(f.idx)}<b>${pl.remain}</b></div>
 ${hidden?`<div class="hiddenFan ${top?'above':'below'}" aria-label="${n} 张隐藏手牌" style="--n:${n};${factionTone(f.idx)};--owner:${lightFi(f.idx)}">${Array.from({length:n},(_,i)=>`<div class="closedLeaf" style="${fanStyle(i,n)}">${sigil(f.idx)}</div>`).join('')}</div>`:''}`
}
function mulligan(){
 const s=game.state,p=seats(),me=s.p[p],isWatcher=game.seat===-1,waiting=me.ready||isWatcher
 return `<div class="mulligan">${pageHeader(game.online?(isWatcher?'正在观战':'联机对战'):game.campaign?.label||'AI 对决',isWatcher?'SPECTATE':'OPENING HAND','quitBattle',game.campaign?glyph('cards','jCards','战役卡册')+glyph('spark','jGear','随身饰品'):btn('规则说明','rules','','book','sm'))}
 <section class="opening">
 <div class="row opener">${badge(me.fs[0])}<span>${esc(game.names[p])}</span><b>VS</b><span>${esc(game.names[1-p])}</span>${badge(s.p[1-p].fs[0])}</div>
 <h1>${waiting?(isWatcher?'双方正在换牌':'等待对手完成换牌'):'选择起手牌'}</h1>
 <p>${isWatcher?'换牌完成后会自动进入战场。':(s.first===p?'你是先手，起手 4 张。':'你是后手，起手 5 张。')+(waiting?'':'点击想换掉的牌，可一次更换任意张。')}</p>
 ${s.journey?.difficulty>=5?'<div class="panicNotice">难度 5 · 换牌结束后，1 张恐慌加入手牌，2 张洗入牌库。</div>':''}
 ${!isWatcher?`<div class="openCards">${me.hand.map(i=>`<div class="swapCard ${game.swaps.includes(i.id)?'replace':''}">${cardFace(cards[i.key],{action:waiting?'':'swapCard',value:i.id,mode:'openingcard'})}<span>${game.swaps.includes(i.id)?'将换掉此牌':'保留'}</span></div>`).join('')}</div>`:''}
 ${!waiting?btn(game.swaps.length?'更换 '+game.swaps.length+' 张并开始':'全部保留，开始对决','redraw','','go','primary big'):''}</section></div>`
}
function tokenTile(u){
 const s=game.state,a=stats(s,u),c=cards[u.key],fi=c?c.fi:s.p[u.p].fs[0]
 const chosen=game.choice,active=chosen?.id===u.id,valid=game.targets.includes(u.id),partial=chosen?.targets.includes(u.id)
 const movable=game.allowed.some(x=>x.id===u.id),own=u.p===seats(),m=marker(s,u,a)
 const flags=[active?'selected':'',valid?'aimable':'',partial?'targeted':'',movable?'usable':'',own?'friendly':'hostile',u.hq?'hq':'',a.guard?'isguard':''].join(' ')
 return `<button type="button" data-unit="${u.id}" ${u.hq?'':'data-card="'+c.id+'"'} class="unit ${flags} ${!u.hq&&Skins.isFoil(c)?'isFoil':''}" ${actAttr('aim',u.id)} style="${u.hq?factionTone(fi):tones(c)}">
 ${u.hq?u.p===1&&s.journey?.enemy>=0?CityArt.foeCard(WarCards.enemies[s.journey.enemy],u.hp):headquartersCard(fi,u.hp,true,game.seat<0?who(u.p):own?'我方':'敌方')
 :`<span class="nodeTitle">${payLabel(c,a.fee)}<b>${esc(c.name)}</b></span>
 <div class="tokenArt"><div class="tokenPortrait"><img draggable="false" alt="" src="${illustration(c)}"></div>

 </div>
 <div class="nodeStats"><b class="atk ${a.atk>c.attack?'up':a.atk<c.attack?'loss':''}">${ico('sword',15)}${a.atk}</b><em>${rolePicture(a.role)}<small class="fieldGrade" aria-label="等级 ${c.rarity}">${c.rarity}</small></em><b class="hp ${u.hp<a.baseHp?'loss':u.hp>a.baseHp?'up':''}">${u.hp}${ico('heart',14)}</b></div>`}${statusArt.strip(m,u)}</button>`
}
function lane(name,list,kind,count,showGaps){
 const ch=game.choice
 const gap=pos=>showGaps&&game.gaps.includes(pos)?`<button type="button" ${actAttr('gap',pos)} class="gap" title="${kind==='front'?'移动到前线':'部署到此处'}">${ico('plus',16)}</button>`:''
 return `<div class="lane ${kind} ${showGaps?'withGap':''}" data-line="${kind}"><div class="laneName"><b>${name}</b><span>${count}</span></div><div class="formation">${gap(0)}${list.map((u,i)=>tokenTile(u)+gap(i+1)).join('')}${!list.length&&!showGaps?`<div class="noFront"><i></i>${ico('cross',23)}<span>尚无单位占领前线</span><i></i></div>`:''}</div></div>`
}
function handFace(i,index,list){
 let c=cards[i.key],can=game.allowed.some(a=>a.id===i.id),active=game.choice?.id===i.id
 return `<button type="button" class="hcard ${Skins.isFoil(c)?'isFoil':''} ${c.unit?'handUnit':'handOrder'} ${can?'usable':''} ${active?'selected':''} ${i.armed?'armed':''}" data-hand="${i.id}" ${actAttr('playHand',i.id)} style="${tones(c)};${fanStyle(index,list.length)}" data-card="${i.key}">
 <span class="handTop">${payLabel(c)}<span>${c.unit?esc(c.name):i.armed?'已激活':c.type}</span></span><div class="handpic"><img src="${illustration(c)}" alt="" draggable="false"></div>
 <div class="handStats">${c.unit?`<strong class="atk">${ico('sword',12)}${c.attack}</strong>${rolePicture(c.role)}<b class="hp">${c.defense}${ico('heart',12)}</b>`:`<strong><i>${c.type==='反制'?'?':'!'}</i>${esc(c.name)}</strong>`}</div><div class="handText">${esc(c.desc)}</div><div class="miniGrade" aria-label="等级 ${c.rarity}">${c.rarity}</div></button>`
}
function logs(s,allLog=false){
 const list=s.log.concat(game.history).sort((a,b)=>a.no-b.no)
 return (allLog?list:list.slice(-24)).map(e=>{
  const own=e.p===seats()
  return `<div class="entry ${own?'self':'other'} ${e.kind}" ${cards[e.key]?'data-card="'+e.key+'" '+actAttr('inspect',e.key):''}><b>${e.p<0?'◆':game.seat<0?who(e.p):own?'我':'敌'}</b>${esc(e.msg)}</div>`
 }).join('')
}
function board(){
 const g=game,s=g.state,p=seats(),m=s.p[p],en=s.p[1-p],turn=playing(),watch=g.seat<0
 const ch=g.choice,allow=!!g.gaps.length,showAdvance=allow&&ch.kind==='unit',showDeploy=allow&&ch.kind==='hand'
 const frontName=s.front.length?(s.front[0].p===p?(watch?'甲方':'我方'):(watch?'乙方':'敌方'))+'前线':'前线'
 const whoTurn=g.presenting?'结算中':s.phase==='over'?'对局结束':watch?who(s.active)+'回合':turn?'我方回合':g.busy?'同步中':'对方回合'
 return `<header class="battlehead"><div class="row deskTitle">${glyph('flag','quitBattle',watch||s.phase==='over'?'离开':'退出对局')}<small>${watch?'观战':g.online?'房间 '+esc(g.room):g.campaign?.label||'AI 对决'}</small></div>
 <div class="row fightMenu">${g.campaign&&s.phase!=='over'?glyph('cards','jCards','战役卡册')+glyph('spark','jGear','随身饰品'):''}${g.online&&!watch&&s.phase!=='over'?glyph('copy','netShare','邀请观战'):''}${glyph('log','showLog','战斗记录')}${glyph('book','rules','规则说明')}${glyph('settings','settings','设置')}</div></header>
 <div class="battle-main">
 <div class="playzone">
 ${playerBar(1-p)}
 ${lane(watch?'乙方支援':'敌方支援',en.back,'upper',(en.back.length-1)+'/4',false)}
 ${lane(frontName,s.front,'front',s.front.length+'/5',showAdvance)}
 ${lane(watch?'甲方支援':'我方支援',m.back,'lower',(m.back.length-1)+'/4',showDeploy)}
 ${playerBar(p)}
 <section class="turnBox">
 <div class="turnTag ${turn?'your':''}"><span aria-label="第 ${s.p[s.active].round} 回合">${s.p[s.active].round}<small>回合</small></span></div>
 ${s.phase==='over'?btn('查看结算','result','','go','primary pass'):watch?btn('退出观战','quitBattle','','eye','pass'):btn(turn?'结束回合':whoTurn,'pass','','','primary pass',turn?'':'disabled')}
 ${watch?`<span class="turnWho">${whoTurn}</span>`:''}
 </section>
 <div class="prompts ${ch?'inputMode':''}">${ch?ico('target',16):''}<span>${promptLine()}</span>${g.direct?btn('确认使用','confirmUse','','check','primary sm'):''}${ch?btn('取消','cancelChoice','','','sm'):''}</div>
 <div class="hand" style="--n:${m.hand.length}">${watch?`<div class="watchLabel">${ico('eye',18)} <span>${esc(g.names[0])}　对阵　${esc(g.names[1])}</span></div>`:m.hand.map(handFace).join('')||'<span class="sub">手牌已空</span>'}</div>
 </div>
 </div>`
}
function syncBoard(events=[]){
 const g=game;if(!g||screen!=='battle')return
 if(g.campaign)Campaign.syncPhase(g)
 const s=g.state,arena=$('#arena')
 const handOffset=$('.hand',arena)?.scrollLeft||0
 const old=new Map($$('.unit',arena).map(el=>[+el.dataset.unit,{r:el.getBoundingClientRect(),el}]))
 clearHints();stopArrow()
 g.allowed=playing()?moves(s,g.seat):[]
 thinkingTargets()
 arena.className=s.phase==='swap'?'openingStage':'inBattle'
 arena.innerHTML=s.phase==='swap'?mulligan():board()
 if(s.phase==='swap')return
 // 竖屏手牌可横向滑动。重画选择或接收对手操作时保持原来的阅读位置。
 const hand=$('.hand',arena)
 if(handOffset)hand.scrollLeft=handOffset
 const picked=$('.hcard.selected',hand)
 if(picked&&hand.scrollWidth>hand.clientWidth&&getComputedStyle(hand).overflowX==='auto'){
  const a=hand.getBoundingClientRect(),b=picked.getBoundingClientRect()
  if(b.right>a.right)hand.scrollLeft+=b.right-a.right+3
  if(b.left<a.left)hand.scrollLeft-=a.left-b.left+3
 }
 if(events.length)animateEvents(events,old)
 if(s.phase==='over'&&!g.overSeen){
  Music.end()
  g.overSeen=true
  setTimeout(()=>{if(g===game&&screen==='battle')result()},g.finalCut||db.light||db.speed===0?85:650)
 }
}
function clearChoice(){
 if(!game||game.presenting)return
 game.choice=null;drag=null;stopArrow();syncBoard()
}
function selectHand(id,dragged=false){
 if(!game||game.presenting)return false
 const g=game,s=g.state,item=s.p[seats()].hand.find(h=>h.id===id)
 if(!item)return false
 if(!playing()){if(!dragged)inspect(item.key);return false}
 if(!dragged&&g.choice?.id===id){clearChoice();return false}
 const acts=g.allowed.filter(m=>m.id===id)
 if(!acts.length){if(!dragged)toast(blocked(s,g.seat,id));return false}
 if(!dragged&&['arm','cancel'].includes(acts[0].kind)){sendMove(acts[0]);return false}
 g.choice={kind:'hand',id,at:null,targets:[]};fx()
 syncBoard();return true
}
function selectUnit(id,dragged=false){
 if(!game||game.presenting)return false
 const g=game,s=g.state,u=find(s,id)
 if(!u)return false
 if(!dragged&&g.targets.includes(id)){targetClick(id);return true}
 if(!dragged&&g.choice?.id===id){clearChoice();return false}
 if(playing()&&g.allowed.some(a=>a.id===id)){
  g.choice={kind:'unit',id,targets:[]};syncBoard();fx();return true
 }
 if(!dragged){
  if(u.p===g.seat&&!u.hq&&playing())toast(blocked(s,g.seat,id))
  else if(g.choice)toast('请选择高亮的合法目标')
  else if(!u.hq)inspect(u.key,s,u)
  else hqModal(s.p[u.p].fs[0],u.p)
 }
 return false
}
function targetClick(id){
 if(!playing()||!game.choice||!game.targets.includes(id))return
 const ch=game.choice
 ch.targets.push(id)
 const actions=validActions()
 if(actions.length===1&&actions[0].targets.length===ch.targets.length)sendMove(actions[0])
 else syncBoard()
}
function gapClick(at){
 if(!playing()||!game.choice||!game.gaps.includes(at))return
 const g=game,ch=g.choice
 const actions=validActions().filter(a=>a.at===at)
 if(actions.length===1&&!actions[0].targets?.length)return sendMove(actions[0])
 if(!actions.length)return
 ch.at=at;syncBoard()
}
function stopArrow(){
 const line=$('#pointerline'),box=$('#floatPreview')
 if(line)line.toggleAttribute('hidden',true)
 if(box)box.hidden=true
}
function aimArrow(x,y,u){
 const g=game,ch=g?.choice
 if(!ch||!playing())return
 const line=$('#pointerline'),box=$('#floatPreview')
 if(!line||!box)return
 const from=$(ch.kind==='unit'?'[data-unit="'+ch.id+'"]':'[data-hand="'+ch.id+'"]')
 if(!from)return
 const r=from.getBoundingClientRect(),sx=r.left+r.width*.5,sy=r.top+Math.min(35,r.height*.4)
 const controlY=Math.min(y,sy)-Math.min(34,Math.abs(sy-y)*.18)
 let path='M'+sx+' '+sy+' Q'+(sx+x)/2+' '+controlY+' '+x+' '+y
 for(let el of $$('path.track,path.line',line))el.setAttribute('d',path)
 line.setAttribute('viewBox','0 0 '+innerWidth+' '+innerHeight)
 line.toggleAttribute('hidden',false);box.hidden=true
 if(!u||!g.targets.includes(u.id))return
 if(ch.kind==='unit'){
  let s=g.state,a=find(s,ch.id),pr=preview(s,a,u)
  const outcome=(unit,amount)=>`<span class="exchange"><span>${esc(label(unit))}</span><b class="${amount>=unit.hp?'lethal':amount?'':'safe'}">${amount?unit.hp+' → '+Math.max(0,unit.hp-amount):'无伤'}</b></span>`
  box.innerHTML=`<strong>${pr.ambush?'伏击先制':'交战预览'}<small>血量</small></strong>${outcome(u,pr.hit)}${outcome(a,pr.back)}<small>${pr.killedFirst?'攻击方阵亡，攻击取消':pr.can?'已计算重甲与回击':'防守方无法回击'}<br>未计额外技能及反制</small>`
 }else{
  const s=g.state,c=cards[s.p[g.seat].hand.find(i=>i.id===ch.id)?.key],ab=c.play.filter(a=>'eiujlao'.includes(a.mode))[ch.targets.length]
  if(!ab)return
  box.innerHTML=`<strong>${label(u)}</strong>${esc(ab.text)}`
 }
 box.hidden=false
 if(innerWidth>830&&innerWidth>innerHeight){
  box.style.left='auto';box.style.right='1.55vw'
  box.style.top=Math.max(43,innerHeight*.475-box.offsetHeight)+'px'
 }else{
  box.style.left='50%';box.style.top=y<innerHeight*.44?'58%':'17%';box.style.right='auto'
 }
}
function geometry(e){
 let el=document.elementFromPoint(e.clientX,e.clientY)
 return el?.closest('[data-unit],[data-act=gap],.lane,.playzone')
}
document.addEventListener('pointerdown',e=>{
 if(!game||game.presenting||dialog.open||e.button!==0||game.state.phase!=='play'||e.target.closest('[data-act=unitStatuses]'))return
 const el=e.target.closest('[data-hand],[data-unit]')
 if(!el)return
 const id=+(el.dataset.hand||el.dataset.unit)
 if(!playing()||!game.allowed.some(m=>m.id===id)||game.targets.includes(id))return
 drag={id,hand:!!el.dataset.hand,x:e.clientX,y:e.clientY,started:false,pointer:e.pointerId}
})
document.addEventListener('pointermove',e=>{
 if(!game||game.presenting||dialog.open||screen!=='battle'||game.state.phase!=='play')return
 if(drag&&drag.pointer!==e.pointerId)return
 if(drag&&!drag.started&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>7){
  if(e.pointerType==='touch'&&drag.hand&&Math.abs(e.clientX-drag.x)>Math.abs(e.clientY-drag.y)){
   const hand=$('.hand')
   if(hand&&hand.scrollWidth>hand.clientWidth&&getComputedStyle(hand).overflowX==='auto'){drag=null;return}
  }
  drag.started=true
  const go=drag.hand?selectHand(drag.id,true):selectUnit(drag.id,true)
  if(!go){drag=null;return}
 }
 const el=geometry(e),u=el?.dataset.unit?find(game.state,+el.dataset.unit):null
 if(game.choice&&(drag?.started||game.targets.length||game.gaps.length))aimArrow(e.clientX,e.clientY,u)

})
document.addEventListener('pointerup',e=>{
 if(!drag||e.pointerId!==drag.pointer)return
 const d=drag;drag=null
 if(!d.started||!game||!game.choice)return
 ignoreClicksTo=performance.now()+180
 stopArrow()
 const el=geometry(e)
 if(!el){clearChoice();return}
 if(el.dataset.act==='gap')return gapClick(+el.dataset.val)
 if(el.dataset.unit&&game.targets.includes(+el.dataset.unit))return targetClick(+el.dataset.unit)
 if(game.gaps.length){
  let lane=el.closest('.lane')
  if(lane&&(game.choice.kind==='unit'?lane.classList.contains('front'):lane.classList.contains('lower'))){
   let gaps=$$('.gap',lane).sort((a,b)=>Math.abs(a.getBoundingClientRect().left-e.clientX)-Math.abs(b.getBoundingClientRect().left-e.clientX))
   if(gaps[0])return gapClick(+gaps[0].dataset.val)
  }
 }
 if(d.hand){
  const options=validActions()
  if(options.length===1&&['arm','cancel'].includes(options[0].kind))return sendMove(options[0])
  if(game.direct&&el.closest('.playzone'))return sendMove(options[0])
 }
 // 目标或位置尚未确定，保留选择供点击完成。
})
document.addEventListener('click',e=>{if(performance.now()<ignoreClicksTo&&screen==='battle'&&!e.target.closest('#resolution')){e.preventDefault();e.stopImmediatePropagation()}},true)
document.addEventListener('pointercancel',()=>{drag=null;stopArrow()})
document.addEventListener('contextmenu',e=>{
 if(screen!=='battle'||dialog.open||!game)return
 if(game.presenting){e.preventDefault();return}
 const el=e.target.closest('[data-card],[data-unit]')
 if(!el&&!game.choice)return
 e.preventDefault()
 if(game.choice){clearChoice();return}
 const u=el.dataset.unit?find(game.state,+el.dataset.unit):null
 if(u?.hq)hqModal(game.state.p[u.p].fs[0],u.p)
 else if(el.dataset.card)inspect(el.dataset.card,game.state,u)
})
let longPress=null
function releasePress(){
 if(longPress)clearTimeout(longPress.timer)
 longPress=null
}
document.addEventListener('pointerdown',ev=>{
 releasePress()
 if(ev.pointerType!=='touch'||!game||game.presenting||screen!=='battle'||dialog.open||game.choice||ev.target.closest('[data-act=unitStatuses]'))return
 const node=ev.target.closest('[data-hand],[data-unit]')
 if(!node)return
 longPress={x:ev.clientX,y:ev.clientY,timer:setTimeout(()=>{
  releasePress()
  if(!node.isConnected||game?.choice||dialog.open||drag?.started)return
  drag=null;ignoreClicksTo=performance.now()+340
  const u=node.dataset.unit&&find(game.state,+node.dataset.unit)
  if(u?.hq)hqModal(game.state.p[u.p].fs[0],u.p)
  else if(node.dataset.card)inspect(node.dataset.card,game.state,u||null)
 },480)}
})
document.addEventListener('pointermove',ev=>{
 if(longPress&&Math.hypot(ev.clientX-longPress.x,ev.clientY-longPress.y)>6)releasePress()
})
for(const name of ['pointerup','pointercancel'])document.addEventListener(name,releasePress)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!dialog.open&&game?.choice)clearChoice()
})
function traceAttack(from,to,source){
 if(!from||!to)return
 const x=from.left+from.width/2,y=from.top+from.height/2
 const dx=to.left+to.width/2-x,dy=to.top+to.height/2-y,d=Math.hypot(dx,dy)
 if(d<1)return
 const length=Math.min(from.width*.25,26),slide=amount=>dx*length*amount/d+'px '+dy*length*amount/d+'px'
 if(source)source.animate([{translate:'0 0'},{translate:slide(-.23),offset:.18},{translate:slide(1),offset:.45},{translate:'0 0'}],{duration:330,easing:'ease-out'})
 const line=document.createElement('i')
 line.className='attackTrace';line.setAttribute('aria-hidden','true')
 Object.assign(line.style,{left:x+'px',top:y+'px',width:d+'px',rotate:Math.atan2(dy,dx)+'rad'})
 $('#arena').append(line)
 const sweep=line.animate([{clipPath:'inset(0 100% 0 0)',opacity:0},{clipPath:'inset(0 0 0 10%)',opacity:1,offset:.48},{clipPath:'inset(0 0 0 100%)',opacity:0}],{duration:360,easing:'ease-out'})
 sweep.onfinish=sweep.oncancel=()=>line.remove()
}
function aidReceipt(events){
 // 联机轮询可能一次收到多次攻击，回执只描述最近一次急救所在的行动。
 const split=e=>['strike','turn','order','deploy'].includes(e.kind)&&!e.spawn
 const i=events.findLastIndex(e=>e.kind==='heal'&&e.via&&events.some(c=>c.kind==='counter'&&c.key===e.via&&c.id===e.id))
 const first=events[i]
 if(!first)return null
 const from=events.slice(0,i).findLastIndex(split),to=events.findIndex((e,j)=>j>i&&split(e))
 events=events.slice(Math.max(0,from),to<0?events.length:to)
 const steps=events.filter(e=>e.id===first.id&&['hurt','heal'].includes(e.kind)&&Number.isFinite(e.hp))
 const a=steps[0],heals=steps.filter(e=>e.kind==='heal'&&e.via),total=heals.reduce((n,e)=>n+e.n,0)
 const path=[a.hp+(a.kind==='heal'?-a.n:a.n),...steps.map(e=>e.hp)].join(' → ').replaceAll('-','−')
 const names=Object.entries(countBy(heals.map(e=>cards[e.via].name))).map(([name,n])=>name+(n>1?' ×'+n:'')).join('、')
 return {id:first.id,p:first.p,text:names+' · '+cards[first.key].name+'  +'+total,trace:path+(events.some(e=>e.id===first.id&&e.kind==='death')?' · 阵亡':'')}
}
function showReceipt(receipt){
 const box=$('.battleNotice')
 box.hidden=false;box.classList.add('counterNotice','aidNotice')
 box.setAttribute('role','status')
 box.innerHTML='<span>'+esc(fxSide(receipt.p)+' · '+receipt.text)+'</span><b>'+esc(receipt.trace)+'</b>'
 game.receiptUntil=performance.now()+1750
 const patient=$('[data-unit="'+receipt.id+'"]')
 if(patient){patient.classList.add('treated');setTimeout(()=>patient.classList.remove('treated'),1500)}
 clearTimeout(burstTimer);burstTimer=setTimeout(()=>box.hidden=true,2450)
}
function animateEvents(events,old){
 const receipt=aidReceipt(events)
 const recent=events.filter(e=>['counter','skill','order','turn','retreat'].includes(e.kind))
 const key=events.find(e=>e.kind==='counter')||recent.find(e=>e.kind==='turn')||recent.find(e=>e.kind==='order')||recent.at(-1)
 const sound=events.find(e=>['strike','hurt','deploy','move','turn','counter'].includes(e.kind))
 if(events.some(e=>e.kind==='counter'))fx('counter')
 else if(sound)fx(sound.kind)
 if(receipt)showReceipt(receipt)
 else if(key){
  const box=$('.battleNotice')
  const side=p=>game.seat<0?who(p):ours(p)?'我方':'对方'
  if(key.kind==='counter'||!(performance.now()<game.receiptUntil)){
   box.hidden=false;box.classList.toggle('counterNotice',key.kind==='counter')
   box.classList.remove('aidNotice')
   box.setAttribute('role','status')
   box.textContent=key.kind==='turn'?game.seat<0?who(key.p)+'回合':ours(key.p)?'你的回合':'对方回合':side(key.p)+' · '+key.msg
   clearTimeout(burstTimer);burstTimer=setTimeout(()=>box.hidden=true,key.kind==='counter'?1600:840)
  }
 }
 if(db.light||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const totals=new Map()
 for(const e of events.filter(e=>['hurt','heal','block'].includes(e.kind))){
  let map=totals.get(e.id)
  if(!map){map=new Map();totals.set(e.id,map)}
  map.set(e.kind,(map.get(e.kind)||0)+e.n)
 }
 for(let e of events){
  const prev=old.get(e.id),cur=$('[data-unit="'+e.id+'"]')
  const pos=cur?.getBoundingClientRect()||prev?.r
  if(!pos)continue
  if(e.kind==='strike'){
   const victim=$('[data-unit="'+e.other+'"]')
   traceAttack(pos,victim?.getBoundingClientRect()||old.get(e.other)?.r,cur)
  }
  if(['deploy','move','skill','hurt','heal','buff','block'].includes(e.kind)&&cur){
   const dx=prev?prev.r.left-pos.left:0,dy=prev?prev.r.top-pos.top:0
   const ani={deploy:[{transform:'translateY(24px) scale(.82)',opacity:.1,filter:'brightness(2.5)'},{}],
    move:[{transform:'translate('+dx+'px,'+dy+'px)'},{}],
    hurt:[{filter:'sepia(1) saturate(6) hue-rotate(-35deg)',transform:'translateX(6px)'},{transform:'translateX(-5px)'},{}],
    heal:[{filter:'brightness(2) hue-rotate(75deg)'},{}]}[e.kind]||[{filter:'brightness(2.1)'},{}]
   const paired=e.kind==='heal'&&events.some(a=>a.id===e.id&&['hurt','block'].includes(a.kind))
   cur.animate(ani,{duration:paired?310:360,delay:paired?205:0,easing:'ease-out'})
  }
  if(['hurt','heal','block'].includes(e.kind)&&totals.has(e.id)){
   const list=totals.get(e.id);totals.delete(e.id)
   // 连续受击时只替换同一单位的旧飘字，避免上一击的回血盖在下一击上。
   $('.floatHit.deltas[data-receiver="'+e.id+'"]')?.remove()
   const el=document.createElement('div');el.className='floatHit deltas';el.dataset.receiver=e.id
   for(const [kind,n] of list){
    const mark=document.createElement('span');mark.className=kind
    mark.textContent=kind==='block'?'抵消':(kind==='heal'?'+':'−')+n
    el.append(mark)
   }
   const art=cur?.querySelector('.tokenPortrait')?.getBoundingClientRect()
   const edge=art?.bottom??(pos.top+pos.height*((cur||prev?.el)?.classList.contains('hq') ? .44 : .82))
   const size=Math.min(30,Math.max(13,Math.round(pos.width*.245)))
   el.style.fontSize=size+'px'
   el.style.left=(pos.left+pos.width/2)+'px';el.style.top=(edge-2)+'px'
   document.body.append(el)
   const fit=pos.width*.92/el.offsetWidth
   if(fit<1)el.style.fontSize=size*fit+'px'
   setTimeout(()=>el.remove(),970)
  }
 }
}
function showLog(){
 const s=game.state
 modal('战斗记录','<div id="fullLog">'+logs(s,true)+'</div>','TURN '+s.turn)
 dialog.scrollTop=dialog.scrollHeight
}
function result(){
 const g=game;if(!g||g.state.phase!=='over')return
 if(g.campaign)return Campaign.result(g)
 const s=g.state,win=s.winner===g.seat,draw=s.winner<0,title=draw?'平局':g.seat<0?esc(g.names[s.winner])+' 获胜':win?'胜利':'战败'
 fx(win?'win':'lose')
 modal('对决结算',`<div class="conclusion ${win?'victory':''}">${crest}<h1>${title}</h1><p>${esc(s.reason)}　·　共 ${s.turn} 个回合</p><div class="row">${[0,1].map(p=>`<div>${badge(s.p[p].fs[0])}<p>${esc(g.names[p])}</p><strong>${Math.max(0,hq(s,p).hp)}</strong> 血</div>`).join('<span>VS</span>')}</div></div><div class="actionline">${btn('战斗记录','showLog','','log')}${g.online?'':btn('再战一局','fightAI',g.deck,'cross')}${btn(g.online?'返回联机':'返回大厅','leaveBattle','','go','primary')}</div>`,'RESULT',null,'finish')
}
function leaveBattle(){
 const g=game;if(!g)return
 abortResolution();clearTimeout(g.aiTimer);clearHints();drag=null;game=null
 if(g.campaign)return Campaign.back(g)
 if(g.online){backLobby(g);return}
 home()
}
function quitBattle(){
 const g=game;if(!g)return
 if(g.seat<0||g.state.phase==='over'){leaveBattle();return}
 if(g.campaign)return Campaign.quit(g)
 agree('结束对决','现在退出将视为认输。',()=>sendMove({kind:'concede'}),'认输')
}
Object.assign(actMap,{
 fightAI:launchAI,
 swapCard(id){if(!game||game.presenting||game.seat<0)return;id=+id;const a=game.swaps;let i=a.indexOf(id);if(i<0)a.push(id);else a.splice(i,1);syncBoard()},
 redraw(){sendMove({kind:'swap',ids:game.swaps})},
 playHand:id=>selectHand(+id),aim:id=>selectUnit(+id),gap:at=>gapClick(+at),
 cancelChoice:clearChoice,confirmUse(){if(playing()&&game.direct)sendMove(validActions()[0])},
 pass(){if(playing())sendMove({kind:'end'})},showLog,result,quitBattle,leaveBattle
})
