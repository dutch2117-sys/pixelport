const {createCanvas}=require('@napi-rs/canvas'),fs=require('fs'),vm=require('vm'),assert=require('assert');
const elements={};const mk=id=>({id,hidden:false,textContent:'',innerHTML:'',value:'',dataset:{},listeners:{},scrollTop:0,attrs:{},classList:{add(){},remove(){},toggle(){}},addEventListener(e,fn){this.listeners[e]=fn},setAttribute(k,v){this.attrs[k]=v},matches(){return false}});
for(const [,id] of fs.readFileSync('index.html','utf8').matchAll(/id="([^"]+)"/g))elements[id]=mk(id);
elements.world=createCanvas(768,360);elements.world.addEventListener=()=>{};let clock=Date.UTC(2026,11,19,18);
const FakeDate=class extends Date{constructor(...args){super(...(args.length?args:[clock]))}static now(){return clock}};
const local=new Map();let code=['data.js','engine.js','traffic.js','art-assets.js','evolution.js','airport-art.js','app.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
const A=assert;
A.equal($("welcome").hidden,false);
$("startButton").onclick();A.equal(s.home,"PEA");A.equal(tab,"board");A.equal($("readyCount").textContent,"1");A.equal($("visitorBadge").textContent,"Visitors 0/1");
$("visitorBadge").onclick();A.equal(tab,"traffic");A($("panelBody").innerHTML.includes("Next arrival window"));
const start=Date.now();move(start+20000);tick();A.equal($("visitorBadge").textContent,"Visitors 1/1");A.equal($("readyCount").textContent,"1");A($("panelBody").innerHTML.includes("Arriving"));
let fee=s.traffic.active[0].pay,due=s.traffic.active[0].due;move(due);tick();A.equal(s.credits,50+fee);A.equal($("visitorBadge").textContent,"Visitors 0/1");A($("toast").textContent.includes("Visitor services"));A($("panelBody").innerHTML.includes("Lifetime visitor revenue"));
setTab("board");let dest=options(s,s.planes[0],Date.now())[0].code;const btn={dataset:{dispatch:dest},disabled:false};$("panelBody").listeners.click({target:{closest:()=>btn}});A.equal(s.planes[0].phase,"flying");A.equal($("readyCount").textContent,"0");
persist();A.equal(JSON.parse(localStorage.getItem(SAVE_KEY)).traffic.earned,fee);
// New income and dispatch controls.
setTab("board");A($( "panelBody").innerHTML.includes("AC/min"));A($( "panelBody").innerHTML.includes("Best rate"));A($( "panelBody").innerHTML.includes("New airport"));A($( "panelBody").innerHTML.includes("Sort opportunities"));
$("panelBody").listeners.change({target:{id:"boardSort",value:"rate"}});A.equal(boardSort,"rate");
s.credits=100000;setTab("build");buildView="business";renderPanel();A($( "panelBody").innerHTML.includes("Passenger parking"));A($( "panelBody").innerHTML.includes("Rental hangars"));A($( "panelBody").innerHTML.includes("Pays back"));
$("panelBody").listeners.click({target:{closest:()=>({dataset:{build:"parking"},disabled:false})}});
A(s.jobs.some(j=>j.id==="parking"));const parkingDue=s.jobs.find(j=>j.id==="parking").end;move(parkingDue+HOUR_MS);tick();A.equal(s.build.parking,1);A(facilityEarned(s)>=65);
$("rate").onclick();A.equal(tab,"income");A($( "panelBody").innerHTML.includes("Income sources"));A($( "panelBody").innerHTML.includes("Airport businesses"));A($( "panelBody").innerHTML.includes("Daily earnings"));
setTab("passport");passportTab="visited";renderPanel();A($( "panelBody").innerHTML.includes("Sort visited airports"));A($( "panelBody").innerHTML.includes("AC/min"));$("panelBody").listeners.change({target:{id:"passportSort",value:"count"}});A.equal(passportSort,"count");
persist();A.equal(JSON.parse(localStorage.getItem(SAVE_KEY)).facilities.earned.parking,s.facilities.earned.parking);
console.log("PASS 0.2.2 UI: route decision labels/sort, business construction/payback, income report, Passport sorting, save");

// Mobile portrait dashboard and regional purchase/navigation.
setTab("airport");A($("portraitDashboard").innerHTML.includes("Regional aircraft collection"));A($("portraitDashboard").innerHTML.includes("Ready to dispatch"));
$("portraitDashboard").listeners.click({target:{closest:()=>({dataset:{dash:"regional"}})}});A.equal(tab,"fleet");A.equal(marketFilter,"regional");A($( "panelBody").innerHTML.includes("King Air 350"));A($( "panelBody").innerHTML.includes("Airbus A220-100"));A(!$( "panelBody").innerHTML.includes('data-buy="c172"'));
Object.assign(s.build,{run:4,terminal:2});s.credits=1000000;renderPanel();
$("panelBody").listeners.click({target:{closest:()=>({dataset:{buy:"kingair",edition:"false"},disabled:false})}});A(s.owned.kingair);
$("panelBody").listeners.change({target:{id:"marketFilter",value:"jet"}});A.equal(marketFilter,"jet");A($( "panelBody").innerHTML.includes('data-buy="erj145"'));A(!$( "panelBody").innerHTML.includes('data-buy="kingair"'));
fleetTab="special";renderPanel();A($( "panelBody").innerHTML.includes("Two limited liveries"));A(( $("panelBody").innerHTML.match(/data-buy=/g)||[]).length===2);
setTab("collection");A($( "panelBody").innerHTML.includes("/24"));$("panelBody").listeners.change({target:{id:"collectionFilter",value:"regional"}});A($( "panelBody").innerHTML.includes("Saab 340"));A(!$( "panelBody").innerHTML.includes("Cessna 172"));
setTab("passport");passportTab="achievements";renderPanel();A($( "panelBody").innerHTML.includes("Regional collection"));
console.log("PASS 0.3.0 interface: portrait dashboard and links, regional market, purchase, categories, second rotating special, Collection and achievements");

// 0.3.1 ready-first Flights: use actual owned planes and exercise navigation, selection, and dispatch.
s.credits=1e8;
A(buy(s,"c172",false,Date.now()));
A(buy(s,"pa28",false,Date.now()));
const fleetOrder=s.planes.map(p=>p.id);
const first=s.planes[0],second=s.planes[1],third=s.planes[2];
s.planes.forEach(p=>{p.phase="flying";p.due=Date.now()+HOUR_MS;p.dest="DSM";p.pay=100;p.started=Date.now()});
second.phase="ready";third.phase="ready";second.due=third.due=Date.now()+600000;
selection=first.id;setTab("airport");
$("nav").listeners.click({target:{closest:()=>({dataset:{tab:"board"}})}});
A.equal(selection,second.id);
let picker=$("panelBody").innerHTML.split('id="planeSelect"')[1].split("</select>")[0];
A(picker.indexOf('label="Ready to depart"')<picker.indexOf('label="In flight"'));
A(picker.indexOf('value="'+second.id+'"')<picker.indexOf('value="'+third.id+'"'));
A(picker.indexOf('value="'+third.id+'"')<picker.indexOf('value="'+first.id+'"'));
A.deepEqual(s.planes.map(p=>p.id),fleetOrder);
$("panelBody").listeners.change({target:{id:"planeSelect",value:String(first.id)}});
renderPanel(true);A.equal(selection,first.id);
setTab("fleet");$("panelBody").listeners.click({target:{closest:()=>({dataset:{choosePlane:String(first.id)},disabled:false})}});
A.equal(tab,"board");A.equal(selection,first.id);
setTab("board");A.equal(selection,second.id);
let readyDest=options(s,second,Date.now())[0].code;
$("panelBody").listeners.click({target:{closest:()=>({dataset:{dispatch:readyDest},disabled:false})}});
A.equal(second.phase,"flying");A.equal(selection,third.id);
third.phase="flying";third.dest="DSM";third.pay=100;third.started=Date.now();third.due=Date.now()+HOUR_MS;
setTab("board");A.equal(selection,third.id);
picker=$("panelBody").innerHTML.split('id="planeSelect"')[1].split("</select>")[0];A(!picker.includes('Ready to depart'));A(picker.includes('In flight'));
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
A($("panelBody").innerHTML.includes("Estimated arrival earnings"));click({bulkDispatch:""});A(s.planes.filter(p=>p.groupId===g1).every(p=>p.phase==="flying"&&p.manual));A(s.planes.filter(p=>p.groupId===g2).every(p=>p.phase==="ready"));
change("batchScope","all");change("batchStrategy","rate");click({bulkDispatch:""});A(s.planes.every(p=>p.phase==="flying"&&p.manual));A($("panelBody").innerHTML.includes("No aircraft in this selection are ready"));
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
setTab("board");click({autoToggle:""});A.equal(s.operations.autoDispatch,false);A($("panelBody").innerHTML.includes("Manual departures only"));
for(let i=0;i<5;i++)A(buy(s,"c172",false,Date.now()));
const waitingPlane=s.planes.at(-1),started=Date.now();clearHolding(waitingPlane);
Object.assign(waitingPlane,{phase:"flying",started,due:started+120000,dest:"DSM",pay:105,manual:true});
move(started+120000);tick();A.equal(waitingPlane.holdReason,"arrival");
$("fleetBadge").onclick();A.equal(tab,"board");A.equal(flightView,"queue");A($("panelBody").innerHTML.includes("Circling"));A($("panelBody").innerHTML.includes("Pending arrival: 105 AC"));A($("fleetBadge").textContent.includes("1 Q"));
move(started+120000+HOUR_MS);tick();A(holdingEarned(s)>0);
setTab("income");A($("panelBody").innerHTML.includes("Holding aircraft"));A(!$("panelBody").innerHTML.includes("NaN"));
setTab("fleet");click({fleetTab:"groups"});newGroupDraft="Manual fleet";click({createGroup:""});change("groupAuto","off");A.equal(s.groups[0].autoDispatch,false);
setTab("settings");A($("panelBody").innerHTML.includes("Auto dispatch"));A($("panelBody").innerHTML.includes("0.4.2"));
setTab("board",s.planes[0].id);const firstRoute=options(s,s.planes[0],Date.now())[0];click({dispatch:firstRoute.code});A.equal(waitingPlane.phase,"ready");A.equal(s.flights,1);A.equal(groundStatus(s).queued,0);
setTab("board");click({flightView:"queue"});A($("panelBody").innerHTML.includes("No aircraft waiting"));
click({upgradeApron:""});A.equal(tab,"build");A($("panelBody").innerHTML.includes("Owned stands: 5"));A($("panelBody").innerHTML.includes("Next: 8 stands"));
setTab("settings");click({autoToggle:""});A(s.operations.autoDispatch);persist();A(JSON.parse(localStorage.getItem(SAVE_KEY)).operations.autoDispatch);
console.log("PASS 0.4.1 interface: global and per-group switches, visible queue, circling income report, release on dispatch, capacity upgrade preview and persistence");
setTab("build");click({preview:"terminal"});A($("panelBody").innerHTML.includes("Next · Level 2"));A($("panelBody").innerHTML.includes("data:image/png"));click({preview:"terminal"});A.equal(previewId,"");
const priorBuild=JSON.stringify(s.build);
for(const b of BUILDINGS)if(b.max>0){const pair=previewPair(s.build,b.id);A.equal(pair.length,2);A.notEqual(pair[0],pair[1])}
A.equal(JSON.stringify(s.build),priorBuild);
console.log("PASS 0.4.2 upgrade previews for all 16 facilities and unchanged levels");
console.log("PASS application UI: welcome, visitor badge/panel, automatic fee toast, owned dispatch and save");
`;
const context={assert,console,Math,Date:FakeDate,Map,Set,Intl,document:{getElementById:id=>elements[id],createElement:tag=>tag==='canvas'?createCanvas(1,1):mk(tag),querySelectorAll:()=>[],addEventListener(){},activeElement:null,documentElement:mk('html')},window:{addEventListener(){}},requestAnimationFrame(){},setInterval(){},setTimeout(){},clearTimeout(){},localStorage:{setItem:(k,v)=>local.set(k,v),getItem:k=>local.get(k)||null,removeItem:k=>local.delete(k)},move:t=>clock=t,AbortSignal:{},URLSearchParams,fetch:async()=>({ok:false}),navigator:{},matchMedia:q=>({matches:q.includes("orientation: portrait")}),confirm:()=>true};
vm.runInNewContext(code,context)
