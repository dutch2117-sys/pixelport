"use strict";
// Company time is absolute. A single ledger settles every airport, including inactive ones.
const airportBy=Object.fromEntries(AIRPORTS.map(a=>[a.code,a]));
const modelBy=Object.fromEntries(MODELS.map(m=>[m.id,m]));
const sites=["PEA","OOA","TNU","FFL","MIW","MXO","MUT","CWI","EOK","IOW","SPW","DVN"];
const towns=["AMW","OTM","BRL","FOD","MCW"];
const properties=sites.concat(towns);
const municipal=f=>towns.includes(f.code);
const maxLevel=(f,k)=>municipal(f)&&basics.includes(k)?4:plans[k][4];
const catalog=["c172","pa28","cub","c182","bonanza","baron","c208","twinotter","dc3","pc12","kingair","b1900"].map(id=>modelBy[id]);
const plans={
 run:["Grass strip","Open the runway",5000,15,3],
 terminal:["Terminal","Serve passengers and increase fares",3000,20,3],
 apron:["Apron","Two additional stands per upgrade",2000,15,3],
 hangar:["Hangar","Maintain larger aircraft",3000,30,3],
 tower:["Control tower","Automatic visitor fees",7000,75,3],
 cafe:["Airport café","Earn every minute",4500,45,3],
 fuel:["Fuel station","450 AC per level per visitor",9500,90,3],
 ground:["Ground crew","Reduce auto wait to 8, 4 or 1 min",12000,90,3]
};
const basics=["run","terminal","apron","hangar"];
const openField=f=>basics.every(k=>f.b[k]);
const newField=code=>({code,b:{run:0,terminal:0,apron:0,hangar:0,tower:0,fuel:0,cafe:0,ground:0},job:null,planes:[],trips:0,visits:{},auto:true,strategy:"rate",receipts:[0,0,0,0],guests:0});
function company(name,code,color,logo,t){
 if(!properties.includes(code))throw Error("Unknown site");
 return {version:2,hq:1,hqEnd:0,transfers:[],name,logo,color,active:code,cash:25000,fields:[newField(code)],next:1,last:t,sort:"rate",revision:0};
}
const field=g=>g.fields.find(f=>f.code===g.active);
const capacity=f=>Math.min(f.b.apron,f.b.hangar)*2;
const buildCost=(f,k)=>plans[k][2]*4**f.b[k];
const waitMs=f=>[15,8,4,1][f.b.ground]*60000;
const purchaseCost=(f,m)=>Math.round(m.price*(1+Math.min(5,f.planes.filter(p=>p.model===m.id).length)*.08));
const need=m=>m.run;
const qualifies=f=>openField(f)&&f.trips>=12&&Object.keys(f.visits).length>=5&&f.planes.length>=2;
// Only new properties rotate through the sale. Existing pilot prices stay intact.
function saleSite(g){
 const left=sites.slice(3).filter(c=>!g.fields.some(f=>f.code===c));
 return left.length?left[Math.floor(g.last/86400000)%left.length]:null;
}
const priceSite=(g,code)=>towns.includes(code)?350000+200000*g.fields.filter(municipal).length:Math.round(65000*g.fields.length*(code===saleSite(g)?0.85:1));
const miles=(a,b)=>{
 const r=Math.PI/180;
 return Math.round(7917.6*Math.asin(Math.min(1,Math.sqrt(Math.sin((b.lat-a.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((b.lon-a.lon)*r/2)**2))));
};
const distances=new Map();
function nearby(code){
 if(!distances.has(code))distances.set(code,AIRPORTS.filter(a=>a.code!==code).map(a=>({code:a.code,mi:miles(airportBy[code],a)})).sort((a,b)=>a.mi-b.mi));
 return distances.get(code);
}
const strategies={rate:"Highest AC/hr",fresh:"New destinations",owned:"Owned airports",short:"Shortest trip"};
// Limits are per company. The original site remains the company headquarters.
const ownershipLimits={
 local:[3,15],municipal:[2,10],regional:[2,10],commercial:[2,8],
 international:[1,6],major:[1,4],hub:[1,3]
};
const hqSlots=[2,3,5,8,12,18,25,35,45,56];
const siteInfo=Object.fromEntries(properties.map(code=>[code,{tier:towns.includes(code)?"municipal":"local",region:"Central North America"}]));
const hqCost=35000,hqTime=120000;
function ownershipBlock(g,code){
 const info=siteInfo[code];
 if(!info)return "Unknown location";
 if(towns.includes(code)&&g.fields.filter(f=>!municipal(f)&&qualifies(f)).length<2)return "Qualify two local airfields first.";
 const [regional,total]=ownershipLimits[info.tier];
 const peers=g.fields.filter(f=>siteInfo[f.code].tier===info.tier);
 if(peers.filter(f=>siteInfo[f.code].region===info.region).length>=regional)return towns.includes(code)?"Regional limit reached. Two municipal slots.":"Regional limit reached. All Iowa properties share three local slots.";
 if(peers.length>=total)return "Company limit for this tier reached.";
 if(g.fields.length>=hqSlots[g.hq-1])return g.hqEnd?"Headquarters upgrade in progress.":"Upgrade headquarters in Network to add another airport.";
 return "";
}
const officePrice=g=>g.hq===1?hqCost:125000;
function expandHQ(g,t){
 if(g.hq>=hqSlots.length||g.fields.length>=Math.max(3,g.fields.filter(f=>!municipal(f)).length)+2||g.hqEnd||g.fields.length<hqSlots[g.hq-1]||g.cash<officePrice(g))return false;
 g.cash-=officePrice(g);g.hqEnd=t+(g.hq===1?hqTime:600000);return true;
}
const incoming=(g,f)=>g.transfers.filter(x=>x.to===f.code).length;
const occupied=(g,f)=>f.planes.length+incoming(g,f);
function transferCheck(g,f,p,to){
 const dest=g.fields.find(a=>a.code===to);
 if(!dest||dest===f||!p||!f.planes.includes(p)||p.flight)return "Select a parked aircraft";
 if(p.service)return "Stop scheduled service first";
 if(!openField(dest))return "Finish opening projects";
 if(occupied(g,dest)>=capacity(dest))return "No free stands";
 const m=modelBy[p.model];
 if(dest.b.run<need(m)||dest.b.hangar<need(m))return "Runway and hangar L"+need(m)+" required";
 if(miles(airportBy[f.code],airportBy[to])>m.range)return "Out of range";
 return "";
}
function transferTime(f,p,to){
 return Math.max(60000,Math.ceil(miles(airportBy[f.code],airportBy[to])*150/modelBy[p.model].speed)*1000);
}
function transfer(g,f,p,to,t){
 if(transferCheck(g,f,p,to))return false;
 g.transfers.push({from:f.code,to,plane:p,end:t+transferTime(f,p,to)});
 f.planes.splice(f.planes.indexOf(p),1);
 return true;
}
function upgradeLocal(g){
 g.hq??=hqSlots.findIndex(n=>n>=g.fields.length)+1;
 g.hqEnd??=0;g.transfers??=[];

 for(const f of g.fields){
  f.b.fuel??=0;
  f.receipts[3]??=0;
  f.strategy??="rate";
 }
}
function visitorType(f,t){
 const ids=catalog.filter(m=>m.run<=f.b.run);
 return ids[Math.floor(t/180000)%ids.length].id;
}
function automaticRoute(g,f,p,t){
 const rows=offers(g,f,p,t,false);
 const active=new Set();
 if(f.strategy==="fresh")for(const a of g.fields)for(const plane of a.planes)if(plane.flight)active.add(plane.flight.code);
 function priority(r){
  if(f.strategy==="fresh")return !active.has(r.code)&&!g.fields.some(a=>a.visits[r.code])?1:0;
  if(f.strategy==="owned")return Number(r.network);
  if(f.strategy==="short")return -r.ms;
  return 0;
 }
 return rows.sort((a,b)=>priority(b)-priority(a)||b.rate-a.rate)[0];
}
function build(g,f,k,t){
 if(k==="fuel"&&!f.b.tower)return false;
 const spec=plans[k];
 if(!spec||f.job||f.b[k]>=maxLevel(f,k)||(!f.planes.length&&(!basics.includes(k)||f.b[k])))return false;
 const cost=buildCost(f,k);
 if(g.cash<cost)return false;
 g.cash-=cost;f.job={k,start:t,end:t+spec[3]*1000*6**f.b[k]};return true;
}
function buy(g,f,m,t){
 if(!catalog.includes(m)||!openField(f)||occupied(g,f)>=capacity(f)||Math.min(f.b.hangar,f.b.run)<need(m))return false;
 const cost=purchaseCost(f,m);
 if(cost>g.cash)return false;
 g.cash-=cost;f.planes.push({id:g.next++,model:m.id,ready:t,trips:0,earned:0});return true;
}
function acquire(g,code){
 if(!properties.includes(code)||ownershipBlock(g,code)||g.fields.some(f=>f.code===code)||!g.fields.every(qualifies)||g.cash<priceSite(g,code)+23000)return false;
 g.cash-=priceSite(g,code);g.fields.push(newField(code));g.active=code;return true;
}
function networkBusy(g,f,code,plane){
 return [f,g.fields.find(x=>x.code===code)].some(x=>x.planes.some(p=>p!==plane&&(p.service||(p.flight?.network&&p.flight.code))===(x===f?code:f.code)));
}
function quoteTrip(f,p,d,network,manual){
 const m=modelBy[p.model],ms=Math.round((45+d.mi*3.1*125/m.speed)*1000);
 const pay=Math.round(ms/60000*(municipal(f)?1050:750)*m.mult*(1+.1*(f.b.terminal-1))*(1+Math.min(.35,d.mi/1800))*(1+(network?.2:0)+(manual?.05:0)));
 return {...d,ms,pay,network,rate:Math.round(pay*3600000/ms)};
}
function offers(g,f,p,t,manual=true){
 const m=modelBy[p.model],fixed=[],regular=[],owned=new Map(g.fields.map(x=>[x.code,x]));
 for(const d of nearby(f.code)){
  if(d.mi>m.range)break;
  const other=owned.get(d.code);
  if(other){
   if(openField(other)&&other.b.run>=need(m)&&!networkBusy(g,f,d.code,p))fixed.push(quoteTrip(f,p,d,true,manual));
  }else regular.push(d);
 }
 if(!f.trips&&f.planes.length===1)return fixed.concat(regular.slice(0,3).map(d=>quoteTrip(f,p,d,false,manual)));
 const epoch=Math.floor(t/1800000),pool=regular.slice(0,3),rest=regular.slice(3);
 const short=rest.filter(d=>d.mi<=170),far=rest.filter(d=>d.mi>170);
 for(const group of [short,far])for(let i=0;i<Math.min(4,group.length);i++)pool.push(group[(epoch*7+i)%group.length]);
 return fixed.concat(pool.map(d=>quoteTrip(f,p,d,false,manual)));
}
function depart(g,f,p,code,t,manual=true){
 if(!p||p.flight||(p.service&&(manual||p.service!==code))||!openField(f))return false;
 const r=offers(g,f,p,t,manual).find(x=>x.code===code);
 if(!r)return false;
 p.flight={...r,start:t,end:t+r.ms,manual};return true;
}
function schedule(g,f,p,code,t){
 if(!p||p.service||!f.planes.includes(p)||!g.fields.some(x=>x.code===code&&x!==f))return false;
 if(!depart(g,f,p,code,t,false))return false;
 p.service=code;return true;
}
function credit(g,f,i,n){g.cash+=n;f.receipts[i]+=n}
function tickIncome(g,f,from,to){
 const due=(every)=>Math.floor(to/every)-Math.floor(from/every);
 if(f.b.tower){
  const n=due(180000);f.guests+=n;credit(g,f,1,n*2100*f.b.tower);
  if(f.b.fuel)credit(g,f,3,n*450*f.b.fuel);
 }
 if(f.b.cafe)credit(g,f,2,due(60000)*230*f.b.cafe);
}
function advance(g,t){
 if(t<=g.last)return;
 // Process simultaneous landings before dispatch so a network slot is never double booked.
 while(g.last<t){
  let at=Math.min(t,g.hqEnd||Infinity);
  for(const move of g.transfers)at=Math.min(at,move.end);
  for(const f of g.fields){
   if(f.job)at=Math.min(at,f.job.end);
   for(const p of f.planes)at=Math.min(at,p.flight?p.flight.end:p.service?p.ready+60000:f.auto?p.ready+waitMs(f):Infinity);
  }
  at=Math.max(g.last,at);
  if(g.hqEnd&&g.hqEnd<=at){g.hq++;g.hqEnd=0}
  if(g.transfers.length)g.transfers=g.transfers.filter(move=>{
   if(move.end>at)return true;
   move.plane.ready=at;
   g.fields.find(f=>f.code===move.to).planes.push(move.plane);
   return false;
  });
  for(const f of g.fields){
   tickIncome(g,f,g.last,at);
   if(f.job&&f.job.end<=at){f.b[f.job.k]++;f.job=null}
   for(const p of f.planes){
    const r=p.flight;if(!r||r.end>at)continue;
    credit(g,f,0,r.pay);p.earned+=r.pay;p.trips++;f.trips++;
    const v=f.visits[r.code]??={count:0,pay:0};v.count++;v.pay+=r.pay;
    p.ready=at;delete p.flight;
   }
  }
  for(const f of g.fields)for(const p of f.planes)if(p.service&&!p.flight&&p.ready+60000<=at){
   if(!depart(g,f,p,p.service,at,false))delete p.service;
  }else if(!p.service&&f.auto&&!p.flight&&p.ready+waitMs(f)<=at){
   const route=automaticRoute(g,f,p,at);
   if(!route||!depart(g,f,p,route.code,at,false))p.ready=at;
  }
  g.last=at;
 }
}
function ranked(g,f,p,t){
 const fresh=x=>!g.fields.some(a=>a.visits[x.code]);
 const compare={rate:(a,b)=>b.rate-a.rate,short:(a,b)=>a.ms-b.ms,pay:(a,b)=>b.pay-a.pay,fresh:(a,b)=>fresh(b)-fresh(a)||b.rate-a.rate,owned:(a,b)=>b.network-a.network||b.rate-a.rate};
 return offers(g,f,p,t).sort(compare[g.sort]);
}
