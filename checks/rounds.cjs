'use strict'
const {pm,write}=require('../build.cjs'),assert=require('node:assert/strict')
const {pool,factions,cards,validate,build,rng,act,view,think,units,stats,hq}=pm
const num=+(process.argv[2]||56),seed=+(process.argv[3]||8369),rnd=rng(seed)
const deep=+(process.argv[4]||0)
let data={},result={num,seed,deep,firstWins:0,draws:0,turns:[],cards:{},back:0},actions=0
const available=factions.filter(f=>pool.some(c=>c.fi===f.idx)).slice(0,Number(process.argv[5])||14)
const pick=()=>Math.floor(rnd()*available.length)
function create(idx){
 let fs=[idx,...pm.shuffle(available.filter(f=>f.idx!==idx).map(f=>f.idx),rnd).slice(0,2)]
 let deck=build(fs,-1,[],rnd)
 assert.equal(validate(deck),'')
 let team=data[idx]??={games:0,wins:0,count:0,units:0,cost:0}
 team.games++
 for(const id of deck.ids){
  let c=cards[id];team.count++;team.units+=+c.unit;team.cost+=c.cost
 }
 return deck
}
function check(s){
 assert.ok(s.front.length<=5&&new Set(s.front.map(u=>u.p)).size<=1)
 for(let p of s.p){
  assert.ok(p.back.length<=5&&p.hand.length<=9&&p.ap>=0&&p.cap<=24)
  assert.equal(p.back.filter(t=>t.hq).length,1)
 }
 for(let u of units(s)){
  assert.ok(u.hp>0&&u.trem>=0&&u.trem<=9&&u.burst<=3&&u.sink<=3&&stats(s,u).atk>=0)
 }
}
let start=Date.now()
for(let i=0;i<num;i++){
 let left=i%available.length,right=(left+1+Math.floor(i/available.length)%(available.length-1))%available.length
 let decks=[create(available[left].idx),create(available[right].idx)]
 let s=pm.newGame(decks,{seed:Math.floor(rnd()*4294967296)})
 for(let x=0;x<2;x++)assert.ok(act(s,x,think(view(s,x),x,deep)))
 let n=0
 while(s.phase==='play'&&n++<1200){
  let p=s.active,move=think(view(s,p,s.log.length),p,deep)
  if(!act(s,p,move))throw Error('不可执行 '+JSON.stringify(move))
  actions++;check(s)
 }
 assert.equal(s.phase,'over','对局停滞 '+JSON.stringify(s.log.slice(-5)))
 result.turns.push(s.turn);if(s.winner===s.first)result.firstWins++
 if(s.winner>=0)data[decks[s.winner].fs[0]].wins++;else result.draws++
 for(const e of s.log)if(['order','deploy','counter'].includes(e.kind)){
  let seen=result.cards[e.key]??={plays:0,wins:0};seen.plays++
  if(e.p===s.winner)seen.wins++
 }
}
result.turns.sort((a,b)=>a-b)
const rows=Object.entries(data).map(([idx,o])=>[factions[idx].name,o.games,o.wins,Math.round(100*o.wins/o.games),+(50*o.units/o.count).toFixed(1),+(o.cost/o.count).toFixed(2)])
const summary={num,seed,deep,firstWins:result.firstWins,draws:result.draws,actions,distinct:Object.keys(result.cards).length,short:result.turns[0],median:result.turns[Math.floor(num/2)],long:result.turns.at(-1),sec:(Date.now()-start)/1000}
console.log(JSON.stringify(summary))
console.log(rows.map(r=>r[0]+' '+r[2]+'/'+r[1]+' · 均费 '+r[5]+' · 单位 '+r[4]).join('\n'))
write('checks/stats-'+seed+'.json',JSON.stringify({summary,rows,result},null,1))
