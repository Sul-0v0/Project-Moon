'use strict'
const fs=require('fs'),path=require('path')
const read=f=>fs.readFileSync(path.resolve(__dirname,f),'utf8').replace(/^\uFEFF/,'').trim()
// 单文件包含大图集和配乐。先在同目录写完再替换，避免浏览器刷新时拿到半页脚本。
function write(f,data){
 const dest=path.resolve(__dirname,f)
 if(!/\.(html|cjs)$/i.test(f))return fs.writeFileSync(dest,data,'utf8')
 const temp=dest+'.build-'+process.pid+'-'+Date.now()
 const fd=fs.openSync(temp,'wx')
 try{
  try{fs.writeFileSync(fd,data,'utf8')}finally{fs.closeSync(fd)}
  fs.renameSync(temp,dest)
 }catch(err){
  try{fs.unlinkSync(temp)}catch{}
  throw err
 }
}
const refs=Object.create(null)
function reference(k){
 if(refs[k])return
 let v=JSON.parse(read('research/'+k+'.json'))
 refs[k]=[v.url,v.title.replace(/ - (Limbus Company|Library of Ruina|Lobotomy Corporation) Wiki.*/,'')]
}
function parse(text){
 let groups=[],rows=null,src
 for(let line of text.split(/\r?\n/).map(l=>l.trim()).filter(Boolean)){
  if(line.startsWith('//'))continue
  let [head,rest='']=line.split('|'),[a,b,c,d,...others]=head.trim().split(/\s+/)
  if(a[0]==='#'){
   if(!/^[a-f\d]{6}$/i.test(b)||!/^[012]$/.test(c))throw Error(line)
   rows=[];src=d
   reference(d)
   groups.push([a.slice(1),b,+c,d,null,rows])
   continue
  }
  let name=a.replaceAll('_',' '),detail=[d,...others].join(' ').trim()
  let [ref,token]=detail.split('>'),key=null
  ref=ref.trim()
  if(/^[a-zA-Z]+\d*:/.test(ref)){
   let i=ref.indexOf(':');key=ref.slice(0,i);ref=ref.slice(i+1).trim()
   reference(key)
  }
  if(!rows||!c||!ref||!b)throw Error(line)
  const keep=rest.startsWith('★')
  rows.push([name,b,c,ref,key,token?.trim()?.replaceAll('_',' '),keep?rest.replace(/^★/,''):null])
 }
 return groups
}
const packs=Array.from({length:14},(_,i)=>{
 const file='game/packs/'+String(i+1).padStart(2,'0')+'.txt'
 return fs.existsSync(path.resolve(__dirname,file))?parse(read(file)):[]
})
const shared='WarCards,ExpeditionFight,Voyage,factions,keyword,keys,roleNames,roleDesc,gameName,attr,timing,targetNames,statText,coopText,coopLines,cards,all,origin,pool,roles,refs,rng,shuffle,deckProblem,validate,addProblem,countBy,compareCards,who,units,entities,find,hq,row,occupied,near,label,stats,guards,attackTargets,preview,candidates,assignments,moves,blocked,newGame,act,view,expireTurn,features,build,think,swapAI'
const testing='soldier,headquarters,say,draw,give,hit,health,retreat,suppress,passes,applyOp,trigger,settle,begin,end,fight,play,resolve,execute,sameMove,check,copyForSearch,searchState'
const source='const packs='+JSON.stringify(packs)+',refs='+JSON.stringify(refs)+';\n'+['cards','engine','strategy','expedition-cards','expedition-fight','voyage'].map(k=>read('game/'+k+'.js')).join('\n')
const core=('const PM=(()=>{\n"use strict";\n'+source+'\nreturn {'+shared+'}\n})();').replace(/\r\n?/g,'\n').replace(/<\/script/gi,m=>'<\\'+m.slice(1))
const pm=Function(source+'\nreturn {'+shared+','+testing+'}')()
function verify(full){
 const names=new Set()
 for(const group of [...pm.WarCards.lineup,...pm.WarCards.armies]){
  if(group.length!==50||new Set(group.map(c=>JSON.stringify([c.type,c.role,c.cost,c.attack,c.defense,c.desc]))).size!==50)throw Error('战役牌组数量或效果重复 '+group[0]?.group)
  for(const c of group){
   if(names.has(c.name)||!c.desc.trim()||c.desc.includes('undefined')||pm.pool.includes(c))throw Error('战役卡配置异常 '+c.name)
   names.add(c.name)
  }
 }
 for(const c of pm.all){
  if(names.has(c.name))throw Error('重名 '+c.name)
  names.add(c.name)
  if(c.rank===0&&!c.bornFrom?.length)throw Error('没有生成来源 '+c.name)
  if(c.unit&&(!c.defense||!c.role))throw Error('缺少兵种或血量 '+c.name)
  if(c.type==='反制'&&!c.abilities.length)throw Error('无效反制 '+c.name)
  if(c.desc.includes('undefined'))throw Error(c.name)
 }
 if(full&&pm.factions.some(f=>pm.pool.filter(c=>c.fi===f.idx).length<20))throw Error('卡池未完成')
}
function imageBank(){
 const dir=path.join(__dirname,'art','webp'),data={}
 if(fs.existsSync(dir))for(const f of fs.readdirSync(dir).filter(n=>/^\d\d[a-z]\.json$/.test(n)).sort()){
  const fi=parseInt(f.slice(0,2))-1,base=(f.charCodeAt(2)-97)*16
  const pack=pm.all.filter(c=>c.fi===fi),arr=JSON.parse(read('art/webp/'+f))
  if(!Array.isArray(arr)){
   for(const [id,dataURL] of Object.entries(arr)){
    if(!pm.cards[id]||data[id])throw Error("图集编号失配 "+id)
    data[id]=dataURL
   }
   continue
  }
  arr.forEach((item,i)=>{
   if(!item)return
   let card=pack[base+i]
   if(!card)return
   if(data[card.id])throw Error('插画编号冲突 '+card.id)
   data[card.id]=item
  })
 }
 const corrected=new Set()
 if(fs.existsSync(dir))for(const f of fs.readdirSync(dir).filter(n=>/^fix-[a-z0-9-]+\.json$/.test(n)).sort()){
  for(const [id,src] of Object.entries(JSON.parse(read('art/webp/'+f)))){
   if(!pm.cards[id]||!data[id]||corrected.has(id))throw Error('插画修订编号有误 '+id)
   corrected.add(id);data[id]=src
  }
 }
 if(process.argv.includes('--release')){
  const missing=pm.all.filter(c=>!data[c.id])
  if(missing.length)throw Error(missing.length+' 张插图未备齐，首张为 '+missing[0].id)
  if(new Set(Object.values(data)).size!==pm.all.length)throw Error('发现相同插画')
 }
 return data
}
function clientScript(k){
 const script=read('game/'+k+'.js')
 if(k==='journey-art'){
  const art={}
  for(const f of fs.readdirSync(path.join(__dirname,'art/campaign')).filter(f=>f.endsWith('.webp')).sort())
   art[f.slice(0,-5)]=fs.readFileSync(path.join(__dirname,'art/campaign',f)).toString('base64')
  for(const name of ['floor1','floor2','floor3','floor4',...Array.from({length:27},(_,i)=>'hq'+i)])
   if(!art[name])throw Error('缺少战役场景 '+name)
  if(process.argv.includes('--release')){
   const seen=new Set()
   for(let n=0;n<432;n++){
    const frame=art['foil'+n]
    if(!frame||!frame.startsWith('UklGR'))throw Error('缺少异画 '+n)
    if(seen.has(frame))throw Error('重复异画 '+n)
    seen.add(frame)
   }
  }
  return script.replace('/* CITY_ART */{}',()=>JSON.stringify(art))
 }
 if(k==='vault'){
  const file=path.resolve(__dirname,'art/raffle.webp')
  const picture='data:image/webp;base64,'+fs.readFileSync(file).toString('base64')
  return script.replace('/* DRAW_ART */""',()=>JSON.stringify(picture))
 }
 if(k==='direct'){
  const lib=read('support/peerjs/peerjs.min.js').replace(/\/\/# sourceMappingURL=.*$/,'')
  const engine=read('support/server.cjs'),a=engine.indexOf('class PlayError'),b=engine.indexOf('function bodyOf',a)
  if(a<0||b<a||!script.includes('/* CARD_ROOM_AUTHORITY */'))throw Error('找不到直连规则入口')
  return 'function loadPeerLibrary(){if(!window.Peer){\n/* PeerJS 1.5.5\n'+read('support/peerjs/LICENSE')+'\n*/\n'+lib+'\n}return window.Peer}\n'+read('game/room-mqtt.js')+'\n'+read('game/room-relay.js')+'\n'+script.replace('/* CARD_ROOM_AUTHORITY */',()=>engine.slice(a,b))
 }

 if(k==='music'){
  const clips={}
  for(const slug of ['chimes','furnace',...['street1','street2','street3',...pm.WarCards.enemies.map(e=>e.id)].map(k=>'road-'+k)]){
   const file=path.join(__dirname,'art/music',slug+'.mp3')
   if(fs.existsSync(file))clips[slug]=fs.readFileSync(file).toString('base64')
  }
  if(process.argv.includes('--release')&&new Set(Object.values(clips)).size!==31)throw Error('本地配乐缺失或重复')
  return script.replace('/* SOUND_BANK */{}',()=>JSON.stringify(clips))
 }
 return script
}
function compile(){
 verify(process.argv.indexOf('--preview')<0)
 const styles=['style','cards','folio','arena','lobby','desk','print','table','binding','rack','sequence','roles','harmony','network','campaign','vault','skins','status','journey','foil','ascent'].map(k=>fs.existsSync(path.join(__dirname,'game',k+'.css'))?read('game/'+k+'.css'):'').join('\n')
 const surface=path.join(__dirname,'art','table.webp')
 const skin=fs.existsSync(surface)?'\n:root{--deskTexture:url(data:image/webp;base64,'+fs.readFileSync(surface).toString('base64')+')}':''
 const html=read('game/shell.html').replace('</style>','\n'+styles+skin+'\n</style>')
 +'\n<script id="rules-core">\n'+core.replaceAll('</script','<\\/script')+'\n</script>\n<script>\n(()=>{"use strict";\nconst {'+shared+'}=PM;\nconst printedArt='+JSON.stringify(imageBank())+';\nconst localServerSource='+JSON.stringify(read('support/server.cjs')).replaceAll('<','\\u003c')+';\n'
 +['art','mural','illustrations','symbols','journey-art','interface','hq','roles','collection','stacks','status','board','sequence','table-effects','direct','online','skins','music','vault','campaign','main'].map(clientScript).join('\n')+'\n})();\n</script>\n</body>\n</html>'
 for(const capture of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))Function(capture[1])
 if(process.argv.includes('--preview')){write('checks/preview.html',html);return}
 write('月亮计划卡牌对战.html',html)
 write('联机服务.cjs',"'use strict'\n"+core+'\n'+read('support/server.cjs')+'\n')
}
verify(false)
if(require.main===module){
 const {all,pool,factions}=pm
 console.log(all.length+' 张 | 自选 '+pool.length+' | 衍生 '+(all.length-pool.length)+' | '+Object.keys(refs).length+' 个出处页')
 console.log(factions.map(f=>{const a=all.filter(c=>c.fi===f.idx); return f.mark+':'+a.length+'('+a.filter(c=>c.unit).length+')'}).join(' '))
 const {lineup,armies,extra}=pm.WarCards
 console.log('战役 '+lineup.length+' 组 | 敌方 '+armies.length+' 组 | 增补 '+extra.length+' 张 | 000 级 '+[...all,...extra].filter(c=>c.rank===3).length+' 张')
 if(!process.argv.includes('--audit'))compile()
}
module.exports={pm,core,compile,verify,read,write,imageBank}
