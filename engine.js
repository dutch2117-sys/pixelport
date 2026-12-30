"use strict";
// Simulation uses absolute timestamps, including while the browser is closed.
const BOARD_MS=30*60*1000, SPECIAL_MS=72*3600*1000, WAIT=[15,12,10,7,5,3,1], SAVE_KEY="pixelport-v01";
const airportBy=Object.fromEntries(AIRPORTS.map(x=>[x.code,x])), modelBy=Object.fromEntries(MODELS.map(x=>[x.id,x])), buildingBy=Object.fromEntries(BUILDINGS.map(x=>[x.id,x]));
const fmt=n=>Math.round(n).toLocaleString("en-US"), money=n=>fmt(n)+" AC";
function timeText(ms){let s=Math.max(0,Math.ceil(ms/1000)), h=Math.floor(s/3600), m=Math.floor(s%3600/60), sec=s%60;if(h>=24)return Math.floor(h/24)+"d "+h%24+"h";if(h)return h+"h "+String(m).padStart(2,"0")+"m";return m+":"+String(sec).padStart(2,"0")}
function hash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rand(str){return hash(str)/4294967296}
function dist(a,b){let t=Math.PI/180,lat=(b.lat-a.lat)*t,lon=(b.lon-a.lon)*t,x=Math.sin(lat/2)**2+Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(lon/2)**2;return Math.round(3958.8*2*Math.asin(Math.min(1,Math.sqrt(x))))}
const neighbors=new Map(),boardCache=new Map();
// Curated gameplay hubs, not current runway/operational data. Home airport may be developed to these standards.
const GLOBAL_AIRPORTS=new Set("ATL JFK EWR BOS IAD ORD IAH DFW DEN LAX SFO SEA MIA MCO PHX MSP DTW PHL CLT SLC LAS SAN HNL ANC MEM SDF CVG YYZ YVR YUL YYC MEX CUN GDL PTY BOG LIM SCL EZE GRU GIG BSB UIO LHR LGW STN MAN EDI CDG ORY AMS FRA MUC DUS BER MAD BCN LIS FCO MXP VIE ZRH GVA BRU CPH ARN OSL HEL DUB WAW PRG BUD ATH IST SAW DOH DXB AUH JED RUH MCT BAH KWI CAI CMN ALG TUN ADD NBO JNB CPT LOS ACC DKR DEL BOM BLR HYD MAA CCU CMB KHI LHE DAC BKK HKT SIN KUL CGK DPS MNL HAN SGN HKG TPE ICN NRT HND KIX NGO PEK PKX PVG CAN SZX CTU TFU HGH XMN XIY KMG SYD MEL BNE PER ADL AKL CHC NAN GUM PPT SVO LED TBS EVN ALA TAS KIX VVO".split(" "));
function routeAllowed(m,a){return !!a&&a.miles<=m.range&&(!m.widebody||GLOBAL_AIRPORTS.has(a.code)||a.circuit)}
function boardStage(s){return s.build.globalcert?"global":s.build.internationalcert?"international":(s.build.regional||0)>0}

