register({
 id:'deev_attack_healing_roar',
 duration:"0.683 + 0.16 + 0.37 s",
 description:"Gather a breath before a healing roar.",
 properties:"Unparryable · Interrupt with light · 13 damage · Impact at 70.0% of delivery",
 kind:'howl', wind:0.683, delivery:0.16, hit:0.7, recovery:0.37,
 reach:531, depth:118, damage:13, response:'light', lead:0,
 contactPose:[-112,42,-.62,.04,324,-264,-419,-378],
 prepare(q,A){
  const cast=[49,-57,.12,.45,463,19,-329,-31]
  return curve([[0,...A],...[[.32,...coil],[.85,...cast],[1,...cast]]],q)
 },
 strike(q,A){
  const from=this.prepare(1,A),strike=this.contactPose
  return curve([[0,...from],[this.hit-.087,...strike],[1,...strike]],q)
 }
})
