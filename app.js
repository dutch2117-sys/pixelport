"use strict";
const $=id=>document.getElementById(id), esc=s=>String(s).replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
let s=load(),tab="airport",fleetTab="owned",marketFilter="all",ownedFilter="all",collectionFilter="all",passportTab="regions",boardSort="rate",passportSort="earned",passportRegion="all",passportSearch="",buildView="all",selection=null,homePick="PEA",lastRender=0,lastSave=0,toastTimer,weather={code:null,temp:null,checked:0,sunrise:null,sunset:null},saveOK=true;
let flightView="individual",batchScope="all",batchStrategy="group",boardFilter="all",boardRegion="all",groupEdit="",groupType="all",groupMemberFilter="all",groupPage=0,ownedGroup="all",mapRegion="all",mapStatus="all",mapCountry="all",mapAirport="",passportCountry="all";
const now=()=>Date.now();
function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),3300)}
function persist(){if(s)saveOK=save(s)}
function tick(){addPlayTime();if(!s)return;const t=now(),earned=s.earned,guestEarned=s.traffic?.earned||0,leaseEarned=s.partners?.leaseEarned||0,businessEarned=facilityEarned(s),holdEarned=holdingEarned(s),completed=s.jobs.length;advance(s,t);
 const income=s.earned-earned,guestIncome=s.traffic.earned-guestEarned,businessIncome=facilityEarned(s)-businessEarned,flightIncome=income-guestIncome-businessIncome-(holdingEarned(s)-holdEarned);
 // Steady business income updates the balance silently; avoid a toast every second.
 const visitIncome=guestIncome-((s.partners?.leaseEarned||0)-leaseEarned);if(flightIncome>0||visitIncome>0)toast("+"+money(flightIncome+visitIncome)+" · "+(flightIncome&&visitIncome?"Flights + visitors":visitIncome?"Visitor services":"Flight complete"));
 if(completed>s.jobs.length)toast("Construction completed");updateHud(t);
 if(tab!=="airport"&&t-lastRender>=1000&&!["SELECT","INPUT"].includes(document.activeElement?.tagName)&&!$("panelBody").matches(":active")){renderPanel(true);lastRender=t}
 if(t-lastSave>5000){persist();lastSave=t}if(t-weather.checked>30*60000)fetchWeather()}
function homeList(){let q=$("homeSearch").value.trim().toLowerCase(), matches=q?AIRPORTS.filter(a=>(a.city+" "+a.code+" "+a.country+" "+(COUNTRY_NAMES[a.country]||"")+" "+a.region).toLowerCase().includes(q)):["PEA","DSM","ORD","LAX","LHR","HND","SYD","FRA"].map(c=>airportBy[c]);if(!matches.some(a=>a.code===homePick)&&q==="")matches.unshift(airportBy[homePick]);$("homeList").innerHTML=matches.length?matches.map(a=>'<button data-home="'+a.code+'" class="'+(a.code===homePick?"sel":"")+'">'+esc(a.city)+' <small>('+a.code+')</small></button>').join(""):'<div class="sub">No matching airport.</div>'}
function welcome(){$("welcome").hidden=false;homeList();$("startButton").textContent="Open "+airportBy[homePick].city+" airport"}
$("homeSearch").addEventListener("input",homeList);$("homeList").addEventListener("click",e=>{let b=e.target.closest("[data-home]");if(!b)return;homePick=b.dataset.home;homeList();$("startButton").textContent="Open "+airportBy[homePick].city+" airport"});
$("cancelAirport").onclick=()=>{pendingSlot=0;$("welcome").hidden=true;$("cancelAirport").hidden=true};
$("startButton").onclick=()=>{
 if(pendingSlot){
  try{if(slotData(pendingSlot)){toast("This slot is already in use");return}}catch{toast("Unable to access slot");return}
  if(selectAirport(pendingSlot,initial(homePick)))setTab("board");return;
 }
 if(s)return;
 try{if(localStorage.getItem(slotKey(currentSlot))){toast("Existing save protected. Cannot overwrite.");return}}catch{}
 s=initial(homePick);activityAt=now();groupEdit="";groupNameDraft="";newGroupDraft="";batchScope="all";flightView="individual";$("welcome").hidden=true;persist();fetchWeather();updateHud(now());setTab("board");toast("Welcome! Choose your first flight.")};
function compactAC(n){return n<1e7?fmt(n):n<1e9?(n/1e6).toFixed(n<1e8?2:1).replace(/\.0+$/,"")+"M":n<1e12?(n/1e9).toFixed(2).replace(/\.0+$/,"")+"B":(n/1e12).toFixed(2)+"T"}
const STAGES=["","Local airstrip","Local airport","Expanded airport","Regional airfield","Regional airport","Regional hub","Regional jetport","Major regional hub"];
function updateHud(t){if(!s)return;const a=airportBy[s.home];$("airportLabel").textContent="S"+currentSlot+" · "+a.city.toUpperCase()+" · "+a.code+(s.careers?.title?" · "+s.careers.title:"");$("balance").textContent=compactAC(s.credits);$("balance").title=money(s.credits);$("balance").setAttribute("aria-label",money(s.credits));const revenues=revenueSummary(s,t),rate=revenues.reduce((sum,r)=>sum+r.rate,0);$("rate").textContent="~"+compactAC(rate)+" AC/hr";$("rate").title="Estimated "+money(rate)+"/hr; open income report";let ready=s.planes.filter(manualReady).length;$("readyCount").textContent=fmt(ready);$("readyCount").classList.toggle("has-ready",ready>0);$("flightsNav").setAttribute("aria-label","Flights, "+ready+" aircraft ready");const gs=groundStatus(s);$("fleetBadge").textContent=gs.ready+"/"+gs.capacity+" parked"+(gs.queued?" · "+gs.queued+" Q":"");$("fleetBadge").title=gs.holding+" circling · "+gs.deliveries+" awaiting delivery";$("fleetBadge").setAttribute("aria-label",gs.ready+" of "+gs.capacity+" owned stands occupied. "+gs.holding+" circling, "+gs.deliveries+" awaiting delivery. Open landing queue.");const cap=visitorCapacity(s.build),guestCount=s.traffic?.active.length||0;$("visitorBadge").hidden=false;$("visitorBadge").textContent="Visitors "+guestCount+"/"+cap+(s.partners?.active.length?" · +"+s.partners.active.length:"");$("visitorBadge").setAttribute("aria-label","Visiting aircraft, "+guestCount+" of "+cap+" stands occupied. Open traffic panel.");$("levelLabel").textContent=(s.build.globalcert?"Global hub":s.build.internationalcert?"International airport":s.build.certification?"Commercial airport":STAGES[s.build.run]||"Airport").toUpperCase();let local=new Date(t).toLocaleTimeString("en-US",{timeZone:a.tz,hour:"numeric",minute:"2-digit"});$("clockLabel").textContent=local+" · "+a.code+" #"+currentSlot;const st=weatherName(weather.code);$("weatherLabel").textContent=weather.code===null?(isDark(t)?"☾ Local night":"☀ Local day"):((st.type==="clear"&&isDark(t)?"☾":st.icon)+" "+Math.round(weather.temp)+"°C · "+st.label);$("weatherLabel").title=weather.code===null?"Live weather unavailable; local time only":"Weather by Open-Meteo";renderPortraitDashboard(t,revenues);}
function renderPortraitDashboard(t,revenues){
 const el=$("portraitDashboard");if(!el||tab!=="airport"||!s||el.matches(":active"))return;
 // Avoid building a hidden desktop dashboard on every animation tick.
 if(typeof matchMedia==="function"&&!matchMedia("(orientation: portrait) and (max-width: 900px)").matches)return;
 const ready=s.planes.filter(manualReady),regional=MODELS.filter(m=>m.tier),discovered=regional.filter(m=>s.owned[m.id]).length,missing=regional.filter(m=>!s.owned[m.id]),next=missing.find(m=>!requirement(s,m))||missing[0];
 const jobs=[...s.jobs].sort((a,b)=>a.end-b.end);
 let h='<div class="portrait-heading"><div><h2>'+esc(s.build.globalcert?"Global hub":s.build.internationalcert?"International airport":s.build.certification?"Commercial airport":STAGES[s.build.run]||"Airport")+'</h2><small>Runway '+s.build.run+'/8 · '+s.planes.length+' aircraft</small></div><span class="tag">'+discovered+'/12 regional</span></div>';
 h+='<div class="portrait-actions"><button data-dash="board" class="primary"><strong>'+ready.length+'</strong><span>Ready to dispatch</span></button><button data-dash="build"><strong>'+jobs.length+'/'+slots(s)+'</strong><span>Construction slots</span></button><button data-dash="income"><strong>'+compactAC(s.credits)+'</strong><span>Aero Credits</span></button></div>';
 const gs=groundStatus(s);h+='<div class="card dash-card"><div class="row"><div><b>Owned stands: '+gs.ready+'/'+gs.capacity+'</b><br><small>'+gs.holding+' circling · '+gs.deliveries+' awaiting delivery</small></div><button data-dash="queue">Landing queue</button></div></div>';
 h+='<div class="card dash-card"><div class="row"><b>Income per hour</b><button data-dash="income">Details</button></div>';
 for(const r of revenues)h+='<div class="income-row"><span><i class="income-dot income-'+r.id+'"></i>'+r.name+'</span><b>'+money(r.rate)+'</b></div>';
 h+='</div><div class="card dash-card"><div class="row"><b>Regional aircraft collection</b><span class="value">'+discovered+'/12</span></div><div class="bar"><i style="width:'+100*discovered/12+'%"></i></div>';
 if(next){const req=requirement(s,next);h+='<div class="row">'+modelIcon(next)+'<div class="fill"><b>'+esc(next.name)+'</b><br><small>'+(req?'Requires '+esc(req):'Next purchase: '+money(price(s,next)))+'</small></div></div>'}
 else h+='<small>All regional models collected. Continue upgrading your airport and fleet.</small>';
 h+='<button data-dash="regional" class="dash-full">View regional aircraft</button></div>';if(s.build.run>=7)h+='<div class="card dash-card"><div class="row"><b>Commercial aviation</b><span class="tag">'+COMMERCIAL.filter(m=>s.owned[m.id]).length+'/10</span></div><small>'+fmt(reputation(s))+' reputation · '+(s.build.certification?"Certified":"Certification available in Build")+'</small><button data-dash="commercial">Commercial market</button></div>';
 if(s.build.certification)h+='<div class="card dash-card"><div class="row"><b>International aviation</b><span class="tag">'+INTERNATIONAL.filter(m=>s.owned[m.id]).length+'/10</span></div><small>'+(s.build.internationalcert?"Certified":"International certification in Build")+'</small><button data-dash="international">International market</button></div>';
 if(s.build.internationalcert)h+='<div class="card dash-card"><div class="row"><b>Global hub</b><span class="tag">'+GLOBAL_FLEET.filter(m=>s.owned[m.id]).length+'/'+GLOBAL_FLEET.length+'</span></div><small>'+(s.build.globalcert?"Certified":"Global certification in Build")+'</small><button data-dash="global">Global market</button></div>';
 if(jobs.length){h+='<div class="card dash-card"><div class="row"><b>Active construction</b><button data-dash="build">Manage</button></div>';
 for(const j of jobs)h+='<div class="row income-row"><span>'+esc(buildingBy[j.id].name)+' · L'+j.level+'</span><b>'+timeText(j.end-t)+'</b></div>';
 h+='</div>'}
 const scroll=el.scrollTop;if(el.innerHTML!==h){el.innerHTML=h;el.scrollTop=scroll}
}
function weatherName(code){if(code===null)return {label:"Unavailable",icon:"☀",type:"clear"};if(code===0||code===1)return {label:"Clear",icon:"☀",type:"clear"};if(code===2||code===3)return {label:"Cloudy",icon:"☁",type:"cloud"};if(code===45||code===48)return {label:"Fog",icon:"≋",type:"fog"};if((code>=71&&code<=77)||code===85||code===86)return {label:"Snow",icon:"❄",type:"snow"};if(code>=95)return {label:"Storm",icon:"ϟ",type:"rain"};return {label:"Rain",icon:"☂",type:"rain"}}
async function fetchWeather(){if(!s)return;const a=airportBy[s.home],home=s.home;weather.checked=now();try{const q=new URLSearchParams({latitude:a.lat,longitude:a.lon,current:"temperature_2m,weather_code,is_day",daily:"sunrise,sunset",timezone:a.tz,forecast_days:"1"});const response=await fetch("https://api.open-meteo.com/v1/forecast?"+q,{signal:AbortSignal.timeout?AbortSignal.timeout(10000):undefined});if(!response.ok)throw Error("weather");const w=await response.json();if(home!==s?.home)return;weather={code:w.current.weather_code,temp:w.current.temperature_2m,checked:now(),sunrise:w.daily?.sunrise?.[0],sunset:w.daily?.sunset?.[0]};try{localStorage.setItem("pixelport-weather-"+home,JSON.stringify(weather))}catch(e){}updateHud(now())}catch(e){if(home!==s?.home)return;try{const w=JSON.parse(localStorage.getItem("pixelport-weather-"+home));if(w&&now()-w.checked<6*3600000)weather={...w,checked:now()}}catch(e){} }}
function hourLocal(t){if(!s)return 14;const a=airportBy[s.home];const parts=new Intl.DateTimeFormat("en-US",{timeZone:a.tz,hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(t);return +parts.find(p=>p.type==="hour").value+ +parts.find(p=>p.type==="minute").value/60}
function sunTimes(t){let rise=6.5,set=18.5;if(weather.sunrise&&weather.sunset){const d=new Date(t).toLocaleDateString("en-CA",{timeZone:airportBy[s.home].tz});let rh=weather.sunrise.slice(11,16).split(":").map(Number),sh=weather.sunset.slice(11,16).split(":").map(Number);if(rh.length===2&&sh.length===2){rise=rh[0]+rh[1]/60;set=sh[0]+sh[1]/60}}return [rise,set]}
function isDark(t){let h=hourLocal(t),[r,se]=sunTimes(t);return h<r||h>=se}
const panelTitles={stats:["FINANCES","Playtest statistics"],board:["DEPARTURES","Flight Board"],fleet:["AIRCRAFT","Fleet"],build:["DEVELOPMENT","Construction"],passport:["EXPLORE","Flight Passport"],collection:["DISCOVER","Aircraft Collection"],traffic:["AIRPORT SERVICES","Visiting Aircraft"],income:["FINANCES","Income Report"],activity:["AIRPORT SERVICES","Passenger & Cargo Report"],career:["AIRCRAFT RECORD","Aircraft career"],settings:["PIXELPORT 0.7.1","Settings"]};
function setTab(t,planeId=null,view="individual"){if(!s&&t!=="airport")return;
 // Opening Flights prioritizes departures; an explicit Fleet aircraft link still takes precedence.
 $("panel").classList.toggle("fullBoard",t==="board"||t==="build");
 $("panel").classList.toggle("fullBuild",t==="build");
 if(tab==="build"&&t!=="build"){buildStatus="unfinished";buildDetailsId="";buildMilestones=false;previewId=""}
 if(t==="board"){flightView=view;
  if(tab!=="board"){picks.clear();expandedPlane=null;showFilters=false;boardRegion=boardFilter="all"}
  if(planeId!==null){const p=s.planes.find(x=>x.id===planeId);if(p?.service)serviceMode=p.service.type;flightView=p?.service?"contracts":p?.phase==="flying"?"airborne":(p?.phase==="holding"||p?.phase==="delivering")?"queue":"individual";}
 selection=planeId??s.planes.find(manualReady)?.id??selection;}
 tab=t;$("game").classList.toggle("panelopen",tab!=="airport");$("panel").hidden=tab==="airport";document.querySelectorAll("#nav button").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));if(t==="airport"&&s)renderPortraitDashboard(now(),revenueSummary(s,now()));if(t!=="airport"){const d=panelTitles[t];$("panelEyebrow").textContent=d[0];$("panelTitle").textContent=d[1];renderPanel();if(t==="board"&&planeId!==null)$("plane-"+planeId)?.scrollIntoView?.({block:"center"});}}
