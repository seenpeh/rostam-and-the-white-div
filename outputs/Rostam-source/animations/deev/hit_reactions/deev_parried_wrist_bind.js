register({
 id:'deev_parried_wrist_bind',
 duration:0.116,
 description:"Hold the striking wrist at the mace before pulling it away.",
 properties:"Successful parry",
 pose(dp,d){
 const load=1-d.bind/this.duration
 return dp.map((v,i)=>lerp(v,d.clash[i]+(i===d.hand?load*38:i===d.hand+1?-load*97:0),ease(0,.075,d.bind)))
 }
})
