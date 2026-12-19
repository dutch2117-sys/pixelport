"use strict";
// Simulation uses absolute timestamps, including while the browser is closed.
const BOARD_MS=30*60*1000, SPECIAL_MS=72*3600*1000, WAIT=[15,12,10,7,5,3,1], SAVE_KEY="pixelport-v01";
const airportBy=Object.fromEntries(AIRPORTS.map(x=>[x.code,x])), modelBy=Object.fromEntries(MODELS.map(x=>[x.id,x])), buildingBy=Object.fromEntries(BUILDINGS.map(x=>[x.id,x]));
const fmt=n=>Math.round(n).toLocaleString("en-US"), money=n=>fmt(n)+" AC";
function timeText(ms){let s=Math.max(0,Math.ceil(ms/1000)), h=Math.floor(s/3600), m=Math.floor(s%3600/60), sec=s%60;if(h>=24)return Math.floor(h/24)+"d "+h%24+"h";if(h)return h+"h "+String(m).padStart(2,"0")+"m";return m+":"+String(sec).padStart(2,"0")}
function hash(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rand(str){return hash(str)/4294967296}
function dist(a,b){let t=Math.PI/180,lat=(b.lat-a.lat)*t,lon=(b.lon-a.lon)*t,x=Math.sin(lat/2)**2+Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(lon/2)**2;return Math.round(3958.8*2*Math.asin(Math.min(1,Math.sqrt(x))))}
const neighbors=new Map(),boardCache=new Map();
function nearby(home){if(!neighbors.has(home)){const h=airportBy[home];neighbors.set(home,AIRPORTS.filter(a=>a.code!==home).map(a=>({...a,miles:dist(h,a)})).sort((a,b)=>a.miles-b.miles));}return neighbors.get(home)}
function boardFor(home,t){const key=home+":"+Math.floor(t/BOARD_MS);if(boardCache.has(key))return boardCache.get(key);const all=nearby(home),selected=[],add=a=>{if(a&&!selected.some(x=>x.code===a.code))selected.push(a)};add(all[0]); // guaranteed nearest + tightly spaced range bands
 const bands=[[0,100,2],[100,250,2],[250,500,2],[500,800,2],[800,1400,1],[1400,2500,1],[2500,4500,1],[4500,20000,1]];
 for(const [lo,hi,count] of bands){let pool=all.filter(a=>a.miles>=lo&&a.miles<hi&&!selected.some(x=>x.code===a.code));pool.sort((a,b)=>hash(key+":"+a.code)-hash(key+":"+b.code));for(let i=0;i<count;i++)add(pool[i]);}
 for(const m of MODELS){if(!selected.some(a=>a.miles<=m.range))add(all.find(a=>a.miles<=m.range));}
 for(let i=0;selected.length<10&&i<all.length;i++)add(all[i]);
 const board=selected.slice(0,14).sort((a,b)=>a.miles-b.miles).map(a=>{const roll=rand(key+":"+a.code+":event"),event=roll<.24?EVENTS[Math.floor(rand(key+":"+a.code+":type")*EVENTS.length)]:null;return {...a,event:event?event[0]:"",boost:event?event[1]:1}});boardCache.set(key,board);if(boardCache.size>180)boardCache.delete(boardCache.keys().next().value);return board;
}
function specialFor(t){const i=Math.floor(t/SPECIAL_MS), candidates=["c172","pa28","cub","t6","c182","spitfire","dc3","c208"];return candidates[Math.floor(rand("edition"+i)*candidates.length)]}
function modelFor(p){return modelBy[p.model]}
function initial(home,now=Date.now()){return {version:1,home,credits:50,earned:0,flights:0,nextId:2,planes:[{id:1,model:"c172",edition:false,phase:"ready",due:now+WAIT[0]*60000}],build:Object.fromEntries(BUILDINGS.map(b=>[b.id,b.start])),jobs:[],starterDeal:true,strategy:"random",visits:{},owned:{c172:true},achievements:{},last:now,created:now,seed:Math.floor(Math.random()*1e9),traffic:newTraffic(now)}}
function waiting(s){return WAIT[Math.max(0,Math.min(6,(s.build.ground||1)-1))]*60000}
function price(s,m,edition=false){if(!edition&&s.starterDeal&&["c172","pa28"].includes(m.id))return 200;const n=s.planes.filter(p=>p.model===m.id&&p.edition===edition).length;return Math.round(m.price*(edition?1.6:1)*Math.min(2.5,1.08**n)/10)*10}
function requirement(s,m){if(s.build.run<m.run)return "Runway "+m.run;if(m.museum&&s.build.museum<m.museum)return "Museum "+m.museum;if(m.military&&s.build.military<m.military)return "Military center "+m.military;if(m.cargo&&s.build.cargo<m.cargo)return "Cargo terminal "+m.cargo;return ""}
function buy(s,id,edition,t){let m=modelBy[id];if(!m||requirement(s,m)||edition&&specialFor(t)!==id)return false;let cost=price(s,m,edition);if(s.credits<cost)return false;s.credits-=cost;const deal=!edition&&s.starterDeal&&["c172","pa28"].includes(id);if(deal)s.starterDeal=false;s.planes.push({id:s.nextId++,model:id,edition,phase:"ready",due:t+waiting(s)});s.owned[id+(edition?":heritage":"")]=true;return true}
function slots(s){return 1+(s.build.tower>=2?1:0)+(s.build.tower>=4?1:0)}
function buildCost(s,b){const l=s.build[b.id],n=Math.max(0,l-b.start);return Math.round(b.price*b.growth**n/10)*10}
function buildTime(s,b){return Math.round(b.secs*2.32**Math.max(0,s.build[b.id]-b.start))*1000}
function startBuild(s,id,t){const b=buildingBy[id];if(!b||s.build[id]>=b.max||s.jobs.some(j=>j.id===id)||s.jobs.length>=slots(s)||s.credits<buildCost(s,b))return false;s.credits-=buildCost(s,b);s.jobs.push({id,end:t+buildTime(s,b),start:t,level:s.build[id]+1});return true}
function options(s,p,t){const m=modelFor(p), board=boardFor(s.home,t);let eligible=board.filter(a=>a.miles<=m.range);if(!eligible.length){const alt=nearby(s.home).find(a=>a.miles<=m.range);eligible=alt?[{...alt,boost:1,event:""}]:[{...airportBy[s.home],miles:25,boost:1,event:"Local circuit",circuit:true}]};return eligible}
function quote(s,p,a,manual=false){const m=modelFor(p);let duration=Math.max(120,Math.round(2*a.miles/m.speed*3600/12));let base=Math.max(100,Math.round(100*(Math.max(30,a.miles)/35)**1.08));let bonus=1+Math.max(0,s.build.hangar-1)*.04+Math.max(0,s.build.apron-1)*.03;
 if(m.cat==="General")bonus+=Math.max(0,s.build.terminal-1)*.1;
 if(m.cat==="Historical")bonus+=s.build.museum*.08;
 if(m.cat==="Military")bonus+=s.build.military*.08;
 if(m.cat==="Cargo")bonus+=s.build.cargo*.1;
 const specialBonus=p.edition?1.08:1;return {ms:duration*1000,pay:Math.round(base*m.mult*bonus*specialBonus*(a.boost||1)*(manual?1.05:1))}}
function autoChoose(s,p,t){const a=options(s,p,t),strat=s.build.ops?s.strategy:"random";let fn;
 if(strat==="explore")fn=x=>s.visits[x.code]?0:1000+rand(x.code+":"+t);
 if(strat==="income")fn=x=>quote(s,p,x).pay;
 if(strat==="efficiency")fn=x=>quote(s,p,x).pay/(quote(s,p,x).ms+waiting(s));
 if(strat==="events")fn=x=>(x.boost||1)*100000+quote(s,p,x).pay;
 if(strat==="short")fn=x=>-x.miles;
 if(strat==="long")fn=x=>x.miles;
 if(fn)return a.reduce((best,x)=>fn(x)>fn(best)?x:best,a[0]);
 return a[Math.floor(rand(s.seed+":"+p.id+":"+t)*a.length)]
}
function depart(s,p,a,t,manual){if(p.phase!=="ready"||a.miles>modelFor(p).range)return false;const q=quote(s,p,a,manual);p.phase="flying";p.due=t+q.ms;p.started=t;p.dest=a.code;p.pay=q.pay;p.manual=manual;p.circuit=!!a.circuit;p.event=a.event||"";return true}
function land(s,p,t){s.credits+=p.pay;s.earned+=p.pay;s.flights++;if(!p.circuit&&p.dest!==s.home){const a=airportBy[p.dest];if(a){const v=s.visits[p.dest]||(s.visits[p.dest]={count:0,earned:0,first:t});v.count++;v.earned+=p.pay}}
 p.phase="ready";p.due=t+waiting(s);delete p.started;delete p.dest;delete p.pay;delete p.manual;delete p.circuit;delete p.event}
const ACH=[
{id:"first",name:"First departure",desc:"Complete 1 flight",test:s=>s.flights>=1},
{id:"ten",name:"Local explorer",desc:"Visit 10 different airports",test:s=>Object.keys(s.visits).length>=10},
{id:"25",name:"Frequent flyer",desc:"Complete 25 flights",test:s=>s.flights>=25},
{id:"50",name:"Fifty destinations",desc:"Visit 50 different airports",test:s=>Object.keys(s.visits).length>=50},
{id:"fleet5",name:"Growing fleet",desc:"Own 5 aircraft",test:s=>s.planes.length>=5},
{id:"collect5",name:"Collector",desc:"Discover 5 aircraft models",test:s=>Object.keys(s.owned).filter(x=>!x.includes(":")).length>=5},
{id:"world",name:"Continental explorer",desc:"Visit airports on all 6 included regions",test:s=>new Set(Object.keys(s.visits).map(x=>airportBy[x].region)).size>=6},
...["North America","Europe","Asia","South America","Africa","Oceania"].map(r=>({id:"region:"+r,name:r+" explorer",desc:"Visit every included airport in "+r,test:s=>AIRPORTS.filter(a=>a.region===r&&a.code!==s.home).every(a=>s.visits[a.code])}))
];
function achieve(s,t){for(const a of ACH)if(!s.achievements[a.id]&&a.test(s))s.achievements[a.id]=t}
function advance(s,now){if(now<s.last){if(!hasTraffic(s))s.traffic=newTraffic(s.last);return 0;}const old=s.last,legacy=!hasTraffic(s);if(legacy)delete s.traffic;let jobs=s.jobs.filter(j=>j.end<=now).sort((a,b)=>a.end-b.end);const boundaries=[...jobs.map(j=>j.end),now];
 // Process events chronologically in each construction interval with a min heap.
 // The active fleet never has a hard cap. Rebuild heap only once per boundary.
 for(const lim of boundaries){const heap=[];const push=p=>{let i=heap.length;heap.push(p);while(i){let par=(i-1)>>1;if(heap[par].due<=p.due)break;heap[i]=heap[par];i=par;heap[i]=p}};
 const pop=()=>{let top=heap[0],last=heap.pop();if(heap.length){let i=0;heap[0]=last;while(true){let l=i*2+1,r=l+1;if(l>=heap.length)break;let k=r<heap.length&&heap[r].due<heap[l].due?r:l;if(heap[k].due>=heap[i].due)break;[heap[i],heap[k]]=[heap[k],heap[i]];i=k}}return top};
 for(const p of s.planes)if(p.due<=lim)push(p);
 while(heap.length){let p=pop(),t=p.due;if(p.phase==="flying")land(s,p,t);else depart(s,p,autoChoose(s,p,t),t,false);if(p.due<=lim)push(p)}
 advanceTraffic(s,lim);
 const finishing=jobs.filter(j=>j.end===lim&&s.jobs.includes(j)),previousInterval=visitorInterval(s.build);
 for(const j of finishing){s.build[j.id]=j.level;s.jobs=s.jobs.filter(x=>x!==j)}
 if(s.traffic&&finishing.length&&visitorInterval(s.build)<previousInterval)s.traffic.nextArrival=Math.min(s.traffic.nextArrival,lim+visitorDelay(s,visitorInterval(s.build),s.traffic.serial));
 }
 s.last=now;if(legacy)s.traffic=newTraffic(now);achieve(s,now);return now-old;
}
function manualDispatch(s,planeId,code,now){advance(s,now);const p=s.planes.find(p=>p.id===planeId);if(!p||p.phase!=="ready")return false;const a=options(s,p,now).find(a=>a.code===code);if(!a)return false;return depart(s,p,a,now,true)}
function hourly(s,t=Date.now()){return s.planes.reduce((acc,p)=>{const opts=s.build.ops&&s.strategy!=="random"?[autoChoose(s,p,t)]:options(s,p,t);let pay=0,ms=0;for(const a of opts){const q=quote(s,p,a);pay+=q.pay;ms+=q.ms+waiting(s)}return acc+pay/ms*3600000},0)}
function save(s){try{localStorage.setItem(SAVE_KEY,JSON.stringify(s));return true}catch(e){return false}}
function load(){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY));if(s?.version===1&&airportBy[s.home]&&Array.isArray(s.planes)&&s.planes.every(p=>modelBy[p.model]))return s}catch(e){}return null}
