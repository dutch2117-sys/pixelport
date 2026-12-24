"use strict";
// Individual records travel with an aircraft; retired and sold airframes are not active fleet members.
const CAREER_TITLES=["Regional Trailblazer","Global Explorer","Aviation Curator","Fleet Pioneer"];
const CAREER_GOALS=[
 ...[[25,1000,5],[250,15000,15],[2500,250000,50],[25000,4000000,150]].map(([target,pay,rep],i)=>({id:"trips"+target,kind:"trips",name:"Flight log · Tier "+(i+1),target,pay,rep,title:i===2?"Fleet Pioneer":""})),
 ...[[10,2500,5],[50,40000,15],[150,500000,40],[500,5000000,150]].map(([target,pay,rep],i)=>({id:"places"+target,kind:"places",name:"Passport explorer · Tier "+(i+1),target,pay,rep,title:i===1?"Regional Trailblazer":i===3?"Global Explorer":""})),
 ...[[5,1000,5],[20,100000,20],[40,1250000,50],[60,8000000,150],[73,18000000,200]].map(([target,pay,rep],i)=>({id:"models"+target,kind:"models",name:"Aircraft collector · Tier "+(i+1),target,pay,rep})),
 ...[[1,2500,5],[4,40000,15],[10,250000,40]].map(([target,pay,rep],i)=>({id:"editions"+target,kind:"editions",name:"Heritage collection · Tier "+(i+1),target,pay,rep})),
 ...[[1,2000,5],[4,50000,15],[10,300000,40]].map(([target,pay,rep],i)=>({id:"museum"+target,kind:"exhibits",name:"Museum curator · Tier "+(i+1),target,pay,rep,title:i===1?"Aviation Curator":""}))
];
const PERIOD_GOALS={week:{name:"Weekly flight log",target:40,pay:12000,rep:5},month:{name:"Monthly flight log",target:200,pay:75000,rep:15}};
function periodKey(t,kind){if(kind==="week")return String(Math.floor((t+3*DAY_MS)/(7*DAY_MS)));const d=new Date(t);return d.getUTCFullYear()+"-"+String(d.getUTCMonth()+1).padStart(2,"0")}
function periodEnd(t,kind){if(kind==="week")return (Number(periodKey(t,kind))+1)*7*DAY_MS-3*DAY_MS;const d=new Date(t);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)}
function ensureCareers(s){
 if(s.careers?.version!==1)s.careers={version:1,since:s.last,museum:[],archive:[],sales:0,restoration:0,bonus:0,rep:0,eligible:{},claimed:{},periods:{},pending:{},title:""};
 const c=s.careers;
 // Model discovery is verifiable on old saves, including a special edition.
 if(!c.discoveryMigrated){for(const key of Object.keys(s.owned||{})){const [id,edition]=key.split(":");if(edition&&modelBy[id])s.owned[id]=true}c.discoveryMigrated=true}
}
function careerRegistration(p){return "PP-"+String(p.id).padStart(5,"0")}
function careerCost(p){if(Number.isFinite(p.purchaseCost)&&p.purchaseCost>=0)return {cost:p.purchaseCost,estimated:false};if(p.id===1)return {cost:0,estimated:true};const m=modelFor(p);return {cost:!p.edition&&["c172","pa28"].includes(p.model)?200:Math.floor(m.price*(p.edition?1.6:1)*.5),estimated:true}}
function resaleQuote(p){const c=careerCost(p);return {pay:Math.floor(c.cost*.75),estimated:c.estimated}}
function disposalEligible(p){return p?.phase==="ready"&&!p.service}
function disposalPlan(s,ids){
 const set=new Set(ids),planes=s.planes.filter(p=>set.has(p.id));
 if(!set.size||planes.length!==set.size||planes.length>=s.planes.length||!planes.every(disposalEligible))return null;
 return {planes,pay:planes.reduce((sum,p)=>sum+resaleQuote(p).pay,0),estimated:planes.some(p=>resaleQuote(p).estimated)}
}
function detachPlanes(s,planes,t){const ids=new Set(planes.map(p=>p.id));s.planes=s.planes.filter(p=>!ids.has(p.id));const ctx=groundContext(s);fillGround(s,t,pruneLedger(s,t),ctx)}
function sellPlanes(s,ids,t){advance(s,t);const plan=disposalPlan(s,ids);if(!plan)return false;
 for(const p of plan.planes){s.careers.archive.push({...p,soldAt:t,salePay:resaleQuote(p).pay,saleEstimated:resaleQuote(p).estimated})}
 s.credits+=plan.pay;s.careers.sales+=plan.pay;detachPlanes(s,plan.planes,t);updateCareerGoals(s);return true}
