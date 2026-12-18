const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=process.argv[2]||'file://'+require('path').resolve('Mazandaran.html')
;(async()=>{
const browser=await chromium.launch({channel:'chrome'})
try {
const p=await browser.newPage({viewport:{width:1250,height:920},reducedMotion:'reduce'})
const errors=[]; p.on('pageerror',e=>errors.push(e.message))
await p.goto(url)
await p.waitForSelector('nav button',{timeout:5000})
const b=p.locator('nav button')
assert.equal(await b.count(),6)
for(let i=0;i<6;i++){
 await b.nth(i).click()
 const info=await p.locator('#details').innerText()
 console.log(i,info)
 for(let j=0;j<parseInt(info);j++){
  assert.match(await p.locator('output').innerText(),new RegExp('Pose '+(j+1)+' /'))
  await p.keyboard.press('ArrowRight')
 }
 if(i>=2&&i<=4){await p.click('#contactBtn');assert.equal(await p.locator('#scrub').inputValue(),String([33,74,142][i-2]))}
}
await p.click('#solo');await p.click('#toggle');await p.waitForTimeout(500)
await p.setViewportSize({width:844,height:390})
assert.deepEqual(errors,[])
assert.deepEqual(await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight]),[844,390])
}finally{await browser.close()}
})()
