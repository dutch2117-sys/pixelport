"use strict";
// Autonomous visiting-aircraft simulation. No timers depend on the renderer.
const VISIT_TAXI_MS=15000;
const VISITOR_COLORS=["#83c3de","#e09080","#b2a1de","#83c6b8","#e2ad69"];
const VISITOR_INTERVALS=[420,290,190,120,80,60,45,35];
function newTraffic(t){return {version:1,earned:0,completed:0,serial:0,nextArrival:t+20000,active:[]}}
function visitorCapacity(b){return Math.max(1,Math.min(12,2*(b.run||1)-1,(b.apron||1)+(b.regional||0)))}
function visitorInterval(b){return Math.max((b.run||1)>=7?30000:50000,Math.round(VISITOR_INTERVALS[Math.max(0,Math.min(7,(b.run||1)-1))]*1000*.88**(b.tower||0)*.97**Math.max(0,(b.terminal||1)-1)*.93**(b.regional||0)))}
function visitorDuration(s,m){return Math.max(90000,(140+(m.run-1)*35-6*Math.max(0,s.build.ground-1))*1000)}
function visitorPay(s,m){const b=s.build,branch=m.cat==="Cargo"?b.cargo:m.cat==="Historical"?b.museum:m.cat==="Military"?b.military:0;
 return Math.round((s.study?serviceRate(b):1)*(1+.16*((b.commercial||0)+(b.freight||0)))*(1+.23*(b.intlservices||0))*(1+.10*((b.widegate||0)+(b.globalfreight||0))+.12*(b.globalservices||0))*(50+22*(m.run-1)+20*(m.mult-1))*(1+.1*Math.max(0,b.terminal-1)+.06*branch)*(m.cat==="Historical"||m.cat==="Military"?1.4:1))}
function visitorPool(s){return MODELS.filter(m=>!requirement(s,m,true)).map(m=>({model:m,weight:m.cat==="General"?6+2*(m.run-1):m.cat==="Regional"?5+2*(m.run-4):m.cat==="Cargo"?5:1}))}
function visitorPolicy(s){let entries=visitorPool(s);if(!entries.length)entries=[{model:modelBy.c172,weight:1}];let total=0,weightedPay=0,weightedDuration=0;
 for(const e of entries){e.pay=visitorPay(s,e.model);e.duration=visitorDuration(s,e.model);total+=e.weight;weightedPay+=e.pay*e.weight;weightedDuration+=e.duration*e.weight}
 return {capacity:visitorCapacity(s.build),interval:visitorInterval(s.build),entries,total,meanPay:weightedPay/total,meanDuration:weightedDuration/total}}
function independentVisitorHourly(s){const p=visitorPolicy(s);return p.meanPay*Math.min(3600000/p.interval,3600000*p.capacity/p.meanDuration)}
function visitorHourly(s){return independentVisitorHourly(s)+partnerHourly(s)}
function visitorDelay(s,interval,n){return Math.round(interval*(.75+.5*rand("traffic:interval:"+s.seed+":"+n)))}
const visitorOrigins=new Map();
function visitorOrigin(s,m,n){const key=s.home+":"+m.id;if(!visitorOrigins.has(key))visitorOrigins.set(key,nearby(s.home).filter(a=>routeAllowed(m,a)).slice(0,12));const list=visitorOrigins.get(key);return list.length?list[Math.floor(rand("traffic:origin:"+s.seed+":"+n)*list.length)].code:s.home}
function selectVisitor(s,policy,n){let roll=rand("traffic:model:"+s.seed+":"+n)*policy.total;for(const e of policy.entries){roll-=e.weight;if(roll<0)return e}return policy.entries[policy.entries.length-1]}
function visitorKind(m){if(m.commercial)return m.cat==="Cargo"?"Commercial freighter":"Commercial airline jet";return m.cat==="Specialty"?"Specialty charter":m.cat==="Historical"?"Heritage visitor":m.cat==="Military"?"Training / transfer":m.cat==="Cargo"?"Cargo operator":m.cat==="Regional"?(m.tier==="jet"?"Regional airline jet":"Regional airline turboprop"):m.run>=3?"Regional charter":"Private / local charter"}
function visitorModel(v){const m=modelBy[v.model];return {...m,color:airlineBy[v.airline]?.color||VISITOR_COLORS[v.color%VISITOR_COLORS.length]||VISITOR_COLORS[0]}}
function visitorPhase(v,t){if(t<v.arrival+VISIT_TAXI_MS)return "Arriving";if(t>=v.due-VISIT_TAXI_MS)return "Departing";return "At stand"}
// A missing traffic record represents a legacy save. Old elapsed time is still
// processed by the original fleet engine; traffic begins at migration, not before.
function hasTraffic(s){const a=s.traffic;return a?.version===1&&Number.isSafeInteger(a.serial)&&a.serial>=0&&Number.isFinite(a.earned)&&a.earned>=0&&Number.isSafeInteger(a.completed)&&a.completed>=0&&Number.isFinite(a.nextArrival)&&a.nextArrival>s.last&&Array.isArray(a.active)&&a.active.length<=12&&a.active.every(v=>modelBy[v.model]&&Number.isFinite(v.arrival)&&v.arrival<=s.last&&Number.isFinite(v.due)&&v.due>s.last&&v.due>v.arrival&&Number.isFinite(v.pay)&&v.pay>=0&&Number.isInteger(v.color)&&v.color>=0&&v.color<VISITOR_COLORS.length&&Number.isInteger(v.stand)&&v.stand>=0&&v.stand<12&&airportBy[v.from])&&new Set(a.active.map(v=>v.stand)).size===a.active.length}
function advanceTraffic(s,lim,firstDay=-Infinity){
 const a=s.traffic;if(!a)return;const p=visitorPolicy(s);
 // Process arrivals and completed visits chronologically, at the same construction
 // boundaries as owned flights. Departures at the same time free a stand first.
 while(true){
  let ix=-1,due=Infinity;for(let i=0;i<a.active.length;i++)if(a.active[i].due<due){ix=i;due=a.active[i].due}
  let event=Math.min(due,a.nextArrival);if(event>lim)break;
  if(due<=a.nextArrival){const v=a.active.splice(ix,1)[0];a.earned+=v.pay;a.completed++;processMovement(s,modelBy[v.model],event,true,firstDay);s.credits+=v.pay;s.earned+=v.pay;recordRevenue(s,"visitors",v.pay,event,firstDay);continue}
  const n=++a.serial;a.nextArrival=event+visitorDelay(s,p.interval,n);
  // Only visitor capacity is finite. Owned aircraft never lose a departure or payout.
  if(a.active.length>=p.capacity)continue;
  let stand=0;while(a.active.some(v=>v.stand===stand))stand++;
  if(stand>=p.capacity)continue;
  const e=selectVisitor(s,p,n);
  a.active.push({id:n,model:e.model.id,from:visitorOrigin(s,e.model,n),stand,color:Math.floor(rand("traffic:color:"+s.seed+":"+n)*VISITOR_COLORS.length),arrival:event,due:event+e.duration,pay:e.pay});
 }
}
