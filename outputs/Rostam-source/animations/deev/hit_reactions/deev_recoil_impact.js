register({
 id:'deev_recoil_impact',
 duration:"Exponential decay, 125 ms time constant",
 description:"Carry the impact direction up the spine and into the head.",
 properties:"Amplitude follows hit strength and guard state",
 pose(dp,d){
 dp[0]+=d.force*83;dp[1]+=d.bend*62;dp[2]+=d.force*.276;dp[3]+=.19*d.force-.24*d.bend
 dp[4]+=d.force*102;dp[5]+=d.bend*71
 }
})
