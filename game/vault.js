// 外观与进度共用本地存档。抽奖只从未拥有的专属藏品里抽取，操作完成后一次性保存。
const Vault=(()=>{
 const machine=/* DRAW_ART */""
 const price=80
 const kinds={card:'卡牌异画',field:'战斗场地',music:'战斗音乐',hq:'总部异画',ui:'界面主题'}
 const titles={shop:'藏品商店',draw:'星盘抽奖',owned:'我的收藏'}
 const allItems=()=>[...Skins.items,...Music.items]
 const itemFor=id=>allItems().find(i=>i.id===id)
 const currency=`<svg viewBox="0 0 24 24" class="goldCoin" aria-hidden="true"><path d="M8 1.5h8l5 4.9v10.9l-5 5.2H8l-5-5.2V6.4z" fill="#915121" stroke="#d98b36"/><path d="M8 1.5h8L21 6v9l-5 5H8l-5-5V6z" fill="#ebae45" stroke="#ffdf88"/><path d="M9 4h6l3.4 3.5v6.3L15 17H9l-3.3-3.2V7.5z" stroke="#a66a29" fill="#ffd161"/><path d="M12 6l3 4.6-3 4.4-3-4.4z" fill="#9c5b1c" stroke="none"/><path d="M4 6l4-4h5" stroke="#fff4c1"/></svg>`
 const money=n=>`<span class="vGold" aria-label="${n} 金币">${currency}${n.toLocaleString('zh-CN')}</span>`
 const meta=db.vault&&typeof db.vault==='object'?db.vault:{}
 db.vault={owned:[...new Set((Array.isArray(meta.owned)?meta.owned:[]).filter(s=>typeof s==='string'))],worn:{...meta.worn}}
 const owned=i=>!!i&&(i.source==='free'||db.vault.owned.includes(i.id))
 // 每张异画对应不同的卡。已装备的套装可以叠加，初版选项一键还原。
 const cardPack=id=>{const i=itemFor(id);return i?.kind==='card'&&i.cards.length>0&&owned(i)}
 const previous=Array.isArray(meta.sets)?meta.sets:[db.vault.worn.card]
 db.vault.sets=[...new Set(previous.filter(cardPack))]
 db.vault.worn.card=db.vault.sets.at(-1)||'original'
 const active=kind=>{
  const item=itemFor(db.vault.worn[kind])
  return item&&item.kind===kind&&owned(item)?item:allItems().find(i=>i.kind===kind&&i.source==='free')
 }
 const equipped=i=>!!i&&(i.kind==='card'&&i.cards.length?db.vault.sets.includes(i.id):active(i.kind)?.id===i.id)
 let mode='shop',filter='all',focus='',revealing=false,timer,artIndex=0,returnTo='home'
 const poolLeft=()=>allItems().filter(i=>i.source==='draw'&&!owned(i))
 function commit(cost,items,equipItem=null,remove=false){
  if(!Number.isSafeInteger(cost)||cost<0||cost>db.coins||items.some(owned))return false
  const before=db.vault,old=db.coins
  const worn={...before.worn}
  if(equipItem)worn[equipItem.kind]=equipItem.id
  let sets=before.sets
  if(equipItem?.kind==='card'){
   sets=sets.filter(k=>k!==equipItem.id)
   if(!equipItem.cards.length)sets=[]
   else if(!remove)sets.push(equipItem.id)
   worn.card=sets.at(-1)||'original'
  }
  db.vault={worn,sets,owned:before.owned.concat(items.map(i=>i.id))}
  db.coins-=cost
  if(!save()){db.vault=before;db.coins=old;return false}
  if(equipItem){
   if(equipItem.kind==='music'){Music.stopPreview();Music.sync()}
   else Skins.apply()
  }
  return true
 }
 function equip(item){
  const i=itemFor(item?.id)
  if(!i||!owned(i)||!commit(0,[],i))return false
  // 从收藏页的设置里切换主题或音乐时，底下的装备标记也应随之更新。
  if(screen==='vault'&&dialog.open&&dialog.classList.contains('pmSettings'))paint()
  return true
 }
 function door(){
  return `<div class="vDoor"><button ${actAttr('vault','shop')}>${ico('shop')}商店</button><button ${actAttr('vault','draw')}>${ico('spark')}抽奖</button><button class="vShelfLink" ${actAttr('vault','owned')}>${ico('cards')}我的收藏</button><button title="我的金币 · 战役获取" ${actAttr('goldHelp')}>${money(db.coins)}</button></div>`
 }
 Object.assign(icons,{
  shop:'M3 10v11h18V10M2 10l2-7h16l2 7M2 10q2 5 5 0 2 5 5 0 3 5 5 0 2 5 5 0M7 10l1-7m9 7-1-7M9 21v-6h6v6',
  note:'M9 17V6l12-3v11M9 9l12-3M9 17a3.5 2.6 0 1 1-7 0 3.5 2.6 0 1 1 7 0M21 14a3.5 2.6 0 1 1-7 0 3.5 2.6 0 1 1 7 0',
  uniform:'M4 6l5-3q3 5 6 0l5 3 2 5-4 2-1-3v11H7V10l-1 3-4-2z',
  image:'M3 3h18v18H3zM3 17l5-5 3 3 4-6 6 8m-13-11a1.5 1.5 0 1 1 0 3 1.5 1.5 0 1 1 0-3'
 })
 function radio(i){
  const cover=Skins.items.find(x=>x.id===(i.id==='furnace'?'rail':i.id==='silent'?'table':i.local?'signal':'library'))
  const slug=i.id.slice(5),scene=i.id.startsWith('road-')?(WarCards.enemyById[slug]?CityArt.hq(WarCards.enemyById[slug].i):CityArt.floor(Number(slug.slice(-1)))):''
  return `<span class="skinPreview vRecord ${i.id==='furnace'?'redVinyl':i.local?'blueVinyl':''}">${scene?`<span class="skinPreview"><img alt="" src="${scene}"></span>`:Skins.preview(cover)}<span class="vDisc"><i>${ico(i.id==='silent'?'mute':'note')}</i></span><small>${i.duration?esc(i.duration):'OFF'}</small></span>`
 }
 const preview=i=>i.kind==='music'?radio(i):Skins.preview(i)
 const iconFor={all:'cards',ui:'uniform',card:'decks',hq:'shield',field:'image',music:'note'}
 function label(i){
  if(equipped(i))return `<em>${ico('check')}已装备</em>`
  if(owned(i))return `<span>${i.local?'本地':i.source==='draw'?'限定':i.source==='pass'?'通行证':'已拥有'}</span>`
  return i.source==='draw'?'抽奖限定':money(i.price)
 }
 function deck(){
  const list=allItems().filter(i=>mode==='owned'?owned(i):i.source===mode)
  return Object.keys(kinds).flatMap(k=>list.filter(i=>i.kind===k&&(filter==='all'||filter===k)))
 }
 function open(next='shop',kind='all'){
  if(!titles[next]||revealing||screen==='battle')return
  if(screen!=='vault'){returnTo=screen==='campaign'?'campaign':'home';setPage('vault')}
  else {dismiss();Music.stopPreview()}
  mode=next;filter=Object.hasOwn(kinds,kind)?kind:'all';focus=''
  paint()
 }
 function paint(){
  const cost=btn(money(db.coins),'goldHelp','','','sm vBalance','title="金币来自战役胜利"')
  const names={shop:'商店',draw:'抽奖',owned:'我的收藏'}
  app.innerHTML=pageHeader(titles[mode],mode==='shop'?'BOUTIQUE':mode==='draw'?'ASTROLABE':'COLLECTION',returnTo,cost)+
  `<nav class="vTabs" aria-label="藏品菜单">${Object.entries(names).map(([k,v])=>`<button ${actAttr('vault',k)} aria-pressed="${mode===k}">${ico(k==='owned'?'cards':k==='shop'?'shop':'spark')}${v}</button>`).join('')}<span class="spacer"></span>${btn('导入音乐','addTrack','','upload','sm vUpload')}</nav><div id="vBody"></div>`
  if(mode==='draw')drawPage()
  else showShelf()
 }
 function showShelf(){
  const list=deck(),i=list.find(i=>i.id===focus)||list[0]
  focus=i?.id||''
  $('#vBody').innerHTML=`<div class="vFilter" aria-label="分类">${Object.entries({all:'全部',...kinds}).map(([kind,name])=>`<button aria-pressed="${filter===kind}" ${actAttr('vFilter',kind)}>${ico(iconFor[kind])}${name}</button>`).join('')}</div>
  <div class="vLayout">
   <article class="vHero" id="vHero">${i?hero(i):''}</article>
   <div class="vGrid" id="vGrid">${list.map(x=>`<button class="vItem" ${actAttr('vPick',x.id)} aria-pressed="${i===x}" aria-label="${esc(kinds[x.kind]+' · '+x.name)}">
    ${preview(x)}<span class="vKind">${kinds[x.kind]}</span>
    <span class="vStrip"><b>${esc(x.name)}</b>${label(x)}</span></button>`).join('')}</div>
  </div>`
 }
 function action(i,detail=false){
  if(owned(i)){
   if(equipped(i)&&i.cards?.length)return btn('卸下本套','vOff',i.id,'minus')
   if(equipped(i))return btn('已装备','vWear',i.id,'check','vOn','disabled')
   return btn('装备','vWear',i.id,'check','primary')
  }
  if(i.source==='draw'||i.source==='pass')return ''
  if(db.coins<i.price)return btn('去战役','vEarn','','flag','primary')
  return btn(detail?'购买并装备':'购买','vBuy',i.id,'shop','primary')
 }
 function hero(i){
  return `<div class="vImage">
   <button title="放大查看" aria-label="查看${esc(i.name)}详情" ${actAttr('vMore',i.id)}>${preview(i)}<span class="vZoom">${ico('expand')}</span></button></div>
   <div class="vCaption"><div class="vKicker">${kinds[i.kind]}<i></i>${i.local?'本地导入':i.source==='draw'?'抽奖限定':i.source==='free'?'初始收藏':i.source==='pass'?'战役通行证':'商店藏品'}</div>
    <h2>${esc(i.name)}</h2><p>${esc(i.desc)}</p>
    ${i.cards?.length?'<small>已解锁 '+Skins.visible(i).length+' / '+i.cards.length+' 张，可同时装备多套。</small>':''}
    ${!owned(i)?`<div class="vPrice">${money(i.price)}${db.coins<i.price?`<small>还差 ${i.price-db.coins} 金币</small>`:''}</div>`:''}
    <div class="vCtas">${i.kind==='music'&&i.id!=='silent'?btn('试听','audition',i.id,'audio'):btn(i.cards?.length||i.kind==='hq'?'查看全套':'查看详情','vMore',i.id,'eye')}${action(i)}${i.local?glyph('trash','removeTrack','移除本地音乐',i.id):''}</div>
   </div>`
 }
 function select(id){
  if(!deck().some(i=>i.id===id))return
  if(matchMedia('(max-width: 880px)').matches||focus===id){details(id);return}
  Music.stopPreview()
  focus=id
  for(const b of $$('.vItem'))b.setAttribute('aria-pressed',String(b.dataset.val===id))
  $('#vHero').innerHTML=hero(itemFor(id))
 }
 function gallery(i){
  const isCard=!!i.cards?.length
  if(!isCard&&i.kind!=='hq')return `<div class="vCover">${preview(i)}</div>`
  const keys=isCard?Skins.visible(i):factions.map(f=>f.idx)
  if(!keys.length)return `<div class="vCover vUnseen">${preview(i)}<b>击败对应敌人后，在这里查看异画。</b></div>`
  const title=j=>isCard?cards[keys[j]].name:registry[j][1]
  const label=j=>isCard?(WarCards.enemies[cards[keys[j]].foe]?.name||cards[keys[j]].faction):factions[j].name
  const one=j=>Skins.artFor(i,j)
  const fi=artIndex<keys.length?artIndex:0
  return `<div class="vAtlas">
   <div class="vLargeArt ${isCard?'vCardIll':'vHqIll'}">
    <img src="${one(fi)}" alt="${esc(title(fi))}">${glyph('left','vArtPrev','上一张',i.id)}${glyph('right','vArtNext','下一张',i.id)}
    <span>${esc(label(fi))} · ${esc(title(fi))} <b>${fi+1} / ${keys.length}</b></span>
   </div>
   <div class="vThumbs">${keys.map((k,j)=>`<button ${actAttr('vArt',i.id+'|'+j)} title="${esc(label(j)+' · '+title(j))}" aria-pressed="${fi===j}"><img loading="lazy" src="${one(j)}" alt="${esc(title(j))}"></button>`).join('')}</div></div>`
 }
 function details(id){
  const i=itemFor(id)
  if(!i||revealing||i.source==='pass'&&!owned(i))return
  Music.stopPreview()
  artIndex=0
  const canBuy=!owned(i)&&i.source==='shop'
  const audio=i.kind==='music'&&i.id!=='silent'
  const odds=i.source==='draw'&&!owned(i)
  modal(esc(i.name),`<div class="vDetail"><div id="vGallery">${gallery(i)}</div><p>${esc(i.desc)}${i.cards?.length?' 可与其他套装同时装备。':''}</p>
    <div class="vDetailActions">${canBuy?`<div>${money(i.price)}<small>${db.coins>=i.price?'购买后剩余 '+(db.coins-i.price)+' 金币':'还差 '+(i.price-db.coins)+' 金币'}</small></div>`:odds?'<small>抽奖限定 · 单件概率 '+probability(poolLeft().length)+'</small>':`<small>${i.local?'本地音乐':i.source==='draw'?'抽奖限定 · 已拥有':'已拥有'}</small>`}
     <span class="spacer"></span>${audio?btn('试听','audition',i.id,'audio'):''}${i.local?glyph('trash','removeTrack','移除本地音乐',i.id):''}${odds?btn('知道了','dismiss','','check','primary'):action(i,true)}</div>
   </div>`,kinds[i.kind],Music.stopPreview,'vModal')
 }
 function art(id,n){
  const i=itemFor(id),box=$('#vGallery')
  if(!box||!i)return
  const size=i.kind==='hq'?factions.length:Skins.visible(i).length
  if(!size||!Number.isInteger(n))return
  artIndex=(n%size+size)%size;box.innerHTML=gallery(i)
 }
 function spend(id){
  const i=itemFor(id)
  if(!i||i.source!=='shop'||owned(i)||mode!=='shop')return
  if(!dialog.open||!dialog.classList.contains('vModal'))return details(id)
  if(db.coins<i.price){toast('金币不足');return}
  if(!commit(i.price,[i],i))return
  dismiss();focus=i.id;paint();fx('win',.6,1.1);toast('已购买并装备「'+i.name+'」')
 }
 function wear(id){
  const i=itemFor(id)
  if(!i||!equip(i))return
  dismiss();focus=i.id;paint();fx('add');toast('已装备「'+i.name+'」')
 }
 function unwear(id){
  if(!cardPack(id)||!db.vault.sets.includes(id)||!commit(0,[],itemFor(id),true))return
  dismiss();focus=id;paint();toast('已卸下「'+itemFor(id).name+'」')
 }
 function earn(){
  dismiss()
  actMap.campaign()
 }
 function goldHelp(){
  modal('战役金币',`<div class="vBalanceView">${money(db.coins)}</div><p class="asktext">在「AI 对决 → 战役模式」里，战役结束时会按照战绩获得金币。经验可提升通行证等级，领取额外金币和藏品。</p><p class="sub">金币只用于购买或抽取外观和音乐。金币、进度与藏品保存在当前浏览器。</p><div class="actionline">${btn('返回','dismiss')}${btn('去战役','vEarn','','flag','primary')}</div>`,'COINS',null,'small')
 }

 const probability=n=>n?(100/n).toFixed(2).replace(/\.?0+$/,'')+'%':'已集齐'
 function drawPage(){
  const pool=allItems().filter(i=>i.source==='draw'),left=poolLeft().length,n=pool.length
  const tile=i=>`<button ${actAttr('vMore',i.id)} title="${esc(i.name)}" class="vPrize${owned(i)?' vAcquired':''}">${preview(i)}<span>${esc(i.name)}</span>${owned(i)?`<b>${ico('check')}</b>`:''}</button>`
  const roll=n=>btn(`抽 ${n} 次 ${money(price*n)}`,'vDraw',n,'',n===1?'primary':'',db.coins<n*price||left<n?'disabled':'')
  $('#vBody').innerHTML=`<div class="vRaffle">
   <div class="vMachine">
    <figure><img src="${machine}" alt="金色书签在黄铜星盘中飘动"><i></i><b></b></figure>
    <div class="vRoll">
     ${left?`<div class="vRollButtons">${roll(1)}${left>=3?roll(3):''}</div>${db.coins<price?`<p>还差 ${price-db.coins} 金币 <button class="textbtn" data-act="vEarn">去战役 ${ico('go')}</button></p>`:'<p>只用战役金币，每次必得一件未拥有的限定藏品。</p>'}`:`<h3>本期限定藏品已全部集齐</h3>${btn('查看收藏','vault','owned','cards','primary')}`}
    </div>
   </div>
   <aside class="vPool">
    <div class="vPoolTitle"><h2>限定奖池</h2><span class="spacer"></span><span>已收集 <b>${n-left} / ${n}</b></span></div>
    <div class="vPoolGrid">${pool.map(tile).join('')}</div>
    <div class="vOdds">${left?`<strong>每件概率 ${probability(left)}</strong><p>剩下 ${left} 件，等概率抽取，已拥有的不会重复。多抽时每次移除刚获得的藏品，再计算下一次概率。</p>`:`<p>全套收藏已入库，可在「我的收藏」里切换。</p>`}</div>
   </aside>
  </div>`
 }
 // 拒绝采样，任意数量的剩余物品都等概率。
 function indexOfPrize(n){
  const v=new Uint32Array(1),max=Math.floor(0x100000000/n)*n
  do{crypto.getRandomValues(v)}while(v[0]>=max)
  return v[0]%n
 }
 function draw(count){
  if(screen!=='vault'||mode!=='draw'||revealing||dialog.open||![1,3].includes(count))return
  const candidates=poolLeft(),total=count*price
  if(count>candidates.length){toast('剩余藏品不足');return}
  if(total>db.coins){toast('金币不足');return}
  const prizes=Array.from({length:count},()=>candidates.splice(indexOfPrize(candidates.length),1)[0])
  if(!commit(total,prizes))return
  revealing=true
  paint()
  const quick=db.light||matchMedia('(prefers-reduced-motion: reduce)').matches
  const win=i=>`<button ${actAttr('vMore',i.id)} class="vReveal">${preview(i)}<small>${kinds[i.kind]}</small><strong>${esc(i.name)}</strong></button>`
  const complete=()=>{
   if(!revealing)return
   clearTimeout(timer);revealing=false
   fx('win',.7)
   modal('获得限定收藏',`<div class="vResults vN${count}">${prizes.map(win).join('')}</div>
   <div class="vDetailActions"><small>剩余 ${money(db.coins)}</small><span class="spacer"></span>${btn('收下','dismiss')}${count===1?btn('立即装备','vWear',prizes[0].id,'check','primary'):btn('查看收藏','vault','owned','cards','primary')}</div>`,'NEW',null,'vModal vWin')
  }
  if(quick)return complete()
  fx('counter',.48,.92)
  modal('抽取藏品',`<button class="vRolling" data-act="vSkip"><img src="${machine}" alt=""><b></b><span>点击跳过</span></button>`,'',()=>{clearTimeout(timer);queueMicrotask(complete)},'vModal vTurn')
  actMap.vSkip=complete
  timer=setTimeout(complete,940)
 }
 Object.assign(actMap,{
  vault:v=>open(v),goldHelp,vEarn:earn,vPick:select,vMore:details,vWear:wear,vOff:unwear,vBuy:spend,
  vArtPrev:id=>art(id,artIndex-1),vArtNext:id=>art(id,artIndex+1),
  vArt(v){const [id,i]=v.split('|');art(id,Number(i))},
  vDraw:v=>draw(Number(v)),
  vFilter(v){if(filter===v)return;filter=v;focus='';Music.stopPreview();showShelf()}
 })
 document.addEventListener('keydown',e=>{
  if(screen!=='vault'||!dialog.open||!$('#vGallery .vAtlas')||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();art($('#vGallery [data-act=vArtPrev]').dataset.val,artIndex+(e.key==='ArrowLeft'?-1:1))
 })
 return {door,open,owned,active,equipped,equip}
})()
