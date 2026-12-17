// Isolated playback of the game definitions. Keep one deterministic cycle
// in memory so stepping backward does not reverse or re-solve elbow bends.
let beat=0,musicTime=0
function sound(){}
const el=id=>document.getElementById(id)
const tests=PILOTDATA
for(const test of Object.values(tests))for(const name of ['references','pilot','retry']){
 if(test[name])test[name]=await Promise.all(test[name].map(async src=>{let img=new Image;img.src=src;await img.decode();return img}))
}
const rate=120
let actor,idx=0,speed=.5,playing=true,skeleton=false,large=false,dx=0,dy=0,dragView
let route='',active,frames=[],position=0,stamp=0
const startID='rostam_combo_whirling_gale'
const items=Object.keys(filenames).sort((a,b)=>{
 const order=s=>['rostam/movement','rostam/light_attacks','rostam/heavy_attacks','rostam/combo_finishers','rostam/defense','rostam/dodges','rostam/hit_reactions','rostam/recovery','deev/movement','deev/attacks/parryable','deev/attacks/unparryable','deev/posture_break','deev/hit_reactions','deev/recovery'].indexOf(filenames[s].split('/').slice(1,-1).join('/'))
 return order(a)-order(b)||(clips[a].slot??0)-(clips[b].slot??0)||a.localeCompare(b)
})
function words(s){s=s.replaceAll('_',' ');return s[0].toUpperCase()+s.slice(1)}
function pretty(id){
 const titles={rostam_light_shoulder_cast_01:'L1 · Overhead strike',rostam_light_reverse_sweep_02:'L2 · Rising sweep',rostam_light_horizontal_swing_03:'L3 · Horizontal swing',rostam_light_diagonal_swing_04:'L4 · Diagonal swing',rostam_combo_crescent_lift:'Crescent Lift',rostam_combo_whirling_gale:'Whirling Gale',rostam_combo_mountain_fall:'Mountain Fall'}
 return titles[id]||words(id.replace(/^(rostam|deev)_/,'').replace(/^(attack|heavy|light|dodge)_/,'').replace(/_0\d$/,'')).replace('Two handed','Two-handed')}
