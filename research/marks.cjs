'use strict'
const {execFile}=require('child_process'),run=require('util').promisify(execFile)
const fs=require('fs'),path=require('path')
const code=fs.readFileSync(path.resolve(__dirname,'../game/hq.js'),'utf8')
const {registry,orgMarks}=Function(code.slice(code.indexOf('const registry'),code.indexOf('function stampArt'))+'\nreturn {registry,orgMarks}')()
const scope='https://limbuscompany.wiki.gg/wiki/',rows=[]
const urls=orgMarks.map((m,i)=>m?'File:'+m+'.png':i===7?'The_Library':registry[i][3])
async function verify(){
 for(let [i,s] of urls.entries()){
  if(!/^[A-Za-z0-9_:().]+$/.test(s))throw Error(s)
  const old=path.join(__dirname,'hq-links.json')
  const prev=fs.existsSync(old)&&JSON.parse(fs.readFileSync(old)).find(v=>v.url===scope+s)
  if(prev){rows.push(prev);continue}
  try{
   const url=scope+s
   const {stdout}=await run('curl.exe',['-sSL','--max-time','16','--retry','2','--retry-all-errors','--fail',url],{maxBuffer:6e6,windowsHide:true})
   let title=stdout.match(/<title>(.*?)<\/title>/)?.[1]||'Missing'
   let canonical=stdout.match(/<link rel="canonical" href="([^"]+)"/)?.[1]||url
   console.log(i,title)
   rows.push({i,url,title,canonical})
  }catch(e){console.log('未核实',s,e.stderr?.slice(0,110))}
  await new Promise(next=>setTimeout(next,390))
 }
 fs.writeFileSync(path.join(__dirname,'hq-links.json'),JSON.stringify(rows,null,2))
}
verify()
