const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require("fs"),vm=require("vm"),assert=require("assert");
(async()=>{let world=createCanvas(1536,720);world.events={};world.addEventListener=(e,fn)=>{world.events[e]=fn;if(e==="click")world.listener=fn};world.getBoundingClientRect=()=>({left:0,top:0,width:1536,height:720});let callbacks=[],clock=Date.UTC(2026,11,19,18);
const FakeDate=class extends Date{constructor(...args){super(...(args.length?args:[clock]))}static now(){return clock}};
const assets=Object.fromEntries(await Promise.all(['landscape','facilities','aircraft','regional'].map(async id=>[id,await loadImage(id==='regional'?'assets/regional-aircraft.webp':'assets/overhead-'+id+'.webp')])));
const code=['data.js','destinations.js','aviation.js','economy.js','engine.js','service.js','traffic.js','partners.js','careers.js','art-assets.js','evolution.js','airport-art.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
Object.assign(ART,assets,{revision:1});
let s=initial("PEA",Date.now()),weather={code:0,temp:5,sunrise:null,sunset:null},dark=false;s.seed=42;
function weatherName(code){return {type:code===73?"snow":code===61?"rain":code===3?"cloud":"clear"}}
function hourLocal(){return dark?23:12}function sunTimes(){return [7.5,16.75]}let selectedTab;
function setTab(t){selectedTab=t}
startAirportArt();
function frameAt(t,ts){setTime(t);advance(s,t);cb.shift()(ts)}
const t=Date.now();frameAt(t,100);shot("day.png");
frameAt(t+20000+5000,200);shot("approach.png");
frameAt(t+20000+20000,300);shot("parked.png");
let due=s.traffic.active[0].due;frameAt(due-4000,400);shot("depart.png");
Object.assign(s.build,{run:8,apron:10,tower:4,terminal:7,ground:4,museum:3,military:3,cargo:3,ops:2,parking:3,fuel:4,cafe:3,rental:3,regional:4,jetmaint:2});
for(let i=0;i<9;i++)s.planes.push({...s.planes[0],id:i+2,model:MODELS[i+12].id,phase:"ready",due:due+86400000});
frameAt(due+3600000,500);shot("upgraded.png");
weather.code=73;dark=true;frameAt(due+3600100,600);shot("night.png");
dark=false;weather.code=0;
Object.assign(s.build,{run:4,apron:5,regional:1,terminal:4,hangar:3,parking:4});
frameAt(due+3600200,700);shot("regional.png");assert.equal(campus(s.build).stage,1);
for(const b of BUILDINGS)s.build[b.id]=b.max;
s.planes=Array.from({length:48},(_,i)=>({model:MODELS[i%24].id,id:i+1,phase:"ready",due:due+DAY_MS}));
frameAt(due+3600300,800);shot("hub.png");assert.equal(campus(s.build).stage,2);
const k=campus(s.build),p=FRONT_PLOTS.terminal;
const probe={clientX:(p.x+p.w/2+k.edge)*ART_W/k.w,clientY:(p.y+p.h-20)*ART_H/k.h};
world.events.wheel({...probe,deltaY:-350,preventDefault(){}});
frameAt(due+3600400,900);shot("zoom.png");
world.listener(probe);assert.equal(selectedTab,"build");
const thumb=document.createElement("canvas");thumb.width=100;thumb.height=60;drawPlane(thumb.getContext("2d"),50,30,modelBy.a220,0,1.8,true);saveThumb(thumb);
const held={model:"c172",id:100,edition:false,phase:"holding",holdReason:"arrival",holdSince:Date.now()};
const c1=renderHolding(held,Date.now(),0,s.build,runwayGeometry(s.build)),c2=renderHolding(held,Date.now()+5000,0,s.build,runwayGeometry(s.build));
assert(c1.x!==c2.x&&c1.y!==c2.y&&c1.alt>0&&c1.holding);drawActor(world.getContext("2d"),c2,runwayGeometry(s.build));
const gestureCanvas={events:{},getBoundingClientRect:world.getBoundingClientRect,addEventListener(type,f){this.events[type]=f}};
const camera=bindMapCamera(gestureCanvas),ev=gestureCanvas.events;
ev.pointerdown({pointerId:1,clientX:500,clientY:300});ev.pointerdown({pointerId:2,clientX:700,clientY:300});
ev.pointermove({pointerId:2,clientX:900,clientY:300});assert(camera.zoom>1.9&&camera.block);
ev.pointerup({pointerId:2});ev.pointermove({pointerId:1,clientX:3000,clientY:2400});assert.equal(camera.x,0);assert.equal(camera.y,0);
for(const i of [0,1,12,23]){const a=expansionStand(i);for(const out of [true,false]){const path=remotePath(s.build,a,out);assert(path.some(x=>x[1]===929));assert(Number.isFinite(pointAlong(path,.5).x))}}
console.log("PASS 0.4.2 campus expansion, gesture limits, transformed plot tap and parallel runway routing");
// 0.6.1 visual-only stand assignment and parallel runway regression.
{
 const b={...s.build,run:8,apron:1,regional:0},main=ownedStandCount(b);
 const props=[{model:"c172",id:1,phase:"ready"},{model:"b748f",id:2,phase:"ready"},{model:"a220",id:3,phase:"ready"}];
 const guests=[{id:1,model:"c2",stand:0,color:0,arrival:t,due:t+90000}];
 const prior=new Map(),reserved=new Map(),snap=JSON.stringify([props,guests,b]);
 const layout=apronAssignments(props,guests,b,t,prior,reserved);
 assert(layout.get(1)<main&&layout.get(2)>=main&&layout.get(3)>=main);
 assert(reserved.get(1)>=main);
 assert.equal(new Set([...layout.values(),...reserved.values()]).size,4);
 const g=runwayGeometry(b),stand=expansionStand(layout.get(2)-main);
 const jet={...props[1],phase:"flying",started:t,due:t+180000};
 const visiting=expansionStand(reserved.get(1)-main);
 for(const outbound of [true,false]){
  const motion=Array.from({length:149},(_,j)=>renderOwned(jet,outbound?t+j*100:jet.due-14900+j*100,0,b,g,stand));
  assert(motion.some(p=>Math.abs(p.y-929)<1&&p.x>200&&p.x<1300));
  const visit=Array.from({length:149},(_,j)=>renderVisitor(guests[0],outbound?guests[0].due-14900+j*100:t+j*100,b,g,visiting));
  assert(visit.some(p=>Math.abs(p.y-929)<1&&p.x>200&&p.x<1300));
 }
 assert.equal(apronAssignments([props[0],jet,props[2]],guests,b,t+900,prior,reserved).get(2),layout.get(2));
 assert.equal(JSON.stringify([props,guests,b]),snap);
 const many=Array.from({length:120},(_,i)=>({...props[i%3],id:i+1}));
 const full=visualStands(many,b,t,new Map());
 assert.equal(full.size,main+24);assert.equal(new Set(full.values()).size,full.size);
 const local=visualStands(props,{...b,run:1},t,new Map());
 assert([...local.values()].every(i=>i<main));
 const state=JSON.stringify(s);
 reducedGroundMotion=true;cb.shift()(1250);reducedGroundMotion=false;cb.shift()(1500);
 assert.equal(JSON.stringify(s),state);
 console.log("PASS 0.6.1 heavy and visitor gate assignment, both long-runway directions, 120-plane overflow, local fallback, motion toggle and untouched simulation");
}
const art=world.getContext("2d");fill(art,0,0,1536,720,"#0e2734");
const seen=new Set();
AVIATION.forEach((m,i)=>{
 const x=192+(i%4)*384,y=74+Math.floor(i/4)*180;
 rectangle(art,x-183,y-68,366,168,12,"#1f4250","#40606f",2);
 paintPlane(art,x,y,m,132);
 art.fillStyle="#f5edce";art.textAlign="center";art.font="bold 19px monospace";art.fillText(m.name,x,y+84,346);
 const d=art.getImageData(x-70,y-65,140,130).data;seen.add(hash(d.join(",")));
});
assert.equal(seen.size,16);shot("fleet50.png");
const strip=new Set();
for(const m of COMMERCIAL.concat(INTERNATIONAL)){
 fill(art,0,0,200,180,"#0e2734");paintPlane(art,100,90,m,132);strip.add(hash(art.getImageData(0,0,200,180).data.join(",")));
}
assert.equal(strip.size,20);
const closed={...s.build,commercial:0,freight:0,passengerhub:0,cargohub:0,hotel:0,mall:0,premium:0,logistics:0};
assert(campus({...closed,commercial:1}).w>campus(closed).w);
assert(largeAirframe(modelBy.a223));
const drawBuild={...closed,commercial:2,freight:2,certification:1};
const scene=campus(drawBuild);art.save();art.scale(1536/scene.w,720/scene.h);art.translate(scene.edge,0);sceneBase(art,drawBuild,{season:"summer"},false,[]);for(let i=0;i<10;i++){const stand=expansionStand(i+10);paintPlane(art,stand.x,stand.y,COMMERCIAL[i],95,stand.angle)}art.restore();
shot("commercial063.png");
console.log("PASS 0.6.3 twenty distinct commercial and international planforms and expanded campus");
const partnerState=initial("PEA",Date.now());partnerState.seed=42;for(const b of BUILDINGS)partnerState.build[b.id]=b.max;partnerState.operations.autoDispatch=false;
for(const kind of ["passenger","cargo"])for(let i=0;i<4;i++){const o=partnerOffers(partnerState,partnerState.last).find(x=>x.kind===kind&&partnerSpace(partnerState,x)>=0);assert(o&&startPartner(partnerState,o.id,partnerState.last))}
advance(partnerState,partnerState.last+40000);
assert.equal(partnerState.partners.active.length,8);
const district=campus(partnerState.build);assert(district.h>scene.h);
art.save();art.scale(1536/district.w,720/district.h);art.translate(district.edge,0);sceneBase(art,partnerState.build,{season:"summer"},false,[]);
const partnerActors=partnerState.partners.active.map(v=>renderPartner(v,partnerState.last,partnerState.build));assert.equal(new Set(partnerActors.map(p=>p.x)).size,8);
for(const item of partnerActors){assert(item.parked&&item.y===1300&&Number.isFinite(item.x));drawActor(art,item,runwayGeometry(partnerState.build))}
art.restore();shot("commercial066.png");
console.log("PASS 0.6.5–0.6.6 expanded partner gates, eight distinct aircraft and commercial district");
const exhibitTest=initial("PEA",Date.now());exhibitTest.build.museum=1;exhibitTest.credits=5000;exhibitTest.operations.autoDispatch=false;assert(buy(exhibitTest,"pa28",false,exhibitTest.last));assert(retirePlane(exhibitTest,2,exhibitTest.last));
const frameBefore=hash(art.getImageData(13,92,53,106).data.join(","));drawMuseumExhibits(art,exhibitTest.careers.museum);const frameAfter=hash(art.getImageData(13,92,53,106).data.join(","));assert.notEqual(frameBefore,frameAfter);assert.equal(exhibitTest.planes.length,1);
console.log("PASS 0.6.7 static museum display and no active-stand occupancy");
console.log("PASS overhead renderer: starting, visitor approach/stand/departure, upgraded airport, snowy night, plot click, aircraft thumbnail");
`;
vm.runInNewContext(code,{assert,assets,world,console,Math,Date:FakeDate,Map,Set,Intl,document:{getElementById:id=>id==="world"?world:null,createElement:()=>createCanvas(1,1)},requestAnimationFrame:f=>callbacks.push(f),cb:callbacks,setTime:t=>clock=t,shot:f=>fs.writeFileSync(f,world.toBuffer('image/png')),saveThumb:c=>fs.writeFileSync('thumb.png',c.toBuffer('image/png'))});
})().catch(e=>{console.error(e);process.exit(1)});
