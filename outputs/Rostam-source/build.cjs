const fs=require('node:fs')
const get=f=>fs.readFileSync(f,'utf8'),data=f=>fs.readFileSync(f).toString('base64')
const pages='../../docs',media=pages+'/media',original='The Persian Pulse.m4a'
// The repository ships the playback copy. Only a new original requires FFmpeg.
const pulse=fs.existsSync(original)?require('node:child_process').execFileSync('ffmpeg',[
 '-v','error','-i',original,'-vn','-map_metadata','-1','-ar','44100','-b:a','160k','-f','mp3','pipe:1'
],{maxBuffer:16*1024*1024}):fs.readFileSync(media+'/pulse.mp3')
const effects=get('audio.js').split('// Original santur')[0]
const edition=require('./mazandaran/pack.cjs')
const source=require('./animation-pack.cjs')(true)
const files=['init','illumination','combat-settings','@animations','rig','skeleton','limb-ink','@edition','engine','audio','pulse','pigment','fx','ui','interface','sound-library','main']
const code=files.map(x=>x==='@animations'?source:x==='@edition'?edition.code(source,1):x==='audio'?effects:get(x+'.js')).join('\n')
const html=get('game.html')
 .replace('/*SHELL*/',()=>get('shell.css')).replace('<!--NAVIGATION-->',()=>get('navigation.html'))
 .replace('FONT1',data('cinzel/files/cinzel-latin-700-normal.woff2')).replace('FONT2',data('garamond/files/cormorant-garamond-latin-600-normal.woff2'))
 .replace('LICENSES',get('cinzel/LICENSE')+'\n'+get('garamond/LICENSE'))
 .replace('/*CODE*/',()=>code)
 .replace('SOUNDBANK',()=>JSON.stringify({data:data('bank.mp3'),samples:JSON.parse(get('bank.json'))}))
const paintings=['miniature.webp',...edition.files]
function assemble(images,track){
 return html.replace('ARTDATA',()=>JSON.stringify(images)).replace('PULSETRACK',()=>track)
}
fs.writeFileSync('Rostam.html',assemble(paintings.map(f=>'data:image/webp;base64,'+data(f)),'data:audio/mpeg;base64,'+pulse.toString('base64')))
if(process.argv.includes('--pages')){
 fs.mkdirSync(media+'/mazandaran',{recursive:true})
 for(const f of paintings)fs.copyFileSync(f,media+'/'+f)
 fs.writeFileSync(media+'/pulse.mp3',pulse)
 fs.writeFileSync(pages+'/index.html',assemble(paintings.map(f=>'media/'+f),'media/pulse.mp3'))
}
