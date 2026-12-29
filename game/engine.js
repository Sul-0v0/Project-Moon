// 规则引擎。所有客户端只提交意图，由当前状态重新生成的合法动作决定能否执行。
const nextId=s=>++s.serial
const who=p=>p===0?'甲方':'乙方'
const units=(s,p)=>p===undefined?[...s.p[0].back,...s.front,...s.p[1].back].filter(u=>!u.hq):[...s.p[p].back.filter(u=>!u.hq),...s.front.filter(u=>u.p===p)]
const entities=s=>[...s.p[0].back,...s.front,...s.p[1].back]
const find=(s,id)=>s.front.find(x=>x.id===id)||s.p[0].back.find(x=>x.id===id)||s.p[1].back.find(x=>x.id===id)
const hq=(s,p)=>s.p[p].back.find(u=>u.hq)
const row=(s,u)=>s.front.includes(u)?s.front:s.p[u.p].back
const occupied=(s,p)=>s.front[0]?.p===p
const near=(s,u)=>{let r=row(s,u),i=r.indexOf(u);return i<0?[]:[r[i-1],r[i+1]].filter(Boolean)}
const label=u=>u?.hq?'总部':u?cards[u.key]?.name||'单位':''
function say(s,p,msg,kind='note',id=0,n=0,key='',other=0,detail=null){
 if(s.mock)return
 s.log.push({no:s.log.length+1,turn:s.turn,p,msg,kind,id,n,key,other,...detail})
}
function random(s){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296}
// 回放只记录此时场上已公开的状态，避免之后的强化、撤回或阵亡改变先前的画面。
const fieldRecord=u=>({...u,flags:{...u.flags},coop:[...u.coop]})
function soldier(s,p,key){
 const c=cards[key],{I,...flags}=c.flags
 return {id:nextId(s),p,key,hp:c.defense,buff:0,flags,coop:c.coop.slice(),moves:0,hits:0,born:s.p[p].round,immune:I?s.turn+1:0,until:0,sink:0,trem:0,burst:0,cheap:0,muted:false}
}
function headquarters(s,p){return {p,id:nextId(s),key:'HQ',hp:20,hq:true,immune:0,flags:{},coop:[]}}
function stats(s,u){
 if(!u)return null
 const imm=u.immune>0&&u.immune>=s.turn
 if(u.hq)return {atk:0,baseHp:u.baseHp||20,fee:0,guard:false,armor:0,imm,hq:true,role:'总部',flags:{}}
 const friends=units(s,u.p),c=cards[u.key],aura=friends.reduce((t,o)=>t+(o.muted?0:cards[o.key].aura),0)
 const coop=u.coop.length>0&&friends.some(o=>o!==u&&o.coop.length)
 let f={...u.flags}
 if(coop)for(let {k,n} of u.coop)if(k)f[k]=(f[k]||0)+n
 const armor=min(3,f.A||0),bound=u.until>0&&u.until>=s.p[u.p].round
 const atk=max(0,c.attack+u.buff+aura+(f.P||0)-u.sink),fee=max(0,c.opCost+u.burst-u.cheap-(f.M||0))
 const tired=u.born===s.p[u.p].round&&!f.Q, mobile=c.role==='机动',ready=!(bound||tired)
 return {atk,fee,role:c.role,guard:!!f.G,armor,bound,imm,aura,coop,ambush:!!f.V,bypass:c.role==='歼灭'||!!f.J,
  baseHp:c.defense,mobile,tired,flags:f,
  mayHit:ready&&u.hits<(f.F?2:1)&&(mobile||!u.moves),
  mayMove:ready&&!u.moves&&(mobile||!u.hits)}
}
function guards(s,u){return stats(s,u).guard?[]:near(s,u).filter(x=>x.p===u.p&&stats(s,x).guard)}
function attackTargets(s,u){
 const a=stats(s,u)
 let targets=entities(s).filter(x=>x.p!==u.p)
 if(a.role==='歼灭')return targets.filter(v=>stats(s,v).role==='远程'||!row(s,v).some(t=>!t.hq&&cards[t.key].role==='远程'))
 if(a.role!=='远程'&&!s.front.includes(u))targets=targets.filter(t=>s.front.includes(t))
 return a.bypass?targets:targets.filter(t=>!guards(s,t).length)
}
function preview(s,u,v){
 const a=stats(s,u),b=stats(s,v)
 const can=!v.hq&&b.role!=='歼灭'&&(a.role!=='歼灭'||b.role==='远程')
 const back=can&&!a.imm?max(0,b.atk-a.armor):0,ambush=can&&b.ambush
 const killedFirst=ambush&&back>=u.hp,hit=b.imm||killedFirst?0:max(0,a.atk-b.armor)
 return {hit,back,can,ambush,killedFirst,kill:hit>=v.hp,die:back>=u.hp,fee:a.fee}
}
function legalRecipient(s,u,p,type){
 return u&&u.hp>0&&(p===u.p||type==='单位'||!stats(s,u).imm)
}
function candidates(s,p,mode,type='单位',source=null,ctx={}){
 let me=units(s,p),enemy=units(s,1-p),other=me.filter(x=>x!==source),us=hq(s,p),them=hq(s,1-p)
 let list={e:enemy,i:me,u:[...me,...enemy],j:[...enemy,them],l:[...me,us],a:entities(s),o:other,
  g:enemy,f:me,b:[...me,...enemy],n:source?(ctx.near||near(s,source)).filter(x=>!x.hq):[],v:other,h:[us],k:[them],
  s:[source],r:enemy,y:me,z:[...enemy,them],w:s.front.filter(x=>x.p!==p),m:s.front.filter(x=>x.p===p),x:[ctx.x],t:[ctx.t],
  q:other,p:s.p[1-p].back.filter(x=>!x.hq),c:me.filter(x=>x.coop.length),d:[]}[mode]
 return list.filter(t=>t&&find(s,t.id)===t&&legalRecipient(s,t,p,type))
}
function assignments(s,p,c){
 let choices=[[]]
 for(const mode of c.picks){
  const opt=candidates(s,p,mode,c.type)
  choices=choices.flatMap(prev=>opt.filter(u=>!prev.includes(u.id)).map(u=>[...prev,u.id]))
 }
 return choices
}
function moves(s,p=s.active){
 if(s.phase!=='play'||p!==s.active)return []
 const me=s.p[p],out=[]
 for(const item of me.hand){
  const c=cards[item.key]
  if(!c)continue
  if(item.armed){out.push({kind:'cancel',id:item.id});continue}
  if(c.cost>me.ap)continue
  if(c.type==='反制'){out.push({kind:'arm',id:item.id});continue}
  if(c.unit&&me.back.length>=5)continue
  for(const targets of assignments(s,p,c)){
   if(c.unit)for(let at=0;at<=me.back.length;at++)out.push({kind:'play',id:item.id,at,targets})
   else out.push({kind:'play',id:item.id,targets})
  }
 }
 for(const u of units(s,p)){
  const a=stats(s,u)
  if(a.fee>me.ap)continue
  if(a.mayMove&&!s.front.includes(u)&&!occupied(s,1-p)&&s.front.length<5)
   for(let at=0;at<=s.front.length;at++)out.push({kind:'advance',id:u.id,at})
  if(a.mayHit)for(const t of attackTargets(s,u))out.push({kind:'strike',id:u.id,targets:[t.id]})
 }
 out.push({kind:'end'})
 return out
}
function blocked(s,p,id){
 if(s.phase!=='play'||s.active!==p)return '请等待己方回合'
 let me=s.p[p],item=me.hand.find(i=>i.id===id),u=find(s,id)
 if(item){
  let c=cards[item.key]
  if(!item.armed&&c.cost>me.ap)return '行动点不足，还差 '+(c.cost-me.ap)+' 点'
  if(c.unit&&me.back.length>=5)return '支援阵线已满。先将单位移至前线'
  if(c.picks.length&&!assignments(s,p,c).length)return '场上缺少合法目标 · '+c.picks.map(k=>targetNames[k]).join('、')
 }else if(u&&!u.hq){
  let a=stats(s,u)
  if(a.bound)return '处于束缚，仍可回击'
  if(a.tired)return '本回合刚部署，需要迅捷才能行动'
  if(!a.mayMove&&!a.mayHit)return '本回合行动已用完'
  if(a.fee>me.ap)return '行动点不足，行动需 '+a.fee+' 点'
  if(!s.front.includes(u)&&a.mayHit&&!attackTargets(s,u).length)return '需要先占领前线或解除守护'
 }
 return '当前没有合法行动'
}
function finish(s,winner,reason){
 s.winner=winner;s.phase='over';s.reason=reason
 say(s,winner,(winner<0?'平局':who(winner)+'获胜')+' · '+reason,'result')
}
function check(s){
 if(s.phase==='over')return true
 if(s.journey)ExpeditionFight.survive(s)
 const a=hq(s,0).hp<=0,b=hq(s,1).hp<=0
 if(a||b){finish(s,a&&b?-1:a?1:0,a&&b?'双方总部同时陷落':'总部陷落');return true}
 return false
}
function give(s,p,key,visible=false){
 const me=s.p[p]
 if(me.hand.length>=9){say(s,p,'手牌已满，弃置「'+(cards[key]?.name||'未知')+'」','burn',0,0,key,0,{fromDeck:!visible});return}
 const item={id:nextId(s),key,armed:0}
 me.hand.push(item)
 say(s,p,visible?'获得「'+cards[key].name+'」':'抽取 1 张牌','draw',0,1,visible?key:'')
 return item
}
function draw(s,p,n=1){
 const me=s.p[p]
 while(n-->0){
  if(me.deck.length){give(s,p,me.deck.pop());continue}
  const fatigue=++me.fatigue
  say(s,p,'牌库耗尽，疲劳 '+fatigue,'fatigue')
  hit(s,hq(s,p),fatigue,false,null)
 }
}
function newGame(ds,opt={}){
 const seed=opt.seed??Math.floor(Math.random()*4294967296)
 const s={phase:'swap',winner:null,reason:'',turn:0,serial:0,hiddenSequence:0,seed,log:[],front:[],p:[],version:0,queue:[]}
 s.first=s.active=opt.first??(random(s)<.5?0:1)
 ds.forEach((d,p)=>{
  const err=opt.journey?ExpeditionFight.problem(d,p,opt.journey):validate(d)
  if(err)throw Error(err)
  s.p[p]={fs:[...d.fs],back:[headquarters(s,p)],hand:[],deck:shuffle(d.ids,()=>random(s)),fatigue:0,round:0,ready:false,ap:1,cap:1,reserved:0}
 })
 draw(s,0,s.first===0?4:5);draw(s,1,s.first===1?4:5);s.log=[]
 say(s,-1,who(s.first)+'先手 · 每方可换牌一次','start')
 if(opt.journey)ExpeditionFight.prepare(s,opt.journey)
 return s
}
function replace(s,p,ids){
 const me=s.p[p]
 if(s.phase!=='swap'||me.ready||!Array.isArray(ids)||new Set(ids).size!==ids.length||ids.length>me.hand.length||!ids.every(id=>me.hand.some(i=>i.id===id)))return false
 const tossed=me.hand.filter(i=>ids.includes(i.id))
 me.hand=me.hand.filter(i=>!ids.includes(i.id))
 for(let j=0;j<tossed.length;j++)me.hand.push({id:nextId(s),key:me.deck.pop(),armed:0})
 if(tossed.length)me.deck=shuffle(me.deck.concat(tossed.map(i=>i.key)),()=>random(s))
 me.ready=true
 say(s,p,'完成起手换牌 · '+tossed.length+' 张','swap')
 if(s.p.every(pl=>pl.ready)){
  s.phase='play'
  if(s.journey?.difficulty>=5)ExpeditionFight.panic(s)
  begin(s,s.first)
 }
 return true
}


