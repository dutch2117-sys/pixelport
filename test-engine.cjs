const fs=require('fs'),vm=require('vm'),assert=require('assert');
const code=['data.js','engine.js','traffic.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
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
let large=initial("PEA",t);large.credits=1e8;for(let i=0;i<60;i++)buy(large,"c172",false,t);advance(large,t+7*86400000);assert(large.flights>10000);assert(large.earned>1000000);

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
advance(big,t+180*86400000);assert(big.traffic.completed>100000);assert(big.credits===50+big.traffic.earned);assert(hasTraffic(big));
// Deterministic catch-up: a single offline interval equals an active sequence
// through construction completion and arrival/departure boundaries.
let offline=initial("PEA",t);offline.seed=321;offline.credits=100000;assert(startBuild(offline,"run",t));let online=JSON.parse(JSON.stringify(offline));for(let i=1;i<=288;i++)advance(online,t+i*5*60000);advance(offline,t+86400000);
for(const key of ["credits","earned","flights","planes","build","jobs","visits","traffic"])assert.equal(JSON.stringify(offline[key]),JSON.stringify(online[key]),key);
assert(offline.traffic.completed>0);assert(large.traffic.completed>0);
console.log("PASS visiting traffic: legacy migration, exact-once fees, persistent visits, visitor capacity, construction, deterministic offline catch-up and 180 idle days. Large airport six-month visitor count="+big.traffic.completed);
console.log("PASS "+AIRPORTS.length+" airports; manual bonus, range, offline simulation, duplicate cap, construction, large fleet. Weekly large fleet flights="+large.flights);
`;vm.runInNewContext(code,{A:assert,console,Math,Date,Map,Set});