function nearby(home){if(!neighbors.has(home)){const h=airportBy[home];neighbors.set(home,AIRPORTS.filter(a=>a.code!==home).map(a=>({...a,miles:dist(h,a)})).sort((a,b)=>a.miles-b.miles));}return neighbors.get(home)}
function boardFor(home,t,expanded=false){const key=home+":"+Math.floor(t/BOARD_MS),cacheKey=key+(expanded==="global"?":global":expanded==="international"?":international":expanded?":regional":"");if(boardCache.has(cacheKey))return boardCache.get(cacheKey);const all=nearby(home),selected=[],add=a=>{if(a&&!selected.some(x=>x.code===a.code))selected.push(a)};add(all[0]); // guaranteed nearest + tightly spaced range bands
 const bands=[[0,100,2],[100,250,2],[250,500,2],[500,800,2],[800,1400,1],[1400,2500,1],[2500,4500,1],[4500,20000,1]];
 for(const [lo,hi,count] of bands){let pool=all.filter(a=>a.miles>=lo&&a.miles<hi&&!selected.some(x=>x.code===a.code));pool=pool.map(a=>({a,rank:hash(key+":"+a.code)})).sort((a,b)=>a.rank-b.rank).map(x=>x.a);for(let i=0;i<count;i++)add(pool[i]);}
 for(const m of MODELS){if(!selected.some(a=>a.miles<=m.range))add(all.find(a=>a.miles<=m.range));}
 for(let i=0;selected.length<10&&i<all.length;i++)add(all[i]);
 if(expanded){for(const [lo,hi,count] of [[500,1000,1],[1000,1700,2],[1700,2500,2],[2500,3700,2]]){const pool=all.filter(a=>a.miles>=lo&&a.miles<hi&&!selected.some(x=>x.code===a.code)).map(a=>({a,rank:hash(key+":regional:"+a.code)})).sort((a,b)=>a.rank-b.rank).map(x=>x.a);for(let i=0;i<count;i++)add(pool[i])}}
 if(expanded==="international"||expanded==="global"){for(const [lo,hi,count] of [[3700,4500,2],[4500,5400,2],[5400,6500,2]]){const pool=all.filter(a=>a.miles>=lo&&a.miles<hi&&!selected.some(x=>x.code===a.code)).map(a=>({a,rank:hash(key+":international:"+a.code)})).sort((a,b)=>a.rank-b.rank);for(let i=0;i<count;i++)add(pool[i]?.a)}}
 if(expanded==="global"){
  for(const [lo,hi,count] of [[0,1000,3],[1000,2500,3],[2500,4500,3],[4500,6500,3],[6500,8000,3],[8000,10001,3],[10001,13000,2]]){
   const pool=all.filter(a=>GLOBAL_AIRPORTS.has(a.code)&&a.miles>=lo&&a.miles<hi&&!selected.some(x=>x.code===a.code)).sort((a,b)=>hash(key+":global:"+a.code)-hash(key+":global:"+b.code));
   for(let i=0;i<count;i++)add(pool[i]);
  }
 }
 const board=selected.slice(0,expanded==="global"?49:expanded==="international"?27:expanded?21:14).sort((a,b)=>a.miles-b.miles).map(a=>{const roll=rand(key+":"+a.code+":event"),event=roll<.24?EVENTS[Math.floor(rand(key+":"+a.code+":type")*EVENTS.length)]:null;return demandRoute(home,t,{...a,event:event?event[0]:"",boost:event?event[1]:1})});boardCache.set(cacheKey,board);if(boardCache.size>180)boardCache.delete(boardCache.keys().next().value);return board;
}
function specialFor(t){const i=Math.floor(t/SPECIAL_MS), candidates=["c172","pa28","cub","t6","c182","spitfire","dc3","c208"];return candidates[((i%candidates.length)+candidates.length)%candidates.length]}
function specialOffers(t){const pool=MODELS.filter(m=>m.tier),i=Math.floor(t/SPECIAL_MS);return [specialFor(t),pool[((i%pool.length)+pool.length)%pool.length].id,AVIATION[((i%AVIATION.length)+AVIATION.length)%AVIATION.length].id,[...COMMERCIAL,...INTERNATIONAL][((i%20)+20)%20].id,GLOBAL_FLEET[((i%GLOBAL_FLEET.length)+GLOBAL_FLEET.length)%GLOBAL_FLEET.length].id]}
function modelFor(p){return modelBy[p.model]}
// Fleet groups are optional; legacy/ungrouped aircraft retain the airport-wide automatic strategy.
const STRATEGIES=[["rate","Highest AC/min (flight time)"],["income","Highest payout"],["explore","New destinations"],["events","Special events"],["short","Shortest flights"],["long","Longest flights"],["efficiency","Highest AC/hr (incl. wait)"],["missions","Assignments first"],["random","Random destinations"]];
const strategyValid=x=>STRATEGIES.some(([id])=>id===x);
const strategyName=x=>STRATEGIES.find(([id])=>id===x)?.[1]||"Random destinations";
function ensureFleetGroups(s){
 if(!Array.isArray(s.groups))s.groups=[];
 const seen=new Set();s.groups=s.groups.filter(g=>{if(!g||typeof g.id!=="string"||!/^g[1-9]\d*$/.test(g.id)||seen.has(g.id)||typeof g.name!=="string"||!g.name.trim())return false;seen.add(g.id);g.name=g.name.trim().slice(0,36);if(!strategyValid(g.strategy))g.strategy="rate";return true});
 s.nextGroupId=Math.max(Number.isSafeInteger(s.nextGroupId)?s.nextGroupId:1,1,...s.groups.map(g=>+g.id.slice(1)+1));
 for(const p of s.planes)if(p.groupId&&!seen.has(p.groupId))delete p.groupId;
}
function groupFor(s,p){return p.groupId&&(s.groups||[]).find(g=>g.id===p.groupId)||null}
function groupScopeMatches(p,scope){return scope==="all"||scope==="ungrouped"&&!p.groupId||p.groupId===scope}
function createGroup(s,name,strategy="rate"){
 name=String(name||"").trim().slice(0,36);if(!name||!strategyValid(strategy)||s.groups.some(g=>g.name.toLowerCase()===name.toLowerCase()))return null;
 const g={id:"g"+s.nextGroupId++,name,strategy,autoDispatch:true};s.groups.push(g);return g;
}
function renameGroup(s,id,name){const g=s.groups.find(g=>g.id===id);name=String(name||"").trim().slice(0,36);if(!g||!name||s.groups.some(x=>x.id!==id&&x.name.toLowerCase()===name.toLowerCase()))return false;g.name=name;return true}
function setGroupStrategy(s,id,strategy){const g=s.groups.find(g=>g.id===id);if(!g||!strategyValid(strategy))return false;g.strategy=strategy;return true}
function assignGroup(s,ids,id){if(id&&!s.groups.some(g=>g.id===id))return 0;const wanted=new Set(ids);let moved=0;for(const p of s.planes){if(wanted.has(p.id)&&(p.groupId||"")!==(id||"")){if(id)p.groupId=id;else delete p.groupId;moved++}}return moved}
function deleteGroup(s,id){if(!s.groups.some(g=>g.id===id))return false;assignGroup(s,s.planes.filter(p=>p.groupId===id).map(p=>p.id),"");s.groups=s.groups.filter(g=>g.id!==id);return true}
function effectiveStrategy(s,p){return s.build.ops?(groupFor(s,p)?.strategy||s.strategy):"random"}
// Owned ground capacity is independent of visitor stands and does not cap ownership.
const HOLDING_FRACTION=.10;
function newOperations(){return {version:1,autoDispatch:true,holdingEarned:0,nextQueueId:1}}
function hasOperations(s){return s.operations?.version===1}
function ownedCapacity(build){return 5+3*(Math.max(1,Math.min(10,build.apron||1))-1)+4*Math.max(0,Math.min(4,build.regional||0))+4*(build.commercial||0)+4*(build.freight||0)+4*(build.widegate||0)+4*(build.globalfreight||0)}
function autoEnabled(s,p){return !!p.service|| !hasOperations(s)||s.operations.autoDispatch!==false&&groupFor(s,p)?.autoDispatch!==false}
function holdingEarned(s){return s.operations?.holdingEarned||0}
function holdingHourly(s){return s.planes.reduce((n,p)=>n+(p.phase==="holding"&&p.holdReason==="arrival"?(p.holdRate||0):0),0)}
function groundStatus(s){const ready=s.planes.filter(p=>p.phase==="ready").length,airborne=s.planes.filter(p=>p.phase==="flying").length,queued=s.planes.filter(p=>p.phase==="holding");return {ready,airborne,queued:queued.length,holding:queued.filter(p=>p.holdReason==="arrival").length,deliveries:queued.filter(p=>p.holdReason==="delivery").length,capacity:ownedCapacity(s.build),rate:holdingHourly(s)}}
function holdingQueue(s){return s.planes.filter(p=>p.phase==="holding").sort((a,b)=>(a.queueOrder||0)-(b.queueOrder||0)||a.id-b.id)}
function groundContext(s){return {enabled:hasOperations(s),parked:s.planes.reduce((n,p)=>n+(p.phase==="ready"?1:0),0),capacity:ownedCapacity(s.build),queue:holdingQueue(s),head:0,onPark:null}}
function setAirportAuto(s,on,t){advance(s,t);s.operations.autoDispatch=!!on;if(on)advance(s,t);return true}
function setGroupAuto(s,id,on,t){advance(s,t);const g=s.groups.find(g=>g.id===id);if(!g)return false;g.autoDispatch=!!on;if(on)advance(s,t);return true}
function queueForStand(s,p,t,reason,ctx){
 p.phase="holding";p.holdReason=reason;p.holdSince=t;p.holdPaidAt=t;p.queueOrder=s.operations.nextQueueId++;
 // No fictional revenue for a newly purchased aircraft that has not flown a paid route yet.
 // Completed flights earn 10% of their booked flight's regular automatic cycle rate, frozen at arrival.
 p.holdRate=reason==="arrival"?Math.max(1,Math.round(HOLDING_FRACTION*(p.pay/(p.manual?1.05:1))*HOUR_MS/(Math.max(120000,t-p.started)+waiting(s)))):0;
 if(ctx)ctx.queue.push(p);
}
function accrueHolding(s,p,to,firstDay){
 if(p.phase!=="holding"||p.holdReason!=="arrival"||!(p.holdRate>0)||to<=p.holdPaidAt)return;
 const rate=p.holdRate,firstMs=firstDay*DAY_MS;let cursor=p.holdPaidAt;
 const accrue=(a,z,track)=>{if(z<=a)return;const dt=z-a,num=(p.holdCarry||0)+(dt%HOUR_MS)*rate,pay=Math.floor(dt/HOUR_MS)*rate+Math.floor(num/HOUR_MS);p.holdCarry=num%HOUR_MS;if(pay){s.operations.holdingEarned+=pay;s.earned+=pay;s.credits+=pay;if(track)recordRevenue(s,"holding",pay,z-1,firstDay)}};
 if(cursor<firstMs){const end=Math.min(to,firstMs);accrue(cursor,end,false);cursor=end}
 while(cursor<to){const end=Math.min(to,(Math.floor(cursor/DAY_MS)+1)*DAY_MS);accrue(cursor,end,true);cursor=end}
 p.holdPaidAt=to;
}
function clearHolding(p){delete p.holdReason;delete p.holdSince;delete p.holdPaidAt;delete p.holdRate;delete p.queueOrder}
function parkReady(s,p,t){p.phase="ready";p.readySince=t;p.due=t+waiting(s);clearHolding(p)}
function fillGround(s,t,firstDay,ctx){
 if(!ctx.enabled)return 0;let count=0;
 while(ctx.parked<ctx.capacity&&ctx.head<ctx.queue.length){const p=ctx.queue[ctx.head++];if(p.phase!=="holding")continue;
  if(p.holdReason==="arrival"){accrueHolding(s,p,t,firstDay);land(s,p,t,firstDay)}else parkReady(s,p,t);
  ctx.parked++;count++;if(ctx.onPark)ctx.onPark(p);
 }
 if(ctx.head>128&&ctx.head*2>=ctx.queue.length){ctx.queue.splice(0,ctx.head);ctx.head=0}
 return count;
}
function arriveOwned(s,p,t,firstDay,ctx){
 if(!ctx.enabled){land(s,p,t,firstDay);return}
 if(ctx.parked<ctx.capacity&&ctx.head>=ctx.queue.length){land(s,p,t,firstDay);ctx.parked++;if(ctx.onPark)ctx.onPark(p)}
 else{queueForStand(s,p,t,"arrival",ctx);fillGround(s,t,firstDay,ctx)}
}
function takeoff(s,p,a,t,manual,firstDay,ctx){
 if(!depart(s,p,a,t,manual))return false;
 if(ctx.enabled){ctx.parked--;fillGround(s,t,firstDay,ctx)}
 return true;
}
function manualStrategy(s,p,override){return strategyValid(override)?override:groupFor(s,p)?.strategy||(s.build.ops&&strategyValid(s.strategy)?s.strategy:"rate")}
function activeDestinations(s){return new Set(s.planes.filter(p=>(p.phase==="flying"||p.phase==="holding"&&p.holdReason==="arrival")&&!p.circuit&&p.dest).map(p=>p.dest))}
function preferredOptions(s,p,t,manual=false){
 const all=options(s,p,t),g=(manual||s.build.ops)?groupFor(s,p):null;
 if(!g)return all;
 const region=g.region&&g.region!=="all"?g.region:null,duration=g.duration||"any";
 const dur=a=>{const n=quote(s,p,a,false).ms;return duration==="short"?n<=30*60000:duration==="medium"?n>30*60000&&n<=2*HOUR_MS:duration==="long"?n>2*HOUR_MS:true};
 const match=a=>!region||a.region===region;
 const both=all.filter(a=>match(a)&&dur(a));if(both.length)return both;
 const geo=all.filter(match);if(region&&geo.length)return geo;
 const time=all.filter(dur);return time.length?time:all;
}
function chooseRoute(s,p,t,strat,manual=false,reserved=null){
 const choices=preferredOptions(s,p,t,manual),g=(manual||s.build.ops)?groupFor(s,p):null,secondary=strategyValid(g?.secondary)?g.secondary:null;
 if(strat==="random"||!strategyValid(strat))return choices[Math.floor(rand(s.seed+":"+p.id+":"+(manual?Math.floor(t/BOARD_MS):t))*choices.length)];
 if((strat==="explore"||secondary==="explore")&&!reserved)reserved=activeDestinations(s);
 const score=(a,st)=>{const q=quote(s,p,a,manual),rate=q.pay/q.ms;
  if(st==="explore"){const fresh=!a.circuit&&a.code!==s.home&&!s.visits[a.code];return fresh?(reserved?.has(a.code)?1:2):0}
  if(st==="rate")return rate;
  if(st==="income")return q.pay;
  if(st==="efficiency")return q.pay/(q.ms+waiting(s));
  if(st==="missions")return Number(assignment(modelFor(p),a));
  if(st==="events")return a.boost||1;
  if(st==="short")return -q.ms;
  if(st==="long")return a.miles;
  return rate;
 };
 let best=choices[0],primary=score(best,strat),tie=score(best,secondary|| (strat==="rate"||strat==="efficiency"||strat==="long"?"income":"rate"));
 for(let i=1;i<choices.length;i++){const a=choices[i],v=score(a,strat),z=score(a,secondary||(strat==="rate"||strat==="efficiency"||strat==="long"?"income":"rate"));if(v>primary||v===primary&&z>tie){best=a;primary=v;tie=z}}
 return best;
}
function batchPlan(s,t,scope="all",override="group"){
 const reserved=activeDestinations(s),plan=[];
 for(const p of s.planes){if(!manualReady(p)||!groupScopeMatches(p,scope))continue;const strat=manualStrategy(s,p,override),a=chooseRoute(s,p,t,strat,true,reserved),q=quote(s,p,a,false);
  const fresh=!a.circuit&&a.code!==s.home&&!s.visits[a.code]&&!reserved.has(a.code);if(!a.circuit)reserved.add(a.code);
  plan.push({id:p.id,code:a.code,city:a.city,circuit:!!a.circuit,pay:q.pay,ms:q.ms,mission:assignment(modelFor(p),a)?modelFor(p).mission:"",strategy:strat,fresh})
 }return plan;
}
function dispatchBatch(s,t,scope="all",override="group"){
 advance(s,t);return sendPlan(s,t,batchPlan(s,t,scope,override));
}
// Caller has advanced the simulation. Only dispatch the original ready snapshot.
function sendPlan(s,t,plan){
 const byId=new Map(s.planes.map(p=>[p.id,p])),ctx=groundContext(s),firstDay=pruneLedger(s,t);let count=0,pay=0,fresh=0;
 for(const item of plan){const p=byId.get(item.id);if(!p||!manualReady(p))continue;const a=options(s,p,t).find(a=>a.code===item.code);if(a&&takeoff(s,p,a,t,false,firstDay,ctx)){count++;pay+=p.pay;if(item.fresh)fresh++}}
 return {count,pay,fresh};
}
const COUNTRIES=Object.entries(AIRPORTS.reduce((m,a)=>{(m[a.country]||(m[a.country]=[])).push(a);return m},{})).sort((a,b)=>(COUNTRY_NAMES[a[0]]||a[0]).localeCompare(COUNTRY_NAMES[b[0]]||b[0]));
function countryProgress(s){return COUNTRIES.map(([code,all])=>{const places=all.filter(a=>a.code!==s.home),visited=places.filter(a=>s.visits[a.code]).length;return {code,name:COUNTRY_NAMES[code]||code,region:all[0].region,total:places.length,visited}}).filter(c=>c.total>0)}
// Facilities and income analytics share the same absolute simulation clock.
// Integer AC and a saved numerator remainder make accrual independent of tick sizes.
const HOUR_MS=3600000, DAY_MS=86400000, HISTORY_DAYS=7;
const PASSIVE_BUILDINGS=BUILDINGS.filter(b=>b.passive);
function facilityRate(b,level){return level>0?Math.round(b.passive*b.passiveGrowth**(level-1)):0}
function facilityHourly(s){return PASSIVE_BUILDINGS.reduce((n,b)=>n+baseRate(s,b,s.build[b.id]||0),0)}
function facilityEarned(s){return Object.values(s.facilities?.earned||{}).reduce((n,v)=>n+v,0)}
function newFacilities(t){return {version:1,since:t,earned:Object.fromEntries(PASSIVE_BUILDINGS.map(b=>[b.id,0])),carry:Object.fromEntries(PASSIVE_BUILDINGS.map(b=>[b.id,0]))}}
function newLedger(t){return {version:1,since:t,days:{}}}
function ensureEconomy(s,t){
 ensureServices(s);ensurePartners(s);ensureActivity(s);ensureCareers(s);ensureWorldEvents(s);
 ensureFleetGroups(s);
 if(hasOperations(s)){const o=s.operations;o.autoDispatch=o.autoDispatch!==false;if(!Number.isFinite(o.holdingEarned)||o.holdingEarned<0)o.holdingEarned=0;if(!Number.isSafeInteger(o.nextQueueId)||o.nextQueueId<1)o.nextQueueId=1;}
 for(const p of s.planes)if(!p.career)p.career={flights:0,earned:0,since:s.last,places:{}};
 for(const b of BUILDINGS)if(!Number.isFinite(s.build[b.id]))s.build[b.id]=b.start;
 // No phantom passive revenue for the period before a legacy save is opened.
 if(s.facilities?.version!==1||!s.facilities.earned||!s.facilities.carry||!Number.isFinite(s.facilities.since))s.facilities=newFacilities(Math.max(t,s.last));
 if(s.ledger?.version!==1||!s.ledger.days||!Number.isFinite(s.ledger.since))s.ledger=newLedger(s.last);
 for(const b of PASSIVE_BUILDINGS){if(!Number.isFinite(s.facilities.earned[b.id]))s.facilities.earned[b.id]=0;if(!Number.isFinite(s.facilities.carry[b.id]))s.facilities.carry[b.id]=0}
}
function pruneLedger(s,t){
 const first=Math.floor(t/DAY_MS)-HISTORY_DAYS+1;
 for(const k of Object.keys(s.ledger.days))if(+k<first||+k>Math.floor(t/DAY_MS))delete s.ledger.days[k];
 return first;
}
function recordRevenue(s,kind,pay,t,firstDay){
 if(!pay||!s.ledger||t<s.ledger.since)return;
 const day=Math.floor(t/DAY_MS);
 if(day<firstDay)return;
 const r=s.ledger.days[day]||(s.ledger.days[day]={flights:0,visitors:0,facilities:0});
 r[kind]=(r[kind]||0)+pay;
}
function accrueFacilities(s,from,to,firstDay){
 from=Math.max(from,s.facilities.since);
 if(to<=from)return;
 const f=s.facilities,firstMs=firstDay*DAY_MS;
 for(const b of PASSIVE_BUILDINGS){
  const rate=baseRate(s,b,s.build[b.id]||0);if(!rate)continue;
  const accrue=(a,z,track)=>{
   if(z<=a)return;
   // Whole hours plus the saved fractional numerator avoid oversized products.
   const elapsed=z-a,hours=Math.floor(elapsed/HOUR_MS);
   const numerator=(f.carry[b.id]||0)+(elapsed%HOUR_MS)*rate;
   const pay=hours*rate+Math.floor(numerator/HOUR_MS);
   f.carry[b.id]=numerator%HOUR_MS;
   if(pay){f.earned[b.id]=(f.earned[b.id]||0)+pay;s.credits+=pay;s.earned+=pay;if(track)recordRevenue(s,"facilities",pay,z-1,firstDay)}
  };
  let cursor=from;
  if(cursor<firstMs){const end=Math.min(to,firstMs);accrue(cursor,end,false);cursor=end}
  while(cursor<to){const end=Math.min(to,(Math.floor(cursor/DAY_MS)+1)*DAY_MS);accrue(cursor,end,true);cursor=end}
 }
}
function revenueSummary(s,t){
 const visitors=s.traffic?.earned||0,facilities=facilityEarned(s),holding=holdingEarned(s);
 return [{id:"flights",name:"Owned flights",rate:hourly(s,t),earned:Math.max(0,s.earned-visitors-facilities-holding)},{id:"holding",name:"Holding aircraft",rate:holdingHourly(s),earned:holding},{id:"visitors",name:"Visiting aircraft",rate:visitorHourly(s),earned:visitors},{id:"facilities",name:"Airport businesses",rate:businessEstimate(s,t),earned:facilities}];
}
function buildRequirement(s,b){
 if(b.id==="aerospace"){const target=(s.build.aerospace||0)?30:10;if(researchTrips(s)<target)return target+" completed research flights";if((s.build.aerospace||0)>=1&&s.build.research<3)return "Aerospace research center 3";}
 if(b.id==="globalcert"){if((s.build.commercial||0)<3&&(s.build.freight||0)<3)return "Passenger concourse or freight center 3";if(reputation(s)<2500)return "Reputation 2500";}
 if(b.id==="internationalcert"){if((s.build.commercial||0)<2&&(s.build.freight||0)<2)return "Passenger concourse or freight center 2";if(reputation(s)<500)return "Reputation 500";}
 if(b.id==="certification"){if(!s.build.commercial&&!s.build.freight)return "Passenger concourse or freight center 1";if(reputation(s)<200)return "Reputation 200";}
 if(b.id==="authority"&&s.build.run<s.build.authority+2)return "Runway "+(s.build.authority+2);
 for(const [id,level] of Object.entries(b.requires||{}))if((s.build[id]||0)<level)return buildingBy[id].name+" "+level;
 for(const [key,amount] of Object.entries(b.activity||{}))if((s.activity?.[key]||0)<amount)return amount.toLocaleString("en-US")+" "+(key==="cargo"?"kg cargo handled":"passengers served");
 return "";
}
function destinationEfficiency(v){return v.timedCount>0&&v.durationMs>0?v.timedEarned*60000/v.durationMs:null}
function routeRows(s,p,t){
 const eligible=options(s,p,t),all=[...boardFor(s.home,t,boardStage(s))];
 for(const a of eligible)if(!all.some(x=>x.code===a.code))all.unshift(a);
 const rows=all.map(a=>{const q=quote(s,p,a,true);return {a,q,reach:eligible.some(x=>x.code===a.code),fresh:!!(!a.circuit&&a.code!==s.home&&!s.visits[a.code]),rate:q.pay*60000/q.ms}});
 const reachable=rows.filter(r=>r.reach);
 const maxRate=Math.max(0,...reachable.map(r=>r.rate)),maxPay=Math.max(0,...reachable.map(r=>r.q.pay));
 for(const r of rows){r.bestRate=r.reach&&r.rate===maxRate;r.bestPay=r.reach&&r.q.pay===maxPay}
 return rows;
}
function sortedRoutes(rows,sort){
 const cmp={rate:(a,b)=>b.rate-a.rate,pay:(a,b)=>b.q.pay-a.q.pay,short:(a,b)=>a.q.ms-b.q.ms,fresh:(a,b)=>Number(b.fresh)-Number(a.fresh)||b.rate-a.rate,event:(a,b)=>(b.a.boost||1)-(a.a.boost||1)||b.rate-a.rate,distance:(a,b)=>a.a.miles-b.a.miles}[sort]||((a,b)=>b.rate-a.rate);
 return [...rows].sort((a,b)=>Number(b.reach)-Number(a.reach)||cmp(a,b)||a.a.code.localeCompare(b.a.code));
}
function sortedDestinations(s,sort,region="all",query=""){
 const needle=query.trim().toLowerCase();
 const rows=Object.keys(s.visits).filter(c=>airportBy[c]).map(c=>({a:airportBy[c],v:s.visits[c],distance:dist(airportBy[s.home],airportBy[c])})).filter(r=>(region==="all"||r.a.region===region)&&(!needle||(r.a.code+" "+r.a.city+" "+r.a.country+" "+(COUNTRY_NAMES[r.a.country]||"")).toLowerCase().includes(needle)));
 const cmp={earned:(a,b)=>b.v.earned-a.v.earned,count:(a,b)=>b.v.count-a.v.count,average:(a,b)=>b.v.earned/b.v.count-a.v.earned/a.v.count,efficiency:(a,b)=>(destinationEfficiency(b.v)??-1)-(destinationEfficiency(a.v)??-1),recent:(a,b)=>(b.v.last??-1)-(a.v.last??-1),first:(a,b)=>a.v.first-b.v.first,near:(a,b)=>a.distance-b.distance,far:(a,b)=>b.distance-a.distance,name:(a,b)=>a.a.city.localeCompare(b.a.city),country:(a,b)=>a.a.country.localeCompare(b.a.country)||a.a.city.localeCompare(b.a.city)}[sort]||((a,b)=>b.v.earned-a.v.earned);
 return rows.sort((a,b)=>cmp(a,b)||a.a.code.localeCompare(b.a.code));
}

