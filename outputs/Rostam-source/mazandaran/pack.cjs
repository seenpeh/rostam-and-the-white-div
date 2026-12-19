const fs=require('fs')
const sheets=require('./atlas.json'),tracks=require('./choreography.cjs')
const names=require('./sheets.json')
const pins=require('./anchors.json')
const files=Object.values(names).map(n=>'mazandaran/'+n+'.webp')
const intervals=require('./intervals.json')
const intervalStart=files.length
files.push(...intervals.files.map(name=>'mazandaran/'+name),'mazandaran/portraits.webp')
// Head centers are measured from the plume pin, on a grid with origin (30,15).
const faces=require('./faces.json')
function code(source,start){
 const clips=Function('const tau=2*Math.PI;'+source+';return clips')()
 const cells={},anchors={},timelines={},arms={},joints=require('./joints.json')
 for(const [i,[prefix,name]] of Object.entries(Object.entries(names))){
  sheets[name].forEach((cell,j)=>{
   const key=prefix+(j+1)
   cells[key]=[start+Number(i),...cell]
   if(!pins[key]||pins[key].length!==4)throw Error('Missing crest and belt pins '+key)
   if(joints[key])arms[key]=joints[key].slice(4,12).map((v,n)=>Math.round(v/.35-cell[4+n%2]))
   anchors[key]=pins[key].map((v,n)=>Math.round((v-cell[4+n%2])*cell[6]))
  })
 }
 const wristPins={...require('./wrists.json')}
 for(const [key,[[sheet,...cell],pins,cuffs,hands]] of Object.entries(intervals.poses)){
  cells[key]=[start+intervalStart+sheet,...cell]
  anchors[key]=pins
  arms[key]=hands
  if(cuffs.length)wristPins[key]=cuffs
 }
 for(const clip of Object.values(clips)){
  const id=clip.id,seq=tracks[id]
  if(!seq)throw Error('Missing motion '+id)
  const sides=seq.split(' * ').map(side=>{
   let sum=0
   const frames=side.split(' ').map(token=>{
    const [key,n=1]=token.split(':')
    if(!cells[key])throw Error('Unknown drawing '+token+' in '+id)
    sum+=+n
    return [sum,key]
   })
   return frames.map(([t,k])=>[t/sum,k])
  })
  if(sides.length!==((clip.kind||clip.slot!=null||id==='rostam_finishing_slam')?2:1))throw Error('Bad impact marker in '+id)
  // Split each exposure in half, leaving the contact boundary and the
  // total duration of each side untouched. Reversed pairs reuse one cel.
  const double=clip.kind||id==='deev_attack_recovery'||id==='deev_grab_release'
  timelines[id]=double?sides.map((side,i)=>side.flatMap(([end,key],j)=>{
   const from=side[j-1]?.[0]??0
   const next=side[j+1]?.[1]??sides[i+1]?.[0][1]??'B2'
   const between=[key,next].sort().join('-')
   if(!cells[between])throw Error('Rebuild Div intervals for '+id+' '+between)
   return [[(from+end)/2,key],[end,between]]
  })):sides
 }
 return 'const portraitIndex='+(start+files.length-1)+', armPins='+JSON.stringify(arms)+', wristPins='+JSON.stringify(wristPins)+', facePins='+JSON.stringify(faces)+', paintingsC='+JSON.stringify(cells)+', anchorsC='+JSON.stringify(anchors)+', exposureC='+JSON.stringify(timelines)+'\n'+['playback','details','drapery','brush'].map(file=>fs.readFileSync('mazandaran/'+file+'.js','utf8')).join('\n')
}
module.exports={code,files,names}
