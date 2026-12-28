'use strict'
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{pathToFileURL}=require('url')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules','playwright'))
const file=path.resolve(__dirname,'gallery.html')
;(async()=>{
 const br=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--no-first-run']})
 try{
  const page=await br.newPage({viewport:{width:1440,height:880},locale:'zh-CN',reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message));await page.goto(pathToFileURL(file).href)
  const trace=[]
  for(let width of [158,212,273,340]){
   const stat=await page.evaluate(async w=>{
    await document.fonts.ready
    dev.setPage('album')
    dev.app.style.cssText='width:100%;padding:0;height:auto;min-height:0;align-content:start;grid-auto-rows:max-content;display:grid;grid-template-columns:repeat(4,'+w+'px);align-items:stretch;gap:12px'
    let overlaps=[],name=[],badge=[],prices=[],img=[],more=[],maxRatio=0
    for(let j=0;j<PM.all.length;j+=56){
     dev.app.innerHTML=PM.all.slice(j,j+56).map(c=>dev.cardFace(c,{action:'inspect'})).join('')
     await Promise.all(Array.from(dev.app.querySelectorAll('img'),im=>im.decode()))
     const box=x=>x.getBoundingClientRect()
     for(let leaf of dev.app.querySelectorAll('article')){
      let $=sel=>leaf.querySelector(sel)
      const title=$('.cardName'),cost=$('.paySquare'),grade=$('.grade'),copy=$('.printedRules'),pic=$('.printArt>img'),keys=$('.printedKeys')
      const id=leaf.dataset.card,c=PM.cards[id]
      if(c.unit&&box(title).bottom>box(pic).top+1)name.push([id,c.name])
      if(box(grade).bottom>box(leaf).bottom+1||box(grade).width<10||Math.abs((box(grade).left+box(grade).right)/2-(box(leaf).left+box(leaf).right)/2)>3)badge.push(id)
      if(c.unit&&(box(title).left<box(cost).right-1||box(cost).bottom>box(pic).top+1))prices.push(id)
      if(c.unit&&Math.abs(box(pic).height-box(pic).width)>1.5||!pic.complete||!pic.naturalWidth)img.push(id)
      if([...copy.children].some(k=>box(k).bottom>box(grade).top+1)||title.scrollWidth>title.clientWidth+1)overlaps.push([id,c.name])
      if(copy.scrollHeight>copy.clientHeight+1)more.push([id,copy.scrollHeight-copy.clientHeight])
      maxRatio=Math.max(maxRatio,box(leaf).height/w)
     }
    }
    return {width:w,cards:PM.all.length,maxRatio,overlaps,name,badge,prices,img,more}
   },width)
   trace.push(stat)
   console.log(width,stat.cards,stat.maxRatio.toFixed(2),Object.entries(stat).filter(([k,a])=>a.length).map(([k,a])=>k+':'+a.length+' '+JSON.stringify(a.slice(0,4))).join('|'))
  }
  fs.writeFileSync('checks/typeset.json',JSON.stringify(trace))
  assert.deepEqual(errors,[])
  for(let s of trace)for(let key of ['overlaps','name','prices','badge','img','more'])assert.equal(s[key].length,0,key+' '+s.width)
 }finally{await br.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
