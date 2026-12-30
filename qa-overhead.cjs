const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require("fs"),vm=require("vm"),assert=require("assert");
(async()=>{let world=createCanvas(1536,720);world.events={};world.addEventListener=(e,fn)=>{world.events[e]=fn;if(e==="click")world.listener=fn};let viewport={left:0,top:0,width:1536,height:720};world.getBoundingClientRect=()=>viewport;let callbacks=[],clock=Date.UTC(2026,11,19,18);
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
for(const id of ["globalcert","widegate","globalfreight","globalservices","research","aerospace"])s.build[id]=0;
s.planes=Array.from({length:48},(_,i)=>({model:MODELS[i%24].id,id:i+1,phase:"ready",due:due+DAY_MS}));
frameAt(due+3600300,800);shot("hub.png");assert.equal(campus(s.build).stage,2);
const k=campus(s.build),p=FRONT_PLOTS.terminal;
world.events.wheel({clientX:ART_W/2,clientY:ART_H/2,deltaY:5000,preventDefault(){}});
const fit=airportCameraLayout(k,ART_W,ART_H);
const probe={clientX:fit.x+(p.x+p.w/2+k.edge)*fit.scale,clientY:fit.y+(p.y+p.h-20)*fit.scale};
world.events.wheel({...probe,deltaY:-350,preventDefault(){}});
frameAt(due+3600400,900);shot("zoom.png");
const zoomFactor=Math.exp(350*.0015),newScale=fit.fit*zoomFactor;
const focus=airportCameraLayout(k,ART_W,ART_H,zoomFactor,p.x+p.w/2+(ART_W/2-probe.clientX)/newScale,p.y+p.h-20+(ART_H/2-probe.clientY)/newScale);
world.listener({clientX:focus.x+(p.x+p.w/2+k.edge)*focus.scale,clientY:focus.y+(p.y+p.h-20)*focus.scale});assert.equal(selectedTab,"build");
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
 const b={...s.build,run:8,apron:1,regional:0,widegate:0,globalfreight:0,globalcert:0},main=ownedStandCount(b);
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
const scene=campus(drawBuild);art.save();const commercialFit=airportCameraLayout(scene,1536,720);art.translate(commercialFit.x,commercialFit.y);art.scale(commercialFit.scale,commercialFit.scale);art.translate(scene.edge,0);sceneBase(art,drawBuild,{season:"summer"},false,[]);for(let i=0;i<10;i++){const stand=expansionStand(i+10);paintPlane(art,stand.x,stand.y,COMMERCIAL[i],95,stand.angle)}art.restore();
shot("commercial063.png");
console.log("PASS 0.6.3 twenty distinct commercial and international planforms and expanded campus");
const partnerState=initial("PEA",Date.now());partnerState.seed=42;for(const b of BUILDINGS)partnerState.build[b.id]=b.max;for(const id of ["globalcert","widegate","globalfreight","globalservices","research","aerospace"])partnerState.build[id]=0;partnerState.operations.autoDispatch=false;
for(const kind of ["passenger","cargo"])for(let i=0;i<4;i++){const o=partnerOffers(partnerState,partnerState.last).find(x=>x.kind===kind&&partnerSpace(partnerState,x)>=0);assert(o&&startPartner(partnerState,o.id,partnerState.last))}
advance(partnerState,partnerState.last+40000);
assert.equal(partnerState.partners.active.length,8);
const district=campus(partnerState.build);assert(district.h>scene.h);
art.save();const districtFit=airportCameraLayout(district,1536,720);art.translate(districtFit.x,districtFit.y);art.scale(districtFit.scale,districtFit.scale);art.translate(district.edge,0);sceneBase(art,partnerState.build,{season:"summer"},false,[]);
const partnerActors=partnerState.partners.active.map(v=>renderPartner(v,partnerState.last,partnerState.build));assert.equal(new Set(partnerActors.map(p=>p.x)).size,8);
for(const item of partnerActors){assert(item.parked&&item.y===1300&&Number.isFinite(item.x));drawActor(art,item,runwayGeometry(partnerState.build))}
art.restore();shot("commercial066.png");
console.log("PASS 0.6.5–0.6.6 expanded partner gates, eight distinct aircraft and commercial district");
const exhibitTest=initial("PEA",Date.now());exhibitTest.build.museum=1;exhibitTest.credits=5000;exhibitTest.operations.autoDispatch=false;assert(buy(exhibitTest,"pa28",false,exhibitTest.last));assert(retirePlane(exhibitTest,2,exhibitTest.last));
const frameBefore=hash(art.getImageData(13,92,53,106).data.join(","));drawMuseumExhibits(art,exhibitTest.careers.museum);const frameAfter=hash(art.getImageData(13,92,53,106).data.join(","));assert.notEqual(frameBefore,frameAfter);assert.equal(exhibitTest.planes.length,1);
console.log("PASS 0.6.7 static museum display and no active-stand occupancy");

{
 // Wide landscape phone, narrow portrait, tablet and desktop — scale and taps share one transform.
 for(const dims of [[844,295],[932,310],[390,183],[768,440],[1366,650]]){
  const [w,h]=dims;
  for(const b of [initial("PEA",t).build,{...initial("PEA",t).build,run:4,apron:5},{...s.build},{...partnerState.build}]){
   const k=campus(b),v=airportCameraLayout(k,w,h);
   assert(v.sw<=w+1e-6&&v.sh<=h+1e-6);
   assert(Math.abs(v.sw/k.w-v.sh/k.h)<1e-9);
   assert(Math.abs(v.x*2+v.sw-w)<1e-6&&Math.abs(v.y*2+v.sh-h)<1e-6);
   const button={textContent:"",setAttribute(){}},mock={width:w,height:h,events:{},getBoundingClientRect(){return {left:13,top:53,width:this.width,height:this.height}},addEventListener(type,f){this.events[type]=f}};
   const cam=bindMapCamera(mock);cam.setViewport(k,w,h);
   const evt=(x,y)=>({clientX:13+cam.x+(x+k.edge)*cam.scale,clientY:53+cam.y+y*cam.scale});
   const testPoint=()=>{const [x,y]=cam.local(evt(768,k.h/2));assert(Math.abs(x-768)<1e-6&&Math.abs(y-k.h/2)<1e-6)};
   testPoint();mock.events.wheel({...evt(768,k.h/2),deltaY:-970,preventDefault(){}});testPoint();
   assert(cam.zoom>1);assert(Math.abs(cam.sw/k.w-cam.sh/k.h)<1e-9);
   mock.width=h;mock.height=w;cam.setViewport(k,h,w);testPoint();assert(cam.zoom>1);
   mock.events.wheel({...evt(768,k.h/2),deltaY:5000,preventDefault(){}});assert.equal(cam.zoom,1);testPoint();
   cam.resetAuto();mock.width=w;mock.height=h;cam.setViewport(k,w,h,true);assert(cam.sw>=w-1e-6&&cam.sh>=h-1e-6);assert(Math.abs(cam.sw/k.w-cam.sh/k.h)<1e-9);
   mock.events.wheel({...evt(768,k.h/2),deltaY:5000,preventDefault(){}});cam.setViewport(k,w,h,true);assert.equal(cam.zoom,1);
  }
 }
 // Actual rendered phone-sized snapshots. Reset the frame camera to Fit, then change the viewport.
 world.events.wheel({clientX:world.width/2,clientY:world.height/2,deltaY:5000,preventDefault(){}});
 setViewport(932,310);s=initial("PEA",Date.now());s.operations.autoDispatch=false;cb.shift()(2100);shot("mobile-local.png");
 s=partnerState;setTime(s.last);cb.shift()(2400);shot("mobile-hub-default.png");
 world.events.wheel({clientX:466,clientY:155,deltaY:5000,preventDefault(){}});cb.shift()(2500);shot("mobile-hub-fit.png");
 const before=JSON.stringify(s);world.events.wheel({clientX:466,clientY:155,deltaY:-650,preventDefault(){}});cb.shift()(2700);shot("mobile-hub-explore.png");assert.equal(JSON.stringify(s),before);
 world.events.wheel({clientX:466,clientY:155,deltaY:5000,preventDefault(){}});setViewport(390,720);cb.shift()(3000);shot("mobile-portrait.png");
 assert.equal(world.width,390);assert.equal(world.height,720);
 console.log("PASS 0.6.8.1 uniform overview, zoom, rotation and plot transforms at five viewport sizes for four airport development stages");
}

console.log("PASS overhead renderer: starting, visitor approach/stand/departure, upgraded airport, snowy night, plot click, aircraft thumbnail");
{
 const high={...partnerState.build,globalcert:1,widegate:3,globalfreight:3,research:3,aerospace:2,globalservices:3};
 const k=campus(high);assert(k.h>campus(partnerState.build).h);assert.equal(globalStandCount(high),24);
 const wide=GLOBAL_FLEET.filter(m=>m.widebody).map((m,i)=>({id:i+100,model:m.id,phase:"ready",due:Date.now()+DAY_MS}));
 const lay=visualStands(wide,high,Date.now(),new Map()),base=ownedStandCount(high)+24;
 assert.equal(lay.size,wide.length);
 for(const p of wide){const i=lay.get(p.id);assert(i>=base);const a=outerStand(high,i-ownedStandCount(high));assert(a.global&&a.y>=1705&&a.y<=1852&&a.cargo===(modelFor(p).cat==="Cargo"));assert(remotePath(high,a,true).some(n=>n[1]===929))}
 const names=new Set(GLOBAL_FLEET.map(m=>hash(modelVariant(m,false).img.toBuffer("image/png").toString("base64"))));assert.equal(names.size,GLOBAL_FLEET.length);
 for(const m of GLOBAL_FLEET){const img=modelVariant(m,false).img,g=img.getContext("2d");for(const [x,y,w,h] of [[0,0,1,img.height],[img.width-1,0,1,img.height],[0,0,img.width,1],[0,img.height-1,img.width,1]]){const d=g.getImageData(x,y,w,h).data;for(let j=3;j<d.length;j+=4)assert.equal(d[j],0,m.name+" sprite clipping")}}
 s={...partnerState,build:high,planes:wide};setViewport(932,310);cb.shift()(3400);world.events.wheel({clientX:466,clientY:155,deltaY:5000,preventDefault(){}});cb.shift()(3700);shot("global-hub.png");
 console.log("PASS 0.7 expanded global district, 24 dedicated visual stands and 13 distinct sprites");
}

{
 const jan=Date.UTC(2026,0,15,12),jul=Date.UTC(2026,6,15,12),apr=Date.UTC(2026,3,15,12),oct=Date.UTC(2026,9,15,12);
 assert.equal(localClimate("PEA",jan,0).season,"winter");assert.equal(localClimate("PEA",apr,0).season,"spring");assert.equal(localClimate("PEA",jul,0).season,"summer");assert.equal(localClimate("PEA",oct,0).season,"autumn");assert.equal(localClimate("SYD",jul,0).season,"winter");assert.equal(winterGround(localClimate("SYD",jul,0)),false);assert.equal(winterGround(localClimate("PEA",jan,0)),true);assert.equal(localClimate("SYD",jan,0).season,"summer");assert.equal(localClimate("SIN",jan,0).season,"summer");
 const w=seasonalTerrain({season:"winter"}),su=seasonalTerrain({season:"summer"});assert.notEqual(w,su);assert.equal(w,seasonalTerrain({season:"winter"}));
 const seq=createRunwaySequencer(),b={...initial("PEA",t).build,run:8,apron:10,regional:4},g=runwayGeometry(b),p0={id:1,model:"c172"},p1={id:2,model:"c172"},p2={id:3,model:"c172"};
 const before=JSON.stringify([p0,p1,p2]);seq.begin(t);
 runwayJob(seq,"owned",p0,modelBy.c172,ownedStand(b,0),b,g,true,t);runwayJob(seq,"owned",p1,modelBy.c172,ownedStand(b,1),b,g,true,t);runwayJob(seq,"visitor",p2,modelBy.c172,outerStand(b,0),b,g,false,t,true);
 const a=seq.step(t);assert.equal(a.actors.length,2);assert.equal(a.waiting.length,1);assert.equal(new Set(a.actors.map(x=>x.runway)).size,2);
 runwayJob(seq,"owned",p1,modelBy.c172,ownedStand(b,1),b,g,true,t);
 assert.equal(seq.step(t+5000).waiting.length,1);const next=seq.step(t+10000);assert.equal(next.actors.length,1);assert.equal(next.actors[0].p.id,2);assert.equal(next.waiting.length,0);assert.equal(JSON.stringify([p0,p1,p2]),before);
 // Actual renderer: simultaneous batch sends and a visitor all use a single runway lane without state mutation.
 const record=[],originalDraw=drawActor;drawActor=(ctx,item,g)=>{record.push(item);originalDraw(ctx,item,g)};
 s=initial("PEA",Date.now());s.operations.autoDispatch=false;s.credits=1e6;
 for(let i=0;i<3;i++)assert(buy(s,"c172",false,s.last));
 setTime(s.last);cb.shift()(4000);const dispatchTime=s.last;
 for(const p of s.planes)assert(manualDispatch(s,p.id,options(s,p,dispatchTime)[0].code,dispatchTime));
 const state=JSON.stringify(s);for(let i=0;i<5;i++){record.length=0;setTime(dispatchTime+i*10000);cb.shift()(4100+i*100);assert(record.filter(a=>a.runway===0).length<=1);if(i===0)assert.equal(record.filter(a=>a.runway===0).length,1)}
 assert.equal(JSON.stringify(s),state);drawActor=originalDraw;
 console.log("PASS 0.7.3 four local seasons and hemisphere, cached terrain, simultaneous arrival/departure FIFO, independent runways, actual batch rendering and untouched timestamps");
}

`;
vm.runInNewContext(code,{assert,assets,world,console,Math,Date:FakeDate,Map,Set,Intl,document:{getElementById:id=>id==="world"?world:null,createElement:()=>createCanvas(1,1)},requestAnimationFrame:f=>callbacks.push(f),cb:callbacks,setTime:t=>clock=t,setViewport:(width,height)=>viewport={left:0,top:0,width,height},shot:f=>fs.writeFileSync(f,world.toBuffer('image/png')),saveThumb:c=>fs.writeFileSync('thumb.png',c.toBuffer('image/png'))});
})().catch(e=>{console.error(e);process.exit(1)});
