// 内置曲目随 HTML 离线提供。玩家导入的音频只进入本机 IndexedDB，永远不进联机载荷或卡组导出。
const Music=(()=>{
 const bank=/* SOUND_BANK */{}
 const items=[{kind:'music',id:'silent',name:'仅音效',desc:'关闭战斗音乐，保留卡牌与操作音效。',source:'free',price:0},
  {kind:'music',id:'chimes',name:'子夜钟表店',desc:'原创器乐 · 钢琴与大提琴的夜间爵士。',source:'shop',price:120,duration:'1:04'},
  {kind:'music',id:'furnace',name:'夜行快车',desc:'原创器乐 · 手风琴与弦乐的急促探戈。',source:'draw',price:0,duration:'1:00'}
 ].filter(i=>i.id==='silent'||!!bank[i.id])
 const titles=['雨巷短兵','齿轮巷口','桥下疾行','双灯未熄','极限工时','迟到的婚礼','白浪以北','帐前鸣雷','仇账霓虹','四象裁决','无主之信','九重火','钉下的钟声','空穗','荒原奔袭','谒见之礼','血债低音','破碎展厅','林间三兆','第十二刻','重石复始','书页尽头','十把空椅','双人座','三道敲门声','苍白复调','失谐返场','只余独奏','最终裁决']
 const encounters=['street1','street2','street3',...WarCards.enemies.map(e=>e.id)]
 encounters.forEach((slug,i)=>{
  const id='road-'+slug,e=WarCards.enemies[i-3]
  if(bank[id])items.push({kind:'music',id,name:titles[i],desc:'战役原声 · '+(e?e.name+(e.phase===2?' · 第二乐章':''):'都市遭遇战'),duration:'1:00',price:i===0||i===6?150:0,
   source:i===0||i===6?'shop':i===1||i===10?'draw':'pass'})
 })
 const player=new Audio(),cache=new Map()
 player.preload='none';player.loop=true
 let seq=0,playingId='',previewId='',dbPromise,restorePrompt=false,stopped=false,loading=false
 if(!Number.isFinite(db.bgmVolume))db.bgmVolume=36
 db.bgmVolume=clamp(Math.round(db.bgmVolume),0,100)
 const findSong=id=>items.find(i=>i.id===id)
 function library(){
  return dbPromise||=new Promise((resolve,reject)=>{
   let r=indexedDB.open('ProjectMoon.Sound.v1',1)
   r.onupgradeneeded=()=>r.result.createObjectStore('audio')
   r.onerror=()=>reject(r.error)
   r.onblocked=()=>reject(Error('blocked'))
   r.onsuccess=()=>{const store=r.result;store.onversionchange=()=>{store.close();dbPromise=null};resolve(store)}
  })
 }
 async function fileData(method,key,value){
  const database=await library()
  return new Promise((resolve,reject)=>{
   const tx=database.transaction('audio',method==='get'?'readonly':'readwrite'),o=tx.objectStore('audio')
   const r=method==='put'?o.put(value,key):o[method](key)
   tx.oncomplete=()=>resolve(r.result)
   tx.onabort=tx.onerror=()=>reject(tx.error||r.error)
  })
 }
 function localItem(t){
  return {kind:'music',source:'free',local:true,id:t.id,name:String(t.name).slice(0,90),duration:String(t.duration).slice(0,10),price:0,desc:'本地音乐 · 仅在此浏览器播放。'}
 }
 db.tracks=(Array.isArray(db.tracks)?db.tracks:[]).filter(t=>t&&/^local-[a-z0-9]+$/.test(t.id)&&typeof t.name==='string')
 for(const t of db.tracks)if(!findSong(t.id))items.push(localItem(t))
 async function url(item){
  if(cache.has(item.id))return cache.get(item.id)
  let blob
  if(item.local)blob=await fileData('get',item.id)
  else if(bank[item.id])blob=new Blob([Uint8Array.from(atob(bank[item.id]),c=>c.charCodeAt(0))],{type:'audio/mpeg'})
  if(!blob||!blob.size)throw Error('音乐文件不可用')
  if(!cache.has(item.id))cache.set(item.id,URL.createObjectURL(blob))
  return cache.get(item.id)
 }
 function refreshLabels(){
  for(const el of $$('[data-act=audition]')){
   const on=el.dataset.val===previewId
   el.innerHTML=ico(on?'mute':'audio',16)+(on?'停止试听':'试听')
   el.setAttribute('aria-pressed',String(on))
  }
 }
 function halt(){
  seq++;player.pause();player.removeAttribute('src');player.load()
  playingId='';restorePrompt=false
 }
 function noteFailure(msg){
  const message=$('#musicWarn')
  if(message)message.textContent=msg
  else toast(msg)
 }
 function play(){
  const at=seq
  if(!playingId||!player.paused||document.hidden||!player.volume)return
  player.play().then(()=>{if(at===seq)restorePrompt=false}).catch(e=>{
   if(at!==seq||e.name==='AbortError')return
   if(e.name==='NotAllowedError')restorePrompt=true
   else {halt();previewId='';refreshLabels();noteFailure('此浏览器无法播放这首音乐，请换一份音频试试。')}
  })
 }
 async function sync(){
  const score=game?.campaign&&db.campaignMusic!==false?findSong('road-'+game.campaign.music):null
  const track=previewId?findSong(previewId):screen==='battle'&&!stopped?(score||Vault.active('music')):null
  const value=db.volume*db.bgmVolume*.0001
  player.volume=clamp(value,0,1)
  if(!track||track.id==='silent'){if(playingId)halt();return}
  if(!value||document.hidden){player.pause();return}
  if(playingId===track.id){if(player.hasAttribute('src'))play();return}
  halt();playingId=track.id
  const stamp=seq
  try{
   const src=await url(track)
   if(stamp!==seq)return
   player.src=src;play()
  }catch{
   if(stamp!==seq)return
   halt();previewId='';refreshLabels();noteFailure('找不到这首音乐，请从设置重新导入。')
  }
 }
 function changeScreen(){
  stopped=false;previewId='';sync()
 }
 function stopPreview(){
  if(!previewId)return
  previewId='';refreshLabels();sync()
 }
 function end(){stopped=true;sync()}
 function audition(id){
  if(!findSong(id)||id==='silent')return
  if(previewId===id){stopPreview();return}
  if(!db.volume||!db.bgmVolume){if(!$('#musicWarn'))noteFailure('当前已静音，请在设置中打开音量。');return}
  previewId=id
  refreshLabels();sync()
 }
 function options(){
  return items.filter(i=>Vault.owned(i)).map(i=>`<option value="${i.id}" ${Vault.equipped(i)?'selected':''}>${esc(i.name)}</option>`).join('')
 }
 function settings(){
  return `<label class="switchline">音乐音量<input type="range" min="0" max="100" aria-label="音乐音量" id="musicVolume" value="${db.bgmVolume}"><b id="musicVol">${db.bgmVolume}%</b></label>
  <div class="switchline trackLine"><label for="musicSelect">战斗音乐</label><select id="musicSelect">${options()}</select>${btn('导入','addTrack','','upload','sm')}</div>
  <label class="switchline">战役自动播放遭遇配乐<input id="campaignMusic" type="checkbox" ${db.campaignMusic===false?'':'checked'}></label>
  <div id="musicWarn" role="status"></div>`
 }
 function bindSettings(){
  const vol=$('#musicVolume'),list=$('#musicSelect')
  if(!vol||!list)return
  $('#campaignMusic').onchange=e=>{db.campaignMusic=e.target.checked;save();sync()}
  vol.oninput=()=>{db.bgmVolume=+vol.value;$('#musicVol').textContent=db.bgmVolume+'%';save();sync()}
  list.onchange=()=>{
   if(!Vault.equip(findSong(list.value)))list.innerHTML=options()
   $('#musicWarn').textContent=''
   trackButtons()
  }
  trackButtons()
 }
 function trackButtons(){
  const line=$('.trackLine')
  if(!line)return
  $('#musicTools')?.remove()
  const t=Vault.active('music')
  if(t&&t.id!=='silent'){
   line.insertAdjacentHTML('afterend',`<div id="musicTools"><span>${t.local?'本地曲目':'原创器乐'}　${esc(t.duration)}</span>${btn('试听','audition',t.id,'audio','sm')}${t.local?btn('移除','removeTrack',t.id,'trash','sm'):''}</div>`)
   refreshLabels()
  }
 }
 function durationOf(file){
  return new Promise((ok,fail)=>{
   const a=new Audio(),src=URL.createObjectURL(file)
   const timer=setTimeout(()=>finish(0),9000)
   function finish(length){
    clearTimeout(timer);a.onerror=a.onloadedmetadata=null;a.removeAttribute('src');a.load();URL.revokeObjectURL(src)
    if(!length||!Number.isFinite(length))fail(Error('格式无效或不支持'))
    else ok(Math.floor(length/60)+':'+num(Math.floor(length%60)))
   }
   a.preload='metadata';a.onerror=()=>finish(0);a.onloadedmetadata=()=>finish(a.duration);a.src=src
  })
 }
 function importTracks(){
  if(loading)return
  const input=document.createElement('input')
  input.type='file';input.multiple=true;input.accept='audio/*,.mp3,.ogg,.wav,.m4a,.aac,.flac'
  input.onchange=async()=>{
   if(loading||!input.files?.length)return
   loading=true
   let count=0,fail=0,last,issue=''
   try{
    for(const f of input.files){
     if(!f.size||f.size>100*1024*1024){issue='每首需在 100 MB 以内';fail++;continue}
     const name=f.name.replace(/\.[^.]+$/,'').trim().slice(0,90)||'本地音乐'
     if(db.tracks.some(t=>t.name===name&&t.size===f.size)){issue='曲目已在收藏中';fail++;continue}
     try{
      const duration=await durationOf(f),t={id:'local-'+uid(),name,size:f.size,duration}
      await fileData('put',t.id,f.slice(0,f.size,f.type||'audio/mpeg'))
      db.tracks.push(t)
      if(!save()){db.tracks.pop();await fileData('delete',t.id);throw Error()}
      last=localItem(t);items.push(last);count++
     }catch(e){fail++;issue=e.message==='格式无效或不支持'?e.message:'浏览器无法存储音频，请检查可用空间和权限'}
    }
    if(last){
     Vault.equip(last)
     if($('#musicSelect')){$('#musicSelect').innerHTML=options();trackButtons()}
     else if(screen==='vault')Vault.open('owned','music')
    }
    const msg=(count?'已导入 '+count+' 首，已选用「'+last.name+'」':'')+(fail?(count?'。':'')+fail+' 首未导入，'+issue:'')
    noteFailure(msg)
   }finally{loading=false}
  }
  input.click()
 }
 function remove(id){
  const t=findSong(id)
  if(!t?.local)return
  const opts=!!$('#musicSelect')
  stopPreview()
  agree('移除本地音乐','从此浏览器移除「'+esc(t.name)+'」？原文件会保留。',async()=>{
   const old=db.tracks
   db.tracks=old.filter(s=>s.id!==id)
   if(Vault.equipped(t))Vault.equip(findSong('silent'))
   if(!save()){db.tracks=old;return}
   items.splice(items.indexOf(t),1)
   try{await fileData('delete',id)}catch{toast('已经移出曲目列表。浏览器未能清理音频缓存。')}
   if(cache.has(id)){URL.revokeObjectURL(cache.get(id));cache.delete(id)}
   if(opts)actMap.settings()
   else if(screen==='vault')Vault.open('owned','music')
  },'移除')
 }
 Object.assign(actMap,{audition,addTrack:importTracks,removeTrack:remove})
 document.addEventListener('visibilitychange',sync)
 for(const key of ['pointerdown','keydown'])document.addEventListener(key,()=>{if(restorePrompt)play()},{capture:true})
 return {items,screen:changeScreen,sync,settings,bindSettings,stopPreview,end}
})()
