// Browser integration checks. Inject a virtual controller and a fixed-step clock
// into a test copy without adding test hooks to the published page.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('Rostam.html','utf8').replace('requestAnimationFrame(frameLoop)\n\n})',`
 window.step=(n=1)=>{
  pollPad()
  for(let i=0;i<n;i++)tick(1/120)
  syncUI();score();render()
  return {mode,device,paused,panel,night,tension,x:hero.x,state:hero.state,style:hero.style,
    focus:document.activeElement.dataset.cmd||document.activeElement.id,energy:hero.energy,
    music:musicGain?.gain.value,hp:hero.hp}
 }
 window.prepare=(energy=100)=>{reset();hero.energy=energy;action('enter');div.cool=60;hero.x=500;div.x=1250;step()}
 window.lose=()=>{harm(100,-1,'jab');step(420)}
 window.phase=(p)=>{div.phase=p;div.hp=div.max*(p===1?.74:p===2?.35:.25);return step(480)}
 window.stun=()=>{parryPosture(100);step()}
 window.finish=()=>{div.hp=0;resolvePhase();step(600)}
 window.step()
 })`)
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 const errors=[]
 try{
 for(const mobile of [false,true]){
  const p=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile})
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('https://test.invalid/',r=>r.fulfill({contentType:'text/html',body:html}))
  await p.addInitScript(()=>{
   window.virtual={index:0,id:'Xbox Controller',mapping:'standard',buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,0]}
   navigator.getGamepads=()=>window.connected?[virtual]:[]
  })
  async function open(){
   await p.goto('https://test.invalid/');await p.waitForFunction(()=>typeof window.step==='function')
  }
  const advance=n=>p.evaluate(n=>step(n),n)
  await open()
  if(!mobile){
   await p.click('[data-cmd=settings]')
   await p.locator('#music').press('ArrowLeft')
   await p.check('#gentle');await p.click('#back')
   await open()
   assert.equal(await p.inputValue('#music'),'95')
   assert(await p.isChecked('#gentle'))
   await p.click('[data-cmd=settings]');await p.locator('#music').press('ArrowRight')
   await p.click('#back')
   const pad=(keys=[],x=0,y=0,n=1)=>p.evaluate(({keys,x,y,n})=>{
    window.connected=true;virtual.axes=[x,y];virtual.buttons.forEach((b,i)=>b.pressed=keys.includes(i));return step(n)
   },{keys,x,y,n})
   async function tap(i){await pad([i]);return pad()}
   assert.equal((await tap(13)).focus,'board')
   assert.equal((await tap(0)).panel,'board')
   await tap(1);await tap(13);assert.equal((await tap(0)).panel,'settings')
   await tap(14);assert.equal(await p.inputValue('#music'),'95')
   await tap(15);await tap(1)
   await tap(12);await tap(12);assert.equal((await tap(0)).mode,'intro')
   assert.equal((await tap(0)).mode,'fight')
   await p.evaluate(()=>prepare())
   const moved=await pad([],1,0,45)
   assert(moved.x>620&&moved.device==='pad')
   assert.equal((await tap(2)).style,0);assert.equal((await tap(4)).state,'parry')
   for(const [i,name,slot] of [[3,'attack',true],[7,'idle'],[0,'dodge']]){
    await p.evaluate(()=>prepare())
    const z=await tap(i);assert.equal(z.state,name)
    if(slot)assert([3,4,5,6].includes(z.style))
   }
   assert((await tap(9)).paused);assert(!(await tap(9)).paused)
   await p.evaluate(()=>window.connected=false)
   assert((await advance()).paused)
   await p.keyboard.press('Escape');await p.keyboard.press('j')
   assert.equal((await advance()).device,'keyboard')
   await p.evaluate(()=>prepare(26))
   await p.keyboard.press('Shift+k')
   assert.equal((await advance()).style,4,'Shift does not force a rotational swing')
   await p.evaluate(()=>prepare())
   const one=await p.evaluate(()=>phase(1)),two=await p.evaluate(()=>phase(2))
   assert(one.tension>0&&two.tension>one.tension&&two.tension<=1)
   await p.evaluate(()=>phase(3));await p.waitForTimeout(900)
   assert(Math.abs((await advance()).music-.148)<.002)
   await p.evaluate(()=>stun());await p.waitForTimeout(620)
   assert((await advance()).music<.12)
   await advance(480);await p.waitForTimeout(600)
   assert(Math.abs((await advance()).music-.148)<.002)
   await p.evaluate(()=>finish());assert.equal((await advance()).mode,'won')
   await p.click('#results [data-cmd=board]')
   assert((await p.innerText('#scores')).includes('Victory'))
   await p.click('#back');await p.click('#retry');await p.evaluate(()=>lose())
   assert(await p.isDisabled('#retry'));await p.click('#results [data-cmd=board]')
   assert.equal(await p.locator('#scores tr').count(),2)
   await open();await p.click('#home [data-cmd=board]');assert.equal(await p.locator('#scores tr').count(),2)
   console.log('Controller navigation, combat, disconnection, keyboard switch, settings, phase mix and local ranking passed')
  }else{
   await p.tap('#home [data-cmd=start]');await p.tap('canvas')
   assert.equal((await advance()).mode,'fight')
   await p.evaluate(()=>prepare())
   const cdp=await p.context().newCDPSession(p)
   const center=async s=>{const b=await p.locator(s).boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2}}
   const a=await center('#stick'),b=await center('[data-strike=j]')
   a.id=1;b.id=2
   const touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
   await touch('touchStart',a);a.x+=47;await touch('touchMove',a)
   assert((await advance(42)).x>615)
   await touch('touchStart',a,b);assert.equal((await advance()).state,'attack');await touch('touchEnd')
   await p.tap('[data-strike=l]');assert.equal((await advance()).state,'parry')
   assert.equal(await p.locator('#spin').count(),0)
   for(const [selector,name,slot] of [['#heavy','attack',true],['[data-strike=" "]','dodge']]){
    await p.evaluate(()=>prepare());await p.tap(selector)
    const z=await advance();assert.equal(z.state,name)
    if(slot)assert([3,4,5,6].includes(z.style))
   }
   await p.tap('#pause');assert((await advance()).paused)
   await p.tap('[data-cmd=resume]');assert(!(await advance()).paused)
   for(const [width,height] of [[390,844],[667,375],[844,390],[1024,768]]){
    await p.setViewportSize({width,height});await p.waitForTimeout(100)
    const rect=await p.locator('canvas').boundingBox()
    for(const sel of ['#left','#right','#pause']){
     const el=await p.locator(sel).boundingBox()
     assert(el.x>=0&&el.x+el.width<=width+1&&el.y>=0&&el.y+el.height<=height+1,sel+' outside '+width)
     assert(el.x>=rect.x+rect.width||el.x+el.width<=rect.x||el.y+el.height<=rect.y||el.y>=rect.y+rect.height,sel+' overlapping '+width)
    }
   }
   console.log('Mobile movement, simultaneous taps, actions, pause, rotation and clearance passed')
  }
  await p.close()
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
