'use strict'
// 运行 node checks/eastCombat.cjs [单组轮数] [随机种子] [搜索深度]
const {pm:P,write}=require('../build.cjs'), assert=require('node:assert/strict')
const reps=Number(process.argv[2]||2),seed=Number(process.argv[3]||1227),deep=Number(process.argv[4]??1)
const east=[5,6,7,8],opponents=[0,1,2,3,4],rng=P.rng(seed)
const count={},vs={},cardsPlayed={},timeline=[],start=Date.now()
let moves=0,wins=0,draws=0
function create(id,way){
 const allies=P.shuffle([...opponents,...east].filter(k=>k!==id),rng).slice(0,2)
 const d=P.build([id,...allies],way,[],rng)
 assert.equal(P.validate(d),'')
 return d
}
for(let n=0;n<reps;n++)for(let idx of east)for(let way=0;way<3;way++)for(let opponent of opponents){
 const decks=[create(idx,way),create(opponent,(n+idx+way)%3)],rndseed=~~(rng()*4294967296)
 const key=P.factions[idx].name+' '+P.factions[idx].ways[way]
 const tally=count[key]??={w:0,n:0,own:0,d:0,cost:0}
 const pair=vs[idx+' × '+opponent]??={w:0,n:0}
 for(let first of [0,1]){
  const s=P.newGame(decks,{first,seed:rndseed})
  for(let k=0;k<2;k++)assert.ok(P.act(s,k,P.swapAI(P.view(s,k),k)))
  let t=0
  while(s.phase==='play'&&++t<600){
   let p=s.active,move=P.think(P.view(s,p,s.log.length),p,deep)
   assert.ok(P.act(s,p,move))
   assert.ok(s.front.length<=5&&new Set(s.front.map(u=>u.p)).size<=1)
   assert.ok(!s.queue.length)
   for(let k of [0,1]){
    let x=s.p[k]
    assert.ok(x.cap<=24&&x.ap>=0&&x.ap<=x.cap&&x.hand.length<=9&&x.back.length<=5)
    assert.ok(x.back.filter(b=>b.hq).length===1)
    for(let u of P.units(s,k)){
     let a=P.stats(s,u);assert.ok(u.hp>0&&a.fee>=0&&a.atk>=0&&a.armor<=3&&u.burst<=3&&u.trem<=9&&u.sink<=3)
    }
   }
  }
  assert.equal(s.phase,'over');moves+=t;timeline.push(s.turn)
  if(s.winner===first)wins++
  if(s.winner===-1)draws++
  tally.n++;pair.n++
  if(s.winner===0){tally.w++;pair.w++}
  for(let id of decks[0].ids){
   let c=P.cards[id]
   tally.d++;tally.cost+=c.cost
   if(c.fi===idx)tally.own++
  }
  for(let e of s.log){
   if(!['deploy','order','counter'].includes(e.kind)||!east.includes(P.cards[e.key]?.fi))continue
   let t=cardsPlayed[e.key]??={name:P.cards[e.key].name,n:0,w:0}
   t.n++;if(e.p===s.winner)t.w++
  }
 }
}
timeline.sort((a,b)=>a-b)
const summary={reps,seed,deep,games:timeline.length,moves,median:timeline[~~(timeline.length/2)],wins,draws,sec:(Date.now()-start)/1000}
console.log(summary)
for(let [k,t] of Object.entries(count))console.log(k,t.w+'/'+t.n,'主阵营',Math.round(t.own/t.d*50),'均费',(t.cost/t.d).toFixed(2))
write('checks/eastCombat-'+seed+'.json',JSON.stringify({summary,count,vs,cardsPlayed}))
