// Run from Rostam-source. Exercise the same captured states the catalog presents.
const assert=require('node:assert/strict'),fs=require('node:fs')
const get=f=>fs.readFileSync(f+'.js','utf8')
const source=require('../animation-pack.cjs')()
const edition=require('./pack.cjs')
const verify=`
let frames,actor,beat=0,musicTime=0
const rate=120
function sound(){}
let samples=0,contacts=0
const seen=new Set()
for(const clip of Object.values(clips)){
 capture(clip)
 const keys=new Set()
 let hit=false
 for(const {p,t,time,scene} of frames){
  const heroSide=clip.id.startsWith('rostam')
  const f=paintedPose(p,heroSide,scene,time,t)
  seen.add(f.id)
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
assert.deepEqual([...seen].sort(),Object.keys(clips).sort())
console.log(seen.size+' full-body clips, '+contacts+' attack contacts, '+samples+' simulation ticks verified')
`
const code=[get('init').split('const scenery=')[0],get('combat-settings'),source,get('rig'),get('skeleton'),get('engine'),get('pigment'),get('fx'),get('capture'),edition.code(source,1),verify].join('\n')
Function('assert','document',code)(assert,{querySelector:()=>({getContext:()=>({})})})