function museumCapacity(s){return 3*(s.build.museum||0)}
function museumExhibitScore(p){const m=modelFor(p),c=p.career||{};return (m.cat==="Historical"?1.5:m.cat==="Military"?1.15:.8)+(p.edition?.65:0)+Math.min(.65,Math.log10(1+(c.flights||0))*.22)+Math.min(.4,Object.keys(c.places||{}).length*.02)}
function museumBonus(s){
 const a=s.careers?.museum||[];if(!a.length)return 0;const types=new Map();
 for(const p of a){const score=museumExhibitScore(p);if(!types.has(p.model))types.set(p.model,[]);types.get(p.model).push(score)}
 let points=0;for(const scores of types.values()){scores.sort((a,b)=>b-a);scores.forEach((score,i)=>{points+=score/(1+2*i)})}
 // Displayed historical sets add a small bonus; cap prevents an exhibit-driven economy explosion.
 const historical=AVIATION.filter(m=>m.cat==="Historical");if(historical.every(m=>types.has(m.id)))points+=2;
 return Math.min(.75,points*.035);
}
function retirePlane(s,id,t){advance(s,t);const p=s.planes.find(p=>p.id===id);if(!p||!disposalEligible(p)||s.planes.length<=1||s.careers.museum.length>=museumCapacity(s))return false;
 s.careers.museum.push({...p,retiredAt:t});detachPlanes(s,[p],t);updateCareerGoals(s);return true}
function restorationCost(p){const m=modelFor(p);return Math.max(100,Math.round(m.price*(p.edition?1.6:1)*.2))}
function restorePlane(s,id,t){advance(s,t);const i=s.careers.museum.findIndex(p=>p.id===id);if(i<0)return false;const p=s.careers.museum[i],cost=restorationCost(p);if(requirement(s,modelFor(p))||s.credits<cost)return false;
 s.credits-=cost;s.careers.restoration+=cost;s.careers.museum.splice(i,1);delete p.retiredAt;delete p.groupId;parkReady(s,p,t);const ctx=groundContext(s);if(ctx.enabled&&(ctx.parked>=ctx.capacity||ctx.queue.length))queueForStand(s,p,t,"delivery",null);s.planes.push(p);fillGround(s,t,pruneLedger(s,t),groundContext(s));return true}
function renameAircraft(s,id,name){const p=[...s.planes,...(s.careers?.museum||[])].find(p=>p.id===id);if(!p)return false;p.nickname=String(name||"").trim().slice(0,32);return true}
function careerProgress(s){return {trips:s.flights||0,places:Object.keys(s.visits||{}).filter(k=>airportBy[k]).length,models:MODELS.filter(m=>s.owned[m.id]||s.owned[m.id+":heritage"]).length,editions:MODELS.filter(m=>s.owned[m.id+":heritage"]).length,exhibits:new Set((s.careers?.museum||[]).map(p=>p.model)).size}}
function updateCareerGoals(s){const c=s.careers;if(!c)return;const progress=careerProgress(s);for(const g of CAREER_GOALS)if(progress[g.kind]>=g.target)c.eligible[g.id]=true}
function markCareerFlight(s,p,t){
 const c=p.career;const elapsed=(p.holdReason==="arrival"?p.holdSince:t)-p.started;
 if(Number.isFinite(elapsed)&&elapsed>0)c.durationMs=(c.durationMs||0)+elapsed;
 if(!p.circuit&&airportBy[p.dest]&&airportBy[s.home])c.miles=(c.miles||0)+2*dist(airportBy[s.home],airportBy[p.dest]);
 for(const [kind,goal] of Object.entries(PERIOD_GOALS)){
  const key=kind+":"+periodKey(t,kind),p=s.careers.periods;
  if(!p[key])p[key]=0;p[key]++;
  if(p[key]>=goal.target&&!s.careers.claimed[key])s.careers.pending[key]=kind;
 }
}
function pruneCareerPeriods(s,t){for(const k of Object.keys(s.careers.periods)){const [kind,period]=k.split(":");if(period!==periodKey(t,kind))delete s.careers.periods[k]}}
function claimCareerGoal(s,id,t){
 advance(s,t);const c=s.careers;if(c.claimed[id])return false;
 const goal=CAREER_GOALS.find(g=>g.id===id&&c.eligible[id])||PERIOD_GOALS[c.pending[id]];
 if(!goal)return false;c.claimed[id]=true;delete c.pending[id];c.bonus+=goal.pay;c.rep+=goal.rep;s.credits+=goal.pay;return true
}
function earnedCareerTitles(s){return CAREER_GOALS.filter(g=>g.title&&s.careers?.claimed[g.id]).map(g=>g.title)}
function setCareerTitle(s,title){if(title&&!earnedCareerTitles(s).includes(title))return false;s.careers.title=title;return true}

function validCareerSave(s){
 if(!s.careers)return true;
 const c=s.careers;if(c.version!==1||!Array.isArray(c.museum)||!Array.isArray(c.archive)||!c.eligible||!c.claimed||!c.periods||!c.pending||![c.sales,c.restoration,c.bonus,c.rep,c.since].every(n=>Number.isFinite(n)&&n>=0))return false;
 const all=[...s.planes,...c.museum,...c.archive],ids=new Set();
 for(const p of all){if(!modelBy[p.model]||!Number.isSafeInteger(p.id)||p.id<1||ids.has(p.id))return false;ids.add(p.id)}
 return c.museum.every(p=>Number.isFinite(p.retiredAt))&&c.archive.every(p=>Number.isFinite(p.soldAt)&&Number.isFinite(p.salePay)&&p.salePay>=0);
}
