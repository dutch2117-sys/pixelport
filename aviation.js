"use strict";
// Pixelport figures are game balance values. Each entry has its own planform and assignment.
const AVIATION=[
 ["moth","de Havilland Tiger Moth","Historical","United Kingdom","Vintage airshow",3,{museum:1},460,105,6,185000,"biplane",1,"#ebac24"],
 ["mustang","North American P-51 Mustang","Historical","United States","Heritage flyover",4,{museum:2},1450,360,6,950000,"mustang",1,"#d64238"],
 ["ju52","Junkers Ju 52","Historical","Germany","Museum tour",5,{museum:4},1200,170,14,4200000,"tri",3,"#526677"],
 ["connie","Lockheed L-1049 Super Constellation","Historical","United States","Golden age charter",6,{museum:6,hangar:5},4700,310,22,28000000,"triple",4,"#b82638"],
 ["tucano","Embraer EMB 312 Tucano","Military","Brazil","Trainer ferry",3,{military:1},1100,260,5,350000,"trainer",1,"#e4762b"],
 ["hawk","BAE Systems Hawk T1","Military","United Kingdom","Display team practice",5,{military:2},1500,530,7,2600000,"hawk",0,"#d93542"],
 ["c130","Lockheed C-130 Hercules","Military","United States","Relief airlift",6,{military:4,cargo:2},2800,340,17,15000000,"transport",4,"#6c825d"],
 ["c2","Kawasaki C-2","Military","Japan","Humanitarian transfer",8,{military:6,jetmaint:3},4800,510,25,125000000,"heavy",2,"#6688ac"],
 ["sky","Short SC.7 Skyvan","Cargo","United Kingdom","Island freight",3,{cargo:1},720,165,7,290000,"box",2,"#e7932c"],
 ["an26","Antonov An-26","Cargo","Soviet Union","Express freight",5,{cargo:3},1600,275,10,3600000,"antonov",2,"#287fb3"],
 ["beluga","Airbus BelugaXL","Cargo","Europe","Oversized cargo",7,{cargo:5,jetmaint:2},3000,465,20,48000000,"whale",2,"#128eb5"],
 ["b748f","Boeing 747-8F","Cargo","United States","Intercontinental freight",8,{cargo:6,jetmaint:4,apron:9},5900,555,29,195000000,"jumbo",4,"#6549ac"],
 ["beaver","DHC-2 Beaver","Specialty","Canada","Backcountry supply",2,{hangar:2},650,145,4,125000,"bush",1,"#cf4531"],
 ["cl415","Canadair CL-415","Specialty","Canada","Fire crew support",4,{ground:3},1350,210,8,1300000,"boat",2,"#ef4933"],
 ["pc24","Pilatus PC-24","Specialty","Switzerland","Medical transfer",6,{hangar:5,jetmaint:1},2400,465,13,11500000,"med",2,"#bc3348"],
 ["g650","Gulfstream G650ER","Specialty","United States","Executive charter",8,{terminal:7,jetmaint:3},8600,560,24,145000000,"exec",2,"#183e72"]
].map(([id,name,cat,origin,mission,run,requires,range,speed,mult,price,shape,engines,color])=>({id,name,cat,origin,mission,run,requires,range,speed,mult,price,shape,engines,color,aviation:true}));
MODELS.push(...AVIATION);
const AIR_BRANCHES=["Historical","Military","Cargo","Specialty"];
function assignment(m,a){return !!(m.aviation&&!a.circuit&&a.code&&hash(m.id+"|"+a.code+"|"+(a.event||""))%3===0)}
function discovered(s,m){return !!(s.owned[m.id]||s.owned[m.id+":heritage"])}
function collectionCount(s,category){return AVIATION.filter(m=>(!category||m.cat===category)&&discovered(s,m)).length}
function aviationFilters(){return [["aviation","New in 0.5"],...AIR_BRANCHES.map(cat=>["cat:"+cat,cat])]}
function aviationMatch(m,f){return (f==="aviation"&&m.aviation)||f==="cat:"+m.cat}
function aviationPaint(c,m,w,h,edition){
 const type=m.shape,jet=["hawk","heavy","whale","jumbo","med","exec"].includes(type);
 const color=edition?"#f9b736":m.color,dark="#172c43",skin=type==="boat"||type==="biplane"?"#ffda52":type==="transport"?"#a1ae96":type==="heavy"?"#a7bfd4":type==="hawk"?color:edition?"#fff2ca":"#f4f6ef";
 const broad=["box","transport","heavy","whale","jumbo","boat"].includes(type),width=type==="whale"?14:broad?10:jet?6:7;
 const sweep=({hawk:22,exec:23,med:17,heavy:15,jumbo:19,whale:13,trainer:8,mustang:6,triple:7,tri:5})[type]||1;
 const root=type==="hawk"?-4:type==="box"?-17:-14,tip=root+sweep;
 c.save();c.scale(w/104,h/104);c.lineJoin="round";
 function poly(a,paint,stroke=dark){path(c,a,paint,stroke,1.8)}
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  const tail=type==="triple"?27:type==="box"?26:20;
  poly([[1,29],[tail,jet?40:34],[tail,43],[2,42]],skin);
  fill(c,tail-5,jet?39:34,5,5,color);
  if(["triple","box","boat"].includes(type))rectangle(c,tail-6,29,5,18,2,color,dark,1.6);
  poly([[2,root],[46,tip],[50,tip+4],[49,tip+11],[8,root+(jet?27:19)],[2,root+22]],skin);
  poly([[40,tip],[46,tip],[50,tip+4],[49,tip+11],[40,tip+12]],color);
  line(c,11,root+14,39,tip+9,"#758da1",1.4);
  line(c,10,root+2,39,tip+2,"#ffffffa0",2);
  line(c,12,root+(jet?22:16),39,tip+10,"#27486c55",2);
  if(type==="biplane")poly([[3,5],[46,6],[48,16],[6,20]],color);
  if(type==="boat"){fill(c,31,tip-3,6,22,color);fill(c,11,root,3,17,color)}
  if(type==="mustang")for(let i=0;i<3;i++)fill(c,17+i*6,root+3,3,15,dark);
  if(type==="bush")rectangle(c,15,-26,7,60,3,"#b3d4da",dark,2);
  if(type==="hawk")line(c,9,1,44,tip+7,"#fff4df",3);
  for(let j=0;j<Math.floor(m.engines/2);j++){
   const rear=["med","exec"].includes(type),x=rear?10:(m.engines===4?17:22)+j*16,y=rear?13:root+sweep*x/46-7;
   rectangle(c,x-4,y,9,jet?18:21,4,jet?color:"#bac9cf",dark,1.7);
   fill(c,x-2,y+2,3,12,"#ffffff94");
   if(!jet)line(c,x-9,y,x+9,y,dark,2.3);
  }
  c.restore();
 }
 const nose=type==="box"?-30:type==="bush"?-36:-49;
 poly([[0,nose],[width*.66,nose+5],[width,nose+14],[width,9],[4,35],[3,46],[0,49],[-3,46],[-4,35],[-width,9],[-width,nose+14],[-width*.66,nose+5]],skin);
 path(c,[[0,nose+3],[width-1,nose+13],[width-1,8],[2,35],[0,41]],"#23476e38");
 line(c,-width*.57,nose+19,-width*.57,8,"#ffffffa0",2);
 if(type==="exec"||type==="triple"||type==="med")for(let y=-23;y<13;y+=6)fill(c,-width+1,y,2,3,dark);
 line(c,width*.63,nose+14,width*.63,12,color,2.6);
 poly([[-width*.7,nose+13],[0,nose+9],[width*.7,nose+13],[width*.62,nose+(m.engines<=1?29:19)],[-width*.62,nose+(m.engines<=1?29:19)]],"#286589");
 line(c,-2,nose+13,2,nose+13,"#b8ffff",2);
 if(m.engines%2){line(c,-13,nose,13,nose,dark,2.5);ellipse(c,0,nose,3,3,color)}
 if(type==="med"){fill(c,-5,0,10,4,color);fill(c,-2,-3,4,10,color)}
 if(type==="whale"){line(c,-8,-22,8,-22,color,3);ellipse(c,0,-6,5,6,"#85cde2")}
 if(type==="jumbo")rectangle(c,-5,-25,10,22,4,"#becbdd","#889cac",1);
 poly([[-3,27],[0,19],[3,29],[2,47],[-2,47]],color);
 if(edition){for(let x of [-33,28])fill(c,x,tip+2,5,10,"#8e3930")}
 c.restore();
}
