'use strict'
const fs=require('fs'),path=require('path'),{execFile}=require('child_process'),run=require('util').promisify(execFile)
const q=process.argv.slice(2).filter(k=>/^[a-zA-Z0-9]{1,16}$/.test(k))
fs.mkdirSync(path.resolve(__dirname,'looks'),{recursive:true})
async function next(){
 while(q.length){
  const key=q.shift(),out=path.resolve(__dirname,'looks',key+'.txt')
  if(fs.existsSync(out))continue
  const src=path.resolve(__dirname,key+'.json')
  if(!fs.existsSync(src))continue
  const {url}=JSON.parse(fs.readFileSync(src))
  if(!/^https:\/\/(?:lobotomycorporation\.miraheze\.org|(?:limbuscompany|libraryofruina|lobotomycorporation)\.wiki\.gg)\/wiki\//.test(url))continue
  try{
   const {stdout}=await run('curl.exe',['-sSL','--max-time','21','--retry','1','--fail',url],{maxBuffer:16e6,windowsHide:true})
   let text=stdout.split(/<div class="mw-parser-output[^>]*>/i).at(-1).split('<!-- NewPP')[0].replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi,'')
   const lines=[...text.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(m=>m[1].replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replaceAll('&#39;',"'").replace(/\s+/g,' ').trim()).filter(t=>/wear\b|clothes|armband|shoulder bands|robe|uniform|appearance|attire|outfit|weapons?|armor|armour|colou?r|helmet|cloak|masks?|suits?|white shirt|black jacket|monitors|screen|architecture|facility|backdrop|background|enkephalin|uniforms|外观|服饰|袖章|防具|武器/i.test(t))
   fs.writeFileSync(out,lines.slice(0,16).map(s=>s.slice(0,550)).join('\n'))
   console.log(key,lines.length)
  }catch(e){console.log(key,e.stderr?.slice(0,80))}
  await new Promise(done=>setTimeout(done,800))
 }
}
Promise.all([next(),next()])
