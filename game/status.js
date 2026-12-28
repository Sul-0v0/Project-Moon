// 战场状态使用独立的 20×20 像素图形。层数、协力条件与相邻守护始终读当前战场。
const statusArt=(()=>{
 const path=(color,d)=>'<path fill="'+color+'" d="'+d+'"/>'
 const flip=x=>'<g transform="translate(20 0) scale(-1 1)">'+x+'</g>'
 const pair=x=>x+flip(x)
 const ink='#141720',sun='#ffda7a',ivory='#fff0bd',ice='#a2edff',red='#ff7859'
 const shield='M9 1h2v1h4v1h4v8h-1v3h-2v2h-3v2h-2v1H9v-1H7v-2H4v-2H2v-3H1V3h4V2h4Z'
 const arrow=path('currentColor','M11 1h8v8l-3-3L5 17v2H1v-4h2L14 4Z')
 const art={
 guard:path(ice,shield)+path('#42a1cb','M10 4h5v1h2v6h-1v2h-2v2h-3v2h-1Z')+path('#e8ffff','M3 5h3V4h4v2H6v4H3Z'),
 guarded:'<path fill="'+ice+'" fill-rule="evenodd" d="'+shield+' M9 4h2v1h5v6h-1v2h-2v2h-2v1H9v-1H7v-2H5v-2H4V5h5Z"/>',
 coop:'<g class="coopMate" color="'+sun+'">'+flip(arrow)+'</g><g color="'+ivory+'">'+arrow+'</g>',
 sink:path('#328bff','M1 2h3v2h2v1h8V4h2V2h3v5h-2v3h-1v5h-3v-4h-1v7h-1v1H9v-1H8v-7H7v4H4v-5H3V7H1Z')+
      path('#80ddff','M1 2h2v3h2v1h10V5h2V2h2v4h-2v1h-2v1H5V7H3V6H1Z')+path('#9ccfff','M9 12h1v5H9Z'),
 bind:path('#ff8738','M7 1h6v9h6l-9 9-9-9h6Z')+path('#ffd582','M7 1h2v8H7ZM2 10h5v2H4Z')+
      path(ink,'M5 5h10v4H5Z')+path('#ffa638','M4 5h12v2H4Z')+path('#ffdd86','M9 4h3v4H9Z'),
 tremor:pair(path('#ffac39','M5 2h2v2H5v3H4v6h1v3h2v2H5v-1H3v-3H2V6h1V3h2Z'))+
      path(sun,'M4 9h3L9 3l3 10 1-4h3v2h-2l-2 6-3-9-1 3H4Z'),
 burst:path('#ff8728','M10 0l2 5 5-3-1 5 4 1-4 3 3 5-6-1-3 5-2-5-6 2 2-6-4-2 5-2-2-5 5 3Z')+
      path('#ffe59a','M10 4l2 4 3-1-2 3 2 3-4-1-1 4-2-4-3 1 2-3-2-2 3 1Z')+path('#fff9db','M9 8h2v4H9Z'),
 armor:path('#c0d1e2','M2 2h5v3h6V2h5v5h-2v4H4V7H2ZM4 12h12v2H4ZM4 15h12v2h-4v1H8v-1H4Z')+path('#7190b1','M10 6h5v4h-5ZM10 12h6v2h-6ZM10 15h5v2h-5Z')+path('#f6fcff','M2 2h4v2H2ZM4 6h4v2H4Z'),
 immune:path('#56e3d3','M10 0l10 10-10 10L0 10Z')+path('#193d4b','M10 3l7 7-7 7-7-7Z')+path('#d6ffef','M10 4l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z'),
 regen:path('#68eb90','M7 2h6v5h5v6h-5v5H7v-5H2V7h5Z')+path('#c8ffcd','M7 2h6v2H9v5H2V7h5Z'),
 ambush:path(red,'M0 6l5 1 5-2 5 2 5-1-3 6-4 3H7l-4-3Z')+path(ink,'M3 9h14l-4 4H7Z')+path('#ffcb6f','M8 7h4v6h-1v2H9v-2H8Z'),
 fury:path(red,'M12 1h5L4 15H1ZM17 6h3L9 19H4Z')+path('#ffce78','M12 1h4l-5 3ZM17 6h3l-5 4Z'),
 muted:path('#b3b0ba','M2 3h16v11h-6l-5 4v-4H2Z')+path(ink,'M4 5h12v7H4ZM0 17 17 0l3 3L3 20Z')+path('#ff6560','M1 17 17 1l2 2L3 19Z'),
 tired:path('#bbc4d2','M3 2h14v2h-2v3l-3 3 3 3v3h2v2H3v-2h2v-3l3-3-3-3V4H3Z')+path('#3a414c','M7 4h6v3l-3 3-3-3ZM7 16v-2l3-3 3 3v2Z')+path('#f4d392','M7 6h6l-3 4ZM7 16l3-3 3 3Z'),
 quick:path('#ffe379','M10 1h7l-6 7h6L6 19l3-8H3Z'),
 bypass:path('#86dcef','M1 5h4v10H1ZM8 5h2v10H8Z')+path('#fff3b8','M1 9h12V4l7 6-7 6v-5H1Z'),
 death:path('#e7dcd0','M6 2h8v1h2v2h2v8h-4v5H6v-5H2V5h2V3h2Z')+path(ink,'M5 7h4v4H5ZM11 7h4v4h-4ZM8 15h1v3H8ZM11 15h1v3h-1Z'),
 enter:path('#e3c380','M2 2h4v2H4v12h12v-2h2v4H2Z')+path('#ffe59c','M14 1h5l-9 9h4v3H6V5h3v4Z'),
 retreat:path('#cdafec','M0 10 9 2v5h5l5 5v6l-6-6H9v6Z'),
 more:path(ivory,'M2 8h4v4H2ZM8 8h4v4H8ZM14 8h4v4h-4Z')
 }
 const names={guard:'守护',guarded:'被守护',coop:'协力',sink:'沉沦',bind:'束缚',tremor:'震颤',burst:'震颤引爆',armor:'重甲',immune:'免疫',regen:'再生',ambush:'伏击',fury:'奋战',muted:'抑制',tired:'待机',quick:'迅捷',bypass:'无视守护',death:'亡语',enter:'登场',retreat:'撤退',more:'更多状态'}
 const hints={guarded:'相邻的守护单位为其抵挡普通攻击。歼灭和无视守护的单位可以直接攻击。',tired:'刚刚部署，本回合不能主动移动或攻击，仍可正常回击。',bypass:'可以直接攻击受到守护的目标。',muted:'抑制已清除当时的技能和状态。之后获得的强化仍会生效。'}
 const byName=Object.fromEntries(Object.entries(names).map(([k,v])=>[v,k]))
 function item(key,count=0,active=true,hint=''){
  const name=names[key]
  const title=name+(key==='coop'?(active?' · 已生效':' · 待命'):count?' · '+count+' 层':'')
  return {key,name,title,count,active,hint:hint||hints[key]||keyword[name]||''}
 }
 function icon(m,field=false){
  const {key,title,hint,count,active}=m
  return `<i class="stateGlyph" data-status="${key}" ${key==='coop'?'data-active="'+Number(active)+'"':''} ${count?'data-count="'+count+'"':''} role="img" aria-label="${esc(title)}"${field?' data-hint="'+esc(hint)+'"':''}><svg viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${art[key]}</svg>${count?'<sup aria-hidden="true">'+count+'</sup>':''}</i>`
 }
 function strip(items,u){
  if(!items.length)return ''
  const visible=items.length>6?[...items.slice(0,5),{...item('more'),title:'另有 '+(items.length-5)+' 个状态',hint:items.slice(5).map(m=>m.title).join('、')}]:items
  return `<div class="markers" style="--nmarks:${visible.length}" ${game.choice?'':actAttr('unitStatuses',u.id)}>${visible.map(m=>icon(m,true)).join('')}</div>`
 }
 function list(items,full=false){
  return items.length?'<div class="stateList'+(full?' stateFull':'')+'">'+items.map(m=>`<div class="stateLine">${icon(m)}<div><strong>${esc(m.title)}</strong>${full?'<p>'+esc(m.hint)+'</p>':''}</div></div>`).join('')+'</div>':''
 }
 function guide(name){
  const key=byName[name]
  return key?icon(item(key)):''
 }
 return {item,icon,strip,list,guide}
})()
function marker(s,u,a=stats(s,u)){
 const m=[],add=(...args)=>m.push(statusArt.item(...args))
 if(a.guard)add('guard')
 const protectors=guards(s,u)
 if(protectors.length)add('guarded',0,true,'由相邻的'+protectors.map(v=>'「'+label(v)+'」').join('、')+'守护。歼灭和无视守护的单位仍可直接攻击。')
 if(a.imm)add('immune')
 if(u.hq)return m
 if(u.coop.length)add('coop',0,!!a.coop,(a.coop?'已有其他友方协力单位。':'需要另一名友方协力单位在场。')+coopLines(u.coop).join(' '))
 if(a.bound)add('bind')
 if(u.sink)add('sink',u.sink)
 if(u.trem)add('tremor',u.trem)
 if(u.burst)add('burst',u.burst)
 if(a.armor)add('armor',a.armor)
 if(u.flags.R)add('regen',u.flags.R)
 if(a.ambush)add('ambush')
 if(a.flags.F)add('fury')
 if(u.muted)add('muted')
 if(a.tired&&!a.bound)add('tired')
 if(a.flags.Q&&u.born===s.p[u.p].round)add('quick')
 if(a.flags.J)add('bypass')
 if(!u.muted&&cards[u.key].abilities.some(x=>x.when==='D')||a.coop&&u.coop.some(x=>x.when==='D'))add('death')
 return m
}
actMap.unitStatuses=id=>{
 if(!game||game.presenting||screen!=='battle'||dialog.open)return
 if(game.choice)return selectUnit(+id)
 const u=find(game.state,+id)
 if(!u)return
 const m=marker(game.state,u)
 if(!m.length)return
 const name=u.hq?(game.seat<0?who(u.p):u.p===game.seat?'我方':'敌方')+'总部':label(u)
 modal(esc(name),statusArt.list(m,true),'当前状态',null,'small statusDetails')
}
