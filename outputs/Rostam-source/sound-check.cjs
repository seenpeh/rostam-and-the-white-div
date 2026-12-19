const {chromium}=require('playwright'),assert=require('assert');
(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage();p.setDefaultTimeout(12000)
p.on('pageerror',e=>console.error(e));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
await p.goto(process.argv[2]||'file://'+require('path').resolve('Rostam.html'),{timeout:120000})
async function open(){
await p.click('#home [data-cmd=settings]');await p.click('[data-cmd=sounds]')
await p.waitForSelector('.soundRow button:enabled');assert.equal(await p.locator('.soundRow').count(),Object.keys(require('./bank.json')).length+2)
}
await open()
for(const id of ['score','hit']){
const row=p.locator('[data-sound='+id+']')
const chooser=p.waitForEvent('filechooser');await row.locator('button').nth(1).click()
await (await chooser).setFiles('bank.mp3')
await row.getByText('bank.mp3').waitFor()
await row.locator('button').first().click()
await p.waitForTimeout(120)
}
await p.reload();await open()
assert.equal(await p.getByText('bank.mp3').count(),2)
await p.click('[data-sound=hit] button:last-child')
await p.waitForSelector('#restoreSounds:enabled')
p.once('dialog',d=>d.accept())
await p.click('#restoreSounds')
await p.waitForSelector('.soundRow button:enabled')
assert.equal(await p.getByText('bank.mp3').count(),0)
await p.setViewportSize({width:375,height:730})
assert(await p.evaluate(()=>soundRows.scrollWidth<=soundRows.clientWidth))
await p.click('#back');await p.click('#back');await p.click('#home .primary');console.log('passed')
}finally{await b.close()}
})()
