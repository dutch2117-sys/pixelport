const fs=require("fs"),vm=require("vm");
vm.runInNewContext(['data.js','destinations.js','aviation.js','economy.js','engine.js','service.js','traffic.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
const t=Date.UTC(2026,11,22);
for(let run=1;run<=8;run++){
 let s=initial("PEA",t);s.seed=42;s.credits=1e12;
 for(const b of BUILDINGS)s.build[b.id]=Math.round(b.start+(b.max-b.start)*(run-1)/7);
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
if(process.argv.includes("--long"))vm.runInNewContext(['data.js','destinations.js','aviation.js','economy.js','engine.js','service.js','traffic.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
const t=Date.UTC(2026,11,22);
for(const mode of ["hub","small","manual"]){
 const s=initial("PEA",t);s.seed=42;s.credits=1e12;
 for(const b of BUILDINGS)s.build[b.id]=["commercial","freight","certification","projects","internationalcert","intlservices","routeoffice"].includes(b.id)?0:b.max;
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
if(process.argv.includes("--commercial"))vm.runInNewContext(['data.js','destinations.js','aviation.js','economy.js','engine.js','service.js','traffic.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
for(const stage of [0,1,2]){
 const t=Date.UTC(2026,11,24),s=initial("PEA",t);s.seed=42;s.credits=1e12;s.flights=800;s.strategy="efficiency";
 for(const b of BUILDINGS)s.build[b.id]=(stage===0&&["commercial","freight","certification","projects"].includes(b.id)||stage<2&&["internationalcert","intlservices"].includes(b.id))?0:b.max;
 for(const m of MODELS.slice(1))if(stage===2||stage===1&&!m.international||!m.commercial)buy(s,m.id,false,t);
 advance(s,t+7*DAY_MS);const totals=[s.earned-s.traffic.earned-facilityEarned(s),s.traffic.earned,facilityEarned(s)];
 console.log(["Regional","Commercial","International"][stage],s.planes.length,totals.map(x=>Math.round(x/s.earned*1000)/10),totals.map(x=>Math.round(x/168)));
}
`,{console})
