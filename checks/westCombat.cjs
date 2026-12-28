'use strict'
const {pm:P}=require('../build.cjs'), assert=require('node:assert/strict')
const west=[9,10,11,12,13], groups=P.factions.map(f=>f.idx)
const seed=Number(process.argv[2]??202612),depth=Number(process.argv[3]??0),reps=Number(process.argv[4]??1)
const rng=P.rng(seed),wins={},history={},firstWins=[0,0],events={}
let total=0,steps=0,t=Date.now()
function deck(i,style){
 const allies=P.shuffle(groups.filter(j=>j!==i),rng).slice(0,2)
 const d=P.build([i,...allies],style,[],rng)
 assert.equal(P.validate(d),'')
 assert.equal(d.ids.length,50)
 for(const a of allies)assert.ok(d.ids.filter(k=>P.cards[k].fi===a).length<=10)
 for(const k of d.ids){let c=P.cards[k];assert.ok(c.rank>0&&!(c.rank===3&&c.fi!==i))}
 return d
}
for(let round=0;round<reps;round++)for(let main of west)for(let style=0;style<3;style++)for(let enemy of groups.filter(j=>j!==main)){
 const decks=[deck(main,style),deck(enemy,(style+round+main+enemy)%3)],gseed=~~(rng()*4294967296)
 const name=P.factions[main].name, way=P.factions[main].ways[style]
 const rec=wins[name]??={w:0,n:0,draw:0,turn:0}
 const h=history[way]??={w:0,n:0}
 for(let first=0;first<2;first++){
  const s=P.newGame(decks,{first,seed:gseed})
  for(let i=0;i<2;i++)assert.ok(P.act(s,i,P.swapAI(P.view(s,i),i)))
  let moves=0
  while(s.phase==='play'&&moves++<1000){
   const i=s.active
   assert.ok(P.act(s,i,P.think(P.view(s,i,s.log.length),i,depth)))
   assert.equal(s.queue.length,0)
   assert.ok(s.front.length<=5&&new Set(s.front.map(u=>u.p)).size<=1)
   for(let p of s.p){
    assert.ok(p.ap>=0&&p.ap<=p.cap&&p.cap<=24&&p.hand.length<=9)
    assert.ok(p.back.length<=5&&p.back.filter(u=>u.hq).length===1)
   }
   for(let u of P.units(s)){
    let a=P.stats(s,u)
    assert.ok(u.hp>0&&u.trem<=9&&u.sink<=3&&a.atk>=0&&a.fee>=0&&a.armor<=3)
   }
  }
  assert.equal(s.phase,'over')
  total++;steps+=moves;rec.n++;rec.turn+=s.turn;h.n++
  if(s.winner===0){rec.w++;h.w++;firstWins[first]++}
  if(s.winner<0)rec.draw++
  for(const e of s.log)if(['deploy','counter','order'].includes(e.kind)&&P.cards[e.key]?.fi===main&&e.p===0){
    let a=events[P.cards[e.key].name]??={n:0,w:0};a.n++;if(s.winner===0)a.w++
  }
 }
}
console.log(JSON.stringify({seed,depth,total,steps,seconds:(Date.now()-t)/1000,wins,firstWins,history,unique:Object.keys(events).length}))
for(let best of [1,-1]){
 let ranked=Object.entries(events).filter(([name,v])=>v.n>=18).sort((a,b)=>best*(b[1].w/b[1].n-a[1].w/a[1].n)).slice(0,9)
 console.log(ranked.map(([n,v])=>n+' '+v.w+'/'+v.n).join(' · '))
}
