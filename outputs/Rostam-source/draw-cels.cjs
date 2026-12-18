// Offline cel press. No raster tools, services or build-time code in the player.
const fs=require('fs'),{chromium}=require('playwright')
const get=f=>fs.readFileSync(f,'utf8')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const page=await b.newPage()
 page.on('pageerror',e=>console.error(e))
 // Regenerate historical rig references using the original source textures.
 const legacy=['hero','div','reference','turn'].map(n=>'data:image/webp;base64,'+fs.readFileSync(n+'.webp').toString('base64'))
 const game=get('Rostam.html').replace('requestAnimationFrame(frameLoop)\n\n})',`
 const art0=art[0]
 const textures=await Promise.all(${JSON.stringify(legacy)}.map(async src=>{const im=new Image;im.src=src;await im.decode();return im}))
 art.splice(0,art.length,art0,...textures)
 ${get('legacy-parts.js')}
 ${get('skin.js')}
 ${get('render-fighters.js')}
 ${get('ink-master.js')}
 window.printAccent=i=>{
  reset();action('enter');tm=0;hero.x=455;div.x=1220;div.cool=30
  const v=Object.values(clips).find(c=>c.accent?.index===i)
  const play=v.slot!=null
  if(play)previewStrike(v.slot)
  else{begin(v.kind);div.dur=v.wind}
  if(play){do tick(1/120);while(hero.state==='attack'&&hero.t*120<v.accent.tick)}
  else for(let n=0;n<Math.round(v.wind*120*v.accent.fraction);n++)tick(1/120)
  if(!accentOf(play?hero:div))throw Error('Exposure '+v.id)
  return [v.id,accentFigure(v)]
 }
 window.printContact=i=>{
  reset();action('enter');tm=0;hero.x=553;div.x=1360;div.cool=30
  previewStrike(i)
  do tick(1/120);while(hero.state==='attack'&&!hero.ink)
  if(!hero.ink||hero.style!==i)throw Error('Missing contact '+i)
  return [strokes[i].id,inkFigure(i)]
 }
 })`)
 await page.setContent(game)
 await page.waitForFunction(()=>window.printContact!=null)
 const {strikeFiles}=require('./cel-pack.cjs')
 for(const extra of [false,true]){
 const list=strikeFiles(extra)
 for(let i=0;i<list.length;i++){
  const [id,img]=await page.evaluate(([n,ex])=>ex?printAccent(n):printContact(n),[i,extra])
  const file=list[i]
  if(!file.includes('/'+id+'/'))throw Error('Unexpected order '+id)
  fs.mkdirSync(require('path').dirname(file),{recursive:true})
  fs.writeFileSync(file,Buffer.from(img,'base64'))
  console.log(i,id,fs.statSync(file).size)
 }
 }
 }finally{await b.close()}
})()
