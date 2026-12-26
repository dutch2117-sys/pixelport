"use strict";
const SLOT_PREF="pixelport-active-slot",slotKey=i=>i===1?SAVE_KEY:SAVE_KEY+"-slot-"+i;
function rememberedSlot(){try{const i=Number(localStorage.getItem(SLOT_PREF));return [2,3].includes(i)&&localStorage.getItem(slotKey(i))?i:1}catch{return 1}}
let currentSlot=rememberedSlot(),pendingSlot=0,activityAt=Date.now();
function slotData(i){
 const raw=localStorage.getItem(slotKey(i));if(!raw)return null;
 const a=JSON.parse(raw);
 if(a?.version!==1||!airportBy[a.home]||!a.planes?.length||!a.build||!Array.isArray(a.jobs)||!a.planes.every(p=>modelBy[p.model])||!Number.isFinite(a.last)||!validCareerSave(a))throw Error("Unreadable airport");
 return a;
}
function writeAirport(a,i){
 try{
  const key=slotKey(i),raw=localStorage.getItem(key);
  if(raw&&i===1&&!localStorage.getItem(key+"-pre056")&&!JSON.parse(raw).study)localStorage.setItem(key+"-pre056",raw);
  localStorage.setItem(key,JSON.stringify(a));return true;
 }catch{return false}
}
function load(){try{return slotData(currentSlot)}catch{return null}}
function save(a){return writeAirport(a,currentSlot)}
function addPlayTime(){
 const t=Date.now(),elapsed=t-activityAt;activityAt=t;
 if(s?.study&&!document.hidden&&elapsed>0&&elapsed<=5000)s.study.active+=elapsed;
}
function airportSlots(){
 let h='<div class="card"><b>Airport saves</b><p class="sub">Each slot earns independently while away. Balances shown here are from the last save. Open an airport to collect its offline income.</p>';
 for(let i=1;i<=3;i++){
  let a;try{a=i===currentSlot?s:slotData(i)}catch{h+='<p>Slot '+i+' · Unreadable save preserved</p>';continue}
  h+='<div class="row slot-row"><div class="fill"><b>'+i+' · '+(a?esc(airportBy[a.home].city)+' ('+a.home+')':'Empty')+'</b><br><small>'+(a?a.planes.length+' aircraft · '+compactAC(a.credits)+' AC':'Choose a home airport')+'</small></div>'+(i===currentSlot?'<span class="tag">Playing</span>':'<button data-slot="'+i+'">'+(a?'Open':'Start')+'</button>')+'</div>';
 }
 try{if(localStorage.getItem(SAVE_KEY+"-pre056"))h+='<button data-backup>Export original 0.5 save</button>'}catch{}
 return h+'<p class="sub">Stored in this browser. Export each airport separately for a portable backup.</p><button data-stats>Playtest statistics</button></div>';
}
function selectAirport(i,a){
 const t=now(),old=a.earned;
 advance(a,t);
 if(!writeAirport(a,i)){toast("Storage full. Export your airport to keep a copy.");return false}
 try{localStorage.setItem(SLOT_PREF,String(i))}catch{toast("Could not remember the active slot");return false}
 s=a;currentSlot=i;pendingSlot=0;activityAt=t;saveOK=true;
 homePick=a.home;selection=null;groupEdit="";groupNameDraft="";newGroupDraft="";groupPage=0;groupType=groupMemberFilter=ownedGroup=batchScope="all";batchStrategy="group";flightView="individual";fleetTab="owned";marketFilter=ownedFilter=buildView=collectionFilter=boardRegion=boardFilter=passportRegion=mapStatus=mapRegion=mapCountry=passportCountry="all";previewId=collectionQuery=passportSearch=mapAirport="";fleetPage=archivePage=marketPage=0;marketQuery="";guideFocus="expansion";guideCache={key:"",result:null};saleMode=false;saleSelection.clear();careerPick=0;collectionView="catalog";passportTab="regions";lastPanelHtml="";estimateCache={key:"",values:new Map()};
 weather={code:null,temp:null,checked:0,sunrise:null,sunset:null};
 $("welcome").hidden=true;$("cancelAirport").hidden=true;setTab("airport");updateHud(t);fetchWeather();toast("Slot "+i+" · "+a.home+" · +"+money(a.earned-old)+" while away");return true;
}
function switchSlot(i){
 if(![1,2,3].includes(i)||i===currentSlot)return;
 addPlayTime();advance(s,now());persist();if(!saveOK){toast("Save failed. Export your current airport first.");return}
 try{
  const a=slotData(i);if(a){selectAirport(i,a);return}
  pendingSlot=i;homePick=s.home;$("homeSearch").value="";$("cancelAirport").hidden=false;welcome();
 }catch{toast("Unable to open slot. Current airport preserved.")}
}
function studyHtml(t){
 const a=s.study,elapsed=t-a.since,vis=s.traffic.earned-a.visitor,biz=facilityEarned(s)-a.business,held=holdingEarned(s)-a.holding,total=s.earned-a.earned;
 let h='<div class="card"><div class="row"><b>Slot '+currentSlot+' · '+s.home+'</b><button data-settings>Airport saves</button></div><p class="sub">Measured since '+new Date(a.since).toLocaleString()+'. Includes offline income. Active time counts foreground play.</p></div>';
 const entries=[["Airport age",timeText(t-s.created)],["Active time",timeText(a.active)],["Time tracked",timeText(elapsed)],["Gross income",money(total)],["Aircraft bought",fmt(a.purchases)],["Aircraft spending",money(a.aircraft)],["Construction spending",money(a.construction)],["Contract cancellation fees",money(a.contractFees||0)],["Trips landed",fmt(s.flights-a.flights)],["Visitors served",fmt(s.traffic.completed-a.visits)],["Passenger movements",fmt(a.passengers)],["Visitor passengers",fmt(a.guests)],["Traffic-based sales",money(a.sales)]];
 h+='<div class="statgrid">'+entries.map(([name,value])=>'<div><strong>'+value+'</strong><small>'+name+'</small></div>').join("")+'</div>';
 h+='<div class="card"><b>Actual income mix</b><p class="sub">Balanced hub goal · 65% owned, 25% visitors, 10% businesses. Holding is listed separately.</p>';
 const mix=[["Owned flights",total-vis-biz-held,"flights"],["Visiting aircraft",vis,"visitors"],["Businesses",biz,"facilities"],["Holding",held,"holding"]];
 if(total)h+='<div class="incomebar">'+mix.map(([,n,id])=>'<i class="income-'+id+'" style="width:'+100*n/total+'%"></i>').join("")+'</div>';
 for(const [name,n,id] of mix){
  h+='<div class="income-row"><span><i class="income-dot income-'+id+'"></i>'+name+'</span><div><b>'+ (total?(100*n/total).toFixed(1)+"%":"—")+'</b><br><small>'+money(n)+'</small></div></div>';
 }
 h+='</div><div class="card"><b>Milestones since tracking began</b>';
 const marks=Object.entries(a.milestones).sort((x,y)=>x[1]-y[1]);
 return h+(marks.length?marks.map(([label,at])=>'<div class="income-row"><span>'+esc(label)+'</span><b>'+timeText(at-a.since)+'</b></div>').join(""):'<p class="sub">Complete flights or upgrades to record milestones.</p>')+'</div>';
}
