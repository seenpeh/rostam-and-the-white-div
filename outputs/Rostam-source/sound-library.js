// Local overrides leave the bundled bank and soundtrack intact.
const soundFiles=new Map(), soundRows=new Map()
const soundPicker=get('soundPicker'),restoreSounds=get('restoreSounds'),soundNote=get('soundNote')
const soundGroups={
 'Music & atmosphere':{score:'The Persian Pulse',heartbeat:'Phase III heartbeat'},
 'Rostam':{breath:'Breathing',gasp:'Exhaustion',shout:'Battle cry',drive:'Driving strike',bark:'Short cry',effort:'Effort',exert:'Light swing I',exert2:'Light swing II',heave:'Heavy swing I',heave2:'Heavy swing II',victory:'Victory',pain:'Pain',grunt:'Grunt'},
 'White Div':{attackGrunt:'Attack grunt',stompRoar:'Stomp roar',snarl:'Snarl',roar:'Roar',growl:'Growl',painDiv:'Pain',inhale:'Inhale',huff:'Heavy breathing'},
 'Combat':{swish:'Light swing',heavy:'Heavy swing',claw:'Claws',parry:'Parry',block:'Block',break:'Posture break',crush:'Crushing blow',hit:'Hit',smash:'Ground smash'},
 'Movement & materials':{step:'Rostam’s step',tread:'Div’s step',stone:'Stone',leather:'Leather',jingle:'Armor',dash:'Dodge',sand:'Sand',drag:'Drag'},
 'Musical accents':{bell:'Bell',oud:'Oud I',oud2:'Oud II',bass:'Bass',ney:'Ney',bow:'Bowed strings',korna:'Korna',santur:'Santur',santurHigh:'High santur',daf:'Daf',rim:'Rim',tom:'Tom',tak:'Tak'}
}
let soundDB,preview,pickedSound,busy=true
function soundtrackURL(){return soundFiles.get('score')?.url||pulseURL}
function updateSounds(){
 restoreSounds.disabled=busy||!soundFiles.size
 for(const [id,row] of soundRows){
  const item=soundFiles.get(id)
  row.detail.textContent=item?.name||('Original · '+(id==='score'?'loop':id==='heartbeat'?'0.45 s':bank.samples[id][1].toFixed(2)+' s'))
  row.detail.title=row.detail.textContent
  row.reset.disabled=busy||!item
  row.replace.disabled=row.play.disabled=busy
 }
}
function stopPreview(){
 if(!preview)return
 preview.button.textContent='Play'
 preview.button.setAttribute('aria-label',preview.button.getAttribute('aria-label').replace(/^Stop /,'Play '))
 preview.stop()
 preview=null
}
function listen(id,button){
 const again=preview?.button===button
 stopPreview()
 if(again)return
 startAudio()
 if(muted||!audio){soundNote.textContent='Enable audio in Settings to preview.';return}
 soundNote.textContent=''
 if(id==='heartbeat'&&!soundFiles.has(id)){
  thud(audio.currentTime,.87,65,.224)
  thud(audio.currentTime+.155,.56,79,.19)
  return
 }
 const source=id==='score'?new Audio(soundtrackURL()):audio.createBufferSource()
 const current=preview={button,stop:()=>id==='score'?source.pause():source.stop()}
 button.textContent='Stop'
 button.setAttribute('aria-label',button.getAttribute('aria-label').replace(/^Play /,'Stop '))
 source.onended=()=>{if(preview===current)stopPreview()}
 if(id==='score'){
  source.volume=.45
  source.play().catch(()=>{if(preview===current){stopPreview();soundNote.textContent='Cannot play this track.'}})
 }else{
  const buffer=soundFiles.get(id)?.buffer
  source.buffer=buffer||bankBuffer
  source.connect(master)
  if(buffer)source.start()
  else source.start(0,...bank.samples[id])
 }
}
async function prepareSound(id,file){
 if(id==='score'){
  const url=URL.createObjectURL(file),probe=new Audio()
  try{
   await new Promise((resolve,reject)=>{probe.oncanplay=resolve;probe.onerror=reject;probe.src=url})
   return {name:file.name,url}
  }catch(e){URL.revokeObjectURL(url);throw e}
 }
 const buffer=await new OfflineAudioContext(2,1,32000).decodeAudioData(await file.arrayBuffer())
 return {name:file.name,buffer}
}
function applySound(id,item){
 const old=soundFiles.get(id)
 if(item)soundFiles.set(id,item)
 else soundFiles.delete(id)
 if(id==='score'&&track){
  track.src=soundtrackURL()
  startPulse()
 }
 if(old?.url)URL.revokeObjectURL(old.url)
}
async function changeSound(id,file){
 stopPreview()
 busy=true;updateSounds()
 soundNote.textContent=file?'Checking audio…':'Restoring originals…'
 try{
  const item=file?await prepareSound(id,file):null
  if(id)applySound(id,item)
  else for(const key of soundFiles.keys())applySound(key,null)
  soundNote.textContent=file?'Replacement applied.':'Original audio restored.'
  try{
   await new Promise((resolve,reject)=>{
    const tx=soundDB.transaction('files','readwrite'),store=tx.objectStore('files')
    tx.oncomplete=resolve;tx.onabort=reject
    if(file)store.put(file,id)
    else if(id)store.delete(id)
    else store.clear()
   })
  }catch{soundNote.textContent='Changed for this session only. Browser storage unavailable.'}
 }catch{soundNote.textContent='Cannot read this audio. Try MP3 or WAV. Previous sound kept.'}
 finally{busy=false;updateSounds()}
}
for(const [group,entries] of Object.entries(soundGroups)){
 const heading=document.createElement('h3')
 heading.textContent=group;get('soundRows').append(heading)
 for(const [id,label] of Object.entries(entries)){
  const row=document.createElement('div')
  row.className='soundRow';row.dataset.sound=id
  row.innerHTML='<span><small></small></span><button>Play</button><button>Replace</button><button>Reset</button>'
  row.firstChild.prepend(label)
  const [play,replace,reset]=row.querySelectorAll('button')
  for(const btn of [play,replace,reset])btn.setAttribute('aria-label',btn.textContent+' '+group+' '+label)
  play.onclick=()=>listen(id,play)
  replace.onclick=()=>{stopPreview();pickedSound=id;soundPicker.value='';soundPicker.click()}
  reset.onclick=()=>changeSound(id)
  soundRows.set(id,{detail:row.querySelector('small'),play,replace,reset})
  get('soundRows').append(row)
 }
}
soundPicker.onchange=()=>{if(soundPicker.files.length)changeSound(pickedSound,soundPicker.files[0])}
restoreSounds.onclick=()=>{if(confirm('Remove all audio replacements and restore the original sounds?'))changeSound()}
updateSounds()
;(async()=>{
 try{
  soundDB=await new Promise((resolve,reject)=>{
   const req=indexedDB.open('rostam-sound-library',1)
   req.onupgradeneeded=()=>req.result.createObjectStore('files')
   req.onsuccess=()=>resolve(req.result);req.onerror=reject
  })
  const store=soundDB.transaction('files').objectStore('files')
  await Promise.all([...soundRows.keys()].map(async id=>{
   const file=await new Promise((resolve,reject)=>{
    const req=store.get(id)
    req.onsuccess=()=>resolve(req.result);req.onerror=reject
   })
   if(file)applySound(id,await prepareSound(id,file))
  }))
 }catch{soundNote.textContent='Some saved audio could not be loaded.'}
 finally{await samplesReady;busy=false;updateSounds()}
})()
