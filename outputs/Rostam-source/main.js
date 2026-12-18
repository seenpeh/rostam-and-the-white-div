function fullscreen(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 else document.documentElement.requestFullscreen?.().catch(()=>{})
}
function chooseDevice(next){
 if(device===next)return
 held={};device=next;syncUI()
}
function press(k,rotary=false){
 startAudio()
 const shift=held.shift
 if(rotary)held.shift=true
 action(k)
 if(rotary)held.shift=shift
 startPulse();syncUI()
}
function key(e){return e.code.startsWith('Key')?e.code[3].toLowerCase():e.key.toLowerCase()}
function inMenu(){return sheet.open||['title','lost','won'].includes(mode)}
window.addEventListener('keydown',e=>{
 const k=key(e)
 if(e.metaKey||e.ctrlKey||e.altKey)return
 chooseDevice('keyboard')
 if(k==='tab')return
 if(k==='m'||k==='f'){
  e.preventDefault();if(!e.repeat)command(k==='m'?'mute':'fullscreen');return
 }
 if(k==='escape'||k==='p'){
  e.preventDefault();if(!e.repeat)command(sheet.open?'back':'pause');return
 }
 if(inMenu()){
  if(k==='h'&&!sheet.open){e.preventDefault();command('guide');return}
  if(k==='r'&&panel==='pause'){e.preventDefault();if(!e.repeat)command('restart');return}
  if(k==='r'&&!sheet.open){e.preventDefault();if(!e.repeat)press('r');return}
  if(['arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
   if(e.target.type==='range'&&['arrowleft','arrowright'].includes(k))return
   e.preventDefault();focusMove(['arrowleft','arrowup'].includes(k)?-1:1);return
  }
  if(k==='enter'||k===' '){
   if(e.repeat){e.preventDefault();return}
   if(targets().includes(e.target))return
   e.preventDefault()
   if(!sheet.open)press(k)
  }
  return
 }
 if(!['shift','a','d','w','s','j','k','l','arrowup','arrowdown','arrowleft','arrowright',' ','r','enter'].includes(k))return
 e.preventDefault();if(e.repeat)return
 held[k]=true;press(k)
})
window.addEventListener('keyup',e=>{if(device==='keyboard')delete held[key(e)]})
function suspend(){
 held={};releaseTouch()
 if(['fight','intro','transition'].includes(mode)&&!paused)command('pause')
}
window.addEventListener('blur',suspend)
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
document.addEventListener('pointerdown',e=>{
 chooseDevice(e.pointerType==='touch'||e.pointerType==='pen'?'touch':'keyboard')
 startAudio();startPulse()
},true)
canvas.addEventListener('pointerdown',e=>{
 const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height
 if(abs(x-800)<55&&y<140)command('pause')
 else if(mode==='intro')press('enter')
})

// Capture the two thumbs separately, including slides outside the controls.
const actions=[...document.querySelectorAll('[data-strike]')],stick=get('stick')
let finger=null,walking=false
function releaseTouch(){
 finger=null;walking=false;get('walk').setAttribute('aria-pressed','false')
 get('knob').style.transform=''
 if(device==='touch')held={}
 for(const b of actions)b.classList.remove('active')
}
function directions(x,y){
 const threshold=.29
 held.a=x < -threshold;held.d=x>threshold;held.w=y < -threshold;held.s=y>threshold
}
function dragStick(e){
 if(e.pointerId!==finger)return
 const rect=stick.getBoundingClientRect()
 let x=2*(e.clientX-rect.left)/rect.width-1,y=2*(e.clientY-rect.top)/rect.height-1
 const extent=max(1,hypot(x,y))
 directions(x/extent,y/extent)
 get('knob').style.transform='translate('+x/extent*66+'%,'+y/extent*66+'%)'
}
stick.onpointerdown=e=>{
 if(finger!==null)return
 finger=e.pointerId;stick.setPointerCapture(finger);dragStick(e)
}
stick.onpointermove=dragStick
stick.onlostpointercapture=stick.onpointercancel=e=>{
 if(e.pointerId===finger){finger=null;directions(0,0);get('knob').style.transform=''}
}
get('walk').onclick=()=>{
 walking=!walking;get('walk').setAttribute('aria-pressed',walking);held.shift=walking
}
for(const button of actions){
 const trigger=()=>{
  const k=button.dataset.strike
  // Walk is a speed toggle. Spin has its own touch target.
  held.shift=false;press(k==='spin'?'k':k,k==='spin');held.shift=walking
 }
 button.onpointerdown=e=>{
  e.preventDefault();button.setPointerCapture(e.pointerId);button.classList.add('active');trigger()
 }
 button.onlostpointercapture=button.onpointercancel=()=>button.classList.remove('active')
 button.onclick=e=>{if(e.detail===0)trigger()}
}

// Standard Gamepad mapping. Button edges feed the same one-slot action buffer.
let padIndex=-1,prior=[],previousX=0,previousY=0
function pollPad(){
 if(!navigator.getGamepads||document.hidden)return
 let pads
 try{pads=navigator.getGamepads()}catch{return}
 let pad=pads[padIndex]
 if(!pad){
  if(device==='pad'){suspend();chooseDevice(matchMedia('(pointer:coarse)').matches?'touch':'keyboard')}
  prior=[];previousX=previousY=0
  pad=Array.from(pads).find(p=>p&&(p.buttons.some(b=>b.pressed)||p.axes.slice(0,2).some(a=>abs(a)>.42)))
  if(!pad)return
  padIndex=pad.index
 }
 const down=pad.buttons.map(b=>b.pressed||b.value>.55)
 const edge=i=>down[i]&&!prior[i]
 const axis=(n,minus,plus)=>down[minus]?-1:down[plus]?1:abs(pad.axes[n])>.32?pad.axes[n]:0
 const x=axis(0,14,15),y=axis(1,12,13)
 const horizontal=sign(x)!==sign(previousX)&&sign(x),vertical=sign(y)!==sign(previousY)&&sign(y)
 if(down.some((b,i)=>edge(i))||horizontal||vertical){
  dualShock=/playstation|dualshock|dualsense|054c|wireless controller/i.test(pad.id)
  chooseDevice('pad')
 }
 if(device==='pad'){
  if(inMenu()){
   const current=document.activeElement
   if(edge(1)&&sheet.open||edge(9)&&paused)command('back')
   else if(edge(0)||edge(9)){
    const list=targets(),item=list.includes(current)?current:mode==='lost'&&!sheet.open&&lossAge()<retryDelay?null:list[0]
    if(item?.tagName==='A')location.assign(item.href)
    else if(item?.type==='range')focusMove(1)
    else item?.click()
   }else if(horizontal&&current.type==='range'){
    horizontal>0?current.stepUp():current.stepDown()
    current.dispatchEvent(new Event('input',{bubbles:true}))
   }else if(vertical||horizontal)focusMove(vertical||horizontal)
  }else if(edge(9))command('pause')
  else{
   directions(x,y);held.shift=!!down[6]
   held.j=down[2];held.k=down[3]||down[7];held.l=down[4];held[' ']=down[0]
   if(edge(4))press('l')
   else if(edge(0))press(' ')
   else if(edge(7))press('k',true)
   else if(edge(3))press('k')
   else if(edge(2))press('j')
  }
 }
 prior=down;previousX=x;previousY=y
}
function fitCanvas(){
 const pixels=matchMedia('(pointer:coarse)').matches?clamp(Math.round(canvas.clientWidth*devicePixelRatio/16),60,80):clamp(Math.round(canvas.clientWidth*devicePixelRatio/16),100,128)
 if(canvas.width!==pixels*16){
  canvas.width=pixels*16;canvas.height=pixels*9;ctx.setTransform(pixels/100,0,0,pixels/100,0,0)
 }
}
new ResizeObserver(fitCanvas).observe(canvas)
if(matchMedia('(pointer:coarse)').matches)device='touch'
get('icon').href=surface(96,96,()=>sun(48,48,39)).toDataURL()
options();reset(true);syncUI();fitCanvas()
// Resolve one trajectory per frame while the player reads the title.
let warmSlot=0
function warmRig(){
 if(!bendTracks.has(warmSlot))planElbows(warmSlot)
 if(++warmSlot<strokes.length)requestAnimationFrame(warmRig)
}
requestAnimationFrame(warmRig)
let last=0,accumulator=0
function frameLoop(now){
 pollPad()
 accumulator+=min(.075,(now-last)/1000);last=now
 while(accumulator>=1/120){tick(1/120);accumulator-=1/120}
 syncUI();score();render();requestAnimationFrame(frameLoop)
}
requestAnimationFrame(frameLoop)
