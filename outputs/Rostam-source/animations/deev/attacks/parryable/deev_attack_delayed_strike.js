register({
 id:'deev_attack_delayed_strike',
 duration:"1.23 + 0.21 + 0.58 s",
 description:"Pause on the raised shoulder before committing.",
 properties:"Parry · Rasp 290 ms before impact · 17 damage · Impact at 80.0% of delivery",
 kind:'delay', wind:1.23, delivery:0.21, hit:0.8, recovery:0.58,
 reach:395, depth:69, damage:17, response:'parry', lead:0.29,
 contactPose:[-99,131,-.65,-.29,-701,-47,-395,-36],
 prepare(q,A){
  const cast=[84,72,.07,.18,353,-567,-366,-187]
  return curve([[0,...A],...[[.29,...windup],[.41,4,49,-.27,-.11,-133,-333,-454,-181],[.63,...cast],[.9,...cast],[1,47,28,-.03,.15,323,-596,-390,-177]]],q)
 },
 strike(q,A){
  const from=this.prepare(1,A),strike=this.contactPose
  return curve([[0,...from],[this.hit-.087,...strike],[1,...strike]],q)
 }
})