function initial(home,now=Date.now()){const state={version:1,home,credits:50,earned:0,flights:0,nextId:2,planes:[{id:1,model:"c172",edition:false,phase:"ready",readySince:now,due:now+WAIT[0]*60000}],build:Object.fromEntries(BUILDINGS.map(b=>[b.id,b.start])),jobs:[],starterDeal:true,strategy:"random",groups:[],nextGroupId:1,visits:{},owned:{c172:true},achievements:{},last:now,created:now,seed:Math.floor(Math.random()*1e9),traffic:newTraffic(now),facilities:newFacilities(now),ledger:newLedger(now),operations:newOperations()};state.study=newStudy(state,now);ensureServices(state);ensurePartners(state);ensureActivity(state);ensureCareers(state);ensureWorldEvents(state);state.planes[0].purchaseCost=0;state.planes[0].purchased=now;state.planes[0].career={flights:0,earned:0,since:now,places:{}};return state}
function waiting(s){return WAIT[Math.max(0,Math.min(6,(s.build.ground||1)-1))]*60000}
function price(s,m,edition=false){if(!edition&&s.starterDeal&&["c172","pa28"].includes(m.id))return 200;const n=s.planes.filter(p=>p.model===m.id&&p.edition===edition).length;return Math.round(m.price*(edition?1.6:1)*Math.min(2.5,1.08**n)/10)*10}
function requirement(s,m,visitor=false){if(m.experimental&&visitor)return "Research aircraft only";if(!visitor&&m.global&&reputation(s)<2500+(m.level-1)*750)return "Reputation "+(2500+(m.level-1)*750);if(!visitor&&m.commercial&&!m.global&&reputation(s)<(m.international?500:200)+(m.level-1)*150)return "Reputation "+((m.international?500:200)+(m.level-1)*150);if(s.build.run<m.run)return "Runway "+m.run;if(m.museum&&s.build.museum<m.museum)return "Museum "+m.museum;if(m.military&&s.build.military<m.military)return "Military center "+m.military;if(m.cargo&&s.build.cargo<m.cargo)return "Cargo terminal "+m.cargo;for(const [id,level] of Object.entries(m.requires||{}))if((s.build[id]||0)<level)return buildingBy[id].name+" "+level;return ""}
function buy(s,id,edition,t){let m=modelBy[id];if(!m||requirement(s,m)||edition&&!specialOffers(t).includes(id))return false;let cost=price(s,m,edition);if(s.credits<cost)return false;s.credits-=cost;if(s.study){s.study.aircraft+=cost;s.study.purchases++;markStudy(s,"First purchase",t)}const deal=!edition&&s.starterDeal&&["c172","pa28"].includes(id);if(deal)s.starterDeal=false;const p={id:s.nextId++,model:id,edition,phase:"ready",readySince:t,due:t+waiting(s)};p.purchaseCost=cost;p.purchased=t;p.career={flights:0,earned:0,since:t};if(m.commercial){p.phase="delivering";p.due=t+m.delivery}else if(hasOperations(s)&&s.planes.filter(x=>x.phase==="ready").length>=ownedCapacity(s.build))queueForStand(s,p,t,"delivery",null);s.planes.push(p);s.owned[id+(edition?":heritage":"")]=true;s.owned[id]=true;return true}
function slots(s){return 1+(s.build.tower>=2?1:0)+(s.build.tower>=4?1:0)+(s.build.projects||0)}
function buildCost(s,b){const l=s.build[b.id],n=Math.max(0,l-b.start);if(b.id==="authority")return [18000,165000,950000,3800000,14500000,39000000,96000000][l];
 if(b.id==="run")return [0,4500,33000,260000,1300000,6200000,28000000,105000000][l];
 const factor=b.passive?1.72**Math.max(0,n-1):["tower","terminal","apron"].includes(b.id)?1.53**Math.max(0,n-1):1;
 return Math.round(b.price*b.growth**n*factor/10)*10}
