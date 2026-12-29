// 同一组动作描述驱动卡面文字、合法目标和结算。费用、兵种和数值为同人玩法设计。
const factions=[
 ['L公司','20c6b2','L','收容管理','能源提取','亡语回收','重甲防线','收容设施和 E.G.O 形成防线，善用亡语从损失中补牌。'],
 ['K公司','4fd45f','K','应急救治','安瓿再生','安保反击','恢复强化','让再生单位守住总部，用安瓿补给和受伤反击拖入后期。'],
 ['T公司','ffcf3a','T','时间征收','震颤引爆','时限束缚','时间储蓄','为关键回合积累行动点，用震颤和束缚推迟敌方攻势。'],
 ['R公司','ff5a35','R','第四集团军','机动突击','协力火网','重甲推进','先夺取前线，再让多个协力单位组成突击队。'],
 ['W公司','4fc3ff','W','跃迁清扫','折跃撤退','快速部署','充能连击','反复部署登场单位，把敌方的关键单位送回手牌。'],
 ['H公司','f2a7c3','H','鸿园世家','家族协力','迅捷突进','伏击反打','各支黑兽擅长不同攻势，利用协力和伏击接管前线。'],
 ['N公司','c3ced4','N','钉与锤','抑制裁决','束缚追击','重锤震颤','移除关键能力，集中攻击被束缚或已经受伤的单位。'],
 ['图书馆','a78bfa','LIB','楼层接待','书页循环','沉沦控制','反制接待','让书页在手中流转，通过反制扭转接待的节奏。'],
 ['五指','b8862f','V','五指并立','家族协力','弹药压制','复仇还击','让不同组织搭配，消耗敌方资源，用伏击或反制扳回交换。'],
 ['边狱公司','8f1a24','LCB','金枝回收','巴士协力','震颤连锁','后援补给','先遣与事后处理相互支援，通过震颤提高敌方行动费用。'],
 ['呼啸山庄','2f4fa8','WH','山庄旧事','沉沦侵蚀','狂猎亡语','管家伏击','沉沦削弱回击，管家保护要员，狂猎以亡语延续攻势。'],
 ['拉曼却领','d84a6a','LM','永恒庆典','损血反击','血宴再生','游行亡语','把损血换成攻势，在游行中用再生和亡语补偿代价。'],
 ['后巷众生','9a8f7a','B','后巷生计','速攻抢线','事务所配合','伏击拆解','用低费收尾人争取前线，靠事务所的配合补齐短板。'],
 ['巢中百态','7f9bb5','NEST','都市万象','防卫重甲','资源运营','制衡反制','借各翼的技术扩充上限、守护要地，逐步建立后期优势。']
].map(([name,color,mark,subtitle,...a],idx)=>({name,color:'#'+color,mark,subtitle,idx,ways:a.slice(0,3),intro:a[3]}))
const keyword={
 迅捷:'部署当回合就能正常移动或攻击。仍须支付行动费用。',
 束缚:'不能主动移动或攻击。可以回击。持续至所属方下一个回合结束。',
 登场:'从手牌部署时触发一次。独立产生的效果在来源离场后保留。',
 守护:'敌方不能直接攻击同阵线相邻的非守护友军和总部。歼灭和明确无视守护的单位除外。',
 亡语:'阵亡后触发。撤退、返回手牌都不会触发。多人阵亡时先统一离场。',
 重甲:'每层抵消 1 点攻击或回击伤害，最低为 0。仅注明可被重甲抵消的技能适用。上限 3 层，不消耗。',
 抑制:'清除已有技能、强化和状态。血量仅去除超出印刷值的部分。可重新强化，其他来源的持续效果仍有效。',
 伏击:'每次可以回击时先结算回击。若击杀攻击者，取消该次攻击伤害。',
 奋战:'每回合最多攻击两次。非机动单位移动之后不能攻击。',
 再生:'己方回合结束时，血量增加 1 并减少 1 层。可超出原始血量，最多 3 层。',
 沉沦:'每层使攻击力降低 1，最低为 0。己方回合结束时减少 1 层，最多 3 层。',
 震颤:'上限 9 层。持续存在，只有明确的效果才能引爆。',
 震颤引爆:'每次消耗 3 层震颤，增加 1 层引爆。每层引爆使行动费用增加 1，最多 3 层。',
 撤退:'前线退至支援阵线，支援阵线或后排已满时回到手牌。回手重置属性，满手牌则弃置。',
 免疫:'免受伤害、敌方指令和反制的影响。其他来源的消灭效果依然生效。',
 协力:'只有单位能持有。场上有其他友方协力单位时，冒号后的能力才生效。持续效果随条件变化，触发技能在指定时点检查条件，已经结算的伤害等不会回退。'
}
const keys=Object.keys(keyword).sort((a,b)=>b.length-a.length)
const roleNames={m:'近战',v:'机动',r:'远程',b:'歼灭'}, gameName='月亮计划 · 卡牌对战'
const roleDesc={近战:'移动或攻击。需要进入前线才能攻击敌方支援阵线。',机动:'移动和攻击相互独立，顺序自由。',远程:'可跨阵线攻击，拦截本线的歼灭攻击。',歼灭:'可跨阵线攻击，无视守护，优先攻击目标阵线的远程单位。无法回击。'}
const attr={G:'守护',A:'重甲',Q:'迅捷',R:'再生',V:'伏击',F:'奋战',J:'无视守护',P:'攻击力',M:'行动费用',I:'免疫'}
const timing={E:'登场',D:'亡语',M:'进入前线时',H:'受到伤害后',W:'主动攻击后存活时',S:'己方回合开始时',B:'己方回合结束时',U:'其他友方单位部署后',A:'可回击的防守结束且存活时',L:'攻击使敌方总部失血后',C:'敌方使用指令时',T:'敌方单位进入前线时',P:'敌方部署单位后',X:'友方总部受到攻击后',Z:'友方总部受到伤害后',Y:'友方单位受到攻击后',O:''}
const targetNames={e:'一个敌方单位',i:'一个友方单位',u:'一个单位',j:'一个敌方目标',l:'一个友方目标',a:'一个目标',o:'另一个友方单位',g:'所有敌方单位',f:'所有友方单位',b:'所有单位',n:'相邻友方单位',v:'其他友方单位',h:'友方总部',k:'敌方总部',s:'自身',r:'随机一个敌方单位',y:'随机一个友方单位',z:'随机一个敌方目标',w:'敌方前线单位',m:'友方前线单位',d:'',x:'触发者',t:'受击方',q:'随机另一个友方单位',p:'敌方支援阵线的单位',c:'所有友方协力单位',j2:'敌方目标'}
const pick='eiujlao',counterWhen='CTPXZY'
const onHitHeal=a=>a.when==='Y'&&a.mode==='t'&&a.steps.some(o=>o.k==='H'&&!o.cond)
const conditions={f:'己方占据前线',c:'已有两名友方协力单位',a:'其有重甲',b:'其被束缚',t:'其有震颤或引爆',r:'其有再生',s:'其有沉沦',w:'其血量低于原始值',h:'友方总部血量不高于 10',m:'己方行动点上限至少为 7',l:'己方手牌不超过 3 张',d:'其已被抑制'}
function statText(k,n=1){return k==='P'?'攻击力 +'+n:k==='M'?'行动费用 −'+n:attr[k]+('AR'.includes(k)?' '+n:'')}
const coopShot=n=>({when:'B',mode:'r',steps:[{k:'D',n,cond:''}],text:'随机一个敌方单位受到 '+n+' 点伤害'})
function coopText(a){
 if(!a.when)return '协力：'+statText(a.k,a.n)
 let words=a.text
 if(a.mode==='r'&&a.steps.length===1&&a.steps[0].k==='D'&&!a.steps[0].cond)words='随机对一个敌方单位造成 '+a.steps[0].n+' 点伤害'
 return '协力：'+timing[a.when]+'，'+words+'。'
}
function coopLines(effects){
 const lines=[]
 for(const [i,a] of effects.entries()){
  const line=coopText(a)
  if(a.when&&a.when===effects[i-1]?.when)lines[lines.length-1]+=line.slice(('协力：'+timing[a.when]+'，').length)
  else lines.push(line)
 }
 return lines
}
function opText({k,n,cond},mode,token){
 const word=mode==='d'?{D:'抽 '+n+' 张牌',M:'行动点上限 +'+n,P:'获得 '+n+' 点行动点',T:'将'+(n>1?' '+n+' 张':'')+'「'+token+'」加入手牌',S:'在友方支援阵线末端召唤'+(n>1?' '+n+' 个':'')+'「'+token+'」'}[k]:
 {D:'受到 '+n+' 点伤害',X:'受到 '+n+' 点可被重甲抵消的伤害',P:'攻击力 +'+n,H:'血量 +'+n,N:'攻击和血量各 +'+n,C:'被抑制',Z:'被消灭',B:'被束缚',S:'获得 '+n+' 层沉沦',T:'获得 '+n+' 层震颤',E:'震颤引爆',L:'撤退',I:'本回合获得免疫',O:'获得免疫至己方下回合开始',R:'获得 '+n+' 层再生',A:'获得 '+n+' 层重甲',Q:'获得迅捷',G:'获得守护',V:'获得伏击',F:'获得奋战',K:'获得「协力：攻击力 +'+n+'」',W:'获得「协力：守护」',Y:'获得「'+coopText(coopShot(n)).slice(0,-1)+'」',M:'行动费用 −'+n,J:'无视守护',U:'失去 '+n+' 点攻击力'}[k]
 if(!word||(cond&&!conditions[cond]))throw Error('未知动作 '+mode+' '+k+' '+cond)
 return (cond?'若'+conditions[cond]+'，则':'')+word
}
// 只折叠指向同一对象的连续语句。指定和随机目标每次都可能不同，必须分别保留。
function sameRecipient(a,b){
 return a&&a.when===b.when&&a.mode===b.mode&&!(pick+'ryzq').includes(b.mode)
}
function abilityText(when,mode,steps,token){
 const who=mode==='x'?({T:'该单位',P:'该单位',X:'攻击者',Y:'攻击者',A:'攻击者',W:'受击单位',U:'新部署的单位',H:'伤害来源'}[when]||'触发者'):targetNames[mode]
 const series=mode!=='d'&&steps.length>1&&steps.every(op=>!op.cond&&op.k===steps[0].k&&'XD'.includes(op.k))
 if(series)return who+'依次受到 '+steps.map(op=>op.n).join('、')+' 点伤害'+(steps[0].k==='X'?'（重甲逐次抵消）':'')
 const repeat='eiouryq'.includes(mode)?'该单位':'ajlz'.includes(mode)?'该目标':who
 let text=''
 for(let i=0;i<steps.length;i++){
  const op=steps[i],prev=steps[i-1],next=steps[i+1],cond=op.cond
  const words=opText({...op,cond:''},mode,token)
  if(!cond){
   if(!prev)text+=who
   else if(prev.k==='Z'&&prev.cond)text+='，否则'
   else if(prev.cond)text+='。随后'+repeat
   else text+='，'
   text+=words
   continue
  }
  let test=conditions[cond]
  if(!test)throw Error('无效条件 '+cond)
  // 同一对象满足任一条件即可被消灭，不能误读为两次消灭。
  if(op.k==='Z'&&next?.k==='Z'&&next.cond){
   test+='或'+conditions[next.cond].replace(/^其/,'');i++
  }
  if(prev&&prev.cond===cond&&(cond==='c'&&prev.k==='J'||cond==='t'&&'DE'.includes(prev.k))){
   text+='，'+words
  }else if('fg'.includes(mode)&&test.startsWith('其')){
   text+=(prev?'。':'')+test.slice(1)+'的'+who.slice(2)+(prev&&'XD'.includes(prev.k)&&'XD'.includes(op.k)?'再':'')+words
  }else if(!prev&&test.startsWith('其')){
   text+=who+'若'+test.slice(1)+'，则'+words
  }else{
   text+=(prev?'，':'')+'若'+test+'，'+(prev?'则':who)+words
  }
 }
 return text
}
function parseSpell(data,type,token){
 const parsed={flags:{},coop:[],abilities:[],aura:0,traits:[],power:0}
 const opsScore={D:.73,X:.58,P:1,H:.48,N:1.47,C:1.6,Z:5,B:1.55,S:.63,T:.3,E:.95,L:2.6,I:1.8,O:2.6,R:.45,A:2,Q:.63,G:.65,V:1.65,F:2.1,K:.7,W:.52,Y:1.55,M:.8,J:.66,U:.71}
 for(let part of data){
  if(/^K[EMHWSBUAL][a-z]/.test(part)){
   if(type!=='单位')throw Error('只有单位能持有协力')
   const sub=parseSpell([part.slice(1)],type,token)
   const a=sub.abilities[0]
   if(!a||pick.includes(a.mode))throw Error('协力触发需要自动结算 '+part)
   parsed.coop.push(a);parsed.power+=sub.power*.68
   continue
  }
  let a=part.match(/^(K?)([GAVFQJRMPI])(\d*)$/)
  if(a){
   let [,co,k,v]=a,n=+v||1
   if(co){
    if(type!=='单位')throw Error('只有单位能持有协力')
    parsed.coop.push({k,n})
   }
   else {parsed.flags[k]=n;parsed.traits.push(statText(k,n))}
   parsed.power+=(opsScore[k]||1)*n*(co?.62:1)
   continue
  }
  if(/^Y[12]$/.test(part)){parsed.aura=+part[1];parsed.power+=3*parsed.aura;continue}
  let when=part[0].toUpperCase()===part[0]?part[0]:type==='指令'?'O':'E'
  if(part[0]===when)part=part.slice(1)
  let mode=part[0],steps=part.slice(1).split(',').map(op=>{
   const m=op.match(/^([A-Z])(\d*)([a-z]?)$/)
   if(!m)throw Error('动作语法 '+op+' '+data)
   let [,k,v,cond]=m,n=+v||1
   let score=mode==='d'?({D:2.1,M:2.3,P:1.3,T:1.8,S:2.4}[k]*n):(opsScore[k]||1)*n
   parsed.power+=score*(cond?.5:1)*('gfbv'.includes(mode)?2.1:'ryzq'.includes(mode)?.78:1)*('HBSU'.includes(when)?1.42:when==='D'?.74:when==='M'?.68:1)
   return {k,n,cond}
  })
  if(type==='单位'&&when==='E'&&mode==='i')mode='o'
  if(!(mode in targetNames)||!(when in timing)||pick.includes(mode)&&!'EO'.includes(when)||type==='反制'&&!counterWhen.includes(when))throw Error('非法时机或目标 '+data)
  parsed.abilities.push({when,mode,steps,text:abilityText(when,mode,steps,token)})
 }
 parsed.traits.push(...coopLines(parsed.coop))
 let parts=parsed.aura?['在场时，所有友方单位攻击力 +'+parsed.aura]:[]
 for(const w of new Set(parsed.abilities.map(a=>a.when))){
  const sub=[]
  for(const a of parsed.abilities.filter(a=>a.when===w)){
   const last=sub.at(-1)
   if(!sameRecipient(last,a)){sub.push({...a});continue}
   last.steps=last.steps.concat(a.steps)
   last.text=abilityText(w,a.mode,last.steps,token)
  }
  const chosen=new Set()
  const phrases=[]
  for(let i=0;i<sub.length;i++){
   const a=sub[i],select=pick.includes(a.mode)
   if(select&&sub[i+1]?.mode===a.mode&&sub[i+1].text===a.text&&a.text.startsWith('一个')){
    phrases.push(a.text.replace(/^一个/,'两个不同的'))
    chosen.add(a.mode);i++;continue
   }
   const line=(select&&chosen.has(a.mode)?'另':'')+a.text
   if(i&&sub[i-1].steps.at(-1).cond)phrases[phrases.length-1]+='。'+line
   else phrases.push(line)
   chosen.add(a.mode)
  }
  let t=phrases.join('，')
  if(sub.some(onHitHeal)){
   const direct=sub.length===1&&sub[0].steps.length===1
   parts.push('友方单位受到攻击后，'+(direct?'在判定阵亡前为该单位增加 '+sub[0].steps[0].n+' 点血量':'判定阵亡前，'+t))
  }else parts.push((timing[w]?timing[w]+('ED'.includes(w)?' · ':'，'):'')+t)
 }
 parsed.effect=parts.map(x=>x+'。').join('')
 return parsed
}
const cards=Object.create(null),all=[],origin=Object.create(null)
function register(c){
 if(cards[c.id])throw Error('卡片重复 '+c.id)
 c.unit=c.type==='单位'
 c.rank=c.rarity==='衍生'?0:c.rarity.length
 c.limit=c.rank?4-c.rank:0
 c.faction=factions[c.fi].name
 c.desc=c.traits.join('　')+' '+c.effect
 c.keywords=keys.filter(k=>c.desc.replaceAll('震颤引爆','引爆').includes(k)||k==='震颤引爆'&&c.desc.includes(k))
 c.search=[c.name,c.faction,c.type,c.role,c.group,c.way,c.desc,c.ref].join(' ').toLowerCase()
 c.play=c.abilities.filter(a=>a.when==='E'||a.when==='O')
 c.picks=c.play.filter(a=>pick.includes(a.mode)).map(a=>a.mode)
 cards[c.id]=c
 // 战役图鉴另存。联机、普通构筑与旧版图集的顺序始终只取基础卡。
 if(c.expedition)return c
 all.push(c)
 origin[c.name]=c
}


