const {chromium}=require('playwright'),assert=require('assert')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1280,height:800}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto('file://'+require('path').resolve('Animation-Viewer.html'))
await p.waitForSelector('nav button');await p.click('#play')
await p.fill('#filter','AI pilot')
assert.equal(await p.locator('nav button').count(),3)
for(let i=0;i<3;i++){
 await p.locator('nav button').nth(i).click()
 for(const pass of ['references','pilot','retry']){
 if(pass==='retry'&&i!==1)continue
 await p.selectOption('#pass',pass)
 for(let q of [0,.6,1])await p.evaluate(q=>{const s=document.querySelector('#seek');s.value=Math.floor(q*s.max);s.dispatchEvent(new Event('input'))},q)
 if(pass==='retry'){await p.locator('#seek').fill('96');await p.screenshot({path:'pilot-example.jpg'})}
 }
}
await p.waitForSelector('nav button');await p.click('#play')
console.log('3 comparisons',await p.evaluate(()=>new Promise(done=>{let a=[];function loop(t){a.push(t);if(a.length===121)done(120000/(t-a[0]));else requestAnimationFrame(loop)}requestAnimationFrame(loop)})),'fps')
assert.deepEqual(errors,[])
}finally{await b.close()}
})()
