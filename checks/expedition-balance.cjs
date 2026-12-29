'use strict'
// 例：node checks/expedition-balance.cjs 560 5 4200 4 --mixed --unlocked
// 前四项是局数、难度、起始编号、并发数。测试在独立进程中纯本地运行，不读写实际游戏存档。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {Worker,isMainThread,workerData,parentPort}=require('node:worker_threads')
if(!isMainThread){
 const play=require('./expedition-runs.cjs')
 const {offset,total,step,start,diff,options}=workerData
 for(let n=offset;n<total;n+=step)parentPort.postMessage(play(n+start,1,diff,options))
}else{
 const total=Number(process.argv[2]||56),diff=Number(process.argv[3]||5),start=Number(process.argv[4]||0),count=Number(process.argv[5]||2)
 const options={mixed:process.argv.includes('--mixed'),unlocked:process.argv.includes('--unlocked')}
 assert(Number.isSafeInteger(total)&&total>0&&Number.isSafeInteger(start)&&start>=0)
 assert(Number.isInteger(diff)&&diff>=0&&diff<=5&&Number.isInteger(count)&&count>=1&&count<=12)
 const step=Math.min(total,count),results=[],stamp=Date.now(),pct=x=>(x*100).toFixed(1)+'%'
 function report(){
  const {pm:P}=require('../build.cjs')
  results.sort((a,b)=>a.id-b.id)
  assert.equal(new Set(results.map(t=>t.id)).size,total)
  const rate=a=>a.length?{won:a.filter(r=>r.win).length,n:a.length,rate:pct(a.filter(r=>r.win).length/a.length)}:null
  const stages=[1,2,3].map(k=>results.filter(t=>t.floor>=k).length),nWins=stages[2],n=results.length
  const z=1.96,p=nWins/n,center=(p+z*z/(2*n))/(1+z*z/n)
  const err=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/(1+z*z/n)
  const battles=results.flatMap(r=>r.history)
  const report={total,diff,start,options,stages,clear:pct(nWins/n),wilson95:[pct(center-err),pct(center+err)],
    hiddenWins:results.filter(r=>r.epilogue).length,hiddenTried:battles.filter(b=>b.type==='hidden').length,battles:rate(battles),
    foes:P.WarCards.enemies.slice(0,22).map(e=>({name:e.name,...rate(battles.filter(b=>b.foe===e.i))})),
    factions:P.factions.map(f=>({name:f.name,...rate(results.filter(t=>t.fi===f.idx))}))}
  assert.equal(nWins,results.filter(t=>t.win).length)
  const name='balance-'+diff+'-'+start+'-'+total+(options.mixed?'-mixed':'')+(options.unlocked?'-unlocked':'')
  fs.writeFileSync(path.join(__dirname,name+'.json'),JSON.stringify({report,results}))
  const {foes,factions,...basic}=report
  console.log(name,JSON.stringify(basic),Math.round((Date.now()-stamp)/1000)+'s')
  console.log('主阵营',factions.map(f=>f.name+' '+(f.n?f.won+'/'+f.n:'—')).join(' · '))
  console.log('强敌',foes.map(f=>f.name+' '+(f.n?f.won+'/'+f.n:'—')).join(' · '))
 }
 for(let offset=0;offset<step;offset++){
  const w=new Worker(__filename,{workerData:{offset,total,step,start,diff,options}})
  w.on('message',r=>{
   results.push(r)
   if(results.length===total)report()
   else if(results.length%112===0)console.log('D'+diff,results.length+'/'+total,'clear',pct(results.filter(r=>r.win).length/results.length))
  })
  w.on('exit',code=>{if(code)process.exitCode=1})
 }
 process.on('beforeExit',()=>assert.equal(results.length,total))
}
