register({
 id:'rostam_parry_brace',
 duration:0.57,
 description:"Set the stance low and brace the shaft across the incoming arm.",
 properties:"L · 7 stamina · 205 ms active · First 78 ms perfect",
 pose(q,A){return curve([[0,...ready],
  keyPose(.168,-27,92,.085,256,-139,-1.158,.043,.25,.133),
  keyPose(.407,-64,137,.008,271,-123,-1.266,-.056,.179,-.093),
  keyPose(.63,-52,109,-.047,223,-141,-1.158,-.031,.052,-.04),
  keyPose(.86,-18,52,.044,183,-140,-1.079,.073,.136,.05,.86),[1,...A]],q)}
})
