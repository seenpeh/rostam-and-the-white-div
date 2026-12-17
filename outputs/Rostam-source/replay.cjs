const {chromium}=require('playwright')
const fs=require('fs'),assert=require('assert')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const page=await browser.newPage({viewport:{width:1440,height:810}})
 let errors=[],net=[]
 page.on('request',req=>{if(/^https?:/.test(req.url()))net.push(req.url())})
 page.on('pageerror',e=>{console.log('error',String(e));errors.push(e)})
 await page.addInitScript(()=>{
 let t=1,frame
 window.requestAnimationFrame=f=>{frame=f}
 window.next=(ms)=>{t+=ms;frame(t)}
 })
 let source=fs.readFileSync('Rostam.html','utf8')
 source=source.replace('requestAnimationFrame(frameLoop)\n\n})',`requestAnimationFrame(frameLoop)
 window.read=()=>({hero,div,mode,mt,elapsed,paused,stats,muted,wait:div.kind?contact(div):9,guide,decoded:!!bankBuffer,night,crimson,trackTime:track?.currentTime})
 ${fs.readFileSync('strategy.js','utf8')}
 window.keys=decide;window.ai={cool:0}
 })`)
 fs.writeFileSync('qa.html',source)
 await page.goto('file://'+require('path').resolve('qa.html'))
 await page.waitForFunction(()=>!!window.read&&read().decoded,null,{timeout:8000,polling:100})
 const snap=async k=>page.screenshot({path:'qa-'+k+'.jpg',quality:94})
 let step=async n=>page.evaluate(n=>{while(n>0){next(Math.min(50,n));n-=50}return read()},n)
 const key=k=>page.keyboard.press(k)
 await step(500);await snap('cover')
 await page.click('[data-cmd=guide]');assert((await step(180)).guide);await snap('guide');await key('Escape');await page.focus('canvas')
 await step(50);await key('m');await key('Enter')
 await step(1000);await key('Escape');let before=await step(50);let after=await step(800)
 assert(before.paused&&before.mt===after.mt)
 await key('Enter');await step(1020)
 await page.keyboard.down('Shift');await page.keyboard.press('k');await page.keyboard.up('Shift')
 const swing=await step(170)
 assert.equal(swing.hero.style,6);assert.equal(swing.hero.dur,1.3)
 assert.equal(swing.hero.pose[10],1)
 await step(430);await snap('rotation')
 await step(43000);await step(10);await snap('loss')
 assert((await step(500)).mode==='lost')
 for(let shortcut of ['r','Enter','Space'])await key(shortcut)
 const retry=await page.locator("#retry").boundingBox();await page.mouse.click(retry.x+retry.width/2,retry.y+retry.height/2)
 assert((await step(30)).mode==='lost');assert(await page.isDisabled('#retry'))
 await page.waitForTimeout(10100);await step(30);assert(await page.isEnabled('#retry'));await key('Enter')
 assert((await step(30)).mode==='intro')
 await step(2000);await key('ArrowUp');await key('r');await key('Enter')
 let saved={}
 for(let j=0;j<190;j++){
 const res=await page.evaluate(()=>{
 function k(x,on=true){dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{key:x,code:x===' '?'Space':'Key'+x.toUpperCase()}))}
 for(let i=0;i<20;i++){
  const {x,key}=keys(read(),'mixed',Math.random,ai,1)
  k('a',x===-1);k('d',x===1);if(key){k(key);k(key,false)}
  next(50);ai.cool-=.05
 }
 let {hero:h,div:d,mode,mt,stats}=read()
 return {mode,mt,phase:d.phase,h:h.hp,d:d.hp,stats,hState:h.state,state:d.state}
 })
 let k=res.mode+res.phase
 if(res.mode==='fight')k+=res.state
 if(res.mode==='finish')k+=Math.floor(res.mt)
 if(!saved[k]){console.log(j,k,res.h,res.d,JSON.stringify(res.stats));saved[k]=1;await snap(k)}
 if(res.mode==='lost'||res.mode==='won'){assert(res.mode==='won');break}
 }
 assert(saved.won3);assert((await step(2500)).trackTime>0);await key('r');assert((await step(500)).mode==='intro')
 assert.equal(errors.length,0);assert.equal(net.length,0);console.log('All checks passed')
 }finally{await browser.close()}
})()
