const fs=require("fs"),vm=require("vm");
vm.runInNewContext(['data.js','destinations.js','aviation.js','economy.js','engine.js','service.js','traffic.js','partners.js','careers.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
const t=Date.UTC(2026,11,22);
for(let run=1;run<=8;run++){
 let s=initial("PEA",t);s.seed=42;s.credits=1e12;
 for(const b of BUILDINGS)s.build[b.id]=["globalcert","widegate","globalfreight","globalservices","research","aerospace"].includes(b.id)?0:Math.round(b.start+(b.max-b.start)*(run-1)/7);
 for(const b of BUILDINGS.slice().reverse())if(b.id!=="authority"&&buildRequirement(s,b))s.build[b.id]=b.start;
 for(const m of MODELS)if(m.id!=="c172"&&!requirement(s,m))buy(s,m.id,false,t);
 s.strategy="efficiency";
 const hr=hourly(s,t),v=visitorHourly(s),f=businessEstimate(s,t);
 advance(s,t+DAY_MS*3);
 const amounts=[s.earned-s.traffic.earned-facilityEarned(s),s.traffic.earned,facilityEarned(s)];
 console.log(run,Math.round(s.study.sales/72),s.planes.length,[hr,v,f].map(Math.round),amounts.map(x=>Math.round(x/72)),amounts.map(x=>Math.round(x/s.earned*1000)/10))
}
`,{console})
// Optional longer tests use fixed development levels, with no artificial purchases during the run.
if(process.argv.includes("--long"))vm.runInNewContext(['data.js','destinations.js','aviation.js','economy.js','engine.js','service.js','traffic.js','partners.js','careers.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
const t=Date.UTC(2026,11,22);
for(const mode of ["hub","small","manual"]){
 const s=initial("PEA",t);s.seed=42;s.credits=1e12;
 for(const b of BUILDINGS)s.build[b.id]=["globalcert","widegate","globalfreight","globalservices","research","aerospace","commercial","freight","certification","projects","internationalcert","intlservices","routeoffice","passengerhub","cargohub","hotel","mall","premium","logistics"].includes(b.id)?0:b.max;
 if(mode==="hub")for(const m of MODELS.slice(1))buy(s,m.id,false,t);
 s.strategy="efficiency";
 if(mode==="manual")setAirportAuto(s,false,t);
 for(const d of [7,30,90,180]){
  advance(s,t+d*DAY_MS);
  const amounts=[s.earned-s.traffic.earned-facilityEarned(s),s.traffic.earned,facilityEarned(s)];
  console.log(mode,d,amounts.map(x=>Math.round(x/s.earned*1000)/10),Math.round(s.earned/(24*d)),s.study.passengers);
  if(!Number.isSafeInteger(s.earned)||s.earned!==amounts.reduce((a,b)=>a+b)||s.ledger.days&&Object.keys(s.ledger.days).length>7)throw Error("incorrect totals");
 }
}
`,{console})

// Matched upgrade scenarios for the new commercial fleet, seven days at normal idle rates.
if(process.argv.includes("--commercial"))vm.runInNewContext(['data.js','destinations.js','aviation.js','economy.js','engine.js','service.js','traffic.js','partners.js','careers.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
for(const stage of [0,1,2]){
 const t=Date.UTC(2026,11,24),s=initial("PEA",t);s.seed=42;s.credits=1e12;s.flights=800;s.strategy="efficiency";
 for(const b of BUILDINGS)s.build[b.id]=(["globalcert","widegate","globalfreight","globalservices","research","aerospace","passengerhub","cargohub","hotel","mall","premium","logistics"].includes(b.id)||stage===0&&["commercial","freight","certification","projects"].includes(b.id)||stage<2&&["internationalcert","intlservices"].includes(b.id))?0:b.max;
 for(const m of MODELS.slice(1))if(stage===2||stage===1&&!m.international||!m.commercial)buy(s,m.id,false,t);
 advance(s,t+7*DAY_MS);const totals=[s.earned-s.traffic.earned-facilityEarned(s),s.traffic.earned,facilityEarned(s)];
 console.log(["Regional","Commercial","International"][stage],s.planes.length,totals.map(x=>Math.round(x/s.earned*1000)/10),totals.map(x=>Math.round(x/168)));
}
`,{console})

// All four passenger and four freight airline agreements with a 60-model fleet.
if(process.argv.includes("--partners"))vm.runInNewContext(['data.js','destinations.js','aviation.js','economy.js','engine.js','service.js','traffic.js','partners.js','careers.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
const t=Date.UTC(2026,11,24),s=initial("PEA",t);s.seed=42;s.credits=1e12;s.flights=800;s.strategy="efficiency";
for(const b of BUILDINGS)s.build[b.id]=["globalcert","widegate","globalfreight","globalservices","research","aerospace"].includes(b.id)?0:b.max;
for(const m of MODELS.slice(1))if(!m.global)buy(s,m.id,false,t);
for(const kind of ["passenger","cargo"])for(let i=0;i<4;i++){const offer=partnerOffers(s,t).filter(o=>o.kind===kind&&partnerSpace(s,o)>=0).sort((a,b)=>b.pay/b.interval-a.pay/a.interval)[0];if(offer){startPartner(s,offer.id,t);togglePartner(s,offer.airline,t)}}
advance(s,t+7*DAY_MS);
const totals=[s.earned-s.traffic.earned-facilityEarned(s),s.traffic.earned,facilityEarned(s)];
console.log("MIX",s.planes.length,totals.map(x=>Math.round(x/s.earned*1000)/10),totals.map(x=>Math.round(x/168)),"partner",s.partners.earned/168);
const sales=salesForecast(s,s.last);console.log("BUSINESSES",["hotel","mall","premium","logistics"].map(id=>[id,baseRate(s,buildingBy[id],s.build[id]),Math.round(sales[id]),Math.round(s.facilities.earned[id]/168)]));
console.log("PARTNERS", s.partners.agreements.map(a=>[a.airline,a.model,a.units,Math.round(a.lease+a.pay*HOUR_MS/a.interval)]));
`,{console})


// Real starting cash, earned-only progression with two deterministic spending priorities.
if(process.argv.includes("--progression"))vm.runInNewContext(['data.js','destinations.js','aviation.js','economy.js','engine.js','service.js','traffic.js','partners.js','careers.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
const t=Date.UTC(2026,11,24);
for(const mode of ["fleet","business"]){
 const s=initial("PEA",t);s.seed=42;
 const order=mode==="fleet"?["run","ops","apron","tower","ground","hangar","terminal","museum","military","cargo","parking","fuel","cafe","rental","regional","jetmaint"]:["parking","fuel","terminal","cafe","hangar","rental","tower","apron","run","ops","ground","museum","military","cargo","regional","jetmaint"];
 for(let step=0;step<=144;step++){
  const at=t+step*30*60000;advance(s,at);
  if(s.build.ops)s.strategy="efficiency";
  for(const goal of CAREER_GOALS)if(s.careers.eligible[goal.id]&&!s.careers.claimed[goal.id])claimCareerGoal(s,goal.id,at);
  for(const key of Object.keys(s.careers.pending))claimCareerGoal(s,key,at);
  if(s.starterDeal&&s.credits>=200)buy(s,"pa28",false,at);
  const candidates=order.map(id=>buildingBy[id]).filter(b=>s.build[b.id]<Math.min(b.max,b.start+2+Math.floor(step/48))&&!buildRequirement(s,b)&&!s.jobs.some(j=>j.id===b.id));
  const upgrades=candidates.filter(b=>buildCost(s,b)<=s.credits);
  if(upgrades.length&&s.jobs.length<slots(s))startBuild(s,upgrades[0].id,at);
  if(s.planes.length<18&&!s.starterDeal){
   const affordable=MODELS.filter(m=>!m.commercial&&!s.owned[m.id]&&!requirement(s,m)&&m.price<=s.credits);
   affordable.sort((a,b)=>a.price-b.price);
   if(affordable.length&&(mode==="fleet"||!upgrades.length))buy(s,affordable[0].id,false,at);
  }
  if(step===48||step===144){
   const v=s.traffic.earned,f=facilityEarned(s),totals=[s.earned-v-f,v,f];
   console.log("PROGRESSION",mode,step/48,"days","runway",s.build.run,"fleet",s.planes.length,"earned",s.earned,"credits",s.credits,"mix",totals.map(x=>Math.round(x/s.earned*1000)/10));
   if(!Number.isSafeInteger(s.earned)||s.credits<0||s.earned!==totals.reduce((a,b)=>a+b)||s.planes.length<1)throw Error("progression integrity");
  }
 }
}
`,{console})

// 0.7 comparison: equivalent established international and global airports, once new deliveries settle.
if(process.argv.includes("--global"))vm.runInNewContext(['data.js','destinations.js','aviation.js','economy.js','engine.js','service.js','traffic.js','partners.js','careers.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
for(const mode of ["international","global"]){
 const t=Date.UTC(2026,11,24),s=initial("PEA",t);s.seed=42;s.credits=1e12;s.flights=5000;s.strategy="efficiency";
 const newIds=["globalcert","widegate","globalfreight","globalservices","research","aerospace"];
 for(const b of BUILDINGS)s.build[b.id]=mode==="international"&&newIds.includes(b.id)?0:b.max;
 for(const m of MODELS.slice(1))if(mode==="global"||!m.global)buy(s,m.id,false,t);
 for(const kind of ["passenger","cargo"])for(let i=0;i<4;i++){const offer=partnerOffers(s,t).filter(o=>o.kind===kind&&partnerSpace(s,o)>=0).sort((a,b)=>b.pay/b.interval-a.pay/a.interval)[0];if(offer){startPartner(s,offer.id,t);togglePartner(s,offer.airline,t)}}
 advance(s,t+3*DAY_MS);const before=revenueSummary(s,s.last).map(r=>r.earned);
 advance(s,t+10*DAY_MS);const after=revenueSummary(s,s.last).map(r=>r.earned),delta=after.map((x,i)=>x-before[i]),sum=delta.reduce((a,b)=>a+b);
 console.log("GLOBAL BENCHMARK",mode,s.planes.length,"mix",delta.map(n=>Math.round(1000*n/sum)/10),"AC/hr",Math.round(sum/168),"research/hr",Math.round(baseRate(s,buildingBy.research,s.build.research)));
 if(!Number.isSafeInteger(s.earned)||s.credits<0||after.reduce((a,b)=>a+b)!==s.earned)throw Error("global accounting");
}
`,{console})
