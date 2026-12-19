const fs=require('fs'),vm=require('vm'),assert=require('assert');
const code=fs.readFileSync('data.js','utf8')+'\n'+fs.readFileSync('engine.js','utf8')+`
const assert=globalThis.A;
const t=Date.UTC(2026,11,18,18,0);
let s=initial("PEA",t),p=s.planes[0];
assert.equal(s.credits,50);
const list=options(s,p,t);assert(list.length>0);assert(list.every(a=>a.miles<=modelFor(p).range));
const a=list[0],q=quote(s,p,a,true);
assert.equal(quote(s,p,{miles:25,boost:1},true).ms,120000);
assert.equal(quote(s,p,{miles:25,boost:1},true).pay,105);
assert.equal(quote(s,p,{miles:25,boost:1},false).pay,100);
assert.equal(modelBy.c172.price,10000);
assert.equal(buildCost(s,buildingBy.terminal),800);
// A previously stored flight payout and construction completion must be honored.
let prior=initial("PEA",t),priorP=prior.planes[0];
priorP.phase="flying";priorP.dest=a.code;priorP.pay=60;priorP.started=t;priorP.due=t+180000;
prior.jobs.push({id:"terminal",start:t,end:t+150000,level:2});
advance(prior,t+180000);
assert.equal(prior.credits,110);
assert.equal(prior.build.terminal,2);
assert.equal(priorP.phase,"ready");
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
console.log("PASS "+AIRPORTS.length+" airports; manual bonus, range, offline simulation, duplicate cap, construction, large fleet. Weekly large fleet flights="+large.flights);
`;vm.runInNewContext(code,{A:assert,console,Math,Date,Map,Set});
