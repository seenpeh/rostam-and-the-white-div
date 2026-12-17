register({
 id:'deev_attack_recovery',
 duration:"0.182–1.402 s",
 description:"Settle into the last pose and lift back into guard.",
 properties:"Uses the attack’s recovery · Short link in chains",
 pose(q,A,strike,low){return curve([[0,...strike],[.22,...strike],[.73,...(low?down:A)],[1,...A]],q)}
})