function buildTime(s,b){return Math.round(b.secs*2.32**Math.max(0,s.build[b.id]-b.start))*1000}
function startBuild(s,id,t){const b=buildingBy[id];if(!b||buildRequirement(s,b)||s.build[id]>=b.max||s.jobs.some(j=>j.id===id)||s.jobs.length>=slots(s)||s.credits<buildCost(s,b))return false;s.credits-=buildCost(s,b);if(s.study)s.study.construction+=buildCost(s,b);s.jobs.push({id,end:t+buildTime(s,b),start:t,level:s.build[id]+1});return true}
function options(s,p,t){const m=modelFor(p), board=boardFor(s.home,t,boardStage(s));let eligible=board.filter(a=>routeAllowed(m,a));if(!eligible.length){const alt=nearby(s.home).find(a=>routeAllowed(m,a));eligible=alt?[demandRoute(s.home,t,{...alt,boost:1,event:""})]:[{...airportBy[s.home],miles:25,boost:1,event:"Local circuit",circuit:true}]};return eligible}
function quote(s,p,a,manual=false){const m=modelFor(p);let duration=Math.max(120,Math.round(2*a.miles/m.speed*3600/12));let base=Math.max(100,Math.round(100*(Math.max(30,a.miles)/35)**1.08));let bonus=1+Math.max(0,s.build.hangar-1)*.04+Math.max(0,s.build.apron-1)*.03;
 if(m.cat==="General"||m.cat==="Regional")bonus+=Math.max(0,s.build.terminal-1)*.1;
 if(m.cat==="Regional")bonus+=(s.build.regional||0)*.08;
 if(m.tier==="jet")bonus+=(s.build.jetmaint||0)*.06;
 if(m.cat==="Historical")bonus+=s.build.museum*.08;
 if(m.cat==="Military")bonus+=s.build.military*.08;
 if(m.cat==="Cargo")bonus+=s.build.cargo*.1;
 if(assignment(m,a))bonus*=1.25;
 const specialBonus=p.edition?1.08:1;
 if(m.commercial){
  const bands=m.global?[[0,30],[250,60],[500,90],[1000,180],[2000,360],[3000,480],[4000,720],[6000,1080],[8000,1800],[10000,2880]]:[[0,5],[250,15],[500,30],[1000,60],[2000,120],[3000,240],[4000,360],[5000,540],[7000,720]];
  const miles=Math.max(0,a.miles),i=miles>=bands.at(-1)[0]?bands.length-1:Math.max(1,bands.findIndex(x=>x[0]>=miles));const [lo,mins]=bands[i-1],[hi,end]=bands[i];
  duration=Math.round((mins+(end-mins)*Math.min(1,(miles-lo)/(hi-lo)))*60*525/m.speed);
  bonus+=m.cat==="Passenger"?Math.max(0,s.build.terminal-1)*.1+(s.build.commercial||0)*.08:(s.build.freight||0)*.12;
  if(m.global)bonus+=(m.cat==="Research"?(s.build.research||0)*.10:m.cat==="Cargo"?(s.build.globalfreight||0)*.10:(s.build.widegate||0)*.10);
  base=duration/3600*11000*(1+Math.min(m.global?.65:.35,miles/5000*.35));
 }
 return {ms:duration*1000,pay:Math.round(base*m.mult*bonus*specialBonus*(a.boost||1)*(manual?1.05:1))}}
