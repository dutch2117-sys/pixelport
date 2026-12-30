const fs=require('fs'),vm=require('vm'),assert=require('assert');
const code=['data.js','destinations.js','aviation.js','economy.js','engine.js','service.js','traffic.js','partners.js','careers.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
const assert=globalThis.A;
const t=Date.UTC(2026,11,18,18,0);
let s=initial("PEA",t),p=s.planes[0];
assert.equal(s.credits,50);
// Isolate existing owned-flight economics for the original regression suite.
s.traffic.nextArrival=t+30*86400000;
const list=options(s,p,t);assert(list.length>0);assert(list.every(a=>a.miles<=modelFor(p).range));
const a=list[0],q=quote(s,p,a,true);
assert.equal(quote(s,p,{miles:25,boost:1},true).ms,120000);
assert.equal(quote(s,p,{miles:25,boost:1},true).pay,105);
assert.equal(quote(s,p,{miles:25,boost:1},false).pay,100);
assert.equal(modelBy.c172.price,10000);
assert.equal(buildCost(s,buildingBy.terminal),800);
// A previously stored flight payout and construction completion must be honored.
let prior=initial("PEA",t),priorP=prior.planes[0];
delete prior.traffic; // exact 0.1 save shape
priorP.phase="flying";priorP.dest=a.code;priorP.pay=60;priorP.started=t;priorP.due=t+180000;
prior.jobs.push({id:"terminal",start:t,end:t+150000,level:2});
advance(prior,t+180000);
assert.equal(prior.credits,110);
assert.equal(prior.build.terminal,2);
assert.equal(priorP.phase,"ready");
assert.equal(prior.traffic.earned,0);assert.equal(prior.traffic.nextArrival,t+200000);assert(hasTraffic(prior));
assert(manualDispatch(s,1,a.code,t));assert.equal(p.phase,"flying");assert.equal(p.pay,q.pay);
advance(s,t+q.ms-1);assert.equal(s.credits,50);
advance(s,t+q.ms);assert.equal(s.credits,50+q.pay);assert.equal(s.flights,1);assert.equal(s.visits[a.code].count,1);
assert.equal(p.due,t+q.ms+900000);assert.equal(p.phase,"ready");
advance(s,t+q.ms+900000);assert.equal(p.phase,"flying");
advance(s,t+86400000);assert(s.flights>20);assert(s.credits>1000);assert(Object.keys(s.visits).length>1);
s.credits=1000000;assert(buy(s,"c172",false,t+86400000));assert.equal(s.planes.length,2);assert.equal(s.starterDeal,false);assert(price(s,modelBy.c172)>modelBy.c172.price);
for(let i=0;i<100;i++)s.planes.push({...s.planes[0],id:100+i});assert.equal(price(s,modelBy.c172),modelBy.c172.price*2.5);
assert(startBuild(s,"run",t+86400000));assert(!startBuild(s,"terminal",t+86400000));
const end=s.jobs[0].end;advance(s,end);assert.equal(s.build.run,2);assert.equal(s.jobs.length,0);
for(const a of AIRPORTS){let q=initial(a.code,t);const opts=options(q,q.planes[0],t);assert(opts.length);assert(opts.every(a=>a.miles<=650));}
let large=initial("PEA",t);Object.assign(large.build,{apron:10,regional:4,ground:7});large.credits=1e8;for(let i=0;i<60;i++)buy(large,"c172",false,t);advance(large,t+7*86400000);assert(large.flights>10000);assert(large.earned>1000000);

// Visitor fees accrue only at completed departures, not at arrival or while parked.
let guests=initial("PEA",t);guests.seed=42;guests.planes[0].due=t+99*86400000;
advance(guests,t+19999);assert.equal(guests.traffic.active.length,0);assert.equal(guests.credits,50);
advance(guests,t+20000);assert.equal(guests.traffic.active.length,1);assert.equal(guests.credits,50);
const v=guests.traffic.active[0];assert.equal(v.stand,0);assert.equal(requirement(guests,modelBy[v.model]),"");assert.equal(visitorPhase(v,t+20000),"Arriving");
assert.equal(visitorPhase(v,t+20000+VISIT_TAXI_MS),"At stand");
assert.equal(visitorPhase(v,v.due-1),"Departing");
advance(guests,v.due-1);assert.equal(guests.credits,50);
advance(guests,v.due);assert.equal(guests.credits,50+v.pay);assert.equal(guests.traffic.earned,v.pay);assert.equal(guests.earned,v.pay);assert.equal(guests.traffic.completed,1);assert.equal(guests.flights,0);assert.equal(guests.planes.length,1);assert.equal(Object.keys(guests.visits).length,0);
advance(guests,v.due);assert.equal(guests.credits,50+v.pay);assert(hasTraffic(guests));
// Save/reload does not credit an incomplete visit or restart schedules.
let saved=initial("PEA",t);saved.seed=42;advance(saved,t+20000);const savedV=saved.traffic.active[0];const disk=JSON.parse(JSON.stringify(saved));assert(hasTraffic(disk));advance(disk,savedV.due);advance(saved,savedV.due);assert.equal(JSON.stringify(disk),JSON.stringify(saved));
let policy0=visitorPolicy(initial("PEA",t));let big=initial("PEA",t);big.seed=42;Object.assign(big.build,{run:6,apron:8,tower:5,terminal:10,ground:7,museum:3,military:3,cargo:3});
let policy1=visitorPolicy(big);assert(policy1.capacity>policy0.capacity);assert(policy1.interval<policy0.interval);assert(visitorHourly(big)>visitorHourly(initial("PEA",t)));assert(policy1.entries.some(e=>e.model.cat==="Military"));assert(policy1.entries.some(e=>e.model.cat==="Historical"));assert(policy1.entries.some(e=>e.model.cat==="Cargo"));
big.planes[0].due=t+200*86400000;
let possible=0;for(let i=0;i<120;i++){advance(big,t+i*60000);possible=Math.max(possible,big.traffic.active.length);assert(big.traffic.active.length<=visitorCapacity(big.build));assert.equal(new Set(big.traffic.active.map(v=>v.stand)).size,big.traffic.active.length);assert(hasTraffic(big));}
assert(possible>1);assert(big.traffic.completed>20);
advance(big,t+180*86400000);assert(big.traffic.completed>100000);assert(big.credits===50+big.traffic.earned+facilityEarned(big));assert(hasTraffic(big));
// Deterministic catch-up: a single offline interval equals an active sequence
// through construction completion and arrival/departure boundaries.
let offline=initial("PEA",t);offline.seed=321;offline.credits=100000;assert(startBuild(offline,"run",t));let online=JSON.parse(JSON.stringify(offline));for(let i=1;i<=288;i++)advance(online,t+i*5*60000);advance(offline,t+86400000);
for(const key of ["credits","earned","flights","planes","build","jobs","visits","traffic"])assert.equal(JSON.stringify(offline[key]),JSON.stringify(online[key]),key);
assert(offline.traffic.completed>0);assert(large.traffic.completed>0);

// 0.2.1/0.2.2: new facilities, accurately timed accrual, ledger, sorting, migration.
function quiet(s){s.planes[0].due=t+800*DAY_MS;s.traffic.nextArrival=t+800*DAY_MS;s.credits=100000;return s}
let legacyBusiness=quiet(initial("PEA",t));legacyBusiness.build.museum=2;
delete legacyBusiness.facilities;delete legacyBusiness.ledger;
for(const b of PASSIVE_BUILDINGS)if(b.id!=="museum")delete legacyBusiness.build[b.id];
legacyBusiness.visits.DSM={count:7,earned:840,first:t-5*DAY_MS};legacyBusiness.earned=840;
advance(legacyBusiness,t+3*DAY_MS);assert.equal(legacyBusiness.credits,100000);assert.equal(legacyBusiness.build.fuel,0);assert.equal(legacyBusiness.visits.DSM.earned,840);assert.equal(destinationEfficiency(legacyBusiness.visits.DSM),null);
advance(legacyBusiness,t+3*DAY_MS+HOUR_MS);assert.equal(facilityEarned(legacyBusiness),facilityRate(buildingBy.museum,2));assert.equal(legacyBusiness.credits,100000+facilityEarned(legacyBusiness));assert.equal(legacyBusiness.earned,840+facilityEarned(legacyBusiness));assert.equal(revenueSummary(legacyBusiness,t)[0].earned,840);
// Construction accrues at the previous level until the exact completion time.
let business=quiet(initial("PEA",t));
assert.equal(facilityHourly(business),0);assert(!startBuild(business,"cafe",t));assert(!startBuild(business,"rental",t));
assert(startBuild(business,"parking",t));let done=business.jobs[0].end,cash=business.credits;
advance(business,done-1);assert.equal(business.credits,cash);
advance(business,done);assert.equal(business.credits,cash);assert.equal(facilityHourly(business),65);
advance(business,done+HOUR_MS);assert.equal(business.credits,cash+65);assert.equal(facilityEarned(business),65);
let u=done+HOUR_MS;assert(startBuild(business,"parking",u));let up=business.jobs[0].end;cash=business.credits;
advance(business,up);let expectedOld=Math.floor((up-u)*65/HOUR_MS);assert.equal(business.credits,cash+expectedOld);
advance(business,up+HOUR_MS);assert.equal(business.credits,cash+expectedOld+facilityRate(buildingBy.parking,2));
// Offline equivalence including per-service carry, ledger and completed construction.
let bizOffline=quiet(initial("PEA",t));Object.assign(bizOffline.build,{museum:2,terminal:2,hangar:2,fuel:1,cafe:1,rental:1,tower:2});
assert(startBuild(bizOffline,"fuel",t));assert(startBuild(bizOffline,"parking",t));
let bizOnline=JSON.parse(JSON.stringify(bizOffline));
const finish=t+3*DAY_MS+12345;
for(let step=t+31711;step<finish;step+=31711)advance(bizOnline,step);
advance(bizOnline,finish);advance(bizOffline,finish);
for(const k of ["credits","earned","jobs","build","facilities","ledger"])assert.equal(JSON.stringify(bizOnline[k]),JSON.stringify(bizOffline[k]),k);
assert.equal(Object.values(bizOffline.ledger.days).reduce((n,d)=>n+d.facilities,0),facilityEarned(bizOffline));
const diskBiz=JSON.parse(JSON.stringify(bizOffline));advance(diskBiz,finish);assert.equal(JSON.stringify(diskBiz),JSON.stringify(bizOffline));
advance(diskBiz,finish+180*DAY_MS);assert.equal(Object.keys(diskBiz.ledger.days).length,7);assert.equal(facilityEarned(diskBiz)>facilityEarned(bizOffline),true);
assert.equal(diskBiz.credits-bizOffline.credits,facilityEarned(diskBiz)-facilityEarned(bizOffline));
// Flight Board estimates use manual quotes and never rank unreachable routes as best.
const routeSave=initial("PEA",t);routeSave.visits.DSM={count:4,earned:700,first:t-20000};const routeP=routeSave.planes[0],rows=routeRows(routeSave,routeP,t);
assert(rows.some(r=>r.bestRate));assert(rows.some(r=>r.bestPay));assert(rows.every(r=>r.reach||(!r.bestRate&&!r.bestPay)));
assert(rows.every(r=>r.rate===r.q.pay*60000/r.q.ms));assert(rows.filter(r=>r.a.code==="DSM").every(r=>!r.fresh));
const ranked=sortedRoutes(rows,"rate").filter(r=>r.reach);assert(ranked.every((r,i)=>!i||ranked[i-1].rate>=r.rate));
const circuitSave=initial("HNL",t);circuitSave.planes[0].model="cub";const circuitRows=routeRows(circuitSave,circuitSave.planes[0],t);assert(circuitRows.some(r=>r.reach));
routeSave.traffic.nextArrival=t+DAY_MS;const dest=options(routeSave,routeP,t).find(a=>!a.circuit);assert(manualDispatch(routeSave,1,dest.code,t));const duration=routeP.due-t,pay=routeP.pay;advance(routeSave,routeP.due);
const visit=routeSave.visits[dest.code];assert.equal(visit.timedCount,1);assert.equal(visit.timedEarned,pay);assert.equal(visit.durationMs,duration);assert.equal(visit.last,t+duration);assert.equal(destinationEfficiency(visit),pay*60000/duration);assert(visit.models.c172);
routeSave.visits.ORD={count:17,earned:9000,first:t-100000};assert.equal(sortedDestinations(routeSave,"earned")[0].a.code,"ORD");assert.equal(sortedDestinations(routeSave,"count")[0].a.code,"ORD");assert.equal(sortedDestinations(routeSave,"efficiency")[0].a.code,dest.code);assert.equal(sortedDestinations(routeSave,"recent")[0].a.code,dest.code);
assert.equal(sortedDestinations(routeSave,"name","Europe").length,0);assert.equal(sortedDestinations(routeSave,"name","all","ORD")[0].a.code,"ORD");
// Ledger accounting of completed flights, visitors and facilities, including midnight splitting.
let ledgerTest=initial("PEA",t);ledgerTest.build.parking=1;ledgerTest.seed=42;advance(ledgerTest,t+2*DAY_MS);let totals={flights:0,visitors:0,facilities:0};for(const d of Object.values(ledgerTest.ledger.days))for(const k of Object.keys(totals))totals[k]+=d[k];assert.equal(totals.visitors,ledgerTest.traffic.earned);assert.equal(totals.facilities,facilityEarned(ledgerTest));assert.equal(totals.flights,ledgerTest.earned-totals.visitors-totals.facilities);

// 0.3.0 progression: existing legacy state, new models, original edition rotation,
// extended board, airport prerequisites, 12 visitor stands and future offline earnings.
assert.equal(MODELS.length,73);assert.equal(MODELS.filter(m=>m.tier==="turboprop").length,6);assert.equal(MODELS.filter(m=>m.tier==="jet").length,6);
let established=initial("PEA",t);established.seed=22;established.credits=100000000;established.earned=500000;
Object.assign(established.build,{run:6,terminal:5,apron:6,hangar:5,tower:4,ground:5,museum:2,military:2,cargo:2,ops:1,parking:2});
established.planes=MODELS.filter(m=>!m.tier&&!m.aviation&&!m.commercial).map((m,i)=>({id:i+1,model:m.id,edition:false,phase:"ready",due:t+WAIT[0]*60000}));established.nextId=13;established.owned=Object.fromEntries(established.planes.map(p=>[p.model,true]));
established.visits.DSM={count:4,earned:3200,first:t-DAY_MS};established.traffic.nextArrival=t+20000;
delete established.build.regional;delete established.build.jetmaint;delete established.facilities.earned.jetmaint;delete established.facilities.carry.jetmaint;
const oldCredits=established.credits,oldEarned=established.earned,oldTraffic=JSON.stringify(established.traffic),oldVisits=JSON.stringify(established.visits);
advance(established,t);assert.equal(established.credits,oldCredits);assert.equal(established.earned,oldEarned);assert.equal(JSON.stringify(established.traffic),oldTraffic);assert.equal(JSON.stringify(established.visits),oldVisits);assert.equal(established.build.regional,0);assert.equal(established.build.jetmaint,0);assert.equal(established.facilities.earned.jetmaint,0);assert.equal(established.planes.length,12);
assert.equal(requirement(established,modelBy.kingair),"");assert(requirement(established,modelBy.atr42));assert(requirement(established,modelBy.a220));assert(buy(established,"kingair",false,t));assert(established.owned.kingair);assert.equal(established.planes.length,13);
assert(!buy(established,"a220",false,t));const boardOld=boardFor(established.home,t,false),boardNew=boardFor(established.home,t,true);assert(boardNew.length>boardOld.length);assert(boardOld.every(a=>boardNew.some(r=>r.code===a.code&&r.boost===a.boost)));
assert(!startBuild(established,"jetmaint",t));assert(startBuild(established,"regional",t));const regionalEnd=established.jobs.find(j=>j.id==="regional").end;advance(established,regionalEnd);assert.equal(established.build.regional,1);assert.equal(requirement(established,modelBy.atr42),"");assert(options(established,established.planes.find(p=>p.model==="kingair"),regionalEnd).every(a=>a.miles<=modelBy.kingair.range));
assert(startBuild(established,"regional",regionalEnd));advance(established,established.jobs.find(j=>j.id==="regional").end);assert.equal(established.build.regional,2);assert.equal(requirement(established,modelBy.erj145),"");assert(requirement(established,modelBy.crj200));assert(startBuild(established,"jetmaint",established.last));advance(established,established.jobs.find(j=>j.id==="jetmaint").end);assert.equal(established.build.jetmaint,1);assert.equal(requirement(established,modelBy.crj200),"");
assert(established.achievements.regional_first);
let full=quiet(initial("PEA",t));full.credits=1e10;Object.assign(full.build,{run:8,apron:10,regional:4,jetmaint:2,terminal:10,hangar:8,ground:7,tower:5,museum:2,military:2,cargo:3});
assert.equal(visitorCapacity(full.build),12);for(const m of MODELS.filter(m=>!m.aviation&&!m.commercial))assert.equal(requirement(full,m),"",m.id);
for(const m of MODELS.filter(m=>m.tier))assert(buy(full,m.id,false,t));
assert.equal(full.planes.length,13);assert(full.owned.a220);assert(specialOffers(t).includes(specialFor(t)));const regionalSpecial=specialOffers(t)[1];assert(modelBy[regionalSpecial].tier);assert(buy(full,regionalSpecial,true,t));assert(full.owned[regionalSpecial+":heritage"]);
const f=full.planes.find(p=>p.model==="a220"),destOpts=options(full,f,t);assert(destOpts.length>0);assert(destOpts.every(a=>a.miles<=modelBy.a220.range));assert(manualDispatch(full,f.id,destOpts[0].code,t));let flightPay=f.pay,finishRegional=f.due;advance(full,finishRegional);assert.equal(f.phase,"ready");assert(full.earned>=flightPay);assert(full.achievements.regional_all);
full.traffic.nextArrival=full.last+20000;let oldJetIncome=full.facilities.earned.jetmaint;advance(full,full.last+2*DAY_MS);assert(hasTraffic(full));assert(full.facilities.earned.jetmaint>oldJetIncome);assert(full.traffic.completed>0);assert(full.traffic.active.every(v=>v.stand<12));assert(full.visits[destOpts[0].code]?.count>=1);

// 0.4.0: expanded catalog and durable fleet group/dispatch preferences.
{
assert.equal(AIRPORTS.length,1000);assert.equal(new Set(AIRPORTS.map(a=>a.code)).size,AIRPORTS.length);
assert.equal(COUNTRIES.length,104);assert(airportBy.AMW&&airportBy.IOW&&airportBy.BRL);
assert(AIRPORTS.every(a=>Number.isFinite(a.lat)&&Number.isFinite(a.lon)&&Math.abs(a.lat)<=90&&Math.abs(a.lon)<=180&&COUNTRY_NAMES[a.country]));
for(const a of AIRPORTS)assert.doesNotThrow(()=>new Intl.DateTimeFormat("en-US",{timeZone:a.tz}).format(t),a.code);
assert(WORLD_LAND_PATH.startsWith("M"));assert(WORLD_LAND_PATH.length>30000);
let split=quiet(initial("PEA",t));split.credits=1e9;split.seed=7;Object.assign(split.build,{run:8,regional:4,apron:8,terminal:5,jetmaint:2,ops:1});
assert(buy(split,"c172",false,t));assert(buy(split,"c172",false,t));assert(buy(split,"kingair",false,t));assert(buy(split,"a220",false,t));
let oldCredits=split.credits;
const ga=createGroup(split,"Local earnings","rate"),gb=createGroup(split,"Regional explorers","explore");
assert(ga&&gb);assert.equal(createGroup(split,"local earnings"),null);
assert.equal(assignGroup(split,[1,2],ga.id),2);assert.equal(assignGroup(split,[3,4,5],gb.id),3);
assert.equal(groupFor(split,split.planes[0]).id,ga.id);assert.equal(groupFor(split,split.planes[4]).strategy,"explore");
assert.equal(effectiveStrategy(split,split.planes[0]),"rate");assert.equal(effectiveStrategy(split,split.planes[4]),"explore");
const plan=batchPlan(split,t,"all","group");assert.equal(plan.length,5);
assert.equal(plan.filter(x=>x.strategy==="rate").length,2);assert.equal(plan.filter(x=>x.strategy==="explore").length,3);
assert.equal(new Set(plan.filter(x=>x.fresh).map(x=>x.code)).size,plan.filter(x=>x.fresh).length);
for(const item of plan){const p=split.planes.find(p=>p.id===item.id),q=options(split,p,t).find(a=>a.code===item.code);assert(q);assert.equal(item.pay,quote(split,p,q,false).pay)}
const oneGroup=batchPlan(split,t,gb.id,"income");assert.equal(oneGroup.length,3);assert(oneGroup.every(x=>x.pay===Math.max(...options(split,split.planes.find(p=>p.id===x.id),t).map(a=>quote(split,split.planes.find(p=>p.id===x.id),a,false).pay))));
const expected=batchPlan(split,t,gb.id,"group"),batchResult=dispatchBatch(split,t,gb.id,"group");assert.equal(batchResult.count,3);assert.equal(batchResult.pay,expected.reduce((n,p)=>n+p.pay,0));assert.equal(split.credits,oldCredits);assert.equal(split.planes.filter(p=>p.phase==="flying").length,3);assert.equal(dispatchBatch(split,t,gb.id,"group").count,0);
for(const item of expected){const p=split.planes.find(p=>p.id===item.id);assert(!p.manual);assert.equal(p.pay,item.pay);assert.equal(p.dest,item.code)}
const running=split.planes[4],storedFlight=JSON.stringify([running.due,running.started,running.pay,running.dest,running.manual]);
assert(renameGroup(split,gb.id,"Discovery wing"));assert(setGroupStrategy(split,gb.id,"long"));assert(deleteGroup(split,gb.id));assert(!running.groupId);assert.equal(JSON.stringify([running.due,running.started,running.pay,running.dest,running.manual]),storedFlight);
const unchanged=JSON.parse(JSON.stringify(split));advance(unchanged,t+60*60*1000);assert.equal(unchanged.groups.length,1);assert.equal(unchanged.groups[0].name,"Local earnings");
assert.equal(unchanged.planes[0].groupId,ga.id);assert(unchanged.flights>0);
let legacyGroups=quiet(initial("PEA",t));delete legacyGroups.groups;delete legacyGroups.nextGroupId;legacyGroups.visits.DSM={count:2,earned:200,first:t};legacyGroups.credits=12345;advance(legacyGroups,t);
assert.deepEqual(legacyGroups.groups,[]);assert.equal(legacyGroups.nextGroupId,1);assert.equal(legacyGroups.credits,12345);assert.equal(legacyGroups.visits.DSM.earned,200);
const gm=createGroup(legacyGroups,"Pilot project","income");assignGroup(legacyGroups,[1],gm.id);
assert.equal(effectiveStrategy(legacyGroups,legacyGroups.planes[0]),"random");assert.equal(manualStrategy(legacyGroups,legacyGroups.planes[0],"group"),"income");legacyGroups.build.ops=1;assert.equal(effectiveStrategy(legacyGroups,legacyGroups.planes[0]),"income");
let reserve=quiet(initial("PEA",t));reserve.seed=42;reserve.credits=100000000;reserve.build.ops=1;const ex=createGroup(reserve,"Discover","explore");for(let i=0;i<4;i++)assert(buy(reserve,"c172",false,t));
assignGroup(reserve,reserve.planes.map(p=>p.id),ex.id);
const possible=options(reserve,reserve.planes[0],t).length;const exploration=batchPlan(reserve,t);assert.equal(new Set(exploration.map(x=>x.code)).size,Math.min(possible,5));
const stepA=JSON.parse(JSON.stringify(reserve)),stepB=JSON.parse(JSON.stringify(reserve));advance(stepA,t+2*DAY_MS);for(let n=1;n<=48;n++)advance(stepB,t+n*HOUR_MS);
assert.equal(stepA.earned,stepB.earned);assert.equal(stepA.flights,stepB.flights);assert.equal(JSON.stringify(stepA.planes),JSON.stringify(stepB.planes));assert.equal(JSON.stringify(stepA.visits),JSON.stringify(stepB.visits));
const usa=countryProgress(reserve).find(c=>c.code==="US");assert.equal(usa.total,AIRPORTS.filter(a=>a.country==="US"&&a.code!=="PEA").length);
reserve.visits.YYZ={count:1,earned:1000,first:t};achieve(reserve,t);assert(reserve.achievements.international_first);
// v0.4.1: a full apron, two returning aircraft, and a purchased delivery.
{
 const h=quiet(initial("PEA",t));h.credits=1e9;setAirportAuto(h,false,t);
 for(let i=0;i<6;i++)assert(buy(h,"c172",false,t));
 assert.equal(h.planes.length,7);assert.equal(groundStatus(h).ready,5);
 assert.equal(groundStatus(h).deliveries,2);
 // Represent two aircraft already airborne at installation/when the airport fills.
 const [r1,r2]=h.planes.slice(5);for(const [i,p] of [r1,r2].entries()){clearHolding(p);Object.assign(p,{phase:"flying",started:t,due:t+120000+i*60000,dest:"DSM",pay:105,manual:true})}
 const c=h.credits;advance(h,t+180000);
 assert.deepEqual(holdingQueue(h).map(p=>p.id),[r1.id,r2.id]);
 assert.equal(h.flights,0);assert.equal(h.credits,c);assert.equal(h.visits.DSM,undefined);
 assert.equal(r1.holdRate,Math.round(.1*100*HOUR_MS/(120000+waiting(h))));
 assert.equal(r2.holdRate,Math.round(.1*100*HOUR_MS/(180000+waiting(h))));
 assert.equal(groundStatus(h).holding,2);assert.equal(hourly(h,t),0);
 const at=t+180000+2*DAY_MS,stepped=JSON.parse(JSON.stringify(h)),once=JSON.parse(JSON.stringify(h));
 for(let x=t+180000+HOUR_MS;x<=at;x+=HOUR_MS)advance(stepped,x);
 advance(once,at);assert.equal(stepped.credits,once.credits);assert.equal(holdingEarned(stepped),holdingEarned(once));assert.deepEqual(stepped.ledger,once.ledger);assert.deepEqual(stepped.planes,once.planes);assert(holdingEarned(once)>0);
 assert.equal(once.credits,c+holdingEarned(once));assert.equal(once.flights,0);
 const rates=holdingHourly(once);assert.equal(rates,r1.holdRate+r2.holdRate);
 assert(buy(once,"c172",false,at));const delivery=once.planes.at(-1);assert.equal(delivery.holdReason,"delivery");assert.equal(delivery.holdRate,0);
 const before=once.credits,first=once.planes[0];assert(manualDispatch(once,first.id,options(once,first,at)[0].code,at));
 assert.equal(once.planes.find(p=>p.id===r1.id).phase,"ready");assert.equal(once.credits,before+105);assert.equal(once.flights,1);assert.equal(once.visits.DSM.count,1);assert.equal(once.visits.DSM.durationMs,120000);
 assert.equal(holdingQueue(once)[0].id,r2.id);assert.equal(groundStatus(once).ready,5);
 const initiallyReady=once.planes.filter(p=>p.phase==="ready").map(p=>p.id);
 const batch=dispatchBatch(once,at,"all","rate");assert.equal(batch.count,initiallyReady.length);assert.equal(once.flights,2);
 assert.equal(once.planes.find(p=>p.id===r2.id).phase,"ready");assert.equal(delivery.phase,"ready");assert.equal(holdingQueue(once).length,0);
 assert.equal(once.visits.DSM.count,2);assert.equal(once.visits.DSM.durationMs,300000);
 assert.equal(revenueSummary(once,at).find(x=>x.id==="holding").earned,holdingEarned(once));
 assert.equal(revenueSummary(once,at).find(x=>x.id==="flights").earned,210);
}
// Master and group controls; manual dispatch works regardless of toggles.
{
 const x=quiet(initial("PEA",t));x.credits=1e9;assert(buy(x,"c172",false,t));
 const g=createGroup(x,"Manual wing");assignGroup(x,[x.planes[0].id],g.id);
 x.planes.forEach(p=>p.due=t+1000);setGroupAuto(x,g.id,false,t);
 advance(x,t+1000);assert.equal(x.planes[0].phase,"ready");assert.equal(x.planes[1].phase,"flying");
 setAirportAuto(x,false,t+1000);setGroupAuto(x,g.id,true,t+1000);assert.equal(x.planes[0].phase,"ready");
 setAirportAuto(x,true,t+1000);assert.equal(x.planes[0].phase,"flying");
 setAirportAuto(x,false,t+1000);advance(x,Math.max(...x.planes.map(p=>p.due))+waiting(x)+1000);assert(x.planes.every(p=>p.phase==="ready"));
 const now=x.last;assert(manualDispatch(x,x.planes[0].id,options(x,x.planes[0],now)[0].code,now));
}
// Upgrade releases a waiting delivery; legacy over-capacity parked aircraft survive migration.
{
 const x=quiet(initial("PEA",t));x.credits=1e9;setAirportAuto(x,false,t);for(let i=0;i<5;i++)assert(buy(x,"c172",false,t));
 assert.equal(groundStatus(x).deliveries,1);assert(startBuild(x,"apron",t));const end=x.jobs[0].end;advance(x,end);
 assert.equal(ownedCapacity(x.build),8);assert.equal(groundStatus(x).ready,6);assert.equal(groundStatus(x).queued,0);assert.equal(holdingEarned(x),0);
 delete x.operations;x.build.apron=1;advance(x,end);assert(x.operations.autoDispatch);assert.equal(groundStatus(x).ready,6);assert.equal(x.planes.length,6);
}
// Visitor traffic & passive facilities remain independent of auto-dispatch and owned congestion.
{
 const x=initial("PEA",t);x.credits=1e9;x.seed=71;x.build.parking=1;for(let i=0;i<8;i++)assert(buy(x,"c172",false,t));
 const y=JSON.parse(JSON.stringify(x));setAirportAuto(y,false,t);advance(x,t+2*DAY_MS);advance(y,t+2*DAY_MS);
 assert.deepEqual(x.traffic,y.traffic);assert.deepEqual(x.facilities,y.facilities);assert.equal(y.flights,0);assert.equal(groundStatus(y).deliveries,4);
}
{
 const v=initial("PEA",t);v.credits=1e11;v.seed=12;
 assert.equal(new Set(MODELS.map(m=>m.id)).size,73);
 for(const m of AVIATION)assert(!buy(v,m.id,false,t));
 for(const b of BUILDINGS)v.build[b.id]=b.max;
 setAirportAuto(v,false,t);
 for(const m of AVIATION){
  assert(buy(v,m.id,false,t));const p=v.planes.at(-1),a=chooseRoute(v,p,t,"missions",true);
  assert(a.miles<=m.range);
  assert.equal(assignment(m,a),options(v,p,t).some(r=>assignment(m,r)));
  const {pay}=quote(v,p,a,true);
  assert(manualDispatch(v,p.id,a.code,t));assert.equal(p.pay,pay);
 }
 const expected=v.planes.filter(p=>p.assignment).length;assert(expected>0);
 const end=Math.max(...v.planes.map(p=>p.due)),copy=JSON.parse(JSON.stringify(v));
 advance(v,end);for(let tt=t+600000;tt<end;tt+=600000)advance(copy,tt);advance(copy,end);
 assert.equal(v.assignments,expected);assert.equal(v.earned,copy.earned);assert.deepEqual(v.visits,copy.visits);
 assert.equal(v.flights,16);assert(v.achievements.aviation_all);assert(v.achievements.missions_1);
 assert.equal(collectionCount(v),16);for(const c of AIR_BRANCHES)assert.equal(collectionCount(v,c),4);
 assert.equal(new Set(AVIATION.map((m,i)=>specialOffers(t+i*SPECIAL_MS)[2])).size,16);
 const z=initial("PEA",t);for(const b of BUILDINGS)z.build[b.id]=b.max;z.credits=1e11;
 const id=specialOffers(t)[2];assert(buy(z,id,true,t));assert(z.owned[id]&&z.owned[id+":heritage"]);
 const p=z.planes[1],m=modelFor(p),a=nearby(z.home).find(o=>assignment(m,o)),other=nearby(z.home).find(o=>!assignment(m,o));
 const normal=quote(z,p,{...other,miles:250}).pay,extra=quote(z,p,{...a,miles:250}).pay;
 assert(Math.abs(extra-1.25*normal)<2);
 console.log("PASS 0.5: 16 unlocks, missions, quotes, saved/offline landings, four collections, rotating liveries");
}
{
 const city=initial("PEA",t);city.credits=1e10;city.seed=38;
 assert(!startBuild(city,"authority",t));city.build.run=5;city.build.terminal=5;city.build.tower=4;city.build.cargo=2;city.build.regional=2;city.build.parking=4;
 assert(startBuild(city,"authority",t));assert(startBuild(city,"retail",t));assert(startBuild(city,"warehouse",t));
 assert(city.study.construction>0);assert(buy(city,"pa28",false,t));assert(city.study.aircraft>0);assert.equal(city.study.purchases,1);
 const online=JSON.parse(JSON.stringify(city));advance(city,t+2*DAY_MS);
 for(let i=1;i<=288;i++)advance(online,t+i*600000);
 assert.deepEqual(city.study,online.study);assert.deepEqual(city.ledger,online.ledger);assert.equal(city.credits,online.credits);assert(city.study.sales>0&&city.study.passengers>0&&city.study.guests>0);
 assert.equal(city.credits,1e10+city.earned-city.study.aircraft-city.study.construction);
 assert.equal(revenueSummary(city,city.last).reduce((v,x)=>v+x.earned,0),city.earned);
 const legacy=initial("PEA",t);delete legacy.study;legacy.build.run=6;legacy.build.parking=4;legacy.traffic.nextArrival=t+DAY_MS;legacy.planes[0].due=t+DAY_MS;
 advance(legacy,t+HOUR_MS);assert.equal(legacy.earned,facilityRate(buildingBy.parking,4));assert.equal(legacy.study.earned,legacy.earned);
 advance(legacy,t+2*HOUR_MS);assert.equal(legacy.earned-legacy.study.earned,baseRate(legacy,buildingBy.parking,4));
 console.log("PASS 0.5.6 legacy boundary, airport authority, spending, business sales, passengers and offline equivalence");
}
console.log("PASS 0.4.1: FIFO landing & delivery queue, reduced exact offline holding income, arrival payout and Passport exactly once, batch snapshot, master/group switches, construction capacity, over-cap legacy migration, independent visitor/business revenue.");
console.log("PASS 0.4.0: 1000 unique real airport records, valid time zones, country progress, group CRUD/assignments, per-group strategy and Operations gate, range-safe batch preview/dispatch, manual bonus/exact-once, legacy migration, in-flight deletion safety, offline equivalence and unique exploration.");
}
console.log("PASS 0.3.0: 24 aircraft, legacy save, tier unlocks, regional construction, expanded board, rotating editions, high-level visitor capacity, and new jet income.");
console.log("PASS 0.2.2: exact facility accrual, upgrade boundaries, prerequisites, legacy save, offline equivalence, seven-day ledger, route rankings, Passport metrics.");
console.log("PASS visiting traffic: legacy migration, exact-once fees, persistent visits, visitor capacity, construction, deterministic offline catch-up and 180 idle days. Large airport six-month visitor count="+big.traffic.completed);
console.log("PASS "+AIRPORTS.length+" airports; manual bonus, range, offline simulation, duplicate cap, construction, large fleet. Weekly large fleet flights="+large.flights);
{
 const co=quiet(initial("PEA",t));co.credits=1e10;co.flights=180;co.visits={DSM:{count:10},ORD:{count:10}};
 const oldPlane=co.planes[0];const oldQuote=quote(co,oldPlane,{miles:100,boost:1});delete oldPlane.career;
 advance(co,t);assert.equal(oldPlane.career.flights,0);assert.equal(reputation(co),190);
 Object.assign(co.build,{run:8,regional:4,terminal:8,jetmaint:3,tower:4,cargo:5,apron:10,hangar:6,ground:7});
 assert(!startBuild(co,"certification",t));assert(startBuild(co,"commercial",t));advance(co,co.jobs[0].end);
 assert(!startBuild(co,"certification",co.last));co.flights+=10;
 assert(startBuild(co,"certification",co.last));const done=co.jobs[0].end;
 assert(!buy(co,"a223",false,co.last));advance(co,done-1);assert(!co.build.certification);advance(co,done);assert.equal(co.build.certification,1);
 assert.equal(slots(co),3);for(let k=0;k<2;k++){assert(startBuild(co,"projects",co.last));advance(co,co.jobs[0].end)}
 assert.equal(slots(co),5);assert.equal(ownedCapacity(co.build),52);
 assert(!buy(co,"b738f",false,co.last));assert(startBuild(co,"freight",co.last));advance(co,co.jobs[0].end);assert.equal(requirement(co,modelBy.b738f),"");
 const c0=co.credits,order=co.last;assert(buy(co,"a223",false,order));const jet=co.planes.at(-1);assert.equal(jet.phase,"delivering");assert.equal(jet.due,order+900000);assert.equal(c0-co.credits,jet.purchaseCost);
 assert(!manualDispatch(co,jet.id,options(co,jet,order)[0].code,order));advance(co,order+899999);assert.equal(jet.phase,"delivering");advance(co,order+900000);assert.equal(jet.phase,"ready");
 const short=quote(co,jet,{miles:250,boost:1}),long=quote(co,jet,{miles:3000,boost:1});
 assert(short.ms<20*60000);assert(long.ms>3*HOUR_MS);assert(long.pay/long.ms>short.pay/short.ms);
 const a=options(co,jet,co.last)[0];assert(manualDispatch(co,jet.id,a.code,co.last));const expected=jet.pay,arrive=jet.due;advance(co,arrive);assert.equal(jet.career.flights,1);assert.equal(jet.career.earned,expected);assert(jet.career.places[a.code]);
 assert(buy(co,"b738f",false,co.last));const saved=JSON.parse(JSON.stringify(co));for(let i=0;i<24;i++)advance(co,co.last+HOUR_MS);advance(saved,saved.last+DAY_MS);assert.equal(co.credits,saved.credits);assert.equal(JSON.stringify(co.planes),JSON.stringify(saved.planes));
 const cargo=quiet(initial("PEA",t));cargo.credits=1e9;cargo.flights=250;Object.assign(cargo.build,{run:8,cargo:5,jetmaint:3,freight:1});assert(startBuild(cargo,"certification",t));advance(cargo,cargo.jobs[0].end);assert.equal(requirement(cargo,modelBy.b738f),"");assert(requirement(cargo,modelBy.a223));assert.equal(cargo.build.commercial,0);
 const crowded=quiet(initial("PEA",t));crowded.credits=1e9;crowded.flights=350;Object.assign(crowded.build,{run:8,certification:1,jetmaint:2,commercial:1});crowded.operations.autoDispatch=false;while(crowded.planes.length<ownedCapacity(crowded.build))assert(buy(crowded,"c172",false,t));assert(buy(crowded,"a223",false,t));const arriving=crowded.planes.at(-1);advance(crowded,arriving.due);assert.equal(arriving.phase,"holding");assert.equal(arriving.holdRate,0);assert(manualDispatch(crowded,1,options(crowded,crowded.planes[0],crowded.last)[0].code,crowded.last));assert.equal(arriving.phase,"ready");
 console.log("PASS 0.6.3 commercial certification, both branches, five slots, delivery, career, longer routes, offline parity, full-stand FIFO");
{
 const r=quiet(initial("PEA",t));r.credits=1e10;r.build.ops=1;r.build.regional=1;r.operations.autoDispatch=false;
 r.visits.DSM={count:4,earned:0,first:t};assert(!startSchedule(r,1,"DSM",t));assert(startBuild(r,"routeoffice",t));advance(r,r.jobs[0].end);
 assert.equal(serviceCaps(r).schedule,2);assert.equal(serviceCaps(r).contract,1);
 assert(!startSchedule(r,1,"DSM",r.last));r.visits.DSM.count=5;
 assert(startSchedule(r,1,"DSM",r.last));const p=r.planes[0];assert.equal(p.phase,"flying");assert.equal(p.dest,"DSM");
 const finish=p.due;advance(r,finish);assert(!manualReady(p));assert.equal(batchPlan(r,r.last).length,0);assert(!manualDispatch(r,1,"DSM",r.last));
 advance(r,finish+waiting(r));assert.equal(p.phase,"flying");assert.equal(p.dest,"DSM");assert(stopSchedule(r,1,r.last));advance(r,p.due);assert(manualReady(p));assert(!p.service);
 // Contracts: one assignment per slot, fixed quote, offline and stepped simulation equal.
 const c=quiet(initial("PEA",t));c.credits=1e10;c.build.routeoffice=1;c.operations.autoDispatch=false;c.visits.DSM={count:12,earned:0,first:t};c.visits.OMA={count:12,earned:0,first:t};
 const offer=contractOffers(c,c.planes[0],t).find(x=>x.code==="DSM");assert(offer);assert(acceptContract(c,1,offer.id,t));const book=c.planes[0].service;assert.equal(c.planes[0].pay,offer.base+offer.upfront);
 assert(buy(c,"c172",false,t));assert(!acceptContract(c,2,contractOffers(c,c.planes[1],t)[0]?.id,t));assert(!startSchedule(c,1,"DSM",t));
 const clone=JSON.parse(JSON.stringify(c)),end=book.end+offer.ms+HOUR_MS;
 for(let at=t+HOUR_MS;at<end;at+=HOUR_MS)advance(c,at);advance(c,end);advance(clone,end);
 assert.equal(c.credits,clone.credits);assert.equal(c.earned,clone.earned);assert.equal(JSON.stringify(c.planes),JSON.stringify(clone.planes));assert.equal(JSON.stringify(c.serviceStats),JSON.stringify(clone.serviceStats));
 assert.equal(c.serviceStats.completed,1);assert(c.serviceStats.bonus>0);assert.equal(c.serviceStats.reputation,10);assert(!c.planes[0].service);assert(manualReady(c.planes[0]));
 const done=c.credits;advance(c,end);assert.equal(c.credits,done);
 assert(contractOffers(c,c.planes[0],c.last).some(x=>x.renewal));
 // Cancellation keeps booked payout but forfeits deferred earnings; cannot spend below zero.
 const x=quiet(initial("PEA",t));x.credits=1e8;x.build.routeoffice=1;x.operations.autoDispatch=false;x.visits.DSM={count:15,earned:0,first:t};
 const q=contractOffers(x,x.planes[0],t).find(y=>y.code==="DSM");assert(acceptContract(x,1,q.id,t));
 const a=x.planes[0],fee=cancelFee(x,a,t),pay=a.pay;assert(fee>0);x.credits=fee-1;assert(!cancelContract(x,1,t));x.credits=fee;assert(cancelContract(x,1,t));assert.equal(x.credits,0);assert.equal(x.serviceStats.fees,fee);
 advance(x,a.due);assert.equal(x.credits,pay);assert.equal(x.serviceStats.bonus,0);assert.equal(x.serviceStats.canceled,1);
 // Hold a returning contract aircraft with every stand occupied until after expiry.
 const y=quiet(initial("PEA",t));y.credits=1e10;y.operations.autoDispatch=false;y.build.routeoffice=1;y.visits.DSM={count:20,earned:0,first:t};
 const o=contractOffers(y,y.planes[0],t).find(z=>z.code==="DSM");assert(acceptContract(y,1,o.id,t));
 while(y.planes.length<=ownedCapacity(y.build))assert(buy(y,"c172",false,t));
 const held=y.planes[0],expire=held.service.end;advance(y,held.due);assert.equal(held.phase,"holding");advance(y,expire+HOUR_MS);assert.equal(y.serviceStats.completed,0);
 const unbusy=y.planes.find(manualReady);assert(manualDispatch(y,unbusy.id,options(y,unbusy,y.last)[0].code,y.last));assert.equal(held.phase,"ready");assert.equal(y.serviceStats.completed,1);assert.equal(y.serviceStats.bonus,o.deferred);assert(!held.service);
 // Additional fleet, certification and group preferences.
 const z=quiet(initial("PEA",t));z.credits=1e12;z.flights=550;Object.assign(z.build,{certification:1,run:8,commercial:2,freight:2,jetmaint:3,military:5,cargo:4,ops:1});
 assert(startBuild(z,"internationalcert",t));assert(!buy(z,"a321n",false,t));advance(z,z.jobs[0].end);assert(buy(z,"a321n",false,z.last));assert.equal(z.planes.at(-1).phase,"delivering");
 assert(buy(z,"a400m",false,z.last));assert(requirement(z,modelBy.a321xlr));z.flights=700;z.build.commercial=3;assert(buy(z,"a321xlr",false,z.last));
 const gr=createGroup(z,"Regional preferences","explore");gr.region="North America";gr.duration="short";gr.secondary="income";assignGroup(z,[1],gr.id);
 const opts=preferredOptions(z,z.planes[0],z.last,true);assert(opts.every(a=>a.region==="North America"));assert(chooseRoute(z,z.planes[0],z.last,"explore",true));
 console.log("PASS 0.6.4 routes, auto-off, exclusive dispatch, offline contract expiry, renewal, cancellation, holding settlement, certification and groups");
}
 {
 const h=initial("PEA",t);h.seed=42;h.credits=1e12;h.operations.autoDispatch=false;
 for(const b of BUILDINGS)h.build[b.id]=b.max;
 h.build.passengerhub=0;h.build.cargohub=0;h.build.hotel=0;h.build.logistics=0;
 const offer=partnerOffers(h,t).find(x=>x.kind==="passenger");assert(offer);assert(!startPartner(h,offer.id,t));assert(buildRequirement(h,buildingBy.hotel));
 const standCount=ownedCapacity(h.build),guestCount=visitorCapacity(h.build);
 h.build.passengerhub=1;h.build.cargohub=1;assert(startPartner(h,offer.id,t));
 assert(!startPartner(h,partnerOffers(h,t).find(x=>x.kind==="passenger").id,t));
 const freight=partnerOffers(h,t).find(x=>x.kind==="cargo");assert(startPartner(h,freight.id,t));
 assert.equal(ownedCapacity(h.build),standCount);assert.equal(visitorCapacity(h.build),guestCount);
 assert(togglePartner(h,offer.airline,t));assert(togglePartner(h,freight.airline,t));
 const copy=JSON.parse(JSON.stringify(h));advance(h,t+12*DAY_MS);
 for(let i=1;i<=12*24;i++)advance(copy,t+i*HOUR_MS);
 assert.equal(h.credits,copy.credits);assert.equal(h.earned,copy.earned);assert.deepEqual(h.partners,copy.partners);assert.deepEqual(h.activity,copy.activity);assert.deepEqual(h.traffic,copy.traffic);assert.deepEqual(h.facilities,copy.facilities);assert.deepEqual(h.ledger,copy.ledger);
 assert(h.partners.agreements.every(a=>a.permanent));assert(h.partners.completed>0&&h.partners.earned>0);assert(h.activity.partnerPassengers>0&&h.activity.partnerCargo>0);
 assert.equal(revenueSummary(h,h.last).reduce((n,a)=>n+a.earned,0),h.earned);
 assert(!buildRequirement(h,buildingBy.hotel));assert(!buildRequirement(h,buildingBy.logistics));
 const end=initial("PEA",t);Object.assign(end.build,h.build);end.build.hotel=1;end.seed=42;end.operations.autoDispatch=false;
 const o=partnerOffers(end,t).find(x=>x.kind==="passenger");assert(startPartner(end,o.id,t));advance(end,t+20000);assert.equal(end.partners.active.length,1);
 const prior=end.partners.earned,due=end.partners.active[0].due,pay=end.partners.active[0].pay;assert(stopPartner(end,o.airline,end.last));assert.equal(partnerUsage(end,"passenger").slots,1);advance(end,due);assert.equal(end.partners.earned,prior+pay);assert.equal(partnerUsage(end,"passenger").slots,0);
 const expired=initial("PEA",t);Object.assign(expired.build,h.build);expired.seed=42;expired.operations.autoDispatch=false;
 assert(startPartner(expired,o.id,t));const expiry=expired.partners.agreements[0].end;advance(expired,expiry+HOUR_MS);assert.equal(expired.partners.agreements.length,0);assert.equal(expired.partners.history[o.airline].terms,1);const renewal=partnerOffers(expired,expired.last).find(x=>x.airline===o.airline);assert.equal(renewal.terms,1);assert(startPartner(expired,renewal.id,expired.last));
 console.log("PASS 0.6.5–0.6.6 dedicated airline gates, lease & activity income, 12-day offline parity, auto-renew, manual renewal, cancellation, unlock activity, accounting");
 }

 {
 const c=quiet(initial("PEA",t));c.operations.autoDispatch=false;c.credits=1e9;c.build.museum=2;c.build.apron=4;c.build.run=4;c.build.ops=1;
 assert(buy(c,"pa28",false,t));assert.equal(c.planes[1].purchaseCost,200);assert.equal(resaleQuote(c.planes[1]).pay,150);
 assert(buy(c,"c172",false,t));const p=c.planes[2],paid=p.purchaseCost;assert.equal(resaleQuote(p).pay,Math.floor(paid*.75));
 assert(!sellPlanes(c,c.planes.map(x=>x.id),t));const cv=c.credits,earn=c.earned;assert(sellPlanes(c,[2],t));assert.equal(c.credits,cv+150);assert.equal(c.earned,earn);assert(c.owned.pa28);assert.equal(c.careers.archive[0].id,2);assert(!sellPlanes(c,[2],t));
 const booked=options(c,p,t)[0];assert(manualDispatch(c,p.id,booked.code,t));assert(!sellPlanes(c,[p.id],t));assert(!retirePlane(c,p.id,t));advance(c,p.due);assert.equal(p.career.flights,1);assert(p.career.durationMs>0);assert(p.career.miles>0);assert(renameAircraft(c,p.id,"Cloud Hopper"));const record=JSON.stringify(p.career),base=baseRate(c,buildingBy.museum,c.build.museum);
 assert(retirePlane(c,p.id,c.last));assert.equal(c.planes.length,1);assert.equal(c.careers.museum[0].nickname,"Cloud Hopper");assert(baseRate(c,buildingBy.museum,c.build.museum)>base);assert(!retirePlane(c,1,c.last));
 const rv=c.credits,fee=restorationCost(p);assert(restorePlane(c,p.id,c.last));assert.equal(c.credits,rv-fee);assert.equal(JSON.stringify(c.planes.find(x=>x.id===p.id).career),record);assert.equal(c.planes.find(x=>x.id===p.id).purchaseCost,paid);assert.equal(baseRate(c,buildingBy.museum,c.build.museum),base);assert(!restorePlane(c,p.id,c.last));
 assert(validCareerSave(JSON.parse(JSON.stringify(c))));const bad=JSON.parse(JSON.stringify(c));bad.careers.archive.push({...bad.planes[0],soldAt:t,salePay:0});assert(!validCareerSave(bad));
 const legacy=quiet(initial("PEA",t));delete legacy.careers;delete legacy.planes[0].purchaseCost;legacy.flights=250;legacy.owned["pa28:heritage"]=true;const old=legacy.credits;advance(legacy,t);assert.equal(legacy.credits,old);assert(legacy.owned.pa28);assert.equal(resaleQuote(legacy.planes[0]).pay,0);assert(legacy.careers.eligible.trips250);assert(claimCareerGoal(legacy,"trips250",t));assert.equal(legacy.credits,old+15000);assert.equal(legacy.earned,0);assert(!claimCareerGoal(legacy,"trips250",t));
 const reloaded=JSON.parse(JSON.stringify(legacy));advance(reloaded,t);assert(!claimCareerGoal(reloaded,"trips250",t));assert.equal(reloaded.credits,legacy.credits);
 const a=initial("PEA",t);a.seed=42;const b=JSON.parse(JSON.stringify(a));advance(a,t+35*DAY_MS);for(let i=1;i<=35;i++)advance(b,t+i*DAY_MS);assert.equal(a.earned,b.earned);assert.deepEqual(a.careers,b.careers);assert.deepEqual(a.planes[0].career,b.planes[0].career);const pending=Object.keys(a.careers.pending);assert(pending.some(k=>k.startsWith("week:")));assert(pending.some(k=>k.startsWith("month:")));const key=pending[0];assert(claimCareerGoal(a,key,a.last));assert(!claimCareerGoal(a,key,a.last));assert.equal(revenueSummary(a,a.last).reduce((n,r)=>n+r.earned,0),a.earned);
 assert.equal(new Set(Array.from({length:20},(_,i)=>specialOffers(t+i*SPECIAL_MS)[3])).size,20);assert.equal(new Set(Array.from({length:13},(_,i)=>specialOffers(t+i*SPECIAL_MS)[4])).size,13);
 console.log("PASS 0.6.7 resale paid cost, starter protection, archive/restore, museum income, immutable identity, goals claim once, 35-day period parity, save validation");
 }

 {
 const g=quiet(initial("PEA",t));g.credits=1e12;g.operations.autoDispatch=false;g.flights=2499;Object.assign(g.build,{run:8,internationalcert:1,intlservices:2,commercial:3,freight:3,jetmaint:4,routeoffice:2,apron:10,regional:4});
 assert(buildRequirement(g,buildingBy.globalcert));assert(!buy(g,"a388",false,t));g.flights=5000;
 const old=JSON.parse(JSON.stringify(g));for(const id of ["globalcert","widegate","globalfreight","research","globalservices","aerospace"])delete old.build[id];delete old.facilities.earned.research;delete old.facilities.carry.research;advance(old,t);assert.equal(old.build.globalcert,0);assert.equal(old.build.research,0);assert.equal(old.credits,g.credits);
 const initialStands=ownedCapacity(g.build);assert(startBuild(g,"globalcert",t));assert.equal(g.credits,1e12-6e9);assert(!startBuild(g,"widegate",t));advance(g,t+2*DAY_MS);assert.equal(g.build.globalcert,1);
 assert(startBuild(g,"widegate",g.last));advance(g,g.jobs[0].end);assert.equal(ownedCapacity(g.build),initialStands+4);
 assert(buy(g,"b763",false,g.last));const p=g.planes.at(-1);assert.equal(p.phase,"delivering");assert(p.due-g.last>=18*HOUR_MS);advance(g,p.due);assert.equal(p.phase,"ready");
 const opts=options(g,p,g.last);assert(opts.length>1&&opts.every(a=>a.miles<=modelFor(p).range&&GLOBAL_AIRPORTS.has(a.code)));assert(!opts.some(a=>a.code==="PEA"));assert(opts.some(a=>a.miles>3000));
 assert(!manualDispatch(g,p.id,"PEA",g.last));const far=opts.at(-1),q=quote(g,p,far,true);assert(q.ms>=6*HOUR_MS);assert(manualDispatch(g,p.id,far.code,g.last));const copy=JSON.parse(JSON.stringify(g));const end=p.due+DAY_MS;advance(g,end);for(let tt=copy.last+HOUR_MS;tt<end;tt+=HOUR_MS)advance(copy,tt);advance(copy,end);assert.equal(g.earned,copy.earned);assert.deepEqual(g.planes,copy.planes);assert.deepEqual(g.facilities,copy.facilities);
 g.build.research=2;assert(buy(g,"er2",false,g.last));const r=g.planes.at(-1);advance(g,r.due);assert.equal(routeKind(modelFor(r)),"Research");assert(contractOffers(g,r,g.last).length);const offer=contractOffers(g,r,g.last)[0];assert(acceptContract(g,r.id,offer.id,g.last));assert(r.service.kind==="Research");assert(baseRate(g,buildingBy.research,2)>0);assert(buildRequirement(g,buildingBy.aerospace).includes("research flights"));r.career.flights=10;assert.equal(researchTrips(g),10);assert(!buildRequirement(g,buildingBy.aerospace));assert(!visitorPool(g).some(e=>e.model.experimental));
 g.build.widegate=3;g.build.globalfreight=3;g.build.research=3;assert(GLOBAL_FLEET.every(m=>!requirement(g,m)));assert(quote(g,{model:"a359"},{miles:9600,boost:1,code:"SYD"}).ms>DAY_MS);assert.equal(revenueSummary(g,g.last).reduce((n,a)=>n+a.earned,0),g.earned);
 console.log("PASS 0.7 global gates, 13 models, legacy migration, 2-day certification, deliveries, widebody hubs, research contracts and offline parity");
 }

 {
  // 0.7.3 demand and hosted events: deterministic window, highest bonus, fixed flight pay and real offline completion.
  const w=initial("PEA",t);w.seed=42;w.operations.autoDispatch=false;
  const d=worldDemand(w.home,t),same=worldDemand(w.home,t+1000);
  assert.deepEqual(d,same);assert.notEqual(worldDemand(w.home,d.end).international.region,d.international.region);
  assert.equal(demandRoute(w.home,t,{region:"North America",boost:1}).boost,1.12);
  assert.equal(demandRoute(w.home,t,{region:d.international.region,boost:1}).boost,1.25);
  assert.equal(demandRoute(w.home,t,{region:"North America",boost:1.75,event:"Airshow"}).event,"Airshow");
  assert.equal(demandRoute(w.home,t,{region:"North America",boost:1.75}).boost,1.75);
  assert(boardFor(w.home,t).some(a=>a.demand));
  assert(!hostEvent(w,"airshow",t));assert(hostEvent(w,"flyin",t));assert(!hostEvent(w,"flyin",t));
  const copy=JSON.parse(JSON.stringify(w));advance(w,t+WORLD_WINDOW+DAY_MS);
  for(let tm=t+HOUR_MS;tm<=t+WORLD_WINDOW+DAY_MS;tm+=HOUR_MS)advance(copy,tm);
  assert.deepEqual(w.worldEvents,copy.worldEvents);assert.equal(w.credits,copy.credits);assert.equal(w.worldEvents.completed,1);
  const pending=w.worldEvents.pending[0];assert.equal(pending.progress,pending.target);
  const old=w.credits,earned=w.earned;assert(claimWorldEvent(w,pending.id,w.last));assert.equal(w.credits,old+pending.reward);assert.equal(w.earned,earned);assert(!claimWorldEvent(w,pending.id,w.last));assert.equal(w.worldEvents.totalEarned,pending.reward);
  const expired=initial("PEA",t);expired.traffic.nextArrival=t+10*DAY_MS;expired.operations.autoDispatch=false;assert(hostEvent(expired,"flyin",t));advance(expired,t+WORLD_WINDOW+1);assert.equal(expired.worldEvents.active,null);assert.equal(expired.worldEvents.pending.length,0);assert.equal(expired.worldEvents.history[0].status,"expired");
  const oldSave=initial("PEA",t);delete oldSave.worldEvents;advance(oldSave,t);assert.equal(oldSave.worldEvents.active,null);assert.equal(oldSave.worldEvents.totalEarned,0);
  const own=initial("PEA",t);own.build.terminal=3;own.operations.autoDispatch=false;assert(hostEvent(own,"tourism",t));
  const r=options(own,own.planes[0],t)[0];assert(manualDispatch(own,1,r.code,t));const stored=own.planes[0].pay;advance(own,own.planes[0].due);assert.equal(own.worldEvents.active.progress,1);assert(own.earned>=stored);
  console.log("PASS 0.7.3 regional demand, capped overlapping boosts, flight payout, event eligibility, offline parity, expiry, save migration and exactly-once claim");
 }

}
`;vm.runInNewContext(code,{A:assert,console,Math,Date,Map,Set});
