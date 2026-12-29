// 与牌组和存档分离的离线场景库。WebP 首次显示时才解码。
const CityArt=(()=>{
 const bank=/* CITY_ART */{},urls=new Map()
 function image(name){
  if(urls.has(name))return urls.get(name)
  if(!bank[name])return ''
  const raw=Uint8Array.from(atob(bank[name]),ch=>ch.charCodeAt(0))
  const url=URL.createObjectURL(new Blob([raw],{type:'image/webp'}))
  bank[name]='';urls.set(name,url);return url
 }
 const hq=i=>image('hq'+i),floor=i=>image('floor'+i)
 function emblem(icon,id,rank=1){
  const key='icon.'+id
  if(urls.has(key))return urls.get(key)
  const g=pixels(96,96,hash(key)),col=['#dfc992','#9edba6','#74d5ff','#eca440','#ed8bd2'][rank],lit=hue(col,'#ffffdb',.5)
  g.glow(48,51,48,col,.62);g.mist(100,7,7,88,88,[col,lit,'#fff9c6'])
  for(const r of [32,36])g.ring(48,48,r,col+'99')
  for(let i=0;i<8;i++)g.diamond(48+cs(i*TAU/8)*36,48+sn(i*TAU/8)*36,2,4,lit)
  symbol(g,icon,48,48,1.23,col,lit,'#fff4c3',hash(id))
  g.star(23,21,'#ffefaa',3);g.star(75,74,lit,2)
  const src=g.canvas.toDataURL();urls.set(key,src);return src
 }
 function foeCard(e,hp,small=true){
  return `<div class="fileHQ rivalHQ ${small?'onTable':''}" style="--foe:${e.color};--enemyPic:url('${hq(e.i)}')">
   <div class="mapBlock"></div><div class="hpBadge ${hp<10?'critical':''}"><b>${hp}</b></div>
   <div class="hqName">${e.hall}</div><div class="hqStatuses">${e.tier==='elite'?'精英':e.tier==='hidden'?'隐藏 · '+e.phase+' 阶段':'首领'}</div>
  </div>`
 }
 // 只读公开战局。玩家可在出牌前查看下一道威胁，不显示敌方手牌或隐藏反制。
 function forecast(e,s){
  const j=s.journey,round=s.p[1].round,charge=j.charge||0,deployed=j.deployments||0
  const cycle=(k,n,label)=>label+'　'+k%n+' / '+n
  switch(e.id){
   case 'shi':return j.lastStand?'极限作战已触发':'总部降至 12 血或更低时触发一次'
   case 'town':case 'xiao':return j.uses[e.id+'death']===s.turn?'本回合已触发':'本回合仍可触发'
   case 'lei':return charge>=2?'下次部署可强化 · 已蓄力 '+Math.floor(charge/2)+' 次':cycle(charge,2,'指令')
   case 'ricardo':return j.grudge?'下次部署可强化':'等待总部失血'
   case 'hana':return '下回合 · '+['乾　全军攻击','坤　全军重甲','坎　抽牌','离　灼击'][round%4]
   case 'yan':return '下回合 · '+['抽牌','束缚','全军攻击'][round%3]
   case 'kromer':return cycle(charge,2,'指令')
   case 'dong':return '场上单位　'+PM.units(s,1).length+' 名'
   case 'hunt':return cycle(charge,3,'阵亡')+(j.quick?' · 下次部署获得迅捷':'')
   case 'matthias':return '已记仇　'+j.vengeance+' 笔'
   case 'callisto':return cycle(deployed,3,'部署')
   case 'bird':return '剩余 '+j.eggs+' 枚卵'
   case 'white':return cycle(deployed,6,'刻度')+' · 再部署 '+(3-deployed%3)+' 名单位触发报时'
   case 'priest':return cycle(charge,3,'重负')
   case 'head':return cycle(round,3,'抽牌回合')
   case 'silence2':return j.rage?'下次部署额外获得 2 攻击':'等待前线突破'
   case 'head2':return '下回合 · '+['封锁','洞察','处刑'][round%3]
  }
  return ''
 }
 function inspectFoe(e,s){
  const base=PM.hq(s,1),forecastText=forecast(e,s)
  modal(e.name,`<div class="jProfile"><img src="${hq(e.i)}"><div><small>${Voyage.types[e.tier]} · 第 ${e.floor} 层</small><h2>${e.hall}</h2><p>总部血量　${base.hp} / ${base.baseHp}</p><p class="jSkillCap">常驻总部能力 · 不可抑制</p>
   ${e.skills.map((skill,i)=>{
    const next=i?({deploy:'部署',death:'阵亡',turn:'回合',order:'指令'}[skill.event]+'　'+(s.journey.count||0)+' / '+skill.interval):forecastText
    return `<p class="jHQSkill"><b>${skill.name}</b>　${skill.text}${next?'<small class="jForecast">'+next+'</small>':''}</p>`
   }).join('')}
   ${base.immune&&base.immune>=s.turn?'<p class="jSkillCap">本回合总部免疫伤害</p>':''}
   ${e.tier==='hidden'?'<p>第 '+e.phase+' 阶段 · '+(e.phase===1?'击破后，敌方总部重置至 30 血，替换整套牌库并抽 5 张。':'击破即胜利。')+'</p>':''}</div></div>`,'ENCOUNTER')
 }
 return {image,hq,floor,emblem,foeCard,inspectFoe}
})()