function autoChoose(s,p,t){if(p.service)return serviceRoute(s,p);return chooseRoute(s,p,t,effectiveStrategy(s,p))}
function depart(s,p,a,t,manual){if(p.phase!=="ready"||!routeAllowed(modelFor(p),a))return false;const q=serviceTrip(s,p,a,t,manual);if(!q)return false;if(q.deferred!==undefined)p.tripDeferred=q.deferred;p.phase="flying";p.due=t+q.ms;p.started=t;p.dest=a.code;p.pay=q.pay;p.manual=manual;p.circuit=!!a.circuit;p.event=a.event||"";if(assignment(modelFor(p),a))p.assignment=true;return true}
function land(s,p,t,firstDay=-Infinity){s.credits+=p.pay;s.earned+=p.pay;s.flights++;p.career??={flights:0,earned:0,since:t};p.career.flights++;p.career.earned+=p.pay;markCareerFlight(s,p,t);processMovement(s,modelFor(p),t,false,firstDay);recordRevenue(s,"flights",p.pay,t,firstDay);
 if(!p.circuit&&p.dest!==s.home&&airportBy[p.dest]){(p.career.places??={})[p.dest]=true;const v=s.visits[p.dest]||(s.visits[p.dest]={count:0,earned:0,first:t});v.count++;v.earned+=p.pay;v.last=t;
  const duration=(p.holdReason==="arrival"?p.holdSince:t)-p.started;if(Number.isFinite(duration)&&duration>0){v.timedCount=(v.timedCount||0)+1;v.timedEarned=(v.timedEarned||0)+p.pay;v.durationMs=(v.durationMs||0)+duration}
  if(p.assignment){s.assignments=(s.assignments||0)+1;v.assignments=(v.assignments||0)+1}
  (v.models||(v.models={}))[p.model]=true;
 }
 parkReady(s,p,t);serviceLanded(s,p,t,firstDay);delete p.assignment;delete p.started;delete p.dest;delete p.pay;delete p.manual;delete p.circuit;delete p.event}
