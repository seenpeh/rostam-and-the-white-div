register({
 id:'deev_attack_grab',
 duration:"0.83 + 0.24 + 0.7 s",
 description:"Gather both arms, reach and lift on a confirmed catch.",
 properties:"Parry · Rasp 304 ms before impact · 19 damage · Impact at 77.0% of delivery",
 accent:{index:3,fraction:.73,name:"gather"},
 kind:'grab', wind:0.83, delivery:0.24, hit:0.77, recovery:0.7,
 reach:351, depth:65, damage:19, response:'parry', lead:0.304,
 contactPose:[-121,93,-.63,-.22,-681,-65,-708,-186],
 prepare(q,A){
  const cast=[-12,132,-.67,-.34,179,-128,-241,42]
  return curve([[0,...A],...[[.29,-38,85,-.61,-.32,-417,-76,-560,47],[.73,...cast],[1,-27,153,-.53,-.19,19,112,-373,91]]],q)
 },
 strike(q,A){
  const from=this.prepare(1,A),strike=this.contactPose
  return curve([[0,...from],[this.hit-.087,...strike],[1,...strike]],q)
 }
})
