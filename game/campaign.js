// 战役 UI 只通过 Voyage 提交一次动作。回放、暂停与存档共享同一个战局编号。
const Campaign=(()=>{
 const V=Voyage,W=WarCards,F=ExpeditionFight,{enemies}=W,{relicIndex}=F
 const p=db.journey=V.profile(db.journey)
 const active=()=>p.run,canResume=()=>!!p.run
 const safe=n=>Number.isSafeInteger(n)&&n>=0?n:0
 const floorName=n=>V.floors[n-1],eye=n=>`<span class="jEye">${ico('eye')}${n} 眼</span>`
 const relArt=t=>CityArt.emblem(t.icon,t.id,t.hidden?4:t.rank)
 const relicPic=t=>`<img class="jRelicPic" src="${relArt(t)}" alt="${t.name}">`
 const tiny=(title,act,value='',icon='',opts='')=>btn(title,act,value,icon,'sm',opts)
 const portrait=i=>`<img class="jFoe" src="${CityArt.hq(i)}" alt="${enemies[i]?.hall||'旅行商人'}">`
 const kindIcon={normal:'cross',elite:'sword',event:'event',shop:'shop',rest:'camp',boss:'crown',hidden:'crown'}
 Object.assign(icons,{lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',camp:'m4 21 16-5M4 16l16 5M12 2c0 5-4 5-4 9-2-1-2-2-2-3-3 8 6 9 6 9s10-2 5-10c0 2-2 3-2 3s2-5-3-8Z',crown:'M3 7l4 4 5-8 5 8 4-4-2 11H5L3 7Zm3 14h12M12 10v4',event:'M7 8a5 5 0 1 1 7 4c-2 1-2 2-2 4m0 4v.5'})
 const helper={normal:'与巡逻队交手。胜利后获得眼，从三张补给牌里选择一张。',event:'前方有人留下了线索。作出选择后，可能获得物资、遇见商人或陷入战斗。',shop:'购买饰品、五张装卡包与单卡。出售闲置物品可换回四成买价。',rest:'任选一项。恢复上限的 40%，出售至多两件物品，或花费 45 眼夺宝。'}
 let selected=null,chosen='',draft=null,mode='cards',keywordText='',scroll=0
 const ready=()=>getD(chosen)||current()
 const scoreItems=Music.items.filter(i=>i.source==='pass')
 const passItems=Skins.items.filter(i=>i.source==='pass')
 function prize(lv){
  let item=lv%2?scoreItems[(lv-1)/2]:passItems[(lv/2-1)%Math.max(1,passItems.length)]
  if(lv%2===0&&lv/2>passItems.length)item=null
  return {lv,item,coins:lv%5===0?120:lv%2?30:55}
 }
 function deposit(){
  const rec=p.last
  if(!rec?.unpaid)return
  rec.unpaid=false;rec.unseen=true;rec.rewards=[]
  db.coins=safe(db.coins)+rec.coins
  for(let n=V.level(rec.oldXp)+1;n<=V.level(p.xp);n++){
   const {item,coins}=prize(n)
   db.coins+=coins;rec.rewards.push('等级 '+n+' · '+coins+' 金币'+(item?' · '+item.name:''))
   if(item&&!db.vault.owned.includes(item.id))db.vault.owned.push(item.id)
  }
 }
 function commit(){deposit();save()}
 function passBar(){
  const lv=V.level(p.xp)
  return `<button class="jPass" ${actAttr('jPass')}><span>通行证 <b>Lv.${lv}</b></span><i><em style="width:${lv===50?100:p.xp%140/1.4}%"></em></i><small>${lv===50?'已满级':p.xp%140+' / 140'} ${ico('right')}</small></button>`
 }
 function pass(){
  const lv=V.level(p.xp)
  modal('战役通行证',`<div class="jPassIntro"><h2>都市远行 · Lv.${lv}</h2><p>战役结算时自动发放已升等级的奖励。${lv<50?'再获得 '+(140-p.xp%140)+' 经验即可升级。':'已达到最高等级。'}</p></div>
   <div class="jPassList">${Array.from({length:50},(_,i)=>{
    const {item,coins,lv:n}=prize(i+1)
    return `<section data-level="${n}" class="${n<=lv?'claimed':n===lv+1?'next':''}"><b>${num(n)}</b><span>${ico(item?.kind==='music'?'note':item?.kind==='card'?'cards':item?'shield':'star')} ${item?esc(item.name):'旅费补给'}<small>${item?.kind==='music'?'战役原声':item?.kind==='card'?'超框异画':item?'限定装扮':'金币奖励'}</small></span><strong>+${coins} 金币</strong><em>${n<=lv?'已领取':n===lv+1?'下一级':'未解锁'}</em></section>`
   }).join('')}</div>`,'SEASON 01',null,'jDialog')
  const box=$('.jPassList');box.scrollTop=Math.max(0,($('[data-level="'+Math.min(50,lv+1)+'"]',box)?.offsetTop||0)-115)
 }
 function entry(){
  const r=active()
  return `<button class="cpBanner" data-act="campaign" style="--cpCity:url('${CityArt.floor(r?.floor||1)}')"><span class="cpFlag">${ico('flag')}</span>
   <span class="cpTitle"><b>战役模式</b><small>${r?'第 '+r.floor+' 层 · '+floorName(r.floor)+' · '+esc(r.deck.name):'三层都市 · 自选路线 · 隐藏终章'}</small></span>
   <span class="cpBannerPrize">通行证　Lv.${V.level(p.xp)}</span><span class="cpGo">${r?'继续战役':'进入战役'} ${ico('go')}</span></button>`
 }
 function difficulty(){
  if(active())return
  const choices=V.challenges.map(([name,text],n)=>{
   const allowed=n<=p.ascent
   return `<button class="jLevel" ${actAttr('jLevel',n)} aria-pressed="${p.difficulty===n}" ${allowed?'':'disabled'}>
     <i>${n}</i><span><b>${name}</b><small>${text}</small></span>${ico(allowed?(n===p.difficulty?'check':'right'):'lock')}</button>`
  }).join('')
  modal('战役难度',`<p class="asktext">难度效果逐级叠加。在已开放的最高难度通过第三层，即可解锁下一档。新难度可在下次出发前选择。</p>
    <div class="jLevels">${choices}</div>`,'ASCENT',null,'jLevelModal')
 }
 const difficultyName=r=>'难度 '+(r.difficulty||0)+' · '+V.challenges[r.difficulty||0][0]
 function landing(){
  const d=ready()
  return `<div class="jLanding">
   <section class="jWelcome"><div class="jIntro"><small>THE CITY　 /　 I — III</small><h1>都市远行</h1>
   <p>从雾港出发，沿高架铁道前往白塔。抵达第三层顶端，就能为这段旅程画上句号。</p>
   <p>如果遇见一封奇怪的邀请，你也可以走得更远。</p></div>
   <div class="jMilestones">${[[p.wins,'通关'],[p.defeated.length+' / 22','击败的强敌'],[p.hidden,'隐藏胜利']].map(([value,label])=>`<span><strong>${value}</strong>${label}</span>`).join('')}</div></section>
   <section class="jTicket jPaper"><div class="jTag">DEPARTURE　 /　 01</div><h2>选择出战卡组</h2>
   ${d?`<select id="jDeck" aria-label="起始卡组">${db.decks.map(x=>`<option value="${esc(x.uid)}" ${x.uid===d.uid?'selected':''}>${esc(x.name)}</option>`).join('')}</select>
   <div class="jTeam">${d.fs.map((i,k)=>`<span style="--t:${lightFi(i)}">${sigil(i)}<b>${factions[i].name}</b><small>${k?'联盟':'主战'}</small></span>`).join('')}</div>
   <p>起始 50 张基础牌。补给和商店只提供这三个阵营的牌，少数特殊事件除外。战役中的换牌不会改动原卡组。</p>`:
   `<p>用现有的基础卡组启程。你还没有卡组，可以快速组牌，或先去构筑。</p>`}
   <div class="row">${tiny('快速组牌','jQuick','','spark')}${tiny('卡牌构筑','decks','','decks')}</div>
   <button class="jLevelSelect" data-act="jDifficulty"><span>${difficultyName(p)}</span><small>${p.ascent?'更换':'查看条件'} ${ico('right')}</small></button>
   ${btn(d?'启程':'快速组牌并启程','jStart','','go','primary big')}
   ${passBar()}<div class="row">${tiny('阵营解锁','jProgress','','cards')}${tiny('玩法','jGuide','','book')}${p.last?tiny('上次结算','jLast','','log'):''}</div></section>
  </div>`
 }
 function stats(r){
  return `<div class="jVitals"><span title="总部血量">${ico('heart')}${r.hp}<small> / ${r.maxHp}</small></span>${eye(r.eyes)}<span title="装备的饰品">${ico('spark')}${r.equipped.length}<small> / ${r.slots}</small></span></div>`
 }
 function tools(r){
  return `<div class="jTop">${stats(r)}<div class="row">${tiny('卡册','jCards','','cards')}${tiny('饰品','jGear','','spark')}${glyph('log','jLog','旅途记录')}${glyph('flag','jPause','保存与撤离')}</div></div>`
 }
 function road(r){
  const {nodes,rows,boss}=r.map,allowed=V.choices(r),visited=r.path
  const pt=n=>[n.x*100,93-n.depth*86/(rows.length-1)]
  if(!allowed.includes(selected))selected=allowed.find(k=>nodes[k].type==='normal')??allowed[0]
  const paths=nodes.flatMap(n=>n.next.map(k=>{
   const [a,b]=pt(n),[x,y]=pt(nodes[k]),done=visited.includes(n.k)&&visited.includes(k),live=visited.at(-1)===n.k
   return `<path d="M ${a} ${b} C ${a} ${(y+b)/2} ${x} ${(y+b)/2} ${x} ${y}" vector-effect="non-scaling-stroke" class="${done?'taken':live?'open':''}"/>`
  })).join('')
  const stops=nodes.map(n=>{
   const [x,y]=pt(n),past=visited.includes(n.k),enemy=enemies[n.foe],now=allowed.includes(n.k)
   const title=V.types[n.type]+(enemy?' · '+enemy.name:'')
   return `<button type="button" title="${title}" aria-label="第 ${n.depth+1} 行 ${title}" class="jStop ${n.type} ${now?'available':''} ${past?'past':''} ${n.k===visited.at(-1)?'at':''}" style="left:${x}%;top:${y}%" ${actAttr('jSelect',n.k)} aria-pressed="${selected===n.k}" ${!now?'disabled':''}>
    <i>${past?ico(n.skipped?'right':'check'):ico(kindIcon[n.type])}</i>${now?'<span>'+V.types[n.type].replace('普通战斗','战斗').replace('精英战斗','精英')+'</span>':''}
   </button>`
  }).join('')
  return `<div class="jRoute">
    <aside class="jTravel"><small class="jTag">FLOOR　${num(r.floor)}　 /　难度 ${r.difficulty}</small><h1>${floorName(r.floor)}</h1>
    <div class="jBossBrief">${portrait(boss)}<div><small>${r.floor===4?'隐藏首领':'本层首领'}</small><b>${enemies[boss].name}</b></div></div>
    <p>${r.floor===4?'单线前进，三名精英均可绕过。':r.path.length?'选择亮起的下一站。':'从底部选择出发点，沿连线向上。'}</p>
    <div class="jLegend">${Object.entries(V.types).filter(([k])=>k!=='hidden').map(([k,v])=>`<span class="${k}">${ico(kindIcon[k])} ${v}</span>`).join('')}</div>
    <div class="jSockets">${Array.from({length:r.slots},(_,i)=>{const t=relicIndex[r.equipped[i]];return `<button data-act="jGear" title="${t?.name||'空饰品栏'}">${t?relicPic(t):ico('plus')}</button>`}).join('')}</div>
    ${r.key>=0?`<p class="jKey">${ico('star')} 信物 · ${enemies[r.key].name}</p>`:''}
    ${passBar()}${tiny('阵营解锁','jProgress','','book')}</aside>
    <section class="jAtlas" aria-label="战役地图"><div class="jRoad" style="--steps:${rows.length}"><svg class="jPaths" viewBox="0 0 100 100" preserveAspectRatio="none">${paths}</svg>${stops}</div></section>
    <aside id="jDetail" class="jDetail jPaper">${preview(r,nodes[selected])}</aside>
  </div>`
 }
 function preview(r,n){
  const e=enemies[n.foe],fight=e||n.type==='normal',skip=r.floor===4&&n.type==='elite'
  return `<div class="jDestination ${n.type}">${e?portrait(n.foe):n.type==='shop'?portrait(26):`<div class="jLocation" style="background-image:url('${CityArt.floor(r.floor)}')">${ico(kindIcon[n.type])}</div>`}
   <div><small>第 ${n.depth+1} 站 · ${V.types[n.type]}</small><h2>${e?.name||({normal:'街区巡逻队',event:'陌生来客',shop:'旅行商人',rest:'灯下歇脚'})[n.type]}</h2></div></div>
   ${e?`<div class="jSkillBrief"><b>${e.hall} · ${e.tier==='elite'?25:30} 血</b>
    ${e.skills.map(t=>`<p><strong>${t.name}</strong>　${t.text}</p>`).join('')}
    <small>总部能力无法被抑制。${e.floor===1?'我方初始行动点上限 +2。':''}</small></div>`:`<p>${n.type==='normal'?'敌方总部 20 血。':''}${helper[n.type]}</p>`}
   ${e?`<small class="jHint">${n.type==='elite'?'战利品 · 00 或 000 饰品':n.type==='hidden'?'二阶段回满 30 血，清空旧牌。败北仍保留通关':'战利品 · 必得 000 饰品'}</small>`:''}
   <div class="jProceed">${skip?btn('绕过','jSkip',n.k,'right'):''}${btn(fight?'开始战斗':'前往此处','jVisit',n.k,'go','primary')}</div>`
 }
 function mini(key,action='inspect',value=key,foot=''){
  const c=cards[key]
  return `<button class="jMini" style="${tones(c)}" ${actAttr(action,value)} data-card="${key}"><img src="${illustration(c)}" alt=""><span><b>${esc(c.name)}</b><small>${c.cost} 费 · ${c.role||c.type} · ${c.rarity}${c.expedition?' · 战役':''}</small></span>${foot}</button>`
 }
 function relicBox(t,tools='',equipped=false){
  return `<div class="jRelic ${equipped?'worn':''}">${relicPic(t)}<div><strong>${t.name} <small>${t.rarity}${t.owner>=0?' · '+(t.hidden?'隐藏':'首领'):''}</small></strong>
  <p>${t.text}</p>${t.owner>=0?`<small>${enemies[t.owner].name}</small>`:''}</div>${tools}</div>`
 }
 function scene(title,eyebrow,body,foot='',cls=''){
  return `<section class="jScene jPaper ${cls}"><small class="jTag">${eyebrow}</small><h1>${title}</h1>${body}<div class="jProceed">${foot}</div></section>`
 }
 function event(r){
  const [title,desc,icon,choices]=V.events[r.event]
  return `<section class="jEncounter"><div class="jMedal"><img src="${CityArt.emblem(icon,'event'+r.event,3)}" alt=""></div>
  ${scene(title,'事件　 /　 '+num(r.event+1),`<p>${desc}</p><div class="jOptions">${choices.map(([label,ops],i)=>{
    const val=V.describe(r,ops)
    return `<button ${actAttr('jDecide',i)} ${val.ok?'':'disabled'}><span><b>${label}</b><small>${val.text}</small></span>${ico(val.ok?'go':'close')}</button>`
   }).join('')}</div>`)}</section>`
 }
 function sales(r){return tiny('出售 '+r.sales+'/'+V.saleLimit(r),'jSellMenu','','shop',!V.canSell(r)?'disabled':'')}
 function notice(r){
  return r.reveal?`<div class="jReceipt" role="status">${esc(r.reveal.msg)}${r.reveal.keys?.length?`<div class="jLoot">${r.reveal.keys.map(k=>mini(k)).join('')}</div>`:''}</div>`:''
 }
 function store(r){
  const nRelics=r.stock.filter(x=>x.kind==='relic').length
  const stock=r.stock.map((x,i)=>{
   let detail
   if(x.kind==='pack'){
    const name=x.fi<0?'随机卡包':factions[x.fi].name+'卡包'
    detail=`<div class="jPack"><span style="--t:${x.fi<0?'#fed182':lightFi(x.fi)}">${x.fi<0?ico('decks'):sigil(x.fi)}</span><b>${name}</b><small>${x.fi<0?'出战阵营随机抽取':'同阵营'} · 5 张</small></div>`
   }else if(x.kind==='relic'){
    detail=x.id?relicBox(relicIndex[x.id]):'<p>暂无存货</p>'
   }else detail=`<button class="jSingle" ${actAttr('inspect',x.id)} data-card="${x.id}"><img src="${illustration(cards[x.id])}"><b>${cards[x.id].name}</b><small>${cards[x.id].faction} · ${cards[x.id].rarity} · ${cards[x.id].expedition?'战役':'基础'}</small></button>`
   return `<article class="jGood ${x.kind} ${x.sold?'sold':''}">${detail}${btn(x.sold?'已售罄':eye(x.cost)+'　购买','jBuy',i,'','sm '+(x.sold?'':'primary'),x.sold||x.cost>r.eyes?'disabled':'')}</article>`
  })
  return `<section class="jStore jPaper"><div class="jShopHead">${portrait(26)}<div><h2>旅行商人</h2><small>本站最多出售 ${V.saleLimit(r)} 件 · 售价为买价的四成</small></div><span class="spacer"></span>${sales(r)}${btn('离开商店','jDepart','','go','primary')}</div>
   ${notice(r)}<div class="jShelf relics">${stock.slice(0,nRelics).join('')}</div><div class="jShelf">${stock.slice(nRelics).join('')}</div>
  </section>`
 }
 function camp(r){
  const free=V.canCamp(r),amount=Math.ceil(r.maxHp*.4),goods=V.reserve(r).length+r.relics.length
  const actions=[
   ['恢复','免费恢复 '+amount+' 点总部血量（上限的 40%）','jRest','heart',free&&r.hp<r.maxHp],
   [r.camp==='sell'?'继续出售':'出售','可售出闲置卡牌或饰品　'+r.sales+' / 2','jSellMenu','shop',V.canSell(r)&&goods>0],
   ['夺宝',V.treasureCost+' 眼 · 随机获得五张装卡包或饰品','jTreasure','spark',free&&r.eyes>=V.treasureCost]
  ]
  const picks=actions.map(([name,text,act,icon,ok],i)=>`<button ${actAttr(act)} ${ok?'':'disabled'} class="${r.camp===['heal','sell','treasure'][i]?'taken':''}">${ico(icon)}<span><b>${name}</b><small>${text}</small></span>${ico(r.camp===['heal','sell','treasure'][i]?'check':'right')}</button>`).join('')
  return `<section class="jEncounter"><div class="jMedal"><img src="${CityArt.emblem('焰','campfire',3)}" alt=""></div>
   ${scene('灯下歇脚','休息处　 /　 REST',`<p>${free?'站牌下的火炉还热着。每站只能选一项，出售在首笔成交时确定。':'本站已选择「'+({sell:'出售',heal:'恢复',treasure:'夺宝'})[r.camp]+'」。'}</p>
    <div class="jOptions jCampChoices">${picks}</div>${notice(r)}`,btn('继续前进','jDepart','','go','primary'))}</section>`
 }
 function reward(r){
  const box=r.reward
  return scene(esc(box.title),'战利品　 /　 SUPPLIES',`<div class="jMessages">${box.messages.map(v=>'<p>'+esc(v)+'</p>').join('')}</div>
   ${box.items.length?`<div class="jLoot">${box.items.map(k=>mini(k)).join('')}</div>`:''}
   ${box.offer.length?`<h3>选一张收入备选区</h3><div class="jOffers">${box.offer.map((id,i)=>`<div>${cardFace(cards[id],{mode:'collect',action:'inspect'})}${btn(cards[id].expedition?'收下战役卡':'收下基础卡','jClaim',i,'plus','primary')}</div>`).join('')}</div>`:''}`,
   btn(box.offer.length?'跳过选牌':box.next==='finish'?'战役结算':'继续前进','jClaim',-1,'go',box.offer.length?'':'primary'),'jReward')
 }
 function gate(r){
  return scene('第三层已通关','隐藏终章　 /　 IV',`<div class="jBossBrief">${portrait(r.key)}<div><small>信物指向</small><b>${enemies[r.key].name}</b></div></div><p>通关战绩和解锁已保存。继续将进入单线第四层，可以绕过最多三场精英战。隐藏首领有两阶段，即使战败也保留通关成绩。</p>`,
   btn('就此结算','jGate',0)+btn('进入第四层','jGate',1,'go','primary'))
 }
 function summary(){
  const t=p.last,s=t.stats
  return scene(t.won?'战役通关':'远征结束','战役结算　 /　 REPORT',`<p>${factions[t.fi].name} · ${difficultyName(t)} · ${esc(t.why)} · 第 ${t.floor} 层</p>
   ${t.unlocked?`<p class="jKey">已开放难度 ${t.unlocked} · ${V.challenges[t.unlocked][0]}</p>`:''}
   <div class="jMilestones">${[[s.normal,'普通战'],[s.elite,'精英'],[s.boss+s.hidden,'首领'],[s.events,'事件']].map(([n,k])=>`<span><strong>${n}</strong>${k}</span>`).join('')}</div>
   <div class="jPayout"><b>+${t.coins} 金币${t.difficulty>=2?'（已扣 25%）':''}</b><b>+${t.xp} 经验</b></div>${passBar()}
   ${t.rewards?.length?`<h3>已发放通行证奖励</h3>${t.rewards.map(text=>'<p>'+esc(text)+'</p>').join('')}`:''}`,
   tiny('战役记录','jLog','','log')+btn('返回营地','jDone','','go','primary'),'jSummary')
 }
 function mount(body,floor=1,r=null){
  setPage('campaign');game=null
  app.style.setProperty('--jCity',"url('"+CityArt.floor(floor)+"')")
  app.innerHTML=pageHeader('战役模式','THE CITY　 /　 '+(r?num(floor):'DEPARTURE'),'duel',glyph('book','jGuide','战役玩法')+glyph('star','jPass','战役通行证'))+
    (r?tools(r):'')+'<div class="jStage">'+body+'</div>'
  const select=$('#jDeck')
  if(select)select.onchange=()=>{chosen=select.value;open()}
  if(r?.state==='map'){
   const map=$('.jAtlas'),spot=$('.jStop[aria-pressed=true]')
   if(spot&&map)map.scrollTop=Math.max(0,spot.offsetTop-map.clientHeight*.68)
  }
 }
 function open(){
  if(screen==='battle'&&game?.online)return
  const r=active()
  if(!r){
   if(p.last?.unseen)mount(summary(),p.last.floor)
   else mount(landing())
   return
  }
  if(r.state==='battle')return resume(r)
  const page={map:road,event,shop:store,rest:camp,reward,gate}[r.state]
  mount(page(r),r.floor,r)
 }
 function proceed(ok){
  if(!ok){toast('这一步已不可用');return}
  selected=null;commit();open()
 }
 function progress(){
  const fi=active()?.deck.fs[0]??ready()?.fs[0]
  modal('阵营解锁',`<p class="asktext">以对应主战阵营出战，每达成一项永久解锁 3 张。击败次数跨战役累计。</p>
  <div class="jTable">${[fi,...factions.map(f=>f.idx).filter(i=>i!==fi)].filter(i=>factions[i]).map(i=>{
   const t=p.by[i],cards=W.lineup[i]
   return `<div><b>${factions[i].name} <small>${cards.filter(c=>V.unlocked(p,c)).length}/50</small></b>${V.milestones.map((name,k)=>`<span class="${V.unlocked(p,cards[38+3*k])?'earned':''}">${k<2?'第 '+(2+k)+' 层':(k===2?'精英 ':'首领 ')+Math.min(3,k===2?t.elite:t.boss)+'/3'} ${V.unlocked(p,cards[38+3*k])?'✓':''}</span>`).join('')}</div>`
  }).join('')}</div>`,'ARCHIVE',null,'jDialog')
 }
 function guide(){
  modal('战役玩法',`<article class="rulepage"><h3>从底部出发</h3><p>选一个明亮的地点，再确认前往。每层在首领前都有休息处。通过第三层就算胜利。四个事件可取得不同信物，最后持有的信物决定可选的第四层首领。第四层没有普通战斗，三场精英战都能绕过。</p>
  <h3>牌组和补给</h3><p>出发时携带 50 张基础牌和一件随机饰品。补给按基础牌 70%、战役牌 30% 抽取。只有出发时的三个阵营可被抽到，两个异乡事件例外。局内仍遵守同名上限，可换入联盟 000 级。敌军专属牌无法携带。</p>
  <h3>血量和眼</h3><p>标准难度带 80 血出发。普通敌人 20 血、精英 25 血、首领 30 血。精英有 1 项固定总部能力，首领有 2 项，均无法被抑制。对阵第一层精英和首领时，己方初始行动点上限增加 2。隐藏首领第二阶段重置至 30 血，清空敌方旧牌并抽 5 张。每次战后保留己方剩余血量，转层也不自动回复。</p>
  <h3>休息与交易</h3><p>在休息处可恢复上限的 40%、出售最多两件物品，或花 45 眼夺宝，三者选一。夺宝各有一半机会获得随机饰品或同阵营五张装卡包。出售按买价四成折算，眼只在本次战役有效。</p>
  <h3>难度进阶</h3><p>最高已开放难度通关第三层后，可以选择再升一级。五档效果逐级叠加。${V.challenges.slice(1).map(([title,text],i)=>'难度 '+(i+1)+'「'+title+'」'+text).join(' ')}</p>
  <h3>饰品和收录</h3><p>初始 3 个栏位，事件最多扩充至 6 个，未装备的饰品没有效果。普通来源 0、00、000 概率为 60%、30%、10%，精英掉落 00、000 为 70%、30%，首领必掉 000。每个不同的首领首次被击败后，其专属饰品加入商店。</p>
  <h3>保存与奖励</h3><p>路线、商店、换牌和每步战斗自动保存在本机。战斗中点旗帜暂离，重新进入即可续战。结算时发放金币和通行证奖励，金币用于大厅收藏。设置中可关闭战役配乐或改用自己导入的音乐。</p></article>`,'FIELD GUIDE')
 }
 function modalHold(g){
  if(!g?.campaign)return null
  clearTimeout(g.aiTimer);g.reading=true
  return ()=>{g.reading=false;if(game===g&&!g.presenting)scheduleAI()}
 }
 function inventory(which='cards',fresh=true){
  const r=active()
  if(!r)return
  const locked=r.state==='battle',selling=which==='sell'
  if(selling&&!V.canSell(r))return
  const close=modalHold(game)
  mode=which
  if(fresh){draft=[...r.deck.ids];keywordText='';scroll=0}
  const available=V.reserve({...r,deck:{...r.deck,ids:draft}})
  const entries=(list,act)=>{
   const counts=countBy(list)
   return Object.keys(counts).sort((a,b)=>compareCards(cards[a],cards[b])).map(id=>{
    const c=cards[id],canAdd=(draft.filter(k=>k===id).length<c.limit&&draft.length<50)
    const side=locked?'':selling?tiny('+'+Math.floor(V.price(c)*.4)+' 眼','jSell',id):act==='out'?glyph('minus','jRemove','移出卡组',id):tiny('加入','jAdd',id,'plus',canAdd?'':'disabled')
    return `<div class="jLine" data-key="${id}">${mini(id,'jInspect',id,'<em>×'+counts[id]+'</em>')}${side}</div>`
   }).join('')||'<p class="sub">暂无卡牌</p>'
  }
  const gear=r.relics.map(id=>{
   const t=relicIndex[id],on=r.equipped.includes(id)
   return relicBox(t,locked?(on?'<small>已装备</small>':''):selling?tiny('+'+Math.floor(V.value(t)*.4)+' 眼','jSell',id):
    tiny(on?'卸下':'装备','jWear',id,on?'minus':'plus',!on&&r.equipped.length>=r.slots?'disabled':''),on)
  }).join('')||'<p class="sub">还没有饰品</p>'
  let body=''
  if(mode==='cards'){
   body=`<div class="jEditHead"><input id="jSearch" type="search" aria-label="搜索当前牌组" placeholder="卡名、阵营、战役、关键词" value="${esc(keywordText)}">
    ${locked?'<small>战斗中只读 · 显示完整出战卡组</small>':tiny('自动换入','jAuto','','spark')+btn('保存 '+draft.length+'/50','jSaveDeck','','save','sm primary',V.deckError(r,draft)?'disabled':'')}</div>
    <p class="sub">${locked?'可以点击卡牌查看详情。':'先移出卡组中的牌，再从备选区补足 50 张。关闭窗口放弃未保存的调整。'}</p>
    <div class="jColumns"><section><h3>出战卡组 · ${draft.length}</h3>${entries(draft,'out')}</section><section><h3>备选区 · ${available.length}</h3>${entries(available,'in')}</section></div>`
  }else if(selling){
   body=`<p>剩余 ${V.saleLimit(r)-r.sales} 次出售机会。出战中的牌无法出售。${eye(r.eyes)}</p><h3>备选卡牌</h3>${entries(available,'sell')}<h3>饰品</h3>${gear}`
  }else body=`<p>已装备 ${r.equipped.length} / ${r.slots} 件。${locked?'战斗中无法更换。':'装备后从下一场对决开始生效。'}</p>${gear}`
  modal(mode==='cards'?'战役卡册':selling?'出售物品':'随身饰品',`<div class="jInventory">${body}</div>`,locked?'READ ONLY':'INVENTORY',close,'jDialog')
  const search=$('#jSearch')
  if(search){
   search.oninput=()=>{
    keywordText=search.value
    for(const el of $$('.jLine',dialog)){
     const c=cards[el.dataset.key]
     el.hidden=!(c.search+' '+(c.expedition?'战役':'基础')).includes(keywordText.trim().toLowerCase())
    }
   }
   search.oninput()
  }
  dialog.scrollTop=scroll
 }
 function changeCard(id,add){
  const r=active()
  if(!r||r.state==='battle'||!draft||!cards[id])return
  if(add){
   if(draft.length>=50||draft.filter(k=>k===id).length>=cards[id].limit||draft.filter(k=>k===id).length>=r.inventory.filter(k=>k===id).length)return
   draft.push(id)
  }else{
   const i=draft.indexOf(id);if(i<0)return
   draft.splice(i,1)
  }
  scroll=dialog.scrollTop;inventory(mode,false)
 }
 function history(){
  const r=active(),lines=r?.journal||p.last?.journal||[]
  modal('旅途记录',`<div class="jLog">${[...lines].reverse().map(msg=>'<p>'+esc(msg)+'</p>').join('')||'尚未启程'}</div>`,'TRAVEL LOG')
 }
 function resume(r){
  const b=r.battle,t=b.truth,e=enemies[t.journey.enemy]
  const campaign={id:b.id,type:b.type,floor:b.floor,music:e?.id||b.music,label:'第 '+b.floor+' 层 · '+V.types[b.type]+' · 难度 '+r.difficulty}
  enterBattle({truth:t,state:view(t,0),seat:0,online:false,deck:r.deck.uid,names:['我方',e?.name||b.name],theme:floorName(r.floor),history:b.history,campaign})
  Music.sync()
  if(t.phase==='play'&&t.active===1)scheduleAI()
 }
 function record(g){
  const r=active(),b=r?.battle
  if(!b||b.id!==g?.campaign?.id||g.online||g.seat!==0)return
  b.truth=g.truth;b.history=g.history
  if(g.truth.phase==='over'){
   if(!V.resolveBattle(p,b.id))return
   g.campaign.finished=true
  }
  commit()
 }
 function syncPhase(g){
  if(!g?.campaign||!g.state?.journey)return
  const e=enemies[g.state.journey.enemy]
  if(e&&g.campaign.music!==e.id){
   g.campaign.music=e.id;g.names[1]=e.name;Music.sync()
   if(!g.presenting)toast('第二阶段 · '+e.name)
  }
 }
 function result(g){
  record(g)
  const win=g.truth.winner===0
  fx(win?'win':'lose')
  modal('战役战报',`<div class="jReport"><small>${g.campaign.label}</small><h1>${win?'战斗胜利':p.last?.won?'三层已通关':'远征结束'}</h1>
   <p>${esc(g.names[1])} · ${esc(g.truth.reason)} · ${g.truth.turn} 回合</p>
   <p>${win?esc(p.run?.reward?.messages?.[0]):'战役经验与金币已结算'}</p></div>
   <div class="jProceed">${btn('战斗记录','showLog','','log')}${btn(win?'查看战利品':'查看结算','leaveBattle','','go','primary')}</div>`,'RESULT',null,'finish')
 }
 function quit(g){
  if(g.presenting)finishResolution()
  if(g.truth.phase==='over')return result(g)
  modal('暂停战役',`<p class="asktext">可在下次进入时从当前行动继续。认输将立即结束这次战役，并结算已有战绩。</p>
   <div class="actionline">${btn('认输','jConcede','','flag','warn')}${btn('继续战斗','dismiss')}${btn('保存离开','jPark','','save','primary')}</div>`,'PAUSE',modalHold(g),'small')
 }
 Object.assign(actMap,{
  campaign:open,jPass:pass,jGuide:guide,jProgress:progress,jLog:history,
  jDifficulty:difficulty,
  jLevel(n){
   const k=Number(n)
   if(active()||!Number.isInteger(k)||k<0||k>p.ascent)return
   p.difficulty=k;commit();open()
  },
  jTreasure(){proceed(V.treasure(p))},
  jQuick(){const d=starterDeck();if(d){chosen=d.uid;open()}},
  jStart(){
   const d=ready()||starterDeck()
   if(!d||!V.begin(p,d,uid(),Math.floor(Math.random()*4294967296)))return
   db.current=d.uid;proceed(true)
  },
  jSelect(id){
   const r=active(),key=+id
   if(!r||!V.choices(r).includes(key))return
   selected=key
   for(const b of $$('.jStop'))b.setAttribute('aria-pressed',String(+b.dataset.val===key))
   $('#jDetail').innerHTML=preview(r,r.map.nodes[key])
  },
  jVisit:id=>proceed(V.visit(p,+id)),jSkip:id=>proceed(V.visit(p,+id,true)),jDecide:id=>proceed(V.decide(p,+id)),
  jDepart:()=>proceed(V.depart(active())),jRest:()=>proceed(V.rest(active())),
  jBuy(id){const prior=window.scrollY;proceed(V.buy(p,+id));if(innerWidth>700)window.scrollTo(0,prior)},
  jSellMenu:()=>inventory('sell'),jGear:()=>inventory('gear'),jCards:()=>inventory('cards'),
  jSell(id){
   if(!V.sell(active(),id))return
   const msg=active().reveal.msg
   commit();open()
   if(V.canSell(active()))inventory('sell')
   toast(msg)
  },
  jWear(id){
   if(!V.wear(active(),id))return
   scroll=dialog.scrollTop;commit();open();inventory('gear',false)
  },
  jInspect(id){
   scroll=dialog.scrollTop
   inspect(id)
   dlgClose=()=>{if(active())inventory(mode,false)}
  },
  jAdd:id=>changeCard(id,true),jRemove:id=>changeCard(id,false),
  jAuto(){if(!active()||active().state==='battle')return;draft=V.auto(active());scroll=0;inventory('cards',false)},
  jSaveDeck(){if(!V.edit(active(),draft))return;commit();open();toast('已更新本次战役的出战卡组')},
  jClaim:i=>proceed(V.claim(p,+i)),jGate:v=>proceed(V.gate(p,!!+v)),
  jDone(){if(p.last)p.last.unseen=false;commit();open()},jLast(){if(p.last&&!active())mount(summary(),p.last.floor)},
  jPause(){
   modal('保存与离开',`<p>路线、牌库和携带的饰品已在本机自动保存。选择「结束战役」将结算战绩并清空本次行囊。</p>
    <div class="actionline">${btn('结束战役','jAbandon','','flag','warn')}${btn('保存回大厅','jHome','','save','primary')}</div>`,'CAMP',null,'small')
  },
  jAbandon(){agree('确认结束本次战役','已解锁的内容会保留，眼、备选牌和装备会随本次战役结束而清空。',()=>proceed(V.finish(p,'主动撤离')),'结束并结算')},
  jHome(){commit();home()},
  jPark(){if(!game?.campaign)return;const g=game;record(g);dismiss();abortResolution();clearTimeout(g.aiTimer);home()},
  jConcede(){if(!game?.campaign)return;dismiss();clearTimeout(game.aiTimer);sendMove({kind:'concede'})}
 })
 return {entry,open,back:open,record,quit,result,syncPhase,canResume,choose:(v,g)=>V.choose(v,g.campaign),profile:p,relicBox,progress,pass}
})()
