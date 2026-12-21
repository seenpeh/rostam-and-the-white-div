// Run from Rostam-source. Exercise the same captured states the catalog presents.
const assert=require('node:assert/strict'),fs=require('node:fs')
const get=f=>fs.readFileSync(f+'.js','utf8')
const source=require('../animation-pack.cjs')()
const edition=require('./pack.cjs')
const verify=`
let frames,actor,beat=0,musicTime=0
const rate=120
function sound(){}
let samples=0,contacts=0,worst=1000,topID,divBeats=0
const authored=${JSON.stringify(require('./choreography.cjs'))}
const seen=new Set(),rise=new Set(),divDrawings=new Set()
const divKeys=["B1","B2","B3","B4","B5","B6","P1","P2","P3","P4","P5","P6","D1","D2","D3","D4","D5","D6","K1","K2","K3","K4","K5","K6","J1","J2","J3","J4","J5","J6","U1","U2","U3","U4","U5","U6","O1","O2","O3","O4","O5","O6","V1","V2","V3","V4","V5","V6","Q1","Q2","Q3","Q4","Q5","Q6","M1","M2","M3","M4","M5","M6","A1","A2","A3","A4","A5","A6","R1","R2","R3","R4","R5","R6","X1","X2","X3","X4","X5","X6","N1","N2","N3","N4","N5","N6"]
const breakdowns=["U5-U6","J4-J5","P3-P4","K5-K6","D3-D4","U4-U5","O3-O5","D4-D5","V5-U6","Q3-Q4"]
const intervals=["B1-B2","B2-B3","B3-B4","B2-B4","M1-M2","M2-M3","M3-M4","M4-M5","M5-M6","M1-M6","B1-B5","B5-R1","R1-R2","R2-R3","R3-R4","R4-R5","R5-R6","R1-R3","B5-P1","P1-P2","P2-P3","P3-P4","P4-P5","P5-P6","B5-P6","B5-J1","J1-J2","J2-J3","J3-J4","J4-J5","J5-J6","B6-J6","B5-B6","B1-D1","B6-D1","B6-D2","D2-D3","D3-D4","D4-D3","D1-D2","B1-Q1","Q1-Q2","Q2-Q3","Q3-Q4","Q4-Q5","Q5-Q6","Q6-V2","Q1-V2","K3-K4","K4-K5","K5-K6","K6-K5","K2-K5","K1-K2","B1-K1","B1-O2","O1-O2","O1-O3","O3-O4","O3-O5","O5-O6","B6-O5","B1-B6","B1-V1","V1-V2","V2-V3","V3-V4","V4-V5","V5-U6","U6-V6","V2-V6","B6-V1","B5-U1","U1-U2","U2-U3","U3-U4","U4-U5","U5-U6","D4-D5","D5-D6","D6-P5","A3-A5","A5-N1","N1-N2","N2-N3","N3-N4","B6-N1","A1-A4","A4-A5","A5-A6","A6-B1","N4-N5","N5-N6","A2-X1","X1-X2","X2-X3","X3-X4","X4-X5","X5-X6","N2-X6","A6-N1","A1-A3","A2-A3","A1-A6","A1-A2","A3-A4","A3-A6","A1-B1"]
for(const [key,pin] of Object.entries(facePins)){
 assert(paintingsC[key]&&pin.every(Number.isFinite)&&pin[2]>0&&headRects[pin[4]||0],key+' bad portrait')
}
for(const [id,sides] of Object.entries(exposureC)){
 if(sides.length===2)assert.equal(exposurePose(id,0,true).mix,0,id+' blended contact')
 for(const [side,strip] of sides.entries()){
  if(clips[id].kind||id==='deev_attack_recovery'||id==='deev_grab_release'){
   const original=authored[id].split(' * ')[side].split(' ').map(t=>t.split(':'))
   assert.equal(strip.length,2*original.length,id+' double exposure count')
   const total=original.reduce((n,[,w=1])=>n+Number(w),0)
   let sum=0
   for(const [i,[key,w=1]] of original.entries()){
    const [half,painted]=strip[i*2],[until,between]=strip[i*2+1]
    assert.equal(key,painted,id+' reordered key')
    assert(abs(half-(sum+Number(w)/2)/total)<1e-8,id+' half exposure')
    sum+=Number(w)
    assert.equal(until,sum/total,id+' timing')
    assert(between.split('-').includes(key)&&paintingsC[between],id+' missing intermediate')
    divBeats+=2
   }
  }
  for(const [i,[end,key]] of strip.entries()){
   const next=strip[i+1]?.[1]
   if(!next||key===next)continue
   const frame=exposurePose(id,end,!!side)
   assert(frame.key===next&&frame.neighbor===key&&abs(frame.mix-.5)<1e-6,id+' bad midpoint')
  }
 }
}
for(const clip of Object.values(clips)){
 capture(clip)
 const keys=new Set(),sampled=[]
 let hit=false,brush=false,smears=0
 for(const {p,t,time,scene} of frames){
  const heroSide=clip.id.startsWith('rostam')
  const f=paintedPose(p,heroSide,scene,time,t)
  seen.add(f.id)
  if(clip.kind){
   sampled.push(f.key)
   if(!hit&&p.hit)assert.equal(p.dolly,1,clip.id+' missed dolly peak')
   if(p.hands){
    assert.equal(p.hands.key,f.key)
    for(const i of [0,4]){
     const {x,y,u,v,drag}=p.hands[i]
     assert(Number.isFinite(x+y+u+v),f.key+' invalid palm')
     if(!drag)continue
     assert(drag.length<=230&&Number.isFinite(drag.angle)&&drag.life<.18)
     if(p.paintTime-drag.born<drag.life)smears|=1<<(i/4)
    }
   }
  }
  if(clip.slot===1&&f.key.startsWith('E'))rise.add(f.key)
  if(clip.kind&&(auraStrength(p)||cuffLight(p))){
   const pins=wristPins[f.key]||f.cell.slice(8)
   assert(pins.length>=2,clip.id+' missing wrist pin '+f.key)
   for(let j=0;j<pins.length;j+=2){
    assert(abs(pins[j]+f.cell[5]-f.cell[3]/2)<f.cell[3]/2&&abs(pins[j+1]+f.cell[6]-f.cell[4]/2)<f.cell[4]/2,clip.id+' wrist outside cel '+f.key)
   }
  }
  assert(!p.drape&&!f.lean,clip.id+' extra attachment or tilt')
  assert(anchorsC[f.key].every(Number.isFinite),clip.id+' missing registration')
  if(clip.kind==='delay'&&/^J/.test(f.key)){
   // The grip stays on the far wrist through the overhead hold and contact.
   const [,,x,y]=armPins[f.key]
   assert(hypot(x-f.cell[8],y-f.cell[9])<=2,'wrong wrist on '+f.key)
   if(f.key==='J3'||f.key==='J3-J4'||f.key==='J4')assert(y<armPins[f.key][7]-140,'fist switched '+f.key)
  }
  if(clip.kind==='sweep'&&/^Q/.test(f.key)&&!f.key.includes('V2')){
   const [x,y]=armPins[f.key].slice(6)
   assert(hypot(x-f.cell[8],y-f.cell[9])<=2,'wrong sweeping wrist on '+f.key)
  }
  if(p.strokes?.length){
   const mark=p.strokes.at(-1)
   if(mark.id===clip.id&&p.paintTime-mark.born<mark.life){
    brush=true
    const spine=brushSpine(p.strokes,p,p.paintTime)
    assert(spine.every(a=>Number.isFinite(a.x+a.y+a.nx+a.ny)),clip.id+' invalid brush')
    if(p.brushTip?.id===mark.id){
     const end=spine.at(-1)
     assert(hypot(end.x-p.brushTip.x,end.y-p.brushTip.y)<.001,clip.id+' detached trail')
    }
   }
  }
  const [,x,y,w,h,ox,oy,scale]=f.cell
  if(!heroSide){
   divDrawings.add(f.key)
   assert.equal(armPins[f.key].length,8,'Both arms need pins for '+f.key)
   for(const i of [0,2,4,6]){
    const u=armPins[f.key][i]+ox,v=armPins[f.key][i+1]+oy
    assert(u>=0&&u<w&&v>=0&&v<h,'Arm outside '+f.key)
   }
   assert(scale<=1.10 && h>=170,clip.id+' undersized '+f.key)
   // The brush skims below the toe line on the final two sweep paintings.
   const margin=/Q[56]/.test(f.key)?62:10
   assert(Math.abs(oy-h)<=margin,clip.id+' ungrounded '+f.key)
  }
  const top=805+(f.dy-p.air-scale*oy)*previewScale(clip.id)/(heroSide?.223:.375)
  if(top<worst){worst=top;topID=clip.id+' '+f.key}
  if(f.id===clip.id)keys.add(f.key)
  assert(f.cell&&f.cell.every(Number.isFinite)&&Number.isFinite(f.dx+f.dy),clip.id+' projection')
  if(clip.slot!=null&&p.ink||clip.kind&&p.hit&&p.state==='strike'&&!hit){
   assert.equal(f.key,exposureC[clip.id][1][0][1],clip.id+' contact')
   contacts++;hit=true
  }
  samples++
 }
 if(clip.kind){
  const impact=frames.findIndex(({p})=>p.hit)
  assert(impact>=60,clip.id+' short wind-up')
  for(let i=-60;i<=12;i++){
   const expected=i<=0?1+i/60:1-i/12
   assert(abs(frames[impact+i].p.dolly-expected)<1e-6,clip.id+' dolly timing at '+i)
  }
  if(clip.kind==='delay'){
   assert.deepEqual(sampled.slice(156,158),['J3','J3-J4'])
   assert.equal(impact+1,169)
  }
  if(clip.kind==='sweep')assert.equal(impact+1,117)
  assert(smears!==0,clip.id+' no active smear')
  assert(frames[impact].p.strokes?.length,clip.id+' no contact trail')
  // Every midpoint in the standard viewer must survive sampling at 60 Hz.
  const everyOtherTick=sampled.filter((_,i)=>i%2===0)
  const changes=everyOtherTick.filter((k,i)=>k!==everyOtherTick[i-1])
  const track=exposureC[clip.id]
  const recovery=clip.kind==='smash'?exposureC.deev_attack_recovery[0]:track[1]
  assert.deepEqual(changes,[...track[0],...recovery].map(f=>f[1]),clip.id+' missing poses at 60Hz')
 }
 if(clip.kind||clip.slot!=null)assert(hit,clip.id+' missing contact')
 if(clip.slot!=null||clip.kind||clip.id==='rostam_finishing_slam')
  assert(brush,clip.id+' no brush marks')
 assert(keys.size>=2,clip.id+' missing motion')
}
// Even the fastest phase-three chain has a full cue. The background
// must get home in 12 display ticks, including time frozen on a hit.
for(const kind of Object.keys(casts)){
 reset();action('enter');div.phase=3;hero.inv=20
 begin(kind,true)
 const zooms=[]
 for(let i=0;i<300&&!div.hit;i++){
  tick(1/rate)
  zooms.push(div.dolly)
 }
 assert(div.hit&&zooms.length>=61,kind+' missing chained impact')
 for(let i=0;i<=60;i++)assert(abs(zooms.at(-1-i)-(1-i/60))<1e-6,kind+' chained cue '+i)
 hitstop=.1
 for(let i=1;i<=12;i++){
  tick(1/rate)
  assert(abs(div.dolly-(1-i/12))<1e-6,kind+' frozen return '+i)
 }
}
reset();action('enter');begin('delay')
div.dolly=.6;state(div,'open')
advanceDolly(div,1/rate)
assert(div.dolly>0&&div.dolly<.6,'interrupted attack snaps camera')
for(let i=0;i<11;i++)advanceDolly(div,1/rate)
assert.equal(div.dolly,0)
assert.equal(rise.size,8,'missing rising strike drawings')
assert(worst>=20,'Viewer clips '+topID+' with headroom '+worst)
assert.deepEqual([...seen].sort(),Object.keys(clips).sort())
for(const key of [...divKeys,...intervals]){
 assert(divDrawings.has(key),'Drawing not reached in playback '+key)
}
for(const key of breakdowns){
 assert(intervals.includes(key),'Missing breakdown '+key)
}
console.log(divDrawings.size+' Div drawings reached, including '+breakdowns.length+' painted transitions')
console.log(divBeats+' Div attack and recovery exposures')
console.log(seen.size+' full-body clips, '+contacts+' attack contacts, '+samples+' simulation ticks verified')
`
const code=[get('init').split('const scenery=')[0],get('combat-settings'),source,get('rig'),get('skeleton'),get('engine'),get('pigment'),get('fx'),get('capture'),edition.code(source,1),verify].join('\n')
Function('assert','document',code)(assert,{querySelector:()=>({getContext:()=>({})})})
