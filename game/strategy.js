// 按流派、曲线、阵营配额和功能缺口共同选择。支持填完玩家已有的部分卡组。
function features(c){
 if(c.traitsAI)return c.traitsAI
 let ops=c.abilities.flatMap(a=>a.steps.map(o=>a.mode+o.k)),s=c.desc
 const clear=ops.some(t=>/^[uejrzwpgx][DXZCBLS]$/.test(t)),draw=ops.includes('dD')
 const synergy=['重甲','守护','束缚','沉沦','震颤','协力','再生','迅捷','亡语','伏击','撤退','抑制','奋战','反制','登场','行动点','受到伤害','前线','血量','抽 '].filter(t=>s.includes(t)||c.type===t)
 const removal=ops.some(t=>/^[ejrgzpwxt][DXZL]$/.test(t))
 const starter=c.unit&&c.cost<=2&&!c.picks.length
 const ramp=ops.includes('dM')||ops.includes('dP')
 return c.traitsAI={clear,draw,removal,starter,ramp,synergy,bin:max(1,min(6,c.cost))}
}
function build(fs=null,style=-1,existing=[],random=Math.random){
 fs=fs||shuffle(factions.filter(f=>pool.some(c=>c.fi===f.idx)).map(f=>f.idx),random).slice(0,3)
 const ids=existing.slice(),d={fs:[...fs],ids}
 if(deckProblem(d))throw Error(deckProblem(d))
 const choices=pool.filter(c=>fs.includes(c.fi)&&(c.fi===fs[0]||c.rank<3)),mine=choices.filter(c=>c.fi===fs[0])
 if(style<0||style>2)style=Math.floor(3*random())
 const way=factions[fs[0]].ways[style],links=Object.create(null)
 for(const c of mine.filter(c=>c.way===way))for(const tag of features(c).synergy)links[tag]=(links[tag]||0)+1
 const tags=Object.keys(links).sort((a,b)=>links[b]-links[a]).slice(0,4)
 const synergy=new Map(choices.map(c=>[c,features(c).synergy.reduce((t,k)=>t+(tags.includes(k)?1:0),0)]))
 const fast=['速攻','迅捷','突击','快速'].some(k=>way.includes(k))
 const plan=fast?[0,12,13,10,7,5,3]:[0,8,11,11,9,6,5]
 const share=fs.map((_,i)=>i?7+Math.floor(random()*4):0);share[0]=50-share[1]-share[2]
 const byName={},byFi={},count={单位:0,反制:0,指令:0,clear:0,draw:0,range:0,removal:0,starter:0,ramp:0},costs=Array(7).fill(0)
 function note(c){
  const f=features(c)
  byName[c.name]=(byName[c.name]||0)+1;byFi[c.fi]=(byFi[c.fi]||0)+1;count[c.type]++
  if(f.clear)count.clear++
  if(f.removal)count.removal++
  if(f.draw)count.draw++
  if(f.ramp)count.ramp++
  if(f.starter)count.starter++
  if(c.role==='歼灭'||c.role==='远程')count.range++
  costs[f.bin]++
 }
 for(const id of ids)note(cards[id])
 const goals={单位:fast?34:31,反制:4,指令:fast?12:15}
 while(ids.length<50){
  let best=-1e9,chosen
  for(const c of choices){
   const copies=byName[c.name]||0,ind=fs.indexOf(c.fi),ns=byFi[c.fi]||0
   if(copies>=c.limit||ind&&ns>=10)continue
   const f=features(c),slot=f.bin,target=goals[c.type],n=count[c.type]
   let score=4.5*(1-n/target)+3.4*(1-costs[slot]/plan[slot])+2.1*(1-ns/share[ind])
   if(n>=target)score-=7
   if(costs[slot]>=plan[slot])score-=3.8
   if(ns>=share[ind])score-=3.2
   score+=c.way===way?2.9:ind?1.05:0
   score+=synergy.get(c)*1.14+(c.rank-1)*.48+(copies===1?.18:0)
   if(f.clear&&count.clear<10)score+=1.25
   if(f.draw&&count.draw<6)score+=2.3
   // 不能用需要已在场单位的登场牌代替开局单位。资源牌再多，也要保留能独立部署的单位。
   if(f.starter&&count.starter<(fast?7:6))score+=count.starter<4?5.7:2.9
   if(f.draw&&count.draw>=12)score-=min(4.5,2.2+.45*(count.draw-12))
   if(f.ramp&&count.ramp>=6)score-=min(4.1,1.8+.42*(count.ramp-6))
   if(f.removal&&count.removal<8)score+=2.1
   if(c.token&&ids.filter(k=>cards[k].token===c.token).length>=6)score-=3.1
   if((c.role==='歼灭'||c.role==='远程')&&count.range<8)score+=1.15
   score+=random()*3.6
   if(score>best){best=score;chosen=c}
  }
  if(!chosen)throw Error('缺少可加入的卡牌')
  note(chosen);ids.push(chosen.id)
 }
 return {...d,way,style}
}
function swapAI(s,p){
 let chosen=s.p[p].hand.slice().sort((a,b)=>cards[a.key].cost-cards[b.key].cost)
 let keep=0,ids=[],have=new Set()
 for(let item of chosen){
  const c=cards[item.key]
  if(c.cost>3||(!c.unit&&!features(c).clear&&keep<=1)||have.has(c.id)&&c.cost>1||c.picks.some(m=>'io'.includes(m))&&keep===0)ids.push(item.id)
  else {if(c.unit)keep++;have.add(c.id)}
 }
 return {kind:'swap',ids}
}
// 从经白名单裁剪的视图重建搜索节点，未知的抽牌仅作为一张手牌估值。
function searchState(v){
 let s={...v,mock:true,queue:[],seed:9177,serial:100000,hiddenSequence:5000,log:[],resolving:false}
 s.p=v.p.map(pl=>({...pl,deck:Array(pl.remain).fill('')}))
 return s
}
function copyForSearch(s){
 const clone=u=>({...u,coop:[...u.coop],flags:{...u.flags}})
 return {...s,...(s.journey?{journey:{...s.journey,uses:{...s.journey.uses}}}:{}),queue:[],front:s.front.map(clone),p:s.p.map(m=>({...m,deck:m.deck.slice(),back:m.back.map(clone),hand:m.hand.map(i=>({...i}))}))}
}
function estimate(s,p){
 if(s.phase==='over')return s.winner===p?100000:s.winner<0?0:-100000
 function side(k){
  const pl=s.p[k],us=hq(s,k),guard=guards(s,us).length,front=occupied(s,k)
  let total=us.hp*1.56+min(9,us.hp)*.75+guard*(us.hp<9?3.6:1.9)+(front?2.8:0)
  total+=pl.cap*1.45+(stats(s,us).imm?2:0)
  for(let u of units(s,k)){
   const a=stats(s,u),f=cards[u.key],on=s.front.includes(u),canShoot=(on||a.role==='远程'||a.role==='歼灭')
   let val=1.12+min(u.hp,10)*.83+min(10,a.atk)*1.21+a.armor*1.9+min(3,u.flags.R||0)*.53
   val+=(a.ambush?a.atk*.49:0)+(a.flags.F?a.atk*.6:0)+(a.guard?.74:0)+(a.imm?1.1:0)
   val+=on?.86:a.role==='远程'||a.role==='歼灭'?.9:a.mobile?.43:0
   if(a.bound)val-=min(3,val*.26)
   val-=u.burst*.87+u.trem*.114+max(0,a.fee-1)*.34
   if(!u.muted){
    if(f.aura)val+=1
    if(f.abilities.some(x=>'BSHU'.includes(x.when)))val+=1.4
    else if(f.abilities.some(x=>x.when==='D'))val+=.84
   }
   if(k!==p&&canShoot&&!a.bound&&(a.bypass||!guards(s,hq(s,p)).length))val+=a.atk*(hq(s,p).hp<=a.atk?4.2:.38)
   if(k===p&&a.mayHit&&a.fee<=pl.ap&&canShoot)val+=.36*a.atk
   total+=val
  }
  if(k===p){
   total+=pl.hand.reduce((t,i)=>t+(i.key&&cards[i.key]?.rank===0?.71:1.48),0)+pl.ap*.16
   for(const item of pl.hand.filter(i=>i.armed)){
    const code=cards[item.key].abilities[0].when
    let useful=code==='T'?!front:code==='X'||code==='Z'?units(s,1-p).length>0:code==='Y'?units(s,p).length>0:true
    total+=useful?1.4+.64*cards[item.key].cost:.27
   }
  }
  return total
 }
 return side(p)-side(1-p)
}
function concise(s,p,available){
 const out=[],seen=new Set(),me=s.p[p]
 for(const m of available){
  if(['cancel','end'].includes(m.kind))continue
  let item=me.hand.find(i=>i.id===m.id),c=item?cards[item.key]:null
  if(c){
   const k=c.id+'.'+m.at+'.'+m.targets
   if(seen.has(k))continue
   seen.add(k)
   if(m.at!==undefined&&me.back.length>1){
    let hi=me.back.findIndex(t=>t.hq)
    if(!(c.flags.G||c.coop.length||c.desc.includes('相邻'))&&m.at!==0&&m.at!==me.back.length)continue
    if(c.flags.G&&m.at!==hi&&m.at!==hi+1&&m.at!==0)continue
   }
  }
  if(m.kind==='advance'&&m.at!==0&&m.at!==s.front.length)continue
  out.push(m)
 }
 return out
}
function forward(s,p,m){const child=copyForSearch(s);execute(child,p,m);return child}
function lethal(s,p,allowed){
 const enemy=1-p
 let nodes=0
 function go(v,ms,depth){
  if(depth>8||++nodes>68)return
  if(v.phase==='over')return
  const base=hq(v,enemy),protect=guards(v,base),me=v.p[p]
  let cand=[]
  for(let m of ms){
   let t=m.targets?.length&&find(v,m.targets[0]),pr=0
   if(m.kind==='strike'){
    let u=find(v,m.id),a=stats(v,u),h=preview(v,u,t)
    if(t===base&&h.hit>0)pr=120+h.hit-h.fee
    else if(h.hit>0&&(protect.includes(t)||cards[t.key]?.role==='远程'||v.front.includes(t)))pr=50+(h.kill?5:0)
   }else if(m.kind==='advance'){
    let u=find(v,m.id),a=stats(v,u)
    if(a.mobile&&a.mayHit&&me.ap>=2*a.fee)pr=66
   }else if(m.kind==='play'){
    const c=cards[me.hand.find(i=>i.id===m.id).key]
    if(c.abilities.some(a=>'EO'.includes(a.when)&&a.steps.some(o=>'DX'.includes(o.k)&&(a.mode==='k'||t===base))))pr=93
    else if(c.unit&&c.flags.Q&&c.role!=='近战')pr=52
    else if(t&&protect.includes(t)&&features(c).clear)pr=59
    else if((c.aura||c.desc.includes('奋战')||c.desc.includes('攻击力')||c.desc.includes('获得迅捷')||c.desc.includes('无视守护'))&&(!t||t.p===p))pr=46
   }
   if(pr)cand.push({m,pr})
  }
  cand.sort((a,b)=>b.pr-a.pr)
  for(const {m} of cand.slice(0,7)){
   const child=forward(v,p,m)
   if(child.phase==='over'&&child.winner===p)return m
   if(nodes>68)break
   if(child.phase==='play'&&go(child,concise(child,p,moves(child,p)),depth+1))return m
  }
 }
 return go(s,allowed,0)
}
function think(v,p,depth=1){
 if(v.phase==='swap')return swapAI(v,p)
 const s=searchState(v),list=concise(s,p,moves(s,p)),done={kind:'end'}
 if(!list.length)return done
 const hp=hq(s,1-p).hp
 if(hp<13||units(s,p).reduce((a,u)=>a+stats(s,u).atk,0)>=hp-4){
  const win=lethal(s,p,list);if(win)return win
 }
 const score=estimate(s,p)
 const choices=list.map(action=>{
  const next=forward(s,p,action)
  let value=estimate(next,p)-score
  if(action.kind==='strike'&&find(s,action.targets[0])?.hq)value+=.4
  if(action.kind==='play'){
   const c=cards[s.p[p].hand.find(i=>i.id===action.id).key]
   // 搜索中没有牌库顺序。等量换牌在手少且费用充裕时有价值，临近疲劳时除外。
   if(!c.unit&&features(c).draw&&next.p[p].deck.length>2&&next.p[p].deck.length<s.p[p].deck.length&&next.p[p].hand.length>=s.p[p].hand.length)value+=.32
   if(c.unit&&c.cost<=2&&s.p[p].round<3)value+=.65
   if(c.picks.length&&c.picks.every(k=>k==='o'||k==='i')&&!c.unit&&c.desc.includes('协力')&&!units(s,p).some(u=>u.coop.length))value-=.65
  }
  if(action.kind==='advance'&&s.front.length===0)value+=.85
  return {action,next,value}
 }).sort((a,b)=>b.value-a.value)
 if(choices[0].value>50000)return choices[0].action
 let best=0,bestA=done
 for(let i=0;i<choices.length;i++){
  let {action,next,value}=choices[i]
  if(depth&&i<6&&next.phase==='play'){
   let extra=0,base=estimate(next,p)
   for(const m of concise(next,p,moves(next,p)).slice(0,82)){
    let result=forward(next,p,m)
    extra=max(extra,estimate(result,p)-base)
    if(extra>50000)break
   }
   value+=extra*.71
  }
  if(value>best){best=value;bestA=action}
 }
 return bestA
}
