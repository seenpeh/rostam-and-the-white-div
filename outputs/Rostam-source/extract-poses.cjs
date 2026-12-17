const fs=require('fs'),path=require('path'),{chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage()
 let html=fs.readFileSync(fs.existsSync('Animation-Viewer.html')?'Animation-Viewer.html':'../Animation-Viewer.html','utf8').replace('listing();selectAnimation(location.hash.slice(1))',`
 window.poseIndex=filenames
 window.sheet=id=>{
 const clip=clips[id],heroic=id.startsWith('rostam')
 active=id;capture(clip)
 const f=clip.kind?clip.wind+clip.delivery*clip.hit:0
 const phases=clip.kind?[clip.wind*.85/f* f/(clip.wind+clip.delivery+clip.recovery),f/(clip.wind+clip.delivery+clip.recovery),.9]:clip.slot!=null?[.35,frames.findIndex(f=>f.p.ink)/(frames.length-1),.75]:[.13,.5,.88]
 return phases.map(q=>{
 const n=Math.round((frames.length-1)*q),{p,t}=frames[n]
 tm=t;let rig=rigCache.get(p),s=heroic?.247:.317
 let out=surface(864,528,()=>{move(432,458-p.air*s/(heroic?.223:.375),0,s);if(heroic)drawHero(p,t);else drawDiv(p,t);end()})
 return {frame:n+1,time:(n+1)/120,data:out.toDataURL().split(',')[1]}
 })
 }
 return`)
 fs.writeFileSync('pose-temp.html',html)
 await p.goto('file://'+path.resolve('pose-temp.html'))
 await p.waitForFunction(()=>!!window.sheet)
 const paths=await p.evaluate(()=>poseIndex)
 for(let [id,file] of Object.entries(paths)){
 if(process.argv[2]&&!/light_shoulder|heavy_two_hand|attack_wide_sweep/.test(id))continue
 let dir=file.slice(0,-3)+'/current-samples'
 fs.mkdirSync(dir,{recursive:true})
 const poses=await p.evaluate(id=>sheet(id),id)
 poses.forEach((v,i)=>{fs.writeFileSync(dir+'/'+i+'.png',Buffer.from(v.data,'base64'));delete v.data})
 fs.writeFileSync(dir+'/frames.json',JSON.stringify({id,width:864,height:528,anchor:[432,458],poses},null,2))
 }
 }finally{await b.close();fs.unlinkSync('pose-temp.html')}
})()
