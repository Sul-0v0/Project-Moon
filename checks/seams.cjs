'use strict'
const fs=require('fs'),path=require('path')
const {PNG}=require(path.resolve(path.dirname(process.execPath),'../node_modules','playwright-core','lib','utilsBundle.js'))
for(let key of process.argv.length>2?process.argv.slice(2).filter(k=>!k.startsWith('-')):fs.readdirSync('art').filter(f=>/^\d\d[a-z]\.png$/.test(f)).map(f=>f.slice(0,3))){
 let root=path.resolve('art',key), rev=root+'-rev.png'
 const {width:w,height:h,data:a}=PNG.sync.read(fs.readFileSync(fs.existsSync(rev)?rev:root+'.png'))
 const opts=fs.existsSync(root+'.json')?JSON.parse(fs.readFileSync(root+'.json','utf8')):{}
 let col=opts.col??(w/h>1.7?8:4),row=opts.row??4
 function seams(horiz,len,count,other,lo=0,hi=other){
  let values=[0],signals=[]
  for(let i=1;i<count;i++){
   const mid=Math.round(i*len/count), tol=Math.round(len/count*.235)
   let best=0,at=mid
   for(let z=mid-tol;z<mid+tol;z++){
    let sum=0,n=0
    for(let j=lo;j<hi;j++){
      let p=(horiz?z+j*w:j+z*w)*4, d=p-(horiz?4:4*w)
      let x=Math.abs(a[p]-a[d])+Math.abs(a[p+1]-a[d+1])+Math.abs(a[p+2]-a[d+2])
      sum+=Math.min(190,x); if(x>=20)n++
    }
    let m=(sum+90*n)/(hi-lo)
    if(m>best){best=m;at=z}
   }
   values.push(at);signals.push(Math.round(best))
  }
  values.push(len); return [values,signals]
 }
 let [x,cx]=seams(true,w,col,h),[y,cy]=seams(false,h,row,w)
 if(process.argv.includes('--rows')){
   const lines=y.slice(0,-1).map((low,i)=>seams(true,w,col,h,low+5,y[i+1]-5))
   console.log(key,'rows',JSON.stringify({col,row,p:4,rows:lines.map(([x])=>x),y}),lines.map(([,n])=>n.join('/')).join(' '))
 }
 console.log(key,w,h,JSON.stringify({col,row,p:4,x,y}),'\n  edge confidence',cx.join('/'),cy.join('/'))
}
