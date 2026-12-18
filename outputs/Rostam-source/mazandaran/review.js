// The gameplay viewer and the study use identical deterministic simulations.
let beat=0,musicTime=0,actor,frames=[],study,exposures,impactIndex
function sound(){}
const rate=120,byId=id=>document.getElementById(id),scrub=byId('scrub')
let soloMode=false,running=!matchMedia('(prefers-reduced-motion: reduce)').matches
let clock=0,lastStamp=0,painted=-1,studyPause=0
const page=surface(W,H,()=>{
 box(0,0,W,H,'#f3d59c')
 c.globalAlpha=.28;c.drawImage(scenery,0,0,W,H);c.globalAlpha=1
 box(0,0,W,H,grad(0,0,0,H,'#eed7ad38','#ffe4b6b0','#f9dcaced','#d6a77137'))
 c.globalAlpha=.7;box(0,0,W,H,paper);c.globalAlpha=1
 line(72,777,1528,777,'#98653388',2)
})
function studyTitle(x,title){
 move(x,84)
 box(-194,-35,388,64,dark)
 for(const i of [-1,1]){move(i*194,-3);rosette(0,0,28);end()}
 label(title,0,9,31,ivory,1)
 end()
}
function selectStudy(n){
 study=book.clips[n]
 const [id,title,sheet,keys]=study,clip=clips[id]
 capture(clip)
 // Sample exactly two full steps. Run speed includes the agility multiplier,
 // and each landing rounds to a whole simulation tick.
 if(id==='rostam_run_forward'){
  const first=frames.findIndex(({p})=>!p.started)
  const step=Math.ceil(rate*clip.step/(agility*clip.speed))
  if(first<0||first+2*step>frames.length)throw Error('Incomplete run cycle')
  frames=frames.slice(first,first+2*step)
 }
 impactIndex=frames.findIndex(({p})=>clip.kind?p.state==='strike'&&p.hit:!!p.ink)
 exposures=keys.map(([q,num,source=sheet])=>[q==='*'?impactIndex:Math.round(q*frames.length),num-1,source])
 if(exposures.some(([t,i,source],k)=>t<0||t>=frames.length||(k&&t<=exposures[k-1][0])||!book.sheets[source][i]))throw Error('Invalid key time: '+id)
 scrub.max=frames.length-1
 document.querySelector('h2').textContent=(id.startsWith('rostam')?'Rostam':'Div-e Sepid')+' · '+title
 document.querySelector('p').textContent=clip.properties
 byId('details').textContent=exposures.length+' poses · '+(frames.length/rate).toFixed(3)+' s'+(impactIndex<0?'':' · Impact at '+((impactIndex+1)/rate).toFixed(3)+' s')
 byId('contactBtn').hidden=impactIndex<0
 document.querySelectorAll('nav button').forEach((btn,i)=>btn.setAttribute('aria-pressed',i===n))
 clock=studyPause=lastStamp=0;drawStudy()
}
function drawStudy(){
 const tickIndex=Math.floor(clock),{p,t}=frames[tickIndex]
 tm=t;painted=tickIndex
 const [id,,sheet]=study,isR=sheet!=='boss',run=id==='rostam_run_forward'
 const key=exposures.findLastIndex(([u])=>tickIndex>=u),[,cel,source]=exposures[key]
 const [x,y,w,h,ox,oy,k]=book.sheets[source][cel]
 const size=(sheet==='boss'?1.52:sheet==='light'?1.42:sheet==='strong'?1.29:1.61)*k
 c.drawImage(page,0,0)
 if(!soloMode){
  line(800,153,800,812,'#a06b35',2);jewel(800,151,10,'#9c602e');jewel(800,812,10,'#9c602e')
  studyTitle(400,'Previous rig')
  move(isR?335:427,775,0,isR?(sheet==='stride'?.418:.329):.522)
  glow(0,0,510,43,'#472311a0')
  c.translate(0,-p.air/(isR?.223:.375))
  if(isR)drawHero(p,t);else drawDiv(p,t)
  end()
 }
 studyTitle(soloMode?800:1200,'C · Mazandaran')
 const cx=(soloMode?800:1200)+(sheet==='light'?-88:sheet==='strong'?-40:sheet==='boss'?0:-44)
 move(cx,775,0,size)
 glow(0,0,run?124:181,16,'#472311a0')
 // The floor moves under a running character at the game's stride cadence.
 if(run)for(let j=-3;j<=4;j++){
  const pos=j*87-(clock/frames.length)*174
  c.globalAlpha=clamp(1-abs(pos)/172)
  line(pos-17,7,pos+23,7,'#83482e',1.3)
  jewel(pos-22,7,2,'#83482e')
 }
 c.globalAlpha=1
 c.drawImage(sheets[source],x,y,w,h,-ox,-oy,w,h)
 end()
 c.drawImage(frame,0,0)
 scrub.value=tickIndex
 document.querySelector('output').value='Pose '+(key+1)+' / '+exposures.length+'  ·  '+((tickIndex+1)/rate).toFixed(3)+' s'
}
function playStudy(on){
 running=on;byId('toggle').textContent=on?'Pause':'Play';lastStamp=0
}
function jumpStudy(t){playStudy(false);studyPause=0;clock=t;drawStudy()}
function stepStudy(dir){
 const index=exposures.findLastIndex(([start])=>clock>=start)
 jumpStudy(exposures[(index+dir+exposures.length)%exposures.length][0])
}
function studyLoop(stamp){
 if(running){
  if(lastStamp){
   const dt=min(stamp-lastStamp,80)
   if(studyPause>0){
    studyPause-=dt
    if(studyPause<=0)clock=0
   }else{
    clock+=dt*rate*Number(byId('pace').value)/1000
    if(clock>=frames.length){
     if(study[2]==='stride')clock%=frames.length
     else{
      // A viewing pause between separate attacks, outside the timeline.
      clock=frames.length-1
      studyPause=study[0]==='deev_recoil_rotation'?660:330
     }
    }
   }
  }
  if(Math.floor(clock)!==painted)drawStudy()
  lastStamp=stamp
 }
 requestAnimationFrame(studyLoop)
}
book.clips.forEach(([,title],i)=>{
 const b=document.createElement('button');b.textContent=title;b.onclick=()=>selectStudy(i)
 document.querySelector('nav').append(b)
})
scrub.oninput=()=>jumpStudy(Number(scrub.value))
byId('toggle').onclick=()=>playStudy(!running)
byId('solo').onclick=()=>{soloMode=!soloMode;byId('solo').setAttribute('aria-pressed',soloMode);drawStudy()}
byId('prev').onclick=()=>stepStudy(-1)
byId('forward').onclick=()=>stepStudy(1)
byId('contactBtn').onclick=()=>jumpStudy(impactIndex)
document.onkeydown=e=>{
 if(e.target.matches('input,select')||e.altKey||e.metaKey||e.ctrlKey)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')stepStudy(e.key==='ArrowLeft'?-1:1)
 else if(e.code==='Space'&&!e.target.matches('button'))playStudy(!running)
 else return
 e.preventDefault()
}
playStudy(running);selectStudy(3);requestAnimationFrame(studyLoop)
