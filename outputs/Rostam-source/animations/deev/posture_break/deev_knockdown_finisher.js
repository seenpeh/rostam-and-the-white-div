register({
 id:'deev_knockdown_finisher',
 duration:1.005,
 description:"Reel backward, fly and land heavily on the back.",
 properties:"0.565 s flight · 0.44 s prone · Hold on a lethal blow",
 landing:.565, distance:304, height:116,
 pose(q){return curve([[0,...down],[.258,13,9,.19,.38,103,-651,-372,-282],[.55,0,0,-.02,.01,-160,-607,-279,158],[.74,0,0,.021,.058,48,-616,-152,84],[1,0,0,.021,.058,48,-616,-152,84]],q)}
})
