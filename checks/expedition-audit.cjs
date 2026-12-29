'use strict'
// 用逐场战报独立复核战役通关率。默认读取《战役设计与验证》里的三批新样本。
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {pm:P}=require('../build.cjs')
const defaults=['5-42000-1260','5-46200-420-mixed-unlocked','5-46620-840-mixed-unlocked']
const inputs=process.argv.length>2?process.argv.slice(2):defaults
const all=[],groups=new Map(),seen=new Set()
let difficulty
const pct=(w,n)=>n?(100*w/n).toFixed(1)+'%':'—'
function summary(list){
 const passed=[1,2,3].map(f=>list.filter(a=>a.floor>=f).length)
 const hidden=list.filter(a=>a.tried),wins=hidden.filter(a=>a.hidden).length
 return {total:list.length,stages:passed,clear:pct(passed[2],list.length),
   hiddenTried:hidden.length,hiddenWins:wins,battles:list.reduce((n,a)=>n+a.battles,0)}
}
function check(row){
 const {history,id,fi,allies}=row
 assert(!seen.has(id),'起始编号重复 '+id)
 seen.add(id)
 assert.equal(new Set([fi,...allies]).size,3)
 assert(history.length>0)
 let floor=0,tried=false,hidden=false
 for(const [i,b] of history.entries()){
  assert.equal(b.floor,floor+1,'楼层错位 '+id)
  assert(b.from>0&&b.turn>0)
  if(!b.win)assert.equal(i,history.length-1,'战败后仍有战斗 '+id)
  else assert(b.to<=0&&b.hp>0,'胜方与剩余总部血量不符 '+id)
  if(b.type==='boss'){
   assert(floor<3&&b.foe>=9+3*floor&&b.foe<12+3*floor)
   if(b.win)floor++
  }
  if(b.type==='hidden'){
   assert(floor===3&&!tried&&b.foe>=18&&b.foe<=21)
   assert.equal(i,history.length-1)
   tried=true
   if(b.win){
    assert.equal(b.phase,2,'隐藏首领未进入第二阶段 '+id)
    hidden=true
   }
  }
 }
 assert.equal(floor,row.floor)
 assert.equal(+row.win,+(floor===3))
 assert.equal(+row.epilogue,+hidden)
 return {id,fi,floor,tried,hidden,battles:history.length}
}
for(const name of inputs){
 const file=path.join(__dirname,'balance-'+name+'.json')
 if(!fs.existsSync(file))throw Error('缺少逐局记录，请先按《战役设计与验证》运行模拟。'+file)
 const {report:r,results}=JSON.parse(fs.readFileSync(file,'utf8'))
 difficulty??=r.diff
 assert.equal(r.diff,difficulty,'不同难度不可合并')
 const batch=results.map(check)
 batch.forEach((a,i)=>assert.equal(a.id,r.start+i))
 for(const [k,v] of Object.entries(summary(batch)))assert.deepEqual(v,k==='battles'?r.battles.n:r[k],name+' '+k)
 const label=(r.options.mixed?'随机盟友':'固定盟友')+(r.options.unlocked?' · 全解锁':' · 初始解锁')
 if(!groups.has(label))groups.set(label,[])
 groups.get(label).push(...batch)
 all.push(...batch)
}
for(const [k,a] of [...groups,['合计',all]]){
 const r=summary(a)
 console.log(k,'难度',difficulty,'· 启程和各层通过',r.total,...r.stages,'· 通关',r.clear,
  '· 隐藏',r.hiddenWins+'/'+r.hiddenTried,'· 战斗',r.battles)
}
console.log(P.factions.map(f=>{
 const a=summary(all.filter(t=>t.fi===f.idx))
 return f.name+' '+a.stages[2]+'/'+a.total
}).join(' · '))
