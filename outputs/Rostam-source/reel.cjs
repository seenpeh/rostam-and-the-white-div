// Record a deterministic excerpt from the same 120 Hz simulation and browser audio graph.
const fs=require('fs'),{chromium}=require('playwright')
const fps=30,secs=18
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const page=await browser.newPage()
 page.on('pageerror',e=>console.error(e));page.on('console',e=>console.log(e.text()))
 let html=fs.readFileSync('Rostam.html','utf8').replace("new AudioContext({latencyHint:'interactive'})","new OfflineAudioContext(2,32000*"+secs+",32000)").replace("if(audio.state==='suspended')audio.resume()","")
 .replace("const now=audio.currentTime,broken","const now=window.epoch,broken")
 .replace("let t=audio.currentTime,pan","let t=window.epoch,pan")
 .replace('requestAnimationFrame(frameLoop)\n\n})',`
 ${fs.readFileSync('showcase.js','utf8')}
 let tn=0,seen=0
 window.prime=async()=>{
 await samplesReady;startAudio();window.epoch=0;reset()
 track=audio.createBufferSource()
 track.buffer=await audio.decodeAudioData(await (await fetch(pulseURL)).arrayBuffer())
 routeMusic(track);track.start(0)
 }
 window.frame=(j)=>{
 for(let i=0;i<4;i++){
 window.epoch=tn/120
 demonstration()
 tick(1/120)
 if(stats.hits!==seen){
  console.log((tn/120).toFixed(2),strokes[hero.style].id,hero.ink,div.hp)
  seen=stats.hits
 }
 if(tn%2===0)score()
 tn++
 }
 render();return canvas.toDataURL('image/jpeg',.936).split(',')[1]
 }
 window.mix=async()=>{
 const out=await audio.startRendering(),l=out.getChannelData(0),r=out.getChannelData(1)
 let f=new Float32Array(l.length*2),str=''
 for(let i=0;i<l.length;i++){f[2*i]=l[i];f[2*i+1]=r[i]}
 for(let i=0;i<f.length;i+=8192)str+=String.fromCharCode(...new Uint8Array(f.buffer,i*4,Math.min(f.length-i,8192)*4))
 return btoa(str)
 };\n})`)
 fs.mkdirSync('reel',{recursive:true})
 fs.writeFileSync('reel.html',html)
 await page.addInitScript(()=>{let a=122;Math.random=()=>((a=Math.imul(a,1664525)+1013904223>>>0)/4294967296)})
 await page.goto('file://'+require('path').resolve('reel.html'))
 await page.waitForFunction(()=>window.prime!==undefined,null,{timeout:12000})
 await page.evaluate(()=>window.prime())
 for(let i=0;i<fps*secs;i++){
 let src=await page.evaluate(i=>window.frame(i),i)
 fs.writeFileSync('reel/'+i+'.jpg',Buffer.from(src,'base64'))
 }
 const audio=await page.evaluate(()=>window.mix())
 fs.writeFileSync('reel/sound.raw',Buffer.from(audio,'base64'))
 }finally{await browser.close()}
})()
