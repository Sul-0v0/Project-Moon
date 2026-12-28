const fs=require('fs'),path=require('path')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules','playwright'))
;(async()=>{
 const br=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--no-first-run']})
 try{
 const page=await br.newPage({viewport:{width:1390,height:660},locale:'zh-CN'})
 await page.setContent('<style>*{margin:0}body{background:#0e0d0e;display:grid;grid-template-columns:439px 726px 173px;grid-template-rows:312px 312px;gap:10px;padding:13px}img{object-fit:cover;width:100%;height:100%;outline:1px solid #b69559;image-rendering:pixelated}#a{grid-area:1/1}#b{grid-area:2/1}#c{grid-area:1/2/3/3}#d{grid-area:1/3/3/4}</style><img id="a"><img id="b"><img id="c"><img id="d">')
 const {core}=require('../build.cjs')
 const vals=await page.evaluate(core+'\nconst {rng}=PM;\n'+['art','mural'].map(k=>fs.readFileSync('game/'+k+'.js','utf8')).join('\n')+"\n;[bookArt('decks'),bookArt('rules'),drawDuel(),linkArt()]")
 await page.evaluate(async v=>{await Promise.all([...document.images].map((image,i)=>{image.src=v[i];return image.decode()}))},vals)
 await page.screenshot({path:'checks/大厅像素插画.png'})
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
