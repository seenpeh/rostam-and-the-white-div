// The standalone build and Pages both keep the player's records on this device.
const get=id=>document.getElementById(id),sheet=get('sheet')
let panel='',recorded=-1,sessionOnly=false
function readLocal(key,fallback){
 try{return JSON.parse(localStorage.getItem('rostam.'+key))??fallback}
 catch{return fallback}
}
function saveLocal(key,value){
 try{localStorage.setItem('rostam.'+key,JSON.stringify(value))}
 catch{sessionOnly=true}
}
const saved=readLocal('options',{})
comfort.gentle=matchMedia('(prefers-reduced-motion: reduce)').matches
for(const k of Object.keys(comfort)){
 const v=saved[k]
 if(typeof v===typeof comfort[k])comfort[k]=typeof v==='number'?clamp(v,0,100):v
}
muted=saved.muted===true
let ranks=readLocal('ranks',[])
if(!Array.isArray(ranks))ranks=[]
ranks=ranks.filter(r=>r&&[r.damage,r.time,r.parries,r.breaks].every(Number.isFinite))
function saveResult(){
 if(recorded===attempts)return
 recorded=attempts
 ranks.push({total:div.max,damage:div.max-div.hp,time:Math.round(elapsed*100),parries:stats.parries,breaks:stats.breaks})
 ranks.sort((a,b)=>b.damage/(b.total||4200)-a.damage/(a.total||4200)||a.time-b.time||b.parries-a.parries)
 ranks.length=min(5,ranks.length)
 saveLocal('ranks',ranks)
}
function leaderboard(){
 get('scope').textContent=(sessionOnly?'This session':'This browser')+' · Best five runs by damage, then fastest time'
 get('empty').hidden=!!ranks.length
 const body=get('scores');body.replaceChildren()
 ranks.forEach((r,i)=>{
  const row=body.insertRow(),total=r.total||4200,win=r.damage>=total
  const time=Math.floor(r.time/6000)+':'+(r.time/100%60).toFixed(2).padStart(5,'0')
  if(win)row.className='best'
  for(const v of [i+1,win?'Victory':Math.floor(100*r.damage/total)+'% dealt',time,r.parries,r.breaks])row.insertCell().textContent=v
 })
}
function options(){
 for(const [k,v] of Object.entries(comfort)){
  const input=get(k)
  if(input.type==='range'){input.value=v;input.nextElementSibling.value=v+'%'}
  else input.checked=v
 }
 get('muteAll').checked=muted
 get('speaker').setAttribute('d',muted?'M15 9l6 6m0-6-6 6':'M15 8q4 4 0 8m3-11q7 7 0 14')
 get('speaker').closest('button').setAttribute('aria-label',muted?'Unmute':'Mute')
}
get('options').addEventListener('input',e=>{
 const el=e.target
 if(el.id==='muteAll')action('m')
 else comfort[el.id]=el.type==='range'?el.valueAsNumber:el.checked
 if(effectBus)effectBus.gain.setTargetAtTime(comfort.effectsLevel/100,audio.currentTime,.024)
 options();saveLocal('options',{...comfort,muted})
})
get('options').addEventListener('change',e=>{
 if(e.target.id==='effectsLevel')sound('block')
})
get('screenOption').hidden=document.querySelector('[data-cmd="fullscreen"]').hidden=!document.fullscreenEnabled
function instructions(){
 const pad=device==='pad',touch=device==='touch'
 const [moveKey,light,heavy,deflect,evade,spin,walk,pause]=pad?
  dualShock?['Stick / D-pad','□','△','L1','×','R2','L2','Options']:['Stick / D-pad','X','Y','LB','A','RT','LT','Menu']:
  touch?['Stick','Light','Heavy','Parry','Dodge','Spin','Walk','Ⅱ']:['WASD / Arrows','J','K','L','Space','Shift + K','Shift','Esc']
 get('hints').textContent=pad?(dualShock?'×  Select     ·     ○  Back':'A  Select     ·     B  Back'):touch?'Tap to select':'↑ ↓  Navigate     ·     Enter  Select'
 const dl=get('guideRows');dl.replaceChildren()
 for(const [key,text] of [[moveKey,'Move. '+walk+' for a measured step.'],[light,'Light attack. Chain up to four.'],[heavy,'Heavy attack. Commit for triple damage.'],[spin,'Two-handed rotational strike.'],[deflect,'Parry just before contact.'],[evade,'Dodge in the direction of movement.'],[pause,'Pause or resume.'],[light+' → '+heavy,'3.5× finisher. Two lights then heavy deal 4×. Follow with heavy for 4.5×.']]){
  const a=document.createElement('dt'),b=document.createElement('dd')
  a.textContent=key;b.textContent=text;dl.append(a,b)
 }
}
function targets(){
 return [...(sheet.open?sheet:get('stage')).querySelectorAll('button:not(:disabled),a,input')].filter(el=>el.getClientRects().length)
}
function focusMove(by){
 const list=targets(),idx=list.indexOf(document.activeElement)
 if(list.length)list[idx<0?(by>0?0:list.length-1):(idx+by+list.length)%list.length].focus()
}
function openPanel(name){
 if(panel==='sounds')stopPreview()
 panel=name;guide=name==='guide'
 const section={sounds:'soundLibrary',settings:'options',guide:'manual',board:'rankings',pause:'pauseMenu'}[name]
 for(const s of sheet.querySelectorAll('section'))s.hidden=s.id!==section
 get('heading').textContent={sounds:'Sound catalog',settings:'Settings',guide:'Combat Guide',board:'Leaderboard',pause:'Paused'}[name]
 get('back').hidden=name==='pause'
 if(name==='board')leaderboard()
 if(name==='settings')options()
 if(!sheet.open)sheet.showModal()
 targets()[0]?.focus()
}
function closePanel(){
 if(panel==='sounds')stopPreview()
 panel='';guide=false
 if(sheet.open)sheet.close()
}
function command(cmd){
 startAudio()
 if(cmd==='back'&&panel==='sounds')cmd='settings'
 if(cmd==='back'&&paused)cmd=panel==='pause'?'resume':'pause'
 switch(cmd){
 case 'sounds':case 'board':case 'guide':case 'settings':openPanel(cmd);break
 case 'pause':if(!paused)action('escape');if(paused)openPanel('pause');break
 case 'back':closePanel();break
 case 'resume':closePanel();if(paused)action('escape');break
 case 'home':
  if(mode==='lost'&&lossAge()<retryDelay)return
  closePanel();reset(true);break
 case 'restart':case 'start':
  closePanel();action(cmd==='restart'?'r':'enter');break
 case 'mute':action('m');options();saveLocal('options',{...comfort,muted});break
 case 'fullscreen':fullscreen();break
 }
 startPulse();syncUI()
}
sheet.addEventListener('cancel',e=>{e.preventDefault();command('back')})
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-cmd]')
 if(button)command(button.dataset.cmd)
})
let screenKey=''
function syncUI(){
 const active=['intro','fight','transition'].includes(mode)
 const result=mode==='lost'||mode==='won',locked=mode==='lost'&&lossAge()<retryDelay
 const key=[mode,device,dualShock,paused,locked].join()
 if(key!==screenKey){
  const changedFocus=!sheet.open&&device==='pad'&&!targets().includes(document.activeElement)
  screenKey=key
  document.body.dataset.device=device
  document.body.classList.toggle('playing',active)
  get('home').hidden=mode!=='title';get('results').hidden=!result
  get('tools').hidden=get('footer').hidden=mode!=='title'&&!result
  get('touch').hidden=device!=='touch'||!active||paused
  if(get('touch').hidden)releaseTouch()
  if(result){
   saveResult()
   get('retry').disabled=locked
   get('results').querySelector('[data-cmd=home]').disabled=locked
   get('retry').querySelector('span').textContent=mode==='won'?'Fight Again':'Try Again'
  }
  get('announce').textContent=mode==='lost'?'You lost. '+tip+(locked?'':' Try again.'):mode==='won'?'Victory':active?'Phase '+div.phase:'Rostam and the White Div'
  instructions()
  if(!sheet.open){
   if(device==='pad'&&!locked&&(changedFocus||mode==='lost'||mode==='title'))targets()[0]?.focus({preventScroll:true})
   if(active&&!paused)canvas.focus({preventScroll:true})
  }
 }
 if(!get('touch').hidden)for(const button of actions){
  button.classList.toggle('tired',hero.energy<actionCost(button.dataset.strike))
 }
}
