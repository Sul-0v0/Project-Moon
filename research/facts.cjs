// 整理公开资料中的页面锚点、词目与小标题，供人工交叉校对。不取图片、音乐与脚本。
const fs=require('fs'), {execFile}=require('child_process'), {promisify}=require('util');
const exec=promisify(execFile);
const sites={b:'https://limbuscompany.wiki.gg/wiki/',l:'https://lobotomycorporation.miraheze.org/wiki/',r:'https://libraryofruina.wiki.gg/wiki/',g:'https://lobotomycorporation.wiki.gg/wiki/'};
function strip(s){return s.replace(/<[^>]*>/g,'').replace(/&#(x?[\da-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n.replace(/^x/,''),n.startsWith('x')?16:10))).replaceAll('&nbsp;',' ').replaceAll('&quot;','"').replaceAll('&amp;','&').replaceAll('&apos;',"'").trim().replace(/\s+/g,' ')}
async function page(item) {
 const [key,site,...tail]=item.split('|'), slug=tail.join('|');
 if(!sites[site]||!/^[a-zA-Z0-9_-]{1,30}$/.test(key))throw Error(key);
 const url=sites[site]+encodeURI(slug.replaceAll(' ','_'));
 const dest=__dirname+'/'+key+'.json';
 if(fs.existsSync(dest)&&!process.argv.includes('--refresh'))return;
 try{
   const {stdout}=await exec('curl.exe',['-sSL','--max-time','24','--retry','1','--fail',url],{maxBuffer:12e6,windowsHide:true});
   const title=strip(stdout.match(/<title[^>]*>(.*?)<\/title>/si)?.[1]||'');
   let raw=stdout.split(/<div class="mw-parser-output[^>]*>/i).at(-1).split('<!-- NewPP')[0].replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi,'');
   let links=[...new Set([...raw.matchAll(/href="\/wiki\/([^"#?]+)"/g)].map(m=>{try{return decodeURIComponent(m[1]).replaceAll('_',' ')}catch{return ''}}).filter(l=>l&&!/^(File:|Template:|Special:|Category:|Help:|MediaWiki|User:|Module:)/i.test(l)))];
   let terms=[...new Set([...raw.matchAll(/<(h[123456]|strong|b|th|summary)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map(m=>strip(m[2])).filter(t=>t&&t.length<80))];
   let names=[...new Set([...raw.matchAll(/<(?:div|span)\b[^>]*class="[^"]*(?:title|name)[^"]*"[^>]*>([^<]{2,60})</gi)].map(m=>strip(m[1])).filter(Boolean))];
   console.log(key,title,links.length,terms.length,names.length);
   if(!title||/Just a moment|Attention Required|Error 404/i.test(title))return;
   let skills=[...new Set([...raw.matchAll(/<img\b[^>]*?\balt="([^"]+)"|<div\b[^>]*?text-shadow:2px 2px 2px black;padding:0.3em[^>]*>(.*?)<\/div>/gi)].map(m=>strip(m[2]||m[1]).replace(/\.(?:png|jpg|webp|gif)$/i,'')).filter(l=>l&&l.length<80&&(!/^(S[123]|Icon|Passive|Sanity|Sin |Coin|Status|Uptie|Offense|Defense|Stagger|Affinity|HP |Speed |Rarity|Skill|Resist|File:|Link|Level|Damage|Background|Ego|Text|Type|Limbus|UI |Arrow|Category)/.test(l))))];
   let cells=[...new Set([...raw.matchAll(/<(td|li)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map(m=>strip(m[2])).filter(t=>t&&t.length<23))];
   fs.writeFileSync(dest,JSON.stringify({url,title,links,terms,names,skills,cells},null,1));
 }catch(e){console.log(key,e.stderr?.trim().slice(-150)||e.message.slice(-100))}
}
const queue=fs.readFileSync(process.argv[2]||'research/index.txt','utf8').split(/\r?\n/).filter(x=>x&&!x.startsWith('#'));
async function worker(){while(queue.length){await page(queue.shift());await new Promise(done=>setTimeout(done,1000))}}
Promise.all([worker(),worker()]);

