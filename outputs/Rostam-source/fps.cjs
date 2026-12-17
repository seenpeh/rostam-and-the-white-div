const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const page=await browser.newPage({viewport:{width:1440,height:810}})
 page.on('pageerror',e=>console.log('error',String(e)))
 await page.goto('file://'+require('path').resolve('Rostam.html'))
 await page.waitForSelector('#loading',{state:'detached'})
 await page.keyboard.press('Enter')
 await page.waitForTimeout(1970)
 await page.evaluate(()=>{window.samples=[];function frame(t){samples.push(t);requestAnimationFrame(frame)}requestAnimationFrame(frame)})
 await page.keyboard.down('d');await page.waitForTimeout(670);await page.keyboard.up('d')
 for(let i=0;i<5;i++)for(let k of ['j','j','k','l','Space']){await page.keyboard.press(k);await page.waitForTimeout(k==='k'?671:351)}
 console.log(await page.evaluate(()=>{let a=samples,dt=a.slice(1).map((v,i)=>v-a[i]).sort((a,b)=>a-b);return {n:dt.length,fps:dt.length*1000/(a.at(-1)-a[0]),p95:dt[Math.floor(dt.length*.95)],worst:dt.at(-1)}}))
 }finally{await browser.close()}
})()
