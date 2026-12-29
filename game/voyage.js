// 可重放的战役状态机。生成在节点首次进入时完成，返回商店、打开卡册、刷新页面均不重掷。
const Voyage=(()=>{
 const {lineup,armies,enemies}=WarCards,{relics,relicIndex}=ExpeditionFight
 const floors=['雾港拾荒','赤色环线','白夜高塔','门后的都市']
 const types={normal:'普通战斗',elite:'精英战斗',event:'随机事件',shop:'商店',rest:'休息处',boss:'首领战',hidden:'隐藏首领'}
 const challenges=[
  ['标准','初始总部 80 血，完成第三层即可解锁下一档。'],
  ['猎场','前三层各增加两处精英战。'],
  ['紧缩','战绩金币减少 25%，不影响眼和通行证固定奖励。'],
  ['缺货','饰品、卡包和单卡各少 1 个固定货位，两个随机货位保留。每店最多出售 1 次。'],
  ['残阵','出发时总部血量和上限降至 50。'],
  ['恐慌','每场换牌后获得 1 张恐慌，另有 2 张洗入牌组。使用恐慌需 3 点，抽 1 张并失去 1 点总部血量。']
 ]
 const treasureCost=45
 const milestones=['通过第二层','通过第三层','击败 3 名精英','击败 3 名首领']
 const whole=n=>Number.isSafeInteger(n)&&n>=0?n:0
 const emptyStats=()=>({floor:0,elite:0,boss:0})
 function validReceipt(t){
  return !!t&&typeof t.id==='string'&&!!factions[t.fi]&&!!floors[t.floor-1]&&!!challenges[t.difficulty||0]&&
   (!t.unlocked||!!challenges[t.unlocked])&&typeof t.why==='string'&&!!t.stats&&[t.xp,t.oldXp,t.coins].every(n=>whole(n)===n)&&
   Array.isArray(t.journal)&&(!t.rewards||Array.isArray(t.rewards))
 }
 function profile(old={}){
  const p={version:2,by:factions.map((f,i)=>{let t=old?.by?.[i];return {floor:whole(t?.floor),elite:whole(t?.elite),boss:whole(t?.boss)}}),
   wins:whole(old?.wins),hidden:whole(old?.hidden),xp:whole(old?.xp),defeated:[...new Set((Array.isArray(old?.defeated)?old.defeated:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<22))],
   seen:[...new Set((Array.isArray(old?.seen)?old.seen:[]).filter(id=>relicIndex[id]))],last:validReceipt(old?.last)?old.last:null,run:null}
  p.ascent=min(5,max(p.wins>0?1:0,whole(old?.ascent)))
  p.difficulty=min(p.ascent,whole(old?.difficulty))
  if(old?.version===2&&old.run&&valid(old.run,p)){
   p.run=old.run
   p.run.difficulty=min(p.ascent,whole(old.run.difficulty))
  }
  return p
 }
 function unlocked(p,c){
  if(!c.expedition)return true
  if(c.expedition==='status')return false
  if(c.foe>=0)return p.defeated.includes(enemies[c.foe].root)
  const t=p.by[c.fi]||emptyStats()
  return c.unlock<0||[t.floor>=2,t.floor>=3,t.elite>=3,t.boss>=3][c.unlock]
 }
 function valid(r,p){
  try{
   if(!r.id||typeof r.id!=='string'||!Number.isInteger(r.floor)||r.floor<1||r.floor>4||!r.map?.rows?.length)return false
   const {nodes,rows,boss}=r.map
   if(!enemies[boss]||!nodes.length||!rows.every(row=>Array.isArray(row)&&row.length&&row.every(k=>nodes[k])))return false
   if(!nodes.every((n,k)=>n.k===k&&Object.hasOwn(types,n.type)&&Array.isArray(n.next)&&n.next.every(i=>nodes[i])&&Number.isFinite(n.x))||!r.path.every(k=>nodes[k]))return false
   if(r.state==='map'&&!choices(r).length)return false
   if(!r.stats||!Array.isArray(r.journal)||!Array.isArray(r.seenEvents)||!Array.isArray(r.fourth)||!Array.isArray(r.foreign))return false
   if(!Number.isInteger(r.maxHp)||r.maxHp<r.hp||!Number.isInteger(r.slots)||r.slots<3||r.slots>6||r.equipped.length>r.slots)return false
   if(r.state==='event'&&!events[r.event]||r.state==='gate'&&!(r.key>=18&&r.key<=21))return false
   if(r.state==='rest'&&r.camp&&!['heal','sell','treasure'].includes(r.camp))return false
   if(r.state==='shop'&&!r.stock.every(x=>x.kind==='card'?!!cards[x.id]:x.kind==='pack'?x.keys.length===5&&x.keys.every(k=>cards[k]):x.kind==='relic'&&(!x.id&&x.sold||relicIndex[x.id])))return false
   if(r.state==='reward'){
    const b=r.reward
    if(!['map','stairs','finish','gate'].includes(b.next)||!Array.isArray(b.messages)||!b.offer.every(k=>cards[k])||!b.items.every(k=>cards[k]))return false
   }
   if(!['map','shop','rest','event','battle','reward','gate'].includes(r.state)||!r.inventory.every(k=>cards[k]?.rank&&!(cards[k].foe>=0)&&unlocked(p,cards[k])))return false
   if(!r.relics.every(id=>relicIndex[id])||!r.equipped.every(id=>r.relics.includes(id))||!Number.isInteger(r.hp)||r.hp<=0||!Number.isInteger(r.eyes)||r.eyes<0)return false
   if(deckError(r,r.deck.ids))return false
   if(r.state==='battle'){
    const s=r.battle.truth
    if(!s.journey||s.p.length!==2||!Array.isArray(s.log)||!Array.isArray(r.battle.history))return false
    const e=enemies[s.journey.enemy]
    if(s.journey.enemy!==-1&&(!e||e.phase!==s.journey.phase||e.root!==r.battle.enemy))return false
    if(!['swap','play'].includes(s.phase)||s.queue.length||!s.p.every((pl,i)=>hq(s,i)&&pl.hand.every(x=>cards[x.key])&&pl.deck.every(k=>cards[k])&&units(s,i).every(u=>cards[u.key])))return false
   }
   return true
  }catch{return false}
 }
 function rand(r){r.seed=(Math.imul(1664525,r.seed)+1013904223)>>>0;return r.seed/4294967296}
 const roll=(r,n)=>Math.floor(rand(r)*n)
 const pick=(r,list)=>list[roll(r,list.length)]
 const mix=(r,list)=>shuffle(list,()=>rand(r))
 const once=(array,value)=>{if(!array.includes(value))array.push(value)}
 // 用本地搜索比较候选路线。分别模拟保守补给、狩猎精英、找商人与调查事件的走法。
 // 只取地图已知信息，不读取未来随机事件，不改变战斗的随机数序列。
 function mapFor(r){
  if(r.floor===4)return layout(r)
  const spare=Math.max(0,r.slots-r.equipped.length),market=r.eyes>=105
  const missing=r.hp<r.maxHp*.75,lowCards=r.deck.ids.filter(k=>cards[k].expedition).length<r.floor*4
  const weights=[
   {normal:2,elite:-24,shop:market?6:2,event:2,rest:missing?7:3},
   {normal:3,elite:10+spare,shop:2,event:2,rest:5},
   {normal:4,elite:-2,shop:market?8:lowCards?5:3,event:1,rest:0},
   {normal:1,elite:-3,shop:1,event:r.key<0?7:5,rest:1}
  ]
  const score=({nodes,rows})=>{
   let value=0
   const plans=[]
   for(const w of weights){
    const dp=Array(nodes.length),child=Array(nodes.length)
    for(let k=nodes.length-1;k>=0;k--){
     const n=nodes[k]
     let next=n.next[0]
     for(const t of n.next)if(dp[t]>dp[next])next=t
     dp[k]=(w[n.type]||0)+(dp[next]||0)
     child[k]=next
    }
    const routes=rows[0].map(k=>{
     const path=[]
     for(let pos=k;pos!=null;pos=child[pos])path.push(nodes[pos].type)
     return {k,path,cost:dp[k]}
    }).sort((a,b)=>b.cost-a.cost)
    plans.push(routes[0].path)
    value+=routes[0].cost*.2-(routes[0].cost-routes.at(-1).cost)*.09
    if(w.elite===-24){
     value+=routes.filter(t=>!t.path.includes('elite')).length*5
     if(routes[0].path.includes('elite'))value-=100
    }
   }
   if(plans[1].filter(x=>x==='elite').length>=2)value+=9
   if(!plans[2].includes('shop'))value-=12
   if(!plans[3].includes('event'))value-=12
   for(const n of nodes){
    if(n.next.length>=2){
     value+=new Set(n.next.map(k=>nodes[k].type)).size>1?1.3:-.2
     if(n.next.length>3)value-=1.8
    }
    for(const k of n.next){
     const dest=nodes[k]
     if(dest.type===n.type)value-=n.type==='normal'?.55:2.5
     if(Math.abs(dest.x-n.x)>.42)value-=1.5
    }
   }
   return value
  }
  let best=layout(r),top=score(best)
  const sample={...r}
  for(let i=1;i<18;i++){
   const candidate=layout(sample),cost=score(candidate)
   if(cost>top){best=candidate;top=cost}
  }
  return best
 }
 function layout(r){
  const floor=r.floor,final=floor===4,rows=[],nodes=[]
  let elites=final?mix(r,[6,7,8]):mix(r,[0,1,2].map(i=>i+3*(floor-1)))
  const boss=final?r.key:9+(floor-1)*3+roll(r,3)
  function add(types){
   const depth=rows.length,width=types.length
   const line=types.map((type,x)=>{
    const foe=type==='elite'?elites.shift():['boss','hidden'].includes(type)?boss:-1
    if(type==='elite'&&!elites.length&&!final)elites=mix(r,[0,1,2].map(i=>i+3*(floor-1)))
    const n={k:nodes.length,x:width>1?(x+1)/(width+1)+(rand(r)-.5)*.066:.5,depth,type,foe,next:[]}
    nodes.push(n);return n.k
   })
   if(depth){
    const prev=rows.at(-1),link=(i,j)=>once(nodes[prev[i]].next,line[j])
    // 单调折线生成相邻层的无交叉分支。每节点都有入边、出边，起点终点除外。
    let i=0,j=0
    link(0,0)
    while(i<prev.length-1||j<width-1){
     const a=i<prev.length-1,b=j<width-1
     if(a&&b&&rand(r)<.29){i++;j++}
     else if(!b||a&&(i+1)/prev.length<(j+1)/width+(rand(r)-.5)*.39)i++
     else j++
     link(i,j)
    }
   }
   rows.push(line)
  }
  if(final){
   add(['shop']);for(let i=0;i<3;i++)add(['elite'])
   add(['rest']);add(['hidden'])
  }else{
   // 低血量或高消费后增加恢复与补给的权重，保留危险的主动挑战路线。
   const mercy=r.hp<r.maxHp*.55,wealth=r.eyes>=110
   const slots=[
    ['normal','event','normal'],
    ['event','normal',mercy?'rest':'shop','normal'],
    ['shop','elite','event'],
    ['normal','rest','event',wealth?'shop':'normal'],
    ['elite','normal','shop'],
    ['event','normal','rest','elite'],
    ['normal','event',pick(r,['elite','shop','normal'])]
   ]
   if(r.difficulty>=1){
    slots[1][3]='elite'
    slots[3][0]='elite'
   }
   for(const row of slots)add(mix(r,row))
   add(['rest']);add(['boss'])
  }
  return {rows,nodes,boss}
 }
 const choices=r=>!r||r.state!=='map'?[]:r.path.length?r.map.nodes[r.path.at(-1)].next:r.map.rows[0]
 const node=r=>r?.map?.nodes[r.path.at(-1)]
 function begin(p,deck,id,seed,difficulty=p.difficulty||0){
  if(p.run||validate(deck)||!Number.isInteger(difficulty)||difficulty<0||difficulty>p.ascent||!challenges[difficulty])return false
  p.difficulty=difficulty
  const hp=difficulty>=4?50:80
  const r={id,seed:seed>>>0,deck:{uid:deck.uid,name:deck.name,fs:[...deck.fs],ids:[...deck.ids]},inventory:[...deck.ids],foreign:[],
   relics:[],equipped:[],slots:3,eyes:85,hp,maxHp:hp,difficulty,key:-1,floor:1,path:[],state:'map',seenEvents:[],fourth:[],
   stats:{normal:0,elite:0,boss:0,hidden:0,events:0,bought:0,steps:0,cleared:0},journal:[],history:[],battle:null}
  r.map=mapFor(r);p.run=r
  log(r,'难度 '+difficulty+' · '+challenges[difficulty][0]+' · 总部 '+hp+' 血')
  log(r,'启程赠礼 · '+acquire(p,r,getRelic(p,r)))
  return true
 }
 function deckError(r,ids){
  if(!r||!Array.isArray(ids))return '牌库不存在'
  const err=ExpeditionFight.problem({ids,fs:r.deck.fs},0,{foreign:r.foreign})
  if(err)return err
  const owned=countBy(r.inventory),used=countBy(ids)
  if(ids.some(k=>!owned[k]||used[k]>owned[k]))return '只能携带本次战役中获得的牌'
  return ''
 }
 function edit(r,ids){
  if(!r||r.state==='battle'||deckError(r,ids))return false
  r.deck.ids=[...ids];return true
 }
 function reserve(r){
  const selected=countBy(r.deck.ids)
  return r.inventory.filter(k=>{if(!selected[k])return true;selected[k]--;return false})
 }
 function auto(r){
  const list=[...r.deck.ids],by=countBy(list)
  for(const id of reserve(r).sort((a,b)=>cards[b].rank-cards[a].rank)){
   const c=cards[id]
   if((by[id]||0)>=c.limit)continue
   const score=k=>{const v=cards[k];return v.rank+(v.expedition?3:0)+(v.type===c.type?0:8)+Math.abs(c.cost-v.cost)*.8}
   const n=list.reduce((i,k,j)=>score(k)<score(list[i])?j:i,0)
   if(score(list[n])>=score(id))continue
   by[list[n]]--;by[id]=(by[id]||0)+1;list[n]=id
  }
  return list
 }
 function log(r,msg){r.journal.push(msg);if(r.journal.length>40)r.journal.shift()}
 function heal(r,n){const before=r.hp;r.hp=min(r.maxHp,r.hp+n);return r.hp-before}
 function awardCard(r,key,foreign=false){
  const c=cards[key]
  if(!c?.rank||c.foe>=0||!foreign&&!r.deck.fs.includes(c.fi))return false
  if(foreign)once(r.foreign,key)
  r.inventory.push(key)
  return true
 }
 function getCard(p,r,fi=pick(r,r.deck.fs),chance=.3){
  const list=rand(r)<chance?lineup[fi].filter(c=>unlocked(p,c)):pool.filter(c=>c.fi===fi)
  return pick(r,list).id
 }
 function relicRank(r,source='normal'){
  const d=rand(r)
  return source==='boss'||source==='hidden'?3:source==='elite'?d<.7?2:3:d<.6?1:d<.9?2:3
 }
 function getRelic(p,r,source='normal',exclusions=[],fixed=0){
  const rank=fixed||relicRank(r,source)
  const stock=relics.filter(t=>!r.relics.includes(t.id)&&!exclusions.includes(t.id)&&(t.owner<0||source==='shop'&&p.defeated.includes(t.owner)))
  return pick(r,stock.filter(t=>t.rank===rank))?.id||''
 }
 function acquire(p,r,id){
  if(!id||r.relics.includes(id)){r.eyes+=50;return '饰品已集齐，折算 50 眼'}
  r.relics.push(id);once(p.seen,id)
  const fits=r.equipped.length<r.slots
  if(fits)r.equipped.push(id)
  return relicIndex[id].name+(fits?' · 已装备':' · 存入背包')
 }
 function wear(r,id){
  if(!r||r.state==='battle'||!r.relics.includes(id))return false
  if(r.equipped.includes(id))r.equipped=r.equipped.filter(k=>k!==id)
  else if(r.slots>r.equipped.length)r.equipped.push(id)
  else return false
  return true
 }
 const price=c=>[0,18,30,48][c.rank]+(c.expedition?12:0)
 const value=t=>t.hidden?165:t.owner>=0?130:[0,45,75,105][t.rank]
 const saleLimit=r=>r.state==='shop'&&r.difficulty>=3?1:2
 const canSell=r=>!!r&&['shop','rest'].includes(r.state)&&r.sales<saleLimit(r)&&(r.state==='shop'||!r.camp||r.camp==='sell')
 const canCamp=r=>!!r&&r.state==='rest'&&!r.camp&&!r.rested&&!r.sales
 function shop(p,r){
  r.state='shop';r.sales=0;r.stock=[];r.reveal=null
  const booked=[]
  const scarce=r.difficulty>=3
  for(let i=0;i<(scarce?2:3);i++){
   const id=getRelic(p,r,'shop',booked)
   const chosen=id||[1,2,3].map(rank=>getRelic(p,r,'shop',booked,rank)).find(Boolean)
   booked.push(chosen)
   r.stock.push({kind:'relic',id:chosen,cost:chosen?value(relicIndex[chosen]):0,sold:!chosen})
  }
  function pack(random=false){
   const fi=random?-1:pick(r,r.deck.fs)
   const keys=Array.from({length:5},()=>getCard(p,r,fi<0?pick(r,r.deck.fs):fi))
   r.stock.push({kind:'pack',fi,keys,cost:random?52:62})
  }
  function single(){
   const id=getCard(p,r)
   r.stock.push({kind:'card',id,cost:price(cards[id])})
  }
  if(scarce)pack(rand(r)<.5)
  else {pack();pack(true)}
  single();single();if(!scarce)single()
  for(let i=0;i<2;i++)if(rand(r)<.5)pack(rand(r)<.5);else single()
 }
 function buy(p,n){
  const r=p.run,item=r?.stock?.[n]
  if(!r||r.state!=='shop'||!item||item.sold||item.cost>r.eyes)return false
  item.sold=true;r.eyes-=item.cost;r.stats.bought++
  if(item.kind==='relic')r.reveal={msg:acquire(p,r,item.id)}
  else{
   const keys=item.keys||[item.id]
   for(const key of keys)awardCard(r,key)
   r.reveal={msg:'已收入备选区，可在卡册中换入',keys}
  }
  log(r,'交易 −'+item.cost+' 眼 · '+(item.kind==='relic'?relicIndex[item.id].name:item.kind==='pack'?'卡包 × 5':cards[item.id].name))
  return true
 }
 function sell(r,id){
  if(!canSell(r))return false
  let amount
  if(r.relics.includes(id)){
   r.relics=r.relics.filter(k=>k!==id);r.equipped=r.equipped.filter(k=>k!==id);amount=Math.floor(value(relicIndex[id])*.4)
  }else if(reserve(r).includes(id)){
   r.inventory.splice(r.inventory.indexOf(id),1);amount=Math.floor(price(cards[id])*.4)
  }else return false
  if(r.state==='rest')r.camp='sell'
  r.eyes+=amount;r.sales++
  r.reveal={msg:'出售 '+(cards[id]||relicIndex[id]).name+' · +'+amount+' 眼'};log(r,r.reveal.msg)
  return true
 }
 // 弱约束以可见代价呈现。选项在执行时再检查，禁用项绝不扣费。
 const events=[
  ['无人接待的邀请函','门缝里露出一张请帖。署名的位置只有一片光，信封里却装着你明天才会写下的句子。','卷',[['在信尾署名','gate18'],['退回寄件人','gain25'],['拿走封蜡','card1']]],
  ['听不见的前奏','十把椅子围成一个空圈。没有一位乐手到场，琴弦却正一根一根地绷紧。','琴',[['坐上指挥席','gate19'],['收下退票款','gain35']]],
  ['双人座','车厢里剩下相邻的两个座位，一只黑色手套压着站票。隧道里，列车的轰鸣突然消失了。','手',[['替他们留座','gate20'],['在此小憩','heal6'],['去车尾看看','shop']]],
  ['第三次敲门','信箱里有一份迁出令。街上所有摄像机在同一秒转向你，小小的红点亮了起来。','眼',[['提出覆核','gate21'],['出示通行费','pay25 relic2'],['绕小路','card1']]],
  ['过期急救包','箱底的安瓿只剩半截，说明书建议把它交给最近的诊所。','药',[['交给诊所','heal8'],['当作样本出售','gain32'],['试验浓缩剂','hurt3 max4']]],
  ['十一时五十九分','柜员递上两张单据。借来的每一秒都需要在未来归还。','钟',[['典当一分钟','hurt4 gain70'],['买下一个黄昏','pay40 max5'],['看指针走完','heal3']]],
  ['黑市残页','纸页的另一面印着你没见过的徽记。店主只接受一次交易。','纸',[['收下陌生势力的牌','other1'],['换成本阵营的牌','card2'],['找店主谈谈','shop']]],
  ['封闭施工','拦路的蒸汽车还没熄火。工头说，清理掉临时仓库的麻烦就能通行。','闸',[['承包清场','gain35 fight'],['支付绕行费','pay15 heal7'],['等待换班','gain8']]],
  ['废弃押运车','有一把细小的钥匙插在车门上。车厢里传出规律的金属撞击声。','车',[['撬开侧门','hurt5 relic'],['护送财物','gain60 elite'],['捡几枚硬币','gain16']]],
  ['纸鸟报信','一只信纸叠成的鸟落在肩头。展开一半，你看见了故乡的字迹。','羽',[['拆开信纸','main2'],['交给同行者','ally3'],['折好放飞','heal4']]],
  ['免费的晚餐','整间餐厅只有一张空桌。菜单上写着，吃完以后要给下一位客人留下东西。','碗',[['留下餐费','pay24 heal12'],['留下故事','heal4'],['留下饰品','trade heal18 gain45']]],
  ['滞留柜台','值班员记不清最后一班车的去向。他说有两个失物柜和一道楼梯可供选择。','盒',[['打开一号柜','card3'],['打开二号柜','chance'],['走下楼梯','shop']]],
  ['金色裂缝','路边的裂隙里映出另一座城。有人把一整包陌生阵营的武装搁在窗台上。','镜',[['跨过裂缝取包','hurt6 other5'],['照一照镜子','max2'],['封住裂缝','gain30']]],
  ['门外的叫卖声','流动商贩把货物铺满一整条人行道。他招手示意你靠近。','街',[['看看货架','shop'],['替他搬箱子','gain28'],['购买神秘挂坠','pay48 relic']]],
  ['欠账的人','收据上的姓名已经模糊。来人坚持替你清上一笔旧账。','信',[['要求现金','gain52'],['要求物资','card4'],['要求带路','heal3 shop']]],
  ['红灯试炼','擂台上摆着一个红色按钮。挑战者可以自己决定场内的灯亮几盏。','灯',[['一盏，迎战普通对手','gain30 fight'],['两盏，挑战精英','gain75 elite'],['只看不打','heal3']]],
  ['损坏的行囊','修补匠用一根手指挑起你的背带，说这副行囊还能再多挂两件东西。','针',[['加缝一个饰品槽','pay65 slot'],['用旧物抵押','trade slot'],['只补破洞','gain10']]],
  ['反向扶梯','阶梯向下，脚印却通向上层。你发现扶手的阴影中有一扇小门。','轮',[['逆行到底','hurt3 relic2'],['推门而入','chance'],['原地歇脚','heal5']]],
  ['断线人偶','人偶的手里捧着三团颜色不同的丝线，每扯动一根，另一根就会缩回去。','网',[['拉红线','hurt2 main3'],['拉蓝线','gain22 heal3'],['拉金线','pay34 relic2']]],
  ['无主名牌','长椅上放着一摞旧名牌，最后一枚背面刻着你的出发日期。','卡',[['替他们守夜','hurt3 max5'],['带回遗物','relic'],['归还失物处','gain27']]],
  ['玻璃雨','第一片玻璃落下时，所有店铺同时撑开了铁伞。','滴',[['冲过雨幕','hurt4 card5'],['借伞','pay12 heal9'],['躲进店铺','shop']]],
  ['旧列车的广播','列车广播请乘客用童年的一件小事交换一张打折车票。','轨',[['讲一个故事','ally2'],['承认自己忘了','gain19'],['包下车厢','pay44 max4 heal8']]],
  ['装订事故','半面墙的书被装反了。整理员愿意用新印的牌来交换你的帮助。','书',[['按编号重排','main2 gain15'],['保留装错的部分','card4'],['寻找漏页','chance']]],
  ['焚化厂的火光','一只厚重的铁桶从炉口滚出，桶身上烙着金色的圆环。','焰',[['徒手拾取','hurt7 relic3'],['用钳子撬开','pay39 relic2'],['熄灭炉火','heal5']]],
  ['反复出现的巷口','这是你第三次路过同一只路灯。墙角粉笔写下的数字又多了一笔。','楼',[['抹掉数字','fight'],['再添一笔','gain35'],['沿粉笔走','relic']]],
  ['白塔体检','体检单上有一道关于噩梦的附加题，填完可以领取额外补贴。','瓶',[['照实回答','max3 heal4'],['全都打勾','hurt3 gain60'],['交白卷','card2']]],
  ['桥下的收藏家','古物收藏家指了指你背包末端的挂件。他的盒子里垫着一层柔软的天鹅绒。','锁',[['交出最后一件饰品','trade relic3'],['购买盒中物','pay80 relic3'],['合上盖子','heal3']]],
  ['最后一局','桌上摆了两只骰盅。发牌的人坚持让你先猜，猜错的人负责收拾残局。','球',[['押左边','pay15 wager'],['押右边','hurt2 card3 gain25'],['退出赌局','gain9']]],
  ['空中花园','整栋楼的屋顶都开了花，花盆底部埋着前人留给陌生人的礼物。','花',[['种下新花','heal7 gain12'],['翻开花盆','relic'],['寻找园丁','shop']]],
  ['地窖的回声','黑暗里传来一模一样的脚步。你停下，脚步声也停下了。','门',[['点燃火把','fight'],['敲出暗号','chance'],['买通守门人','pay30 main4'],['沿墙离开','gain12']]]
 ]
 const parts=script=>script.split(' ').map(t=>{const [,k,n]=t.match(/^([a-z]+)(\d*)$/);return [k,+n]})
 function describe(r,script){
  let ok=true
  const text=parts(script).map(([k,n])=>{
   if(k==='pay'&&r.eyes<n||k==='hurt'&&r.hp<=n||k==='trade'&&!r.relics.length||k==='slot'&&r.slots>=6)ok=false
   return {gate:(r.key<0?'取得':'改选')+'第四层信物 · '+(enemies[n]?.name||''),gain:'+'+n+' 眼',pay:'−'+n+' 眼',hurt:'−'+n+' 血量',max:'血量上限 +'+n+' 并补足增加值',heal:'恢复 '+n+' 血量',
    card:'随机卡 ×'+n,main:'主阵营卡 ×'+n,ally:'联盟卡 ×'+n,other:'外阵营卡 ×'+n,relic:n?'饰品 '+('0'.repeat(n)):'随机饰品',shop:'进入商店',fight:'普通战斗',elite:'精英战斗',
    slot:'饰品栏 +1（最多 6）',trade:'交出「'+(relicIndex[r.relics.at(-1)]?.name||'无饰品')+'」',wager:'一半几率获得 95 眼，否则迎战',chance:'可能遇到商店、战斗或获得饰品'}[k]
  }).join(' · ')
  return {ok,text}
 }
 function encounter(r){
  let candidates=events.map((e,i)=>i).filter(i=>!r.seenEvents.includes(i))
  const gates=candidates.filter(i=>i<4)
  if(r.key<0&&gates.length&&(r.floor===3||rand(r)<.23))candidates=gates
  if(!candidates.length)candidates=events.map((e,i)=>i)
  const i=pick(r,candidates);r.seenEvents.push(i);r.event=i;r.state='event'
 }
 function decide(p,i){
  const r=p.run,option=events[r?.event]?.[3]?.[i]
  if(r?.state!=='event'||!option||!describe(r,option[1]).ok)return false
  const items=[],messages=[];let next=''
  r.stats.events++;log(r,events[r.event][0]+' · '+option[0])
  for(let [k,n] of parts(option[1])){
   if(k==='chance')k=pick(r,['shop','fight','relic'])
   if(k==='wager'){k=pick(r,['gain','fight']);n=95}
   switch(k){
    case 'gate':r.key=n;messages.push('已取得第四层信物 · '+enemies[n].name);break
    case 'gain':r.eyes+=n;messages.push('+'+n+' 眼');break
    case 'pay':r.eyes-=n;messages.push('−'+n+' 眼');break
    case 'hurt':r.hp-=n;messages.push('−'+n+' 血量');break
    case 'max':r.maxHp+=n;r.hp+=n;messages.push('血量上限 +'+n);break
    case 'heal':messages.push('恢复 '+heal(r,n)+' 血量');break
    case 'slot':r.slots++;messages.push('饰品栏 +1');break
    case 'trade':{const id=r.relics.pop();r.equipped=r.equipped.filter(key=>key!==id);messages.push('失去 '+relicIndex[id].name);break}
    case 'relic':messages.push(acquire(p,r,getRelic(p,r,'normal',[],n)));break
    case 'card':case 'main':case 'ally':case 'other':{
     const outsider=k==='other'?pick(r,factions.filter(f=>!r.deck.fs.includes(f.idx))).idx:-1
     for(let j=0;j<n;j++){
      const fi=k==='main'?r.deck.fs[0]:k==='ally'?pick(r,r.deck.fs.slice(1)):k==='other'?outsider:undefined
      const id=getCard(p,r,fi)
      if(awardCard(r,id,k==='other'))items.push(id)
     }break
    }
    case 'shop':case 'fight':case 'elite':next=k;break
   }
  }
  if(messages.length)log(r,messages.join(' · '))
  if(next==='shop'){shop(p,r);return true}
  if(next==='fight'||next==='elite'){
   const elite=next==='elite'
   return battle(p,elite?'elite':'normal',elite?3*(r.floor-1)+roll(r,3):-1)
  }
  r.reward={title:option[0],items,messages,offer:[],next:'map'};r.state='reward';return true
 }
 function rival(r,enemy=-1){
  if(enemy>=0){
   const e=enemies[enemy]
   return {fs:[e.fi,(e.fi+2)%14,(e.fi+7)%14],ids:armies[enemy].map(c=>c.id)}
  }
  const randAI=()=>rand(r),foe=build(null,-1,[],randAI)
  const weights=[0,.06,.21,.37]
  foe.ids=foe.ids.map(k=>{
   if(randAI()>=weights[r.floor])return k
   const old=cards[k],options=lineup[old.fi].filter(c=>c.type===old.type&&Math.abs(c.cost-old.cost)<=1&&c.unlock<0)
   return pick(r,options)?.id||k
  })
  return foe
 }
 function battle(p,type,enemy){
  const r=p.run
  if(deckError(r,r.deck.ids))return false
  const ai=rival(r,enemy),e=enemies[enemy],elite=type==='elite'
  const enemyHp=enemy<0?20:elite?25:30
  const seed=roll(r,4294967296),id=r.id+'-'+r.stats.steps
  const journey={difficulty:r.difficulty,floor:r.floor,hp:r.hp,maxHp:r.maxHp,enemyHp,enemy,relics:r.equipped,foreign:r.foreign}
  const truth=newGame([r.deck,ai],{seed,first:r.floor===1||type==='hidden'?0:undefined,journey})
  act(truth,1,swapAI(view(truth,1),1))
  r.battle={id,type,enemy,truth,history:[],name:e?.name||'巡逻队 · '+factions[ai.fs[0]].name,
   music:e?.id||'street'+(1+roll(r,3)),floor:r.floor}
  if(r.floor===4&&elite)once(r.fourth,enemy)
  r.state='battle'
  return true
 }
 function choose(v,b){
  const {type,floor}=b
  if(type==='normal'&&floor===1){
   const hand=v.p[1].hand.filter(h=>cards[h.key].type!=='反制'&&cards[h.key].cost<=v.p[1].ap)
   hand.sort((a,b)=>cards[a.key].cost-cards[b.key].cost)
   return think({...v,p:[v.p[0],{...v.p[1],hand:hand.slice(0,2)}]},1,0)
  }
  const plan=type==='hidden'||floor>=3&&type!=='normal'||floor>=2&&hq(v,1).hp<=10||type==='normal'&&floor===3&&v.turn>8
  return think(v,1,plan?1:0)
 }
 function visit(p,key,skip=false){
  const r=p?.run
  if(!r||!choices(r).includes(key))return false
  const n=r.map.nodes[key]
  if(skip&&(r.floor!==4||n.type!=='elite'))return false
  if(!skip&&r.floor===4&&n.type==='elite'&&r.fourth.includes(n.foe))return false
  r.path.push(n.k);r.stats.steps++
  if(skip){n.skipped=true;log(r,'绕过 '+enemies[n.foe].name);return true}
  log(r,'第 '+r.floor+' 层 · '+(enemies[n.foe]?.name||types[n.type]))
  r.reveal=null
  switch(n.type){
   case 'event':encounter(r);break
   case 'shop':shop(p,r);break
   case 'rest':r.state='rest';r.rested=false;r.camp='';r.sales=0;break
   default:return battle(p,n.type,n.foe)
  }
  return true
 }
 function rest(r){
  if(!canCamp(r)||r.hp>=r.maxHp)return false
  const amount=heal(r,Math.ceil(r.maxHp*.4))
  r.camp='heal';r.rested=true
  r.reveal={msg:'已恢复 '+amount+' 点总部血量'};log(r,r.reveal.msg)
  return true
 }
 function treasure(p){
  const r=p.run
  if(!canCamp(r)||r.eyes<treasureCost)return false
  r.camp='treasure';r.eyes-=treasureCost
  const relic=rand(r)<.5?getRelic(p,r):''
  if(relic)r.reveal={msg:'获得饰品 · '+acquire(p,r,relic)}
  else{
   const fi=pick(r,r.deck.fs),keys=Array.from({length:5},()=>getCard(p,r,fi))
   for(const k of keys)awardCard(r,k)
   r.reveal={msg:'获得 '+factions[fi].name+' 卡包 · 5 张已收入备选区',keys}
  }
  log(r,'夺宝 −'+treasureCost+' 眼 · '+r.reveal.msg)
  return true
 }
 function depart(r){
  if(!r||!['rest','shop'].includes(r.state))return false
  r.state='map';delete r.stock;r.reveal=null;return true
 }
 function credit(p,r,b){
  const fi=r.deck.fs[0],t=p.by[fi],messages=[]
  const before=milestones.map((_,i)=>unlocked(p,lineup[fi][38+i*3]))
  if(b.type==='elite')t.elite++
  if(b.type==='boss'||b.type==='hidden')t.boss++
  if(b.type==='boss'){
   t.floor=max(t.floor,r.floor);r.stats.cleared=r.floor
   if(r.floor===3){
    p.wins++;messages.push('第三层通关 · 已计入战绩')
    if(r.difficulty>=p.ascent&&r.difficulty<5){
     p.ascent=r.difficulty+1;r.unlocked=p.ascent
     messages.push('已解锁难度 '+p.ascent+' · '+challenges[p.ascent][0])
    }
   }
  }
  if(b.type==='hidden'){p.hidden++;messages.push('隐藏挑战完成')}
  if(b.enemy>=0&&!p.defeated.includes(b.enemy)){
   p.defeated.push(b.enemy)
   const gift=relics.find(t=>t.owner===b.enemy)
   messages.push('收录 '+b.name+' 专属牌组'+(b.type==='hidden'?'（含第二阶段）':''))
   if(gift){once(p.seen,gift.id);messages.push('商店解锁饰品 · '+gift.name)}
  }
  for(let i=0;i<4;i++)if(!before[i]&&unlocked(p,lineup[fi][38+i*3]))
   messages.push(factions[fi].name+' · '+milestones[i]+'，解锁 '+lineup[fi].slice(38+i*3,41+i*3).map(c=>c.name).join('、'))
  return messages
 }
 function resolveBattle(p,id){
  const r=p.run,b=r?.battle,t=b?.truth
  if(!r||r.state!=='battle'||id!==b?.id||t?.phase!=='over')return false
  r.battle=null
  if(t.winner!==0){
   r.hp=0
   return finish(p,t.winner===-1?'平局，远征中止':t.reason.includes('认输')?'撤离战场':'败于 '+(enemies[t.journey.enemy]?.name||b.name))
  }
  const type=b.type,boss=type==='boss'||type==='hidden'
  r.stats[type]++
  r.hp=clip(hq(t,0).hp,1,r.maxHp)
  const pay={normal:32,elite:55,boss:85,hidden:125}[type]+r.floor*4
  r.eyes+=pay
  const messages=['+'+pay+' 眼 · 总部剩余 '+r.hp+' / '+r.maxHp+' 血量',...credit(p,r,b)]
  if(type!=='normal')messages.push('战利品 · '+acquire(p,r,getRelic(p,r,type)))
  const offer=[]
  if(type!=='hidden')for(let j=0;j<3;j++){
   let id=getCard(p,r)
   for(let tries=0;tries<10&&offer.includes(id);tries++)id=getCard(p,r)
   offer.push(id)
  }
  log(r,'胜利 · '+b.name+' · +'+pay+' 眼')
  r.reward={title:type==='hidden'?'隐秘终章':type==='boss'?'楼层突破':'战斗胜利',offer,items:[],messages,next:type==='hidden'?'finish':type==='boss'?r.floor===3?'gate':'stairs':'map'}
  r.state='reward'
  return true
 }
 function nextFloor(r){
  r.floor++;r.path=[];r.state='map';r.map=mapFor(r);r.event=null;r.reveal=null
 }
 function claim(p,i=-1){
  const r=p.run,box=r?.reward
  if(r?.state!=='reward'||!box||!Number.isInteger(i)||i!==-1&&!box.offer[i])return false
  if(i>=0){
   const id=box.offer[i]
   awardCard(r,id);log(r,'收下 '+cards[id].name)
  }
  const next=box.next;r.reward=null
  if(next==='stairs')nextFloor(r)
  else if(next==='finish'||next==='gate'&&r.key<0)return finish(p,next==='finish'?'隐藏首领已击败':'三层通关')
  else r.state=next
  return true
 }
 function gate(p,enter){
  const r=p.run
  if(r?.state!=='gate'||r.key<18||r.key>21)return false
  if(enter)nextFloor(r)
  else return finish(p,'三层通关 · 带着战利品离开')
  return true
 }
 function finish(p,why){
  const r=p.run
  if(!r)return false
  const t=r.stats
  const xp=15*t.events+32*t.normal+70*t.elite+120*t.boss+250*t.hidden+(t.cleared===3?150:0)
  const full=t.normal*14+t.elite*32+t.boss*70+t.hidden*160+t.events*4+(t.cleared===3?75:0)
  const coins=r.difficulty>=2?Math.floor(full*.75):full
  p.last={why,id:r.id,difficulty:r.difficulty,unlocked:r.unlocked||0,won:t.cleared>=3,stats:{...t},floor:r.floor,xp,coins,oldXp:p.xp,fi:r.deck.fs[0],journal:[...r.journal],unpaid:true}
  p.xp+=xp;p.run=null
  return true
 }
 const level=xp=>min(50,Math.floor(xp/140))
 return {begin,challenges,saleLimit,canSell,canCamp,treasure,treasureCost,profile,unlocked,valid,level,events,describe,decide,encounter,types,floors,milestones,choices,node,visit,wear,reserve,edit,auto,deckError,rest,depart,sell,buy,price,value,
  claim,gate,finish,resolveBattle,choose,rival,mapFor,battle,shop,relicRank,getCard,getRelic,acquire}
})()
