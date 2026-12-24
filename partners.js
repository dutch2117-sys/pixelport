"use strict";
// Dedicated airline leases; independent traffic and owned stands are unaffected.
const PARTNER_WINDOW=12*3600000;
const AIRLINES=[
 ["prairie","PrairieLink","passenger","#46a8e8","North America",["atr72","e190","a220","a320","a321xlr","b1900","a320n","b752"]],
 ["aurora","Aurora Regional","passenger","#8b79d8","Europe",["atr42","a220","e190","atr72","a223","a321xlr"]],
 ["pacific","Pacific Crest","passenger","#e6ad47","Asia",["atr72","a220","e190","a320n","a321xlr"]],
 ["southern","Southern Cross Air","passenger","#e87679","Oceania",["atr72","e190","a220","a320","a321xlr"]],
 ["meridian","Meridian Airways","passenger","#50bca1","Africa",["atr72","e190","a220","a320","a321xlr"]],
 ["andes","Andes Express","passenger","#e38c49","South America",["atr42","atr72","e190"]],
 ["atlas","Atlas Parcel","cargo","#e4b842","North America",["an26","sky","b738f","b763f","b748f","beluga"]],
 ["northstar","Northstar Freight","cargo","#637fc2","Europe",["an26","beluga","b738f","b763f","b748f"]],
 ["silk","Silk Route Logistics","cargo","#df7775","Asia",["an26","b738f","b763f","b748f","beluga"]],
 ["cape","Cape Cargo","cargo","#76bd89","Africa",["sky","an26","beluga"]],
 ["ocean","Oceanic Freight","cargo","#46b4c7","Oceania",["an26","b738f","b763f","b748f","beluga"]],
 ["condor","Condor Logistics","cargo","#b27bc0","South America",["an26","sky","b748f"]]
].map(([id,name,kind,color,region,models])=>({id,name,kind,color,region,models}));
const airlineBy=Object.fromEntries(AIRLINES.map(a=>[a.id,a]));
function hubId(kind){return kind==="cargo"?"cargohub":"passengerhub"}
function hubCapacity(s,kind){const level=s.build[hubId(kind)]||0;return {slots:level,units:level*3}}
function ensurePartners(s){if(s.partners?.version!==1||!Array.isArray(s.partners.agreements)||!Array.isArray(s.partners.active))s.partners={version:1,agreements:[],active:[],history:{},earned:0,leaseEarned:0,completed:0,serial:0}}
function partnerUsage(s,kind){const a=s.partners?.agreements.filter(p=>p.kind===kind)||[];return {slots:a.length,units:a.reduce((n,p)=>n+p.units,0)}}
function partnerUnits(m){return m.run>=8?3:m.run>=7?2:1}
function partnerFee(s,m){return Math.round(visitorPay(s,m)*.36)}
function partnerInterval(m){return (m.run>=8?15:m.run>=7?12:8)*60000}
function partnerOffers(s,t){
 const period=Math.floor(t/PARTNER_WINDOW),p=s.partners;
 return AIRLINES.filter(a=>!p?.agreements.some(x=>x.airline===a.id)).map(a=>{
  const history=p?.history[a.id],renew=history&&history.until>=t;
  const models=a.models.map(id=>modelBy[id]).filter(m=>m&&!requirement(s,m,true)&&nearby(s.home).some(x=>x.miles<=m.range));
  if(!models.length)return null;
  const m=models.find(x=>renew&&x.id===history.model)||models[Math.floor(rand(a.id+":"+s.seed+":"+period)*models.length)];
  const origins=nearby(s.home).filter(x=>x.miles<=m.range),preferred=origins.filter(x=>x.region===a.region),pool=(preferred.length?preferred:origins).slice(0,30),from=pool[Math.floor(rand("origin:"+a.id+":"+s.seed+":"+period)*pool.length)].code;
  const interval=partnerInterval(m),total=partnerFee(s,m),pay=Math.round(total*.75),lease=Math.round(total*.25*HOUR_MS/interval),units=partnerUnits(m),days=2+Math.floor(rand("term:"+a.id+":"+period)*4);
  return {id:a.id+":"+period,airline:a.id,kind:a.kind,model:m.id,from,interval,pay,lease,units,days,terms:renew?history.terms:0};
 }).filter(Boolean)
}
function partnerSpace(s,o){
 const cap=hubCapacity(s,o.kind),used=partnerUsage(s,o.kind);if(used.slots>=cap.slots)return -1;
 for(let stand=0;stand+o.units<=cap.units;stand++)if(!s.partners.agreements.some(a=>a.kind===o.kind&&stand<a.stand+a.units&&stand+o.units>a.stand))return stand;
 return -1
}
function startPartner(s,id,t){advance(s,t);const o=partnerOffers(s,t).find(o=>o.id===id);if(!o)return false;const stand=partnerSpace(s,o);if(stand<0)return false;
 s.partners.agreements.push({...o,stand,terms:o.terms,auto:false,permanent:o.terms>=2,end:o.terms>=2?null:t+o.days*DAY_MS,next:t+20000,visits:0,carry:0});delete s.partners.history[o.airline];return true}
