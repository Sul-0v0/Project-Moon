// 独立于 DOM 的单机战役规则。默认牌局没有 journey，房间不能在卡组里开启特例。
const ExpeditionFight=(()=>{
 const {enemies,armies}=WarCards
 // 触发点 / 每场或每回合限制 / 规则脚本。x 为触发的友军，角色只供战役结算。
 const base=[
  ['便携药盒','药','开战时总部 +3 血量。','start','hH3'],
  ['锈齿轮','齿','开战时行动点上限 +1。','start','dM'],
  ['烫金票根','卡','第一回合额外抽 1 张。','first','dD'],
  ['旧胸针','针','每回合首名登场单位血量 +1。','deploy','xH'],
  ['黑面包','碗','每回合首次进入前线的单位获得再生 1。','move','xR'],
  ['风向旗','旗','每回合首名登场的机动单位攻击 +1。','mobile','xP'],
  ['火柴盒','盒','每回合首次使用指令，随机敌方单位受到 1 点伤害。','order','rD'],
  ['应急灯','灯','每回合首次反制触发时，总部 +2 血量。','counter','hH2'],
  ['不倒杯','杯','每回合首名友军阵亡时，总部 +1 血量。','death','hH'],
  ['瞄准镜','靶','每回合首次攻击击杀敌军，随机友军攻击 +1。','kill','yP'],
  ['橡胶印章','封','每回合首次攻击使敌方总部失血，攻击者获得 1 血量。','breach','xH'],
  ['旧铅块','石','每场首次受到的总部伤害减少 3 点。','shield','3'],
  ['重装弹匣','弹','每回合首名登场单位获得 1 层重甲。','deploy','xA'],
  ['缠线轮','轮','每回合首次反制触发时，抽 1 张并随机束缚敌军。','counter','dD.rB'],
  ['玻璃花房','花','每个偶数回合开始时，全军血量 +1。','even','fH'],
  ['来路车票','车','每场首次有友军阵亡时，抽 2 张牌。','onceDeath','dD2'],
  ['铜怀表','钟','第三回合开始时，行动点上限和可用点数各 +2。','third','dM2,P2'],
  ['震源仪','波','每回合首张指令，随机敌军获得 3 震颤并引爆。','order','rT3,E'],
  ['破门锤','锤','每回合首次进入前线的单位攻击 +2。','move','xP2'],
  ['蓝墨水','瓶','每回合首张指令抽 1 张牌。','order','dD'],
  ['尖牙坠','牙','每回合首次攻击击杀敌军，总部 +2 血量。','kill','hH2'],
  ['翼徽','翼','每回合首名登场的近战单位获得迅捷和守护。','melee','xQ,G'],
  ['渡鸦哨','羽','每个己方回合开始时，随机一个敌军获得 1 层沉沦。','each','rS'],
  ['铁壁图纸','纸','每个敌方回合总部的首次受伤减少 1 点。','guard','1'],
  ['黎明电池','电','开战时行动点上限 +2，第一回合额外抽 1 张。','first','dM2,P2,D'],
  ['不死鸟书签','书','每场首次总部陷落时，改为恢复至 6 血量。','life','6'],
  ['月下号角','角','每回合第一名登场者获得迅捷与 1 攻击。','deploy','xQ,P'],
  ['永动机芯','齿','每个己方回合开始时，全军行动费用 −1。','each','fM'],
  ['棱镜协议','镜','每回合首次使用指令，随机敌方单位受到 3 点伤害。','order','rD3'],
  ['黄昏长弓','弓','每回合首次进入前线，随机一个敌方单位受到 3 点伤害。','move','rD3'],
  ['破晓之盾','盾','每回合首名登场单位获得重甲 1、守护与 1 血量。','deploy','xA,G,H'],
  ['逆行沙漏','沙','每个奇数回合开始时，抽 1 张牌，总部 +1 血量。','odd','dD.hH'],
  ['最后一页','卷','每回合首次攻击使敌方总部失血，抽 1 张牌，回复 1 行动点。','breach','dD,P'],
  ['封箱仪式','锁','每回合第一次反制触发后，对全部敌方单位造成 2 点伤害。','counter','gD2']
 ]
 const trophies=[
  ['忏悔长钉','钉','每回合首次使用指令使随机敌军被抑制并受到 2 点伤害。','order','rC,D2'],
  ['空穗奖章','叶','每回合首次攻击击杀敌军，全军攻血各 +1。','kill','fN'],
  ['碎镜缰绳','链','每回合首名友军阵亡时抽 1 张，随机敌方目标受 2 点伤害。','death','dD.zD2'],
  ['礼法勋章','剑','每回合首次进入前线的单位获得 2 攻击、伏击和重甲 1。','move','xP2,V,A'],
  ['血亲墨迹','滴','每个敌方回合总部首次受到伤害时，减少 2 点并对敌方总部造成 1 点伤害。','guard','2'],
  ['展品编号零','框','每个偶数回合开始时，敌军全体获得 3 震颤并引爆。','even','gT3,E'],
  ['三枚卵壳','眼','每场前三次总部受到的伤害各减少 4 点。','eggs','4'],
  ['第十二刻','钟','每三个己方回合开始时，全军攻血各 +1，总部 +3 血量。','tri','fN.hH3'],
  ['滚石经文','石','每第三个己方回合开始时，敌方单位全体受到 3 点伤害。','tri','gD3'],
  ['苍白索引','书','每回合首张指令抽 2 张牌，并回复 2 点行动点。','order','dD2,P2'],
  ['残响总谱','琴','每回合第二名单位登场时，全军攻血各 +1，随机敌方目标受 2 伤害。','second','fN.zD2'],
  ['无声指环','环','每回合首位登场者获得迅捷、奋战，行动费用 −1。','deploy','xQ,F,M'],
  ['三席密钥','锁','每个己方回合开始时，抽 1 张牌，随机敌方单位被束缚并受到 2 点伤害。','each','dD.rB,D2']
 ]
 const relics=base.concat(trophies).map(([name,icon,text,when,spell],i)=>{
  const owner=i<base.length?-1:9+i-base.length
  const rank=i<12?1:i<24?2:3,id='r'+i
  return {id,name,icon,text,when,spell,owner,rank,hidden:owner>=18,rarity:'0'.repeat(rank)}
 })
 const relicIndex=Object.fromEntries(relics.map(r=>[r.id,r]))
 const isEnemy=c=>!!c&&c.foe>=0
 function problem(d,p,j){
  if(!Array.isArray(d?.ids)||d.ids.length!==50||!Array.isArray(d.fs)||d.fs.length!==3||new Set(d.fs).size!==3||!d.fs.every(i=>Number.isInteger(i)&&factions[i]))return '战役出战需要 50 张牌和三个阵营'
  if(p===1&&j.enemy>=0){
   const pack=armies[j.enemy]
   if(!pack||j.enemy>=22||new Set(d.ids).size!==50||!d.ids.every(k=>cards[k]?.foe===j.enemy))return '专属牌组不匹配'
   return ''
  }
  const count=countBy(d.ids)
  for(const key of d.ids){
   const c=cards[key]
   if(!c?.rank||isEnemy(c)||!d.fs.includes(c.fi)&&!(p===0&&j.foreign?.includes(key)))return '战役牌组含有不可用的牌'
   if(p===0&&count[key]>c.limit)return c.name+' 同名上限 '+c.limit+' 张'
  }
  return ''
 }
 function prepare(s,opt){
  const enemy=opt.enemy??-1
  const j=s.journey={enemy,difficulty:opt.difficulty||0,phase:1,relics:[...new Set(opt.relics||[])].filter(id=>relicIndex[id]).slice(0,6),uses:{},eggs:enemy===15?3:0,charge:0,vengeance:0,deployments:0,revived:false}
  const player=hq(s,0),rival=hq(s,1)
  player.baseHp=opt.maxHp||80;player.hp=clip(opt.hp||player.baseHp,1,player.baseHp)
  rival.hp=rival.baseHp=opt.enemyHp||20
  if(enemy>=0)say(s,1,enemies[enemy].hall+' · '+enemies[enemy].skills.map(a=>a.name+'　'+a.text).join(' ' ),'note')
  const foe=enemies[enemy]
  if(foe?.floor===1){
   s.p[0].cap+=2
   say(s,0,'雾港支援 · 初始行动点上限 +2','note')
  }
  rewards(s,'start')
 }
 function panic(s){
  const me=s.p[0],id=WarCards.panic.id
  if(s.journey.panicApplied)return
  s.journey.panicApplied=true
  const item={id:nextId(s),key:id,armed:0}
  me.hand.push(item)
  me.deck=shuffle(me.deck.concat(id,id),()=>random(s))
  say(s,0,'难度 5 · 恐慌 1 张加入手牌，2 张洗入牌库','panic',item.id,2,id)
 }
 // 复用基础牌脚本，所有饰品与专属效果进入同一条公开日志，模拟搜索不会写入实战。
 const cached=new Map()
 function cast(s,p,name,spell,u=null){
  if(!cached.has(spell))cached.set(spell,{type:'单位',id:'',...parseSpell(spell.split('.'),'单位')})
  const c=cached.get(spell)
  if(!c.abilities.some(a=>a.mode==='d'||candidates(s,p,a.mode,c.type,null,{x:u}).length))return
  say(s,p,name,'note',u?.id||0)
  resolve(s,p,c,'E',null,{x:u})
 }
 function rewards(s,event,u=null){
  const j=s.journey,round=s.p[0].round
  const time=event==='turn'?['each',round%2?'odd':'even',round===1?'first':'',round===3?'third':'',round%3===0?'tri':'']:event==='death'?['death','onceDeath']:event==='deploy'?['deploy',j.playerDrops===2?'second':'',cards[u.key].role==='近战'?'melee':cards[u.key].role==='机动'?'mobile':'']:[event]
  for(const id of j.relics){
   const r=relicIndex[id]
   if(!r||!time.includes(r.when))continue
   const stamp=r.when==='onceDeath'?1:s.turn+1
   if(j.uses[id]===stamp)continue
   j.uses[id]=stamp
   cast(s,0,'饰品 · '+r.name,r.spell,u)
  }
 }
 function shield(s,u,n){
  const j=s.journey
  if(u.p===1){
   if(j.eggs>0){j.eggs--;say(s,1,'黑森林 · 卵壳抵消 1 点，剩余 '+j.eggs+' 枚','note');return max(0,n-1)}
   if(j.enemy===5&&j.uses.grudge!==s.turn){j.uses.grudge=s.turn;j.grudge=true}
   return n
  }
  for(const id of j.relics){
   const r=relicIndex[id],k=r?.when
   if(!n||!['shield','eggs','guard'].includes(k))continue
   if(k==='guard'){
    if(s.active!==1||j.uses[id]===s.turn)continue
    j.uses[id]=s.turn
   }else if((j.uses[id]||0)<(k==='eggs'?3:1))j.uses[id]=(j.uses[id]||0)+1
   else continue
   say(s,0,'饰品 · '+r.name+' 抵消 '+min(n,+r.spell)+' 点','note')
   n=max(0,n-(+r.spell))
   if(r.owner===13)hit(s,hq(s,1),1,false,null)
  }
  return n
 }
 function pulse(s,p,event,u,c){
  const j=s.journey
  if(p===0){
   if(event==='turn')j.playerDrops=0
   if(event==='deploy')j.playerDrops++
   rewards(s,event,u)
   return
  }
  const e=enemies[j.enemy]
  if(!e)return
  const round=s.p[1].round
  const use=(spell,target=u)=>cast(s,1,e.hall+' · '+e.name,spell,target)
  const once=()=>{const k=e.id+event;if(j.uses[k]===s.turn)return false;j.uses[k]=s.turn;return true}
  if(event==='turn')j.drops=0
  if(event==='deploy'){j.drops++;j.deployments++}
  const first=event==='deploy'&&j.drops===1,second=event==='deploy'&&j.drops===2,dead=event==='death',turn=event==='turn'
  const extra=e.skills[1]
  if(extra&&extra.event===event){
   j.count=(j.count||0)+1
   if(j.count>=extra.interval){
    j.count=0
    cast(s,1,e.hall+' · '+extra.name,extra.spell,u)
   }
  }
  switch(e.id){
   case 'dawn':if(second)for(const ally of units(s,1).sort((a,b)=>a.id-b.id).slice(0,2))use('xP',ally);break
   case 'town':if(dead&&once())use('yH');break
   case 'ahab':if(first)use(units(s,1).length>1?'xG,P':'xG');break
   case 'lei':
    if(event==='order')j.charge++
    if(event==='deploy'&&j.charge>=2){j.charge-=2;use('xP,Q')}break
   case 'ricardo':if(event==='deploy'&&j.grudge){j.grudge=false;use('xP,V')}break
   case 'hana':if(turn)use(['fP','fA','dD','rD2'][(round-1)%4]);break
   case 'yan':if(turn)use(['dD','rB','fP'][(round-1)%3]);break
   case 'xiao':if(dead&&once())use('rD');break
   case 'kromer':if(event==='order'&&++j.charge%2===0)use('rC');break
   case 'dong':if(turn&&units(s,1).length>=2)use('hH');break
   case 'hunt':
    if(dead&&++j.charge%3===0){j.quick=true;use('dD')}
    if(event==='deploy'&&j.quick){j.quick=false;use('xQ')}break
   case 'valen':if(event==='move'&&once())use('xP');break
   case 'matthias':
    if(dead&&once())j.vengeance++
    if(turn&&j.vengeance){use('kD'+j.vengeance);j.vengeance=0}break
   case 'callisto':if(event==='deploy'&&j.deployments%3===0)use('rS,T3,E');break
   case 'bird':if(dead&&j.eggs){j.eggs--;say(s,1,'一枚卵破裂 · 尚余 '+j.eggs+' 枚','note')}break
   case 'white':if(event==='deploy'&&j.deployments%3===0)use(j.deployments%6?'fH':'fH.hH');break
   case 'priest':if(turn&&++j.charge===3){j.charge=0;use('gD')}break
   case 'librarian':case 'librarian2':if(event==='order'&&once())use(e.phase===2?'dD.rD2':'dD');break
   case 'ensemble':case 'ensemble2':if(second)use(e.phase===2?'fN.kD':'fP');break
   case 'silence':
    if(second){use('xN');const other=units(s,1).filter(v=>v!==u).sort((a,b)=>a.id-b.id)[0];if(other)use('xN',other)}break
   case 'silence2':
    if(first)use('xQ')
    if(event==='breach')j.rage=true
    if(event==='deploy'&&j.rage){use('xP2');j.rage=false}break
   case 'head':if(first)use('xA');if(turn&&round%3===0)use('dD');break
   case 'head2':if(turn)use(['rB','dD','rD3'][(round-1)%3]);break
  }
 }
 function survive(s){
  const j=s.journey,us=hq(s,0),them=hq(s,1)
  if(us.hp<=0&&!j.revived){
   const life=j.relics.map(id=>relicIndex[id]).find(r=>r?.when==='life')
   if(life){j.revived=true;health(s,us,+life.spell-us.hp);say(s,0,'饰品 · '+life.name+' 已消耗','note')}
  }
  if(j.enemy===1&&them.hp>0&&them.hp*2<=them.baseHp&&!j.lastStand){
   j.lastStand=true;cast(s,1,'无声钟楼 · 极限作战','dD.fQ')
  }
  if(them.hp>0||us.hp<=0||j.enemy<18||j.enemy>=22)return
  // 同一场对决，保留玩家的所有资源与阵线。旧敌方单位撤场，不再触发亡语。
  const next=enemies[j.enemy+4],me=s.p[1]
  j.enemy=next.i;j.phase=2;j.drops=0;j.deployments=0;j.charge=0;j.count=0;j.rage=false
  s.front=s.front.filter(u=>u.p===0)
  me.back=[them];them.hp=them.baseHp=30;them.immune=s.active===0?s.turn:0
  me.hand=[];me.deck=shuffle(armies[next.i].map(c=>c.id),()=>random(s))
  me.ap=min(me.cap,me.ap+me.reserved);me.reserved=0;me.fatigue=0
  say(s,1,'第二阶段 · '+next.name+'，总部完全恢复，弃置第一阶段所有卡牌。'+(them.immune?'本回合内总部免疫伤害。':''),'phase',them.id,them.hp,'',0,{enemy:next.i,immune:them.immune})
  draw(s,1,5)
  say(s,1,next.hall+' · '+next.skills.map(a=>a.name+'　'+a.text).join(' '),'note')
 }
 return {relics,relicIndex,problem,prepare,panic,pulse,shield,survive}
})()