function category(id){return filenames[id].split('/').slice(1,-1).map(words).join('  ·  ')}
function listing(){
 el('library').replaceChildren()
 let prev='',count=0
 const query=el('filter').value.toLowerCase().trim()
 for(const id of items){
  const group=category(id)
  if(![id,pretty(id),group,tests[id]?'AI pilot':'',clips[id].description,clips[id].properties].join(' ').toLowerCase().includes(query))continue
  if(group!==prev){
   const head=document.createElement('h3')
   head.textContent=group;el('library').append(head);prev=group
  }
  const b=document.createElement('button')
  b.textContent=pretty(id)+(tests[id]?' · AI':'');b.title=id;b.dataset.id=id
  b.classList.toggle('active',id===active)
  b.onclick=()=>selectAnimation(id)
  el('library').append(b);count++
 }
 if(!count)el('library').innerHTML='<h3>No matching clips</h3>'
}
for(let id of items){
 const o=document.createElement('option')
 o.value=id;o.textContent=category(id)+' / '+pretty(id);el('picker').append(o)
}
function take(p){
 const copy={...p,fall:p.fall?{...p.fall}:null}
 rigCache.set(copy,p===hero?heroRig(p):deevRig(p));frames.push({p:copy,t:tm})
}
// Drive the same input buffer as a player. Keep the Div outside reach so
// the sheet displays the whole link without pauses, interruption or travel.
function captureRoute(keys){
 reset();action('enter');tm=0
 hero.x=511;div.x=1373;div.cool=30
 frames=[];let at=1
 action(keys[0])
 for(let n=0;n<608;n++){
  tick(1/rate)
  if(hero.state!=='attack')break
  take(hero)
  if(hero.ink&&at<keys.length)action(keys[at++])
 }
 if(frames.filter(f=>f.p.ink).length!==keys.length)throw Error('Broken preview chain '+keys)
}
function capture(v){
 reset();action('enter');tm=0
 const h=hero,d=div,id=v.id,isR=id.startsWith('rostam')
 actor=isR?h:d;held={};h.x=600;d.x=1396;d.cool=40
 const pose=()=>{h.pose=[...heroTarget(h,0),58].slice(0,15);d.pose=divTarget(d,0);updateSkeleton(h,d)}
 pose()
 let sec=typeof v.duration==='number'?v.duration:parseFloat(v.duration)
 const run=n=>{for(let i=0;i<Math.round(n*rate);i++){hitstop=slow=0;tick(1/rate)}}

 if(v.slot!=null){
  sec/=agility;previewStrike(v.slot)
 }else if(v.kind){
  h.x=605;d.x=916;h.inv=20;begin(v.kind);d.dur=v.wind
  sec=v.wind+v.delivery+recoveryTime(v.kind)
 }else if(v.evasion){
  sec/=agility;held.d=v.evasion!=='skid';held.w=v.evasion==='roll';action(' ')
 }else if(v.reaction!=null){
  expose('open',2)
  d.pose=divTarget(d,0);d.stagger=sec;d.reaction=v.reaction
 }else if(id.endsWith('_title_guard')){
  mode='title';pose()
 }else if(id.includes('knockdown')||id.includes('get_up')){
  if(!isR){state(d,'stun',3.18);d.t=1.3;d.pose=down.slice()}
  topple(actor,isR?-1:1)
  if(id.includes('get_up'))run(fallClips[+!isR][0].duration)
 }else switch(id){
  case 'rostam_walk_forward':case 'rostam_run_forward':case 'rostam_walk_backward':
   held.shift=id==='rostam_walk_forward'
   held.a=id==='rostam_walk_backward';held.d=!held.a
   run(.35);break
  case 'rostam_turn_and_stop':
   held.d=true;run(.48);held={};h.turn=1;break
  case 'rostam_parry_brace':action('l');break
  case 'rostam_parry_counter':
   action('l');run(.114);h.catchPose=h.pose.slice();state(h,'counter',sec);break
  case 'rostam_hit_light_recoil':case 'rostam_hit_heavy_recoil':
   h.reaction=+(id==='rostam_hit_heavy_recoil');state(h,'hurt',sec);break
  case 'rostam_defeat_collapse':mode='death';state(h,'dead',sec);break
  case 'rostam_grab_suspended':h.captureX=h.x;h.captureY=h.y;h.tether=sec;topple(h,-1,sec);break
  case 'rostam_finishing_slam':h.entry=h.pose.slice();h.x0=h.x;d.x0=d.x;mode='finish';break
  case 'rostam_phase_brace':h.phasePose=h.pose.slice();mode='transition';state(d,'roar',2.12);break
  case 'deev_pursuit_stride':state(d,'pursue');d.cool=0;d.walk=1;h.x=747;d.x=1204;break
  case 'deev_challenge_roar':state(d,'roar',sec);break
  case 'deev_guard_open':state(d,'open',sec);break
  case 'deev_posture_break_stunned':parryPosture(100);break
  case 'deev_defeat_fall':state(d,'dead',sec);mode='finish';h.entry=h.pose.slice();h.x0=h.x;d.x0=d.x;break
  case 'deev_grab_release':case 'deev_attack_recovery':
   if(id==='deev_attack_recovery')sec=casts.smash.recovery
   d.kind=id==='deev_grab_release'?'grab':'smash';d.gripped=d.kind==='grab'
   d.pose=casts[d.kind].contactPose.slice();state(d,'recover',sec);break
  case 'deev_recoil_impact':sec=.46;d.force=.92;d.bend=.63;d.recoil=1;break
  case 'deev_parried_wrist_bind':
   d.x=909;begin('sweep');run(contact(d)-.069);action('l')
   for(let i=0;i<25&&!d.bind;i++)run(1/rate)
   break
 }
 frames=[]
 for(let n=0;n<Math.round(sec*rate);n++){
  run(1/rate)
  take(actor)
 }
}
const leaf=surface(W,H,()=>{
 box(0,0,W,H,'#e8c894')
 c.globalAlpha=.33;c.drawImage(scenery,0,0,W,H);c.globalAlpha=1
 box(0,0,W,H,grad(0,0,W,0,'#f6d69c29','#eed3a3cf','#f4daacfa','#f3d7aac2','#f6d69c29'))
 glow(805,369,936,711,'#ffedc9f0')
 c.globalAlpha=.69;box(0,0,W,H,paper);c.globalAlpha=1
 line(186,807,1414,807,'#9b632e91',2)
})
function overlaySkeleton(r){
 move(r.x,r.y,r.roll)
 const segment=(a,b)=>{
  line(a.x,a.y,b.x,b.y,'#091a27',10)
  line(a.x,a.y,b.x,b.y,'#62ebda',5)
 }
 const pin=v=>oval(v.x,v.y,10,10,'#ffde91','#091d28',4)
 for(const joint of [...r.arms,...r.legs]){
  const {a,b,c:g}=joint;segment(a,b);segment(b,g);pin(a);pin(b);pin(g)
 }
 segment(r.legs[0].a,r.legs[1].a)
 segment(r.arms[0].a,r.arms[1].a)
 segment(mix3(r.arms[0].a,r.arms[1].a,.5),mix3(r.legs[0].a,r.legs[1].a,.5))
 if(r.mace){
  line(r.mace.x,r.mace.y,r.mace.tx,r.mace.ty,'#b63027',5)
  pin({x:r.mace.tx,y:r.mace.ty})
 }
 end()
}
function drawView(){
 const {p,t}=frames[idx],isR=active.startsWith('rostam')
 const r=rigCache.get(p)
 tm=t
 const tall=clips[active].slot!=null||active==='rostam_finishing_slam'
 const s=(isR?(tall?.397:.548):active==='deev_attack_leaping_slam'?.57:.711)*(large?1.63:1)
 c.drawImage(leaf,0,0)
 move((isR?745:900)+dx,805+dy+(large?274:0),0,s)
 glow(0,-4,505,48,'#542e1c88')
 c.translate(0,-p.air/(isR?.223:.375))
 const batch=tests[active],pass=el('pass').value
 if(batch&&pass!=='live'){
  const key=batch.poses.reduce((best,v,i)=>Math.abs(v.frame-idx-1)<Math.abs(batch.poses[best].frame-idx-1)?i:best,0)
  const unit=isR?.247:.317
  c.drawImage(batch[pass][key],-432/unit,-458/unit,864/unit,528/unit)
  el('description').textContent=['Anticipation','Contact','Recovery'][key]+' · Holding drawing '+(key+1)+' of 3 from frame '+batch.poses[key].frame+'. Joints show the live rig for comparison.'
 }else if(isR)drawHero(p,t,el('raw').classList.contains('active'))
 else drawDiv(p,t,el('raw').classList.contains('active'))
 if(skeleton)overlaySkeleton(r)
 end()
 c.drawImage(frame,0,0)
 el('seek').value=idx
 el('impact').classList.toggle('active',!!p.ink)
 el('accent').classList.toggle('active',!!accentOf(p))
 if(route){el('description').textContent=strokes[p.style].description;el('props').textContent=strokes[p.style].properties;el('file').textContent=filenames[strokes[p.style].id]}
 el('readout').value='Frame '+(idx+1)+' / '+frames.length+'   ·   '+((idx+1)/120).toFixed(3)+' s'
}
function setPlay(on){playing=on;el('play').textContent=on?'Pause':'Play'}
function selectAnimation(id,seq=''){
 route=seq;el('sequence').value=seq
 if(!clips[id])id=startID
 active=id
 el('pass').hidden=!!route||!tests[id]
 el('impact').hidden=clips[id].slot==null
 el('raw').hidden=clips[id].slot==null&&!clips[id].accent
 el('pass').options[3].disabled=!tests[id]?.retry
 el('pass').value='live'
 if(route)captureRoute(route);else capture(clips[id])
 el('accent').hidden=!frames.some(f=>accentOf(f.p))
 position=idx=dx=dy=0;stamp=0
 el('picker').value=id;el('name').textContent=pretty(id)
 el('group').textContent=route?'Rostam  ·  Linked strikes':category(id)
 if(route)el('name').textContent=route.toUpperCase().split('').join(' → ')
 el('description').textContent=clips[id].description
 el('props').textContent=clips[id].properties
 el('file').textContent=filenames[id]
 el('seek').max=frames.length-1
 for(const b of el('library').querySelectorAll('button'))b.classList.toggle('active',b.dataset.id===id)
 drawView()
}
function seek(n){setPlay(false);idx=clamp(n,0,frames.length-1);position=idx;drawView()}
function animatePreview(time){
 const dt=stamp?min(100,time-stamp):0;stamp=time
 if(playing){
  position=(position+dt*.12*speed)%frames.length
  let n=Math.floor(position)
  if(n!==idx){idx=n;drawView()}
 }
 requestAnimationFrame(animatePreview)
}
el('accent').onclick=()=>{
 const exposures=frames.flatMap((f,i)=>{
  const a=accentOf(f.p)
  if(!a)return []
  const e=a.tick!=null?f.p.t*120-a.tick:(ratio(f.p)-a.fraction)*f.p.dur*120
  return a.tick!=null?(f.p.prevT*120<a.tick&&e>=0?[i]:[]):e>-.5&&e<=.5?[i]:[]
 })
 if(exposures.length){el('pass').value='live';seek(exposures.find(i=>i>idx)??exposures[0])}
}
el('impact').onclick=()=>{
 el('pass').value='live'
 const next=frames.findIndex((f,i)=>i>idx&&f.p.ink)
 const target=next<0?frames.findIndex(f=>f.p.ink):next
 if(target>=0)seek(target)
}
el('raw').onclick=()=>{
 const on=el('raw').classList.toggle('active')
 el('raw').setAttribute('aria-pressed',on)
 el('pass').value='live'
 drawView()
}
el('sequence').onchange=e=>{
 const keys=e.target.value
 selectAnimation(keys?strokes[{jjjj:7,jk:8,jjk:9,jjkk:10}[keys]].id:active,keys)
 setPlay(true)
}
el('pass').onchange=()=>{el('description').textContent=clips[active].description;drawView()}
el('filter').oninput=listing
el('picker').onchange=e=>selectAnimation(e.target.value)
el('seek').oninput=e=>seek(+e.target.value)
el('speed').onchange=e=>speed=+e.target.value
el('back').onclick=()=>seek(idx-1)
el('next').onclick=()=>seek(idx+1)
el('play').onclick=()=>setPlay(!playing)
for(const key of ['zoom','joints'])el(key).onclick=()=>{
 const on=el(key).classList.toggle('active')
 el(key).setAttribute('aria-pressed',on)
 if(key==='zoom'){large=on;dx=dy=0;el(key).textContent=on?'Fit':'Enlarge'}
 else skeleton=on
 drawView()
}
el('copy').onclick=async()=>{
 try{
  await navigator.clipboard.writeText(route?strokes[frames[idx].p.style].id:active)
  el('copy').textContent='Copied'
 }catch{
  const a=document.createElement('textarea');a.value=route?strokes[frames[idx].p.style].id:active;document.body.append(a);a.select()
  const copied=document.execCommand('copy');a.remove()
  el('copy').textContent=copied?'Copied':'Select path'
 }
 setTimeout(()=>el('copy').textContent='Copy ID',1200)
}
window.addEventListener('keydown',e=>{
 if(['INPUT','SELECT'].includes(e.target.nodeName))return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(idx+(e.key==='ArrowLeft'?-1:1))}
 if(e.code==='Space'){e.preventDefault();setPlay(!playing)}
})
canvas.onpointerdown=e=>{dragView=[e.clientX,e.clientY,dx,dy];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
 if(!dragView)return
 const factor=max(1600/canvas.clientWidth,900/canvas.clientHeight)
 dx=clamp(dragView[2]+(e.clientX-dragView[0])*factor,-630,630)
 dy=clamp(dragView[3]+(e.clientY-dragView[1])*factor,-525,525)
 drawView()
}
canvas.onlostpointercapture=()=>dragView=null
canvas.ondblclick=()=>{dx=dy=0;drawView()}
listing();selectAnimation(location.hash.slice(1))
el('library').querySelector('.active')?.scrollIntoView({block:'nearest'})
requestAnimationFrame(animatePreview)
