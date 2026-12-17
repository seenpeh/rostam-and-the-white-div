register({
 id:'deev_defeat_fall',
 duration:2.9,
 description:"Buckle and fold forward after the final slam.",
 properties:"Regular defeat",
 pose(q,A,z,t){return curve([[0,...hurt],[.23,...hurt],[.29,123,-30,.31,.5,420,-210,-436,-337],[.51,...down],[.7,-88,293,-1.25,-.84,-511,114,-637,162],[.82,-68,240,-1.06,-.75,-410,170,-600,182],[1,-99,329,-1.37,-.62,-499,109,-651,133]],q)}
})
