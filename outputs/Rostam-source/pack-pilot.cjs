// Slice transparent illustration sheets, using the boot line as the baseline.
// One uniform scale per figure. No interpolation of painted anatomy.
const fs=require('fs'),sharp=require('sharp')
const dirs=fs.readdirSync('animations',{recursive:true}).filter(p=>p.endsWith('references/frames.json'))
;(async()=>{
for(const [name,row] of [['light_shoulder',0],['wide_sweep',2],['two_handed_rotational',1],['two_handed_rotational',3]]){
 const dir='animations/'+dirs.find(f=>f.includes(name)).split('/references')[0]
 const out=dir+(row===3?'/retry':'/pilot')
 fs.mkdirSync(out,{recursive:true})
 for(let i=0;i<3;i++){
 const w=row===3?724:532
 const top=[0,346,632,0][row],height=[343,281,352,724][row]
 const bounds={left:w*i,top,width:w,height}
 const src=await sharp(row===3?'pilot-sheets/retry.png':'pilot-sheets/proof.png').extract(bounds).png().toBuffer()
 async function bbox(img){
 const {data,info}=await sharp(img).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 let x=info.width,y=info.height,r=0,b=0
 for(let j=0;j<info.height;j++)for(let k=0;k<info.width;k++)if(data[(j*info.width+k)*4+3]>144){x=Math.min(x,k);y=Math.min(y,j);b=Math.max(b,j);r=Math.max(r,k)}
 return {x,y,b,r,mid:(x+r)/2,h:b-y}
 }
 const orig=await bbox(dir+'/references/'+i+'.png'),g=await bbox(src)
 let scale=orig.h/g.h
 let x=Math.round(orig.mid-g.mid*scale),y=Math.round(orig.b-g.b*scale)
 const im=await sharp(src).resize(Math.round(scale*w)).png().toBuffer()
 const tile=await sharp({create:{width:1728,height:1056,channels:4,background:'#00000000'}}).composite([{input:im,left:x+432,top:y+264}]).png().toBuffer()
 await sharp(tile).extract({left:432,top:264,width:864,height:528}).webp({quality:95}).toFile(out+'/'+i+'.webp')
 console.log(row,i,scale.toFixed(2),x,y)
 }
}
})()
