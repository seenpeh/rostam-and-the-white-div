// The music has its own bus so a break leaves the mace, voices and pulse clear.
let mixTarget,track,lowpass,musicGain,lastBreak=false,heartbeatAt=0,trackAttempt=0
const pulseURL='PULSETRACK'
function routeMusic(source){
 lowpass=audio.createBiquadFilter()
 lowpass.type='lowpass';lowpass.frequency.value=min(19500,audio.sampleRate/2);lowpass.Q.value=.5
 musicGain=audio.createGain();musicGain.gain.value=.74*comfort.music/100
 source.connect(lowpass).connect(musicGain).connect(master)
}
function startPulse(){
 if(!audio||mode==='title'||paused)return
 if(!track){
  track=new Audio(soundtrackURL());track.loop=true
  routeMusic(audio.createMediaElementSource(track))
 }
 if(trackAttempt!==attempts){trackAttempt=attempts;track.currentTime=0;heartbeatAt=0}
 if(track.paused)track.play().catch(e=>{if(e.name!=='AbortError')console.warn(e)})
}
function thud(t,volume,freq,duration){
 const o=audio.createOscillator(),g=audio.createGain()
 o.frequency.setValueAtTime(freq*1.76,t)
 o.frequency.exponentialRampToValueAtTime(freq,t+.054)
 o.frequency.exponentialRampToValueAtTime(freq*.77,t+duration)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.009)
 g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 o.connect(g).connect(effectBus);o.start(t);o.stop(t+duration)
}
function pulseAccent(name,t,play,pitch){
 if(div.state==='stun'&&(name==='hit'||name==='crush')){
  play('smash',name==='crush'?1.36:.58,pitch*.78,.077)
  play('stone',.54,pitch*1.12,.065)
  thud(t+.059,.88,76,.36)
  if(name==='crush'){
   play('tom',1.17,.75,.148);play('stone',.78,pitch*.65,.194)
   thud(t+.139,1.3,80,.48)
  }
 }
 if(name==='hurt'){
  play('pain',1.31,pitch*.95,.043)
  play('bark',.43,pitch*.83,.012)
  thud(t,.64,71,.27)
 }else if(name==='parry'){
  play('parry',.84,pitch*1.22);play('block',.61,1.27,.021)
  play('jingle',.58,.82,.034);thud(t,.91,89,.23)
 }else if(['smash','crush','break'].includes(name)){
  thud(t,1.17,63,.48);play('stone',.79,.66*pitch,.087)
  play('tom',.86,.7,.011)
 }else if(name==='hit'||name==='block'||name==='claw'){
  thud(t,.64,81,.22);play('hit',.64,.69*pitch,.021)
 }else if(['roar','stompRoar','growl','drag','huff','inhale'].includes(name)){
  const wind=div.state==='wind',big=name==='roar'||name==='stompRoar'
  if(big||wind){
   play(big?'roar':'growl',big?1.02:.82,pitch*(big?.79:1.21),.032)
   if(wind&&!big)playSample('snarl',.85,pitch*.91,t,min(.48,div.dur*.65))
   thud(t,big?.72:.36,72,.36)
  }
 }
}
function score(){
 if(!track)return
 if(paused||mode==='title'){if(!track.paused)track.pause();return}
 const now=audio.currentTime,broken=div.state==='stun'&&div.hp>0,darkness=smooth(night)
 if(broken!==lastBreak){
  lowpass.frequency.setTargetAtTime(broken?465:min(19500,audio.sampleRate/2),now,broken?.056:.23)
  lastBreak=broken
 }
 const target=.74*comfort.music/100*lerp(1,.2,darkness)*(broken?.72:1)
 if(target!==mixTarget){musicGain.gain.setTargetAtTime(target,now,.103);mixTarget=target}
 if(muted)return
 if(darkness>.035&&now+.075>=heartbeatAt){
  const t=max(heartbeatAt,now)
  if(soundFiles.has("heartbeat"))playSample("heartbeat",darkness,1,t,.45)
  else {thud(t,.87*darkness,65,.224);thud(t+.155,.56*darkness,79,.19)}
  heartbeatAt=t+.45
 }
 if(mode==='fight'){
  if(now>breathing&&hero.state==='idle'){sound(hero.energy<32?'gasp':'breath');breathing=now+(hero.energy<32?1.16:3.14)}
  if(now>growling&&['idle','pursue','recover'].includes(div.state)){sound('huff');growling=now+3.85}
 }
}
