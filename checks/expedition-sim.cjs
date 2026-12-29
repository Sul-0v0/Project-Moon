'use strict'
const {pm:P}=require('../build.cjs'),assert=require('node:assert/strict')
const {Voyage:V,ExpeditionFight:F,WarCards:W}=P
function run(id=0,enemy=-1,floor=1,jewels=[],depth=0,upgrades=0){
 const p=V.profile(),f=id%14,random=P.rng(91371+id*221+floor*21+enemy*3)
 const d=P.build([f,(f+2)%14,(f+6)%14],id%3,[],random)
 V.begin(p,d,'s'+id,Math.floor(random()*4294967296))
 const r=p.run;r.floor=floor
 for(let i=0;i<upgrades;i++)r.inventory.push(V.getCard(p,r,r.deck.fs[i%3],.7))
 assert(V.edit(r,V.auto(r)))
 for(const id of jewels)V.acquire(p,r,id)
 const e=W.enemies[enemy]
 assert(V.battle(p,e?.tier||'normal',enemy))
 const t=r.battle.truth
 assert(P.act(t,0,P.swapAI(P.view(t,0),0)))
 let n=0
 while(t.phase==='play'&&++n<=750){
  const seat=t.active,v=P.view(t,seat,t.log.length),a=seat?V.choose(v,r.battle):P.think(v,seat,depth)
  assert(P.act(t,seat,a),'invalid action '+JSON.stringify(a))
  if(t.phase==='play'&&n%12===0)assert(V.valid(r,p),'invalid active state')
 }
 assert.equal(t.phase,'over')
 const result={win:t.winner===0,turn:t.turn,steps:n,phase:t.journey.phase,hp:P.hq(t,0).hp,to:P.hq(t,1).hp}
 assert(V.resolveBattle(p,r.battle.id));assert(!V.resolveBattle(p,'none'))
 if(result.win)assert.equal(r.state,'reward')
 return result
}
function balance(){
 const count=Number(process.argv[2])||2
 const data=[]
 for(let mode=0;mode<25;mode++){
  const foe=mode-3,stage=foe<0?mode+1:W.enemies[foe].floor
  const row={name:foe<0?'普通 '+stage:W.enemies[foe].id,results:[]}
  for(let i=0;i<count;i++){
   const rnd=P.rng(i*812+stage*87+200)
   const jewels=P.shuffle(F.relics.filter(t=>t.owner<0&&t.rank>=Math.min(stage+1,3)),rnd).slice(0,[0,1,2,3,3][stage]).map(t=>t.id)
   const res=run(i,foe<0?-1:foe,stage,jewels,process.argv.includes('--deep')?1:0,stage*4)
   row.results.push(res)
  }
  data.push(row)
  const mean=k=>Math.round(row.results.reduce((t,a)=>t+a[k],0)/count*10)/10
  console.log(row.name,row.results.filter(t=>t.win).length+'/'+count,'round',mean('turn'),'hp',mean('hp'),'enemy',mean('to'),'phase',mean('phase'))
 }
 require('node:fs').writeFileSync(require('node:path').join(__dirname,'expedition-sim-'+count+(process.argv.includes('--deep')?'-deep':'')+'.json'),JSON.stringify(data))
}
if(require.main===module)balance()
module.exports=run
