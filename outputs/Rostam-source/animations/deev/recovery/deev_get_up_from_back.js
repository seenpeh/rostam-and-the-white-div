register({
 id:'deev_get_up_from_back',
 duration:0.725,
 description:"Tuck the knees, push up and regain the current stance.",
 properties:"Returns to stagger if time remains",
 pose(q,A){return curve([[0,0,0,.021,.058,48,-616,-152,84],[.357,0,87,-.37,-.31,-336,-267,-151,285],[.738,...down],[1,...A]],q)}
})
