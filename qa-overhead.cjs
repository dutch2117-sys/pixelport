const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require("fs"),vm=require("vm"),assert=require("assert");
(async()=>{let world=createCanvas(1536,720);world.addEventListener=(e,fn)=>{if(e==="click")world.listener=fn};world.getBoundingClientRect=()=>({left:0,top:0,width:1536,height:720});let callbacks=[],clock=Date.UTC(2026,11,19,18);
const FakeDate=class extends Date{constructor(...args){super(...(args.length?args:[clock]))}static now(){return clock}};
const assets=Object.fromEntries(await Promise.all(['landscape','facilities','aircraft','regional'].map(async id=>[id,await loadImage(id==='regional'?'assets/regional-aircraft.webp':'assets/overhead-'+id+'.webp')])));
const code=['data.js','engine.js','traffic.js','art-assets.js','airport-art.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+`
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
const p=FRONT_PLOTS.terminal;world.listener({clientX:p.x+p.w/2,clientY:p.y+p.h-20});assert.equal(selectedTab,"build");
const thumb=document.createElement("canvas");thumb.width=100;thumb.height=60;drawPlane(thumb.getContext("2d"),50,30,modelBy.a220,0,1.8,true);saveThumb(thumb);
const held={model:"c172",id:100,edition:false,phase:"holding",holdReason:"arrival",holdSince:Date.now()};
const c1=renderHolding(held,Date.now(),0,s.build,runwayGeometry(s.build)),c2=renderHolding(held,Date.now()+5000,0,s.build,runwayGeometry(s.build));
assert(c1.x!==c2.x&&c1.y!==c2.y&&c1.alt>0&&c1.holding);drawActor(world.getContext("2d"),c2,runwayGeometry(s.build));
console.log("PASS overhead renderer: starting, visitor approach/stand/departure, upgraded airport, snowy night, plot click, aircraft thumbnail");
`;
vm.runInNewContext(code,{assert,assets,world,console,Math,Date:FakeDate,Map,Set,Intl,document:{getElementById:id=>id==="world"?world:null,createElement:()=>createCanvas(1,1)},requestAnimationFrame:f=>callbacks.push(f),cb:callbacks,setTime:t=>clock=t,shot:f=>fs.writeFileSync(f,world.toBuffer('image/png')),saveThumb:c=>fs.writeFileSync('thumb.png',c.toBuffer('image/png'))});
})().catch(e=>{console.error(e);process.exit(1)});
