function fullscreen(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 else document.documentElement.requestFullscreen?.().catch(()=>{})
}
function key(e){return e.code.startsWith('Key')?e.code[3].toLowerCase():e.key.toLowerCase()}
window.addEventListener('keydown',e=>{
 let k=key(e)
 if(!['shift','h','a','d','w','s','j','k','l','arrowup','arrowdown','arrowleft','arrowright',' ','p','escape','r','f','m','enter'].includes(k)||e.metaKey||e.ctrlKey||e.altKey)return
 e.preventDefault();if(e.repeat)return
 startAudio();held[k]=true;action(k)
})
window.addEventListener('keyup',e=>{delete held[key(e)]})
window.addEventListener('blur',()=>{held={};if(['fight','intro','transition'].includes(mode)&&!paused)action('escape')})
function point(e){
 const r=canvas.getBoundingClientRect()
 pointer={x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}
}
canvas.addEventListener('pointermove',point)
canvas.addEventListener('pointerdown',e=>{
 point(e);startAudio()
 let b=buttons.slice().reverse().find(b=>hot(b.x,b.y,b.w,b.h));if(b)action(b.key)
})
reset(true)
// Resolve one trajectory per frame while the player reads the title.
let warmSlot=0
function warmRig(){
 if(!bendTracks.has(warmSlot))planElbows(warmSlot)
 if(++warmSlot<strokes.length)requestAnimationFrame(warmRig)
}
requestAnimationFrame(warmRig)
let last=0,accumulator=0
function frameLoop(now){
 accumulator+=min(.075,(now-last)/1000);last=now
 while(accumulator>=1/120){tick(1/120);accumulator-=1/120}
 score();render();requestAnimationFrame(frameLoop)
}
requestAnimationFrame(frameLoop)
