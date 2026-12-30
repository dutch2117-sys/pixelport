"use strict";
// New services operate inside existing buildings. They have their own construction jobs.
BUILDINGS.push(
 {id:"authority",name:"Airport Authority",info:"Upgrade visitor contracts and service fees. Each new level requires a longer runway.",host:"tower",start:0,max:7,price:12000,secs:90,growth:4.5},
 {id:"retail",name:"Terminal gift shop",info:"Retail lease plus sales to passengers on owned and visiting flights.",host:"terminal",start:0,max:6,price:12000,secs:75,growth:5,passive:260,passiveGrowth:2.15,requires:{terminal:3}},
 {id:"lounge",name:"Passenger lounge",info:"Membership fees and passenger admissions in the regional concourse.",host:"regional",start:0,max:5,price:420000,secs:450,growth:4.1,passive:1200,passiveGrowth:2.15,requires:{regional:1,terminal:4}},
 {id:"warehouse",name:"Freight warehouse",info:"Storage leases plus handling fees for cargo movements.",host:"cargo",start:0,max:5,price:150000,secs:280,growth:4.4,passive:900,passiveGrowth:2.1,requires:{cargo:2}}
);
BUILDINGS.push(
 {id:"commercial",name:"Commercial passenger concourse",info:"Passenger certification path and new mainline jets. Expands the passenger pier. Each level adds 4 stands, +16% visitor fees and +20% business base income.",start:0,max:3,price:8000000,secs:3600,growth:3,requires:{run:7,regional:3,terminal:6,jetmaint:2},host:"regional"},
 {id:"freight",name:"Commercial freight center",info:"Cargo certification path and commercial freighters. Each level adds 4 stands, +16% visitor fees and +20% business base income.",start:0,max:3,price:8000000,secs:3600,growth:3,requires:{run:7,cargo:4,jetmaint:2},host:"cargo"},
 {id:"certification",name:"Commercial certification",info:"Qualify via passenger or cargo infrastructure, permanent reputation and a paid inspection.",start:0,max:1,price:25000000,secs:7200,growth:1,requires:{run:8},host:"ops"},
 {id:"projects",name:"Construction office",info:"Adds one independent construction slot per level (up to five total).",start:0,max:2,price:12000000,secs:1800,growth:3,requires:{certification:1,tower:4},host:"ground"}
);
BUILDINGS.push(
 {id:"routeoffice",name:"Route Office",info:"Unlock permanent routes and fixed-term contracts. Levels increase slots to 20 schedules and 8 contracts.",start:0,max:5,price:1200000,secs:600,growth:4,requires:{ops:1,regional:1},host:"ops"},
 {id:"intlservices",name:"International services office",info:"Upgrade airport services. Each level adds 23% visitor fees and 54% business base income to commercial rates.",start:0,max:2,price:100000000,secs:7200,growth:3.5,requires:{internationalcert:1},host:"ops"},
 {id:"internationalcert",name:"International certification",info:"Qualify via passenger or cargo level 2, reputation 500 and an eight-hour inspection.",start:0,max:1,price:180000000,secs:28800,growth:1,requires:{certification:1,run:8},host:"ops"}
);
BUILDINGS.push(
 {id:"passengerhub",name:"Passenger airline gates",info:"Separate airline leases. Each level adds one partnership slot and three dedicated gate units.",start:0,max:4,price:18000000,secs:3600,growth:3,requires:{commercial:1},host:"commercial"},
 {id:"cargohub",name:"Cargo airline gates",info:"Separate freight airline leases. Each level adds one partnership slot and three dedicated gate units.",start:0,max:4,price:18000000,secs:3600,growth:3,requires:{freight:1},host:"freight"},
 {id:"hotel",name:"Airport hotel",info:"Room leases and visitor stays.",start:0,max:4,price:1800000,secs:1800,growth:2.5,passive:160,passiveGrowth:2.15,requires:{commercial:1},activity:{passengers:1000}},
 {id:"mall",name:"Terminal retail district",info:"Commercial leases and passenger shopping.",start:0,max:4,price:3000000,secs:2400,growth:2.5,passive:260,passiveGrowth:2.15,requires:{commercial:2},activity:{passengers:5000}},
 {id:"premium",name:"Premium services center",info:"Business traveler services and passenger admissions.",start:0,max:4,price:4000000,secs:3600,growth:2.5,passive:360,passiveGrowth:2.15,requires:{commercial:2},activity:{passengers:15000}},
 {id:"logistics",name:"Logistics district",info:"Freight leases and cargo handling.",start:0,max:4,price:3000000,secs:2400,growth:2.5,passive:300,passiveGrowth:2.2,requires:{freight:1},activity:{cargo:100000}}
);
// Global certification and research are long-term, independent construction branches.
Object.assign(BUILDINGS.find(b=>b.id==="research"),{name:"Aerospace research center",info:"Unlock real scientific aircraft and research contracts. Supports grants and prepares for future spaceport development.",max:3,price:4500000000,secs:86400,growth:2.5,passive:9000,passiveGrowth:1.8,requires:{globalcert:1,jetmaint:4}});
BUILDINGS.push(
 {id:"globalcert",name:"Global hub certification",info:"Unlock the global flight board and widebody infrastructure. Requires international certification, mature passenger or cargo operations, and reputation.",start:0,max:1,price:6000000000,secs:172800,growth:1,requires:{internationalcert:1,intlservices:2,run:8,jetmaint:4},host:"ops"},
 {id:"widegate",name:"Widebody passenger terminal",info:"Adds four owned stands per level, widebody passenger jets and higher visitor fees.",start:0,max:3,price:1600000000,secs:43200,growth:3,requires:{globalcert:1,commercial:3},host:"commercial"},
 {id:"globalfreight",name:"Intercontinental freight terminal",info:"Adds four owned stands per level, heavy freighters and higher visitor fees.",start:0,max:3,price:1600000000,secs:43200,growth:3,requires:{globalcert:1,freight:3},host:"freight"},
 {id:"globalservices",name:"Global airport services",info:"Supports airport visitors and businesses. Increases global visitor fees and business base income.",start:0,max:3,price:2000000000,secs:43200,growth:2.8,requires:{globalcert:1},host:"ops"},
 {id:"aerospace",name:"Aerospace test facilities",info:"Research laboratories, telemetry and high-altitude test infrastructure. Complete scientific aircraft flights to qualify. Future spaceport preparation, not a launch facility.",start:0,max:2,price:10000000000,secs:172800,growth:3,requires:{research:2,globalcert:1},host:"research"}
);
function researchTrips(s){return [...s.planes,...(s.careers?.museum||[]),...(s.careers?.archive||[])].reduce((sum,p)=>sum+(modelBy[p.model]?.experimental?(p.career?.flights||0):0),0)}
function cargoLoad(m){return m.cat==="Cargo"?Math.round(350*m.run*m.run*(m.commercial?3:1)):0}
function ensureActivity(s){if(s.activity?.version!==1)s.activity={version:1,since:s.last,passengers:s.study?.passengers||0,guestPassengers:s.study?.guests||0,cargo:0,guestCargo:0,partnerPassengers:0,partnerCargo:0}}
function reputation(s){return Math.max(0,s.flights||0)+5*Object.keys(s.visits||{}).length+(s.serviceStats?.reputation||0)+(s.careers?.rep||0)}
function newStudy(s,t){return {since:t,active:0,aircraft:0,construction:0,purchases:0,passengers:0,guests:0,flights:s.flights,visits:s.traffic?.completed||0,earned:s.earned,visitor:s.traffic?.earned||0,business:facilityEarned(s),holding:holdingEarned(s),milestones:{},sales:0}}
function markStudy(s,name,t){if(s.study&&s.study.milestones[name]==null)s.study.milestones[name]=t}
function serviceRate(b){return [0,1,4.6,8.5,10.5,12,15.5,15.5,19.5][b.run]*(1+.38*(b.authority||0))}
function passengerLoad(m){
 if(m.cat==="Cargo"||m.cat==="Military"||m.cat==="Research")return 0;
 if(m.commercial)return m.pax;
 if(m.tier)return ({kingair:8,b1900:16,saab340:29,atr42:40,q400:65,atr72:60,erj145:42,crj200:42,crj700:60,e170:66,e190:87,a220:111})[m.id]||40;
 return ({connie:60,ju52:14,dc3:22,twinotter:16,c208:10,g650:12,pc24:7})[m.id]||Math.max(1,m.run*2-1);
}
function shopSale(id,l,m,pax){
 if(!l)return 0;
 switch(id){
  case "hotel":return Math.round(pax*l*1.1);
  case "mall":return Math.round(pax*l*2.2);
  case "premium":return Math.round(pax*l*3.3);
  case "logistics":return Math.round(cargoLoad(m)*l*.055);
  case "retail":return pax*l*2;
  case "lounge":return pax*l*3;
  case "warehouse":return m.cat==="Cargo"?l*m.run*95:0;
  case "fuel":return l*m.run*3;
  case "cafe":return pax*l;
  case "parking":return l>1?pax*(l-1):0;
  default:return 0;
 }
}
const SHOP_IDS=["retail","lounge","warehouse","fuel","cafe","parking","hotel","mall","premium","logistics"];
function processMovement(s,m,t,guest,firstDay,partner=false){
 ensureActivity(s);worldEventMovement(s,m,t,guest);const pax=passengerLoad(m),cargo=cargoLoad(m),activity=s.activity;activity.passengers+=pax;activity.cargo+=cargo;if(guest){activity.guestPassengers+=pax;activity.guestCargo+=cargo}if(partner){activity.partnerPassengers+=pax;activity.partnerCargo+=cargo}
 const a=s.study;if(!a)return;
 a.passengers+=pax;if(guest)a.guests+=pax;
 let total=0;for(const id of SHOP_IDS){
  const credit=shopSale(id,s.build[id],m,pax);if(!credit)continue;
  s.facilities.earned[id]+=credit;total+=credit;
 }
 if(total){a.sales+=total;s.earned+=total;s.credits+=total;recordRevenue(s,"facilities",total,t,firstDay)}
 markStudy(s,guest?"First visitor":"First landing",t);
}
function baseRate(s,b,l){
 const base=facilityRate(b,l);if(!base||!s.study)return base;
 const factor=[0,1,2.2,4.5,7,10,10,14,17][s.build.run];
 return Math.round(base*factor*(1+.20*((s.build.commercial||0)+(s.build.freight||0)))*(1+.54*(s.build.intlservices||0))*(1+.11*((s.build.widegate||0)+(s.build.globalfreight||0))+.12*(s.build.globalservices||0))*(b.id==="museum"?(1+.08*collectionCount(s,"Historical"))*(1+museumBonus(s)):1));
}
function salesForecast(s,t){
 const sales=Object.fromEntries(SHOP_IDS.map(id=>[id,0]));
 if(!s.study)return sales;
 const policy=visitorPolicy(s),rate=independentVisitorHourly(s)/policy.meanPay;
 function add(m,n){const pax=passengerLoad(m);for(const id of SHOP_IDS)sales[id]+=n*shopSale(id,s.build[id],m,pax)}
 for(const e of policy.entries)add(e.model,rate*e.weight/policy.total);
 for(const a of s.partners?.agreements||[])if(!a.ended)add(modelBy[a.model],HOUR_MS/a.interval);
 for(const p of s.planes){
  if(!autoEnabled(s,p)||(p.phase==="holding"||p.phase==="delivering"))continue;
  const opts=p.service?[serviceRoute(s,p)]:effectiveStrategy(s,p)==="random"?preferredOptions(s,p,t):[autoChoose(s,p,t)];
  const ms=p.service?.type==="contract"?p.service.ms:opts.reduce((n,a)=>n+quote(s,p,a).ms,0)/opts.length;
  add(modelFor(p),HOUR_MS/(ms+waiting(s)));
 }
 return sales;
}
function businessEstimate(s,t){return facilityHourly(s)+Object.values(salesForecast(s,t)).reduce((a,b)=>a+b,0)}

