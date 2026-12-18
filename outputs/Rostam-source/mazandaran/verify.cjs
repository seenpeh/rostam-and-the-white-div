// Run from Rostam-source. Exercise the same captured states the catalog presents.
const assert=require('node:assert/strict'),fs=require('node:fs')
const get=f=>fs.readFileSync(f+'.js','utf8')
const source=require('../animation-pack.cjs')()
const edition=require('./pack.cjs')
const verify=`
let frames,actor,beat=0,musicTime=0
const rate=120
function sound(){}
let samples=0,contacts=0,worst=1000,topID
const seen=new Set()
for(const clip of Object.values(clips)){
 capture(clip)
 const keys=new Set()
 let hit=false
 for(const {p,t,time,scene} of frames){
  const heroSide=clip.id.startsWith('rostam')
  const f=paintedPose(p,heroSide,scene,time,t)
  seen.add(f.id)
  const [,x,y,w,h,ox,oy,scale]=f.cell
  if(!heroSide){
   assert(scale<=1.10 && h>=170,clip.id+' undersized '+f.key)
   assert(Math.abs(oy-h)<=9,clip.id+' ungrounded '+f.key)
  }
  const top=805+(f.dy-p.air-scale*(oy*Math.cos(f.lean)+Math.max(ox*Math.sin(f.lean),(ox-w)*Math.sin(f.lean))))*previewScale(clip.id)/(heroSide?.223:.375)
  if(top<worst){worst=top;topID=clip.id+' '+f.key}
  assert(Math.abs(f.lean)<.13,clip.id+' excessive lean')
  if(f.id===clip.id)keys.add(f.key)
  assert(f.cell&&f.cell.every(Number.isFinite)&&Number.isFinite(f.dx+f.dy),clip.id+' projection')
  if(clip.slot!=null&&p.ink||clip.kind&&p.hit&&p.state==='strike'&&!hit){
   assert.equal(f.key,exposureC[clip.id][1][0][1],clip.id+' contact')
   contacts++;hit=true
  }
  samples++
 }
 if(clip.kind||clip.slot!=null)assert(hit,clip.id+' missing contact')
 assert(keys.size>=2,clip.id+' missing motion')
}
assert(worst>=20,'Viewer clips '+topID+' with headroom '+worst)
assert.deepEqual([...seen].sort(),Object.keys(clips).sort())
console.log(seen.size+' full-body clips, '+contacts+' attack contacts, '+samples+' simulation ticks verified')
`
const code=[get('init').split('const scenery=')[0],get('combat-settings'),source,get('rig'),get('skeleton'),get('engine'),get('pigment'),get('fx'),get('capture'),edition.code(source,1),verify].join('\n')
Function('assert','document',code)(assert,{querySelector:()=>({getContext:()=>({})})})