$("nav").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(b)setTab(b.dataset.tab)});
$("closePanel").onclick=()=>setTab("airport");$("settings").onclick=()=>setTab("settings");$("visitorBadge").onclick=()=>setTab("traffic");$("fleetBadge").onclick=()=>{if(s){setTab("board",null,"queue")}};$("rate").onclick=()=>setTab("income");
function modelIcon(m,edition=false){return '<img class="planeIcon" alt="" src="'+spriteURL(m,edition)+'">'}
const spriteCache=new Map();
function spriteURL(m,edition){const key=m.id+":"+m.color+":"+edition;if(spriteCache.has(key))return spriteCache.get(key);const c=document.createElement("canvas");c.width=100;c.height=60;const g=c.getContext("2d");drawPlane(g,50,30,m,0,1.8,edition);const url=c.toDataURL();spriteCache.set(key,url);return url}
let lastPanelHtml="";
function renderPanel(preserve=false){if(!s||tab==="airport")return;const b=$("panelBody"),scroll=preserve?b.scrollTop:0,t=now();let html="";
 if(tab==="stats")html=studyHtml(t);else if(tab==="board")html=boardHtml(t);else if(tab==="fleet")html=fleetHtml(t);else if(tab==="build")html=buildHtml(t);else if(tab==="passport")html=passportHtml();else if(tab==="collection")html=collectionHtml(t);else if(tab==="settings")html=settingsHtml();else if(tab==="traffic")html=trafficHtml(t);else if(tab==="income")html=incomeHtml(t);else if(tab==="activity")html=activityHtml(t);else if(tab==="career")html=careerHtml(t);
 if(lastPanelHtml!==html){b.innerHTML=html;lastPanelHtml=html;b.scrollTop=scroll}else if(!preserve)b.scrollTop=0;
}
function missionLabel(m,a){if(assignment(m,a))return m.mission;if(m.cat==="Specialty")return "Specialty charter";if(m.cat==="Regional")return m.tier==="jet"?"Regional passenger jet":"Regional passenger service";if(m.cat==="Military")return a.event==="Airshow"?"Airshow demonstration":"Training / transfer";if(m.cat==="Historical")return "Heritage flight";if(m.cat==="Cargo")return "Cargo transport";return a.circuit?"Sightseeing":"Passenger service"}
function selector(id,label,opts,selected){return '<label class="control-label" for="'+id+'">'+label+'</label><select id="'+id+'" class="chooser" aria-label="'+label+'">'+opts.map(([v,n])=>'<option value="'+esc(v)+'" '+(v===selected?"selected":"")+'>'+esc(n)+'</option>').join("")+'</select>'}
function rateText(n){return Number.isFinite(n)?n.toLocaleString("en-US",{minimumFractionDigits:1,maximumFractionDigits:1}):"—"}
function groupOptions(includeAll=false){return [...(includeAll?[["all","All aircraft"]]:[]),["ungrouped","Ungrouped"],...s.groups.map(g=>[g.id,g.name])]}
function scopeName(scope){return scope==="all"?"All aircraft":scope==="ungrouped"?"Ungrouped":s.groups.find(g=>g.id===scope)?.name||"All aircraft"}
function phaseLabel(p){if(p.phase==="delivering")return "Delivery";return p.phase==="ready"?"Ready":p.phase==="flying"?"Flying":p.holdReason==="delivery"?"Awaiting delivery":"Circling"}
function phaseTimer(p,t){return p.phase==="ready"&&!autoEnabled(s,p)?"Manual only":p.phase==="holding"?timeText(t-p.holdSince):timeText(p.due-t)}
function phaseDetail(p){if(p.service)return (p.service.type==="contract"?"Contract":"Scheduled")+" · "+p.service.code+" · "+phaseLabel(p);if(p.phase==="delivering")return "Delivery in progress";if(p.phase==="flying"&&p.assignment)return modelFor(p).mission+" · "+(p.dest||"");return p.phase==="ready"?(autoEnabled(s,p)?"Auto departure":"Manual departure only"):p.phase==="flying"?"Returns from "+(airportBy[p.dest]?.city||"local circuit"):p.holdReason==="delivery"?"Waiting for a stand":"Circling · "+money(p.holdRate||0)+"/hr"}
function opsSummary(){const g=groundStatus(s),on=s.operations?.autoDispatch!==false;return '<div class="card ops-summary"><div class="row"><div><b>Auto dispatch</b><br><small>'+(on?"Enabled, unless disabled by group":"Manual departures only")+'</small></div><button data-auto-toggle aria-pressed="'+on+'" class="'+(on?"primary":"secondary")+'">'+(on?"On":"Off")+'</button></div><small>'+g.ready+'/'+g.capacity+' parked · '+g.airborne+' flying · '+g.holding+' circling'+(g.deliveries?' · '+g.deliveries+' deliveries':'')+'</small>'+(g.ready>=g.capacity?'<p class="sub hold-warning">Owned stands full. Returning aircraft circle until a stand opens.</p>':'')+'</div>'}
function deliveryHtml(t){
 const list=s.planes.filter(p=>p.phase==="delivering").sort((a,b)=>a.due-b.due);
 return list.length?'<div class="card"><b>Aircraft on order</b>'+list.map(p=>'<div class="row">'+modelIcon(modelFor(p))+'<span class="fill">'+esc(modelFor(p).name)+' #'+p.id+'</span><b>'+timeText(p.due-t)+'</b></div>').join("")+'</div>':"";
}
function queueHtml(t){const g=groundStatus(s),queue=holdingQueue(s);let h='<div class="card"><div class="row"><div><b>Landing queue</b><br><small>'+g.ready+'/'+g.capacity+' owned stands occupied</small></div><span class="value">'+money(g.rate)+'/hr</span></div><p class="sub">Aircraft circle at 10% of normal estimated flight income. Each departure opens a stand for the next aircraft in line. Trip income and passport stamps are credited upon landing. Visitors use separate stands.</p><button data-upgrade-apron>Expand owned stands</button></div>';
 if(!queue.length)return h+'<p class="sub">No aircraft waiting for a stand.</p>';
 for(let i=0;i<queue.length;i++){const p=queue[i],arrival=p.holdReason==="arrival";h+='<div class="card"><div class="row"><span class="tag hold-warning">#'+(i+1)+'</span>'+modelIcon(modelFor(p),p.edition)+'<div class="fill"><b>'+esc(modelFor(p).name)+' #'+p.id+'</b><br><small>'+phaseDetail(p)+' · '+timeText(t-p.holdSince)+'</small></div></div><small>'+(arrival?'Pending arrival: '+money(p.pay)+' · '+esc(airportBy[p.dest]?.city||"Local circuit"):'Purchased aircraft awaiting delivery · no holding income')+'</small></div>'}return h;}
