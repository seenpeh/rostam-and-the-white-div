const fs=require('fs'),get=f=>fs.readFileSync(f,'utf8')
const init=get('init.js').split('const scenery=')[0]
const harness=`
let beat=0,musicTime=0,master,audio,seed=1
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
Math.random=random
let audible=[],grunts=0
function sound(name){
 if(name==='catchBreath')audible.push([div.kind,tm,contact(div)])
 if(name==='attackGrunt')grunts++
}
function beginFight(gap=289){
 reset();action('enter');hero.x=620;div.x=620+gap;div.cool=30;held={}
}
function advance(t){for(let i=0;i<Math.round(t*120);i++)tick(1/120)}
function run(plan,trial,skill){
 seed=trial;reset();action('enter')
 let step={cool:0},events=[],last=0,damage=0
 let time=0
 while(time<215&&!['lost','won'].includes(mode)){
  if(!hitstop||hitstop<=0){
   const d=div
   const {key,x}=decide({hero,div,mode,wait:d.kind?contact(d):9},plan,random,step,skill)
   held.a=x===-1;held.d=x===1
   if(key)action(key)
   if(debug&&key)events.push([time.toFixed(2),Math.round(hero.energy),Math.round(abs(hero.x-d.x)),key===' '?'dodge':key,d.kind,d.state,d.t.toFixed(2),div.hp,hero.hp])
  }
  advance(.05);time+=.05;step.cool-=.05
  if(debug&&(stats.damage>damage||div.phase!==last)){events.push(['--',time.toFixed(2),div.kind,div.phase,hero.hp,stats.damage,stats.hits,Math.round(div.posture)]);damage=stats.damage;last=div.phase}
 }
 if(debug) console.table(events.slice(0,120))
 return [mode,Math.round(time),hero.hp,div.hp,stats.hits,stats.parries,stats.breaks,stats.interrupts,stats.dodges]
}
for(let plan of plans){
 let results=[]
 for(let i=0;i<count;i++)results.push(run(plan,i+1,skill))
 let avg=results[0].slice(1).map((_,i)=>Math.round(results.reduce((s,r)=>s+r[i+1],0)/count))
 console.log(plan,results.filter(r=>r[0]==='won').length+'/'+count,avg.join(' '),results.filter(r=>r[0]==='fight').length+' timeouts')
}
`
const definitions=require('./animation-pack.cjs')()
const run=new Function('document','plans','count','skill','debug','require',init+get('combat-settings.js')+definitions+require('./mazandaran/pack.cjs').code(definitions,1)+get('rig.js')+get('skeleton.js')+get('engine.js')+get('pigment.js')+get('fx.js')+get('strategy.js')+harness+(process.argv[2]==='test'?get('assertions.js'):''))
const mode=process.argv[2]
run({querySelector:()=>({getContext:()=>({})})},mode==='test'?[]:mode==='debug'?['mixed']:['mixed','light dodge','heavy only','parry only','light mash','roll mash','heavy dodge','no heavy','no light','no dodge'],mode==='debug'?1:Number(mode)||10,Number(process.argv[3])||.925,mode==='debug',require)
