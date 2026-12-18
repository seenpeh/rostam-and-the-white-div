const fs=require('fs'),get=f=>fs.readFileSync(f,'utf8'),data=f=>fs.readFileSync(f).toString('base64')
const sources=require('./animation-pack.cjs')()
const paths=Object.fromEntries([...sources.matchAll(/^\/\/ (animations\/(?:.*)\/([a-z0-9_]+)\.js)$/gm)].map(m=>[m[2],m[1]]))
const pilot={}
for(const [id,f] of Object.entries(paths)){
 const root=f.slice(0,-3)
 if(!fs.existsSync(root+'/pilot'))continue
 const rec=JSON.parse(get(root+'/references/frames.json'))
 for(const name of ['references','pilot','retry']){
  if(!fs.existsSync(root+'/'+name))continue
  const ext=name==='references'?'png':'webp'
  rec[name]=rec.poses.map((_,i)=>'data:image/'+ext+';base64,'+data(root+'/'+name+'/'+i+'.'+ext))
 }
 pilot[id]=rec
}
const edition=require('./mazandaran/pack.cjs')
const oldArt=['miniature','hero','div','reference','turn'].map(x=>'data:image/webp;base64,'+data(x+'.webp')).concat(require('./cel-pack.cjs').celData())
const files=['init','legacy-parts','illumination','combat-settings','@animations','rig','skeleton','skin','render-fighters','limb-ink','@edition','engine','pigment','fx','ui','capture','viewer']
let html=get('viewer.html').replace('FONT1',data('cinzel/files/cinzel-latin-700-normal.woff2')).replace('FONT2',data('garamond/files/cormorant-garamond-latin-600-normal.woff2')).replace('LICENSES',get('cinzel/LICENSE')+'\n'+get('garamond/LICENSE'))
html=html.replace('CLIPFILES',JSON.stringify(paths)).replace('/*CODE*/',()=>files.map(x=>x==='@animations'?sources:x==='@edition'?edition.code(sources,oldArt.length):get(x+'.js')).join('\n')).replace('ARTDATA',()=>JSON.stringify(oldArt.concat(edition.files.map(f=>'data:image/webp;base64,'+data(f)))))
fs.writeFileSync('Animation-Viewer.html',html.replace('PILOTDATA',JSON.stringify(pilot)))