function batchHtml(t){
 if(!groupOptions(true).some(([id])=>id===batchScope))batchScope="all";
 const scoped=s.planes.filter(p=>groupScopeMatches(p,batchScope)),plan=batchPlan(s,t,batchScope,batchStrategy),total=plan.reduce((n,p)=>n+p.pay,0),fresh=plan.filter(x=>x.fresh).length,latest=Math.max(0,...plan.map(p=>p.ms));
 let h='<div class="card dispatch-summary"><div class="row"><div><b>Departure center</b><br><small>'+scoped.length+' assigned to '+esc(scopeName(batchScope))+'</small></div><span class="tag">'+plan.length+' ready</span></div><div class="statgrid dispatch-stats"><div><strong>'+plan.length+'</strong><small>Ready to depart</small></div><div><strong>'+scoped.filter(p=>p.phase==="flying").length+'</strong><small>In flight</small></div><div><strong>'+scoped.filter(p=>p.phase==="holding").length+'</strong><small>In queue</small></div></div>'+selector("batchScope","Dispatch aircraft",groupOptions(true),batchScope)+selector("batchStrategy","Route strategy",[["group","Use fleet group preferences"],...STRATEGIES],batchStrategy)+'<div class="dispatch-total"><small>Estimated arrival earnings · standard pay</small><strong>'+money(total)+'</strong><small>'+fresh+' new destinations planned'+(latest?' · last return '+timeText(latest):'')+'</small></div><button class="primary dispatch-all" data-bulk-dispatch '+(!plan.length?"disabled":"")+'>Dispatch '+plan.length+' ready aircraft</button><button class="dispatch-all secondary" data-manage-groups>Manage fleet groups</button></div>';
 if(!plan.length)h+='<div class="sub">No aircraft in this selection are ready. Aircraft in the landing queue become ready when a stand opens.</div>';
 else{h+='<div class="listTitle">Planned flights</div>';const byId=new Map(s.planes.map(p=>[p.id,p]));for(const q of plan.slice(0,30)){const p=byId.get(q.id),m=modelFor(p);h+='<div class="card batch-row"><div class="row"><div class="fill"><b>'+esc(m.name)+' #'+p.id+'</b><br><small>'+esc(groupFor(s,p)?.name||"Ungrouped")+' · '+esc(q.circuit?"Local circuit":q.city+" ("+q.code+")")+'</small></div><div class="route-money"><span class="value">'+money(q.pay)+'</span><br><small>'+timeText(q.ms)+'</small></div></div>'+(q.mission?'<span class="tag event">'+esc(q.mission)+' +25%</span> ':"")+(q.fresh?'<span class="tag route-new">New destination</span>':'')+'</div>'}if(plan.length>30)h+='<p class="sub">+'+(plan.length-30)+' more aircraft included in this dispatch.</p>'}
 h+='<div class="sub">Select a group or dispatch all ready aircraft. Routes use the current Flight Board and aircraft range. Preferences apply to automatic flights after Operations center level 1.</div>';
 return h;
}
// Keep a snapshot of exactly the opportunities shown, even if a stand opens mid-dispatch.
const picks=new Map();
let expandedPlane=null,showFilters=false,visiblePlan=[],boardPeriod=-1;
const sorts=[["rate","Highest AC/hr"],["fresh","New destinations"],["pay","Highest payout"],["short","Shortest trip"],["long","Longest trip"],["event","Special events"],["distance","Nearest"],["few","Least visited"],["az","City A–Z"]];
try{const v=localStorage.getItem("pixelport-sort");if(sorts.some(([id])=>id===v))boardSort=v}catch{}
function readyTime(p){return p.readySince??(p.due-waiting(s))}
function planBoard(t){
 const period=Math.floor(t/BOARD_MS);
 if(boardPeriod!==period){picks.clear();boardPeriod=period}
 const used=activeDestinations(s),byModel=new Map();
 const plans=s.planes.filter(manualReady).sort((a,b)=>readyTime(a)-readyTime(b)||a.id-b.id).map(p=>{
  const m=modelFor(p),key=p.model+":"+!!p.edition;
  if(!byModel.has(key)){
   const rows=sortedRoutes(routeRows(s,p,t).filter(r=>r.reach&&(boardRegion==="all"||r.a.region===boardRegion)&&
    (boardFilter==="all"||boardFilter==="reachable"||boardFilter==="new"&&r.fresh||boardFilter==="events"&&r.a.boost>1||boardFilter==="missions"&&assignment(m,r.a))),boardSort);
   if(boardSort==="long")rows.sort((a,b)=>b.q.ms-a.q.ms);
   if(boardSort==="az")rows.sort((a,b)=>a.a.city.localeCompare(b.a.city));
   if(boardSort==="few")rows.sort((a,b)=>(s.visits[a.a.code]?.count||0)-(s.visits[b.a.code]?.count||0));
   byModel.set(key,rows);
  }
  const rows=byModel.get(key),choice=rows.find(r=>r.a.code===picks.get(p.id));
  if(choice)used.add(choice.a.code);
  return {p,m,rows,choice};
 });
 // Allocate scarce destinations to short-range aircraft first, preserving display order.
 for(const item of [...plans].sort((a,b)=>a.m.range-b.m.range)){
  if(item.choice)continue;
  item.choice=(boardSort==="fresh"&&item.rows.find(r=>r.fresh&&!used.has(r.a.code)))||item.rows[0];
  if(item.choice)used.add(item.choice.a.code);
 }
 return plans;
}
function routeHourly(r){
 const n=Math.round(60*r.rate);
 return (n>=1e6?+(n/1e6).toFixed(2)+"M":n>=10000?+(n/1000).toFixed(1)+"K":fmt(n))+" AC/hr";
}
function trip(ms){const mins=Math.ceil(ms/60000);if(mins>=1440)return Math.floor(mins/1440)+"d "+Math.floor(mins%1440/60)+"h";return (mins>=60?Math.floor(mins/60)+"h ":"")+mins%60+"m"}
function flightRow({p,m,rows,choice:r},t){
 const open=expandedPlane===p.id,mins=Math.max(0,Math.floor((t-readyTime(p))/60000));
 let h='<div class="fbRow" id="plane-'+p.id+'"><div class="fbName">'+modelIcon(m,p.edition)+'<div><b>'+esc(m.name)+(p.edition?" ★":"")+'</b><small>#'+p.id+' · Idle '+(mins>=60?trip(mins*60000):mins+'m')+'</small><small class="fbSpecs">'+fmt(m.range)+' mi · '+m.speed+' mph</small></div></div><span>'+fmt(m.range)+' mi</span><span>'+m.speed+' mph</span>';
 if(!r)return h+'<button class="fbNone" data-reset-routes>No matches · Clear filters</button></div>';
 const a=r.a;
 h+='<button class="fbPick" data-expand="'+p.id+'" aria-expanded="'+open+'" aria-label="Change flight for aircraft '+p.id+', '+esc(a.city)+'"><b>'+esc(a.code)+'</b><i>'+(r.fresh?'NEW':'')+'</i><span>'+trip(r.q.ms)+'</span><strong>'+routeHourly(r)+'</strong>'+(open?'▴':'▾')+'</button><button class="fbFly" data-plane="'+p.id+'" data-dispatch="'+a.code+'">Fly +5%</button></div>';
 if(open){
  h+='<section class="fbOptions"><small>Round trip · includes manual bonus · refresh in '+trip(BOARD_MS-t%BOARD_MS)+'</small>';
  for(const v of rows){
   const x=v.a;
   h+='<button data-pick="'+p.id+'" data-code="'+x.code+'" aria-pressed="'+(v===r)+'"><span><b>'+esc(x.code+' · '+(x.circuit?'Local circuit':x.city))+'</b> '+(v.fresh?'NEW':'')+'<small>'+esc(COUNTRY_NAMES[x.country]||x.country)+' · '+fmt(x.miles)+' mi · '+esc(missionLabel(m,x))+'</small><small>'+[v.bestRate?'Best rate':'',v.bestPay?'Top payout':'',assignment(m,x)?'Assignment +25%':'',x.event?esc(x.event):''].filter(Boolean).join(' · ')+'</small></span><span>'+trip(v.q.ms)+' · '+money(v.q.pay)+'<small>'+routeHourly(v)+'</small></span></button>';
  }
  const distant=routeRows(s,p,t).filter(v=>!v.reach&&(boardRegion==="all"||v.a.region===boardRegion));
  if(distant.length)h+='<details><summary>Beyond this aircraft’s range ('+distant.length+')</summary>'+distant.map(v=>'<p>'+esc(v.a.code+' · '+v.a.city)+' · '+fmt(v.a.miles)+' mi required</p>').join("")+'</details>';
  h+='</section>';
 }
 return h;
}
let serviceMode="contract",servicePlane=0,serviceCode="";
function servicesHtml(t){
 const caps=serviceCaps(s),type=serviceMode,active=s.planes.filter(p=>p.service?.type===type);
 let html='<div class="tabs"><button data-service-mode="contract" class="'+(type==="contract"?"on":"")+'">Contracts '+serviceCount(s,"contract")+'/'+caps.contract+'</button><button data-service-mode="schedule" class="'+(type==="schedule"?"on":"")+'">Schedules '+serviceCount(s,"schedule")+'/'+caps.schedule+'</button></div>';
 if(!s.build.routeoffice)return html+'<div class="card"><b>Route Office</b><p class="sub">Build the Route Office to unlock two schedules and one destination contract. Requires Operations center and Regional terminal level 1.</p><button data-route-office>View construction</button></div>';
 html+='<div class="card"><b>'+(type==="contract"?"Fixed-term destination contracts":"Permanent scheduled service")+'</b><p class="sub">'+(type==="contract"?"One passenger or cargo aircraft per contract. Earn 80% of its premium per trip, with the remainder at successful completion.":"Repeat a destination after five visits at normal pay. No event or manual bonus.")+' Both dispatch automatically, including offline and when general auto dispatch is off. Normal turnaround and landing queues apply.</p><button data-route-office>Route Office · L'+s.build.routeoffice+'</button></div>';
 for(const p of active){
  const c=p.service,expired=c.type==="contract"&&t>=c.end;
  const status=p.phase==="flying"?"Returns in "+timeText(p.due-t):p.phase==="holding"?"Waiting to land":"Departs in "+timeText(p.due-t);
  html+='<div class="card"><div class="row">'+modelIcon(modelFor(p))+'<div class="fill"><b>'+esc(modelFor(p).name)+' #'+p.id+' · '+c.code+'</b><br><small>'+esc(airportBy[c.code].city)+' · '+status+'</small></div><span class="tag">'+(c.type==="contract"?"+"+Math.round(c.premium*100)+"%":"Schedule")+'</span></div>';
  if(c.type==="contract"){const fee=cancelFee(s,p,t);html+='<p class="sub">'+(expired?"Term ended · settle after landing":timeText(c.end-t)+" left")+' · '+c.trips+' completed trips · '+money(c.bank)+' deferred bonus</p>'+(expired?"":'<button data-cancel-contract="'+p.id+'" '+(s.credits<fee?"disabled":"")+'>Cancel · '+money(fee)+'</button>');}
  else html+='<small>Estimated '+money(serviceRateEstimate(s,p,t))+'/hr incl. turnaround</small><br><button data-stop-schedule="'+p.id+'">Stop service</button>';
  html+='</div>';
 }
 if(type==="contract")html+='<div class="card"><small>'+fmt(s.serviceStats.completed)+' fulfilled · '+money(s.serviceStats.bonus)+' completion bonuses · '+money(s.serviceStats.fees)+' cancellation fees</small></div>';
 if(active.length>=caps[type])return html+'<p class="sub">All slots occupied. Upgrade the Route Office or finish an assignment.</p>';
 const ready=s.planes.filter(p=>manualReady(p)&&(type!=="contract"||routeKind(modelFor(p))));
 if(!ready.length)return html+'<p class="sub">No eligible uncommitted aircraft parked. Wait for an arrival or turn off auto dispatch to choose one.</p>';
 if(!ready.some(p=>p.id===servicePlane)){servicePlane=ready[0].id;serviceCode=""}
 const p=ready.find(p=>p.id===servicePlane);
 html+='<div class="card">'+selector("servicePlane","Assign parked aircraft",ready.map(q=>[String(q.id),modelFor(q).name+" #"+q.id]),String(servicePlane));
 if(type==="schedule"){
  const destinations=scheduleDestinations(s,p).sort((a,b)=>(s.visits[b.code]?.count||0)-(s.visits[a.code]?.count||0)||a.miles-b.miles);
  if(!destinations.length)return html+'<p>Fly to a reachable destination five times to unlock it.</p></div>';
  if(!destinations.some(a=>a.code===serviceCode))serviceCode=destinations[0].code;
  const a=destinations.find(a=>a.code===serviceCode),q=quote(s,p,a,false);
  html+=selector("serviceCode","Destination",destinations.map(x=>[x.code,x.code+" · "+x.city+" ("+s.visits[x.code].count+" visits)"]),serviceCode)+'<p class="sub">'+trip(q.ms)+' round trip · '+money(q.pay)+' · '+money(q.pay*HOUR_MS/(q.ms+waiting(s)))+'/hr</p><button class="primary" data-start-schedule="'+p.id+'" data-code="'+a.code+'">Start schedule</button></div>';
 }else{
  html+='<small>Offers refresh in '+timeText(CONTRACT_REFRESH-t%CONTRACT_REFRESH)+'. Estimates assume normal turnaround and no congestion.</small></div>';
  const offers=contractOffers(s,p,t);
  if(!offers.length)html+='<p class="sub">No suitable offers. Try another aircraft or check after refresh.</p>';
  for(const q of offers)html+='<div class="card"><div class="row"><div><b>'+q.code+' · '+esc(airportBy[q.code].city)+'</b><br><small>'+q.kind+' · '+timeText(q.hours*HOUR_MS)+(q.renewal?" · Renewal":!s.visits[q.code]?" · Invitation":"")+'</small></div><span class="tag">+'+Math.round(q.premium*100)+'%</span></div><p class="sub">'+money(q.base+q.upfront)+' per landed trip · '+money(q.deferred)+' deferred per trip · '+trip(q.ms)+' round trip</p><small>Estimated total '+money(q.estimated)+' · initial cancellation fee '+money(q.fee)+'</small><br><button class="primary" data-accept-contract="'+p.id+'" data-offer="'+q.id+'">Accept contract</button></div>';
 }
 return html;
}
function boardHtml(t){
 const ready=flightView==="individual",plans=ready?planBoard(t):[];
 visiblePlan=plans.filter(x=>x.choice).map(x=>({id:x.p.id,code:x.choice.a.code}));
 const count=s.planes.filter(manualReady).length;
 let h='<div class="fbSticky"><div class="fbTop"><b>✈ Flight Board</b>';
 if(ready)h+=selector("boardSort","Sort opportunities",sorts,boardSort)+'<button data-filters aria-label="Route filters" aria-expanded="'+showFilters+'">'+(boardFilter!=="all"||boardRegion!=="all"?'● ':'')+'☰</button><button class="fbAll" title="Standard pay for all displayed routes" data-send-all '+(visiblePlan.length?'':'disabled')+'>Dispatch All'+(visiblePlan.length!==count?' ('+visiblePlan.length+')':'')+'</button>';
 h+='<button data-close-board aria-label="Close Flight Board">×</button></div><div class="fbNav">'+[["individual","Ready "+count],["airborne","Airborne"],["queue","Holding"],["contracts","Contracts"],["batch","Operations"]].map(([id,n])=>'<button data-flight-view="'+id+'" aria-pressed="'+(flightView===id)+'">'+n+'</button>').join("")+'</div>';
 if(!ready){
  h+='</div><div class="fbBody">';
  if(flightView==="batch")h+=opsSummary()+(s.build.ops?selector("strategy","Ungrouped automatic dispatch",STRATEGIES,s.strategy):"")+batchHtml(t);
  if(flightView==="queue")h+=queueHtml(t)+deliveryHtml(t);
  if(flightView==="contracts")h+=servicesHtml(t);
  if(flightView==="airborne")h+=[...s.planes].filter(p=>p.phase==="flying").sort((a,b)=>a.due-b.due).map(p=>'<div class="card row" id="plane-'+p.id+'">'+modelIcon(modelFor(p),p.edition)+'<div class="fill"><b>'+esc(modelFor(p).name)+' #'+p.id+'</b><small> · '+esc(p.dest+' '+(airportBy[p.dest]?.city||''))+'</small></div><div>'+phaseTimer(p,t)+'<br><small>'+money(p.pay)+'</small></div></div>').join("")||'<p>No aircraft airborne.</p>';
  return h+'</div>';
 }
 h+='<div class="fbRow fbColumns"><b>Aircraft</b><span>Range</span><span>Speed</span><b>Flight opportunity</b></div></div>';
 if(showFilters)h+='<div class="fbBody">'+selector("boardFilter","Show routes",[["all","All reachable"],["new","Unvisited"],["events","Special events"],["missions","Assignments (+25%)"]],boardFilter)+selector("boardRegion","Destination region",[["all","All regions"],...[...new Set(AIRPORTS.map(a=>a.region))].map(x=>[x,x])],boardRegion)+'<p>Refresh in '+trip(BOARD_MS-t%BOARD_MS)+'. Fly earns +5%. Dispatch All uses the displayed routes at standard pay.</p><button data-reset-routes>Clear filters</button></div>';
 return h+(plans.map(x=>flightRow(x,t)).join("")||'<div class="fbBody"><p>No aircraft ready. Check Airborne for return times.</p><button data-flight-view="airborne">View airborne aircraft</button></div>');
}
function groupMatch(p){const m=modelFor(p);return groupType==="all"||groupType==="regional"&&!!m.tier||groupType==="commercial"&&m.commercial||groupType==="classic"&&!m.tier&&!m.aviation&&!m.commercial||groupType==="turboprop"&&m.tier==="turboprop"||groupType==="jet"&&m.tier==="jet"||groupType==="model:"+p.model||groupType==="cat:"+m.cat}
function groupMembers(){return s.planes.filter(p=>groupMatch(p)&&(groupMemberFilter==="all"||groupMemberFilter==="this"&&p.groupId===groupEdit||groupMemberFilter==="ungrouped"&&!p.groupId))}
let groupNameDraft="",newGroupDraft="";
function groupsHtml(t){
 if(!s.groups.some(g=>g.id===groupEdit)){groupEdit=s.groups[0]?.id||"";groupNameDraft=s.groups[0]?.name||"";}
 const g=s.groups.find(x=>x.id===groupEdit);
 let h='<div class="card"><b>Create fleet group</b><input class="search group-input" id="newGroupName" maxlength="36" aria-label="New group name" placeholder="e.g. Regional explorers" value="'+esc(newGroupDraft)+'"><button class="primary dispatch-all" data-create-group>Create group</button><p class="sub">One aircraft can belong to one group. Group strategies guide batch dispatch and, after Operations center level 1, automatic departures.</p></div>';
 if(!g)return h+'<div class="sub">Create your first group to assign aircraft and set its route preference. Existing aircraft start ungrouped.</div>';
 let count=s.planes.filter(p=>p.groupId===g.id).length,ready=s.planes.filter(p=>p.groupId===g.id&&manualReady(p)).length;
 h+=selector("groupEdit","Manage group",s.groups.map(x=>[x.id,x.name+" ("+s.planes.filter(p=>p.groupId===x.id).length+")"]),groupEdit);
 h+='<div class="card group-editor"><div class="row"><b>'+esc(g.name)+'</b><span class="tag">'+ready+'/'+count+' ready</span></div><label class="control-label" for="groupName">Group name</label><div class="group-rename"><input class="search" id="groupName" maxlength="36" value="'+esc(groupNameDraft||g.name)+'"><button data-rename-group>Rename</button></div>'+selector("groupStrategy","Preferred routes",STRATEGIES,g.strategy)+selector("groupSecondary","Secondary objective",[["","Default tie-break"],...STRATEGIES.filter(x=>x[0]!=="random")],g.secondary||"")+selector("groupRegion","Preferred geography",[["all","Any region"],...[...new Set(AIRPORTS.map(a=>a.region))].map(x=>[x,x])],g.region||"all")+selector("groupDuration","Preferred trip duration",[["any","Any duration"],["short","30 min or less"],["medium","30 min–2 hours"],["long","Over 2 hours"]],g.duration||"any")+selector("groupAuto","Automatic departures",[["on","Follow airport setting"],["off","Manual only"]],g.autoDispatch===false?"off":"on")+'<small>Airport auto dispatch is '+(s.operations.autoDispatch?"on":"off")+'.</small><button class="primary dispatch-all" data-dispatch-group="'+g.id+'">Preview group departures</button><button class="dispatch-all secondary" data-delete-group>Delete group</button></div>';
 h+='<div class="card"><b>Assign aircraft</b><p class="sub">Filter by aircraft type, then move matching aircraft into this group or assign them individually. Flights already in progress are unaffected.</p>'+selector("groupType","Aircraft type",[["all","All types"],["regional","Regional aircraft"],["commercial","Commercial aircraft"],["turboprop","Regional turboprops"],["jet","Regional jets"],["classic","Original fleet"],...new Set(MODELS.map(m=>m.cat))].map(x=>Array.isArray(x)?x:["cat:"+x,x]).concat(MODELS.map(m=>["model:"+m.id,m.name])),groupType)+selector("groupMemberFilter","Current membership",[["all","All aircraft"],["ungrouped","Ungrouped only"],["this","In this group"]],groupMemberFilter);
 const members=groupMembers(),movable=members.filter(p=>p.groupId!==g.id).length,removable=members.filter(p=>p.groupId===g.id).length;
 h+='<div class="group-actions"><button data-group-move '+(!movable?"disabled":"")+'>Move '+movable+' matching</button><button data-group-remove '+(!removable?"disabled":"")+'>Ungroup '+removable+'</button></div></div>';
 const pageSize=20,maxPage=Math.max(0,Math.ceil(members.length/pageSize)-1);groupPage=Math.min(groupPage,maxPage);
 if(!members.length)h+='<p class="sub">No matching aircraft.</p>';
 for(const p of members.slice(groupPage*pageSize,(groupPage+1)*pageSize)){const m=modelFor(p),assigned=p.groupId||"ungrouped";h+='<div class="card group-member"><div class="row">'+modelIcon(m,p.edition)+'<div class="fill"><b>'+esc(m.name)+' #'+p.id+'</b><br><small>'+phaseLabel(p)+'</small></div></div>'+selector("groupAssign-"+p.id,"Assign aircraft #"+p.id,groupOptions(),assigned)+'</div>'}
 if(maxPage)h+='<div class="row group-pagination"><button data-group-page="-1" '+(!groupPage?"disabled":"")+'>Previous</button><small>Page '+(groupPage+1)+' of '+(maxPage+1)+'</small><button data-group-page="1" '+(groupPage===maxPage?"disabled":"")+'>Next</button></div>';
 return h;
}
let careerPick=0,careerReturn="owned",careerNameDraft="",fleetPage=0,archivePage=0,fleetOrder="id",collectionView="catalog",saleMode=false,saleSelection=new Set();
const FLEET_PAGE=20;
function fleetPageNav(page,total,kind){const pages=Math.max(1,Math.ceil(total/FLEET_PAGE));return pages<=1?"":'<div class="row career-pages"><button data-'+kind+'-page="-1" '+(page<=0?"disabled":"")+'>Previous</button><small>Page '+(page+1)+' / '+pages+' · '+total+' records</small><button data-'+kind+'-page="1" '+(page>=pages-1?"disabled":"")+'>Next</button></div>'}
function fleetSort(list){
 const key=fleetOrder;return [...list].sort((a,b)=>key==="name"?modelFor(a).name.localeCompare(modelFor(b).name)||a.id-b.id:key==="trips"?(b.career?.flights||0)-(a.career?.flights||0)||a.id-b.id:key==="earned"?(b.career?.earned||0)-(a.career?.earned||0)||a.id-b.id:key==="ready"?Number(manualReady(b))-Number(manualReady(a))||a.id-b.id:a.id-b.id)
}
function currentCareer(){return s.planes.find(p=>p.id===careerPick)||s.careers.museum.find(p=>p.id===careerPick)||s.careers.archive.find(p=>p.id===careerPick)}
function careerHtml(t){
 const p=currentCareer();if(!p)return '<p class="sub">Record unavailable.</p><button data-career-back>Back</button>';
 const m=modelFor(p),c=p.career||{},active=s.planes.includes(p),retired=s.careers.museum.includes(p),sale=resaleQuote(p),cost=careerCost(p),req=active&&!disposalEligible(p)?"Parked, uncommitted aircraft only":active&&s.planes.length<=1?"Keep at least one active aircraft":"",places=Object.keys(c.places||{}).filter(x=>airportBy[x]);
 let h='<button data-career-back>‹ Back</button><div class="card"><div class="row">'+modelIcon(m,p.edition)+'<div class="fill"><b>'+esc(m.name)+(p.edition?' ★':'')+'</b><br><small>'+careerRegistration(p)+' · '+(active?phaseDetail(p):retired?"Museum exhibit":"Sold / archived")+'</small></div></div><p class="sub">'+(p.nickname?esc(p.nickname):"Unnamed aircraft")+'</p>';
 if(active||retired)h+='<div class="row"><input class="search" id="aircraftNickname" maxlength="32" aria-label="Aircraft nickname" placeholder="Give this aircraft a nickname" value="'+esc(careerNameDraft)+'"><button data-rename-plane>Save</button></div>';
 h+='<small>Acquired: '+(p.purchased?new Date(p.purchased).toISOString().slice(0,10):"Not tracked")+' · '+(cost.estimated?"Conservative cost estimate: ":"Paid: ")+money(cost.cost)+'</small></div>';
 h+='<div class="statgrid">'+[["Completed trips",fmt(c.flights||0)],["Flight income",money(c.earned||0)],["Unique airports",fmt(places.length)],["Distance since update",fmt(c.miles||0)+" mi"],["Flight time since update",timeText(c.durationMs||0)],["Career since",new Date(c.since||s.careers.since).toISOString().slice(0,10)]].map(([name,value])=>'<div><strong>'+value+'</strong><small>'+name+'</small></div>').join("")+'</div>';
 h+='<div class="card"><b>Career milestones</b><div class="details">'+[1,25,100,500,1000].map(n=>'<span class="'+((c.flights||0)>=n?'green':'')+'">'+((c.flights||0)>=n?'✓ ':'○ ')+n+' trips</span>').join("")+'</div><small>Only individual records actually tracked are shown. Older flight time and mileage are unavailable.</small></div>';
 if(places.length)h+='<div class="card"><b>Destinations flown · '+places.length+'</b><div class="details">'+places.slice(0,60).map(code=>'<span title="'+esc(airportBy[code].city)+'">'+code+'</span>').join("")+(places.length>60?'<span>+'+(places.length-60)+' more</span>':'')+'</div></div>';
 if(active){h+='<div class="card"><b>Manage aircraft</b><p class="sub">'+(req||"Sell for 75% of recorded purchase cost or place in the museum. Collection credit and career history are retained.")+'</p><div class="row"><div><b>'+money(sale.pay)+'</b><br><small>'+(sale.estimated?"Legacy estimate":"Resale value")+'</small></div><button data-sell-one="'+p.id+'" '+(req?"disabled":"")+'>Sell</button></div><div class="row"><small>'+s.careers.museum.length+' / '+museumCapacity(s)+' museum spaces</small><button data-retire-plane="'+p.id+'" '+(req||s.careers.museum.length>=museumCapacity(s)?"disabled":"")+'>Retire to museum</button></div></div>'}
 if(retired){const cost=restorationCost(p),req=requirement(s,m);h+='<div class="card"><b>Restore to fleet</b><p class="sub">Preserve registration, history and original purchase cost. Returns through the normal ground queue if needed.</p><div class="row"><span>'+money(cost)+'</span><button data-restore-plane="'+p.id+'" '+(req||s.credits<cost?"disabled":"")+'>Restore</button></div>'+(req?'<small>Requires '+esc(req)+'</small>':'')+'</div>'}
 if(!active&&!retired)h+='<div class="card"><b>Sold for '+money(p.salePay||0)+'</b><p class="sub">Archived on '+new Date(p.soldAt).toISOString().slice(0,10)+'. This airframe is no longer owned. Your collection credit remains.</p></div>';
 return h;
}
function museumHtml(t){
 const a=s.careers.museum,level=s.build.museum||0;let h='<div class="statgrid"><div><strong>'+a.length+' / '+museumCapacity(s)+'</strong><small>Display spaces</small></div><div><strong>+'+Math.round(100*museumBonus(s))+'%</strong><small>Exhibit admission bonus</small></div><div><strong>'+money(baseRate(s,buildingBy.museum,level))+'/hr</strong><small>Museum admissions</small></div><div><strong>'+new Set(a.map(p=>p.model)).size+'</strong><small>Distinct exhibits</small></div></div><div class="card"><p class="sub">Retire parked, uncommitted aircraft from My fleet → Career. Historical aircraft, special liveries, completed sets and notable careers improve admissions; duplicate exhibits contribute less. Exhibits do not use aircraft stands.</p><button data-museum-build>Upgrade museum</button> <button data-museum-fleet>My fleet</button></div>';
 if(!a.length)return h+'<p class="sub">No retired aircraft on display yet.</p>';
 return h+a.map(p=>'<div class="card row">'+modelIcon(modelFor(p),p.edition)+'<div class="fill"><b>'+esc(p.nickname||modelFor(p).name)+(p.edition?' ★':'')+'</b><br><small>'+careerRegistration(p)+' · '+fmt(p.career?.flights||0)+' trips</small></div><button data-career="'+p.id+'" data-career-origin="museum">Career</button></div>').join("");
}
function archiveHtml(){const a=[...s.careers.archive].reverse();archivePage=Math.min(archivePage,Math.max(0,Math.ceil(a.length/FLEET_PAGE)-1));let h='<p class="sub">Sold aircraft retain a permanent record. '+money(s.careers.sales)+' received from sales.</p>'+fleetPageNav(archivePage,a.length,"archive");
 if(!a.length)return h+'<p class="sub">No aircraft have been sold.</p>';
 return h+a.slice(archivePage*FLEET_PAGE,(archivePage+1)*FLEET_PAGE).map(p=>'<div class="card row">'+modelIcon(modelFor(p),p.edition)+'<div class="fill"><b>'+esc(p.nickname||modelFor(p).name)+'</b><br><small>'+careerRegistration(p)+' · '+money(p.salePay)+' resale</small></div><button data-career="'+p.id+'" data-career-origin="archive">Career</button></div>').join("")+fleetPageNav(archivePage,a.length,"archive");
}
function careerGoalsHtml(t){
 const c=s.careers,progress=careerProgress(s);let h='<div class="card"><b>Collector & career goals</b><p class="sub">Earn AC, reputation and exclusive airport titles. Claim once when completed; existing verified achievements count. Awards are separate from operating income.</p>'+selector("careerTitle","Airport nameplate",[["","None"],...earnedCareerTitles(s).map(x=>[x,x])],c.title)+'</div>';
 const goalCard=(id,g,n)=>'<div class="card"><div class="row"><div class="fill"><b>'+esc(g.name)+'</b><br><small>'+fmt(Math.min(n,g.target))+' / '+fmt(g.target)+' · '+money(g.pay)+' · +'+g.rep+' rep'+(g.title?' · '+esc(g.title):'')+'</small></div>'+(c.claimed[id]?'<span class="tag">Claimed</span>':'<button data-claim-goal="'+esc(id)+'" '+(n>=g.target?"":"disabled")+'>Claim</button>')+'</div><div class="bar"><i style="width:'+Math.min(100,100*n/g.target)+'%"></i></div></div>';
 for(const [kind,g] of Object.entries(PERIOD_GOALS)){const key=kind+":"+periodKey(t,kind);h+='<small class="sub">Resets in '+timeText(periodEnd(t,kind)-t)+' · no streak requirement</small>'+goalCard(key,g,c.periods[key]||0)}
 for(const [key,kind] of Object.entries(c.pending))if(key!==kind+":"+periodKey(t,kind))h+=goalCard(key,{...PERIOD_GOALS[kind],name:PERIOD_GOALS[kind].name+" · previous period"},PERIOD_GOALS[kind].target);
 for(const g of CAREER_GOALS)h+=goalCard(g.id,g,c.eligible[g.id]?g.target:progress[g.kind]);
 return h;
}
// Compact market and fleet controls; collection progress is in the category selector.
let marketPage=0,marketQuery="";
const MARKET_PAGE=20;
function marketMatches(m,f){
 return aviationMatch(m,f)||f==="all"||f==="global"&&m.global||f==="research"&&m.experimental||f==="international"&&m.international&&!m.global||f==="commercial"&&m.commercial&&!m.international||f==="regional"&&m.tier||f==="turboprop"&&m.tier==="turboprop"||f==="jet"&&m.tier==="jet"||f==="available"&&!requirement(s,m)||f==="uncollected"&&!s.owned[m.id]||f==="classic"&&!m.tier&&!m.aviation&&!m.commercial
}
function marketCategories(){
 const categories=[["all","All aircraft"],["classic","Original fleet"],["regional","Regional aircraft"],["turboprop","Regional turboprops"],["jet","Regional jets"],["aviation","Aviation collection"],...aviationFilters().filter(([v])=>v!=="aviation"),["commercial","Commercial jets"],["international","International & specialist"],["global","Global hub aircraft"],["research","Research aircraft"],["available","Unlocked"],["uncollected","Not collected"]];
 return categories.map(([id,label])=>{const list=MODELS.filter(m=>marketMatches(m,id));return [id,label+(id==="available"||id==="uncollected"?" ("+list.length+")":" · "+list.filter(m=>s.owned[m.id]).length+"/"+list.length)]});
}
function marketNav(page,total){const pages=Math.max(1,Math.ceil(total/MARKET_PAGE));return pages<=1?"":'<div class="row career-pages"><button data-market-page="-1" '+(page<=0?"disabled":"")+'>Previous</button><small>Page '+(page+1)+' / '+pages+' · '+total+' models</small><button data-market-page="1" '+(page>=pages-1?"disabled":"")+'>Next</button></div>'}
function fleetHtml(t){let h='<div class="tabs fleetTabs">'+[["owned","My fleet"],["groups","Groups"],["market","Market"],["special","Special"],["archive","Records"]].map(([id,name])=>'<button data-fleet-tab="'+id+'" class="'+(fleetTab===id?"on":"")+'">'+name+'</button>').join("")+'</div>';
 if(fleetTab==="groups")return h+groupsHtml(t);
 if(fleetTab==="archive")return h+archiveHtml();
 if(fleetTab==="owned"){
 const deliveries=s.planes.filter(p=>p.phase==="delivering").sort((a,b)=>a.due-b.due),ready=s.planes.filter(p=>p.phase==="ready").length;
 h+='<div class="fleetSummary"><span><b>'+s.planes.length+'</b> aircraft · '+ready+' parked</span><button data-fleet-tab="market">Market</button></div>';
 if(deliveries.length)h+='<button class="fleetDelivery" data-fleet-deliveries>Aircraft on order: '+deliveries.length+' · next '+timeText(deliveries[0].due-t)+'</button>';
 if(!groupOptions(true).some(([id])=>id===ownedGroup))ownedGroup="all";
 h+='<div class="fleetControls"><div>'+selector("ownedFilter","Status",[["all","All aircraft"],["ready","Ready to depart"],["delivering","Scheduled delivery"],["flying","In flight"],["holding","Holding / awaiting delivery"]],ownedFilter)+'</div><div>'+selector("ownedGroup","Group",groupOptions(true),ownedGroup)+'</div><div>'+selector("fleetOrder","Sort",[["id","Registration"],["ready","Ready first"],["name","Aircraft model"],["trips","Most trips"],["earned","Highest career income"]],fleetOrder)+'</div></div>';
 const listed=fleetSort(s.planes.filter(p=>(ownedFilter==="all"||p.phase===ownedFilter)&&groupScopeMatches(p,ownedGroup)));
 fleetPage=Math.min(fleetPage,Math.max(0,Math.ceil(listed.length/FLEET_PAGE)-1));for(const id of saleSelection)if(!s.planes.some(p=>p.id===id&&disposalEligible(p)))saleSelection.delete(id);
 h+='<div class="fleetActions"><button data-sale-mode aria-pressed="'+saleMode+'">'+(saleMode?"Cancel selection":"Sell aircraft")+'</button><button data-museum>Museum</button><span>'+listed.length+' shown</span></div>';
 if(saleMode){const plan=disposalPlan(s,[...saleSelection]);h+='<div class="row"><small>'+saleSelection.size+' selected · '+(plan?money(plan.pay):"Keep one active aircraft")+'</small><button data-sell-bulk '+(plan?"":"disabled")+'>Sell selected</button></div>'}
 if(!listed.length)h+='<p class="sub">No aircraft in this status.</p>';h+=fleetPageNav(fleetPage,listed.length,"fleet");
 h+='<div class="fleetList">';
 for(const p of listed.slice(fleetPage*FLEET_PAGE,(fleetPage+1)*FLEET_PAGE)){const m=modelFor(p);h+='<div class="fleetItem">'+modelIcon(m,p.edition)+'<div class="fleetInfo"><b>'+esc(p.nickname||m.name)+(p.edition?" ★":"")+' #'+p.id+'</b><small>'+esc(phaseDetail(p))+' · '+esc(groupFor(s,p)?.name||"Ungrouped")+'</small><small>'+careerRegistration(p)+(p.phase==="flying"?' · '+compactAC(p.pay)+' AC on arrival':'')+'</small>'+(p.phase==="flying"?'<div class="bar"><i style="width:'+Math.max(0,Math.min(100,100*(t-p.started)/(p.due-p.started)))+'%"></i></div>':"")+'</div><div class="fleetItemActions"><small class="fleetTimer">'+phaseTimer(p,t)+'</small><div><button data-choose-plane="'+p.id+'">'+(p.phase==="ready"?"Fly":"View")+'</button>'+(saleMode?'<button data-sale-pick="'+p.id+'" aria-pressed="'+saleSelection.has(p.id)+'" '+(disposalEligible(p)?"":"disabled")+'>'+(saleSelection.has(p.id)?"Selected":"Select")+'</button>':'<button data-career="'+p.id+'" data-career-origin="owned">Career</button>')+'</div></div></div>'}
 return h+'</div>'+fleetPageNav(fleetPage,listed.length,"fleet")}
 const edition=fleetTab==="special";
 let list=edition?specialOffers(t).map(id=>modelBy[id]):MODELS.filter(m=>marketMatches(m,marketFilter)&&[m.name,m.cat,m.origin,m.mission].join(" ").toLowerCase().includes(marketQuery.trim().toLowerCase()));
 if(!edition){
  h+='<div class="marketTools"><div>'+selector("marketFilter","Aircraft category",marketCategories(),marketFilter)+'</div><div><label for="marketSearch" class="control-label">Find a model</label><div class="marketSearch"><input id="marketSearch" class="search" type="search" maxlength="60" placeholder="Search aircraft" value="'+esc(marketQuery)+'"><button data-market-search>Go</button>'+(marketQuery?'<button data-market-clear aria-label="Clear search">×</button>':'')+'</div></div></div>';
  h+='<div class="fleetSummary marketSummary"><span>'+list.length+' models · '+list.filter(m=>s.owned[m.id]).length+' collected · '+list.filter(m=>!requirement(s,m)).length+' unlocked</span><button data-collection-catalog>Collection</button></div>';
  marketPage=Math.min(marketPage,Math.max(0,Math.ceil(list.length/MARKET_PAGE)-1));
  if(!list.length)h+='<p class="sub">No matching aircraft.</p>';
  if(s.starterDeal)h+='<p class="starterCompact">Starter offer · 200 AC for a Cessna 172 or Piper PA-28.</p>';
  h+=marketNav(marketPage,list.length);
 }else h+='<p class="sub">Five limited liveries · +8% income each. Rotation: '+timeText(SPECIAL_MS-t%SPECIAL_MS)+'</p>';
 h+='<div class="marketList">';
 for(const m of edition?list:list.slice(marketPage*MARKET_PAGE,(marketPage+1)*MARKET_PAGE)){const req=requirement(s,m),cost=price(s,m,edition),count=s.planes.filter(p=>p.model===m.id&&p.edition===edition).length;
  h+='<div class="marketItem '+(req?"marketLocked":"")+'">'+modelIcon(m,edition)+'<div class="fleetInfo"><b>'+esc(m.name)+(edition?" ★":"")+'</b><small>'+esc(m.tier?(m.tier==="jet"?"Regional jet":"Regional turboprop"):m.cat)+' · '+count+' owned'+(!edition&&s.owned[m.id]?' · ✓ Collected':'')+'</small><small>'+fmt(m.range)+' mi · '+m.speed+' mph · '+m.mult+'× income'+(m.commercial?' · Delivery '+timeText(m.delivery):'')+'</small>'+(m.widebody?'<small>Major hub routes only</small>':m.experimental?'<small>Research contracts</small>':'')+(req?'<small class="marketReq">Requires '+esc(req)+'</small>':'')+'</div><div class="marketPrice"><b title="'+money(cost)+'">'+compactAC(cost)+' AC</b><button data-buy="'+m.id+'" data-edition="'+edition+'" '+(req||s.credits<cost?"disabled":"")+'>'+(req?"Locked":"Purchase")+'</button></div></div>'}
 return h+'</div>'+(edition?"":marketNav(marketPage,list.length));
}
let trafficView="independent";
function trafficNav(){return '<div class="row"><button data-traffic-view="independent" class="'+(trafficView==="independent"?"primary":"secondary")+'">Independent visits</button><button data-traffic-view="partners" class="'+(trafficView==="partners"?"primary":"secondary")+'">Airline partners</button></div>'}
function partnersHtml(t){
 const p=s.partners;
 let h=trafficNav()+'<div class="statgrid"><div><strong>'+money(partnerHourly(s))+'</strong><small>Estimated partner income/hr</small></div><div><strong>'+fmt(p.completed)+'</strong><small>Completed partner visits</small></div><div><strong>'+money(p.earned)+'</strong><small>Lifetime partner revenue</small></div><div><strong>'+p.active.length+'</strong><small>Partner aircraft on site</small></div></div>';
 for(const kind of ["passenger","cargo"]){const cap=hubCapacity(s,kind),used=partnerUsage(s,kind);h+='<div class="card"><div class="row"><div class="fill"><b>'+ (kind==="cargo"?"Cargo airline gates":"Passenger airline gates")+'</b><br><small>'+used.slots+'/'+cap.slots+' agreements · '+used.units+'/'+cap.units+' gate units reserved</small></div><button data-partner-build="'+hubId(kind)+'">Upgrade</button></div></div>'}
 h+='<div class="card"><b>Airline agreements</b><p class="sub">Fictional carriers with real aircraft. Leased gates earn guaranteed hourly rent, service fees per departure and additional business sales. After two completed terms, the next term may become permanent. Auto-renew is optional. Ending an agreement releases its gates after aircraft depart.</p>';
 if(!p.agreements.length)h+='<p class="sub">No active agreements. Build airline gates to sign a proposal.</p>';
 for(const a of p.agreements){const carrier=airlineBy[a.airline],m=modelBy[a.model],v=p.active.find(v=>v.airline===a.airline);h+='<div class="card"><div class="row">'+modelIcon({...m,color:carrier.color})+'<div class="fill"><b>'+esc(carrier.name)+'</b><br><small>'+esc(m.name)+' · '+a.from+' · '+a.units+' gate units</small><br><span class="tag">'+(a.ended?"Finishing visit":a.permanent?"Permanent":timeText(a.end-t)+" remaining")+'</span></div><b>'+money(a.ended?0:(a.lease||0)+a.pay*HOUR_MS/a.interval)+'/hr</b></div><small>'+(v?visitorPhase(v,t)+' · departs in '+timeText(v.due-t):a.ended?"Closing":"Next visit in "+timeText(a.next-t))+' · '+a.terms+' completed terms · '+money(a.lease||0)+'/hr lease</small>'+(!a.ended?'<div class="row">'+(!a.permanent?'<button data-partner-auto="'+a.airline+'" aria-pressed="'+a.auto+'">Auto-renew '+(a.auto?"on":"off")+'</button>':'')+'<button data-partner-stop="'+a.airline+'">End agreement</button></div>':'')+'</div>'}
 h+='</div><div class="card"><b>Airline proposals</b><p class="sub">Refresh in '+timeText(PARTNER_WINDOW-t%PARTNER_WINDOW)+'. Renew an expired agreement within 24 hours to preserve its completed terms.</p>';
 const offers=partnerOffers(s,t);for(const o of offers){const a=airlineBy[o.airline],m=modelBy[o.model],available=partnerSpace(s,o)>=0;h+='<div class="card"><div class="row">'+modelIcon({...m,color:a.color})+'<div class="fill"><b>'+esc(a.name)+'</b><br><small>'+esc(m.name)+' · '+o.from+' ('+esc(airportBy[o.from].city)+') · '+o.kind+'</small><br><small>'+o.units+' gate units · every '+o.interval/60000+' min · '+(o.terms>=2?"Permanent":o.days+" days")+'</small></div><div><b>'+money(o.lease+o.pay*HOUR_MS/o.interval)+'/hr</b><br><small>'+money(o.pay)+'/visit · '+money(o.lease)+'/hr lease</small></div></div><button data-partner-sign="'+o.id+'" '+(available?"":'disabled')+' class="'+(available?"primary":"secondary")+'">'+(available?(o.terms?"Renew agreement":"Sign agreement"):"Insufficient gate capacity")+'</button></div>'}
 return h+'</div>';
}
function activityHtml(t){
 const a=s.activity;
 return '<div class="statgrid"><div><strong>'+fmt(a.passengers)+'</strong><small>Passengers served</small></div><div><strong>'+fmt(a.cargo/1000)+'</strong><small>Tonnes of cargo handled</small></div><div><strong>'+fmt(a.guestPassengers)+'</strong><small>Visiting passengers</small></div><div><strong>'+fmt(a.guestCargo/1000)+'</strong><small>Visiting cargo tonnes</small></div></div><div class="card"><b>Activity breakdown</b><div class="income-row"><span>Owned flights</span><b>'+fmt(a.passengers-a.guestPassengers)+' passengers · '+fmt((a.cargo-a.guestCargo)/1000)+' t</b></div><div class="income-row"><span>Independent visitors</span><b>'+fmt(a.guestPassengers-a.partnerPassengers)+' passengers · '+fmt((a.guestCargo-a.partnerCargo)/1000)+' t</b></div><div class="income-row"><span>Airline partners</span><b>'+fmt(a.partnerPassengers)+' passengers · '+fmt(a.partnerCargo/1000)+' t</b></div><p class="sub">Game estimates per completed movement. Existing recorded passenger counts are carried forward; cargo tracking starts with this update.</p><button data-businesses>Develop airport businesses</button></div>';
}
function trafficHtml(t){
 if(trafficView==="partners")return partnersHtml(t);
 const a=s.traffic,p=visitorPolicy(s),count=a?.active.length||0,rate=independentVisitorHourly(s);
 let h=trafficNav()+'<div class="statgrid"><div><strong>'+count+'/'+p.capacity+'</strong><small>Visitor stands</small></div><div><strong>'+timeText(Math.max(0,(a?.nextArrival||t)-t))+'</strong><small>Next arrival window</small></div><div><strong>'+money(rate)+'</strong><small>Estimated visitor income/hr</small></div><div><strong>'+fmt((a?.completed||0)-(s.partners?.completed||0))+'</strong><small>Completed visits</small></div></div>';
 h+='<button data-authority>Airport Authority · Level '+s.build.authority+'</button><div class="card"><div class="row"><b>Lifetime visitor revenue</b><span class="value">'+money((a?.earned||0)-(s.partners?.earned||0))+'</span></div><small>Owned flights: '+money(Math.max(0,s.earned-(a?.earned||0)-facilityEarned(s)-holdingEarned(s)))+' lifetime · ~'+money(hourly(s,t))+'/hr</small><p class="sub">Airport Authority level '+s.build.authority+' · '+(1+.38*s.build.authority).toFixed(2)+'× fees. Visitors land, turn around and depart automatically. Service fees arrive on departure, even offline.</p></div>';
 if(!count)h+='<div class="card"><b>No visitors on the ground</b><p class="sub">The next arrival is scheduled automatically. Upgrade your airport to welcome more frequent traffic.</p></div>';
 for(const v of [...(a?.active||[])].sort((a,b)=>a.due-b.due)){const m=modelBy[v.model];h+='<div class="card"><div class="row">'+modelIcon(visitorModel(v))+'<div class="fill"><b>'+esc(m.name)+'</b><br><small>'+visitorKind(m)+' · '+(v.from===s.home?'Local visitor':'From '+esc(airportBy[v.from].city))+'</small><br><span class="tag visitor-tag">'+visitorPhase(v,t)+'</span></div><div style="text-align:right"><span class="value">'+money(v.pay)+'</span><br><small>Departs in '+timeText(v.due-t)+'</small></div></div></div>'}
 h+='<div class="sub">Runway, apron and regional terminal unlock additional stands and aircraft types; terminal and tower improve arrival frequency. Your own aircraft are never blocked by visitors.</div>';
 return h;
}
function incomeHtml(t){
 const sales=salesForecast(s,t);
 const rows=revenueSummary(s,t),rate=rows.reduce((n,r)=>n+r.rate,0),day=Math.floor(t/DAY_MS),today=s.ledger.days[day]||{flights:0,visitors:0,facilities:0},sum=d=>(d.flights||0)+(d.visitors||0)+(d.facilities||0)+(d.holding||0);
 let h='<div class="statgrid"><div><strong>'+money(rate)+'</strong><small>Estimated total / hr</small></div><div><strong>'+money(s.earned)+'</strong><small>Lifetime gross income</small></div><div><strong>'+money(sum(today))+'</strong><small>Today (UTC)</small></div><div><strong>'+money(s.credits)+'</strong><small>Available balance</small></div></div>';
 h+='<div class="card"><div class="row"><b>Income sources</b><button data-stats>Playtest statistics</button></div><div class="incomebar">'+rows.map(r=>'<i class="income-'+r.id+'" style="width:'+(rate>0?100*r.rate/rate:0)+'%"></i>').join("")+'</div>';
 for(const r of rows)h+='<div class="income-row"><span><i class="income-dot income-'+r.id+'"></i>'+r.name+'</span><div><b>'+money(r.rate)+'/hr · '+(rate?100*r.rate/rate:0).toFixed(1)+'%</b><br><small>'+money(r.earned)+' lifetime</small></div></div>';
 h+='<div class="income-row"><span>Including airline partnerships</span><div><b>'+money(partnerHourly(s))+'/hr</b><br><small>'+money(s.partners?.earned||0)+' lifetime · included in visitors</small></div></div><button data-activity>Passenger &amp; cargo report</button></div><div class="card"><div class="row"><b>Airport businesses</b><button data-businesses>Build / upgrade</button></div>';
 for(const b of PASSIVE_BUILDINGS)h+='<div class="income-row"><span>'+esc(b.name)+'<br><small>'+((s.build[b.id]||0)>0?'Level '+s.build[b.id]:'Not built')+'</small></span><div><b>'+money(baseRate(s,b,s.build[b.id])+(sales[b.id]||0))+'/hr</b><br><small>'+money(s.facilities.earned[b.id]||0)+' lifetime</small></div></div>';
 h+='</div><div class="card"><b>Daily earnings</b><p class="sub">Last 7 UTC calendar days · income, not spending. History tracked from '+new Date(s.ledger.since).toISOString().slice(0,10)+'.</p>';
 const days=Array.from({length:HISTORY_DAYS},(_,i)=>day-i).filter(d=>(d+1)*DAY_MS>s.ledger.since);
 const peak=Math.max(1,...days.map(d=>sum(s.ledger.days[d]||{flights:0,visitors:0,facilities:0})));
 for(const d of days){const data=s.ledger.days[d]||{flights:0,visitors:0,facilities:0};h+='<div class="row daily-label"><small>'+new Date(d*DAY_MS).toISOString().slice(5,10)+(d===day?' · Today':'')+(d*DAY_MS<s.ledger.since?' · Partial':'')+'</small><b>'+money(sum(data))+'</b></div><div class="incomebar daily-bar">'+rows.map(r=>'<i class="income-'+r.id+'" title="'+r.name+': '+money(data[r.id]||0)+'" style="width:'+100*(data[r.id]||0)/peak+'%"></i>').join("")+'</div><small>Flights '+fmt(data.flights)+' · Visitors '+fmt(data.visitors)+' · Businesses '+fmt(data.facilities)+' · Holding '+fmt(data.holding||0)+'</small>'}
 h+='</div><div class="card"><b>Other cash flows · lifetime</b><div class="details"><span>Aircraft resale: '+money(s.careers.sales)+'</span><span>Goal awards: '+money(s.careers.bonus)+'</span><span>Restoration spending: '+money(s.careers.restoration)+'</span></div><small>These are separate from operating revenue.</small></div><p class="sub">Estimated recurring hourly income follows automatic dispatch settings and current holding rates. Pending trip income is credited on landing. Business estimates include traffic sales. Visitors, businesses and holding income continue offline.</p>';return h;
}
let estimateCache={key:"",values:new Map()};
function upgradeEstimate(b,t){
 const key=[s.home,s.seed,Math.floor(t/BOARD_MS),JSON.stringify(s.build),s.nextId,s.strategy,s.operations.autoDispatch,s.planes.map(p=>p.phase+":"+(p.service?.type||"")+":"+(p.service?.code||"")+":"+(p.service?.end||"")).join(","),JSON.stringify(s.groups),JSON.stringify(s.partners?.agreements.map(a=>[a.airline,a.model,a.pay,a.lease,a.ended])),JSON.stringify(s.careers?.museum.map(p=>p.id)),s.planes.map(p=>p.groupId||"").join(","),s.strategy==="explore"||s.groups.some(g=>g.strategy==="explore")?s.flights:0].join("|");
 if(key!==estimateCache.key){estimateCache={key,values:new Map()}}
 if(estimateCache.values.has(b.id))return estimateCache.values.get(b.id);
 const old=hourly(s,t)+visitorHourly(s)+businessEstimate(s,t),next={...s,build:{...s.build,[b.id]:s.build[b.id]+1}},gain=hourly(next,t)+visitorHourly(next)+businessEstimate(next,t)-old;
 const result=gain>0.05?{gain,payback:buildCost(s,b)/gain*HOUR_MS}:null;estimateCache.values.set(b.id,result);return result;
}
function paybackText(ms){const h=ms/HOUR_MS;return h>=24?((h/24).toFixed(1)+" days"):h>=1?h.toFixed(1)+" hours":Math.ceil(ms/60000)+" min"}
let previewId="";
function upgradePreview(b,l){
 if(l>=b.max)return "";
 if(b.host&&!["passengerhub","cargohub"].includes(b.id))return '<small>Located at '+esc(buildingBy[b.host].name)+'</small>';
 const next=campus({...s.build,[b.id]:l+1}),expands=next.stage>campus(s.build).stage;
 let h=next.h>campus(s.build).h&&!expands?'<p class="green">Expands the airport campus</p>':expands?'<p class="green">'+(next.stage===1?'Opens east and west aprons':'Adds a parallel runway and larger aprons')+'</p>':'';
 const open=previewId===b.id;
 h+='<button class="compare-upgrade" data-preview="'+b.id+'" aria-expanded="'+open+'">'+(open?'Hide preview':'Preview upgrade')+'</button>';
 if(open)h+='<div class="upgrade-pair">'+previewPair(s.build,b.id).map((url,i)=>'<div><img alt="'+esc(b.name)+' level '+(l+i)+'" src="'+url+'"><small>'+(i?'Next · Level '+(l+1):l?'Current · Level '+l:'Empty plot')+'</small></div>').join("")+'</div>';
 return h;
}
function progressionHtml(t){
 const b=s.build,rep=reputation(s),cert=s.jobs.find(j=>j.id==="certification");
 if(b.internationalcert){
  const job=s.jobs.find(j=>j.id==="globalcert"),goal=s.jobs.find(j=>j.id==="aerospace");
  const check=(ok,name)=>'<span>'+(ok?'✓ ':'○ ')+name+'</span>';
  return '<div class="card expansion-card"><div class="row"><b>'+(b.globalcert?"Global hub":"Global hub certification")+'</b><span class="tag">'+fmt(rep)+' reputation</span></div><div class="details">'+check(rep>=2500,"Reputation 2,500")+check(b.intlservices>=2,"International services 2")+check(b.jetmaint>=4,"Jet maintenance 4")+check(b.commercial>=3||b.freight>=3,"Passenger OR cargo level 3")+'</div><small>'+(b.globalcert?'Certified · global board and widebody terminals unlocked':job?'Inspection completes in '+timeText(job.end-t):'6B AC · two-day inspection')+'</small></div><div class="card expansion-card"><b>Road to a spaceport</b><p class="sub">Permanent preparation milestones. Spaceflight itself arrives in a later release.</p><div class="details">'+check(b.globalcert,"Global certification")+check(b.widegate>=3||b.globalfreight>=3,"Global passenger OR freight level 3")+check(b.research>=3,"Research center 3")+check(b.aerospace>=2,"Test facilities 2")+check(researchTrips(s)>=30,researchTrips(s)+" / 30 research flights")+'</div><small>'+(goal?'Test facility completes in '+timeText(goal.end-t):'Build and upgrade research facilities at your own pace.')+'</small></div>';
 }
 if(b.certification){const job=s.jobs.find(j=>j.id==="internationalcert");return '<div class="card expansion-card"><div class="row"><b>'+(b.internationalcert?"International airport":"International certification")+'</b><span class="tag">'+fmt(rep)+' reputation</span></div><small>1 per completed flight · 5 per unique airport · 10 per fulfilled contract · goal rewards</small><div class="details"><span>✓ Commercial certification</span><span>'+(rep>=500?"✓":"○")+' Reputation 500</span><span>'+((b.commercial||0)>=2||(b.freight||0)>=2?"✓":"○")+' Passenger OR cargo level 2</span></div><small>'+(b.internationalcert?'Certified · international aircraft and long-distance board opportunities unlocked':job?'Inspection completes in '+timeText(job.end-t):'180M AC · eight-hour inspection')+'</small></div>'}
 return '<div class="card expansion-card"><div class="row"><b>'+ (b.certification?"Commercial airport":"Commercial certification")+'</b><span class="tag">'+fmt(rep)+' reputation</span></div><small>1 per completed flight · 5 per unique airport · 10 per fulfilled contract · goal rewards. Existing records count automatically.</small><div class="details"><span>'+(b.run>=8?"✓":"○")+' Runway 8</span><span>'+(rep>=200?"✓":"○")+' Reputation 200</span><span>'+(b.commercial||b.freight?"✓":"○")+' Passenger OR cargo path</span></div><small>'+(b.certification?'Certified · aircraft unlock by reputation and facilities':cert?'Inspection completes in '+timeText(cert.end-t):'25M AC · two-hour inspection after requirements')+'</small></div>';
}
// Construction guidance is read-only. Plans use the same prices and prerequisites as construction.
const GUIDE_GOALS=[["expansion","Airport expansion"],["aircraft","Aircraft unlocks"],["visitors","Visitor income"],["business","Business income"]];
const FACILITY_PURPOSE={
 run:["Expansion","Aircraft","Visitors"],terminal:["Aircraft income","Visitors","Expansion"],apron:["Stands","Visitors","Aircraft income"],ground:["Faster flights","Visitors"],tower:["Visitors","Build slots"],hangar:["Aircraft income","Aircraft"],ops:["Automation","Expansion"],museum:["Aircraft","Businesses","Visitors"],military:["Aircraft","Visitors"],cargo:["Aircraft","Visitors"],parking:["Businesses"],fuel:["Businesses"],cafe:["Businesses"],rental:["Businesses"],regional:["Expansion","Aircraft","Stands"],jetmaint:["Aircraft","Businesses"],authority:["Visitor fees"],retail:["Businesses"],lounge:["Businesses"],warehouse:["Businesses"],commercial:["Expansion","Aircraft","Visitors","Businesses"],freight:["Expansion","Aircraft","Visitors","Businesses"],certification:["Expansion","Aircraft"],projects:["Build slots"],routeoffice:["Contracts"],intlservices:["Expansion","Visitors","Businesses"],internationalcert:["Expansion","Aircraft"],passengerhub:["Airline partners","Visitors"],cargohub:["Airline partners","Visitors"],hotel:["Businesses"],mall:["Businesses"],premium:["Businesses"],logistics:["Businesses"],globalcert:["Expansion","Aircraft"],widegate:["Expansion","Aircraft","Stands"],globalfreight:["Expansion","Aircraft","Stands"],globalservices:["Visitors","Businesses"],research:["Research","Aircraft","Businesses"],aerospace:["Research","Expansion"]
};
function planTargets(state,targets){
 const copy=p=>({build:{...p.build},steps:p.steps.slice(),cost:p.cost});
 function ensure(p,id,target){
  const b=buildingBy[id];if(!b||target>b.max)return false;
  while((p.build[id]||0)<target){
   const lv=p.build[id]||0,req={...b.requires};
   if(id==="authority")req.run=lv+2;
   if(id==="aerospace"&&lv>=1)req.research=3;
   for(const [key,l] of Object.entries(req))if(!ensure(p,key,l))return false;
   const branch={certification:1,internationalcert:2,globalcert:3}[id];
   if(branch&&Math.max(p.build.commercial||0,p.build.freight||0)<branch){
    const options=["commercial","freight"].map(key=>{const q=copy(p);return ensure(q,key,branch)?q:null}).filter(Boolean).sort((a,b)=>a.cost-b.cost||a.steps.length-b.steps.length);
    if(!options.length)return false;Object.assign(p,options[0]);
   }
   const paid=state.jobs.some(j=>j.id===id&&j.level===lv+1),cost=paid?0:buildCost({...state,build:p.build},b);
   p.steps.push({id,level:lv+1,cost});p.cost+=cost;p.build[id]=lv+1;
  }
  return true;
 }
 const p={build:{...state.build},steps:[],cost:0};
 for(const [id,level] of targets)if(!ensure(p,id,level))return null;
 return p;
}
function guideExpansion(state){
 const b=state.build;
 const milestones=[["run",2,"Local airport"],["run",4,"Regional airfield"],["regional",1,"Regional terminal"],["certification",1,"Commercial certification"],["internationalcert",1,"International certification"],["globalcert",1,"Global hub certification"]];
 for(const [id,l,name] of milestones)if((b[id]||0)<l)return {goal:name,plan:planTargets(state,[[id,l]]),why:"Required for the next airport development milestone."};
 if(Math.max(b.widegate||0,b.globalfreight||0)<3){
  const plans=["widegate","globalfreight"].map(id=>({id,plan:planTargets(state,[[id,3]])})).filter(x=>x.plan).sort((a,b)=>a.plan.cost-b.plan.cost||a.plan.steps.length-b.plan.steps.length);
  const next=plans[0];return {goal:"Global passenger or freight terminal 3",plan:next?.plan,why:"Either branch qualifies for future spaceport preparation; this is the lower remaining construction cost."};
 }
 if((b.research||0)<3)return {goal:"Aerospace research center 3",plan:planTargets(state,[["research",3]]),why:"Unlock research aircraft and complete spaceport preparation."};
 if((b.aerospace||0)<2)return {goal:"Aerospace test facilities 2",plan:planTargets(state,[["aerospace",2]]),why:"Research flights are required for each test-facility level."};
 return {goal:"Spaceport preparations",message:"All current construction milestones are complete. Spaceport development arrives in a future update."};
}
function aircraftPlan(state,m){
 const req={run:m.run||1,...m.requires};for(const id of ["museum","military","cargo"])if(m[id])req[id]=Math.max(req[id]||0,m[id]);
 return planTargets(state,Object.entries(req));
}
function guideAircraft(state){
 const candidates=MODELS.filter(m=>requirement(state,m)).map(m=>({m,plan:aircraftPlan(state,m)})).filter(x=>x.plan);
 if(!candidates.length)return {goal:"Aircraft unlocks",message:"Every aircraft model is unlocked. Visit Market to add to your fleet.",market:true};
 const usable=candidates.filter(({m})=>!m.commercial||reputation(state)>=(m.global?2500+(m.level-1)*750:(m.international?500:200)+(m.level-1)*150));
 const best=(usable.length?usable:candidates).sort((a,b)=>a.plan.cost-b.plan.cost||a.m.price-b.m.price)[0],m=best.m;
 return {goal:"Unlock "+m.name,plan:best.plan,why:"Lowest remaining construction cost for a locked aircraft model. "+fmt(m.range)+" mi range · "+m.speed+" mph.",message:!best.plan.steps.length?"Requires "+requirement(state,m)+". Continue flying to unlock this model.":null};
}
function nextFacilityState(state,id){return {...state,build:{...state.build,[id]:(state.build[id]||0)+1}}}
function guideIncome(state,kind){
 const visitor=kind==="visitors",metric=visitor?independentVisitorHourly:facilityHourly,base=metric(state);
 const candidates=BUILDINGS.filter(b=>b.max>(state.build[b.id]||0)&&!state.jobs.some(j=>j.id===b.id)&&!buildRequirement(state,b)).map(b=>{
  const gain=metric(nextFacilityState(state,b.id))-base,cost=buildCost(state,b);
  return {b,gain,cost};
 }).filter(x=>x.gain>.01&&x.cost>0).sort((a,b)=>b.gain/b.cost-a.gain/a.cost||a.cost-b.cost);
 if(candidates.length){const x=candidates[0];return {goal:visitor?"Best visitor income return":"Best business base-income return",plan:planTargets(state,[[x.b.id,(state.build[x.b.id]||0)+1]]),why:(visitor?"Estimated independent visitor income":"Estimated steady business income")+" increases by "+compactAC(x.gain)+" AC/hr. "+(visitor?"Partner agreements are separate.":"Traffic sales are additional."),gain:x.gain};}
 if(visitor){
  const gate=["passengerhub","cargohub"].filter(id=>(state.build[id]||0)<buildingBy[id].max).map(id=>({id,plan:planTargets(state,[[id,(state.build[id]||0)+1]])})).filter(x=>x.plan).sort((a,b)=>a.plan.cost-b.plan.cost)[0];
  if(gate)return {goal:"More visiting airlines",plan:gate.plan,why:"Adds an airline agreement slot; income begins after you sign a partnership."};
 }
 return {goal:visitor?"Visitor income":"Business income",message:visitor?"No immediate higher independent-visitor return. Check airline partnerships or follow the expansion guide.":"No immediate base-income upgrade available. Follow the expansion guide to unlock more businesses."};
}
let guideFocus="expansion",guideCache={key:"",result:null};
function buildAdvice(state,focus){
 // Reputation thresholds, job presence and activity gates affect the results, not individual flight earnings.
 const rep=reputation(state),bands=[200,350,500,650,800,2500,3250,4000].filter(n=>rep>=n).length,activity=BUILDINGS.filter(b=>b.activity).map(b=>Object.entries(b.activity).every(([key,n])=>(state.activity?.[key]||0)>=n));
 const key=JSON.stringify([focus,state.home,state.build,state.jobs.map(j=>[j.id,j.level]),bands,activity,researchTrips(state)>=10,researchTrips(state)>=30,!!state.study]);
 if(guideCache.key!==key){guideCache={key,result:focus==="aircraft"?guideAircraft(state):focus==="visitors"||focus==="business"?guideIncome(state,focus):guideExpansion(state)}}
 return guideCache.result;
}
function guidanceHtml(t){
 const g=buildAdvice(s,guideFocus),step=g?.plan?.steps[0],b=step&&buildingBy[step.id],job=step&&s.jobs.find(j=>j.id===step.id),req=b&&!job?buildRequirement(s,b):"",cost=b&&!job?buildCost(s,b):0;
 let h='<section class="buildGuide"><div class="guideTop"><div><b>What to build next</b><small>'+esc(g.goal)+'</small></div>'+selector("guideFocus","Development goal",GUIDE_GOALS,guideFocus)+'</div>';
 if(step){
  let status=job?'In progress · '+timeText(job.end-t):req?"Requires "+req:s.credits<cost?"Save "+compactAC(cost-s.credits)+" more AC":s.jobs.length>=slots(s)?"Waiting for a construction slot":"Ready to build";
  let explanation=g.why;
  if(step.id!==g.plan.steps.at(-1).id||step.level!==g.plan.steps.at(-1).level)explanation="Prerequisite for "+g.goal.toLowerCase()+". "+explanation;
  h+='<div class="guideRecommendation"><div><b>'+esc(b.name)+' '+step.level+'</b><small>'+esc(explanation)+'</small><small class="guideStatus">'+esc(status)+(job?'':' · '+compactAC(cost)+' AC · '+timeText(buildTime(s,b)))+'</small></div><button data-guide-build="'+b.id+'">'+(job?"View project":"View upgrade")+'</button></div>';
  if(g.plan.steps.length>1){const next=g.plan.steps.slice(1,4).map(q=>buildingBy[q.id].name+" "+q.level).join(" → ");h+='<small class="guidePath">Then: '+esc(next)+(g.plan.steps.length>4?' · +'+(g.plan.steps.length-4)+' steps':'')+'</small>';}
 }else h+='<div class="guideRecommendation"><small>'+esc(g.message||"No construction required right now.")+'</small>'+(g.market?'<button data-fleet-market>Market</button>':'')+'</div>';
 return h+'</section>';
}
function facilityEffects(b,l){
 const next=nextFacilityState(s,b.id),oldCampus=campus(s.build),newCampus=campus(next.build),effects=[];
 if(newCampus.w>oldCampus.w||newCampus.h>oldCampus.h)effects.push("Campus expands");
 const owned=ownedCapacity(next.build)-ownedCapacity(s.build),guest=visitorCapacity(next.build)-visitorCapacity(s.build),projects=slots(next)-slots(s);
 if(owned>0)effects.push("+"+owned+" owned stands");if(guest>0)effects.push("+"+guest+" visitor stands");if(projects>0)effects.push("+"+projects+" construction slot"+(projects>1?"s":""));
 const models=MODELS.filter(m=>requirement(s,m)&&!requirement(next,m));
 if(models.length)effects.push("Unlocks "+models.length+" aircraft: "+models.slice(0,3).map(m=>m.name).join(", ")+(models.length>3?" +"+(models.length-3)+" more":""));
 const visitors=independentVisitorHourly(next)-independentVisitorHourly(s),business=facilityHourly(next)-facilityHourly(s);
 if(visitors>.05)effects.push("Est. +"+compactAC(visitors)+" AC/hr independent visitors");
 if(business>.05)effects.push("Est. +"+compactAC(business)+" AC/hr steady businesses");
 return effects;
}
const BUILD_CATEGORIES=[["all","All facilities"],["infrastructure","Airport"],["business","Businesses"],["regional","Regional"],["commercial","Commercial"],["global","Global & research"]];
const BUILD_SORTS=[["recommended","Ready first"],["cost","Cost: low to high"],["cost-desc","Cost: high to low"],["time","Time: shortest first"],["time-desc","Time: longest first"],["level","Level: lowest first"],["level-desc","Level: highest first"]];
let buildSort="recommended",buildStatus="unfinished",buildDetailsId="",buildMilestones=false;
try{const saved=localStorage.getItem("pixelport-build-sort");if(BUILD_SORTS.some(([v])=>v===saved))buildSort=saved}catch{}
function buildCategory(b,category){return category==="all"||(category==="business"?!!b.passive:category==="global"?["globalcert","widegate","globalfreight","globalservices","research","aerospace"].includes(b.id):category==="commercial"?["commercial","freight","certification","projects","internationalcert","intlservices","routeoffice","passengerhub","cargohub","hotel","mall","premium","logistics"].includes(b.id):category==="regional"?["regional","jetmaint","run","apron","terminal","hangar"].includes(b.id):!b.passive)}
function constructionRows(){
 const jobs=new Map(s.jobs.map(j=>[j.id,j])),free=s.jobs.length<slots(s);
 return BUILDINGS.map((b,i)=>{
  const l=s.build[b.id]||0,j=jobs.get(b.id),future=b.max===0,max=!future&&l>=b.max,req=!max&&!future&&!j?buildRequirement(s,b):"",cost=!max&&!future?buildCost(s,b):null,dur=!max&&!future?buildTime(s,b):null;
  const ready=!j&&!max&&!future&&!req&&free&&s.credits>=cost;
  return {b,i,l,j,future,max,req,cost,dur,ready};
 })
}
function sortConstruction(rows,sort=buildSort){
 const dir=sort.endsWith("-desc")?-1:1,key=sort.replace("-desc","");
 return [...rows].sort((a,b)=>{
  // Live projects are pinned, and their countdown is ordered by completion.
  if(a.j||b.j)return a.j&&b.j?a.j.end-b.j.end:Number(!!b.j)-Number(!!a.j);
  if(a.max!==b.max)return Number(a.max)-Number(b.max);
  if(a.future!==b.future)return Number(a.future)-Number(b.future);
  if(key==="recommended")return Number(b.ready)-Number(a.ready)||Number(!!a.req)-Number(!!b.req)||a.i-b.i;
  const field=key==="time"?"dur":key==="level"?"l":"cost";
  return dir*((a[field]??0)-(b[field]??0))||a.i-b.i;
 })
}
function buildDetails(r,t){
 const {b,l,j,req,max,future}=r;
 let h='<div class="cbDetail"><p>'+esc(b.info)+'</p>'+(!max&&!future&&!j?'<small>Next level ' + (l+1) + ' · ' + money(r.cost) + ' · ' + timeText(r.dur) + '</small>':"");
 if(!max&&!future&&!j&&!req){const effects=facilityEffects(b,l);if(effects.length)h+='<div class="cbFacts cbEffects">'+effects.map(e=>'<span>'+esc(e)+'</span>').join("")+'</div>'}
 if(["apron","regional","commercial","freight","widegate","globalfreight"].includes(b.id))h+='<div class="cbFacts"><span>Owned stands: '+ownedCapacity(s.build)+(l<b.max?' · Next: '+ownedCapacity({...s.build,[b.id]:l+1})+' stands':"")+'</span></div>';
 if(b.id==="authority")h+='<small>Current contracts · '+(1+.38*l).toFixed(2)+'× visitor fees</small>';
 if(b.id==="museum"&&l)h+='<div class="row"><small>'+collectionCount(s,"Historical")+'/4 new historical aircraft</small><button data-museum>View exhibits</button></div>';
 if(b.passive){const rate=baseRate(s,b,l),next=baseRate(s,b,Math.min(l+1,b.max)),sales=SHOP_IDS.includes(b.id)&&l>0?salesForecast(s,t)[b.id]:0;h+='<div class="cbFacts"><span>Base '+money(rate)+'/hr'+(l<b.max?' → '+money(next)+'/hr':'')+'</span>'+(sales?'<span>Traffic sales ~'+money(sales)+'/hr</span>':'')+'<span>'+money(s.facilities.earned[b.id]||0)+' lifetime</span></div>'}
 if(req)h+='<small>Requires '+esc(req)+'</small>';
 if(!j&&!req&&!max&&!future){const est=upgradeEstimate(b,t);if(est)h+='<p class="estimate">Est. +'+money(est.gain)+'/hr · Pays back in '+paybackText(est.payback)+' after completion</p>'}
 return h+upgradePreview(b,l)+'</div>';
}
function constructionRow(r,t){
 const {b,l,j,max,future,req,cost,dur,ready}=r,open=buildDetailsId===b.id;
 const level=future?"—":j?l+" → "+j.level:l+" / "+b.max;
 const reason=req?"Requires "+req:!j&&!max&&!future&&!ready?(s.credits<cost?"Insufficient AC":"Construction slots full"):"";
 let h='<div class="cbItem" id="build-'+b.id+'"><div class="cbRow'+(j?' cbActive':max?' cbMax':future||req?' cbLocked':'')+'"><button class="cbName" data-build-details="'+b.id+'" aria-expanded="'+open+'"><span><b>'+esc(b.name)+'</b>'+(!max&&!future?'<small class="cbPurpose">'+esc((FACILITY_PURPOSE[b.id]||[]).slice(0,2).join(' · '))+'</small>':'')+(reason?'<small>'+esc(reason)+'</small>':'')+'</span><i aria-hidden="true">'+(open?'▴':'▾')+'</i></button><span class="cbLevel">'+level+'</span><span class="cbCost" title="'+(cost==null?'':money(cost))+'">'+(j?'Paid':max||future?'—':compactAC(cost)+' AC')+'</span><span class="cbTime">'+(j?timeText(j.end-t):max||future?'—':timeText(dur))+'</span>';
 if(j)h+='<span class="cbState cbWorking"><i class="bar"><i style="width:'+Math.max(0,Math.min(100,100*(t-j.start)/(j.end-j.start)))+'%"></i></i>Building</span>';
 else if(max)h+='<span class="cbState cbDone">✓ Max</span>';
 else if(future)h+='<span class="cbState">Future</span>';
 else h+='<button class="cbAction'+(ready?' cbReady':'')+'" data-build="'+b.id+'" '+(ready?'':'disabled')+'>'+(req?'Locked':l===0?'Build':'Upgrade')+'</button>';
 return h+'</div>'+(open?buildDetails(r,t):'')+'</div>';
}
function buildHtml(t){
 const rows=constructionRows(),category=rows.filter(r=>buildCategory(r.b,buildView)),complete=category.filter(r=>r.max).length;
 const active=sortConstruction(rows.filter(r=>r.j));
 const other=sortConstruction(category.filter(r=>!r.j&&(buildStatus==="completed"?r.max:buildStatus==="all"?true:buildStatus==="available"?r.ready:buildStatus==="locked"?!!r.req:!r.max)));
 const list=(rs)=>rs.map(r=>constructionRow(r,t)).join("");
 let h='<div class="cbSticky"><div class="cbTop"><b>Construction</b><span class="cbSlots">'+s.jobs.length+' / '+slots(s)+' slots</span><span class="cbBalance" title="'+money(s.credits)+'">'+compactAC(s.credits)+' AC</span><button data-build-milestones aria-expanded="'+buildMilestones+'">Milestones</button><button data-income>Income</button><button class="cbClose" data-close-board aria-label="Close construction">×</button></div>';
 h+='<div class="cbControls">'+selector("buildView","Category",BUILD_CATEGORIES,buildView)+selector("buildSort","Sort facilities",BUILD_SORTS,buildSort)+selector("buildStatus","Show facilities",[["unfinished","Unfinished · "+complete+" hidden"],["available","Can build now"],["locked","Locked"],["all","All incl. completed"],["completed","Completed · "+complete]],buildStatus)+'</div>';
 h+='<div class="cbRow cbColumns"><span>Facility</span><span>Level</span><span>Cost</span><span>Time</span><span></span></div></div>';
 if(buildMilestones)h+='<div class="cbMilestones">'+progressionHtml(t)+'</div>';
 if(buildStatus!=="completed")h+=guidanceHtml(t);
 if(active.length&&buildStatus!=="completed")h+='<div class="cbSection">In progress · '+active.length+'</div>'+list(active);
 h+='<div class="cbSection">'+(buildStatus==="completed"?"Completed facilities":"Facilities")+' · '+other.length+'</div>';
 if(other.length)h+=list(other);else h+='<p class="cbEmpty">'+(buildStatus==="completed"?"No completed facilities in this category.":buildStatus==="available"?"No upgrades can be started right now.":buildStatus==="locked"?"No locked facilities in this category.":"No unfinished facilities in this category.")+'</p>';
 return h;
}
function openConstructionFor(id,category="all"){
 const b=buildingBy[id];if(!b)return;
 buildView=category;buildStatus=b.max>0&&(s.build[id]||0)>=b.max?"completed":"unfinished";buildDetailsId=id;previewId="";setTab("build");
 requestAnimationFrame(()=>$("build-"+id)?.scrollIntoView?.({block:"center"}));
}
const MAP_BOUNDS={all:[0,10,720,300],"North America":[0,15,300,182],"Europe":[310,15,158,125],"Asia":[420,7,300,180],"South America":[182,149,139,150],"Africa":[310,98,160,165],"Oceania":[520,154,200,138]};
function mapXY(a){return [(a.lon+180)*2,(90-a.lat)*2]}
function mapHtml(){
 const home=airportBy[s.home],maxRange=Math.max(0,...s.planes.map(p=>modelFor(p).range)),active=activeDestinations(s),distances=new Map(nearby(s.home).map(a=>[a.code,a.miles]));
 const candidates=AIRPORTS.filter(a=>(mapRegion==="all"||a.region===mapRegion)&&(mapCountry==="all"||a.country===mapCountry)&&(a.code===s.home||mapStatus==="all"||mapStatus==="visited"&&s.visits[a.code]||mapStatus==="reachable"&&distances.get(a.code)<=maxRange||mapStatus==="active"&&active.has(a.code)));
 const bounds=MAP_BOUNDS[mapRegion]||MAP_BOUNDS.all;
 // A wrap-around regional projection would split Alaska/Oceania; expand the bounding frame to retain every selected point.
 let [vx,vy,vw,vh]=bounds;if(mapCountry!=="all"&&candidates.length){const xy=candidates.map(mapXY),xs=xy.map(p=>p[0]),ys=xy.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;vw=Math.max(34,Math.max(...xs)-Math.min(...xs)+18);vh=Math.max(25,Math.max(...ys)-Math.min(...ys)+14);vx=Math.max(0,Math.min(720-vw,cx-vw/2));vy=Math.max(0,Math.min(360-vh,cy-vh/2));}else if(mapRegion!=="all"){const xy=candidates.filter(a=>a.region===mapRegion).map(mapXY);if(xy.length){vx=Math.max(0,Math.min(vx,...xy.map(p=>p[0]-5)));vy=Math.max(0,Math.min(vy,...xy.map(p=>p[1]-5)));vw=Math.min(720,Math.max(bounds[0]+bounds[2],...xy.map(p=>p[0]+5)))-vx;vh=Math.min(360,Math.max(bounds[1]+bounds[3],...xy.map(p=>p[1]+5)))-vy;}}
 if(!candidates.some(a=>a.code===mapAirport))mapAirport=candidates.find(a=>a.code===s.home)?.code||candidates[0]?.code||"";
 const selected=airportBy[mapAirport],scale=Math.max(.08,vw/720),dot=mapRegion==="all"&&mapCountry==="all"?2.3:Math.max(.22,3.1*scale);
 let h='<div class="control-pair">'+selector("mapRegion","Map region",[["all","World"],...Array.from(new Set(AIRPORTS.map(a=>a.region))).map(r=>[r,r])],mapRegion)+selector("mapStatus","Show airports",[["all","All airports"],["visited","Visited"],["reachable","Within fleet range"],["active","Active flights"]],mapStatus)+'</div>';
 h+=selector("mapCountry","Country / territory",[["all","All countries"],...COUNTRIES.filter(([,list])=>mapRegion==="all"||list.some(a=>a.region===mapRegion)).map(([id])=>[id,COUNTRY_NAMES[id]||id])],mapCountry);
 h+='<div class="world-map"><svg role="img" aria-label="Interactive map of Pixelport airports. Select an airport below for details." viewBox="'+[vx,vy,vw,vh].join(" ")+'" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="720" height="360" fill="#162e40"/><path d="'+WORLD_LAND_PATH+'" fill="#46685f" stroke="#86a08a" stroke-width=".48" stroke-linejoin="round"/>';
 if(selected&&selected.code!==s.home){const [x1,y1]=mapXY(home),[x2,y2]=mapXY(selected);if(Math.abs(x2-x1)<360)h+='<path d="M'+x1+','+y1+' L'+x2+','+y2+'" fill="none" stroke="#ebcb79" stroke-width="'+Math.max(.8,scale*1.7)+'" stroke-dasharray="4 3" opacity=".8"/>'}
 const ordered=[...candidates].sort((a,b)=>Number(!!s.visits[a.code])-Number(!!s.visits[b.code])||Number(a.code===s.home)-Number(b.code===s.home)||Number(active.has(a.code))-Number(active.has(b.code)));
 for(const a of ordered){const [x,y]=mapXY(a),isHome=a.code===s.home,isActive=active.has(a.code),visited=!!s.visits[a.code],color=isHome?"#ffdf7b":isActive?"#ff9c68":visited?"#a7ec9f":"#9fb6c4",r=dot*(isHome?1.7:isActive?1.25:1);h+='<circle data-map-airport="'+a.code+'" cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'" stroke="#18343d" stroke-width=".5"><title>'+esc(a.city+" ("+a.code+")")+'</title></circle>'}
 if(selected){const [x,y]=mapXY(selected);h+='<circle pointer-events="none" cx="'+x+'" cy="'+y+'" r="'+dot*2.5+'" fill="none" stroke="#fff4c8" stroke-width="'+Math.max(.6,scale*1.3)+'"/>'}
 h+='</svg><div class="map-legend"><span><i style="background:#ffdf7b"></i>Home</span><span><i style="background:#a7ec9f"></i>Visited</span><span><i style="background:#ff9c68"></i>In flight / holding</span><span><i style="background:#9fb6c4"></i>Unvisited</span></div></div>';
 if(!candidates.length)return h+'<div class="sub">No matching airports in this region.</div>';
 h+=selector("mapAirport","Airport",candidates.slice().sort((a,b)=>Number(b.code===s.home)-Number(a.code===s.home)||a.city.localeCompare(b.city)).map(a=>[a.code,a.city+" ("+a.code+")"]),mapAirport);
 if(selected){const visit=s.visits[selected.code],miles=distances.get(selected.code)||0,reach=miles<=maxRange;h+='<div class="card"><div class="row"><div class="airportCode">'+selected.code+'</div><div class="fill"><b>'+esc(selected.city)+'</b><br><small>'+esc(COUNTRY_NAMES[selected.country]||selected.country)+' · '+fmt(miles)+' mi from home</small></div><span class="tag">'+(selected.code===s.home?"Home":visit?"Visited":active.has(selected.code)?"En route":"Unvisited")+'</span></div><div class="details"><span>'+fmt(visit?.count||0)+' completed trips</span><span>'+money(visit?.earned||0)+' earned</span><span>'+(reach?"Within fleet range":"Out of fleet range")+'</span></div></div>'}
 h+='<p class="sub">Select a dot or the airport picker. The map shows destinations, not live positions. A destination must appear on the Flight Board to dispatch.</p>';return h;
}
function countriesHtml(){
 const rows=countryProgress(s).filter(c=>passportRegion==="all"||c.region===passportRegion);
 let h=selector("passportRegion","Region",[["all","All regions"],...Array.from(new Set(AIRPORTS.map(a=>a.region))).map(r=>[r,r])],passportRegion);
 for(const c of rows){h+='<div class="card"><div class="row"><div class="fill"><b>'+esc(c.name)+'</b><br><small>'+esc(c.region)+'</small></div><span class="value">'+c.visited+'/'+c.total+'</span></div><div class="bar"><i style="width:'+100*c.visited/c.total+'%"></i></div><div class="row"><small>'+(c.visited===c.total?"✓ Completed":c.visited?"In progress":"Not visited")+'</small><button data-pass-country="'+c.code+'">View airports</button></div></div>'}
 return h;
}
function passportHtml(){let places=Object.keys(s.visits).filter(c=>airportBy[c]),regions=[...new Set(AIRPORTS.map(a=>a.region))],countries=new Set(places.map(c=>airportBy[c].country));let h='<div class="statgrid"><div><strong>'+places.length+'/'+(AIRPORTS.length-1)+'</strong><small>Destinations visited</small></div><div><strong>'+countries.size+'</strong><small>Countries visited</small></div><div><strong>'+fmt(s.flights)+'</strong><small>Round trips</small></div><div><strong>'+money(Math.max(0,s.earned-(s.traffic?.earned||0)-facilityEarned(s)-holdingEarned(s)))+'</strong><small>Owned-flight earnings</small></div></div><div class="tabs">'+[["map","Map"],["regions","Regions"],["countries","Countries"],["visited","Visited"],["achievements","Goals"]].map(([x,n])=>'<button data-pass="'+x+'" class="'+(passportTab===x?"on":"")+'">'+n+'</button>').join("")+'</div>';
 if(passportTab==="map")h+=mapHtml();
 if(passportTab==="countries")h+=countriesHtml();
 if(passportTab==="regions"){for(const r of regions){let all=AIRPORTS.filter(a=>a.region===r&&a.code!==s.home),n=all.filter(a=>s.visits[a.code]).length;h+='<div class="card"><div class="row"><b>'+r+'</b><span class="value">'+n+'/'+all.length+'</span></div><div class="bar"><i style="width:'+100*n/all.length+'%"></i></div><button data-region="'+esc(r)+'">View visited airports</button></div>'}}
 if(passportTab==="visited"){
 h+=selector("passportSort","Sort visited airports",[["earned","Total earnings"],["count","Most visits"],["average","Average AC per trip"],["efficiency","AC/min (tracked flights)"],["recent","Last visited (tracked)"],["first","First visited"],["near","Nearest"],["far","Farthest"],["name","Airport name"],["country","Country"]],passportSort);
 h+=selector("passportRegion","Region",[["all","All regions"],...regions.map(r=>[r,r])],passportRegion);
 h+=selector("passportCountry","Country / territory",[["all","All countries"],...COUNTRIES.map(([id])=>[id,COUNTRY_NAMES[id]||id])],passportCountry);
 h+='<input class="search" id="passportSearch" aria-label="Search visited airports" placeholder="Search city, code or country" value="'+esc(passportSearch)+'"><button data-pass-search>Search</button>';
 h+='<p class="sub">Totals include previous saves. Flight-time efficiency, last visit and aircraft flown are tracked from 0.2.2; earlier timing data is unavailable.</p>';
 const list=sortedDestinations(s,passportSort,passportRegion,passportSearch).filter(({a})=>passportCountry==="all"||a.country===passportCountry);
 if(!list.length)h+='<div class="sub">'+(places.length?'No matching destinations.':'Complete your first round trip to stamp your passport.')+'</div>';
 for(const {a,v,distance} of list){const rate=destinationEfficiency(v);h+='<div class="card destination"><div class="row"><div class="airportCode">'+a.code+'</div><div class="fill"><b>'+esc(a.city)+'</b><br><small>'+esc(COUNTRY_NAMES[a.country]||a.country)+' · '+fmt(distance)+' mi · '+fmt(v.count)+' trips</small></div><span class="value">'+money(v.earned)+'</span></div><div class="details"><span>'+money(v.earned/v.count)+' / trip</span><span>'+(rate===null?'AC/min not tracked':rateText(rate)+' AC/min')+'</span></div><small>First: '+new Date(v.first).toISOString().slice(0,10)+' · Last: '+(v.last?new Date(v.last).toISOString().slice(0,10):'Not tracked')+'</small>'+(v.timedCount?'<br><small>Efficiency based on '+fmt(v.timedCount)+' tracked trips'+(v.models?' · '+Object.keys(v.models).length+' aircraft types':'')+'</small>':'')+'</div>'}
 }
 if(passportTab==="achievements")h+=careerGoalsHtml(now())+'<div class="listTitle">Permanent achievements</div>';
 if(passportTab==="achievements")for(const a of ACH)h+='<div class="card '+(s.achievements[a.id]?"":"locked")+'"><div class="row"><div><b>'+a.name+'</b><br><small>'+a.desc+'</small></div><span class="tag">'+(s.achievements[a.id]?"✓ Earned":"Locked")+'</span></div></div>';return h;
}
let collectionQuery="";
function collectionHtml(t){const nav='<div class="tabs"><button data-collection-view="catalog" class="'+(collectionView==="catalog"?"on":"")+'">Catalog</button><button data-collection-view="museum" class="'+(collectionView==="museum"?"on":"")+'">Museum</button><button data-career-goals>Goals</button></div>';if(collectionView==="museum")return nav+museumHtml(t);const count=MODELS.filter(m=>s.owned[m.id]).length;let h=nav+'<div class="statgrid"><div><strong>'+count+'/'+MODELS.length+'</strong><small>Aircraft discovered</small></div><div><strong>'+Object.keys(s.owned).filter(k=>k.includes(":")).length+'</strong><small>Special editions</small></div></div><div class="bar"><i style="width:'+100*count/MODELS.length+'%"></i></div>';h+='<div class="card"><div class="row"><b>Aviation Collection</b><button data-aviation>Market</button></div><p class="sub">'+collectionCount(s)+'/16 discovered · '+fmt(s.assignments||0)+' assignments completed</p><div class="details">'+AIR_BRANCHES.map(cat=>'<span>'+cat+' '+collectionCount(s,cat)+'/4</span>').join("")+'</div></div>';
 h+='<div class="row"><input id="airSearch" style="min-width:0;flex:1" class="search" type="search" placeholder="Model, origin or mission" aria-label="Search aircraft" value="'+esc(collectionQuery)+'"><button data-air-search>Search</button><button data-air-clear>Clear</button></div>';
 h+=selector("collectionFilter","Collection",[["all","All aircraft"],...aviationFilters(),["commercial","Commercial jets"],["international","International & specialist"],["global","Global hub aircraft"],["research","Research aircraft"],["regional","Regional expansion"],["uncollected","Undiscovered"],["classic","Original fleet"]],collectionFilter);const list=MODELS.filter(m=>aviationMatch(m,collectionFilter)||collectionFilter==="all"||collectionFilter==="global"&&m.global||collectionFilter==="research"&&m.experimental||collectionFilter==="international"&&m.international&&!m.global||collectionFilter==="commercial"&&m.commercial&&!m.international||collectionFilter==="regional"&&m.tier||collectionFilter==="uncollected"&&!s.owned[m.id]||collectionFilter==="classic"&&!m.tier&&!m.aviation&&!m.commercial).filter(m=>[m.name,m.origin,m.cat,m.mission].join(" ").toLowerCase().includes(collectionQuery.trim().toLowerCase()));if(!list.length)h+='<div class="sub">No matching aircraft.</div>';for(const m of list)h+='<div class="card '+(s.owned[m.id]?"":"locked")+'"><div class="row">'+modelIcon(m,s.owned[m.id+":heritage"]===true)+'<div class="fill"><b>'+m.name+'</b><br><small>'+m.cat+' · '+fmt(m.range)+' mi game range</small>'+(m.aviation||m.global?'<br><small>'+(m.origin?m.origin+' · ':'')+m.mission+'</small>':'')+'</div><span class="tag">'+(s.owned[m.id]?"✓ Collected":"Undiscovered")+'</span></div></div>';return h}
// A native full-screen toggle when available, with a home-screen fallback on iPhone.
function fullScreenActive(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
function installedDisplay(){return !fullScreenActive()&&(navigator.standalone===true||matchMedia("(display-mode: standalone)").matches||matchMedia("(display-mode: fullscreen)").matches)}
function canFullScreen(){const el=document.documentElement;return (typeof el.requestFullscreen==="function"&&document.fullscreenEnabled!==false)||(typeof el.webkitRequestFullscreen==="function"&&document.webkitFullscreenEnabled!==false)}
let fullscreenHelp=false;
function fullscreenSettings(){if(installedDisplay())return '<div class="card"><b>Full Screen</b><p class="sub">Pixelport is open as a web app without browser navigation bars.</p><span class="tag">App display active</span></div>';const active=fullScreenActive(),available=canFullScreen();return '<div class="card"><b>Full Screen</b><p class="sub">'+(active?"Full-screen mode is active.":available?"Hide browser navigation and maximize your airport view.":"This browser may not support native full-screen. Play from your Home Screen for an app-like view.")+'</p><button data-fullscreen class="primary">'+(active?"Exit Full Screen":"Enter Full Screen")+'</button>'+((fullscreenHelp||!available)?'<p class="sub">On iPhone: open Pixelport in Safari, tap Share, choose Add to Home Screen, enable Open as Web App, then open the new Pixelport icon. Export your save first in case the installed app uses separate storage.</p>':"")+'</div>'}
async function toggleFullscreen(){try{if(installedDisplay()){toast("Pixelport is already in app display mode");return}if(fullScreenActive()){const exit=document.exitFullscreen||document.webkitExitFullscreen;if(exit){await exit.call(document);toast("Full screen exited")}}else if(canFullScreen()){const el=document.documentElement;const request=(typeof el.requestFullscreen==="function"&&document.fullscreenEnabled!==false)?el.requestFullscreen:el.webkitRequestFullscreen;await request.call(el);toast("Full screen enabled")}else{fullscreenHelp=true;toast("Use Add to Home Screen for full-screen play")}}catch(e){fullscreenHelp=true;toast("Full screen unavailable. Try the Home Screen option.")}finally{if(tab==="settings")renderPanel(true)}}
for(const ev of ["fullscreenchange","webkitfullscreenchange"])document.addEventListener(ev,()=>{if(tab==="settings")renderPanel(true)});
function settingsHtml(){return airportSlots()+fullscreenSettings()+'<div class="card"><b>Airport animation</b><p class="sub">Reduced motion hides ground traffic and pauses falling rain and snow. Aircraft and airport operations continue.</p><button data-ground-motion aria-pressed="'+reducedGroundMotion+'">Reduced motion: '+(reducedGroundMotion?'On':'Off')+'</button></div>'+opsSummary()+'<div class="card"><b>Screen layout</b><p class="sub">Portrait: hold your device upright for a dedicated airport overview and lower management panels. Landscape: rotate sideways for the full-width airport and side panels. The same save is used in both layouts.</p></div>'+'<div class="card"><b>Pixelport 0.7.1 — Fleet &amp; Construction Guide</b><p class="sub">Home: '+esc(airportBy[s.home].city)+' ('+s.home+'). Your progress saves in this browser, including offline elapsed time. '+(saveOK?"Local save available.":"Local save unavailable; use export.")+'</p><button data-income>Income report</button> <button data-save>Save now</button> <button data-export>Export save</button> <button data-import>Import save</button><input type="file" id="importFile" accept=".json,application/json" hidden></div><div class="card"><b>Airport weather</b><p class="sub">'+(weather.code===null?"Live data currently unavailable; displaying local day/night and clear weather.":"Live weather from Open-Meteo; visual effects only.")+' Local times use the selected airport time zone.</p><button data-weather>Refresh weather</button></div><div class="card"><b>Prototype notes</b><p class="sub">Aircraft stats and Aero Credit prices are game-balancing values. Real airport coordinates are approximate. No operating costs or paid currency. Construction, owned flights, visiting-aircraft and business income continue offline. Spaceport development is a future release.</p></div><div class="card"><button data-reset>Reset current slot</button><p class="sub">Only this airport is affected. Export first to keep it.</p></div>'}
$("panelBody").addEventListener("change",e=>{const id=e.target.id,val=e.target.value;
 if(id==="fleetOrder"){fleetOrder=val;fleetPage=0;renderPanel();return}
 if(id==="careerTitle"){if(setCareerTitle(s,val)){persist();updateHud(now())}renderPanel(true);return}
 if(id==="buildView"){buildView=val;buildDetailsId="";previewId="";renderPanel();return}
 if(id==="buildSort"){buildSort=val;try{localStorage.setItem("pixelport-build-sort",val)}catch{}renderPanel();return}
 if(id==="buildStatus"){buildStatus=val;buildDetailsId="";previewId="";renderPanel();return}
 if(["boardSort","boardRegion","boardFilter"].includes(id)){picks.clear();expandedPlane=null}
 if(id==="batchScope"){batchScope=val;renderPanel();return}
 if(id==="guideFocus"){guideFocus=val;renderPanel(true);return}
 if(id==="batchStrategy"){batchStrategy=val;renderPanel(true);return}
 if(id==="boardFilter"){boardFilter=val;showFilters=false;renderPanel();return}
 if(id==="boardRegion"){boardRegion=val;showFilters=false;renderPanel();return}
 if(id==="ownedGroup"){ownedGroup=val;fleetPage=0;renderPanel();return}
 if(id==="groupEdit"){groupEdit=val;groupNameDraft=s.groups.find(g=>g.id===val)?.name||"";groupPage=0;renderPanel();return}
 if(id==="groupAuto"){setGroupAuto(s,groupEdit,val==="on",now());persist();updateHud(now());renderPanel(true);return}
 if(id==="groupStrategy"){advance(s,now());setGroupStrategy(s,groupEdit,val);persist();updateHud(now());renderPanel(true);return}
 if(["groupSecondary","groupRegion","groupDuration"].includes(id)){const g=s.groups.find(x=>x.id===groupEdit);if(g){g[{groupSecondary:"secondary",groupRegion:"region",groupDuration:"duration"}[id]]=val;persist();updateHud(now());renderPanel(true)}return}
 if(id==="servicePlane"){servicePlane=+val;serviceCode="";renderPanel(true);return}
 if(id==="serviceCode"){serviceCode=val;renderPanel(true);return}
 if(id==="groupType"){groupType=val;groupPage=0;renderPanel(true);return}
 if(id==="groupMemberFilter"){groupMemberFilter=val;groupPage=0;renderPanel(true);return}
 if(id?.startsWith("groupAssign-")){advance(s,now());assignGroup(s,[+id.slice(12)],val==="ungrouped"?"":val);persist();updateHud(now());renderPanel(true);return}
 if(id==="mapRegion"){mapRegion=val;mapCountry="all";mapAirport="";renderPanel();return}
 if(id==="mapCountry"){mapCountry=val;mapAirport="";renderPanel(true);return}
 if(id==="mapStatus"){mapStatus=val;mapAirport="";renderPanel(true);return}
 if(id==="mapAirport"){mapAirport=val;renderPanel(true);return}
 if(id==="passportCountry"){passportCountry=val;renderPanel(true);return}
if(e.target.id==="boardSort"){boardSort=e.target.value;try{localStorage.setItem("pixelport-sort",boardSort)}catch{}renderPanel()}if(e.target.id==="passportSort"){passportSort=e.target.value;renderPanel()}if(e.target.id==="passportRegion"){passportRegion=e.target.value;renderPanel()}if(e.target.id==="passportSearch"){passportSearch=e.target.value}if(e.target.id==="ownedFilter"){ownedFilter=e.target.value;fleetPage=0;renderPanel()}if(e.target.id==="marketFilter"){marketFilter=e.target.value;marketPage=0;renderPanel()}if(e.target.id==="collectionFilter"){collectionFilter=e.target.value;renderPanel()}if(e.target.id==="strategy"){s.strategy=e.target.value;persist();renderPanel(true)}if(e.target.id==="importFile"&&e.target.files[0]){const importing=currentSlot;e.target.files[0].text().then(txt=>{try{let v=JSON.parse(txt);if(v.version!==1||!airportBy[v.home]||!v.planes?.length||!v.planes.every(p=>modelBy[p.model])||!v.build||!Array.isArray(v.jobs)||(v.traffic&&!hasTraffic(v))||!validCareerSave(v))throw Error();if(importing!==currentSlot||!confirm("Replace slot "+currentSlot+" with "+v.home+"?"))return;if(selectAirport(currentSlot,v))toast("Save imported")}catch(e){toast("Invalid Pixelport save")}})}});
$("panelBody").addEventListener("click",e=>{const pin=e.target.closest("[data-map-airport]");if(pin?.dataset?.mapAirport&&s){mapAirport=pin.dataset.mapAirport;renderPanel(true);return}
 const b=e.target.closest("button");if(!b||b.disabled||!s)return;const d=b.dataset,t=now();advance(s,t);
 if(d.slot){switchSlot(+d.slot);return}
 if(d.guideBuild){openConstructionFor(d.guideBuild);return}
 if("fleetMarket" in d){fleetTab="market";marketPage=0;marketQuery="";marketFilter="all";setTab("fleet");return}
 if("fleetDeliveries" in d){ownedFilter="delivering";ownedGroup="all";fleetPage=0;renderPanel();return}
 if(d.marketPage){marketPage=Math.max(0,marketPage+Number(d.marketPage));renderPanel();return}
 if("marketSearch" in d){marketQuery=$("marketSearch")?.value||"";marketPage=0;renderPanel();return}
 if("marketClear" in d){marketQuery="";marketPage=0;renderPanel();return}
 if("collectionCatalog" in d){collectionView="catalog";setTab("collection");return}
 if(d.collectionView){collectionView=d.collectionView;renderPanel();return}
 if("careerGoals" in d){passportTab="achievements";setTab("passport");return}
 if(d.claimGoal){toast(claimCareerGoal(s,d.claimGoal,t)?"Goal reward claimed":"Goal is not available");persist();updateHud(t);renderPanel(true);return}
 if("museumBuild" in d){openConstructionFor("museum");return}
 if("museumFleet" in d){fleetTab="owned";setTab("fleet");return}
 if(d.fleetPage){fleetPage=Math.max(0,fleetPage+Number(d.fleetPage));renderPanel();return}
 if(d.archivePage){archivePage=Math.max(0,archivePage+Number(d.archivePage));renderPanel();return}
 if(d.career){careerPick=+d.career;careerReturn=d.careerOrigin||"owned";careerNameDraft=currentCareer()?.nickname||"";setTab("career");return}
 if("careerBack" in d){if(careerReturn==="museum"){collectionView="museum";setTab("collection")}else{fleetTab=careerReturn;setTab("fleet")}return}
 if("renamePlane" in d){renameAircraft(s,careerPick,careerNameDraft);persist();toast("Nickname saved");renderPanel(true);return}
 if("saleMode" in d){saleMode=!saleMode;saleSelection.clear();renderPanel(true);return}
 if(d.salePick){const id=+d.salePick,p=s.planes.find(p=>p.id===id);if(saleSelection.has(id))saleSelection.delete(id);else if(disposalEligible(p))saleSelection.add(id);renderPanel(true);return}
 if(d.sellOne||"sellBulk" in d){const ids=d.sellOne?[+d.sellOne]:[...saleSelection],plan=disposalPlan(s,ids);if(!plan){toast("Only parked, uncommitted aircraft can be sold. Keep one active aircraft.");renderPanel(true);return}if(confirm("Sell "+ids.length+" aircraft for "+money(plan.pay)+(plan.estimated?" (includes conservative legacy estimates)":"")+"? Collection and career history will be preserved.")){const ok=sellPlanes(s,ids,now());toast(ok?"Aircraft sold · "+money(plan.pay):"Aircraft no longer available");if(ok){saleMode=false;saleSelection.clear();persist();updateHud(now());if(d.sellOne){careerReturn="archive";renderPanel(true)}else renderPanel()}}return}
 if(d.retirePlane){const p=currentCareer();if(p&&confirm("Retire "+modelFor(p).name+" to your museum? It will stop flying until restored.")){toast(retirePlane(s,+d.retirePlane,now())?"Aircraft retired to museum":"Retirement unavailable");careerReturn="museum";persist();updateHud(now());renderPanel(true)}return}
 if(d.restorePlane){const p=currentCareer();if(p&&confirm("Restore "+modelFor(p).name+" for "+money(restorationCost(p))+"?")){toast(restorePlane(s,+d.restorePlane,now())?"Aircraft restored":"Restoration unavailable");careerReturn="owned";persist();updateHud(now());renderPanel(true)}return}
 if(d.trafficView){trafficView=d.trafficView;renderPanel();return}
 if("activity" in d){setTab("activity");return}
 if(d.partnerBuild){openConstructionFor(d.partnerBuild,"commercial");return}
 if(d.partnerSign){toast(startPartner(s,d.partnerSign,t)?"Airline agreement signed":"Proposal unavailable or gates full");persist();updateHud(t);renderPanel(true);return}
 if(d.partnerAuto){togglePartner(s,d.partnerAuto,t);persist();renderPanel(true);return}
 if(d.partnerStop){if(confirm("End this airline agreement? Any visiting aircraft finishes normally.")){stopPartner(s,d.partnerStop,t);persist();updateHud(t)}renderPanel(true);return}
 if("stats" in d){setTab("stats");return}
 if("settings" in d){setTab("settings");return}
 if("airSearch" in d||"airClear" in d){collectionQuery="airClear" in d?"":$("airSearch").value;renderPanel();return}
 if("groundMotion" in d){
  reducedGroundMotion=!reducedGroundMotion;
  try{localStorage.setItem("pixelport-ground-motion",reducedGroundMotion?"reduced":"full")}catch{toast("Motion preference applies this session")}
  renderPanel(true);return
 }
 if("closeBoard" in d){setTab("airport");return}
 if("filters" in d){showFilters=!showFilters;renderPanel();return}
 if("resetRoutes" in d){boardFilter=boardRegion="all";showFilters=false;picks.clear();renderPanel();return}
 if(d.expand||d.pick){
  const id=+(d.expand||d.pick);
  if(d.pick&&boardPeriod===Math.floor(t/BOARD_MS))picks.set(id,d.code);
  expandedPlane=d.expand&&expandedPlane!==id?id:null;
  renderPanel(true);
  $("plane-"+id)?.scrollIntoView?.({block:expandedPlane?"start":"nearest"});return
 }
 if("sendAll" in d||d.plane){
  if(boardPeriod!==Math.floor(t/BOARD_MS)){toast("Board refreshed · review routes");renderPanel(true);return}
  if(d.plane)selection=+d.plane;
  else{
   const result=sendPlan(s,t,visiblePlan);
   for(const item of visiblePlan)picks.delete(item.id);
   expandedPlane=null;
   toast(result.count+" departed · "+money(result.pay)+" on arrival");persist();updateHud(t);renderPanel(true);return
  }
 }
 if(d.flightView){flightView=d.flightView;renderPanel();return}
 if(d.serviceMode){serviceMode=d.serviceMode;serviceCode="";renderPanel();return}
 if("routeOffice" in d){openConstructionFor("routeoffice","commercial");return}
 if(d.startSchedule){const ok=startSchedule(s,+d.startSchedule,d.code,t);toast(ok?"Scheduled service started":"Schedule unavailable");persist();updateHud(t);renderPanel(true);return}
 if(d.stopSchedule){stopSchedule(s,+d.stopSchedule,t);toast("Scheduled service stopped · current trip finishes normally");persist();updateHud(t);renderPanel(true);return}
 if(d.acceptContract){const p=s.planes.find(x=>x.id===+d.acceptContract),q=contractOffers(s,p,t).find(x=>x.id===d.offer);if(q&&confirm("Accept "+q.code+" for "+timeText(q.hours*HOUR_MS)+"? This plane is reserved. Initial cancellation fee "+money(q.fee)+". Unpaid bonuses are forfeited if canceled.")){toast(acceptContract(s,p.id,q.id,now())?"Contract accepted":"Offer expired");persist();updateHud(t)}renderPanel(true);return}
 if(d.cancelContract){const p=s.planes.find(x=>x.id===+d.cancelContract),fee=cancelFee(s,p,t);if(confirm("Cancel contract for "+money(fee)+" and forfeit its deferred bonus? Any booked trip still pays on landing.")){toast(cancelContract(s,p.id,now())?"Contract canceled":"Cannot cancel");persist();updateHud(t)}renderPanel(true);return}
 else if("autoToggle" in d){setAirportAuto(s,!s.operations.autoDispatch,t);persist();toast("Auto dispatch "+(s.operations.autoDispatch?"enabled":"disabled"));updateHud(t);renderPanel(true);return}
 else if("authority" in d){openConstructionFor("authority");return}
 else if("upgradeApron" in d){openConstructionFor("apron","infrastructure");return}
 else if("bulkDispatch" in d){const result=dispatchBatch(s,t,batchScope,batchStrategy);toast(result.count?"Dispatched "+result.count+" aircraft · "+money(result.pay)+" on arrival":"No aircraft ready");persist();updateHud(t);renderPanel();return}
 else if("manageGroups" in d){fleetTab="groups";if(d.groupId){groupEdit=d.groupId;groupNameDraft=s.groups.find(g=>g.id===groupEdit)?.name||""}setTab("fleet");return}
 else if(d.dispatchGroup){flightView="batch";batchScope=d.dispatchGroup;batchStrategy="group";setTab("board",null,"batch");return}
 else if("createGroup" in d){const g=createGroup(s,$("newGroupName")?.value||newGroupDraft);if(g){groupEdit=g.id;groupNameDraft=g.name;newGroupDraft="";groupPage=0;groupMemberFilter="all";groupType="all";persist();toast("Group created")}else toast("Enter a unique group name");renderPanel(true);return}
 else if("renameGroup" in d){if(renameGroup(s,groupEdit,$("groupName")?.value||groupNameDraft)){groupNameDraft=s.groups.find(g=>g.id===groupEdit).name;persist();toast("Group renamed")}else toast("Enter a unique group name");renderPanel(true);return}
 else if("deleteGroup" in d){if(confirm("Delete this group? Aircraft become ungrouped; their flights continue.")){deleteGroup(s,groupEdit);groupEdit="";groupNameDraft="";groupPage=0;persist();toast("Group deleted")}renderPanel(true);return}
 else if("groupMove" in d){const n=assignGroup(s,groupMembers().map(p=>p.id),groupEdit);persist();toast(n+" aircraft moved to group");}
 else if("groupRemove" in d){const n=assignGroup(s,groupMembers().filter(p=>p.groupId===groupEdit).map(p=>p.id),"");persist();toast(n+" aircraft ungrouped");}
 else if(d.groupPage){groupPage=Math.max(0,groupPage+Number(d.groupPage));renderPanel(true);return}
 else if(d.passCountry){passportTab="map";mapCountry=d.passCountry;mapRegion="all";mapStatus="all";mapAirport=COUNTRIES.find(([code])=>code===d.passCountry)?.[1].find(a=>a.code!==s.home)?.code||"";renderPanel();return}
 else if(d.dispatch){if(manualDispatch(s,selection,d.dispatch,t)){picks.delete(selection);if(expandedPlane===selection)expandedPlane=null;toast("Departed for "+airportBy[d.dispatch].city+" · +5%");selection=s.planes.find(manualReady)?.id||selection;persist()}else toast("Flight no longer available");}
 else if("globalMarket" in d){marketFilter="global";fleetTab="market";marketQuery="";marketPage=0;renderPanel();return} else if("international" in d){marketFilter="international";fleetTab="market";marketQuery="";marketPage=0;renderPanel();return} else if("commercial" in d){marketFilter="commercial";fleetTab="market";marketQuery="";marketPage=0;renderPanel();return} else if(d.buy){if(buy(s,d.buy,d.edition==="true",t)){toast(modelBy[d.buy].name+(s.planes.at(-1)?.phase==="delivering"?" ordered · "+timeText(modelBy[d.buy].delivery):s.planes.at(-1)?.phase==="holding"?" purchased · awaiting delivery":" added to fleet"));persist()}else toast("Not available");}
 else if("buildMilestones" in d){buildMilestones=!buildMilestones;renderPanel(true);return}
 else if(d.buildDetails){buildDetailsId=buildDetailsId===d.buildDetails?"":d.buildDetails;previewId="";renderPanel(true);if(buildDetailsId)$("build-"+buildDetailsId)?.scrollIntoView?.({block:"nearest"});return}
 else if(d.preview){buildDetailsId=d.preview;previewId=previewId===d.preview?"":d.preview;renderPanel(true);return}
 else if(d.build){if(startBuild(s,d.build,t)){toast(buildingBy[d.build].name+" construction started");buildDetailsId="";previewId="";persist();updateHud(t);renderPanel();return}else toast("Cannot start construction");}
 else if("museum" in d){collectionView="museum";setTab("collection");return}
 else if("aviation" in d){fleetTab="market";marketFilter="aviation";marketQuery="";marketPage=0;setTab("fleet");return}
 else if("newmarket" in d){fleetTab="market";marketFilter="regional";marketQuery="";marketPage=0;setTab("fleet");return}
 else if(d.fleetTab){fleetTab=d.fleetTab;fleetPage=0;marketPage=0;marketQuery="";archivePage=0;saleMode=false;saleSelection.clear();renderPanel();return}
 else if(d.choosePlane){setTab("board",+d.choosePlane);return}
 else if(d.pass){passportTab=d.pass;renderPanel();return}
 else if(d.region){passportRegion=d.region;passportCountry="all";passportTab="visited";passportSearch="";renderPanel();return}
 else if("passSearch" in d){passportSearch=$("passportSearch").value;renderPanel();return}
 else if(d.buildView){buildView=d.buildView;renderPanel();return}
 else if("income" in d){setTab("income");return}
 else if("businesses" in d){buildView="business";setTab("build");return}
 else if("fullscreen" in d){toggleFullscreen();return}
 else if("save" in d){persist();toast(saveOK?"Progress saved":"Save unavailable");}
 else if("weather" in d){fetchWeather();toast("Refreshing airport weather")}
 else if("reset" in d){if(confirm("Erase slot "+currentSlot+" ("+s.home+") and start fresh?")){localStorage.removeItem(slotKey(currentSlot));s=null;if($("portraitDashboard"))$("portraitDashboard").innerHTML="";$("visitorBadge").hidden=true;$("readyCount").textContent="0";$("readyCount").classList.remove("has-ready");$("flightsNav").setAttribute("aria-label","Flights, 0 aircraft ready");weather={code:null,temp:null,checked:0};setTab("airport");welcome();return}}
 else if("export" in d||"backup" in d){persist();const backup="backup" in d,blob=new Blob([backup?localStorage.getItem(SAVE_KEY+"-pre056"):JSON.stringify(s,null,2)],{type:"application/json"}),u=URL.createObjectURL(blob),a=document.createElement("a");a.href=u;a.download=backup?"Pixelport-original-050.json":"Pixelport-slot-"+currentSlot+"-"+s.home+".json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);return}
 else if("import" in d){$("importFile").click();return}
 updateHud(t);renderPanel(true);
});
$("panelBody").addEventListener("input",e=>{if(e.target.id==="aircraftNickname")careerNameDraft=e.target.value;if(e.target.id==="airSearch")collectionQuery=e.target.value;if(e.target.id==="passportSearch")passportSearch=e.target.value;if(e.target.id==="newGroupName")newGroupDraft=e.target.value;if(e.target.id==="groupName")groupNameDraft=e.target.value});
$("panelBody").addEventListener("keydown",e=>{if(e.target.id==="marketSearch"&&e.key==="Enter"){e.preventDefault();marketQuery=e.target.value;marketPage=0;renderPanel()}if(e.target.id==="airSearch"&&e.key==="Enter"){collectionQuery=e.target.value;renderPanel()}if(e.target.id==="passportSearch"&&e.key==="Enter"){passportSearch=e.target.value;renderPanel()}});
$("portraitDashboard")?.addEventListener("click",e=>{const b=e.target.closest("[data-dash]");if(!b||!s)return;if(["regional","commercial","international","global"].includes(b.dataset.dash)){fleetTab="market";marketFilter=b.dataset.dash;marketPage=0;marketQuery="";setTab("fleet")}else if(b.dataset.dash==="queue"){setTab("board",null,"queue")}else setTab(b.dataset.dash)});
window.addEventListener("resize",()=>{if(s&&tab==="airport")renderPortraitDashboard(now(),revenueSummary(s,now()))});
window.addEventListener("pagehide",()=>{if(s){advance(s,now());persist()}});document.addEventListener("visibilitychange",()=>{activityAt=now();if(s){advance(s,now());persist();if(!document.hidden){updateHud(now());renderPanel(true)}}});
startAirportArt();
if(s){const t=now(),oldEarned=s.earned,oldFlights=s.flights,oldVisits=Object.keys(s.visits).length,oldGuests=s.traffic?.completed||0,elapsed=t-s.last;advance(s,t);persist();updateHud(t);try{const w=JSON.parse(localStorage.getItem("pixelport-weather-"+s.home));if(w&&t-w.checked<6*3600000)weather=w}catch(e){}fetchWeather();if(elapsed>60000){toast("Welcome back · +"+money(s.earned-oldEarned)+" · "+(s.flights-oldFlights)+" trips · "+(s.traffic.completed-oldGuests)+" visitors · "+(Object.keys(s.visits).length-oldVisits)+" new airports")}}else welcome();
setInterval(tick,1000);
