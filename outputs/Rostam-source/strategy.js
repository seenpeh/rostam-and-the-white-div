// Same decision policy in the fixed-step test and Chromium keyboard replay.
function decide(z,plan,rand,step,skill=.925){
 const {hero:h,div:d,mode,wait}=z
 let gap=Math.abs(d.x-h.x),key='',dir=Math.sign(d.x-h.x)
 const hostile=(d.state==='wind'||d.state==='strike')&&!d.hit
 let x=gap>286?dir:0
 if(mode!=='fight')return {x:0,key}
 if(d.state==='wind'&&d.kind==='leap'||h.state==='dodge')x=0
 // Try the full follow-up only during a long posture break. Commit
 // on a hit and leave the rest of the deck to the normal response policy.
 if(plan==='mixed'&&step.cool<=0&&d.state==='stun'&&h.state==='attack'&&h.hit&&h.t/h.dur>.581&&h.t/h.dur<.74){
  const follow={0:'j',1:'k',9:'k'}[h.style]
  if(follow&&!step.queued){
   step.queued=true;step.cool=.12
   return {key:follow,x:0}
  }
 }
 if(h.state!=='attack'||!h.hit)step.queued=false
 if(step.cool>0||h.state!=='idle'&&!(h.state==='counter'&&h.t>.12))return {x,key}
 if(plan==='light mash'||plan==='heavy only'){key=plan==='light mash'?'j':'k'}
 else if(plan==='roll mash')key=rand()<.5?' ':'j'
 else if(hostile){
  if(step.last!==d.kind||d.t<.06&&d.state==='wind'&&step.seen!==d.count){
   step.last=d.kind;step.seen=d.count;step.react=.052+rand()*.098;step.fail=rand()>skill;step.used=false
  }
  if(plan==='parry only'){
   if(wait<step.react)key='l'
  }else if(!step.fail&&!step.used){
   if(!['heavy dodge','no light'].includes(plan)&&d.kind==='howl'&&d.state==='wind'&&d.t>=.135&&wait>.224&&gap<359)key='j'
   else if(!['light dodge','no heavy'].includes(plan)&&d.kind==='guard'&&d.state==='wind'&&d.t>=.155&&wait>.705&&gap<368)key='k'
   else if(wait<step.react+.02){
    if(plan!=='light dodge'&&plan!=='heavy dodge'&&['jab','sweep','delay','grab'].includes(d.kind))key='l'
    else if(plan!=='no dodge'){key=' ';x=dir}
   }
   if(key)step.used=true
  }
 }else{
  step.last=null
  if(plan!=='parry only'&&gap<341&&['open','stun','recover'].includes(d.state)&&!d.seq.length){
   let left=d.dur-d.t
   if(plan==='mixed'&&d.state==='stun'&&left>2.66&&h.energy>89&&gap<330)key='j'
   else if(plan!=='light dodge'&&plan!=='no heavy'&&left>.608&&h.energy>=33)key='k'
   else if(plan!=='heavy dodge'&&plan!=='no light'&&left>.225&&h.energy>=16)key='j'
  }
 }
 if(key)step.cool=.12
 return {x,key}
}
