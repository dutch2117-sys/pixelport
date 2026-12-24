"use strict";
const el=id=>document.getElementById(id),money=n=>Math.round(n).toLocaleString("en-US")+" AC";
const escapeText=x=>String(x).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
function timer(ms){const n=Math.max(0,Math.ceil(ms/1000));return Math.floor(n/60)+":"+String(n%60).padStart(2,"0")}
let game,slot=1,view="Airport",expanded=0,picks={},lastNotice,stopped=false;
const preview=company("Prairie Air","PEA","#64efc2","✈",Date.now());
const key=i=>"pixelport-empire-v2-"+i;
function read(i){
 for(const suffix of ["","-backup"]){
  try{
   const a=JSON.parse(localStorage.getItem(key(i)+suffix));
   if(a?.version===2&&field(a)&&Number.isFinite(a.cash)&&a.fields.every(f=>properties.includes(f.code)&&Array.isArray(f.planes)))return a;
  }catch{}
 }
}
function notify(text){clearTimeout(lastNotice);el("notice").textContent=text;lastNotice=setTimeout(()=>el("notice").textContent="",3500)}
function save(){
 if(!game||stopped)return;
 try{
  const k=key(slot),prev=read(slot);
  if((prev?.revision||0)!==game.revision){stopped=true;alert("This company changed in another window. Reload to continue.");location.reload();return}
  if(prev)localStorage.setItem(k+"-backup",JSON.stringify(prev));
  localStorage.setItem(k,JSON.stringify({...game,revision:game.revision+1}));game.revision++;
  localStorage.setItem("pixelport-empire-last",String(slot));
 }catch{notify("Saving unavailable. Export a copy in Company.")}
}
function welcome(){
 el("slots").innerHTML=[1,2,3].map(i=>'<button type="button" data-slot="'+i+'" class="'+(i===draft?"on":"")+'">'+i+' · '+escapeText(read(i)?.name||"New")+'</button>').join("");
 el("new").hidden=!!read(draft);el("back").hidden=!game;
 if(!el("welcome").open)el("welcome").showModal();
}
function start(g,i){
 upgradeLocal(g);game=g;slot=i;stopped=false;el("welcome").close();
 const before=g.cash;advance(g,Date.now());save();show("Airport");
 if(g.cash>before)notify("Welcome back · +"+money(g.cash-before));
}
el("site").innerHTML=sites.map(code=>'<option value="'+code+'">'+airportBy[code].city+', IA · '+code+'</option>').join("");
el("setup").onsubmit=e=>{
 e.preventDefault();if(read(draft))return;
 start(company(el("company").value.trim()||"Prairie Air",el("site").value,el("color").value,el("logo").value,Date.now()),draft);
};
el("welcome").oncancel=e=>{if(!game)e.preventDefault()};
el("back").onclick=()=>el("welcome").close();
const pages=["Airport","Flights","Fleet","Build","Network","Company"];
function show(page){
 movingId=0;view=page;expanded=0;picks={};el("body").scrollTop=0;
 el("sheet").hidden=view==="Airport";el("sheet").className=view==="Flights"?"wide":"";
 el("title").textContent=view==="Flights"?"Flight Board":page;
 drawUI();
}
function button(action,title,off=false,style="primary"){
 return '<button data-act="'+action+'" class="'+style+'" '+(off?"disabled":"")+'>'+title+'</button>';
}
function card(title,sub,action=""){
 return '<article><div class="row"><div><h3>'+title+'</h3><small>'+sub+'</small></div>'+action+'</div></article>';
}
function planeIcon(id){return '<canvas width="120" height="80" data-icon="'+id+'"></canvas>'}
function progress(f,t){
 const j=f.job;
 return j?'<article><strong>'+plans[j.k][0]+' · '+timer(j.end-t)+'</strong><progress value="'+(t-j.start)+'" max="'+(j.end-j.start)+'"></progress></article>':"";
}
function construction(f,t){
 let html=progress(f,t);
 if(!f.planes.length)html+=openField(f)?card("Ready for your first aircraft","Buy a Cessna 172 to open service.",button("go-Fleet","Fleet")):'<p>Complete all four opening projects. Upgrades unlock after your first aircraft purchase.</p>';
 for(const [k,[name,desc,,sec,max]] of Object.entries(plans)){
  if(!f.planes.length&&!basics.includes(k))continue;
  const lv=f.b[k],cost=buildCost(f,k),done=lv===maxLevel(f,k)||lv&&!f.planes.length;
  const blocked=k==="fuel"&&!f.b.tower;
  const title=k==="run"&&lv?"Runway":name;
  html+=card(title+(lv?" · L"+lv:""),(blocked?"Build a control tower first":desc)+(done?"":" · "+timer(sec*1000*6**lv)),done?"✓":button("build-"+k,money(cost),blocked||!!f.job||game.cash<cost));
 }
 return html;
}
function fleet(f){
 let html=(game.fields.length>1?button("go-Transfers","Transfer aircraft",false,"full")+moving():"")+card("Hangar · "+occupied(game,f)+" / "+capacity(f),"Upgrade both apron and hangar for more spaces.",button("go-Build","Build",false,""));
 for(const m of catalog){
  const cost=purchaseCost(f,m),req=need(m);if(req>3&&!municipal(f))continue;
  const lock=!openField(f)?"Finish opening projects":Math.min(f.b.run,f.b.hangar)<req?"Runway & hangar L"+req:occupied(game,f)>=capacity(f)?"No free stands":"";
  html+=card(planeIcon(m.id)+" "+m.name,m.range+" mi · "+m.speed+" mph"+(lock?"<br>"+lock:""),button("buy-"+m.id,money(cost),!!lock||game.cash<cost));
 }
 return html;
}
function fresh(code){return !game.fields.some(x=>x.visits[code])}
function badge(r){return r.network?'<mark class="owned">OWNED</mark>':fresh(r.code)?'<mark>NEW</mark>':""}
let shown=[],offerEpoch=-1;
function schedules(f,t){
 let html="<p>Choose an owned destination for a parked plane. Depart now and repeat after each 1 min turnaround, even offline or with auto off. +20% included. One plane per link. Stop to finish the current trip.</p>";
 for(const p of f.planes.slice().sort((a,b)=>Number(!!b.service)-Number(!!a.service))){
  const name=modelBy[p.model].name+" #"+p.id;
  if(p.service){
   html+=card(name+" → "+p.service,p.flight?"Returns in "+timer(p.flight.end-t):"Departs in "+timer(p.ready+60000-t),button("stop-"+p.id,"Stop",false,""));
  }else if(!p.flight){
   const options=offers(game,f,p,t,false).filter(r=>r.network);
   html+=card(name,options.length?"Round trip · AC/hr includes turnaround":"No open compatible link");
   for(const r of options)html+=card(r.code+" · "+airportBy[r.code].city,timer(r.ms)+" · "+money(r.pay)+" · "+money(r.pay*3600000/(r.ms+60000))+"/hr",button("schedule-"+p.id+"-"+r.code,"Start"));
  }
 }
 return html;
}
function flightBoard(f,t){
 shown=[];offerEpoch=Math.floor(t/1800000);
 const used=new Set(game.fields.flatMap(a=>a.planes.map(p=>p.flight?.code)));
 const scheduled=new Set();
 const reserved=new Set(Object.values(picks));
 const ready=f.planes.filter(p=>!p.flight&&!p.service).sort((a,b)=>a.ready-b.ready||a.id-b.id);
 let html=game.fields.length>1?button("go-Schedules","Scheduled routes · "+f.planes.filter(p=>p.service).length,false,"full"):"";
 for(const p of ready){
  const m=modelBy[p.model],rows=ranked(game,f,p,t);
  const r=rows.find(x=>x.code===picks[p.id]&&(!x.network||!scheduled.has(x.code)))||(game.sort==="fresh"&&rows.find(x=>fresh(x.code)&&!used.has(x.code)&&!reserved.has(x.code)))||rows.find(x=>!x.network||(!scheduled.has(x.code)&&!reserved.has(x.code)))||rows[0];
  if(!r)continue;
  if(r.network)scheduled.add(r.code);used.add(r.code);shown.push([p.id,r.code]);
  html+='<div class="rail">'+planeIcon(m.id)+'<div><b>'+m.name+'</b><small>#'+p.id+' · Idle '+timer(t-p.ready)+'</small></div><small class="spec">'+m.range+' mi<br>'+m.speed+' mph</small>'+
   button("pick-"+p.id,r.code+badge(r)+timer(r.ms)+' <strong>'+money(r.rate)+'/hr</strong> ▾',false,"pick")+button("fly-"+p.id+"-"+r.code,"Fly +5%")+'</div>';
  if(expanded===p.id)html+='<div class="routes">'+rows.map(x=>button("route-"+p.id+"-"+x.code,'<span>'+x.code+' · '+escapeText(airportBy[x.code].city)+' '+badge(x)+'<small>'+x.mi+' mi · '+timer(x.ms)+' round trip</small></span><span>'+money(x.pay)+'<small>'+money(x.rate)+'/hr</small></span>',false,"")).join("")+'</div>';
 }
 if(!f.planes.length)return card("No aircraft yet","Complete construction and purchase a plane.",button(openField(f)?"go-Fleet":"go-Build",openField(f)?"Fleet":"Build"));
 html+='<p>Round trips include the 5% manual bonus. Dispatch All uses standard pay. Owned routes add 20% with one aircraft per link.</p>';
 for(const p of f.planes.filter(p=>p.flight).sort((a,b)=>a.flight.end-b.flight.end)){
  const r=p.flight;html+=card(modelBy[p.model].name+" #"+p.id+" → "+r.code,escapeText(airportBy[r.code].city)+" · "+money(r.pay)+" on return","<strong>"+timer(r.end-t)+"</strong>");
 }
 return html+button("auto","Auto departure · "+(f.auto?waitMs(f)/60000+" min":"Off"),false,"full")+
  '<label>Auto strategy · '+f.code+'<select id="strategy" class="full">'+Object.entries(strategies).map(([id,title])=>'<option value="'+id+'" '+(f.strategy===id?'selected':'')+'>'+title+'</option>').join("")+'</select></label><small>New and owned routes fall back to highest AC/hr when unavailable.</small>';

}
function hqPanel(){
 const n=game.fields.length,locals=game.fields.filter(f=>!municipal(f)).length,limit=ownershipLimits.local[0];
 let note=n+" / "+hqSlots[game.hq-1]+" company slots · "+locals+" / "+limit+" local · "+(n-locals)+" / 2 municipal";
 let action="";
 if(locals>limit)note+="<br>All existing fields retained. New local purchases paused.";
 else if(locals===limit)note+="<br>Regional local limit reached.";
 if(game.hqEnd)note+="<br>Upgrade completes in "+timer(game.hqEnd-game.last);
 else if(n<Math.max(3,locals)+2&&n===hqSlots[game.hq-1]){
  note+=(game.hq===1?"<br>Unlock slot 3 · 2 min · ":"<br>Unlock "+hqSlots[game.hq]+" total slots · 10 min · ")+money(officePrice(game));
  action=button("hq","Upgrade",game.cash<officePrice(game));
 }else if(n===1)note+="<br>Upgrade after opening a second property.";
 return card("HQ · "+game.fields[0].code+" · Level "+game.hq,note,action);
}
function moving(){
 return game.transfers.map(x=>card(modelBy[x.plane.model].name+" #"+x.plane.id,x.from+" → "+x.to+" · Stand reserved","<strong>"+timer(x.end-game.last)+"</strong>")).join("");
}
let movingId=0;
function transferPanel(f){
 const selected=f.planes.find(p=>p.id===movingId&&!p.flight);
 let html=moving();
 if(!selected){
  html+="<p>Choose a parked aircraft at "+f.code+". Transfers are free and earn no flight income. An aircraft keeps its career totals.</p>";
  if(!f.planes.length)html+="<p>No aircraft based here.</p>";
  for(const p of f.planes)html+=card(modelBy[p.model].name+" #"+p.id,p.flight?"Returns in "+timer(p.flight.end-game.last):p.trips+" trips · "+money(p.earned),button("move-"+p.id,"Choose",!!p.flight));
  return html;
 }
 html+=card(modelBy[selected.model].name+" #"+selected.id,"From "+f.code,button("move-0","Change",false,""));
 for(const dest of game.fields.filter(a=>a!==f)){
  const reason=transferCheck(game,f,selected,dest.code);
  html+=card(airportBy[dest.code].city+" · "+dest.code,reason||timer(transferTime(f,selected,dest.code))+" travel · "+(capacity(dest)-occupied(game,dest))+" free stands",button("send-"+selected.id+"-"+dest.code,"Transfer",!!reason));
 }
 return html;
}
function network(){
 let html='<div class="row"><b>Iowa · '+game.fields.length+' / '+properties.length+' owned</b>'+button("go-Market","Market · "+(properties.length-game.fields.length))+'</div><p>One treasury · '+game.fields.reduce((n,a)=>n+a.planes.filter(p=>!p.flight&&!p.service).length,0)+' ready across all fields</p>';
 html+=hqPanel()+moving();
 for(const f of game.fields){
  const ready=f.planes.filter(p=>!p.flight&&!p.service).length;
  const work=f.job?plans[f.job.k][0]+" · <strong data-job='"+f.code+"'>0:00</strong> left":"No construction";
  const status='<b style="color:var(--green)">'+ready+' of '+f.planes.length+' ready</b><br>'+work+'<br>Auto · '+(f.auto?strategies[f.strategy]:'Off');
  html+=card(airportBy[f.code].city+" · "+f.code,(municipal(f)?"Municipal · ":"Local · ")+f.planes.filter(p=>p.service).length+" scheduled<br>"+status+"<br>"+f.trips+" trips · "+money(f.receipts.reduce((a,b)=>a+b))+" earned",button("switch-"+f.code,f.code===game.active?"Viewing":"Visit",f.code===game.active));
  if(!qualifies(f))html+='<p>For expansion at '+f.code+' · '+Math.min(12,f.trips)+'/12 trips · '+Math.min(5,Object.keys(f.visits).length)+'/5 destinations · '+Math.min(2,f.planes.length)+'/2 aircraft</p>';
 }
 return html+'<p>Use Fleet to transfer parked aircraft. Each operating link supports one round trip at a time with a 20% bonus.</p>';
}
function market(){
 const left=properties.filter(code=>!game.fields.some(f=>f.code===code));
 if(!left.length)return card("Iowa network complete","All "+properties.length+" properties acquired.",button("go-Network","Network"));
 const qualified=game.fields.every(qualifies);
 const active=field(game),sale=saleSite(game);
 const listings=left.map(code=>{
  const mi=miles(airportBy[active.code],airportBy[code]);
  const nearest=Math.min(...game.fields.map(f=>miles(airportBy[f.code],airportBy[code])));
  return {code,mi,nearest};
 }).sort((a,b)=>Number(towns.includes(b.code))-Number(towns.includes(a.code))||Number(b.code===sale)-Number(a.code===sale)||a.mi-b.mi);
 let html='<p>Iowa · '+left.length+' listings · Municipal fields earn 40% higher base fares and support L4 aircraft and eight stands.</p>';
 html+='<p>When available, one of nine local sites is 15% off. Offers refresh at midnight UTC and after purchase. Each purchase starts with empty land. Keep 23,000 AC after purchase to open the field.</p>';
 if(!qualified)html+=card("Expansion goals","Finish the goals at "+game.fields.filter(f=>!qualifies(f)).map(f=>f.code).join(", ")+".",button("go-Network","Goals",false,""));
 for(const {code,mi,nearest} of listings){
  const block=ownershipBlock(game,code),cost=priceSite(game,code),shortfall=cost+23000-game.cash;
  const info=(towns.includes(code)?"Municipal":"Local")+" · "+(block?block+"<br>":"")+mi+" mi from "+active.code+" · "+nearest+" mi to nearest owned field<br>"+(shortfall>0?money(shortfall)+" more needed":money(game.cash-cost)+" left after purchase");
  html+=card(airportBy[code].city+" · "+code+(code===sale?' <mark>−15%</mark>':""),info,button("acquire-"+code+"-"+cost,money(cost),!!block||!qualified||shortfall>0));
 }
 return html;
}
function office(f){
 const visitors=f.b.tower?card("Visitor services · "+f.guests+" completed",modelBy[visitorType(f,game.last)].name+" · "+timer(180000-game.last%180000)+" until payment<br>"+money(2100*f.b.tower)+" service + "+money(450*f.b.fuel)+" fuel per visit"):"";
 const visits={};
 for(const a of game.fields)for(const [code,v] of Object.entries(a.visits)){
  const row=visits[code]??={count:0,pay:0};row.count+=v.count;row.pay+=v.pay;
 }
 return card(escapeText(game.name),"Pixelport 2.0.5 · Company "+slot,button("slots","Saves",false,""))+
 visitors+card(f.code+" · Lifetime income",["Fleet","Visitors","Café","Fuel"].map((n,i)=>n+" "+money(f.receipts[i])).join("<br>"))+
 '<div class="row">'+button("export","Export company",false,"")+button("go-Network","Network")+'</div><p>Network passport · '+Object.keys(visits).length+' destinations</p>'+
 Object.entries(visits).sort((a,b)=>b[1].pay-a[1].pay).map(([code,v])=>card(code+" · "+escapeText(airportBy[code].city),v.count+" flights",money(v.pay))).join("");
}
function update(node,html){
 if(node._last===html)return;
 const top=node.scrollTop;node.innerHTML=html;node._last=html;node.scrollTop=top;
 for(const cv of node.querySelectorAll("[data-icon]"))paintPlane(cv.getContext("2d"),60,40,{...modelBy[cv.dataset.icon],color:game.color},78,Math.PI/2);
}
function drawUI(){
 const f=field(game),t=game.last,ready=f.planes.filter(p=>!p.flight&&!p.service).length;
 el("brand").textContent=game.logo+" "+game.name;el("brand").style.color=game.color;
 el("cash").textContent=money(game.cash);el("home").textContent=airportBy[f.code].city+" · "+f.code+" ▾";
 update(el("nav"),pages.map((n,i)=>'<button data-view="'+n+'" class="'+(view===n?"on":"")+'"><i>'+["▦","✈","✧","⚒","◎","◆"][i]+'</i>'+n+(i===1&&ready?'<em>'+ready+'</em>':"")+'</button>').join(""));
 const next=basics.find(k=>!f.b[k]);
 const guide=f.job?["Build",plans[f.job.k][0]+" · "+timer(f.job.end-t)]:next?["Build","Build "+plans[next][0]+" →"]:!f.planes.length?["Fleet","Buy your first aircraft →"]:ready?["Flights",ready+" ready to fly →"]:["Flights","Next activity · "+timer(Math.min(...f.planes.map(p=>p.flight?.end??p.ready+60000))-t)];
 update(el("guide"),button("go-"+guide[0],guide[1],false,""));
 let html="",tools="";
 if(view==="Build")html=construction(f,t);
 if(view==="Fleet")html=fleet(f);
 if(view==="Transfers"){html=transferPanel(f);tools=button("go-Fleet","← Fleet",false,"")}
 if(view==="Flights"){
  html=flightBoard(f,t);
  tools='<select id="sort" aria-label="Sort flights">'+Object.entries({rate:"Highest AC/hr",fresh:"New destinations",pay:"Highest payout",short:"Shortest trip",owned:"Owned first"}).map(([v,n])=>'<option value="'+v+'" '+(game.sort===v?"selected":"")+'>'+n+'</option>').join("")+'</select>'+button("all","Dispatch All",!shown.length,"");
 }
 if(view==="Schedules"){html=schedules(f,t);tools=button("go-Flights","← Flights",false,"")}
 if(view==="Network")html=network();
 if(view==="Market"){html=market();tools=button("go-Network","← Network",false,"")}
 if(view==="Company")html=office(f);
 update(el("tools"),tools);update(el("body"),html);
 // Leave Visit buttons and scroll position intact between state changes.
 if(view==="Network")for(const clock of el("body").querySelectorAll("[data-job]")){
  const site=game.fields.find(f=>f.code===clock.dataset.job);
  if(site?.job)clock.textContent=timer(site.job.end-game.last);
 }
}
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b||b.disabled)return;
 if(b.dataset.slot){
  const i=+b.dataset.slot;
  if(game)save();
  const existing=read(i);
  if(existing)start(existing,i);
  else{draft=i;welcome()}
  return;
 }
 if(!game||stopped)return;
 const t=Math.max(game.last,Date.now());advance(game,t);
 if(b.dataset.view){show(b.dataset.view);return}
 if(!b.dataset.act)return;
 const [action,arg,code]=b.dataset.act.split("-"),f=field(game),p=f.planes.find(x=>x.id===+arg);
 if(action==="go"){show(arg);return}
 if(action==="slots"){save();draft=slot;welcome();return}
 if(action==="export"){
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(game)],{type:"application/json"}));
  a.download="pixelport-company-"+slot+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return;
 }
 if(["fly","all","route"].includes(action)&&Math.floor(t/1800000)!==offerEpoch){notify("Board refreshed. Review flights.");drawUI();return}
 if(action==="schedule"){
  if(schedule(game,f,p,code,t)){delete picks[arg];notify("Service started · "+code)}
  else notify("Link unavailable");
 }
 if(action==="stop"&&p?.service){delete p.service;p.ready=t;notify(p.flight?"Stops on return":"Service stopped")}
 if(action==="build"&&build(game,f,arg,t))show("Airport");
 if(action==="buy"&&buy(game,f,modelBy[arg],t))show("Flights");
 if(action==="pick")expanded=expanded===p?.id?0:p?.id;
 if(action==="route"){
  picks[arg]=code;expanded=0;
  if(game.fields.some(a=>a.code===code)){
   for(const q of f.planes)if(q.id!==+arg&&picks[q.id]===code)delete picks[q.id];
  }
 }
 if(action==="fly"){
  if(depart(game,f,p,code,t)){notify("Departed for "+code+" · +5%");delete picks[arg];expanded=0}
  else notify("Route changed. Review available flights.");
 }
 if(action==="all"){
  let n=0;
  for(const [id,d] of shown)if(depart(game,f,f.planes.find(x=>x.id===id),d,t,false))n++;
  notify(n+" aircraft departed");expanded=0;picks={};
 }
 if(action==="auto")f.auto=!f.auto;
 if(action==="switch"&&game.fields.some(x=>x.code===arg)){game.active=arg;show("Airport")}
 if(action==="hq"&&confirm("Upgrade headquarters for "+money(officePrice(game))+"?"))expandHQ(game,t);
 if(action==="move")movingId=+arg;
 if(action==="send"&&confirm("Transfer aircraft #"+arg+" to "+code+"? It will leave "+f.code+" and reserve a stand at "+code+".")){
  if(transfer(game,f,p,code,t)){movingId=0;notify("Transfer started · "+code)}
  else notify("Aircraft or stand no longer available");
 }
 if(action==="acquire"){
  const price=priceSite(game,arg);
  if(+code!==price)notify("Price changed. Check the current offer.");
  else if(confirm("Purchase "+airportBy[arg].city+" ("+arg+") for "+money(price)+"? You will have "+money(game.cash-price)+" left. The field starts empty.")){
   if(acquire(game,arg))show("Airport");
   else notify("Check your balance and expansion goals.");
  }
 }
 save();drawUI();
});
document.addEventListener("change",e=>{
 if(e.target.id==="strategy"&&Object.hasOwn(strategies,e.target.value)){
  advance(game,Date.now());field(game).strategy=e.target.value;e.target.blur();save();drawUI();return;
 }
 if(e.target.id==="sort"){game.sort=e.target.value;picks={};expanded=0;save();drawUI()}
});
el("scene").onclick=e=>{
 if(!game)return;
 const rect=e.currentTarget.getBoundingClientRect(),scale=Math.min(rect.width/1536,rect.height/720);
 const x=(e.clientX-rect.left-rect.width/2)/scale+768,y=(e.clientY-rect.top-rect.height/2)/scale+360;
 const k=Object.keys(plots).find(key=>{const p=plots[key];return x>=p.x&&x<=p.x+p.w&&y>=p.y&&y<=p.y+p.h});
 if(field(game)===game.fields[0]&&x>=1328&&x<=1456&&y>=110&&y<=285)show("Network");
 else if(k)show(k==="hangar"&&openField(field(game))?"Fleet":k==="apron"&&field(game).planes.length?"Flights":"Build");
 else show("Airport");
};
function refresh(){
 if(!game||stopped)return;
 const before=game.cash,old=field(game).job,hq=game.hq,moves=game.transfers.length;
 advance(game,Date.now());
 if(game.hq!==hq)notify("Headquarters complete · "+hqSlots[game.hq-1]+" total slots");
 else if(moves!==game.transfers.length)notify("Aircraft transfer complete");
 else if(old&&!field(game).job)notify(plans[old.k][0]+" complete");
 else if(game.cash>before)notify("+"+money(game.cash-before));
 if(old!==field(game).job||game.cash!==before||hq!==game.hq||moves!==game.transfers.length)save();
 if(document.activeElement?.id!=="strategy"&&!el("body").matches(":active")&&!el("tools").matches(":active"))drawUI();
}
window.addEventListener("pagehide",()=>{refresh();save()});
document.addEventListener("visibilitychange",()=>{refresh();if(document.hidden)save()});
setInterval(refresh,1000);
let draft=1;
try{slot=Number(localStorage.getItem("pixelport-empire-last"))||1}catch{}
if(![1,2,3].includes(slot))slot=1;
draft=slot;
animate(el("scene"),()=>game||preview);
const existingCompany=read(slot);
if(existingCompany)start(existingCompany,slot);else welcome();
