"use strict";
// A plane's service is independent of fleet groups and the rotating board.
const CONTRACT_REFRESH=12*3600000, TERMS=[[12,.10],[24,.15],[72,.25],[120,.35],[168,.40]];
function ensureServices(s){
 s.serviceStats??={completed:0,canceled:0,bonus:0,reputation:0,fees:0,relations:{},renewals:{}};
 s.serviceStats.relations??={};s.serviceStats.renewals??={};
}
function manualReady(p){return p.phase==="ready"&&!p.service}
function serviceCaps(s){const l=Math.max(0,Math.min(5,s.build.routeoffice||0));return {schedule:[0,2,5,10,15,20][l],contract:[0,1,2,4,6,8][l]}}
function serviceCount(s,type){return s.planes.filter(p=>p.service?.type===type).length}
function routeKind(m){return m.experimental?"Research":m.cat==="Cargo"?"Cargo":["General","Regional","Passenger"].includes(m.cat)?"Passenger":null}
function fixedRoute(s,code){const a=airportBy[code];return a&&code!==s.home?{...a,miles:Math.max(1,dist(airportBy[s.home],a)),event:"",boost:1}:null}
function serviceRoute(s,p){return fixedRoute(s,p.service.code)}
function scheduleDestinations(s,p){if(!p)return [];return nearby(s.home).filter(a=>routeAllowed(modelFor(p),a)&&(s.visits[a.code]?.count||0)>=5).map(a=>({...a,event:"",boost:1}))}
function cancelFee(s,p,t){
 const c=p?.service;if(c?.type!=="contract")return 0;
 const cycle=c.ms+waiting(s),remain=Math.max(0,c.end-t);
 return Math.round(.10*c.base*Math.min(remain,DAY_MS)/cycle);
}
function contractQuote(s,p,offer,t){
 const a=fixedRoute(s,offer.code),q=quote(s,p,a,false);
 const premium=Math.round(q.pay*offer.premium),upfront=Math.round(premium*.8),deferred=premium-upfront;
 const cycle=q.ms+waiting(s),cycles=Math.max(1,Math.ceil(offer.hours*HOUR_MS/cycle));
 return {...offer,base:q.pay,ms:q.ms,upfront,deferred,estimated:(q.pay+premium)*cycles,fee:Math.round(.10*q.pay*Math.min(offer.hours*HOUR_MS,DAY_MS)/cycle)};
}
function contractOffers(s,p,t){
 if(!p||!manualReady(p)||!routeKind(modelFor(p))||!s.build.routeoffice)return [];
 const kind=routeKind(modelFor(p)),period=Math.floor(t/CONTRACT_REFRESH),rng=code=>hash(s.seed+":"+period+":"+kind+":"+code);
 const available=nearby(s.home).filter(a=>routeAllowed(modelFor(p),a)&&!s.planes.some(q=>q.service?.type==="contract"&&q.service.code===a.code&&routeKind(modelFor(q))===kind));
 const known=available.filter(a=>(s.visits[a.code]?.count||0)>=5).sort((a,b)=>rng(a.code)-rng(b.code));
 const invitations=available.filter(a=>!s.visits[a.code]).sort((a,b)=>rng(a.code)-rng(b.code));
 const renew=s.serviceStats?.renewals||{},renewals=available.filter(a=>renew[kind+":"+a.code]?.until>t);
 const options=[...new Map([...renewals.slice(0,2),...known.slice(0,4),...invitations.slice(0,!known.length||rng("invitation")%3===0?1:0)].map(a=>[a.code,a])).values()];
 return options.map(a=>{
  const renewal=renew[kind+":"+a.code],isRenewal=renewal?.until>t;
  const familiarity=(s.visits[a.code]?.count||0)+(s.serviceStats?.relations[a.code]||0)*5;
  const maxTerm=familiarity>=30?5:familiarity>=15?4:familiarity>=5?3:2;
  const [hours,premium]=isRenewal?[renewal.hours,Math.min(.45,renewal.premium+(rng(a.code)%2?.05:0))]:TERMS[rng(a.code)%maxTerm];
  return contractQuote(s,p,{code:a.code,kind,hours,premium,renewal:!!isRenewal,id:[period,a.code,hours,Math.round(premium*100)].join("-")},t);
 });
}
function startSchedule(s,id,code,t){
 advance(s,t);const p=s.planes.find(x=>x.id===id);
 if(!p||!manualReady(p)||serviceCount(s,"schedule")>=serviceCaps(s).schedule)return false;
 const a=scheduleDestinations(s,p).find(x=>x.code===code);if(!a)return false;
 p.service={type:"schedule",code,start:t};
 if(takeoff(s,p,a,t,false,pruneLedger(s,t),groundContext(s)))return true;
 delete p.service;return false;
}
function stopSchedule(s,id,t){
 advance(s,t);const p=s.planes.find(x=>x.id===id);if(p?.service?.type!=="schedule")return false;
 delete p.service;if(p.phase==="ready")p.due=t+waiting(s);return true;
}
function acceptContract(s,id,offerId,t){
 advance(s,t);const p=s.planes.find(x=>x.id===id);
 if(!p||!manualReady(p)||serviceCount(s,"contract")>=serviceCaps(s).contract)return false;
 const q=contractOffers(s,p,t).find(x=>x.id===offerId);if(!q)return false;
 const service={type:"contract",code:q.code,kind:q.kind,start:t,end:t+q.hours*HOUR_MS,hours:q.hours,premium:q.premium,base:q.base,ms:q.ms,upfront:q.upfront,deferred:q.deferred,bank:0,trips:0};
 p.service=service;
 if(!takeoff(s,p,serviceRoute(s,p),t,false,pruneLedger(s,t),groundContext(s))){delete p.service;return false}
 delete s.serviceStats.renewals[q.kind+":"+q.code];return true;
}
function cancelContract(s,id,t){
 advance(s,t);const p=s.planes.find(x=>x.id===id),c=p?.service;
 if(c?.type!=="contract"||t>=c.end)return false;
 const fee=cancelFee(s,p,t);if(s.credits<fee)return false;
 s.credits-=fee;s.serviceStats.fees+=fee;if(s.study)s.study.contractFees=(s.study.contractFees||0)+fee;s.serviceStats.canceled++;delete p.service;delete p.tripDeferred;
 if(p.phase==="ready")p.due=t+waiting(s);return true;
}
function serviceTrip(s,p,a,t,manual){
 const c=p.service;if(!c)return quote(s,p,a,manual);
 if(manual||a.code!==c.code)return null;
 if(c.type==="schedule")return quote(s,p,a,false);
 if(t>=c.end)return null;
 return {pay:c.base+c.upfront,ms:c.ms,deferred:c.deferred};
}
function settleContract(s,p,t,firstDay){
 const c=p.service;if(c?.type!=="contract"||t<c.end||p.phase==="flying"||p.phase==="holding")return false;
 ensureServices(s);const st=s.serviceStats;
 if(c.trips){
  const bonus=c.bank;s.credits+=bonus;s.earned+=bonus;p.career.earned+=bonus;recordRevenue(s,"flights",bonus,t,firstDay);
  if(s.visits[c.code])s.visits[c.code].earned+=bonus;
  st.completed++;st.bonus+=bonus;st.reputation+=10;st.relations[c.code]=(st.relations[c.code]||0)+1;
  st.renewals[c.kind+":"+c.code]={hours:c.hours,premium:c.premium,until:t+DAY_MS};
 }
 delete p.service;delete p.tripDeferred;return true;
}
function serviceLanded(s,p,t,firstDay){
 const c=p.service;if(c?.type==="contract"&&p.tripDeferred!==undefined){c.bank+=p.tripDeferred;c.trips++}
 delete p.tripDeferred;settleContract(s,p,t,firstDay);
}
function serviceRateEstimate(s,p,t){const c=p.service;if(!c)return 0;if(c.type==="contract")return t>=c.end?0:(c.base+c.upfront+c.deferred)*HOUR_MS/(c.ms+waiting(s));const q=quote(s,p,serviceRoute(s,p),false);return q.pay*HOUR_MS/(q.ms+waiting(s))}