function readPacks(){
 for(const [fi,groups] of packs.entries()){
  let idx=0
  for(const [group,accent,way,source,flavor,rows] of groups){
   for(const [name,rule,art,anchor,link,token,note] of rows){
    const [spec,...data]=rule.split('.'), m=spec.match(/^([mvbrox])(\d+)([!*~]?)(?:_(\d)(\d)(\d))?$/)
    if(!m)throw Error(name+' '+rule)
    const [,kind,pr,grade,atk,hp,move]=m, cost=Number(pr),role=roleNames[kind]||''
    const type=kind==='x'?'反制':kind==='o'?'指令':'单位',rarity=({'!':'00','*':'000','~':'衍生','':'0'})[grade]
    const a=parseSpell(data,type,token)
    let attack=null,defense=null,opCost=null
    if(role){
     let budget=Math.max(2,Math.round(1.74*cost+2.2+(grade==='!'?.45:grade==='*'?1:0)-a.power*.86-({b:1.5,r:1.2,v:.45,m:0}[kind])))
     const op=cost>=6||kind==='b'&&cost>3?2:1
     attack=atk?+atk:Math.min(kind==='b'?6:8,Math.max(1,Math.round(budget*({b:.54,r:.44,m:.45,v:.48}[kind])-(a.flags.G?.85:0)-(a.flags.F?.62:0))))
     defense=hp?+hp:Math.max(1,budget-attack)
     opCost=move?+move:op
    }
    const refKey=link||source
    if(!refs[refKey])throw Error('无出处 '+refKey+' '+name)
    const id=factions[fi].mark+'-'+String(++idx).padStart(3,'0')
    register({id,fi,name,group,accent:'#'+accent,way:factions[fi].ways[way],type,rarity,role,cost,attack,defense,opCost,art,refKey,ref:anchor||name,flavor:note||flavor,token,isNew:idx>=81&&idx<=95,...a})
   }
  }
 }
 for(const c of all)if(c.token){
  const dest=origin[c.token]
  if(!dest||dest.rank||dest.fi!==c.fi)throw Error(c.name+' 找不到同一阵营衍生牌 '+c.token)
  c.tokenId=dest.id;(dest.bornFrom??=[]).push(c.id)
 }
}
readPacks()
const pool=all.filter(c=>c.rank)
const roles=Object.values(roleNames)
const max=(a,b)=>Math.max(a,b),min=(a,b)=>Math.min(a,b),clip=(a,b,c)=>max(a,min(b,c))
function rng(seed){let t=seed|0;return ()=>{t=t+0x6D2B79F5|0;let r=Math.imul(t^t>>>15,1|t);r=r+Math.imul(r^r>>>7,61|r)^r;return ((r^r>>>14)>>>0)/4294967296}}
function shuffle(a,r=Math.random){let b=[...a];for(let n=b.length-1;n>0;n--){const k=Math.floor((n+1)*r());[b[n],b[k]]=[b[k],b[n]]}return b}
function deckProblem(deck,strict=false){
 if(!deck||!Array.isArray(deck.fs)||new Set(deck.fs).size!==3||deck.fs.length!==3||!deck.fs.every(f=>Number.isInteger(f)&&factions[f]))return '请选择三个不同的阵营'
 if(!Array.isArray(deck.ids)||deck.ids.length>50)return '卡组不能超过 50 张'
 const counts=Object.create(null),n=Array(14).fill(0)
 for(const key of deck.ids){
  const c=typeof key==='string'&&cards[key]
  if(!c)return '含有未知卡牌'
  if(c.expedition)return '战役专属牌不能用于普通构筑'
  if(!c.limit)return '衍生牌只能由效果获得'
  if(!deck.fs.includes(c.fi))return c.name+' 不属于所选阵营'
  if(c.fi!==deck.fs[0]){
   if(c.rank===3)return '联盟不能携带 000 级卡牌'
   if(++n[c.fi]>10)return c.faction+' 作为联盟最多 10 张'
  }
  if((counts[c.name]=(counts[c.name]||0)+1)>c.limit)return c.name+' 最多携带 '+c.limit+' 张'
 }
 return ''
}
function validate(deck,strict=false){return deckProblem(deck,strict)||(deck.ids.length===50?'':'必须恰好 50 张才能保存')}
function addProblem(d,key){return deckProblem({...d,ids:[...d.ids,key]})}
function countBy(vals){let obj=Object.create(null);for(let v of vals)obj[v]=(obj[v]||0)+1;return obj}
function compareCards(a,b){return a.cost-b.cost||b.rank-a.rank||a.fi-b.fi||a.id.localeCompare(b.id)}


