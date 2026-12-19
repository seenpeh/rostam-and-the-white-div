const fs=require('fs')
const sheets=require('./atlas.json'),tracks=require('./choreography.cjs')
const names={"I":"stride","L":"light","W":"weight","T":"strong","H":"rhammer","S":"rslash","G":"rguard","F":"rfall","C":"rcombo","B":"divguard","M":"divwalk","P":"divpunch","J":"divhook","D":"divgrip","K":"divblock","R":"divroar","U":"divsmash","O":"divstomp","Q":"divsweep","V":"divleap","A":"divhurt","X":"divfall","N":"divkneel","E":"rostRise"}
const pins=require('./anchors.json')
const files=Object.values(names).map(n=>'mazandaran/'+n+'.webp')
files.push('mazandaran/portraits.webp')
// Head centers are measured from the plume pin, on a grid with origin (30,15).
const faces=require('./faces.json')
function code(source,start){
 const clips=Function('const tau=2*Math.PI;'+source+';return clips')()
 const cells={},anchors={},timelines={}
 for(const [i,[prefix,name]] of Object.entries(Object.entries(names))){
  sheets[name].forEach((cell,j)=>{
   const key=prefix+(j+1)
   cells[key]=[start+Number(i),...cell]
   if(!pins[key]||pins[key].length!==4)throw Error('Missing crest and belt pins '+key)
   anchors[key]=pins[key].map((v,n)=>Math.round((v-cell[4+n%2])*cell[6]))
  })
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
  timelines[id]=sides
 }
 return 'const portraitIndex='+(start+files.length-1)+', facePins='+JSON.stringify(faces)+', paintingsC='+JSON.stringify(cells)+', anchorsC='+JSON.stringify(anchors)+', exposureC='+JSON.stringify(timelines)+'\n'+['playback','details','drapery','brush'].map(file=>fs.readFileSync('mazandaran/'+file+'.js','utf8')).join('\n')
}
module.exports={code,files,names}
