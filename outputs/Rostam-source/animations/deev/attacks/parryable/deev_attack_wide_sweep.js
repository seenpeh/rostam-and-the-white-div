register({
 id:'deev_attack_wide_sweep',
 duration:"0.77 + 0.245 + 0.52 s",
 description:"Pull the claw behind the shoulder, then sweep out low.",
 properties:"Parry · Rasp 308 ms before impact · 14 damage · Impact at 79.0% of delivery",
 accent:{index:4,fraction:.724,name:"draw_back"},
 kind:'sweep', wind:0.77, delivery:0.245, hit:0.79, recovery:0.52,
 reach:399, depth:89, damage:14, response:'parry', lead:0.308,
 contactPose:sweep,
 prepare(q,A){
  const cast=windup
  return curve([[0,...A],...[[.27,27,114,-.56,-.28,-211,149,-378,-76],[.71,108,94,.012,.16,449,98,-478,-322],[.91,...cast],[1,19,62,-.22,.03,287,-261,-462,-94]]],q)
 },
 strike(q,A){
  const from=this.prepare(1,A),strike=this.contactPose
  return curve([[0,...from],[this.hit-.087,...strike],[1,...strike]],q)
 }
})
