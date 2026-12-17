register({
 id:'deev_pursuit_stride',
 duration:"0.757 s per cycle",
 description:"Stride with rolling shoulders and alternating arm swings.",
 properties:"Approach · Up to 244 stage units/s",
 pose(g){return [0,29+39*cos(2*g),-.42+.04*sin(g),-.03,-263+171*sin(g),12,-438-136*sin(g),-89]}
})
