// 构筑页是两块独立滚动区。卡面按实际筛选结果排列，增减时只刷新数量和清单。
function openRack(){
 const main=desk.fs[0],team=factions[main]
 app.innerHTML=`<div class="rack desk editing">
 <section class="catalog" aria-label="可选卡牌">
 ${packFilter()}
 <div id="cardscroll" tabindex="0" aria-label="卡牌列表"><div id="grid"></div></div>
 </section>
 <button class="rackShade" aria-label="收起卡组" data-act="tray" hidden></button>
 <aside class="deckbar rackDeck" aria-label="已选卡组" style="${factionTone(main)}">
  <header class="rackHead">
   <button class="rackHQ" title="${registry[main][1]} · 总部 20 血，点击查看" aria-label="查看${registry[main][1]}，总部 20 血" ${actAttr('hqInfo',main)}>${sigil(main)}<small>20</small></button>
   <label title="编辑卡组名"><input id="deckName" aria-label="卡组名称" placeholder="卡组名称" maxlength="24" value="${esc(desk.name)}">${ico('edit',14)}</label>
   ${glyph('settings','deckOptions','卡组设置','','rackConfig')}
   <button class="rackClose showRight" data-act="tray" aria-label="收起清单">${ico('close',20)}</button>
  </header>
  <div id="rightCards" aria-label="按费用升序排列的卡组清单"></div>
  <div class="rackTools">
   <button class="rackFlow" data-act="flowPicker" title="选择构筑流派"><span id="flowName">${team.ways[desk.style]||team.ways[0]}</span>${ico('down',12)}</button>
   <button data-act="curveDialog" title="查看费用曲线与类型分布" aria-label="费用曲线" class="rackCurve"><i></i><i></i><i></i><i></i><i></i></button>
   <button id="autoFill" data-act="fill" title="保留已选牌，智能补全至 50 张">${ico('spark',15)}智能补全</button>
  </div>
  <footer class="rackFoot">
   <div id="teamline"></div>
   <button class="rackAmount" data-act="curveDialog" title="卡组总数，点击查看费用曲线">${ico('decks',24)}<strong id="decksize"></strong></button>
   <button id="deckSave" data-act="saveDeck" aria-label="保存卡组" disabled>${ico('check',29)}</button>
  </footer>
 </aside>
 </div>`
 const bar=$('.rack .filters'),nav=$('.bookmarks',bar)
 bar.querySelector('.spacer').remove()
 bar.insertAdjacentHTML('afterbegin',`<button data-act="exitDesk" class="rackBack" title="返回我的卡组" aria-label="返回我的卡组">${ico('back',20)}${crest}</button>`)
 bar.insertAdjacentHTML('beforeend',`<nav class="costRail" aria-label="出牌费用筛选">${['','0','1','2','3','4','5','6','7','8+'].map(s=>`<button title="${s?s==='8+'?'8 费及以上':s+' 费':'不限费用'}" ${actAttr('cost',s)}>${s||'全'}</button>`).join('')}</nav>
 <b id="total" title="符合筛选条件的卡牌数量"></b>
 <select id="sort" aria-label="排序"><option value="cost">费用升序</option><option value="">阵营交错</option><option value="grade">等级优先</option><option value="atk">攻击力</option><option value="hp">血量</option><option value="order">收录顺序</option></select>
 <button class="rackOpen showRight" data-act="tray" aria-expanded="false">${ico('decks',16)}<b id="mobiledcount"></b></button>`)
 nav.innerHTML=`<button data-act="tabFilter" data-val="" title="全部阵营" aria-label="全部阵营">${ico('cards',19)}</button>`+desk.fs.map(fi=>`<button style="${factionTone(fi)}" ${actAttr('tabFilter',fi)} title="${factions[fi].name}" aria-label="${factions[fi].name}">${sigil(fi)}</button>`).join('')
 sizeRackFilters()
 $('#q').type='search'
 $('#q').oninput=()=>paintRack(true)
 for(const t of $$('.rack .filters select'))t.onchange=()=>paintRack(true)
 const name=$('#deckName')
 name.oninput=()=>{desk.name=name.value;desk.dirty=true;updateRackSave()}
 name.onkeydown=e=>{if(e.key==='Enter')name.blur()}
 $('#grid').oncontextmenu=e=>{let el=e.target.closest('[data-card]');if(!el)return;e.preventDefault();adjust(el.dataset.card,-1)}
 $('#rightCards').oncontextmenu=e=>{let el=e.target.closest('[data-card]');if(!el)return;e.preventDefault();inspect(el.dataset.card)}
 deskTotals();paintRack(true)
}
function sizeRackFilters(){
 const bar=$('.rack .filters')
 if(!bar)return
 const side=$('.filterGrid',bar)
 const mobile=innerWidth<=830
 if(!$('.rackExtra',side))side.insertAdjacentHTML('beforeend','<label class="rackExtra">阵营</label><label class="rackExtra">排序</label>')
 const [fi,order]=$$('.rackExtra',side)
 const picker=$('#ff'),sort=$('#sort')
 if(mobile&&picker.parentElement!==fi){fi.append(picker);order.append(sort)}
 if(!mobile&&picker.parentElement!==bar)bar.append(picker,sort)
 picker.hidden=!mobile
 if(innerWidth>960&&$('.rackDeck.unfold'))actMap.tray()
}
window.addEventListener('resize',sizeRackFilters)
function paintRack(rebuild=false){
 const qty=countBy(desk.ids),grid=$('#grid')
 if(rebuild||!grid.children.length){
  clearHints()
  const list=filterCards()
  $('#total').textContent=list.length+' 张'
  $('#matches').textContent='共 '+list.length+' 张'
  updateTabs()
  for(const el of $$('.costRail button,.bookmarks button')){
   const active=el.dataset.val===$(el.dataset.act==='cost'?'#fc':'#ff').value
   el.classList.toggle('picked',active);el.setAttribute('aria-pressed',active)
  }
  grid.innerHTML=list.map(c=>`<div class="rackSlot" data-key="${c.id}">
   ${cardFace(c,{mode:'collect',action:'cardAdd'})}
   <button type="button" class="copyRail" ${actAttr('copySlot',c.id)}>${Array.from({length:c.limit},()=>'<i></i>').join('')}</button>
  </div>`).join('')||`<div class="rackEmpty">${ico('search',28)}<p>没有符合条件的卡牌</p>${btn('重置筛选','resetFilter','','','sm')}</div>`
  $('#cardscroll').scrollTop=0
  for(const el of $$('.rackSlot article',grid))el.draggable=true
 }
 for(const slot of $$('.rackSlot',grid)){
  const id=slot.dataset.key,c=cards[id],n=qty[id]||0
  if(slot.dataset.copies===String(n))continue
  slot.dataset.copies=n
  const tabs=$('.copyRail',slot)
  tabs.title='已选 '+n+' / '+c.limit+' 张 · '+(n?'点击减少一张':'点击加入一张')
  tabs.setAttribute('aria-label',c.name+'，'+tabs.title)
  Array.from(tabs.children).forEach((el,i)=>el.classList.toggle('filled',i<n))
  slot.classList.toggle('atLimit',n===c.limit)
 }
}
function updateRackSave(){
 const why=validate(desk)||(!desk.name.trim()?'请输入卡组名称':'')
 const save=$('#deckSave');save.disabled=!!why;save.title=why||'保存卡组'
}
function rowHTML(c,n){
 const reason=addProblem(desk,c.id),price=c.unit?'部署 '+c.cost+' · 行动 '+c.opCost:(c.type==='反制'?'激活 ':'使用 ')+c.cost
 return `<div class="rackRow" style="${tones(c)}" data-card="${c.id}">
  <button class="rackLine" ${actAttr('deckMinus',c.id)} aria-label="${esc(c.name)} ${n} 张，移除一张" title="${esc(c.name)} · ${price} · 点击减一张">
    <span class="rowPrice"><b>${c.cost}</b>${c.unit?`<small>${c.opCost}</small>`:''}</span>
    <span class="rowName">${esc(c.name)}</span>${sigil(c.fi)}
  </button>
  <button class="rowImage" ${actAttr('inspect',c.id)} title="查看${esc(c.name)}"><img alt="${esc(c.name)}" src="${illustration(c)}" draggable="false"></button>
  <button class="rowQuantity" title="${reason||'点击加一张'}" aria-label="${esc(c.name)}，已选 ${n} 张${reason?'':'，点击增加一张'}" ${actAttr('deckPlus',c.id)} ${reason?'disabled':''}><span>${n}</span></button>
 </div>`
}
function deskTotals(added=null){
 const n=desk.ids.length,qty=countBy(desk.ids),side=$('#rightCards'),offset=side.scrollTop
 $('#decksize').textContent=n+' / 50'
 $('#decksize').classList.toggle('gold',n===50)
 $('#mobiledcount').textContent=n+' / 50'
 updateRackSave()
 $('#teamline').innerHTML=desk.fs.map((fi,j)=>{
  const count=desk.ids.filter(id=>cards[id].fi===fi).length
  const label=(j?'联盟':'主阵营')+' · '+factions[fi].name+' '+count+(j?'/10':'')+' 张'
  return `<button class="footFi" style="${factionTone(fi)}" title="${label} · 筛选阵营" aria-label="${label}" ${actAttr('footFilter',fi)}>${sigil(fi)}<span>${count}${j?'<small>/10</small>':''}</span></button>`
 }).join('')
 side.innerHTML=n?Object.keys(qty).map(id=>cards[id]).sort(compareCards).map(c=>rowHTML(c,qty[c.id])).join(''):`<div class="rackBlank">${headquartersCard(desk.fs[0],20,true,'')}<strong>点击卡牌加入卡组</strong><p>也可以选择流派，智能补全 50 张</p></div>`
 side.scrollTop=offset
 if(added){
  const row=$('[data-card="'+added+'"]',side),r=row.getBoundingClientRect(),b=side.getBoundingClientRect()
  if(r.top<b.top||r.bottom>b.bottom)side.scrollTop+=r.top-b.top-(b.height-r.height)/2
  row.classList.add('fresh')
 }
 $('#autoFill').disabled=n===50
 $('#autoFill').title=n===50?'已选满 50 张':'智能补全剩余 '+(50-n)+' 张'
}
Object.assign(actMap,{
 cost(value){$('#fc').value=$('#fc').value===value?'':value;paintRack(true)},
 copySlot(id){adjust(id,desk.ids.includes(id)?-1:1)},
 footFilter(fi){
  if($('.deckbar.unfold'))actMap.tray()
  actMap.tabFilter($('#ff').value===String(fi)?'':fi)
 },
 deckOptions(){
  modal('卡组设置',`<div class="rackActions">
  <div class="row">${composition(desk)}</div>${curve(desk)}
  <p>${['单位','指令','反制'].map(x=>x+' '+desk.ids.filter(k=>cards[k].type===x).length).join('　')}</p>
  <div class="actionline">${btn('查看总部','rackInfo','','shield','sm')}${btn('变更阵营','editFi','','decks','sm')}${btn('清空卡组','rackClear','','trash','sm',desk.ids.length?'':'disabled')}</div>
  <p class="sub">金色大数字是出牌费用，青色小数字是行动费用。下方每枚亮起的牌签代表已选一张。</p>
  <p class="sub">点击卡牌加一张，点击牌签或右侧牌名减一张。点击右侧缩略图查看详情。</p></div>`,'',null,'small')
 },
 rackInfo(){dismiss();hqModal(desk.fs[0])},
 rackClear(){dismiss();actMap.clear()},
 jumpPage(){
  let max=Math.max(1,Math.ceil(filterCards().length/pageSize))
  modal('跳转页码',`<label class="formline">选择 1 至 ${max} 页<input type="number" id="jumpTo" value="${desk.page}" min="1" max="${max}"></label><div class="actionline">${btn('跳转','goPage','','go','primary')}</div>`,'',null,'small')
  actMap.goPage=()=>{let v=+$('#jumpTo').value;dismiss();actMap.page(clamp(Math.floor(v),1,max))}
  $('#jumpTo').focus();$('#jumpTo').onkeydown=e=>{if(e.key==='Enter')actMap.goPage()}
 }
})
let carry=null
document.addEventListener('dragstart',e=>{
 const target=e.target.closest('#grid [data-card]')
 if(!target||!desk?.fs||screen!=='editor')return
 clearHints();carry=target.dataset.card;e.dataTransfer.setData('text/plain',carry)
 $('.rackDeck').classList.add('dropReady')
})
document.addEventListener('dragend',()=>{carry=null;$('.rackDeck')?.classList.remove('dropReady')})
document.addEventListener('dragover',e=>{if(carry&&e.target.closest('.rackDeck'))e.preventDefault()})
document.addEventListener('drop',e=>{if(carry&&e.target.closest('.rackDeck')){e.preventDefault();$('.rackDeck').classList.remove('dropReady');adjust(carry,1);carry=null}})
document.addEventListener('keydown',e=>{
 if(!desk||!['album','editor'].includes(screen)||dialog.open)return
 if(e.key==='Escape'&&screen==='editor'){
  if(!$('#filtersPanel').hidden)$('#filtersPanel').hidden=true
  else if($('.deckbar.unfold'))actMap.tray()
  return
 }
 if(e.target.matches('input,select'))return
 if(screen==='editor'){
  if(e.key==='/'&&!e.ctrlKey){e.preventDefault();$('#q').focus()}
  if(/^[0-8]$/.test(e.key)&&!e.ctrlKey&&!e.altKey)actMap.cost(e.key==='8'?'8+':e.key)
  return
 }
 if(e.key==='ArrowRight')actMap.next()
 if(e.key==='ArrowLeft')actMap.prev()
})
