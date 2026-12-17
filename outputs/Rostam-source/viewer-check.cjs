const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1400,height:890}})
 const errors=[]
 p.on('pageerror',e=>{console.error(e.message);errors.push(e)})
 p.on('console',msg=>{if(msg.type()==='error')console.log(msg.text())})
 await p.goto('file://'+require('path').resolve('Animation-Viewer.html'))
 await p.waitForSelector('nav button')
 console.log(await p.locator('h2').innerText())
 assert.equal(errors.length,0)
 const clipCount=await p.locator('#library button').count()
 console.log(clipCount+' files indexed')
 assert.ok(clipCount>49)
 await p.click('#play');await p.locator('#seek').fill('94')
 await p.screenshot({path:'viewer-test.jpg',quality:93})
 await p.click('#joints')
 await p.click('#zoom');await p.click('#next')
 assert.equal(await p.locator('#seek').inputValue(),'95')
 await p.screenshot({path:'viewer-joints.jpg'})
 await p.click('#zoom')
 const results=await p.evaluate(()=>{
 const vals=[]
 for(let btn of document.querySelectorAll('#library button')){
  btn.click()
  const s=document.querySelector('#seek')
  if(!document.querySelector('#file').textContent.endsWith(btn.title+'.js'))throw Error(btn.title)
  for(const n of [0,.38,.75,1]){
   s.value=Math.floor(s.max*n);s.dispatchEvent(new Event('input'))
  }
  let frames=Number(s.max)+1
  vals.push([btn.title,frames])
 }
 return vals
 })
 console.log('Frame range',Math.min(...results.map(a=>a[1])),Math.max(...results.map(a=>a[1])))
 // Verify the displayed contact image, the rig comparison and the whole
 // input route. No animation variables are exposed to the page.
 await p.click('#joints')
 for(const [route,names] of Object.entries({
  jjjj:['shoulder_cast','reverse_sweep','horizontal_swing','diagonal_swing'],
  jk:['shoulder_cast','crescent_lift'],
  jjk:['shoulder_cast','reverse_sweep','whirling_gale'],
  jjkk:['shoulder_cast','reverse_sweep','whirling_gale','mountain_fall']
 })){
  await p.selectOption('#sequence',route)
  await p.locator('#seek').fill('0')
  for(const part of names){
   await p.click('#impact')
   const file=await p.locator('#file').innerText()
   assert.ok(file.includes(part),route+' '+file+' vs '+part)
   const first=await p.locator('canvas').screenshot()
   await p.click('#raw')
   const rig=await p.locator('canvas').screenshot()
   assert.ok(!first.equals(rig),'Painted replacement '+part)
   await p.click('#raw')
  }
 }
 await p.screenshot({path:'viewer-sequence.jpg'})
 for(const id of ['rostam_combo_crescent_lift','rostam_combo_whirling_gale','rostam_combo_mountain_fall','deev_attack_ground_stomp','deev_attack_grab','deev_attack_wide_sweep']){
  await p.click('button[data-id="'+id+'"]')
  await p.click('#accent',{timeout:2500})
  assert.ok(await p.locator('#accent').evaluate(b=>b.classList.contains('active')),id)
  const first=await p.locator('canvas').screenshot()
  await p.click('#raw')
  const rig=await p.locator('canvas').screenshot()
  assert.ok(!first.equals(rig),'Second exposure '+id)
  await p.click('#raw')
 }
 console.log('All four routes, contact changes and six key poses passed')
 await p.fill('#filter','rotational')
 assert.equal(await p.locator('#library button').count(),1)
 await p.setViewportSize({width:430,height:850})
 await p.selectOption('#picker','rostam_heavy_two_handed_rotational_swing_01')
 await p.screenshot({path:'viewer-phone.jpg'})
 assert.equal(errors.length,0)
 console.log('Viewer passed')
 }finally{await b.close()}
})()
