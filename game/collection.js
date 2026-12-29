const termsRE=new RegExp(keys.join('|'),'g')
function highlight(text){return esc(text).replace(termsRE,key=>`<b class="kw" data-kw="${key}">${key}</b>`)}
// 依收录册 v4 的 14 个标准色排印。深色阵营用浅字，五指使用黑底金字。
function factionTone(i){
 const fi=factions[i].color
 const face=i===8?'#221c18':fi
 const type=['#082829','#10250e','#2b1e08','#290e06','#071c32','#361424','#162335','#1a1031','#f1c568','#fff1d0','#f4f4ff','#200811','#19120e','#091722'][i]
 const deep=['#095752','#186024','#684807','#76250d','#0c4769','#75374e','#3d4c51','#422b73','#3a2810','#5a101d','#172f68','#761c3d','#46332a','#2a4759'][i]
 return `--fi:${fi};--band:${face};--letter:${type};--deep:${deep};--light:${lightFi(i)}`
}
const tones=c=>`${factionTone(c.fi)};--aux:${c.accent}`
function badge(i){const f=factions[i];return `<span class="f-tag" style="--fi:${f.color};--light:${lightFi(i)}">${f.name}</span>`}
function roleBadge(c){return `<em class="role-tag">${c.unit?rolePicture(c.role):c.type}</em>`}
function grade(c){return `<span class="grade r${c.rank}">${c.rank?c.rarity:'衍生'}</span>`}

