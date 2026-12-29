'use strict'
const path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url')
const {chromium}=require(path.resolve(path.dirname(process.execPath),'../node_modules/playwright'))
const {pm:P}=require('../build.cjs'),V=P.Voyage,W=P.WarCards,F=P.ExpeditionFight,KEY='ProjectMoon.cards.v11'
const release=process.argv.includes('--release')
const url=pathToFileURL(path.resolve(__dirname,release?'../月亮计划卡牌对战.html':'preview.html')).href
const deck={...P.build([0,2,3],1,[],P.rng(124)),uid:'fixture',name:'雾港 · 钟摆行动'}
const errors=[]
async function isolated(browser,width,height,storage){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
 page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,350))})
 page.on('requestfailed',req=>console.error(req.failure()?.errorText,req.url().slice(0,120)))
 page.setDefaultTimeout(8500)
 const snap=async tag=>{
  await page.waitForTimeout(170)
  await page.screenshot({path:path.join(__dirname,'journey-'+width+'-'+tag+'.png')})
 }
 // 依据游戏动画时钟暂停，避免机器负载或截图耗时导致错过短暂的命中画面。
 const frame=async(q,tag,at=.35,after='pauseResolution')=>{
  await page.waitForFunction(([q,at])=>{
   const target=document.querySelector(q),anim=target?.getAnimations()[0]
   if(!anim||anim.effect.getComputedTiming().progress<at)return false
   const pause=document.querySelector('#resolution [data-act=pauseResolution]')
   if(!pause)return false
   if(pause.getAttribute('aria-pressed')!=='true')pause.click()
   return true
  },[q,at],{polling:'raf',timeout:15000})
  assert.equal(await page.locator('#resolution').getAttribute('data-paused'),'true')
  await snap(tag)
  await page.locator('#resolution [data-act="'+after+'"]').evaluate(el=>el.click())
 }
 const click=async(act,n)=>(await page.locator('dialog[open]').count()?page.locator('dialog[open]'):page).locator('[data-act="'+act+'"]'+(n==null?'':'[data-val="'+n+'"]')+':visible').first().click()
 const saved=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY)
 await page.addInitScript(([k,v])=>{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(v))},[KEY,{decks:[deck],current:deck.uid,volume:0,speed:0,coins:500,...storage}])
 await page.goto(url)
 return {page,frame,click,snap,saved}
}
async function run(task){
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--no-first-run','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND']})
 try{await task(browser);assert.deepEqual(errors,[])}finally{await browser.close()}
}
module.exports={P,V,W,F,deck,isolated,run,release,KEY,assert}
