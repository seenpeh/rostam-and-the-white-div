// Order matters for the six ink accents. A recovery can pass through
// the same two poses without replaying an outgoing strike backwards.
const accents = require('./accents.json')
const loops = new Set(['deev_idle_guard','deev_title_guard','deev_pursuit_stride'])
function transition(id, from, next, first) {
 if (!id.startsWith('deev_') || id==='deev_parried_wrist_bind') return
 if (!next) {
  if (loops.has(id)) next=first
  else if (id.startsWith('deev_attack_') || id==='deev_grab_release') next='B2'
  else return
 }
 if (from===next) return
 const pair=from+'-'+next
 if (accents[pair]) return {key:pair, next, accent:true}
 const reverse=next+'-'+from
 return {key:accents[reverse]?pair:[from,next].sort().join('-'), next}
}
module.exports=transition