function togglePartner(s,id,t){advance(s,t);const a=s.partners.agreements.find(x=>x.airline===id&&!x.ended&&!x.permanent);if(!a)return false;a.auto=!a.auto;return true}
function stopPartner(s,id,t){advance(s,t);const a=s.partners.agreements.find(x=>x.airline===id&&!x.ended);if(!a)return false;a.ended=true;a.next=null;a.end=null;cleanPartners(s);return true}
function cleanPartners(s){s.partners.agreements=s.partners.agreements.filter(a=>!a.ended||s.partners.active.some(v=>v.airline===a.airline))}
function partnerHourly(s){return (s.partners?.agreements||[]).reduce((n,a)=>n+(a.ended?0:(a.lease||0)+a.pay*HOUR_MS/a.interval),0)}
function partnerCredit(s,pay,t,firstDay){if(!pay)return;s.partners.earned+=pay;s.traffic.earned+=pay;s.credits+=pay;s.earned+=pay;recordRevenue(s,"visitors",pay,t,firstDay)}
function advancePartners(s,lim,firstDay,from){
 const p=s.partners;if(!p||!s.traffic)return;
 let cursor=from;
 function leaseUntil(end){while(cursor<end){const z=Math.min(end,(Math.floor(cursor/DAY_MS)+1)*DAY_MS);for(const a of p.agreements)if(!a.ended&&a.lease){const n=(a.carry||0)+(z-cursor)*a.lease,pay=Math.floor(n/HOUR_MS);a.carry=n%HOUR_MS;p.leaseEarned=(p.leaseEarned||0)+pay;partnerCredit(s,pay,z-1,firstDay)}cursor=z}}
 while(true){
  let event=Infinity,type="",item=null;
  for(const v of p.active)if(v.due<event){event=v.due;type="depart";item=v}
  for(const a of p.agreements)if(!a.ended&&a.end!=null&&a.end<event){event=a.end;type="expire";item=a}
  for(const a of p.agreements)if(!a.ended&&a.next!=null&&a.next<event){event=a.next;type="arrive";item=a}
  if(event>lim){leaseUntil(lim);break}leaseUntil(event);
  if(type==="depart"){
   const v=item,a=p.agreements.find(a=>a.airline===v.airline);p.active=p.active.filter(x=>x!==v);
   if(a)a.visits++;p.completed++;s.traffic.completed++;partnerCredit(s,v.pay,event,firstDay);
   processMovement(s,modelBy[v.model],event,true,firstDay,true);cleanPartners(s)
  }else if(type==="expire"){
   const a=item;if(a.visits>0)a.terms++;
   if(a.auto&&a.visits>0){a.permanent=a.terms>=2;a.end=a.permanent?null:event+a.days*DAY_MS;const total=partnerFee(s,modelBy[a.model]);a.pay=Math.round(total*.75);a.lease=Math.round(total*.25*HOUR_MS/a.interval);a.visits=0}
   else{p.history[a.airline]={terms:a.terms,model:a.model,until:event+DAY_MS};a.ended=true;a.end=null;a.next=null;cleanPartners(s)}
  }else{
   const a=item;a.next=event+a.interval;
   if(!p.active.some(v=>v.airline===a.airline))p.active.push({id:++p.serial,airline:a.airline,kind:a.kind,model:a.model,from:a.from,stand:a.stand,units:a.units,color:0,arrival:event,due:event+visitorDuration(s,modelBy[a.model]),pay:a.pay})
  }
 }
}
