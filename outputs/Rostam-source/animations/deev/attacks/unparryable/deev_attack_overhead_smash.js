register({
 id:'deev_attack_overhead_smash',
 duration:"0.92 + 0.305 + 1.295 s",
 description:"Lift both fists high, then drive them into the ground.",
 properties:"Unparryable · Evade · 21 damage · Impact at 85.0% of delivery",
 kind:'smash', wind:0.92, delivery:0.305, hit:0.85, recovery:1.295,
 reach:415, depth:84, damage:21, response:'dodge', lead:0,
 contactPose:slam,
 prepare(q,A){
  const cast=raised
  return curve([[0,...A],...[[.29,17,88,-.37,-.1,-234,-236,-496,-289],[.64,77,-31,.11,.19,125,-717,-187,-671],[.85,...raised],[1,81,1,.18,.24,232,-762,-151,-719]]],q)
 },
 strike(q,A){
  const from=this.prepare(1,A),strike=this.contactPose
  return curve([[0,...from],[.4,3,26,-.21,-.07,-361,-644,-496,-534],[.81,...slam],[1,...slam]],q)
 }
})
