const fs=require('fs')
const files=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(ent=>{
 const p=dir+'/'+ent.name
 return ent.isDirectory()?files(p):p.endsWith('.js')?[p]:[]
}).sort()
const get=f=>fs.readFileSync(f,'utf8')
function pack(writeCatalog=false){
 const paths=files('animations')
 const source=[get('motion.js'),...paths.map(f=>'// '+f+'\n'+get(f))].join('\n')
 const items=Object.values(Function('const tau=2*Math.PI;\n'+source+'\nreturn clips')())
 if(items.length!==paths.length)throw Error('Expected one clip per animation file')
 let section='',rows=[]
 for(let i=0;i<items.length;i++){
  const v=items[i],f=paths[i],heading=f.split('/').slice(1,-1).join(' / ').replaceAll('_',' ')
  if(!f.endsWith('/'+v.id+'.js')||!v.description||!v.duration||!v.properties)throw Error('Check clip '+f)
  if(v.keys&&v.depth&&v.keys.length!==v.depth.length)throw Error('Missing grip depth in '+v.id)
  if(heading!==section){
   section=heading
   rows.push('\n## '+heading.replace(/(^|\/ )\w/g,s=>s.toUpperCase())+'\n','| Animation and file | Duration | Motion | Gameplay |','| --- | --- | --- | --- |')
  }
  let d=typeof v.duration==='number'?v.duration+' s':v.duration
  if(v.slot!=null||v.evasion)d=Number((v.duration/1.3).toFixed(3))+' s'
  if(v.kind&&v.response!=='parry'&&v.recovery<.86)d=v.wind+' + '+v.delivery+' + 0.86 s'
  const seq=require('./mazandaran/choreography.cjs')[v.id]
  const names=require('./mazandaran/pack.cjs').names
  const files=[...new Set(seq.split(' ').filter(k=>k!=='*').map(k=>names[k[0]]))]
  const art='<br>'+files.map(name=>'['+name+'](mazandaran/'+name+'.webp)').join(' · ')+'<br>\x60'+seq+'\x60'
  rows.push('| [`'+v.id+'`]('+f+')<br>`'+f+'` | '+d+' | '+v.description+' | '+v.properties+art+' |')
 }
 if(writeCatalog)fs.writeFileSync('ANIMATION_CATALOG.md',[
  '# Rostam and the White Div · Animation catalog','',
  items.length+' clips. Each identifier links to its editable module. Edit the corresponding file and run `node build.cjs` to regenerate this catalog and the game. The game embeds the definitions in the single offline HTML file.','',
  'Open the separate Animation Viewer to play, enlarge, step or inspect a clip. Its Copy ID button copies the identifier in the first column. Use the sequence menu for JJJJ, JK, JJK and JJKK. **Impact** advances to a strike. **Key pose** jumps to an extra drawing. **Rig only** and **Joints** reveal the pose beneath it.','',
  'Attack and dodge durations include 1.3× playback at 120 Hz. Movement metadata gives the authored speed and stride period. Multiply movement speed by 1.3 and divide the stride period by 1.3 in play. Cinematic slow motion and hit pauses extend playback. J links open at 70.5%, 73.6%, 75.4% and 81.3% of the light sequence. K can branch at the first two of those points. The second heavy of JJKK can start at 74.7% of Whirling Gale. See [timing and recovery](README.md#combo-timing).','',
  'For Rostam, contact denotes the first active tick. The viewer counts the start pose as frame 1. The illustrated tick is round(inkTick / 1.3) + 1, and the last eligible overlap is 11.2 percentage points beyond the nominal motion marker in the clip. Only the first overlap counts. A posture break lasts 3.18 simulation seconds. Each confirmed hit during that time restores up to 5 HP by default.','',
  'The three times on each Deev attack are wind-up, delivery and recovery. A short grunt signals every wind-up. Phase and sequence position determine its duration. A chain can shorten a parryable recovery to 0.182 s. Unparryable moves have at least 0.86 s of recovery.','',
  'See [joint motion and foot placement](README.md#joint-motion-and-foot-placement) for shoulder travel, elbow path planning, grip constraints, planted soles and how to inspect them in the viewer.','',
  'Shared pose anchors are in `motion.js`. The rig and controller blend the selected clip with the current pose. Foot plants, weapon constraints, stagger overlays and impact physics are evaluated continuously. Adjust healing in `combat-settings.js`.','',
  '## Mazandaran drawings','',
  'The game and the animation viewer share the [timed poses](mazandaran/choreography.cjs) and [registration data](mazandaran/atlas.json). Each row lists the source sheets and drawings. The Div uses [intermediate poses](mazandaran/intervals.json) between keys, including ten [separately illustrated transitions](mazandaran/accents.json). An asterisk marks contact. A number after a colon gives the relative hold length. See the [editing guide](mazandaran/README.md).','',
  '## Earlier whole-figure pilot','','',
  'The earlier study is preserved under `references/` in the original 52 folders. Its poses predate the current arm lengths and attack timing. Filter the viewer by **AI pilot**. Switch the drawing menu between the current game, original source poses and generated passes. The Joints control overlays the live rig.','',
  'The following pilot folders contain registered whole-character WebP drawings. They are excluded from gameplay because the hand positions, reach and silhouettes drift. See [pilot findings](PILOT.md).','',
  ...paths.filter(f=>fs.existsSync(f.slice(0,-3)+'/pilot')).map(f=>'- ['+f.split('/').pop().slice(0,-3)+']('+f.slice(0,-3)+'/pilot/)'),'',
  ...rows,''].join('\n'))
 return source
}
module.exports=pack
