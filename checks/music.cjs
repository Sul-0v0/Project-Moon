'use strict'
// node checks/music.cjs 读取 checks/preview.html，--release 读取根目录正式版。
// 在独立 Edge 上下文验证浏览器的原生 Audio 和 IndexedDB。全程拦截联网，不改系统音量或用户资料。
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
const {pm:P}=require('../build.cjs')
const root=path.resolve(__dirname,'..')
const file=process.argv.includes('--release')?path.join(root,'月亮计划卡牌对战.html'):path.join(__dirname,'preview.html')
const key='ProjectMoon.cards.v11'
const deck={...P.build([7,4,1],0,[],P.rng(903)),uid:'music-local',name:'音乐回归'}
const chimes=fs.readFileSync(path.join(root,'art/music/chimes.mp3'))
const furnace=fs.readFileSync(path.join(root,'art/music/furnace.mp3'))
// 仅截取已有 MP3 的头几个字节，验证损坏文件不会写入浏览器。
const broken={name:'损坏.mp3',mimeType:'audio/mpeg',buffer:chimes.subarray(0,12)}
const local={name:'夜行快车 & 本地.mp3',mimeType:'audio/mpeg',buffer:furnace}

async function run(){
 assert(fs.existsSync(file),'需要已有 HTML 文件')
 const br=await chromium.launch({channel:'msedge',headless:true,args:['--no-first-run','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']})
 const attempts=[],errors=[]
 try{
  const ctx=await br.newContext({viewport:{width:1440,height:880},locale:'zh-CN',serviceWorkers:'block'})
  ctx.on('request',r=>{if(/^(https?|wss?):/i.test(r.url()))attempts.push(r.resourceType())})
  await ctx.route(/^https?:\/\//i,r=>r.abort('blockedbyclient'))
  await ctx.routeWebSocket(/.*/,ws=>{attempts.push('websocket');return ws.close()})
  await ctx.addInitScript(({key,deck})=>{
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({decks:[deck],current:deck.uid,coins:200,light:true,speed:0,volume:26,bgmVolume:35}))
   // 只观察构造的原生实例。不代替 play、pause、解码、音频时间或存储行为。
   const instances=[],blobs=new Map()
   window.Audio=new Proxy(window.Audio,{
    construct(target,args,newTarget){
     const a=Reflect.construct(target,args,newTarget)
     instances.push(a)
     return a
    }
   })
   const make=URL.createObjectURL.bind(URL),release=URL.revokeObjectURL.bind(URL)
   URL.createObjectURL=blob=>{const url=make(blob);blobs.set(url,blob.size);return url}
   URL.revokeObjectURL=url=>{blobs.delete(url);release(url)}
   window.audioProbe=()=>{
    const a=instances.find(v=>v.loop)
    return a?{
     loop:a.loop,src:a.hasAttribute('src'),size:blobs.get(a.src)||0,paused:a.paused,time:a.currentTime,
     duration:a.duration,volume:a.volume,ready:a.readyState,error:a.error?.code||0,
     active:instances.filter(v=>!v.paused).length,decoded:a.webkitAudioDecodedByteCount,
     liveBlobs:[...blobs.values()].filter(v=>v>0)
    }:null
   }
  },{key,deck})
  const p=await ctx.newPage()
  p.setDefaultTimeout(7200)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
  const ui=(a,v,where='')=>p.locator(where+' [data-act="'+a+'"]'+(v==null?'':'[data-val="'+v+'"]')+':visible').first()
  const hit=(a,v,where)=>ui(a,v,where).click()
  const dialog=(a,v)=>hit(a,v,'#dialog')
  const preview=(id)=>dialog('audition',id)
  const close=()=>p.keyboard.press('Escape')
  const readDB=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  const audio=()=>p.evaluate(()=>audioProbe())
  const on=async(bytes)=>{
   await p.waitForFunction(b=>{const a=audioProbe();return a&&!a.paused&&a.ready>=2&&a.size===b&&a.time>0.05},bytes)
   const first=await audio()
   assert.equal(first.active,1)
   assert(first.loop&&first.volume>0&&first.duration>55&&first.duration<70&&!first.error)
   await p.waitForFunction(t=>audioProbe().time>t+.12,first.time)
   const later=await audio()
   assert(later.decoded==null||later.decoded>0,'已有播放时间但未实际解码音频')
   return later
  }
  const stopped=()=>p.waitForFunction(()=>{const a=audioProbe();return a?.paused&&!a.src&&!a.active})
  const muted=async()=>{
   await p.waitForFunction(()=>{const a=audioProbe();return a?.paused&&a.volume===0&&!a.active})
   const t=(await audio()).time
   await p.waitForTimeout(155)
   assert(Math.abs((await audio()).time-t)<.025,'静音后仍在播放')
  }
  const volume=(selector,n)=>p.locator(selector).evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input',{bubbles:true}))},n)
  const upload=async files=>{
   const [chooser]=await Promise.all([p.waitForEvent('filechooser'),dialog('addTrack')])
   assert(chooser.isMultiple())
   await chooser.setFiles(files)
  }
  const expectText=(selector,part)=>p.waitForFunction(([selector,part])=>document.querySelector(selector)?.textContent.includes(part),[selector,part])
  const storage=id=>p.evaluate(async id=>{
   const request=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
   const db=await request(indexedDB.open('ProjectMoon.Sound.v1'))
   try{
    const bytes=await request(db.transaction('audio').objectStore('audio').get(id))
    return bytes instanceof Blob?bytes.size:0
   }finally{db.close()}
  },id)
  const choose=id=>p.selectOption('#musicSelect',id)
  try{
   await p.goto(pathToFileURL(file).href)
   await ui('settings').waitFor()
   await stopped()
   // 对 HTML 内实际打包的曲目逐首做离线解码，检验三个普通战、22 个强敌和 4 个第二乐章。
   if(process.argv.includes('--release')){
    const score=await p.evaluate(async()=>{
     const packed=[...document.scripts].at(-1).textContent
     const start=packed.indexOf('{"chimes":"')
     if(start<0)throw Error('缺少音频库')
     const bank=JSON.parse(packed.slice(start,packed.indexOf('}',start)+1))
     const audio=new OfflineAudioContext(2,24000,24000),rows=[]
     for(const [id,data] of Object.entries(bank)){
      if(!id.startsWith('road-'))continue
      const bin=atob(data),raw=new Uint8Array(bin.length)
      for(let i=0;i<raw.length;i++)raw[i]=bin.charCodeAt(i)
      const clip=await audio.decodeAudioData(raw.buffer),left=clip.getChannelData(0)
      let mass=0
      for(let n=0;n<left.length;n+=24)mass+=Math.abs(left[n])
      rows.push({id,duration:clip.duration,channels:clip.numberOfChannels,mean:mass/(left.length/24)})
     }
     return rows
    })
    const want=['street1','street2','street3',...P.WarCards.enemies.map(e=>e.id)].map(k=>'road-'+k)
    assert.deepEqual(score.map(r=>r.id),want)
    for(const t of score)assert(t.duration>59.8&&t.duration<60.2&&t.channels===2&&t.mean>.001,t.id)
    console.log('PASS 战役内置 29 首，各约 60 秒，双声道且有信号，浏览器全部解码成功')
   }
   // 未购买、未抽到的曲目也可试听，停止试听后无额外播放器。
   await hit('vault','shop')
   await hit('vFilter','music')
   await hit('audition','chimes','#vHero')
   const ch=await on(chimes.length)
   assert.equal(await ui('audition','chimes','#vHero').getAttribute('aria-pressed'),'true')
   await hit('audition','chimes','#vHero');await stopped()
   assert.equal((await readDB()).coins,200)
   await hit('vBuy','chimes','#vHero')
   await dialog('vBuy','chimes')
   const bought=await readDB()
   assert.equal(bought.coins,80)
   assert(bought.vault.owned.includes('chimes')&&bought.vault.worn.music==='chimes')
   await hit('vault','draw')
   await hit('vMore','furnace')
   await preview('furnace')
   const f=await on(furnace.length)
   await close();await stopped()
   assert.equal((await readDB()).vault.worn.music,'chimes')
   console.log('PASS 内置商店购买、装备和奖池试听，原生解码时长',ch.duration.toFixed(2),f.duration.toFixed(2))
   await hit('home');await hit('settings')
   assert.equal(await p.inputValue('#musicSelect'),'chimes')
   await preview('chimes');await on(chimes.length)
   await volume('#musicVolume',0);await muted()
   await volume('#musicVolume',51)
   assert(Math.abs((await on(chimes.length)).volume-.26*.51)<.0001)
   await close();await stopped()
   await hit('settings')
   await upload([broken])
   await expectText('#musicWarn','格式无效或不支持')
   assert.equal((await readDB()).tracks.length,0)
   assert.equal(await p.inputValue('#musicSelect'),'chimes')
   await upload([local])
   await expectText('#musicWarn','已导入 1 首')
   const imported=await readDB(),t=imported.tracks[0]
   assert.equal(imported.tracks.length,1)
   assert.equal(t.name,'夜行快车 & 本地')
   assert.equal(await storage(t.id),furnace.length)
   assert.equal(imported.vault.worn.music,t.id)
   assert.equal(await p.inputValue('#musicSelect'),t.id)
   assert(JSON.stringify(imported).length<25000,'本地存档误含音频数据')
   await upload([local])
   await expectText('#musicWarn','曲目已在收藏中')
   assert.equal((await readDB()).tracks.length,1)
   await preview(t.id);await on(furnace.length)
   await close();await stopped()
   console.log('PASS 损坏音频拒绝、有效 MP3 导入、自动装备、重复文件拒绝与 IndexedDB 分离存储')
   await p.reload()
   await hit('settings');assert.equal(await p.inputValue('#musicSelect'),t.id)
   assert.equal(await p.inputValue('#musicVolume'),'51')
   await preview(t.id);await on(furnace.length)
   await volume('#volume',0);await muted()
   await volume('#volume',26);await on(furnace.length)
   await close();await stopped()
   await hit('audio');await hit('settings')
   await preview(t.id);await expectText('.musicMuteNote','静音')
   await p.locator('.musicMuteNote').waitFor({state:'visible'})
   await stopped();await close();await hit('audio')
   // 真正进入换牌、实战和结算，切换曲目不允许多个播放器同时运行。
   await hit('duel');await hit('fightAI',deck.uid)
   await on(furnace.length)
   await hit('redraw');await on(furnace.length)
   await hit('settings')
   await choose('silent');await stopped()
   await choose('chimes');await on(chimes.length)
   await choose(t.id);await on(furnace.length)
   await volume('#musicVolume',0);await muted()
   await volume('#musicVolume',51);await on(furnace.length)
   await close()
   await hit('quitBattle');await dialog('agree')
   await ui('leaveBattle',null,'#dialog').waitFor();await stopped()
   await dialog('leaveBattle');await stopped()
   console.log('PASS 刷新持久化、战斗自动播放、音乐与全局静音、换曲、结算和退出清理')
   await p.setViewportSize({width:390,height:844})
   await hit('settings')
   await preview(t.id);await on(furnace.length)
   await dialog('removeTrack',t.id);await stopped()
   await dialog('agree')
   await p.waitForFunction(()=>document.querySelector('#musicSelect')?.value==='silent')
   assert.equal((await readDB()).tracks.length,0)
   assert.equal(await storage(t.id),0)
   assert(!(await audio()).liveBlobs.includes(furnace.length),'删除后本地 Blob URL 未释放')
   await close();await p.reload()
   await hit('settings')
   assert.equal(await p.inputValue('#musicSelect'),'silent')
   assert.equal(await p.locator('#musicSelect option[value="'+t.id+'"]').count(),0)
   await close();await stopped()
   // 删除本地文件不得丢失之前买到的曲目。直接从收藏装备并验证下一场自动播放。
   await p.setViewportSize({width:1280,height:800})
   await hit('vault','owned')
   await hit('vFilter','music')
   await hit('vPick','chimes')
   await hit('vWear','chimes','#vHero')
   assert.equal((await readDB()).vault.worn.music,'chimes')
   assert.equal((await readDB()).coins,80)
   await hit('home');await hit('duel');await hit('fightAI',deck.uid)
   await on(chimes.length)
   await hit('quitBattle');await dialog('agree')
   await ui('leaveBattle',null,'#dialog').waitFor()
   await stopped()
   await dialog('leaveBattle')
   await stopped()
   assert.deepEqual(errors,[])
   assert.deepEqual(attempts,[])
   console.log('PASS 手机移除、Blob 清理、刷新无残留，外部连接尝试 0，页面异常 0 · '+path.basename(file))
  }catch(e){
   console.error('页面状态',await p.evaluate(()=>({view:document.body.dataset.screen,audio:window.audioProbe?.(),warning:document.querySelector('#musicWarn')?.textContent,dialog:document.querySelector('#dialog h2')?.textContent})),attempts)
   throw e
  }
 }finally{await br.close()}
}
run().catch(e=>{console.error(e.stack);process.exitCode=1})
