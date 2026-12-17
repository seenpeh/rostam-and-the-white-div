const fs=require('fs')
function strikeFiles(accents=false){
 const src=require('./animation-pack.cjs')()
 const clips=Function('const tau=Math.PI*2;\n'+src+'\nreturn clips')()
 const paths=Object.fromEntries([...src.matchAll(/^\/\/ (animations\/.*\/([a-z0-9_]+))\.js$/gm)].map(m=>[m[2],m[1]]))
 if(accents)return Object.values(clips).filter(v=>v.accent).sort((a,b)=>a.accent.index-b.accent.index).map((v,i)=>{
  if(v.accent.index!==i)throw Error('Check accent '+v.id)
  return paths[v.id]+'/'+v.accent.name+'.webp'
 })
 return Object.values(clips).filter(v=>v.slot!=null).sort((a,b)=>a.slot-b.slot).map((v,i)=>{
  if(v.slot!==i||!Number.isInteger(v.inkTick))throw Error('Check registration '+v.id)
  return paths[v.id]+'/contact.webp'
 })
}
function celData(){
 return strikeFiles().concat(strikeFiles(true)).map(file=>'data:image/webp;base64,'+fs.readFileSync(file).toString('base64'))
}
module.exports={strikeFiles,celData}
