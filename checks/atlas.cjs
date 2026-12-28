'use strict'
// 把画师交付的像素图集按网格编码为内嵌游戏纹理。原始图集保留在 art 目录。
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules','playwright'))
const dir=path.resolve('art'),out=path.join(dir,'webp')
fs.mkdirSync(out,{recursive:true})
;(async()=>{
 const br=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--no-first-run']})
 try{
  const page=await br.newPage()
  const table=path.join(dir,'table.png'),skin=path.join(dir,'table.webp')
  if(fs.existsSync(table)&&(!fs.existsSync(skin)||fs.statSync(skin).mtimeMs<fs.statSync(table).mtimeMs)){
   await page.goto(pathToFileURL(table).href)
   const encoded=await page.evaluate(async()=>{const img=document.images[0];await img.decode();const a=document.createElement('canvas');a.width=img.naturalWidth;a.height=img.naturalHeight;a.getContext('2d').drawImage(img,0,0);return a.toDataURL('image/webp',.91).split(',')[1]})
   fs.writeFileSync(skin,Buffer.from(encoded,'base64'))
  }
  for(let file of fs.readdirSync(dir).filter(k=>/^(?:\d\d[a-z]|fix-[a-z0-9-]+)\.png$/.test(k))){
   const key=file.slice(0,-4),rev=path.join(dir,key+'-rev.png'),source=fs.existsSync(rev)?rev:path.join(dir,file),target=path.join(out,key+'.json')
   const config=path.join(dir,key+'.json')
   if(fs.existsSync(target)&&fs.statSync(target).mtimeMs>=Math.max(fs.statSync(source).mtimeMs,fs.existsSync(config)?fs.statSync(config).mtimeMs:0)&&!process.argv.includes('--force'))continue
   const map=fs.existsSync(path.join(dir,key+'.json'))?JSON.parse(fs.readFileSync(path.join(dir,key+'.json'),'utf8')):{}
   if(key.startsWith('fix-')&&!map.ids)continue
   await page.goto(pathToFileURL(source).href)
   const data=await page.evaluate(async opts=>{
    let img=document.images[0];await img.decode()
    const w=img.naturalWidth,h=img.naturalHeight
    let {x,y,p=4,col=(w/h>1.7?8:4),row=4}=opts
    x=x||Array.from({length:col+1},(_,i)=>Math.round(i*w/col))
    y=y||Array.from({length:row+1},(_,i)=>Math.round(i*h/row))
    let tile=document.createElement('canvas');tile.width=256;tile.height=256
    let g=tile.getContext('2d',{alpha:false});g.imageSmoothingQuality='high'
    let a=[]
    for(let j=0;j<y.length-1;j++){
     let line=opts.rows?.[j]||x
     for(let i=0;i<line.length-1;i++){
     g.drawImage(img,line[i]+p,y[j]+p,line[i+1]-line[i]-2*p,y[j+1]-y[j]-2*p,0,0,256,256)
     a.push(tile.toDataURL('image/webp',.86).split(',')[1])
     }
    }
    return a
   },map)
   if(map.ids){
    if(map.ids.length!==data.length)throw Error(key+' 修订编号数与图格数不一致')
    const fixed=Object.fromEntries(map.ids.map((id,i)=>[id,data[i]]).filter(([id])=>id))
    fs.writeFileSync(target,JSON.stringify(fixed))
   }else fs.writeFileSync(target,JSON.stringify(data))
   console.log(key,data.length,Math.round(fs.statSync(target).size/1024)+' KiB')
  }
 }finally{await br.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
