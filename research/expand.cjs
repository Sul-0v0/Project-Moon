const fs=require('fs')
const out=[],ref=k=>JSON.parse(fs.readFileSync('research/'+k+'.json','utf8'));
for(const k of ['K','T','H','R','W','N','F','LM','WH']) {
 let j=0
 for(const l of ref(k).links.slice(22,100)){
 if(l.includes('/')||l.startsWith('District ')||!(/ Corp\. (L\d|Class \d|4th Pack|Gro|Mittel|Klein|E.G.O|Security|Collectors|Inquisition|Service des)|Heishou Pack|Branch K-02|Tearful Thing|Hohenheim|Grand Magasin|The (Thumb|Index|Ring|Middle|Pinky)$|of La Manchaland |Wuthering Heights .*|Edgar Family|Wild Hunt |The Time Ripper|The House of Spiders: The Pinky/.test(l)))continue
 if(!out.some(x=>x.endsWith('|'+l)))out.push(k+(++j)+'|b|'+l)
 }
}
for(let s of ['K Corp. Checkpoint Security','K Corp. Excision Staff','Technology Liberation Alliance','Helapoiesis','K Corp. Class 3 Excision Staff Hong Lu','K Corp. Security','T Corp. Time Collections Agency','T Corp. Class 3 Collection Staff','T Corp. Class 2 Collection Staff','T Corp. Class 3 VDCU Staff','The Wild Hunt','Edgar Family','Edgar Family Butler Ishmael','Edgar Family Chief Butler Ryōshū','The One Who Grips Faust','LCB','LCCB','LCCA','LCE','LCD','LCA','Mephistopheles','Dante\'s Notes','WARP Train','Wayfarer Company','P Corp.','J Corp.','U Corp.','D Corp.','S Corp.','The Head','Wings','The Middle Little Brother Sinclair','LCB Sinner Yi Sang','LCB Sinner Ishmael','Rosespanner Workshop','Yurodiviye','League of Nine Littérateurs','District 20 Yurodiviye Hong Lu','Time Moratorium','Time Ripper','List of Enemies','List of Identities','List of Abnormalities','Canto IV: The Unchanging'])if(!out.some(x=>x.endsWith('|'+s)))out.push('e'+out.length+'|b|'+s)
for(let s of ['R Corp. Ⅱ','R Corp./Reception 2','WARP Cleanup Crew','The Library','Floors','Floor of History','Floor of Natural Sciences','Floor of General Works','The Thumb','The Index','Urban Nightmare','Smoke War','The City','Workshops'])out.push('r'+out.length+'|r|'+s)
fs.writeFileSync('research/more.txt',out.join('\n'))
