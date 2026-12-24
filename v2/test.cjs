// Run from repository root with node v2/test.cjs
const fs=require("fs"),vm=require("vm"),A=require("node:assert/strict"),{createCanvas,loadImage}=require("@napi-rs/canvas");
(async()=>{
 const html=fs.readFileSync("v2/index.html","utf8");
 const scripts=[...html.matchAll(/<script src="([^?"]+)/g)].map(m=>fs.readFileSync(m[1],"utf8")).join("\n");
 const sprites={};
 for(const id of ["aircraft","facilities","landscape"])sprites[id]=await loadImage("assets/overhead-"+id+".webp");
 const elements={},events={},storage=new Map([["pixelport-v01","classic"]]);
 for(const [,id] of html.matchAll(/id="([^"]+)"/g))elements[id]={style:{},scrollTop:0,querySelectorAll:()=>[],matches:()=>false,showModal(){this.open=true},close(){this.open=false}};
 elements.scene=createCanvas(1536,720);
 const doc={getElementById:id=>elements[id],createElement:()=>createCanvas(1,1),addEventListener:(n,fn)=>events[n]=fn};
 let clock=Date.UTC(2026,11,23,18),frame;
 class D extends Date{static now(){return clock}}
 const env={console,A,Date:D,document:doc,window:{addEventListener(){}},events,sprites,confirm:()=>true,matchMedia:()=>({matches:false}),setTimeout(){},clearTimeout(){},setInterval(){},requestAnimationFrame(fn){frame=fn},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},step:n=>clock+=n,shot:n=>{frame(clock);if(process.env.SHOTS)fs.writeFileSync("/tmp/"+n+".png",elements.scene.toBuffer("image/png"))}};
 vm.runInNewContext(scripts+`
 Object.assign(ART,sprites,{revision:1});
 const act=act=>events.click({target:{closest:()=>({dataset:{act}})}});
 el("company").value="Test";el("site").value="PEA";el("color").value="#6afada";el("logo").value="★";
 el("setup").onsubmit({preventDefault(){}});
 A.equal(game.cash,25000);shot("empty");
 const base=field(game);
 for(const k of basics){
  act("build-"+k);A.equal(base.job.k,k);A(!build(game,base,"cafe",game.last));step(plans[k][3]*1000);refresh();
 }
 A.equal(game.cash,12000);A(!build(game,base,"run",game.last));
 act("buy-c172");A.equal(game.cash,2000);A.equal(view,"Flights");A(shown.length);shot("built");
 const dest=shown[0][1];act("fly-1-"+dest);const trip=base.planes[0].flight;A(trip.manual);
 step(5000);refresh();shot("flying");step(trip.ms-5000);refresh();
 A.equal(game.cash,2000+trip.pay);A.equal(base.visits[dest].count,1);refresh();A.equal(base.trips,1);
 for(const page of pages)show(page);
 save();A.equal(read(1).cash,game.cash);A.equal(localStorage.getItem("pixelport-v01"),"classic");
 console.log("PASS startup, cash protection, construction, dispatch, single payout, all pages and save isolation");
 for(let i=0;i<15;i++){
  const p=base.planes[0],route=ranked(game,base,p,game.last).find(r=>!base.visits[r.code])||ranked(game,base,p,game.last)[0];
  A(depart(game,base,p,route.code,game.last));step(p.flight.ms);refresh();
 }
 A(buy(game,base,modelBy.pa28,game.last));A(qualifies(base));
 game.cash+=200000;A(acquire(game,"OOA"));const second=field(game);
 A(!offers(game,base,base.planes[0],game.last).some(x=>x.code==="OOA"));
 for(const k of basics){A(build(game,second,k,game.last));step(plans[k][3]*1000);refresh()}
 A(buy(game,second,modelBy.c172,game.last));
 const p2=second.planes[0];A(depart(game,second,p2,"PEA",game.last));A(p2.flight.network);
 A(!depart(game,base,base.planes[0],"OOA",game.last));
 A.equal(p2.flight.pay,quoteTrip(second,p2,{mi:p2.flight.mi},true,true).pay);
 console.log("PASS site purchase, closed field restrictions, owned bonus and bidirectional route cap");
 A(build(game,base,"tower",game.last));A(build(game,second,"cafe",game.last));
 const clocks=[{dataset:{job:"PEA"}},{dataset:{job:"OOA"}}];
 const originalQuery=el("body").querySelectorAll;
 el("body").querySelectorAll=q=>q==="[data-job]"?clocks:[];
 show("Network");
 A(el("body").innerHTML.includes("2 of 2 ready"));
 A(el("body").innerHTML.includes("0 of 1 ready"));
 A.equal(clocks[0].textContent,"1:15");A.equal(clocks[1].textContent,"0:45");
 step(1000);refresh();A.equal(clocks[0].textContent,"1:14");
 step(74000);refresh();A(!el("body").innerHTML.includes("data-job="));
 A.equal(el("body").innerHTML.split("No construction").length,3);
 step(100000);refresh();A(el("body").innerHTML.includes("1 of 1 ready"));
 A.equal(game.active,"OOA");el("body").querySelectorAll=originalQuery;
 console.log("PASS Network tracks both countdowns, completion and ready counts without switching");
 const copy=JSON.parse(JSON.stringify(game)),end=game.last+86400000;
 advance(game,end);while(copy.last<end)advance(copy,Math.min(copy.last+13000,end));
 A.deepEqual(game,copy);A(base.receipts[1]>0&&second.receipts[2]>0);
 const snapshot=JSON.stringify(game);advance(game,end);A.equal(JSON.stringify(game),snapshot);
 advance(game,end+180*86400000);A(Number.isFinite(game.cash));A(game.cash>copy.cash);
 console.log("PASS online vs offline equality over 24 hours and 180-day catch-up");
 game.active="PEA";for(const k of Object.keys(base.b))base.b[k]=3;
 for(const id of ["c182","bonanza","baron","c208"])A(buy(game,base,modelBy[id],game.last));
 A(!buy(game,base,modelBy.c172,game.last));
 for(const p of base.planes)delete p.flight;
 shot("full");A.equal(capacity(base),6);
 console.log("PASS complete local field and six occupied stands");
 const legacy=company("Legacy","PEA","#6afada","★",0),airport=field(legacy);
 delete airport.b.fuel;delete airport.strategy;airport.receipts.pop();
 upgradeLocal(legacy);upgradeLocal(legacy);
 A.equal(airport.strategy,"rate");A.equal(airport.receipts[3],0);A.equal(airport.b.fuel,0);
 for(const k of basics)airport.b[k]=3;
 legacy.cash=500000;
 for(const id of ["cub","twinotter"])A(buy(legacy,airport,modelBy[id],0));
 A(!build(legacy,airport,"fuel",0));airport.b.tower=1;A(build(legacy,airport,"fuel",0));
 advance(legacy,180000);A.equal(airport.receipts[3],450);advance(legacy,180000);A.equal(airport.receipts[3],450);
 const jet=airport.planes[1],other=newField("TNU");legacy.fields.push(other);
 for(const k of basics)other.b[k]=3;
 airport.strategy="owned";A.equal(automaticRoute(legacy,airport,jet,180000).code,"TNU");
 airport.strategy="short";const fast=automaticRoute(legacy,airport,jet,180000);
 A.equal(fast.ms,Math.min(...offers(legacy,airport,jet,180000,false).map(r=>r.ms)));
 airport.strategy="fresh";other.visits[fast.code]={count:1,pay:100};
 A.notEqual(automaticRoute(legacy,airport,jet,180000).code,fast.code);
 const snapshot2=JSON.parse(JSON.stringify(legacy));advance(legacy,86400000);
 while(snapshot2.last<legacy.last)advance(snapshot2,Math.min(legacy.last,snapshot2.last+37000));
 A.deepEqual(snapshot2,legacy);A.equal(airport.receipts[3],480*450);
 console.log("PASS legacy migration, new models, fuel fees, independent strategies and 24h offline equality");
 A.equal(new Set(sites).size,12);
 game=company("Market","PEA","#123456","★",Date.now());slot=2;field(game).b={...base.b};field(game).trips=15;field(game).visits=base.visits;field(game).planes=base.planes;game.cash=1e6;show("Network");act("go-Market");A.equal(view,"Market");const sale=saleSite(game);A(el("body").innerHTML.includes("acquire-"+sale+"-55250"));act("acquire-"+sale+"-65000");A.equal(game.fields.length,1);act("acquire-"+sale+"-55250");A.equal(game.active,sale);A.equal(view,"Airport");
 for(const code of sites){
  const start=company("Start",code,"#ffffff","★",0),home=field(start);
  A(airportBy[code].tz);A(nearby(code).filter(x=>x.mi<=650).length>=5);
  A(!acquire(start,"DSM"));A(!acquire(start,code));
 }
 const empire=company("Pilot","PEA","#ffffff","★",86400000);
 function setupSite(f){
  for(const k of basics)f.b[k]=3;
  f.visits=Object.fromEntries(nearby(f.code).slice(0,5).map(x=>[x.code,{count:3,pay:100}]));
  f.trips=15;empire.cash=1e8;
  for(let i=0;i<6;i++)A(buy(empire,f,modelBy.c172,empire.last));
 }
 setupSite(field(empire));const special=saleSite(empire);
 A.equal(priceSite(empire,special),55250);
 A.equal(priceSite(empire,"TNU"),65000);
 empire.cash=78249;A(!acquire(empire,special));empire.cash++;
 A(acquire(empire,special));A.equal(empire.cash,23000);A(!openField(field(empire)));
 A(!acquire(empire,"OOA"));setupSite(field(empire));
 const third=sites.find(id=>!empire.fields.some(f=>f.code===id));
 A(!acquire(empire,third));const funds=empire.cash;
 A(expandHQ(empire,empire.last));A(!expandHQ(empire,empire.last));
 A.equal(empire.cash,funds-hqCost);A(!acquire(empire,third));
 advance(empire,empire.last+hqTime);A.equal(empire.hq,2);
 A(acquire(empire,third));setupSite(field(empire));
 const fourth=sites.find(id=>!empire.fields.some(f=>f.code===id));
 A(!acquire(empire,fourth));empire.hq=10;A(!acquire(empire,fourth));
 A(ownershipBlock(empire,fourth).includes("Regional limit"));
 console.log("PASS timed HQ, single charge and hard three-site cap even at HQ level ten");
 const movingGame=company("Moving","PEA","#123456","★",Date.now());
 const origin=field(movingGame),target=newField("TNU");
 movingGame.fields.push(target);movingGame.cash=1000000;
 for(const a of movingGame.fields)for(const k of basics)a.b[k]=a===origin?3:1;
 for(const m of ["c172","c182","pa28"])A(buy(movingGame,origin,modelBy[m],movingGame.last));
 A(buy(movingGame,target,modelBy.c172,movingGame.last));
 A(!transfer(movingGame,origin,origin.planes[1],"TNU",movingGame.last));
 const cargo=origin.planes[0];cargo.trips=55;cargo.earned=45708;
 game=movingGame;slot=2;game.revision=read(2).revision;
 show("Fleet");act("go-Transfers");act("move-"+cargo.id);act("send-"+cargo.id+"-TNU");
 A.equal(game.transfers.length,1);A.equal(occupied(game,target),2);
 A(!buy(game,target,modelBy.c172,game.last));
 A(!transfer(game,origin,origin.planes.at(-1),"TNU",game.last));
 const reloaded=read(2),when=game.transfers[0].end;
 advance(reloaded,when);advance(game,when);A.deepEqual(game,reloaded);
 A.equal(target.planes.at(-1).earned,45708);A.equal(target.planes.at(-1).trips,55);
 A.equal(game.transfers.length,0);A.equal(target.trips,0);
 console.log("PASS transfer UI, runway, hangar, reserved stand, offline arrival and career preservation");
 // Simulate a save from 2.0.2 before the cap. All original properties must stay intact.
 for(const code of sites.filter(c=>!empire.fields.some(a=>a.code===c))){
  empire.fields.push(newField(code));empire.active=code;setupSite(field(empire));
 }
 delete empire.hq;delete empire.hqEnd;delete empire.transfers;
 upgradeLocal(empire);upgradeLocal(empire);A.equal(empire.hq,5);
 A.equal(empire.fields.length,12);
 for(const f of empire.fields)A.equal(offers(empire,f,f.planes[0],empire.last).filter(x=>x.network).length,11);
 const live=JSON.parse(JSON.stringify(empire)),until=empire.last+86400000;
 advance(empire,until);while(live.last<until)advance(live,Math.min(until,live.last+60000));
 A.deepEqual(live,empire);
 game=empire;slot=3;show("Network");A(el("body").innerHTML.includes("12 / 17 owned"));
 show("Market");A(el("body").innerHTML.includes("Municipal"));
 save();A.equal(read(3).fields.length,12);
 A.equal(localStorage.getItem("pixelport-v01"), "classic");
 console.log("PASS 12 sites, acquisition reserve, discount, 132 directed links, 72 planes, offline parity and save reload");
{
 A(expandHQ(empire,empire.last));advance(empire,empire.last+600000);A.equal(empire.hq,6);
 game=company("Scheduled","PEA","#123456","★",Date.now());game.cash=1e8;game.revision=read(3).revision;
 const schedOrigin=field(game);setupSite(schedOrigin);A(!acquire(game,"AMW"));A(acquire(game,"OOA"));
 const otherField=field(game);setupSite(otherField);schedOrigin.auto=otherField.auto=false;
 const pilot=otherField.planes[0];show("Flights");act("go-Schedules");act("schedule-"+pilot.id+"-PEA");A.equal(pilot.service,"PEA");
 const landed=pilot.flight.end;advance(game,landed);
 A(!schedule(game,schedOrigin,schedOrigin.planes[0],"OOA",landed));A(!pilot.flight);
 advance(game,landed+60000);A(pilot.flight);save();
 const snapshot=read(3);A.equal(field(snapshot).planes[0].service,"PEA");
 for(let i=0;i<24;i++)advance(game,game.last+3600000);
 advance(snapshot,snapshot.last+86400000);A.equal(JSON.stringify(game)===JSON.stringify(snapshot),true);A(pilot.trips>100);
 act("stop-"+pilot.id);A(!pilot.service);
 A(expandHQ(game,game.last));advance(game,game.last+120000);
 A(acquire(game,"AMW"));const town=field(game);A(!openField(town));setupSite(town);
 A(expandHQ(game,game.last));advance(game,game.last+600000);A.equal(game.hq,3);
 for(const k of basics){A(build(game,town,k,game.last));advance(game,town.job.end)}
 A.equal(capacity(town),8);A(buy(game,town,modelBy.kingair,game.last));A(buy(game,town,modelBy.dc3,game.last));
 A(!schedule(game,town,town.planes[6],"PEA",game.last));
 step(100);shot("municipal");A(acquire(game,"FOD"));setupSite(field(game));A(!acquire(game,"BRL"));
 save();A.equal(read(3).active,"FOD");
 console.log("PASS scheduled link lock, 24h offline parity, stop, HQ expansion, municipal fleet, rendering, save and tier cap");
}
 `,env);
})().catch(e=>{console.error(e);process.exit(1)});
