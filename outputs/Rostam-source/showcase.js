// Keyboard choreography for the demonstration. The deck is made predictable.
// The gameplay clock, collision, stamina, damage and state machine are live.
let route='',lastParry=0,placed=0
function demonstration(){
 if(mode!=='fight')return
 if(div.deck&&div.count===1&&div.phase!==placed){
  placed=div.phase
  div.deck=div.phase===1?[['sweep'],['delay'],['grab'],['jab'],['quake'],['guard'],['howl'],['smash']]:
   [['jab','sweep'],['quake'],['guard'],['howl'],['grab'],['delay'],['sweep'],['smash']]
 }
 const h=hero,d=div
 const gap=abs(h.x-d.x),face=sign(d.x-h.x)
 held.d=gap>279&&face>0;held.a=gap>279&&face<0
 if(hitstop>0)return
 const threat=(d.state==='wind'||d.state==='strike')&&!d.hit
 if(h.state==='counter'&&h.t>.132&&stats.parries>lastParry){
  lastParry=stats.parries
  route=d.state==='stun'?'jjkk':lastParry===1?'jk':lastParry===2?'jjjj':'jjk'
  action(route[0]);route=route.slice(1)
 }else if(h.ink&&route){
  action(route[0]);route=route.slice(1)
 }else if(h.state==='idle'&&threat&&!queue){
  if(!unblock(d)&&contact(d)<.064)action('l')
  if(unblock(d)&&contact(d)<.083){held.d=face>0;held.a=face<0;action(' ')}
 }
}
