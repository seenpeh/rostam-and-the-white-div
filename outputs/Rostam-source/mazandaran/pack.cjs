const fs=require('fs')
const sheets=require('./atlas.json'),tracks=require('./choreography.cjs')
const names={"I":"stride","L":"light","W":"weight","T":"strong","H":"rhammer","S":"rslash","G":"rguard","F":"rfall","C":"rcombo","B":"divguard","M":"divwalk","P":"divpunch","J":"divhook","D":"divgrip","K":"divblock","R":"divroar","U":"divsmash","O":"divstomp","Q":"divsweep","V":"divleap","A":"divhurt","X":"divfall","N":"divkneel"}
const files=Object.values(names).map(n=>'mazandaran/'+n+'.webp')
function code(source,start){
 const clips=Function('const tau=2*Math.PI;'+source+';return clips')()
 const cells={},timelines={}
 for(const [i,[prefix,name]] of Object.entries(Object.entries(names))){
  sheets[name].forEach((cell,j)=>{cells[prefix+(j+1)]=[start+Number(i),...cell]})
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
 return 'const paintingsC='+JSON.stringify(cells)+', exposureC='+JSON.stringify(timelines)+'\n'+fs.readFileSync('mazandaran/playback.js','utf8')
}
module.exports={code,files,names}
