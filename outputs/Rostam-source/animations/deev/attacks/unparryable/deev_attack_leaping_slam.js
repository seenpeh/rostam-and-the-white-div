register({
 id:'deev_attack_leaping_slam',
 duration:"0.72 + 0.69 + 1.079 s",
 description:"Crouch and arc forward into a two-fist landing.",
 properties:"Unparryable · Evade · 17 damage · Impact at 91.2% of delivery",
 kind:'leap', wind:0.72, delivery:0.69, hit:0.912, recovery:1.079,
 reach:408, depth:85, damage:17, response:'dodge', lead:0,
 contactPose:slam,
 prepare(q,A){
  const cast=coil
  return curve([[0,...A],...[[.42,19,71,-.23,.07,-269,-157,-425,-181],[.87,...coil],[1,47,203,-.61,-.08,268,127,-453,116]]],q)
 },
 strike(q,A){
  const from=this.prepare(1,A),strike=this.contactPose
  return curve([[0,...coil],[.3,...fly],[.625,...raised],[.866,...slam],[1,...slam]],q)
 }
})
