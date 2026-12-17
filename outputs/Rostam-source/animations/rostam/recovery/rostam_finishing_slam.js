register({
 id:'rostam_finishing_slam',
 duration:1.433,
 description:"Deliver the final overhead in the victory close-up.",
 properties:"Finishing scene · Impact at 0.853 s",
 pose(p,t){return carriedPose(p,sampleStroke(attacks[3],clamp(t/this.duration)),t,.296)}
})
