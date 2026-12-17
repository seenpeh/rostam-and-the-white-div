// Browser checks for motion at game speed and quarter speed and actual canvas matrices.
const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>console.error(e))
 const html=fs.readFileSync('Rostam.html','utf8').replace('requestAnimationFrame(frameLoop)\n\n})',`
 window.testGround=()=>{
 let count=0
 for(const type of ['smash','quake','leap'])for(const face of [1,-1]){
  reset();action('enter')
  hero.x=800+face*190;div.x=800-face*110;begin(type)
  for(let i=0;i<300&&!fractures.length;i++)tick(1/120)
  const origin=groundContact(div),mark=fractures[0]
  if(!mark||mark.x!==origin.x||mark.y!==origin.y)throw Error('impact '+type)
  mark.t=1;render()
  const original=c.drawImage
  let earth,scar
  c.drawImage=function(asset,x,y,...rest){
   if(asset===ground)earth=new DOMPoint(x+19+mark.x,y-595+mark.y).matrixTransform(this.getTransform())
   if(asset===mark.paint)scar=new DOMPoint(x+310,y+110).matrixTransform(this.getTransform())
   return original.call(this,asset,x,y,...rest)
  }
  for(const turn of [-291,10,317])for(const z of [1,1.078,1.33])for(const j of [0,13]){
   zoom=z;cam=800+turn;shake=j;tm+=.2;render()
   if(Math.hypot(earth.x-scar.x,earth.y-scar.y)>.001)throw Error('camera drift')
   count++
  }
  c.drawImage=original
 }
 return count
 }
 window.rehearse=async speed=>{
 let sheet=document.createElement('canvas');sheet.width=1280;sheet.height=950
 let brush=sheet.getContext('2d'),col=0,row=0
 for(const type of ['walk','run','skid','slide','roll']){
  reset();action('enter');hero.x=633;div.x=1397;div.cool=50
  held.d=type!=='skid';held.shift=type==='walk';held.w=type==='roll'
  const locomotion=type==='walk'||type==='run'
  if(!locomotion)action(' ')
  let start=performance.now(),t=0,dur=locomotion?1.24:.477
  col=0
  await new Promise(resolve=>{
   function frame(now){
    let goal=Math.min(dur,(now-start)*.001*speed)
    while(t<goal){
     if(locomotion&&t>.86)held={}
     tick(1/120);t+=1/120
    }
    render()
    if(col<6&&t>=dur*(.085+col*.16)){
     const x=800+(hero.x-800)*zoom+clamp((800-cam)*zoom,-800*(zoom-1),800*(zoom-1))*zoom
     brush.drawImage(canvas,x-218,340,436,427,col*213,row*190,212,189);col++
    }
    if(t<dur)requestAnimationFrame(frame);else resolve()
   }
   requestAnimationFrame(frame)
  })
  row++
 }
 return sheet.toDataURL('image/jpeg',.91).split(',')[1]
 }
 })`)
 fs.writeFileSync('motion.html',html)
 await p.goto('file://'+require('path').resolve('motion.html'))
 await p.waitForFunction(()=>window.rehearse!==undefined)
 assert.equal(await p.evaluate(()=>testGround()),108)
 console.log('108 camera placements passed')
 for(const speed of [1,.25]){
  const s=await p.evaluate(v=>rehearse(v),speed)
  fs.writeFileSync('motion-'+speed+'.jpg',Buffer.from(s,'base64'))
  console.log(speed+'x done')
 }
 }finally{await b.close()}
})()