function captureWhen(s,u,when,pairedActive=stats(s,u).coop){
 const normal=u.muted?[]:cards[u.key].abilities.filter(a=>a.when===when)
 const paired=pairedActive?u.coop.filter(a=>a.when===when):[]
 return normal.length||paired.length?{normal,paired}:null
}
function hit(s,u,amount,useArmor,source,headquartersAttack=false){
 const a=stats(s,u)
 let n=a.imm?0:max(0,amount-(useArmor?a.armor:0))
 if(n&&u.hq&&s.journey)n=ExpeditionFight.shield(s,u,n)
 if(n){
  u.hp-=n
  say(s,u.p,label(u)+' −'+n+' 血量'+(useArmor&&a.armor?'（重甲抵消 '+min(a.armor,amount)+'）':''),'hurt',u.id,n,u.key,source?.id,{hp:u.hp,armor:useArmor?min(a.armor,amount):0})
  if(!u.hq){
   // 以实际失血为触发点。后续离场不取消已经取得的独立效果，指向自身时仍需在场。
   const capture=captureWhen(s,u,'H',a.coop)
   if(capture)s.queue.push({type:'H',u,x:source?.id,capture,near:near(s,u)})
  }else if(u.p!==s.active)s.queue.push({type:headquartersAttack?'XZ':'Z',p:u.p,x:source?.id})
 }else say(s,u.p,label(u)+(a.imm?' · 免疫':' · 抵消伤害'),'block',u.id,0,u.key,source?.id,{immune:a.imm,armor:useArmor&&!a.imm?min(a.armor,amount):0})
 return n
}
function health(s,u,n,via=''){
 const before=u.hp
 if(s.journey&&u.hq)n=max(0,min(n,(u.baseHp||20)-before))
 if(!n)return
 u.hp+=n
 say(s,u.p,label(u)+' +'+n+' 血量（'+before+' → '+u.hp+'）','heal',u.id,n,u.key,0,{hp:u.hp,via})
}
function retreat(s,u){
 const pl=s.p[u.p],line=row(s,u),index=line.indexOf(u)
 if(index<0||u.hq)return
 line.splice(index,1)
 if(line===s.front&&pl.back.length<5){pl.back.push(u);say(s,u.p,label(u)+' 撤至支援阵线','move',u.id,0,u.key,0,{line:'back',at:pl.back.length-1})}
 else{say(s,u.p,label(u)+' 返回手牌','retreat',u.id,0,u.key);give(s,u.p,u.key,true)}
}
function suppress(s,u){
 if(u.hq)return
 const c=cards[u.key]
 u.buff=u.immune=u.until=u.sink=u.trem=u.burst=u.cheap=0
 u.muted=true;u.flags={};u.coop=[];u.hp=min(u.hp,c.defense)
}
function passes(s,p,t,cond){
 if(!cond)return true
 switch(cond){
  case 'f':return occupied(s,p)
  case 'c':return units(s,p).filter(x=>x.coop.length).length>=2
  case 'a':return stats(s,t).armor
  case 'b':return stats(s,t).bound
  case 't':return t.trem||t.burst
  case 'r':return t.flags.R
  case 's':return t.sink
  case 'w':return t.hp<stats(s,t).baseHp
  case 'h':return hq(s,p).hp<=10
  case 'm':return s.p[p].cap>=7
  case 'l':return s.p[p].hand.length<=3
  case 'd':return t.muted
 }
 return false
}
function applyOp(s,p,c,source,u,op,aid=null){
 const {k,n,cond}=op,me=s.p[p]
 if(!passes(s,p,u,cond))return
 if(!u){
  switch(k){
   case 'D':draw(s,p,n);break
   case 'M':me.cap=min(24,me.cap+n);say(s,p,'行动点上限变为 '+me.cap,'resource');break
   case 'P':{const before=me.ap;me.ap=min(me.cap-(me.reserved||0),me.ap+n);say(s,p,'获得 '+(me.ap-before)+' 行动点','resource');break}
   case 'T':for(let i=0;i<n;i++)give(s,p,c.tokenId,true);break
   case 'S':for(let i=0;i<n;i++)if(me.back.length<5){
     let fresh=soldier(s,p,c.tokenId);me.back.push(fresh)
     say(s,p,'召唤「'+label(fresh)+'」','deploy',fresh.id,0,c.tokenId,0,{spawn:true,at:me.back.length-1,actor:fieldRecord(fresh)})
    }else say(s,p,'支援阵线已满，召唤失败')
    break
  }
  return
 }
 if(find(s,u.id)!==u||u!==aid&&!legalRecipient(s,u,p,c.type))return
 if(u.hq&&!'DXHIO'.includes(k))return
 const f=u.flags
 switch(k){
  case 'D':case 'X':
   if(c.expedition==='status'&&u.hq&&u.p===p){
    u.hp-=n
    say(s,p,'恐慌 · 总部 −'+n+' 血量','hurt',u.id,n,u.key,0,{hp:u.hp,armor:0})
   }else hit(s,u,n,k==='X',source)
   return
  case 'P':u.buff+=n;break
  case 'U':u.buff-=n;break
  case 'H':health(s,u,n,c.type==='反制'?c.id:'');return
  case 'N':u.buff+=n;health(s,u,n);break
  case 'C':suppress(s,u);break
  case 'Z':u.hp=0;break
  case 'B':u.until=s.p[u.p].round+1;break
  case 'S':u.sink=min(3,u.sink+n);break
  case 'T':u.trem=min(9,u.trem+n);break
  case 'E':
   if(u.trem>=3&&u.burst<3){u.trem-=3;u.burst++}
   else{say(s,p,label(u)+' · '+(u.burst>=3?'引爆已满':'震颤不足 3 层'));return}
   break
  case 'L':retreat(s,u);return
  case 'I':u.immune=max(s.turn,u.immune);break
  case 'O':u.immune=max(s.turn+(s.active===u.p?1:0),u.immune);break
  case 'R':case 'A':f[k]=min(3,(f[k]||0)+n);break
  case 'K':u.coop.push({k:'P',n});break
  case 'W':u.coop.push({k:'G',n:1});break
  case 'Y':u.coop.push(coopShot(n));break
  case 'M':u.cheap+=n;break
  case 'Q':case 'J':case 'G':case 'V':case 'F':f[k]=1;break
 }
 say(s,u.p,label(u)+' · '+opText({...op,cond:''},'u',c.token),'buff',u.id,n,u.key,0,{actor:fieldRecord(u),...(k==='Z'?{destroyed:true}:{})})
}
// 仅限本次攻击的受击者，在扣血与移出战场之间接受明确指向自身的救护。
// 不放开普通选取规则，其他死亡单位、已回手单位和总部不能借此成为治疗目标。
function aidTarget(s,p,a,ctx){
 const t=ctx.pending
 return t&&t===ctx.t&&!t.hq&&t.p===p&&find(s,t.id)===t&&onHitHeal(a)?t:null
}
function resolve(s,p,c,when,source=null,ctx={}){
 const normal=ctx.capture?.normal??(source?.muted?[]:c.abilities.filter(a=>a.when===when))
 const paired=ctx.capture?.paired??(source&&source.coop.length&&stats(s,source).coop?source.coop.filter(a=>a.when===when):[])
 const effects=normal.concat(paired)
 if(!effects.length)return
 if(source&&!ctx.capture&&when!=='D'&&find(s,source.id)!==source)return
 if(c.unit)say(s,p,'「'+c.name+'」'+timing[when],'skill',source?.id,0,c.id)
 let pos=0
 for(const a of effects){
  if(paired.includes(a)){
   if(!ctx.capture&&(find(s,source.id)!==source||!stats(s,source).coop))continue
   say(s,p,'「'+c.name+'」'+coopText(a),'coop',source.id,0,c.id)
  }
  if(a.mode==='d'){
   for(const op of a.steps)applyOp(s,p,c,source,null,op)
   continue
  }
  // 牌面写的是「受击单位」。攻击总部时不会把总部作为单位附加伤害、撤退或状态。
  if(when==='W'&&a.mode==='x'&&ctx.x?.hq)continue
  const aid=aidTarget(s,p,a,ctx)
  let list=aid?[aid]:candidates(s,p,a.mode,c.type,source,ctx)
  if(pick.includes(a.mode)){
   const id=ctx.targets?.[pos++]
   list=list.filter(t=>t.id===id)
  }else if('ryzq'.includes(a.mode)&&list.length)list=[list[Math.floor(random(s)*list.length)]]
  for(const op of a.steps)for(const u of list)applyOp(s,p,c,source,u,op,aid)
 }
}
function trigger(s,u,when,ctx={}){
 if(u&&!u.hq&&(when==='D'||u.hp>0&&find(s,u.id)===u))
  resolve(s,u.p,cards[u.key],when,u,ctx)
}
function counters(s,p,when,ctx){
 if(s.active===p||s.phase!=='play')return
 const me=s.p[p],items=me.hand.filter(i=>i.armed).sort((a,b)=>a.armed-b.armed)
 for(let item of items){
  if(!me.hand.includes(item))continue
  const c=cards[item.key],matched=c.abilities.filter(a=>when.includes(a.when))
  if(!matched.length||matched.every(a=>a.mode!=='d'&&!aidTarget(s,p,a,ctx)&&!candidates(s,p,a.mode,c.type,null,ctx).length))continue
  me.hand.splice(me.hand.indexOf(item),1)
  const recipient=matched.some(a=>a.mode==='t')?ctx.t:null
  say(s,p,'反制触发 · '+c.name+(recipient?' → '+label(recipient):''),'counter',recipient?.id??ctx.x?.id,0,item.key,recipient?ctx.x?.id:0)
  resolve(s,p,c,matched[0].when,null,ctx)
  if(s.journey)ExpeditionFight.pulse(s,p,'counter',null,c)
  // 同一击可有多张安瓿，按激活顺序一次结完，再统一判定阵亡和亡语。
  if(!ctx.pending)settle(s)
  if(s.phase==='over')break
 }
}
function settle(s){
 // 群体伤害及同时交战先统一离场，后按部署次序排入亡语队列。
 function prune(){
  const gone=units(s).filter(u=>u.hp<=0).sort((a,b)=>a.id-b.id)
  const batch=gone.map(u=>({type:'D',u,near:near(s,u)}))
  for(const u of gone){const line=row(s,u);line.splice(line.indexOf(u),1);say(s,u.p,label(u)+' 阵亡','death',u.id,0,u.key)}
  s.queue.push(...batch)
 }
 prune()
 if(s.resolving)return
 s.resolving=true
 let guard=0
 while(s.queue.length&&guard++<500){
  const item=s.queue.shift(),x=item.x?find(s,item.x):null
  if(item.type==='D'){
   trigger(s,item.u,'D',{near:item.near})
   if(s.journey)ExpeditionFight.pulse(s,item.u.p,'death',item.u)
  }
  else if(item.type==='H')resolve(s,item.u.p,cards[item.u.key],'H',item.u,{x,near:item.near,capture:item.capture})
  else if(item.type==='Z'||item.type==='XZ')counters(s,item.p,item.type,{x,t:hq(s,item.p)})
  else trigger(s,find(s,item.id),item.type,{x})
  prune()
 }
 s.resolving=false
 check(s)
}
function begin(s,p){
 const me=s.p[p]
 s.active=p;s.turn++;me.round++
 if(me.round>1&&me.cap<12)me.cap++
 me.ap=me.cap;me.reserved=0
 for(const u of units(s,p)){u.moves=u.hits=0}
 say(s,p,'第 '+me.round+' 回合 · 行动点 '+me.ap+'/'+me.cap,'turn',0,0,'',0,{round:me.round,cap:me.cap})
 if(s.journey)ExpeditionFight.pulse(s,p,'turn')
 draw(s,p);settle(s)
 for(const u of units(s,p)){if(s.phase==='over')break;trigger(s,u,'S');settle(s)}
}
// 回合末状态消退也在演出副本上同步执行。回血有独立的公开记录，只在真实结算时产生。
function expireTurn(s,p){
 for(const u of units(s,p)){
  if(u.flags.R>0)u.flags.R--
  if(u.sink)u.sink--
  if(u.until&&u.until<=s.p[p].round)u.until=0
 }
 for(const u of entities(s))if(u.immune&&u.immune<=s.turn)u.immune=0
 for(const i of s.p[1-p].hand)i.armed=0
}
function end(s,p){
 for(const u of units(s,p)){
  if(s.phase==='over')return
  trigger(s,u,'B');settle(s)
 }
 for(const u of units(s,p))if(u.flags.R>0)health(s,u,1)
 expireTurn(s,p)
 settle(s)
 if(s.phase!=='over')begin(s,1-p)
}
function fight(s,u,v){
 const a=stats(s,u),b=stats(s,v),fc=preview(s,u,v)
 s.p[u.p].ap-=fc.fee;u.hits++
 say(s,u.p,label(u)+' 攻击 '+label(v)+(fc.ambush?' · 伏击先制':''),'strike',u.id,fc.fee,u.key,v.id,{ambush:fc.ambush})
 // 两侧先锁定战斗数值。伏击击杀时攻击者不再造成伤害。
 if(fc.ambush)hit(s,u,b.atk,true,v)
 let dealt=0
 if(!fc.killedFirst)dealt=hit(s,v,a.atk,true,u,!!v.hq)
 const reward=v.hq&&dealt?captureWhen(s,u,'L',a.coop):null
 if(fc.can&&!fc.ambush)hit(s,u,b.atk,true,v)
 const emergency=!v.hq&&dealt>0&&v.hp<=0&&s.p[v.p].hand.some(i=>i.armed&&cards[i.key].abilities.some(onHitHeal))
 if(emergency)counters(s,v.p,'Y',{x:u,t:v,pending:v})
 if(s.journey&&dealt)ExpeditionFight.pulse(s,u.p,v.hq?'breach':v.hp<=0?'kill':'strike',u)
 settle(s)
 if(s.phase==='over')return
 // 同次总部受击、失血的反制已合并按激活顺序结算。免疫时只有受击条件。
 if(!emergency&&(!v.hq||!dealt))counters(s,v.p,v.hq?'X':'Y',{x:u,t:v})
 if(s.phase==='over')return
 if(fc.can)trigger(s,v,'A',{x:u,t:v})
 trigger(s,u,'W',{x:v,t:u})
 if(reward)resolve(s,u.p,cards[u.key],'L',u,{x:v,t:u,capture:reward})
 settle(s)
}
function play(s,p,a){
 const me=s.p[p],index=me.hand.findIndex(h=>h.id===a.id),item=me.hand[index],c=cards[item.key]
 if(a.kind==='arm'){
  me.ap-=c.cost;me.reserved+=c.cost;item.armed=++s.hiddenSequence
  return
 }
 if(a.kind==='cancel'){
  me.ap=min(me.cap,me.ap+c.cost);me.reserved-=c.cost;item.armed=0
  return
 }
 me.ap-=c.cost;me.hand.splice(index,1)
 if(c.unit){
  const u=soldier(s,p,c.id)
  me.back.splice(a.at,0,u)
  say(s,p,'部署「'+c.name+'」','deploy',u.id,c.cost,c.id,0,{at:a.at,actor:fieldRecord(u),targets:[...a.targets]})
  if(s.journey)ExpeditionFight.pulse(s,p,'deploy',u,c)
  trigger(s,u,'E',a);settle(s)
  if(s.phase==='over')return
  for(let other of units(s,p)){
   if(s.phase==='over')return
   if(other!==u&&find(s,u.id)){trigger(s,other,'U',{x:u});settle(s)}
  }
  if(s.phase!=='over')counters(s,1-p,'P',{x:u})
 }else{
  say(s,p,'使用「'+c.name+'」','order',a.targets?.[0],c.cost,c.id,0,{targets:[...a.targets]})
  counters(s,1-p,'C',{})
  if(s.phase!=='over'){
   resolve(s,p,c,'O',null,a)
   if(s.journey)ExpeditionFight.pulse(s,p,'order',null,c)
  }
 }
 settle(s)
}
function execute(s,p,a){
 if(a.kind==='end')end(s,p)
 else if(a.kind==='strike')fight(s,find(s,a.id),find(s,a.targets[0]))
 else if(a.kind==='advance'){
  let u=find(s,a.id),me=s.p[p],fee=stats(s,u).fee
  me.ap-=fee;u.moves++;me.back.splice(me.back.indexOf(u),1);s.front.splice(a.at,0,u)
  say(s,p,label(u)+' 进入前线','move',u.id,fee,u.key,0,{line:'front',at:a.at})
  if(s.journey)ExpeditionFight.pulse(s,p,'move',u)
  trigger(s,u,'M');settle(s)
  if(s.phase!=='over')counters(s,1-p,'T',{x:u})
 }else play(s,p,a)
}
function sameMove(a,b){
 const t=a.targets||[],v=b.targets||[]
 return a.kind===b.kind&&a.id===b.id&&a.at===b.at&&Array.isArray(v)&&t.length===v.length&&t.every((x,i)=>x===v[i])
}
function act(s,p,a){
 if(!Number.isInteger(p)||!s.p[p]||!a||s.phase==='over')return false
 if(a.kind==='concede')finish(s,1-p,who(p)+'认输')
 else if(a.kind==='swap'){if(!replace(s,p,a.ids))return false}
 else{
  const move=moves(s,p).find(m=>sameMove(m,a))
  if(!move)return false
  execute(s,p,move)
 }
 if(a.kind!=='arm'&&a.kind!=='cancel')s.version++
 return true
}
// 视图是白名单投影，不含种子、牌序、抽牌内容、对手激活序号或冻结的费用。
function view(s,seat,from=0){
 const copy=x=>JSON.parse(JSON.stringify(x))
 return {phase:s.phase,winner:s.winner,reason:s.reason,turn:s.turn,first:s.first,active:s.active,version:s.version,
  ...(s.journey?{journey:copy(s.journey)}:{}),
  front:copy(s.front),log:copy(s.log.slice(from)),p:s.p.map((m,p)=>{
   const own=p===seat,hand=own?copy(m.hand):[]
   // 在自己的视图中仅保留手中反制的激活顺序，隔离对局内部的序号。
   hand.filter(i=>i.armed).sort((a,b)=>a.armed-b.armed).forEach((i,n)=>i.armed=n+1)
   return {fs:[...m.fs],back:copy(m.back),hand,nhand:m.hand.length,remain:m.deck.length,fatigue:m.fatigue,
    round:m.round,ready:m.ready,cap:m.cap,ap:own?m.ap:min(m.cap,m.ap+m.reserved),reserved:own?m.reserved:0}
  })}
}

