const bank=SOUNDBANK
let audio,effectBus,master,impulse,bankBuffer,beat=0,musicTime=0,breathing=0,growling=0
const samplesReady=(async()=>{
 const decoder=new OfflineAudioContext(1,1,32000)
 bankBuffer=await decoder.decodeAudioData(Uint8Array.from(atob(bank.data),s=>s.charCodeAt(0)).buffer)
 bank.data=null
})().catch(()=>{})
function startAudio(){
 try{
 if(!audio){
  audio=new AudioContext({latencyHint:'interactive'})
  master=audio.createGain();master.gain.value=muted?0:.42
  effectBus=audio.createGain();effectBus.connect(master)
  if(typeof pulseAccent==='function')effectBus.gain.value=comfort.effectsLevel/100
  let compressor=audio.createDynamicsCompressor()
  compressor.threshold.value=-10;compressor.knee.value=10;compressor.ratio.value=5
  const filter=audio.createBiquadFilter()
  filter.type='highpass';filter.frequency.value=51;filter.Q.value=.57
  master.connect(filter);filter.connect(compressor)
  if(typeof pulseAccent==='function'){
   const trim=audio.createGain();trim.gain.value=.71
   compressor.connect(trim).connect(audio.destination)
  }else compressor.connect(audio.destination)
  impulse=audio.createConvolver()
  const tail=audio.createBuffer(2,audio.sampleRate*1.68,audio.sampleRate)
  for(let j=0;j<2;j++){
   const a=tail.getChannelData(j)
   for(let i=0;i<a.length;i++)a[i]=i/audio.sampleRate<.034?0:rand(-1,1)*pow(1-i/a.length,3.6)
  }
  const wet=audio.createGain();wet.gain.value=.244
  impulse.buffer=tail;impulse.connect(wet);wet.connect(effectBus)
 }
 if(audio.state==='suspended')audio.resume()
 }catch{}
}
let activeVoice
function playSample(name,vol=1,rate=1,when=0,len=10,pan=0,bend=0){
 if(!audio||muted||!bankBuffer||!bank.samples[name])return
 let [at,dur]=bank.samples[name],t=max(when,audio.currentTime),o=audio.createBufferSource(),g=audio.createGain()
 const replacement=typeof soundFiles==='undefined'?null:soundFiles.get(name)?.buffer
 if(replacement){at=0;dur=replacement.duration}
 const vocal=typeof soundGroups!=='undefined'&&Object.hasOwn(soundGroups.Rostam,name)
 if(vocal&&!replacement)rate*=name==='victory'?.86:.94
 o.buffer=replacement||bankBuffer;o.playbackRate.setValueAtTime(rate*(1+bend),t)
 if(bend)o.playbackRate.exponentialRampToValueAtTime(rate,t+min(.1,len*.41))
 let endTime=t+min(dur/rate,len)
 if(vocal){
  // Interrupt a breath or swing with a short fade on a hit.
  if(activeVoice?.context===audio&&t<activeVoice.endTime){
   const level=activeVoice.level
   if(level.cancelAndHoldAtTime)level.cancelAndHoldAtTime(t)
   else level.cancelScheduledValues(t)
   level.linearRampToValueAtTime(0,t+.023)
  }
  activeVoice={context:audio,level:g.gain,endTime}
 }
 g.gain.setValueAtTime(vol,t);g.gain.setValueAtTime(vol,endTime-min(len*.24,.137,dur/rate*.2));g.gain.linearRampToValueAtTime(0,endTime)
 o.connect(g);let out=g
 if(pan&&audio.createStereoPanner){out=audio.createStereoPanner();out.pan.value=pan;g.connect(out)}
 out.connect(effectBus);out.connect(impulse);o.start(t,at,dur);o.stop(endTime+.012)
}
let exertion=0
function sound(name){
 if(!audio||muted)return
 if(!bankBuffer){if(name==='bell')samplesReady.then(()=>playSample('bell',.39));return}
 const boss=['attackGrunt','catchBreath','growl','roar','snarl','painDiv','claw','tread','smash','huff','inhale','stompRoar','drag'].includes(name)
 let t=audio.currentTime,pan=clamp(((boss?div:hero).x-800)/1450,-.5,.5)
 function play(k,v,r=1,dt=0){playSample(k,v,r,t+dt,9,pan)}
 const pitch=rand(.944,1.059)
 if(name==='attackGrunt'){
  // End the grunt before the late parry rasp, even on a chained jab.
  const gap=contact(div)-(breathLead[div.kind]||0)
  const len=clamp(gap-.018,.19,.47)
  const speed=max(.98,min(1.32,.38/len))*pitch
  playSample(name,1.28,speed,t,len,pan,.066)
  return
 }
 // Make space for the common cue at the front of the longer wind-ups.
 if(div.state==='wind'&&['growl','stompRoar','drag','inhale'].includes(name))t+=.184
 if(typeof pulseAccent==='function')pulseAccent(name,t,play,pitch)
 if(name==='low'){play('daf',.78,.91);play('tom',.57,.74,.087);return}
 if(name==='hurt'){play('hit',1.08,.79*pitch);play(hero.reaction||!hero.hp?'pain':'grunt',1.05,pitch,.026);play('leather',.4,1,.063);return}
 if(name==='catchBreath'){
  // A clipped double intake and a dull cuff rattle, with no tone.
  const inflection={grab:1.061,jab:1.18,sweep:.97,delay:.86}[div.kind]
  playSample('snarl',.91,inflection*1.44,t,.192,pan,-.061)
  playSample('jingle',.47,1.18,t+.022,.106,pan)
  playSample('inhale',.48,1.54,t+.061,.138,pan)
  return
 }
 if(name==='parry'){
  play('block',.74,.87*pitch);play('hit',.59,.85,.012)
  play('santurHigh',.17,1,.049);play('tom',.56,.9);play('leather',.37,.87,.09)
 }
 if(name==='crush'||name==='smash'){
  play('stone',name==='smash'?.99:.45,pitch,.046);play('hit',.69,.65*pitch)
  play('daf',.56,.843);play('sand',.56,.75,.11)
 }
 if(name==='break'){play('smash',.73);play('painDiv',.87);play('santur',.43,.75,.054);play('tom',.77)}
 if(name==='stompRoar'){play('growl',.37,.78,.29);play('drag',.76,.62,.62)}
 if(name==='block')play('hit',.81,pitch*.82)
 if(name==='dash'||name==='step')play('leather',name==='dash'?.46:.22,pitch,.034)
 if(name==='heave'){
  const options=[['heave','drive','effort'],['bark','heave2','drive'],['effort','shout','bark'],['drive','shout','heave2']]
  name=mode==='finish'?'shout':options[hero.style>=8?[1,3,2][hero.style-8]:hero.style-3][exertion++%3]
 }
 if(name==='exert'){
  const key=hero.style%2?'exert2':'exert'
  // Vary the back half of the light chain unless the player provided a take.
  const alt=hero.style===2?'grunt':hero.style===7?'drive':key
  name=soundFiles.has(key)||soundFiles.has(alt)?key:alt
 }
 let volume=({step:.39,tread:.63,breath:.29,gasp:.47,huff:.36,exert:.63,exert2:.59,heave:.76,heave2:.76,shout:.81,bark:.69,effort:.73,drive:.72,leather:.245,swish:.59,heavy:.88,parry:1.13,roar:.91,growl:.62,drag:.52,claw:.67,snarl:.67,painDiv:.71,crush:1.11,smash:1.09,bell:.401,stompRoar:1.03})[name]??.78
 if(typeof pulseAccent==='function'&&div.state==='stun'&&(name==='crush'||name==='hit'))volume*=1.42
 play(name,volume*rand(.945,1.045),name==='bell'?1:pitch)
}
// Original santur call and response. Scale degrees 0 through 7.
// The lowered second is kept halfway between a minor and major second.
const scaleSteps=[0,1.5,3,5,7,8,10]
const note=n=>scaleSteps[(n%7+7)%7]+12*Math.floor(n/7)
const lines=[
 [0,null,1,2,1,0,null,-1,0,1,0,null],
 [2,3,4,null,3,2,3,2,1,null,0,1],
 [2,null,3,2,null,1,0,-1,-2,-1,0,null],
 [1,0,-1,0,null,2,1,null,0,null,null,null],
 [3,4,5,4,3,4,5,6,7,null,6,5],
 [4,null,3,2,3,4,null,3,2,null,1,2],
 [5,4,3,2,1,3,2,1,0,-1,0,2],
 [1,null,2,1,0,null,-2,-1,0,null,null,null]
]
let section=''
function score(){
 if(!audio||paused||muted||mode==='title'||!bankBuffer)return
 const now=audio.currentTime,phase=div.phase
 if(mode==='fight'){
  if(now>breathing&&hero.state==='idle'){sound(hero.energy<32?'gasp':'breath');breathing=now+(hero.energy<32?1.16:3.14)}
  if(now>growling&&['idle','pursue','recover'].includes(div.state)){sound('huff');growling=now+3.85}
 }
 if(section!==mode||!musicTime){section=mode;beat=0;musicTime=now+.008}
 if(now-musicTime>.14)musicTime=now+.011
 while(musicTime<now+.084){
  const i=beat%12,b=Math.floor(beat/12)%8,t=musicTime,phaseRate=[.206,.18,.159][phase-1]
  const sec=mode==='fight'?phaseRate:mode==='won'?.239:.293
  const hit=(key,v,semitones=0,len=10,pan=0,delay=0,bend=0)=>playSample(key,v,2**(semitones/12),t+delay,len*sec,pan,bend)
  const mallet=(n,v,delay=0)=>hit(n>=4?'santurHigh':'santur',v*1.195*rand(.93,1.04),note(n)-(n>=4?7:0),10,beat%2?.19:-.16,delay)
  if(mode==='intro'||mode==='transition'||mode==='finish'){
   if(!beat){hit('bass',.281);hit('ney',.217,-7,6,-.24,0,-.054);mallet(0,.33)}
   if(beat===2||beat===3||beat===5)mallet(mode==='finish'?[0,0,4,5,0,7][beat]:[0,0,2,1,0,0][beat],.229)
   if(beat===4&&mode==='transition')hit('daf',.66)
  }else if(mode==='won'){
   if(beat<24){
    let n=[0,2,3,4,5,4,7,null,6,5,4,3,4,3,2,1,0,-1,0,null,null,null,null,null][beat]
    if(n!=null)mallet(n,.398)
    if([0,3,6,12,18].includes(beat)){hit('daf',.5);hit('oud',.38,note(n));hit('bow',.17,note(n),beat===18?7:3,.18)}
    if(beat===18){hit('bass',.46);mallet(7,.26,.11)}
   }
  }else if(mode==='fight'){
   const turn=(b+2*(phase-1))%8,phrase=lines[turn],n=phrase[i],anchor=turn===4?3:turn===5?4:0
   if(n!==null){
    mallet(n,i%3===0?.377:.277)
    if(i===3&&b%2||phase>1&&i===8){
     mallet(n+1,.124,sec*.38);mallet(n,.176,sec*.67)
    }
   }else if((i===1||i===9||phase===3)&&i>0&&phrase[i-1]!=null){
    for(let j=0;j<3;j++)mallet(phrase[i-1],.129+.024*j,sec*j/3)
   }
   if(i===0||i===6){hit('daf',i?.38:.56);hit('bass',.217,note(anchor));hit('oud',.34,note(i?2:anchor),6,-.34)}
   if(i===3||i===9)hit('tom',.381,i===9?2:0)
   if([2,5,10].includes(i))hit('tak',.159,i===5?1:-1,2,.29)
   if(phase>1){
    if(i%3===2)hit('jingle',.143,0,1,-.19)
    if([1,5,7,10].includes(i))hit('oud',.218,note(n??anchor),3,-.21)
    if(i===11||i===4)hit('rim',.248,0,1,-.1,sec*.5)
   }
   if(phase===3){
    if(i===2||i===8)hit('daf',.39,-2)
    if(i===5||i===11)for(let j=0;j<3;j++)hit('tak',.17+.061*j,1-j,2,.23,j*sec/3)
   }
   if(i===0||i===6||i===9){
    const reed=b%4<2,lead=i===0?(phrase[0]??0):i===6?(phrase[6]??2):(phrase[9]??0)
    if(b!==3&&b!==7)hit(reed?'ney':'bow',reed?.17:.125,note(lead)-(reed?7:0),i===0?5.9:3.2,.31,.029,reed?-.034:.021)
   }
  }else if(beat===0){hit('bass',.34,-2);hit('ney',.16,-9,6,.23,0,-.041)}
  beat++;musicTime+=sec
 }
}
