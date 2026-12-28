'use strict'
const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules','playwright'))
const assert=require('assert/strict')
const mode=process.argv[2]||'home',preview=!process.argv.includes('full')
if(preview){process.argv.push('--preview');require('../build.cjs').compile()}
const file=path.resolve(preview?'checks/preview.html':'月亮计划卡牌对战.html')
;(async()=>{
 const br=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking','--no-first-run']})
 try{
 let errors=[]
 const page=await br.newPage({viewport:{width:1480,height:880},locale:'zh-CN',reducedMotion:'reduce'})
 const size=async(width,height)=>{await page.setViewportSize({width,height});await page.waitForTimeout(150)}
 const snap=async name=>{await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(250);await page.screenshot({path:'checks/'+name+'.png'})}
 page.setDefaultTimeout(4500)
 page.on('pageerror',e=>{console.log(e.message,e.stack?.slice(0,300));errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,180))})
 await page.goto(pathToFileURL(file).href)
 await page.waitForSelector('.tile')
 if(mode==='home'||mode==='all'){await snap('大厅实机');await size(1280,720);await snap('home720');await size(390,844);await snap('mobile');await size(1480,880)}
 if(mode!=='home')await require('./flows.cjs')({page,br,snap,size,assert,mode,file})
 assert.deepEqual(errors,[])
 console.log('PASS',mode)
 }finally{await br.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