/* 0.7.3: regional demand is deterministic and hosted events use absolute timestamps. */
const WORLD_WINDOW=72*3600000;
const WORLD_REGIONS=["North America","South America","Europe","Africa","Asia","Oceania"];
const WORLD_TRENDS=["Tourism surge","Trade season","Aviation festival","Business travel"];
function worldDemand(home,t){
 const cycle=Math.floor(t/WORLD_WINDOW),region=airportBy[home]?.region||"North America";
 const far=WORLD_REGIONS.filter(r=>r!==region),other=far[((cycle%far.length)+far.length)%far.length];
 return {cycle,end:(cycle+1)*WORLD_WINDOW,local:{region,bonus:1.12,label:"Regional travel"},international:{region:other,bonus:1.25,label:WORLD_TRENDS[((cycle%4)+4)%4]}};
}
function demandRoute(home,t,a){
 const d=worldDemand(home,t),trend=[d.local,d.international].find(r=>r.region===a.region);
 if(!trend||a.circuit)return a;
 const previous=a.boost||1;
 return {...a,boost:Math.max(previous,trend.bonus),event:previous>trend.bonus?a.event:trend.label+" +"+Math.round((trend.bonus-1)*100)+"%",demand:trend.label,demandBonus:trend.bonus};
}
const HOST_EVENTS=[
 {id:"flyin",name:"Community fly-in",description:"Welcome visiting aircraft to your airport.",goal:"visiting aircraft services",target:12,reward:4000,requires:{run:1},kind:"visitor"},
 {id:"tourism",name:"Regional travel festival",description:"Bring travelers home on your own passenger aircraft.",goal:"owned passenger flights",target:16,reward:18000,requires:{terminal:3},kind:"passenger"},
 {id:"airshow",name:"Heritage airshow",description:"Showcase your active historical and military aircraft.",goal:"owned historical or military flights",target:10,reward:30000,requires:{museum:1},kind:"heritage"},
 {id:"cargo",name:"Cargo trade expo",description:"Demonstrate the airport's freight capabilities.",goal:"owned cargo flights",target:12,reward:42000,requires:{cargo:2},kind:"cargo"},
 {id:"summit",name:"International aviation summit",description:"Complete commercial passenger or cargo services.",goal:"owned commercial flights",target:24,reward:1000000,requires:{internationalcert:1},kind:"commercial"}
];
function ensureWorldEvents(s){
 const w=s.worldEvents;
 if(!w||w.version!==1||!Array.isArray(w.pending)||!Array.isArray(w.history))s.worldEvents={version:1,active:null,pending:[],history:[],lastCycle:null,completed:0,totalEarned:0};
 return s.worldEvents;
}
function hostMatches(o,m,guest){
 if(o.kind==="visitor")return guest;
 if(guest)return false;
 if(o.kind==="heritage")return ["Historical","Military"].includes(m.cat);
 if(o.kind==="cargo")return m.cat==="Cargo";
 if(o.kind==="commercial")return !!m.commercial;
 return passengerLoad(m)>0&&m.cat!=="Cargo";
}
function hostRequirements(s,o){
 const missing=Object.entries(o.requires).filter(([id,l])=>(s.build[id]||0)<l).map(([id,l])=>buildingBy[id].name+" "+l);
 if(o.kind!=="visitor"&&!s.planes.some(p=>p.phase!=="delivering"&&hostMatches(o,modelFor(p),false)))missing.push("An eligible active aircraft");
 return missing;
}
function hostEvent(s,id,t){
 advance(s,t);const w=ensureWorldEvents(s),o=HOST_EVENTS.find(x=>x.id===id),cycle=Math.floor(t/WORLD_WINDOW);
 if(!o||w.active||w.lastCycle===cycle||hostRequirements(s,o).length)return false;
 w.lastCycle=cycle;w.active={id:cycle+":"+id,type:id,start:t,end:t+WORLD_WINDOW,progress:0,target:o.target,reward:o.reward};return true;
}
function worldEventMovement(s,m,t,guest){
 const a=s.worldEvents?.active;if(!a||a.progress>=a.target||t<a.start||t>a.end)return;
 const o=HOST_EVENTS.find(x=>x.id===a.type);if(o&&hostMatches(o,m,guest))a.progress++;
}
function finishWorldEvents(s,t){
 const w=ensureWorldEvents(s),a=w.active;if(!a)return;
 if(a.progress>=a.target){w.pending.push({...a});w.completed++;w.active=null}
 else if(t>=a.end){w.history.unshift({type:a.type,status:"expired",time:a.end});w.history=w.history.slice(0,12);w.active=null}
}
function claimWorldEvent(s,id,t){
 advance(s,t);const w=ensureWorldEvents(s),i=w.pending.findIndex(a=>a.id===id);if(i<0)return false;
 const a=w.pending.splice(i,1)[0];s.credits+=a.reward;w.totalEarned+=a.reward;
 w.history.unshift({type:a.type,status:"claimed",time:t,reward:a.reward});w.history=w.history.slice(0,12);return true;
}