function payLabel(card,fee=null){
 const deployed=card.unit&&fee!=null,tag=deployed?'行动':card.unit?'部署':card.type==='反制'?'激活':'使用'
 const note=deployed?'每移动一次或攻击一次消耗 '+fee+' 点':card.unit?card.role+' 部署 '+card.cost+' 点，上场后每次行动 '+card.opCost+' 点':tag+'消耗 '+card.cost+' 点'
 if(card.unit&&!deployed)return `<span class="paySquare pair" title="${note}" aria-label="部署 ${card.cost} 行动 ${card.opCost}"><b>${card.cost}</b><em>部署</em><small>行动 <strong>${card.opCost}</strong></small></span>`
 return `<span class="paySquare ${deployed?'paid':'base'}" title="${note}" aria-label="${tag} ${deployed?fee:card.cost}"><b>${deployed?fee:card.cost}</b><em>${tag}</em></span>`
}
function cardFace(card,extra={}){
 let {action='',value=card.id,mode='',count=0,forbid='',u=null,s=null}=extra,t=u&&s?stats(s,u):null
 const title=card.name,body=(u?.muted?'已抑制，原有技能失效。':card.effect)
 const traits=t?liveTraits(s,u):card.traits
 let attack=t?t.atk:card.attack,defense=u?u.hp:card.defense,fee=t?t.fee:card.opCost
 const stat=(v,base)=>v>base?'up':v<base?'loss':''
 const name=`<h3 class="cardName ${title.length>9?'extra':title.length>7?'tight':title.length>6?'less':''}">${esc(title)}</h3>`
 const foil=Skins.isFoil(card)
 const long=body.length+traits.join('　').length
 return `<article class="cardf leafCard print ${foil?'isFoil':''} ${card.unit?'fighter':'edict'} ${mode} rank${card.rank} ${forbid?'forbid':''}" style="${tones(card)}" ${action?actAttr(action,value)+' role="button" tabindex="0"':''} data-card="${card.id}" aria-label="${esc(title)} ${card.unit?'部署 '+card.cost+' 行动 '+fee:card.type+' '+card.cost}">
 <div class="printArt">
 ${foil?`<span class="foilFrame" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`:''}
 <img alt="${esc(card.ref)}" draggable="false" src="${illustration(card)}">
 <div class="printTop">${payLabel(card,t?fee:null)}${card.unit?name:''}${card.expedition==='status'?'<span class="sigil">!</span>':sigil(card.fi)}</div>
 ${action&&mode!=='inspect'?`<button class="magnify" title="放大与出处" ${actAttr('inspect',card.id)} aria-label="查看${esc(title)}的详情">${ico('search',16)}</button>`:''}
 ${count?`<span class="inDeck">已选 ${count} / ${card.limit}</span>`:''}
 </div>
 ${card.unit?`<div class="battleMark"><b class="att ${stat(attack,card.attack)}" title="攻击力">${ico('sword',16)}${attack}</b>
 <span class="unitKind">${rolePicture(card.role)}</span>
 <b class="life ${stat(defense,card.defense)}" title="血量">${ico('heart',16)}${defense}</b></div>`:
 `<div class="orderMark" title="${card.type}"><b>${card.type==='反制'?'?':'!'}</b></div>${name}`}
 <div class="printedRules ${long>50?'xlong':long>35?'long':long<16?'short':''}">
 ${traits.length?`<div class="printedKeys">${traits.map(t=>`<span class="${t.length<=9?'oneTerm':''}">${highlight(t)}</span>`).join('　')}</div>`:''}${body?`<div>${highlight(body)}</div>`:''}
 </div>
 <div class="imprint"><span>${card.faction}</span><b class="grade r${card.rank}" aria-label="等级 ${card.rarity}" title="${card.rank?card.rarity+' 级，同名最多 '+card.limit+' 张':'衍生牌，不能直接加入卡组'}">${card.rarity}</b><span title="${esc(card.group)}">${card.unit?esc(card.group):card.type}</span></div>
 </article>`
}
function liveTraits(s,u){
 let t=stats(s,u),list=[]
 for(const k of ['Q','G','F','V','J','R','A'])if(u.flags[k])list.push(statText(k,k==='A'?t.armor:t.flags[k]))
 for(let text of coopLines(u.coop))list.push(text+(t.coop?'（生效）':'（等待）'))
 if(t.bound)list.push('束缚')
 if(t.imm)list.push('免疫')
 if(u.sink)list.push('沉沦 '+u.sink)
 if(u.trem)list.push('震颤 '+u.trem)
 if(u.burst)list.push('震颤引爆 '+u.burst)
 if(t.aura)list.push('常驻攻击 +'+t.aura)
 return list
}
function inspect(id,s=null,u=null){
 const card=cards[id];if(!card)return
 const src=WarCards.enemies[card.foe]?.wiki||refs[card.refKey],hint=card.unit?roleDesc[card.role]:card.type==='反制'?'支付费用激活，留在手牌中。再次点击可以取消。':'打出后立即执行牌面效果。'
 const terms=[...new Set([...card.keywords,...(u?liveTraits(s,u).join(' ').match(termsRE)||[]:[])])]
 let links=card.tokenId?[card.tokenId]:card.bornFrom||[]
 let context=card.unit?`部署 ${card.cost}　行动 ${card.opCost}　攻击 ${card.attack}　血量 ${card.defense}`:card.type+'费用 '+card.cost
 modal(esc(card.name),`<div class="detailgrid"><div>${cardFace(card,{mode:'inspect',s,u})}</div><div class="details"><div class="row">${card.expedition==='status'?'无阵营':badge(card.fi)}${grade(card)}<span>${card.group}</span></div><h3>${card.unit?rolePicture(card.role):""}${card.role||card.type}　·　${card.way}</h3><p>${hint}</p>
 ${card.unit&&u?`<p class="statstrip">当前　行动 ${stats(s,u).fee}　攻击 ${stats(s,u).atk}　血量 ${u.hp}</p>`:''}<p class="statstrip">印刷数值　${context}</p>${card.unit&&u?statusArt.list(marker(s,u)):''}
 ${card.unit?'<p class="priceNote"><span>部署</span> 从手牌上场时支付一次。<br><span>行动</span> 每次移动或攻击各支付一次。</p>':''}
 ${card.expedition==='status'?'<p>难度 5 的战斗状态牌。换牌后加入 1 张，另有 2 张洗入牌库。战斗结束后移除。</p>':card.foe>=0?`<p>${esc(WarCards.enemies[card.foe].name)} 专属，仅敌方可装备。</p>`:card.expedition?`<p>战役限定 · 同名上限 ${card.limit} 张，收入备选区后可换入。</p>`:card.rank?`<p>同名上限 ${card.limit} 张${card.rank===3?'，仅主阵营可携带':''}。</p>`:'<p>衍生牌只能由卡牌效果获得。</p>'}
 ${links.length?`<div class="relations">${card.tokenId?'生成':'来源'}　${links.map(k=>btn(esc(cards[k].name),'inspect',k,'right','sm')).join('')}</div>`:''}
 ${terms.map(k=>`<p><strong>${k}</strong>　${keyword[k]}</p>`).join('')}
 ${card.expedition==='status'?`<blockquote>${card.flavor}</blockquote>`:`<div class="reference"><h3>${card.foe>=0?"战役设定 · 敌方原型":card.expedition?"战役设定 · 阵营参考":"原作依据"}</h3><p>${esc(card.ref)}</p><a href="${esc(src[0])}" rel="noreferrer noopener" target="_blank">${esc(src[1])} ↗</a>${card.flavor?`<blockquote>${esc(card.flavor)}</blockquote>`:''}</div>`}</div></div>`,card.id,null,'cardDetail')
}
const lens=document.createElement('aside'),tip=document.createElement('div')
lens.className='lens';tip.className='tip';lens.hidden=tip.hidden=true
document.body.append(lens,tip)
let hoverTimer=0,hovered=null
function clearHints(){clearTimeout(hoverTimer);hovered=null;lens.hidden=tip.hidden=true}
function floatBox(node,x,y){
 let b=node.getBoundingClientRect(),w=window.innerWidth,h=window.innerHeight
 node.style.left=clamp(x+b.width+32>w?x-23-b.width:x+22,6,Math.max(6,w-b.width-7))+'px'
 node.style.top=clamp(y-b.height*.48,6,Math.max(6,h-b.height-7))+'px'
}
document.addEventListener('pointerover',ev=>{
 if(ev.pointerType==='touch'||ev.buttons)return
 let kw=ev.target.closest('[data-kw],.rolePicture[data-role],.stateGlyph[data-hint]'),el=ev.target.closest('[data-card]')
 if(!kw&&!el){clearHints();return}
 if(hovered===(kw||el))return
 clearHints();hovered=kw||el
 if(kw){
  const k=kw.dataset.kw||kw.dataset.role||kw.getAttribute('aria-label');tip.innerHTML=`<strong>${esc(k)}</strong>${esc(kw.dataset.hint||keyword[k]||roleDesc[k])}`
  ;(dialog.open?dialog:document.body).append(tip);tip.hidden=false;floatBox(tip,ev.clientX,ev.clientY);return
 }
 if(dialog.open||window.innerWidth<=760||el.classList.contains('inspect'))return
 hoverTimer=setTimeout(()=>{
  if(!el.isConnected||document.hidden||dialog.open||(screen==='battle'&&(game?.choice||drag)))return
  let c=cards[el.dataset.card];if(!c)return
  let s=game?.state,u=el.dataset.unit&&s?find(s,+el.dataset.unit):null
  lens.innerHTML=cardFace(c,{mode:'inspect',s,u})+(c.unit?`<div class="costSummary"><b>部署 ${c.cost}</b><b>行动 ${u?stats(s,u).fee:c.opCost}</b></div>`:'')
  lens.hidden=false
  const aside=screen==='editor'&&el.closest('#grid')&&$('.deckbar')?.getBoundingClientRect()
  if(aside&&aside.width&&aside.x>0){lens.style.left=clamp(aside.x+(aside.width-lens.offsetWidth)/2,6,innerWidth-lens.offsetWidth-8)+'px';lens.style.top=Math.max(8,aside.y+(aside.height-lens.offsetHeight)/2)+'px'}
  else if(screen==='battle'&&$('.inBattle')){
   const pad=Math.max(10,innerWidth*.016)
   lens.style.left=(ev.clientX<innerWidth/2?innerWidth-pad-lens.offsetWidth:pad)+'px'
   lens.style.top=Math.max(8,(innerHeight-lens.offsetHeight)*.46)+'px'
  }else floatBox(lens,ev.clientX,ev.clientY)
 },430)
})
document.addEventListener('pointerout',e=>{if(hovered&&(!e.relatedTarget||!hovered.contains(e.relatedTarget)))clearHints()})
document.addEventListener('scroll',clearHints,true)
document.addEventListener('pointerdown',clearHints,true)
document.addEventListener('keydown',e=>{
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('[role=button][data-act]')){e.preventDefault();e.target.click()}
})
function composition(d,show=true){
 return `<div class="tags">${d.fs.map((i,n)=>`<span class="deckfi">${badge(i)}${show?`<small>${d.ids.filter(id=>cards[id].fi===i).length}${n?'/10':''}</small>`:''}</span>`).join('')}</div>`
}
function curve(d){
 let bins=Array(8).fill(0)
 for(let id of d.ids)bins[Math.min(7,cards[id].cost)]++
 return `<div class="curve" aria-label="部署费用分布">${bins.map((n,i)=>`<div><em>${n||'·'}</em><b style="height:${n/Math.max(1,...bins)*28+1}px"></b><span>${i===7?'7+':i}</span></div>`).join('')}</div>`
}
function deckPreview(d){
 const pairs=Object.entries(countBy(d.ids)).map(([k,n])=>[cards[k],n]).sort((a,b)=>b[0].rank-a[0].rank||b[1]-a[1])
 return `<div class="deckart" style="--fi:${factions[d.fs[0]].color}">${pairs.slice(0,3).map(([c])=>`<img src="${illustration(c)}" alt="">`).join('')}</div>`
}
function deckList(query=''){
 const list=db.decks.filter(d=>[d.name,...d.fs.map(i=>factions[i].name),...d.ids.map(k=>cards[k].name)].join(' ').toLowerCase().includes(query.toLowerCase()))
 $('#decks').innerHTML=`<button class="addDeck frame" data-act="create">${ico('plus',41)}<strong>添加卡组</strong><small>选择一个主阵营和两个联盟</small></button>`+list.map(d=>{
  const now=d.uid===current()?.uid
  return `<section class="saved frame ${now?'current':''}"><button class="deckTop" ${actAttr('editDeck',d.uid)}>${deckPreview(d)}<div class="dtitle"><h3>${esc(d.name)}</h3><span>${now?'当前卡组':'50 / 50'}</span></div></button>${composition(d)}${curve(d)}
   <div class="row deckButtons">${btn('编辑','editDeck',d.uid,'edit','sm primary')}${btn(now?'已选':'设为当前','selectDeck',d.uid,'','sm',now?'disabled':'')}<span class="spacer"></span>${glyph('copy','copyDeck','复制',d.uid)}${glyph('edit','renameDeck','重命名',d.uid)}${glyph('trash','deleteDeck','删除',d.uid)}</div></section>`
 }).join('')+(!list.length&&query?'<p class="empty">找不到匹配的卡组。</p>':'')
}
function decks(){
 setPage('library');desk=null
 app.innerHTML=pageHeader('卡牌构筑','DECK LIBRARY','home',btn('卡牌收录册','album','','book','sm'))+`<div class="row libTools"><h3>我的卡组 <em>${db.decks.length}</em></h3><span class="spacer"></span><label class="searchbox">${ico('search',17)}<input id="deckQ" placeholder="搜索卡组、阵营或卡名"></label>
 ${btn('导入','import','','upload','sm')}${btn('导出','export','','download','sm',db.decks.length?'':'disabled')}</div><div class="deckList" id="decks"></div>
 ${db.decks.length?'':`<div class="hintline">${ico('info')} 还没有卡组。添加卡组后，可在构筑页使用「智能补全」生成 50 张牌。</div>`}`
 deckList();$('#deckQ').oninput=e=>deckList(e.target.value)
}
let selection=[],editing=null,fromDuel=false
function chooseTeams(){
 const positions=['主阵营','联盟一','联盟二']
 const valid=selection.length===3
 app.innerHTML=pageHeader('选择阵营','ALLIANCE','backPick')+
 `<div class="row selectHead"><div><h3>${valid?'三个阵营已选定':'选择'+positions[selection.length]}</h3><p class="sub">主阵营可使用全部等级，两个联盟各限 10 张且不能使用 000 级。</p></div><span class="spacer"></span>${btn('随机组合','shuffleFi','','spark')}${btn('进入构筑','beginDesk','','go','primary',valid?'':'disabled')}</div>
 <div class="alliances">${positions.map((k,i)=>{
  let fi=selection[i]
  return `<button class="ally" ${actAttr('pickFi',fi??'')} ${fi===undefined?'disabled':''}><small>${k}</small>${fi!==undefined?badge(fi)+ico('close',15):'<b>＋</b>'}</button>`
 }).join('')}</div>
 <div class="teamGrid">${factions.map(f=>{
  let a=selection.indexOf(f.idx),card=pool.find(c=>c.fi===f.idx&&c.rank===3)||pool.find(c=>c.fi===f.idx)
  if(!card)return ''
  return `<button class="team ${a!==-1?'picked':''}" style="--fi:${f.color};--light:${lightFi(f.idx)}" ${actAttr('pickFi',f.idx)}>
   <img alt="" src="${illustration(card)}"><span><strong>${f.name}</strong><em>${a<0?f.mark:positions[a]+' ✓'}</em></span>
   <p>${f.ways.join(' · ')}</p><small>${f.intro}</small></button>`
 }).join('')}</div>`
}
function startSelect(d=null){
 editing=d;selection=d?[...d.fs]:[]
 setPage('choose');chooseTeams()
}
function packFilter(){
 const opts=(array,label)=>`<option value="">${label}</option>`+array.map(x=>Array.isArray(x)?`<option value="${x[0]}">${x[1]}</option>`:`<option>${x}</option>`).join('')
 const f=desk.fs||factions.map(x=>x.idx)
 return `<section class="filters">
 ${desk.fs?`<nav class="bookmarks" aria-label="按阵营筛选"><button class="active" data-act="tabFilter" data-val="">全部</button>${f.map((i,j)=>`<button style="--fi:${lightFi(i)}" ${actAttr('tabFilter',i)}>${sigil(i)}${factions[i].name}</button>`).join('')}</nav>`:''}
 <select id="ff" ${desk.fs?'hidden':''} aria-label="阵营">${opts(f.map((i,n)=>[i,factions[i].name]),'全部阵营')}</select>
 <span class="spacer"></span><label class="searchbox">${ico('search',17)}<input id="q" autocomplete="off" placeholder="卡名 / 新卡" aria-label="搜索卡牌" title="输入「新卡」查看本次新增，也可以空格组合搜索，如「新卡 近战」"></label>
 <button class="refineToggle" data-act="refine">${ico('settings',16)}<span id="filterlabel">筛选</span>${ico('down',12)}</button>
 <div id="filtersPanel" hidden><div class="row"><h3>筛选卡牌</h3><span class="spacer"></span>${btn('重置','resetFilter','','','sm')}${glyph('close','refine','收起筛选')}</div><div class="filterGrid">
 <label>部署费用<select id="fc" aria-label="费用">${opts(['0','1','2','3','4','5','6','7','7+','8+'].map(x=>[x,x+' 费']),'不限费用')}</select></label>
 <label>类型与兵种<select id="fr" aria-label="兵种与类型">${opts(['单位',...roles,'指令','反制'],'全部类型')}</select></label>
 <label>卡牌等级<select id="fl" aria-label="等级">${opts(desk.fs?['0','00','000']:['0','00','000','衍生'],'全部等级')}</select></label>
 <label>关键词<select id="fk" aria-label="关键词">${opts(Object.keys(keyword),'全部关键词')}</select></label>
 </div><div class="row filterDone"> <span id="matches"></span><span class="spacer"></span>${btn('完成','refine','','check','primary sm')}</div></div></section>`
}
function bookSort(list){
 if(!desk.fs)return list
 const f=desk.fs
 const shape=Object.fromEntries(f.map(i=>[i,[]]))
 const grouped=new Map()
 for(const c of list){
  let id=c.fi+'/'+c.group,prev=grouped.get(id)||[]
  prev.push(c);grouped.set(id,prev)
 }
 for(let [id,a] of grouped){
  a.sort((x,y)=>Number(y.unit)-Number(x.unit)||Math.abs(x.cost-3)-Math.abs(y.cost-3)||y.rank-x.rank)
  shape[a[0].fi].push(a)
 }
 const arr=f.map(i=>{
  let groups=shape[i]
  let out=[]
  while(groups.some(a=>a.length)){
   for(let group of groups)if(group.length)out.push(group.shift())
  }
  return out
 })
 let out=[]
 while(arr.some(a=>a.length))for(let i of [0,1,0,2])if(arr[i].length){
  let index=arr[i].findIndex(c=>!out.slice(-7).some(other=>other.art===c.art))
  out.push(...arr[i].splice(Math.max(0,index),1))
 }
 return out
}
function updateTabs(){
 const v=$('#ff').value
 for(let t of $$('.bookmarks button'))t.classList.toggle('active',t.dataset.val===v)
 const n=$$('#filtersPanel select').filter(e=>e.id!=='sort'&&e.value).length
 $('#filterlabel').textContent='筛选'+(n?' · '+n:'')
 $('.refineToggle').classList.toggle('set',n>0)
}
Object.assign(actMap,{
 tabFilter(id){$('#ff').value=id;desk.page=1;paintCatalog(true)},
 refine(){let p=$('#filtersPanel');p.hidden=!p.hidden},
 flowPicker(){
  const f=factions[desk.fs[0]]
  modal('选择构筑流派',`<p class="sub">保留已选的 ${desk.ids.length} 张卡，将按流派、费用和单位比例补足 50 张。</p><div class="flowChips">${f.ways.map((way,i)=>btn(way,'chooseFlow',i,'spark',desk.style===i?'active':'')).join('')}</div>`,'',null,'small')
 },
 chooseFlow(n){desk.style=+n;$('#flowName').textContent=factions[desk.fs[0]].ways[desk.style];dismiss()},
 curveDialog(){modal('费用曲线',curve(desk)+`<p class="asktext sub">单位 ${desk.ids.filter(id=>cards[id].unit).length}　指令 ${desk.ids.filter(id=>cards[id].type==='指令').length}　反制 ${desk.ids.filter(id=>cards[id].type==='反制').length}</p>`,'',null,'small')}
})
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.filters')&&$('#filtersPanel'))$('#filtersPanel').hidden=true})
function filterCards(){
 const val=id=>$('#'+id)?.value??'',query=val('q').trim().toLowerCase(),f=val('ff'),cost=val('fc'),r=val('fr'),l=val('fl'),k=val('fk')
 const allCards=desk.fs?pool.filter(c=>desk.fs.includes(c.fi)&&(c.fi===desk.fs[0]||c.rank<3)):albumList()
 const terms=query.split(/\s+/).filter(Boolean)
 const matches=(c,w)=>w==='新卡'||w==='新增'?c.isNew:roles.includes(w)?w===c.role:c.search.includes(w)
 let list=allCards.filter(c=>terms.every(w=>matches(c,w))&&(!f||c.fi===+f)&&(!cost||(cost.endsWith('+')?c.cost>=parseInt(cost):c.cost===+cost))&&(!r||[c.type,c.role].includes(r))&&(!l||l===c.rarity)&&(!k||c.keywords.includes(k)))
 const sort=val('sort')
 if(!sort)return bookSort(list)
 if(sort!=='order')list.sort((a,b)=>(sort==='grade'?b.rank-a.rank:sort==='atk'?b.attack-a.attack:sort==='hp'?b.defense-a.defense:0)||compareCards(a,b))
 return list
}
const shelves={base:'基础卡',player:'战役卡',elite:'精英',boss:'首领',hidden:'隐藏首领',relic:'饰品'}
function albumList(){
 const p=Campaign.profile,scope=desk.shelf||'base'
 if(scope==='base')return all
 return WarCards.extra.filter(c=>c.expedition===scope&&Voyage.unlocked(p,c)&&(c.foe<0||!$('#foeFilter')?.value||c.foe===+$('#foeFilter').value))
}
function albumScope(scope){
 if(!Object.hasOwn(shelves,scope)||screen!=='album')return
 desk.shelf=scope
 $('#q').value=''
 for(const el of $$('.filters select'))el.value=''
 $$('.albumTabs button').forEach(b=>b.setAttribute('aria-pressed',String(scope===b.dataset.val)))
 const enemy=$('#foeFilter'),foes=WarCards.enemies.filter(e=>e.tier===scope&&Campaign.profile.defeated.includes(e.root))
 enemy.innerHTML='<option value="">全部敌人</option>'+foes.map(e=>`<option value="${e.i}">${e.name}</option>`).join('')
 enemy.hidden=!foes.length
 $('#ff').hidden=scope==='relic'||foes.length>0
 $('.refineToggle').hidden=$('#sort').hidden=scope==='relic'
 $('#filtersPanel').hidden=true
 $('#q').placeholder=scope==='relic'?'搜索饰品或效果':'卡名 / 关键词'
 paintCatalog(true)
}
actMap.albumScope=albumScope
function paintCatalog(scroll=false){
 if(desk.fs)return paintRack(scroll)
 const relic=desk.shelf==='relic',q=$('#q').value.trim(),p=Campaign.profile
 const list=relic?ExpeditionFight.relics.filter(t=>p.seen.includes(t.id)&&(t.name+t.text+t.rarity).includes(q)):filterCards()
 const scroller=$('#cardscroll'),grid=$('#grid')
 grid.classList.toggle('relicAlbum',relic)
 $('#total').textContent=list.length+(relic?' 件':' 张')
 $('#matches').textContent='共 '+list.length+' 张'
 $('#albumHint').textContent=({base:'点击查看详情',player:'按主战阵营解锁',relic:'只收录已发现的饰品'})[desk.shelf]||'只展示已击败的敌人'
 updateTabs()
 grid.innerHTML=''
 if(scroll)scroller.scrollTop=0
 let n=0
 const append=()=>{
  if(n>=list.length)return
  const batch=list.slice(n,n+24)
  n+=batch.length
  grid.insertAdjacentHTML('beforeend',batch.map(c=>relic?Campaign.relicBox(c):cardFace(c,{mode:'collect',action:'inspect'})).join(''))
 }
 if(!list.length)grid.innerHTML='<p class="empty">'+(relic?'战役中发现饰品后即可在此查看。':desk.shelf!=='base'&&!albumList().length?'击败对应的敌人后，即可在此查阅整套专属牌。':'没有符合条件的卡牌。')+'</p>'
 else append()
 scroller.onscroll=()=>{if(scroller.scrollTop+scroller.clientHeight+800>=scroller.scrollHeight)append()}
 scroller.onkeydown=e=>{if(e.key==='End'&&n<list.length){e.preventDefault();append();scroller.scrollTop=scroller.scrollHeight}}
}
let albumBack='home'
function openDesk(data=null){

 desk=data?{...data,fs:[...data.fs],ids:[...data.ids],page:1,style:data.style||0,dirty:false}:{ids:[],page:1}
 setPage(data?'editor':'album')
 if(data)return openRack()
 app.innerHTML=pageHeader('卡牌收录册','CARD CATALOGUE',albumBack,btn('资料出处','sources','','book','sm'))+
 `<nav class="albumTabs" aria-label="收录范围">${Object.entries(shelves).map(([k,label])=>`<button aria-pressed="${k==='base'}" ${actAttr('albumScope',k)}>${label}</button>`).join('')}<span class="spacer"></span>${btn('解锁进度','jProgress','','star','sm')}</nav><div class="desk"><section class="catalog">${packFilter().replace('<span class="spacer">','<select id="foeFilter" aria-label="已击败的敌人" hidden></select><span class="spacer">')}
 <div class="row gridHead"><b id="total"></b><small id="albumHint">点击卡牌查看详情</small><span class="spacer"></span><select id="sort" aria-label="排序"><option value="">默认顺序</option><option value="cost">费用升序</option><option value="grade">等级优先</option><option value="atk">攻击力</option><option value="hp">血量</option><option value="order">收录顺序</option></select></div>
 <div id="cardscroll" tabindex="0"><div id="grid"></div></div></section></div>`
 const filter=()=>{desk.page=1;paintCatalog(true)}
 $('#q').oninput=filter
 for(let t of $$('.filters select,#sort'))t.onchange=filter
 $('#grid').oncontextmenu=e=>{let el=e.target.closest('[data-card]');if(el){e.preventDefault();inspect(el.dataset.card)}}
 paintCatalog()
}
function adjust(id,n){
 if(!desk?.fs)return
 if(n>0){
  const why=addProblem(desk,id)
  if(why){toast(why);return}
  desk.ids.push(id);fx('add')
 }else{
  let i=desk.ids.lastIndexOf(id);if(i<0)return
  desk.ids.splice(i,1);fx('drop')
 }
 desk.dirty=true
 deskTotals(n>0?id:null);paintCatalog()
}
const getD=id=>db.decks.find(d=>d.uid===id)
function rename(id,clone){
 let d=getD(id)
 modal(clone?'复制卡组':'重命名卡组',`<label class="formline">名称<input id="rename" maxlength="24" value="${esc(clone?d.name.slice(0,20)+' 副本':d.name)}"></label><div class="actionline">${btn('取消','dismiss')}${btn('保存','saveRename','','check','primary')}</div>`,'',null,'small')
 let input=$('#rename');input.focus();input.select()
 actMap.saveRename=()=>{
  const name=input.value.trim();if(!name){input.focus();return}
  if(clone)db.decks.push({...d,uid:uid(),name,ids:[...d.ids],fs:[...d.fs]});else d.name=name
  save();decks()
 }
 input.onkeydown=e=>{if(e.key==='Enter')actMap.saveRename()}
}
function exportFile(){
 const blob=new Blob([JSON.stringify({version:1,decks:db.decks},null,2)],{type:'application/json'})
 let link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='月亮计划-我的卡组.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
function importFile(){
 const input=document.createElement('input');input.type='file';input.accept='.json'
 input.onchange=async()=>{
  let file=input.files[0];if(!file)return
  try{
   if(file.size>2097152)throw Error('卡组文件过大')
   let raw=JSON.parse((await file.text()).replace(/^\uFEFF/,'')),list=[]
   if(raw.version!==1||!Array.isArray(raw.decks)||!raw.decks.length||raw.decks.length>250)throw Error('文件格式不正确')
   for(let item of raw.decks){
    const err=validate(item);if(err)throw Error(err)
    list.push({name:String(item.name||'导入卡组').slice(0,24),uid:uid(),fs:item.fs.slice(),ids:item.ids.slice(),style:[0,1,2].includes(item.style)?item.style:0})
   }
   db.decks.push(...list);save();decks();toast('已导入 '+list.length+' 套卡组')
  }catch(e){toast('导入失败 · '+e.message)}
 }
 input.click()
}
function duel(){
 setPage('duelChoice')
 app.classList.toggle('soloPair',db.decks.length<2)
 app.innerHTML=pageHeader('AI 对决','SOLO MATCH')+Campaign.entry()+`<div class="duelLead"><h2>自由对决</h2><p>对手会随机结盟，按流派构筑 50 张牌。</p></div>
 ${db.decks.length?'':`<section class="duelEmpty"><img src="${hallArt?.build||bookArt('decks')}" alt=""><div><h3>准备第一套卡组</h3><p>快速生成一套 50 张的卡组，或自己选择阵营和卡牌。</p></div><div class="row">${btn('自己构筑','buildForDuel','','plus')}${btn('快速组牌','starterDuel','','spark','primary')}</div></section>`}
 <div class="deckList">${[...db.decks].sort((a,b)=>(b.uid===db.current)-(a.uid===db.current)).map(d=>`<section class="saved frame"><button class="deckTop" ${actAttr('fightAI',d.uid)}>${deckPreview(d)}<div class="dtitle"><h3>${esc(d.name)}</h3><span>${d.uid===db.current?'当前卡组':'50 张'}</span></div></button>${composition(d)}${curve(d)}<div class="row">${btn('编辑','editDeck',d.uid,'edit','sm')}<span class="spacer"></span>${btn('开始对决','fightAI',d.uid,'cross','primary')}</div></section>`).join('')}</div>`
}
Object.assign(actMap,{
 decks:()=>{fromDuel=false;decks()},album(){albumBack=screen==='library'?'decks':'home';openDesk()},inspect:(id,el)=>inspect(id,game?.state,el?.dataset.entity&&game?find(game.state,+el.dataset.entity):null),duel,create:()=>startSelect(),
 starterDuel(){if(starterDeck())duel()},
 buildForDuel:()=>{fromDuel=true;startSelect()},
 selectDeck(id){db.current=id;save();deckList($('#deckQ').value);toast('已设为当前卡组')},
 copyDeck:id=>rename(id,true),renameDeck:id=>rename(id,false),
 deleteDeck(id){
  agree('删除卡组','确定删除「'+esc(getD(id).name)+'」吗？',()=>{db.decks=db.decks.filter(d=>d.uid!==id);if(db.current===id)db.current=db.decks[0]?.uid||'';save();decks()},'删除')
 },
 editDeck:id=>{fromDuel=screen==='duelChoice';openDesk(getD(id))},import:importFile,export:exportFile,
 pickFi(v){
  const i=+v
  if(selection.includes(i))selection.splice(selection.indexOf(i),1)
  else if(selection.length===3){toast('已选满。先点击一个已选阵营移除它。');return}
  else selection.push(i)
  chooseTeams()
 },
 shuffleFi(){selection=shuffle(factions.filter(f=>pool.some(c=>c.fi===f.idx)).map(f=>f.idx)).slice(0,3);chooseTeams()},
 backPick(){if(editing){let d=editing;openDesk(d);desk.dirty=d.dirty}else if(fromDuel)home();else decks()},
 beginDesk(){
  if(selection.length!==3)return
  const team=factions[selection[0]],d={name:editing?.name||team.name+' · '+team.ways[0],fs:selection,ids:[],uid:editing?.uid||uid(),style:0}
  if(editing){for(let id of editing.ids)if(!addProblem(d,id))d.ids.push(id)}
  openDesk(d);desk.dirty=!!editing
  if(editing&&editing.ids.length>d.ids.length)toast('已移除 '+(editing.ids.length-d.ids.length)+' 张不符合新阵营的牌')
 },
 editFi:()=>startSelect(desk),
 resetFilter(){for(let el of $$('.filters input,.filters select:not(#sort)'))el.value='';desk.page=1;paintCatalog(true)},

 cardAdd:id=>adjust(id,1),deckPlus:id=>adjust(id,1),deckMinus:id=>adjust(id,-1),
 tray(){
  const panel=$('.deckbar');if(!panel)return
  const open=panel.classList.toggle('unfold')
  $('.rackShade').hidden=!open
  $('.rackOpen').setAttribute('aria-expanded',open)
  if(open)$('.rackClose').focus()
  else $('.rackOpen').focus()
 },
 clear(){agree('清空已选卡牌','保留卡组名称与阵营，移除编辑中的全部选牌。',()=>{desk.ids=[];desk.dirty=true;deskTotals();paintCatalog()},'清空')},
 fill(){
  const name=factions[desk.fs[0]].ways[desk.style]
  if(!desk.ids.length&&(!getD(desk.uid))&&factions[desk.fs[0]].ways.some(w=>desk.name===factions[desk.fs[0]].name+' · '+w)){
   desk.name=factions[desk.fs[0]].name+' · '+name;$('#deckName').value=desk.name
  }
  desk.ids=build(desk.fs,desk.style,desk.ids).ids;desk.dirty=true;deskTotals();paintCatalog()
  toast('已按「'+name+'」补全 50 张')
 },
 saveDeck(){
  const err=validate(desk);if(err){toast(err);return}
  const name=desk.name.trim();if(!name){$('#deckName').focus();return}
  const updated={uid:desk.uid,name,fs:[...desk.fs],ids:[...desk.ids],style:desk.style}
  const pos=db.decks.findIndex(d=>d.uid===updated.uid)
  if(pos<0)db.decks.unshift(updated);else db.decks[pos]=updated
  db.current=updated.uid;const ok=save();desk=null
  if(fromDuel){fromDuel=false;duel()}else decks()
  if(ok)toast('已保存「'+name+'」')
 },
 exitDesk(){
  function leave(){if(fromDuel){fromDuel=false;db.decks.length?duel():home()}else decks()}
  if(desk.dirty)agree('离开构筑','尚未保存的修改会丢失。',leave,'放弃修改');else leave()
 }
})
