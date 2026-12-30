const {createCanvas}=require('@napi-rs/canvas'),fs=require('fs'),vm=require('vm'),assert=require('assert');
const elements={};const mk=id=>({id,hidden:false,textContent:'',innerHTML:'',value:'',dataset:{},listeners:{},scrollTop:0,attrs:{},classList:{add(){},remove(){},toggle(){}},addEventListener(e,fn){this.listeners[e]=fn},setAttribute(k,v){this.attrs[k]=v},matches(){return false}});
for(const [,id] of fs.readFileSync('index.html','utf8').matchAll(/id="([^"]+)"/g))elements[id]=mk(id);
elements.world=createCanvas(768,360);elements.world.addEventListener=()=>{};let clock=Date.UTC(2026,11,19,18);
const FakeDate=class extends Date{constructor(...args){super(...(args.length?args:[clock]))}static now(){return clock}};
const local=new Map();let code=['data.js','destinations.js','aviation.js','economy.js','engine.js','service.js','traffic.js','partners.js','careers.js','art-assets.js','evolution.js','airport-art.js','slots.js','app.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
const A=assert;
A.equal($("welcome").hidden,false);
$("startButton").onclick();A.equal(s.home,"PEA");A.equal(tab,"board");A.equal($("readyCount").textContent,"1");A.equal($("visitorBadge").textContent,"Visitors 0/1");
$("visitorBadge").onclick();A.equal(tab,"traffic");A($("panelBody").innerHTML.includes("Next arrival window"));
const start=Date.now();move(start+20000);tick();A.equal($("visitorBadge").textContent,"Visitors 1/1");A.equal($("readyCount").textContent,"1");A($("panelBody").innerHTML.includes("Arriving"));
let fee=s.traffic.active[0].pay,due=s.traffic.active[0].due;move(due);tick();A.equal(s.credits,50+fee);A.equal($("visitorBadge").textContent,"Visitors 0/1");A($("toast").textContent.includes("Visitor services"));A($("panelBody").innerHTML.includes("Lifetime visitor revenue"));
setTab("board");let dest=options(s,s.planes[0],Date.now())[0].code;const btn={dataset:{dispatch:dest},disabled:false};$("panelBody").listeners.click({target:{closest:()=>btn}});A.equal(s.planes[0].phase,"flying");A.equal($("readyCount").textContent,"0");
persist();A.equal(JSON.parse(localStorage.getItem(SAVE_KEY)).traffic.earned,fee);
// New income and dispatch controls.
setTab("board");A($("panelBody").innerHTML.includes("No aircraft ready"));A($("panelBody").innerHTML.includes("Sort opportunities"));
$("panelBody").listeners.change({target:{id:"boardSort",value:"rate"}});A.equal(boardSort,"rate");
s.credits=100000;setTab("build");buildView="business";renderPanel();A($( "panelBody").innerHTML.includes("Passenger parking"));A($( "panelBody").innerHTML.includes("Rental hangars"));$("panelBody").listeners.click({target:{closest:()=>({dataset:{buildDetails:"parking"},disabled:false})}});A($( "panelBody").innerHTML.includes("Pays back"));
$("panelBody").listeners.click({target:{closest:()=>({dataset:{build:"parking"},disabled:false})}});
A(s.jobs.some(j=>j.id==="parking"));const parkingDue=s.jobs.find(j=>j.id==="parking").end;move(parkingDue+HOUR_MS);tick();A.equal(s.build.parking,1);A(facilityEarned(s)>=65);
$("rate").onclick();A.equal(tab,"income");A($( "panelBody").innerHTML.includes("Income sources"));A($( "panelBody").innerHTML.includes("Airport businesses"));A($( "panelBody").innerHTML.includes("Daily earnings"));
setTab("passport");passportTab="visited";renderPanel();A($( "panelBody").innerHTML.includes("Sort visited airports"));A($( "panelBody").innerHTML.includes("AC/min"));$("panelBody").listeners.change({target:{id:"passportSort",value:"count"}});A.equal(passportSort,"count");
persist();A.equal(JSON.parse(localStorage.getItem(SAVE_KEY)).facilities.earned.parking,s.facilities.earned.parking);
console.log("PASS 0.2.2 UI: route decision labels/sort, business construction/payback, income report, Passport sorting, save");

// Full-screen navigation and regional purchase.
setTab("airport");A($("panel").hidden);A($("nav").hidden);$("menuToggle").onclick();A(!$("nav").hidden);A(!$("navBackdrop").hidden);$("nav").listeners.click({target:{closest:()=>({dataset:{tab:"fleet"}})}});A.equal(tab,"fleet");A($("nav").hidden);A(!$("panel").hidden);fleetTab="market";marketFilter="regional";renderPanel();A($("panelBody").innerHTML.includes("King Air 350"));A($("panelBody").innerHTML.includes("Airbus A220-100"));A(!$("panelBody").innerHTML.includes('data-buy="c172"'));
Object.assign(s.build,{run:4,terminal:2});s.credits=1000000;renderPanel();
$("panelBody").listeners.click({target:{closest:()=>({dataset:{buy:"kingair",edition:"false"},disabled:false})}});A(s.owned.kingair);
$("panelBody").listeners.change({target:{id:"marketFilter",value:"jet"}});A.equal(marketFilter,"jet");A($( "panelBody").innerHTML.includes('data-buy="erj145"'));A(!$( "panelBody").innerHTML.includes('data-buy="kingair"'));
fleetTab="special";renderPanel();A($( "panelBody").innerHTML.includes("Five limited liveries"));A(( $("panelBody").innerHTML.match(/data-buy=/g)||[]).length===5);
setTab("collection");A($( "panelBody").innerHTML.includes("/73"));$("panelBody").listeners.change({target:{id:"collectionFilter",value:"regional"}});A($( "panelBody").innerHTML.includes("Saab 340"));A(!$( "panelBody").innerHTML.includes("Cessna 172"));
setTab("passport");passportTab="achievements";renderPanel();A($( "panelBody").innerHTML.includes("Regional collection"));
console.log("PASS 0.3.0 interface: portrait dashboard and links, regional market, purchase, categories, second rotating special, Collection and achievements");

// 0.3.1 ready-first Flights: use actual owned planes and exercise navigation, selection, and dispatch.
s.credits=1e8;
A(buy(s,"c172",false,Date.now()));
A(buy(s,"pa28",false,Date.now()));
const originalFleetOrder=s.planes.map(p=>p.id);
const first=s.planes[0],second=s.planes[1],third=s.planes[2];
s.planes.forEach(p=>{p.phase="flying";p.due=Date.now()+HOUR_MS;p.dest="DSM";p.pay=100;p.started=Date.now()});
second.phase="ready";third.phase="ready";second.due=third.due=Date.now()+600000;
selection=first.id;setTab("airport");
$("nav").listeners.click({target:{closest:()=>({dataset:{tab:"board"}})}});
A.equal(selection,second.id);
let picker=$("panelBody").innerHTML;
A(picker.includes("AC/hr")); A(picker.includes("Fly +5%"));
A(picker.indexOf('id="plane-'+second.id+'"')<picker.indexOf('id="plane-'+third.id+'"'));
A(!picker.includes('id="plane-'+first.id+'"'));
A.deepEqual(s.planes.map(p=>p.id),originalFleetOrder);
$("panelBody").listeners.click({target:{closest:()=>({dataset:{expand:String(second.id)}})}});
A($("panelBody").innerHTML.includes("Best rate"));A($("panelBody").innerHTML.includes("data-pick"));
setTab("fleet");$("panelBody").listeners.click({target:{closest:()=>({dataset:{choosePlane:String(first.id)},disabled:false})}});
A.equal(tab,"board");A.equal(selection,first.id);
setTab("board");A.equal(selection,second.id);
let readyDest=options(s,second,Date.now())[0].code;
$("panelBody").listeners.click({target:{closest:()=>({dataset:{dispatch:readyDest},disabled:false})}});
A.equal(second.phase,"flying");A.equal(selection,third.id);
third.phase="flying";third.dest="DSM";third.pay=100;third.started=Date.now();third.due=Date.now()+HOUR_MS;
setTab("board");A.equal(selection,third.id);
A($("panelBody").innerHTML.includes("No aircraft ready"));
console.log("PASS 0.3.1: ready first, default ready selection, stable ordering, explicit flying selection, dispatch cycle, all flying");

// Combined update UI: create and assign two groups, scope dispatch, then explore world map.
const click=d=>$("panelBody").listeners.click({target:{closest:()=>({dataset:d,disabled:false})}});
const change=(id,value)=>$("panelBody").listeners.change({target:{id,value}});
s.planes.forEach(p=>{p.phase="ready";p.due=Date.now()+600000});
setTab("fleet");click({fleetTab:"groups"});
A($("panelBody").innerHTML.includes("Create fleet group"));
newGroupDraft="Regional <explorers>";click({createGroup:""});
A.equal(s.groups.length,1);const g1=s.groups[0].id;A($("panelBody").innerHTML.includes("Regional &lt;explorers&gt;"));
change("groupStrategy","explore");A.equal(s.groups[0].strategy,"explore");
change("groupType","regional");click({groupMove:""});A(s.planes.filter(p=>modelFor(p).tier).every(p=>p.groupId===g1));A(s.planes.filter(p=>!modelFor(p).tier).every(p=>!p.groupId));
newGroupDraft="Earning wing";click({createGroup:""});A.equal(s.groups.length,2);const g2=s.groups[1].id;
change("groupStrategy","income");change("groupMemberFilter","ungrouped");click({groupMove:""});A(s.planes.filter(p=>!modelFor(p).tier).every(p=>p.groupId===g2));
change("groupMemberFilter","all");change("groupAssign-"+s.planes[0].id,g1);A.equal(s.planes[0].groupId,g1);
const expectedReady=s.planes.filter(p=>p.groupId===g1&&p.phase==="ready").length;
click({dispatchGroup:g1});A.equal(tab,"board");A.equal(flightView,"batch");A.equal(batchScope,g1);A($("panelBody").innerHTML.includes("Dispatch "+expectedReady+" ready aircraft"));
A($("panelBody").innerHTML.includes("Estimated arrival earnings"));click({bulkDispatch:""});A(s.planes.filter(p=>p.groupId===g1).every(p=>p.phase==="flying"&&!p.manual));A(s.planes.filter(p=>p.groupId===g2).every(p=>p.phase==="ready"));
change("batchScope","all");change("batchStrategy","rate");click({bulkDispatch:""});A(s.planes.every(p=>p.phase==="flying"&&!p.manual));A($("panelBody").innerHTML.includes("No aircraft in this selection are ready"));
click({flightView:"individual"});change("boardFilter","reachable");A(!$("panelBody").innerHTML.includes("Out of range"));change("boardFilter","all");
setTab("passport");click({pass:"map"});A($("panelBody").innerHTML.includes("Interactive map of Pixelport airports"));A($("panelBody").innerHTML.includes('data-map-airport="PEA"'));
change("mapRegion","Europe");A(!$("panelBody").innerHTML.includes('data-map-airport="PEA"'));A($("panelBody").innerHTML.includes('data-map-airport="LHR"'));
change("mapCountry","GB");A($("panelBody").innerHTML.includes('data-map-airport="LHR"'));A(!$("panelBody").innerHTML.includes('data-map-airport="CDG"'));
change("mapAirport","LHR");A($("panelBody").innerHTML.includes("London Heathrow"));
click({pass:"countries"});A($("panelBody").innerHTML.includes("United Kingdom"));click({passCountry:"US"});A.equal(mapCountry,"US");A.equal(passportTab,"map");A($("panelBody").innerHTML.includes('data-map-airport="PEA"'));
change("mapStatus","visited");A(!$("panelBody").innerHTML.includes('data-map-airport="LHR"'));
setTab("fleet");fleetTab="groups";renderPanel();change("groupEdit",g1);let oldRunning=s.planes[0].due;click({deleteGroup:""});A(!s.groups.some(g=>g.id===g1));A.equal(s.planes[0].due,oldRunning);A.equal(s.planes[0].phase,"flying");
persist();const saved040=JSON.parse(localStorage.getItem(SAVE_KEY));A.equal(saved040.groups.length,1);A.equal(saved040.groups[0].id,g2);
console.log("PASS 0.4.0 interface: groups CRUD/type assignment/individual assignment, group and all-fleet batch preview/dispatch, reachability filters, interactive map and country drill-down, saved group preferences");
// 0.4.1: global and group controls, a real holding queue, and separate income report.
s=initial("PEA",Date.now());s.credits=1e9;s.traffic.nextArrival=Date.now()+2*DAY_MS;
setTab("board");click({flightView:"batch"});click({autoToggle:""});A.equal(s.operations.autoDispatch,false);A($("panelBody").innerHTML.includes("Manual departures only"));
for(let i=0;i<5;i++)A(buy(s,"c172",false,Date.now()));
const waitingPlane=s.planes.at(-1),started=Date.now();clearHolding(waitingPlane);
Object.assign(waitingPlane,{phase:"flying",started,due:started+120000,dest:"DSM",pay:105,manual:true});
move(started+120000);tick();A.equal(waitingPlane.holdReason,"arrival");
$("fleetBadge").onclick();A.equal(tab,"board");A.equal(flightView,"queue");A($("panelBody").innerHTML.includes("Circling"));A($("panelBody").innerHTML.includes("Pending arrival: 105 AC"));A($("fleetBadge").textContent.includes("1 Q"));
move(started+120000+HOUR_MS);tick();A(holdingEarned(s)>0);
setTab("income");A($("panelBody").innerHTML.includes("Holding aircraft"));A(!$("panelBody").innerHTML.includes("NaN"));
setTab("fleet");click({fleetTab:"groups"});newGroupDraft="Manual fleet";click({createGroup:""});change("groupAuto","off");A.equal(s.groups[0].autoDispatch,false);
setTab("settings");A($("panelBody").innerHTML.includes("Auto dispatch"));A($("panelBody").innerHTML.includes("0.7.3"));
const oldMotion=reducedGroundMotion;click({groundMotion:""});A.equal(reducedGroundMotion,!oldMotion);click({groundMotion:""});A.equal(reducedGroundMotion,oldMotion);
setTab("board",s.planes[0].id);const firstRoute=options(s,s.planes[0],Date.now())[0];click({dispatch:firstRoute.code});A.equal(waitingPlane.phase,"ready");A.equal(s.flights,1);A.equal(groundStatus(s).queued,0);
setTab("board");click({flightView:"queue"});A($("panelBody").innerHTML.includes("No aircraft waiting"));
click({upgradeApron:""});A.equal(tab,"build");A($("panelBody").innerHTML.includes("Owned stands: 5"));A($("panelBody").innerHTML.includes("Next: 8 stands"));
setTab("settings");click({autoToggle:""});A(s.operations.autoDispatch);persist();A(JSON.parse(localStorage.getItem(SAVE_KEY)).operations.autoDispatch);
console.log("PASS 0.4.1 interface: global and per-group switches, visible queue, circling income report, release on dispatch, capacity upgrade preview and persistence");
setTab("build");click({buildDetails:"terminal"});click({preview:"terminal"});A($("panelBody").innerHTML.includes("Next · Level 2"));A($("panelBody").innerHTML.includes("data:image/png"));click({preview:"terminal"});A.equal(previewId,"");
const priorBuild=JSON.stringify(s.build);
for(const b of BUILDINGS)if(b.max>0&&!b.host){const pair=previewPair(s.build,b.id);A.equal(pair.length,2);A.notEqual(pair[0],pair[1])}
A.equal(JSON.stringify(s.build),priorBuild);
console.log("PASS 0.4.2 upgrade previews for all 16 facilities and unchanged levels");
setTab("fleet");click({fleetTab:"market"});click({aviation:""});A.equal(marketFilter,"aviation");A.equal(($("panelBody").innerHTML.match(/data-buy=/g)||[]).length,16);
change("marketFilter","classic");A.equal(($("panelBody").innerHTML.match(/data-buy=/g)||[]).length,12);
setTab("collection");change("collectionFilter","aviation");A($("panelBody").innerHTML.includes("Kawasaki C-2"));
change("collectionFilter","cat:Cargo");A($("panelBody").innerHTML.includes("BelugaXL"));A(!$("panelBody").innerHTML.includes("Tucano"));
click({museum:""});A($("panelBody").innerHTML.includes("Museum admissions"));A.equal(collectionView,"museum");click({collectionView:"catalog"});change("collectionFilter","cat:Historical");A($("panelBody").innerHTML.includes("Tiger Moth"));
collectionQuery="mustang";renderPanel();A(!$("panelBody").innerHTML.includes("Tiger Moth"));A($("panelBody").innerHTML.includes("P-51"));
click({airClear:""});A($("panelBody").innerHTML.includes("Tiger Moth"));
console.log("PASS 0.5 market, museum, collection, search and filtering");
// Exercise a pre-update slot, all three airports, cancellation and independent offline income.
localStorage.removeItem(SAVE_KEY+"-pre056");
s=initial("PEA",Date.now());s.credits=7654321;s.planes[0].due=Date.now()+900000;delete s.study;
const original=JSON.stringify(s);localStorage.setItem(SAVE_KEY,original);s=load();advance(s,Date.now());persist();
A.equal(localStorage.getItem(SAVE_KEY+"-pre056"),original);
setTab("settings");A($("panelBody").innerHTML.includes("Airport saves"));click({slot:"2"});A.equal(pendingSlot,2);A.equal(homePick,"PEA");
$("cancelAirport").onclick();A.equal(currentSlot,1);A.equal(s.credits,7654321);
click({slot:"2"});$("startButton").onclick();A.equal(currentSlot,2);A.equal(s.credits,50);A.equal(s.home,"PEA");
setAirportAuto(s,false,Date.now());s.build.parking=1;persist();setTab("settings");click({slot:"3"});homePick="ORD";$("startButton").onclick();A.equal(s.home,"ORD");A.equal(currentSlot,3);A.equal(rememberedSlot(),3);
move(Date.now()+DAY_MS);setTab("settings");click({slot:"2"});A.equal(currentSlot,2);A(!s.operations.autoDispatch);A.equal(s.flights,0);A(s.traffic.earned>0);A(facilityEarned(s)>0);A.equal(s.study.active,0);
setTab("income");click({stats:""});A($("panelBody").innerHTML.includes("Actual income mix"));A(!$("panelBody").innerHTML.includes("NaN"));
click({settings:""});click({slot:"1"});A.equal(currentSlot,1);A(s.credits>7654321);A(s.flights>0);A.equal(s.build.parking,0);A.equal(localStorage.getItem(SAVE_KEY+"-pre056"),original);
A.equal(slotData(3).home,"ORD");A.equal(slotData(2).home,"PEA");A.equal(load().credits,s.credits);
move(Date.now()+1000);tick();A.equal(s.study.active,1000);
console.log("PASS migration, original backup, creation, cancellation, 3 independent slots, 24h offline progress, active time and statistics");
console.log("PASS application UI: welcome, visitor badge/panel, automatic fee toast, owned dispatch and save");
// Flight Board regression: exercise rendered row actions on a large fleet.
s=initial("PEA",Date.now());s.build.regional=2;
s.planes=Array.from({length:120},(_,i)=>({...s.planes[0],id:i+1,model:i%2?"c172":"a220",readySince:Date.now()-i*1000}));
s.nextId=121;
setTab("airport");setTab("board");change("boardSort","fresh");
A.equal(visiblePlan.length,120);A.equal(visiblePlan[0].id,120);
const routes=planBoard(Date.now());
const available=new Set(routes.flatMap(x=>x.rows.filter(r=>r.fresh).map(r=>r.a.code)));
A.equal(new Set(routes.filter(x=>x.choice.fresh).map(x=>x.choice.a.code)).size,available.size);
const target=routes.find(x=>x.rows.length>1),other=target.rows.find(r=>r!==target.choice);
click({expand:String(target.p.id)});A($("panelBody").innerHTML.includes(other.a.city));
click({pick:String(target.p.id),code:other.a.code});renderPanel(true);
A.equal(visiblePlan.find(x=>x.id===target.p.id).code,other.a.code);
click({dispatch:other.a.code,plane:String(target.p.id)});A(target.p.manual);A.equal(target.p.pay,other.q.pay);
const preview=visiblePlan.map(x=>({...x}));
click({sendAll:""});A.equal(visiblePlan.length,0);
for(const x of preview){
 const p=s.planes.find(y=>y.id===x.id);
 A.equal(p.dest,x.code);A(!p.manual);A.equal(p.pay,quote(s,p,options(s,p,Date.now()).find(a=>a.code===x.code),false).pay);
}
click({flightView:"airborne"});A($("panelBody").innerHTML.includes("plane-120"));
click({flightView:"contracts"});A($("panelBody").innerHTML.includes("Route Office"));
click({closeBoard:""});A.equal(tab,"airport");
s=initial("PEA",Date.now());setTab("board");boardPeriod--;click({sendAll:""});A.equal(s.planes[0].phase,"ready");
console.log("PASS 0.6.0: 120 aircraft, idle order, distinct exploration, route selection, manual bonus, standard bulk pay, tabs, stale board guard");
s=initial("PEA",Date.now());s.credits=1e10;s.flights=350;Object.assign(s.build,{run:8,commercial:1,freight:1,certification:1,jetmaint:2});
setTab("build");change("buildView","commercial");A(!$("panelBody").innerHTML.includes('id="build-certification"'));A($("panelBody").innerHTML.includes("Construction office"));change("buildStatus","all");A($("panelBody").innerHTML.includes("Commercial certification"));
setTab("fleet");click({commercial:""});A($("panelBody").innerHTML.includes("Boeing 737-800BCF"));A($("panelBody").innerHTML.includes("Delivery 15:00"));
click({buy:"a223",edition:"false"});A.equal(s.planes.at(-1).phase,"delivering");click({fleetTab:"owned"});A($("panelBody").innerHTML.includes("Aircraft on order"));
setTab("board",s.planes.at(-1).id);A.equal(flightView,"queue");A($("panelBody").innerHTML.includes("Aircraft on order"));
const arrival=s.planes.at(-1).due;move(arrival);tick();A.equal(s.planes.at(-1).phase,"ready");
console.log("PASS 0.6.3 UI certification, market, delivery timeline and successful delivery");
s=initial("PEA",Date.now());s.credits=1e10;s.build.routeoffice=1;s.operations.autoDispatch=false;s.visits.DSM={count:15,earned:0,first:Date.now()};
setTab("board",null,"contracts");A($("panelBody").innerHTML.includes("Accept contract"));click({serviceMode:"schedule"});A($("panelBody").innerHTML.includes("Start schedule"));click({startSchedule:"1",code:"DSM"});A(s.planes[0].service);A($("panelBody").innerHTML.includes("Stop service"));click({stopSchedule:"1"});A(!s.planes[0].service);
move(s.planes[0].due);tick();click({serviceMode:"contract"});const co=contractOffers(s,s.planes[0],Date.now())[0];A(co);click({acceptContract:"1",offer:co.id});A(s.planes[0].service);A($("panelBody").innerHTML.includes("Cancel ·"));click({cancelContract:"1"});A(!s.planes[0].service);
setTab("fleet");click({international:""});A($("panelBody").innerHTML.includes("Airbus A321XLR"));A($("panelBody").innerHTML.includes("Antonov An-124"));
console.log("PASS 0.6.4 UI contracts, schedules, cancellation and international aircraft market");
s=initial("PEA",Date.now());s.seed=42;s.credits=1e10;for(const b of BUILDINGS)s.build[b.id]=b.max;
setTab("traffic");click({trafficView:"partners"});A($("panelBody").innerHTML.includes("Airline proposals"));
const po=partnerOffers(s,Date.now()).find(x=>x.kind==="passenger");click({partnerSign:po.id});A.equal(s.partners.agreements.length,1);A($("panelBody").innerHTML.includes("Auto-renew off"));click({partnerAuto:po.airline});A(s.partners.agreements[0].auto);
setTab("income");A($("panelBody").innerHTML.includes("Including airline partnerships"));click({activity:""});A($("panelBody").innerHTML.includes("Passengers served"));setTab("build");change("buildView","commercial");A(!$("panelBody").innerHTML.includes('id="build-logistics"'));change("buildStatus","completed");A($("panelBody").innerHTML.includes("Logistics district"));
setTab("partners");click({partnerStop:po.airline});A.equal(s.partners.agreements.length,0);
console.log("PASS 0.6.5–0.6.6 UI airline offers, signing, renewal, ending, activity report and district construction");

// Construction Board: maxed facilities hidden, compact rows, sorting, active jobs, details and deep links.
s=initial("PEA",Date.now());s.credits=1e12;for(const b of BUILDINGS)s.build[b.id]=b.max;
Object.assign(s.build,{run:5,terminal:3,apron:2,parking:1,hotel:0});
setTab("airport");setTab("build");change("buildView","all");A.equal(buildStatus,"unfinished");
let html=$("panelBody").innerHTML;A(!html.includes('id="build-logistics"'));A(html.includes('id="build-terminal"'));A(!html.includes("Pays back"));
const checkSort=(sort,key,dir)=>{change("buildSort",sort);const rows=sortConstruction(constructionRows().filter(r=>!r.max&&!r.future&&!r.j)),v=rows.map(r=>r[key]);A(v.every((n,i)=>i===0||dir*(n-v[i-1])>=0));A.equal(localStorage.getItem("pixelport-build-sort"),sort)};
for(const [sort,key] of [["cost","cost"],["time","dur"],["level","l"]]){checkSort(sort,key,1);checkSort(sort+"-desc",key,-1)}
change("buildStatus","completed");A($("panelBody").innerHTML.includes('id="build-logistics"'));A(!$("panelBody").innerHTML.includes('id="build-terminal"'));
change("buildStatus","unfinished");click({buildDetails:"parking"});A($("panelBody").innerHTML.includes("Pays back"));click({buildDetails:"parking"});A(!$("panelBody").innerHTML.includes("Pays back"));
const prev=s.credits;click({build:"parking"});A(s.jobs.some(j=>j.id==="parking"));A(s.credits<prev);html=$("panelBody").innerHTML;A(html.indexOf('id="build-parking"')<html.indexOf('id="build-terminal"'));A(html.includes("Building"));
change("buildView","regional");A($("panelBody").innerHTML.includes('id="build-parking"')); // active jobs pinned across categories
s.build.parking=buildingBy.parking.max-1;const job=s.jobs.find(j=>j.id==="parking");job.level=buildingBy.parking.max;move(job.end);tick();change("buildView","all");A(!$("panelBody").innerHTML.includes('id="build-parking"'));
openConstructionFor("parking");A.equal(buildStatus,"completed");A($("panelBody").innerHTML.includes('id="build-parking"'));A.equal(buildDetailsId,"parking");
click({closeBoard:""});A.equal(tab,"airport");setTab("build");A.equal(buildStatus,"unfinished");A(!$("panelBody").innerHTML.includes('id="build-parking"'));
click({buildMilestones:""});A($("panelBody").innerHTML.includes("reputation points")||$("panelBody").innerHTML.includes("reputation"));click({buildMilestones:""});A(!buildMilestones);
console.log("PASS 0.6.6.1 Construction Board: hidden maxed, six sort directions, persistent sort, active projects pinned, details, purchases, completion, deep links and milestones");

s=initial("PEA",Date.now());s.operations.autoDispatch=false;s.credits=1e10;s.build.museum=1;s.build.apron=3;A(buy(s,"pa28",false,Date.now()));A(buy(s,"c172",false,Date.now()));
setTab("fleet");fleetTab="owned";renderPanel();click({career:"2",careerOrigin:"owned"});A.equal(tab,"career");A($("panelBody").innerHTML.includes("PP-00002"));careerNameDraft="Sky Scout";click({renamePlane:""});A.equal(s.planes.find(p=>p.id===2).nickname,"Sky Scout");
click({retirePlane:"2"});A.equal(s.careers.museum.length,1);A($("panelBody").innerHTML.includes("Restore to fleet"));click({careerBack:""});A.equal(collectionView,"museum");A($("panelBody").innerHTML.includes("Sky Scout"));click({career:"2",careerOrigin:"museum"});click({restorePlane:"2"});A(s.planes.some(p=>p.id===2));A.equal(s.careers.museum.length,0);click({careerBack:""});A.equal(fleetTab,"owned");
click({saleMode:""});click({salePick:"2"});click({salePick:"3"});click({sellBulk:""});A.equal(s.planes.length,1);A.equal(s.careers.archive.length,2);click({fleetTab:"archive"});A($("panelBody").innerHTML.includes("Sky Scout"));click({career:"2",careerOrigin:"archive"});A($("panelBody").innerHTML.includes("Sold for"));A(!$("panelBody").innerHTML.includes("data-restore-plane"));
s.flights=250;advance(s,Date.now());setTab("passport");click({pass:"achievements"});A($("panelBody").innerHTML.includes("Weekly flight log"));const oldCredits=s.credits;click({claimGoal:"trips250"});A.equal(s.credits,oldCredits+15000);click({claimGoal:"trips250"});A.equal(s.credits,oldCredits+15000);
s=initial("PEA",Date.now());s.operations.autoDispatch=false;s.credits=1e10;for(let i=0;i<45;i++)A(buy(s,"c172",false,Date.now()));setTab("fleet");fleetTab="owned";ownedFilter="all";ownedGroup="all";renderPanel();A.equal(($("panelBody").innerHTML.match(/data-career=/g)||[]).length,20);click({fleetPage:"1"});A($("panelBody").innerHTML.includes("Page 2 / 3"));change("fleetOrder","earned");A.equal(fleetPage,0);
persist();const serialized=JSON.parse(localStorage.getItem(slotKey(currentSlot)));A(validCareerSave(serialized));A.equal(serialized.planes.length,46);
console.log("PASS 0.6.7–0.6.8 careers UI, rename/retire/restore/sell, archive, reward once, 46-plane pagination, saved record");
s=initial("PEA",Date.now());s.credits=1e12;s.flights=5000;s.operations.autoDispatch=false;Object.assign(s.build,{run:8,commercial:3,freight:3,jetmaint:4,internationalcert:1,intlservices:2,apron:10,routeoffice:2});
setTab("build");change("buildView","global");A($("panelBody").innerHTML.includes("Global hub certification"));click({buildMilestones:""});A($("panelBody").innerHTML.includes("Road to a spaceport"));click({build:"globalcert"});A(s.jobs.some(j=>j.id==="globalcert"));move(s.jobs[0].end);tick();A.equal(s.build.globalcert,1);
setTab("fleet");click({globalMarket:""});A($("panelBody").innerHTML.includes("Airbus A380-800"));A($("panelBody").innerHTML.includes("Lockheed ER-2"));A(!$("panelBody").innerHTML.includes("Cessna 172 —"));s.build.widegate=1;renderPanel();click({buy:"b763",edition:"false"});A.equal(s.planes.at(-1).phase,"delivering");A.equal(s.planes.at(-1).model,"b763");persist();A.equal(JSON.parse(localStorage.getItem(SAVE_KEY)).build.globalcert,1);
console.log("PASS 0.7 global category, milestones, market, new model order, saved progression");
// 0.7.1: genuine prerequisite paths, separate income goals, compact market, no save mutation.
s=initial("PEA",Date.now());s.credits=100000;s.operations.autoDispatch=false;
const beforeGuide=JSON.stringify(s);const expansion=guideExpansion(s);A.equal(expansion.plan.steps[0].id,"run");A.equal(expansion.plan.steps[0].level,2);A.equal(JSON.stringify(s),beforeGuide);
const visitor=guideIncome(s,"visitors"),business=guideIncome(s,"business");A(visitor.gain>0);A(business.gain>0);A(visitor.plan.steps.length);A(business.plan.steps.length);
let pathState=JSON.parse(JSON.stringify(s));pathState.flights=8000;const plan=planTargets(pathState,[["globalcert",1]]);A(plan.steps.length>1);for(const step of plan.steps){A.equal(buildRequirement(pathState,buildingBy[step.id]),"",step.id);A.equal(step.level,(pathState.build[step.id]||0)+1);pathState.build[step.id]=step.level}A.equal(pathState.build.globalcert,1);A.equal(s.build.globalcert,0);
setTab("build");change("guideFocus","expansion");A($("panelBody").innerHTML.includes("What to build next"));A($("panelBody").innerHTML.includes('data-guide-build="run"'));click({guideBuild:"run"});A.equal(buildDetailsId,"run");A($("panelBody").innerHTML.includes("cbEffects"));click({build:"run"});A(s.jobs.some(j=>j.id==="run"));A($("panelBody").innerHTML.includes("In progress ·"));move(s.jobs[0].end);tick();A.equal(s.build.run,2);
change("guideFocus","visitors");A($("panelBody").innerHTML.includes("Best visitor income return"));change("guideFocus","business");A($("panelBody").innerHTML.includes("Best business base-income return"));change("guideFocus","aircraft");A($("panelBody").innerHTML.includes("Unlock "));
setTab("fleet");click({fleetTab:"market"});change("marketFilter","all");A(!$("panelBody").innerHTML.includes('data-global-market'));A($("panelBody").innerHTML.includes('Aircraft category'));A.equal(($("panelBody").innerHTML.match(/data-buy=/g)||[]).length,20);click({marketPage:"1"});A.equal(marketPage,1);
$("panelBody").listeners.keydown({target:{id:"marketSearch",value:"A380"},key:"Enter",preventDefault(){}});A.equal(marketPage,0);A.equal(($("panelBody").innerHTML.match(/data-buy=/g)||[]).length,1);A($("panelBody").innerHTML.includes("Airbus A380-800"));click({marketClear:""});A.equal(marketQuery,"");A.equal(($("panelBody").innerHTML.match(/data-buy=/g)||[]).length,20);
const late=initial("PEA",Date.now());for(const b of BUILDINGS)late.build[b.id]=b.max;late.build.aerospace=1;late.flights=8000;const prep=guideExpansion(late);A.equal(prep.plan.steps[0].id,"aerospace");A(buildRequirement(late,buildingBy.aerospace).includes("30 completed research flights"));
console.log("PASS 0.7.1 guide dependency chain, active job, all four goal modes, exact upgrade effects, market paging and search, late research gate, no mutation");
// Release 0.7.2: drawer direct links, close behavior, partnership kind switch, agreement access.
setTab("airport");$("menuToggle").onclick();A.equal($("menuToggle").attrs["aria-expanded"],"true");$("navBackdrop").onclick();A($("nav").hidden);
for(const name of ["board","fleet","build","partners","traffic","passport","collection","income","settings"]){$("menuToggle").onclick();$("nav").listeners.click({target:{closest:()=>({dataset:{tab:name}})}});A.equal(tab,name);A(!$("panel").hidden);A($("nav").hidden);$("closePanel").onclick();A.equal(tab,"airport");A($("panel").hidden)}
s=initial("PEA",Date.now());Object.assign(s.build,{run:8,commercial:3,freight:3,regional:3,terminal:6,cargo:4,jetmaint:4,passengerhub:2,cargohub:2,certification:1,internationalcert:1});s.flights=6000;s.operations.autoDispatch=false;advance(s,Date.now());const beforeNav=JSON.stringify(s);setTab("partners");A($("panelBody").innerHTML.includes('data-partner-kind="passenger"'));A($("panelBody").innerHTML.includes("2 agreements"));const pOffer=partnerOffers(s,Date.now()).find(x=>x.kind==="passenger"),cOffer=partnerOffers(s,Date.now()).find(x=>x.kind==="cargo");A(pOffer&&cOffer);A($("panelBody").innerHTML.includes(pOffer.id));A(!$("panelBody").innerHTML.includes(cOffer.id));click({partnerKind:"cargo"});A($("panelBody").innerHTML.includes(cOffer.id));A(!$("panelBody").innerHTML.includes(pOffer.id));A.equal(beforeNav,JSON.stringify(s));click({partnerSign:cOffer.id});A.equal(s.partners.agreements[0].kind,"cargo");click({partnerAuto:cOffer.airline});A(s.partners.agreements[0].auto);click({partnerKind:"passenger"});click({partnerSign:pOffer.id});A.equal(s.partners.agreements.length,2);setTab("income");A($("panelBody").innerHTML.includes("Manage partnerships"));click({trafficView:"partners"});A.equal(tab,"partners");click({partnerBuild:"passengerhub"});A.equal(tab,"build");A.equal(buildDetailsId,"passengerhub");
console.log("PASS 0.7.2 drawer routes, full-screen panel close, two partnership types, sign/renew and gate upgrade links");




s=initial("PEA",Date.now());s.operations.autoDispatch=false;setTab("airport");
$("menuToggle").onclick();$("nav").listeners.click({target:{closest:()=>({dataset:{tab:"events"}})}});A.equal(tab,"events");A($("panelBody").innerHTML.includes("Regional demand"));A($("panelBody").innerHTML.includes("Heritage airshow"));
click({worldHost:"flyin"});A.equal(s.worldEvents.active.type,"flyin");A($("panelBody").innerHTML.includes("12 visiting aircraft services"));
for(let i=0;i<12;i++)worldEventMovement(s,modelBy.c172,Date.now(),true);
advance(s,Date.now());renderPanel();const claim=s.worldEvents.pending[0];A($("panelBody").innerHTML.includes("Claim 4,000 AC"));const balance=s.credits;click({worldClaim:claim.id});A.equal(s.credits,balance+4000);A(!$("panelBody").innerHTML.includes("Claim 4,000 AC"));click({worldBoard:""});A.equal(tab,"board");
console.log("PASS 0.7.3 events navigation, demand, eligibility, active progress, claim and Flight Board link");

`;
const context={assert,console,Math,Date:FakeDate,Map,Set,Intl,document:{getElementById:id=>elements[id],createElement:tag=>tag==='canvas'?createCanvas(1,1):mk(tag),querySelectorAll:()=>[],addEventListener(){},activeElement:null,documentElement:mk('html')},window:{addEventListener(){}},requestAnimationFrame(){},setInterval(){},setTimeout(){},clearTimeout(){},localStorage:{setItem:(k,v)=>local.set(k,v),getItem:k=>local.get(k)||null,removeItem:k=>local.delete(k)},move:t=>clock=t,AbortSignal:{},URLSearchParams,fetch:async()=>({ok:false}),navigator:{},matchMedia:q=>({matches:q.includes("orientation: portrait")}),confirm:()=>true};
vm.runInNewContext(code,context)