const ACH=[
 {id:"contracts_first",name:"Contract fulfilled",desc:"Complete a destination contract",test:s=>(s.serviceStats?.completed||0)>=1},
 {id:"international_cert",name:"International airport",desc:"Complete international certification",test:s=>!!s.build.internationalcert},
 ...AIR_BRANCHES.map(cat=>({id:"aviation_"+cat,name:cat+" collection",desc:"Collect all four new "+cat.toLowerCase()+" aircraft",test:s=>collectionCount(s,cat)===4})),
 {id:"aviation_all",name:"Hangar showcase",desc:"Discover all 16 Aviation Collection aircraft",test:s=>collectionCount(s)===16},
 ...[1,25,250].map(n=>({id:"missions_"+n,name:"Assignment log · "+n,desc:"Land "+n+" specialized flight"+(n===1?"":"s"),test:s=>(s.assignments||0)>=n})),
 {id:"mission_places",name:"Special delivery",desc:"Complete assignments at 10 different destinations",test:s=>Object.values(s.visits).filter(v=>v.assignments).length>=10},
{id:"first",name:"First departure",desc:"Complete 1 flight",test:s=>s.flights>=1},
{id:"ten",name:"Local explorer",desc:"Visit 10 different airports",test:s=>Object.keys(s.visits).length>=10},
{id:"25",name:"Frequent flyer",desc:"Complete 25 flights",test:s=>s.flights>=25},
{id:"50",name:"Fifty destinations",desc:"Visit 50 different airports",test:s=>Object.keys(s.visits).length>=50},
{id:"fleet5",name:"Growing fleet",desc:"Own 5 aircraft",test:s=>s.planes.length>=5},
{id:"collect5",name:"Collector",desc:"Discover 5 aircraft models",test:s=>Object.keys(s.owned).filter(x=>!x.includes(":")).length>=5},
{id:"regional_first",name:"Regional aviator",desc:"Discover a regional aircraft",test:s=>MODELS.some(m=>m.tier&&s.owned[m.id])},
{id:"regional_prop",name:"Turboprop collection",desc:"Discover all 6 regional turboprops",test:s=>MODELS.filter(m=>m.tier==="turboprop").every(m=>s.owned[m.id])},
{id:"regional_jet",name:"Jet age",desc:"Discover your first regional jet",test:s=>MODELS.some(m=>m.tier==="jet"&&s.owned[m.id])},
{id:"regional_all",name:"Regional collection",desc:"Discover all 12 regional aircraft",test:s=>MODELS.filter(m=>m.tier).every(m=>s.owned[m.id])},
{id:"regional_hub",name:"Regional hub",desc:"Reach runway level 8 and regional terminal level 4",test:s=>s.build.run>=8&&(s.build.regional||0)>=4},
{id:"explore25",name:"Passport regular",desc:"Visit 25 different airports",test:s=>Object.keys(s.visits).length>=25},
{id:"explore100",name:"Century of airports",desc:"Visit 100 different airports",test:s=>Object.keys(s.visits).length>=100},
{id:"explore250",name:"World traveler",desc:"Visit 250 different airports",test:s=>Object.keys(s.visits).length>=250},
{id:"international_first",name:"Across the border",desc:"Visit an airport outside your home country",test:s=>Object.keys(s.visits).some(c=>airportBy[c]&&airportBy[c].country!==airportBy[s.home].country)},
{id:"countries10",name:"Ten country passport",desc:"Visit airports in 10 countries or territories",test:s=>new Set(Object.keys(s.visits).filter(c=>airportBy[c]).map(c=>airportBy[c].country)).size>=10},
{id:"countries25",name:"Globe trotter",desc:"Visit airports in 25 countries or territories",test:s=>new Set(Object.keys(s.visits).filter(c=>airportBy[c]).map(c=>airportBy[c].country)).size>=25},
{id:"countries50",name:"Global explorer",desc:"Visit airports in 50 countries or territories",test:s=>new Set(Object.keys(s.visits).filter(c=>airportBy[c]).map(c=>airportBy[c].country)).size>=50},
{id:"country_complete",name:"Country collector",desc:"Complete all non-home airports catalogued in a country or territory",test:s=>COUNTRIES.some(([,arr])=>arr.some(a=>a.code!==s.home)&&arr.every(a=>a.code===s.home||s.visits[a.code]))},
{id:"world",name:"Continental explorer",desc:"Visit airports on all 6 included regions",test:s=>new Set(Object.keys(s.visits).filter(x=>airportBy[x]).map(x=>airportBy[x].region)).size>=6},
...["North America","Europe","Asia","South America","Africa","Oceania"].map(r=>({id:"region:"+r,name:r+" explorer",desc:"Visit every included airport in "+r,test:s=>AIRPORTS.filter(a=>a.region===r&&a.code!==s.home).every(a=>s.visits[a.code])}))
];
function achieve(s,t){for(const a of ACH)if(!s.achievements[a.id]&&a.test(s))s.achievements[a.id]=t}
function advance(s,now){ensureEconomy(s,now);const migration=!hasOperations(s);if(now<s.last){if(!s.study)s.study=newStudy(s,s.last);if(!hasTraffic(s))s.traffic=newTraffic(s.last);if(migration)s.operations=newOperations();return 0;}
 const old=s.last,legacy=!hasTraffic(s),firstDay=pruneLedger(s,now),ctx=groundContext(s);let cursor=old;if(legacy)delete s.traffic;
 const jobs=s.jobs.filter(j=>j.end<=now).sort((a,b)=>a.end-b.end),expiries=s.planes.filter(p=>p.service?.type==="contract"&&p.service.end<=now&&p.service.end>=old).map(p=>p.service.end),boundaries=[...new Set([...jobs.map(j=>j.end),...expiries,now])].sort((a,b)=>a-b);
 // Chronological heap: ties by stable plane ID, and a FIFO sequence for arrivals awaiting ground space.
 // A legacy save completes old offline time under its original rules, then gains the new controls.
 const eligible=p=>p.phase==="delivering"||p.phase==="flying"||p.phase==="ready"&&autoEnabled(s,p);
 for(const lim of boundaries){
  const heap=[],before=(a,b)=>a.due<b.due||a.due===b.due&&a.id<b.id;
  const push=p=>{let i=heap.length;heap.push(p);while(i){const par=(i-1)>>1;if(!before(p,heap[par]))break;heap[i]=heap[par];i=par;heap[i]=p}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){let i=0;heap[0]=last;while(true){const l=i*2+1,r=l+1;if(l>=heap.length)break;const k=r<heap.length&&before(heap[r],heap[l])?r:l;if(!before(heap[k],heap[i]))break;[heap[i],heap[k]]=[heap[k],heap[i]];i=k}}return top};
  const schedule=p=>{if(eligible(p)){if(p.phase==="ready"&&p.due<cursor)p.due=cursor;if(p.due<=lim)push(p)}};
  ctx.onPark=schedule;for(const p of s.planes)schedule(p);
  while(heap.length){const p=pop(),t=p.due;
   if(p.phase==="delivering"){if(!ctx.enabled||ctx.parked<ctx.capacity&&ctx.head>=ctx.queue.length){parkReady(s,p,t);ctx.parked++;schedule(p)}else{queueForStand(s,p,t,"delivery",ctx);fillGround(s,t,firstDay,ctx)}}
   else if(p.phase==="flying"){arriveOwned(s,p,t,firstDay,ctx);if(!ctx.enabled)schedule(p)}
   else if(p.phase==="ready"&&autoEnabled(s,p)){if(settleContract(s,p,t,firstDay)){p.due=t+waiting(s)}else takeoff(s,p,autoChoose(s,p,t),t,false,firstDay,ctx);schedule(p)}
  }
  ctx.onPark=null;for(const p of s.planes)settleContract(s,p,lim,firstDay);advanceTraffic(s,lim,firstDay);advancePartners(s,lim,firstDay,cursor);accrueFacilities(s,cursor,lim,firstDay);cursor=lim;
  const finishing=jobs.filter(j=>j.end===lim&&s.jobs.includes(j)),previousInterval=visitorInterval(s.build);
  for(const j of finishing){s.build[j.id]=j.level;markStudy(s,"First upgrade",lim);if(j.id==="run")markStudy(s,"Runway "+j.level,lim);if(buildingBy[j.id]?.passive)markStudy(s,"First business",lim);s.jobs=s.jobs.filter(x=>x!==j)}
  if(s.traffic&&finishing.length&&visitorInterval(s.build)<previousInterval)s.traffic.nextArrival=Math.min(s.traffic.nextArrival,lim+visitorDelay(s,visitorInterval(s.build),s.traffic.serial));
  if(ctx.enabled){ctx.capacity=ownedCapacity(s.build);fillGround(s,lim,firstDay,ctx)}
 }
 if(ctx.enabled)for(const p of s.planes)if(p.phase==="holding")accrueHolding(s,p,now,firstDay);
 s.last=now;if(legacy)s.traffic=newTraffic(now);if(migration)s.operations=newOperations();if(!s.study)s.study=newStudy(s,now);achieve(s,now);updateCareerGoals(s);pruneCareerPeriods(s,now);finishWorldEvents(s,now);return now-old;
}
function manualDispatch(s,planeId,code,now){advance(s,now);const p=s.planes.find(p=>p.id===planeId);if(!p||!manualReady(p))return false;const a=options(s,p,now).find(a=>a.code===code);if(!a)return false;return takeoff(s,p,a,now,true,pruneLedger(s,now),groundContext(s))}
function hourly(s,t=Date.now()){const groups=new Map();let total=0;for(const p of s.planes){if(p.phase==="delivering"||p.phase==="holding"||!autoEnabled(s,p))continue;if(p.service){total+=serviceRateEstimate(s,p,t);continue}const strat=effectiveStrategy(s,p),k=p.model+":"+!!p.edition+":"+strat+":"+(p.groupId||"");let g=groups.get(k);if(g)g.count++;else groups.set(k,{p,count:1})}
 for(const {p,count} of groups.values()){const opts=effectiveStrategy(s,p)!=="random"?[autoChoose(s,p,t)]:preferredOptions(s,p,t);let pay=0,ms=0;for(const a of opts){const q=quote(s,p,a);pay+=q.pay;ms+=q.ms+waiting(s)}total+=count*pay/ms*3600000}return total}
