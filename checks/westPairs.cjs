'use strict'
// 此脚本只在内存装配对照版本，不写游戏内容。
const {core}=require('../build.cjs'), assert=require('node:assert/strict')
const base=Function(core+';return PM')(),Fs=base.factions.map(f=>f.idx)
const seed=Number(process.argv[2]||214), cycles=Number(process.argv[3]||5), depth=Number(process.argv[4]||0)
const T=Date.now(),rng=base.rng(seed)
const nest=[
 ['羽毛','m2_221.DdD1','m2_231.EdP1m.DdD1'],
 ['万能开锁妖灵','m2_121.EeC','m2_221.EnJ.MsJ'],
 ['血派工程师','r3_221.EoA1','r3_231.EoA1'],
 ['推奴人·制伏','v3_231.EeD3b','v3_231.EeD1,D2b'],
 ['档案部调查员','r3_231.EdD1','r3_241.EdD1'],
 ['奇点专利','r4!.EdM1','r4!_331.EdM1,D1m'],
 ['调律者','b9*_652.EgC.DdT','b9*_652.EgC,D1.DdT']
]
const nestAlt=[...nest.filter(([a])=>a!=='档案部调查员'),['血派科学家','r4_241.EdM1','r4_241.EdM1.ErD2m'],['奴婢烙印','o2.eCb,U2','o2.eCb,U2,D1']]
const manor=[
 ['预判训练','r3.V.EdT','r3_221.V.EdT'],
 ['埃德加资深男管家','m4!.V.A1','m4!_431.V.A1'],
 ['埃德加资深女管家','r4!.V.WxB','r4!_341.V.WxB'],
 ['训练有素的管家','m3.G.V','m3_241.G.AxS1.AqV'],
 ['接待术二式·缚','o2.eB,S2','o2.eB,S2,D1'],
 ['清扫时间','o2.eD1,D3s','o2.eD2,D2s']
]
const variants=[['巢·原牌',13,[]],['庄园·原牌',10,[]],['巢·替代',13,nestAlt],['庄园·替代',10,manor],['庄园·替代2',10,[...manor,['接待术四式·封心','r4!.ErS2,B','r4!_341.ErS2,B,D1'],['接待闯入者','x2!.TxS2,B','x2!.TxS2,B,D2']]]]
function apply(candidate){
 let code=core
 for(let [name,before,after] of [...nestAlt,...manor]){
  const prefix=JSON.stringify(name)+','
  code=code.replace(prefix+JSON.stringify(after),prefix+JSON.stringify(before))
 }
 for(let [name,before,after] of candidate){
  let prefix=JSON.stringify(name)+','
  const value=prefix+JSON.stringify(before)
  if(!code.includes(value))throw Error('缺少候选 '+value)
  code=code.replace(value,prefix+JSON.stringify(after))
 }
 return Function(code+';return PM')()
}
let cases=variants.map(([n,i,plan])=>({title:n,P:apply(plan),idx:i,w:[0,0,0],games:0,turns:0}))
let actions=0
for(let r=0;r<cycles;r++)for(let idx of [13,10])for(let way=0;way<3;way++)for(let other of Fs.filter(t=>t!==idx)){
 const seedg=~~(rng()*4294967296)
 const setup=[idx,other].map(m=>[m,...base.shuffle(Fs.filter(t=>t!==m),rng).slice(0,2)])
 let sample=cases.filter(c=>c.idx===idx)
 for(let row of sample){
  const P=row.P, rand=P.rng(seedg)
  const decks=[P.build(setup[0],way,[],rand),P.build(setup[1],(r+idx+other+way)%3,[],rand)]
  for(let d of decks)assert.equal(P.validate(d),'')
  for(let first of [0,1]){
   const s=P.newGame(decks,{seed:seedg,first})
   for(let j of [0,1])assert.ok(P.act(s,j,P.swapAI(P.view(s,j),j)))
   let step=0
   while(s.phase==='play'&&step++<900){
    const p=s.active
    assert.ok(P.act(s,p,P.think(P.view(s,p,s.log.length),p,depth)))
    assert.equal(s.queue.length,0)
   }
   assert.equal(s.phase,'over');actions+=step
   row.games++;row.turns+=s.turn;if(s.winner===0)row.w[way]++
  }
 }
}
for(let row of cases){let w=row.w.reduce((a,b)=>a+b,0);console.log(row.title,w+'/'+row.games,(100*w/row.games).toFixed(1)+'%',row.w.map(z=>z+'/'+(row.games/3)).join(' '),(row.turns/row.games).toFixed(1)+'回合')}
console.log(seed,depth,actions,'次操作',((Date.now()-T)/1000).toFixed(1)+'秒')
