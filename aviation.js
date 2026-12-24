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
function assignment(m,a){return !!(m.experimental&&!a.circuit&&a.code&&(a.event==="Aviation festival"||hash(m.id+"|"+a.code)%3===0)||m.commercial&&m.cat==="Cargo"&&!a.circuit&&a.event==="Priority cargo"||m.aviation&&!a.circuit&&a.code&&hash(m.id+"|"+a.code+"|"+(a.event||""))%3===0)}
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

// Commercial expansion: stylized, original aircraft planforms and gameplay statistics.
const COMMERCIAL=[
 ["a223","Airbus A220-300","Passenger",3600,530,25,95000000,1,15,145,0.94,0.78,"#2589ba"],
 ["a319","Airbus A319-100","Passenger",3800,515,26,105000000,1,25,144,0.92,0.86,"#d45b35"],
 ["b7377","Boeing 737-700","Passenger",3600,525,27,115000000,1,35,140,0.95,0.82,"#456db1"],
 ["b7378","Boeing 737-800","Passenger",3400,530,30,130000000,1,45,170,1.05,0.82,"#24a484"],
 ["b738f","Boeing 737-800BCF","Cargo",2300,515,32,145000000,1,60,0,1.05,0.82,"#b47a39"],
 ["a320","Airbus A320-200","Passenger",3550,515,32,150000000,2,75,168,1.04,0.86,"#b54672"],
 ["a320n","Airbus A320neo","Passenger",4000,525,35,175000000,2,90,174,1.06,0.88,"#2885aa"],
 ["b739","Boeing 737-900ER","Passenger",3650,530,36,185000000,2,120,190,1.15,0.81,"#9185c7"],
 ["b38m","Boeing 737 MAX 8","Passenger",4050,535,38,210000000,2,180,178,1.08,0.85,"#287bbd"],
 ["b752f","Boeing 757-200PF","Cargo",3600,535,42,235000000,2,360,0,1.22,0.91,"#c18b42"]
].map(([id,name,cat,range,speed,mult,price,level,minutes,pax,length,span,color])=>({id,name,cat,range,speed,mult,price,run:8,commercial:true,shape:"airliner",color,level,delivery:minutes*60000,pax,length,span,engines:2,mission:cat==="Cargo"?"Priority commercial freight":"Commercial passenger service",requires:{certification:1,[cat==="Cargo"?"freight":"commercial"]:level,jetmaint:2}}));
MODELS.push(...COMMERCIAL);
function commercialPaint(c,m,w,h,edition){
 if(m.global){globalPaint(c,m,w,h,edition);return}
 if(m.shape!=="airliner"){aviationPaint(c,m,w*.98,h*Math.min(1.15,m.length),edition);return}
 const accent=edition?"#eab754":m.color;
 c.save();c.scale(w/125,h/125);c.scale(m.span,m.length);
 const skin="#f4f1df",edge="#263d52";
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  path(c,[[3,-14],[48,13],[51,20],[47,26],[6,12]],skin,edge,2);
  path(c,[[43,11],[48,13],[51,20],[47,26],[43,23]],accent,edge,1);
  path(c,[[2,28],[21,40],[21,46],[4,39]],skin,edge,1.6);
  rectangle(c,14,-6,10,24,4,accent,edge,2);fill(c,16,-3,6,12,"#93b8ca");fill(c,17,-3,2,13,"#e1f1e7");
  c.restore();
 }
 path(c,[[0,-48],[5,-44],[8,-33],[8,25],[4,43],[1,49],[-1,49],[-4,43],[-8,25],[-8,-33],[-5,-44]],skin,edge,2);
 fill(c,-6,-29,3,55,"#ffffff");fill(c,5,-29,3,52,accent);
 path(c,[[-5,-36],[0,-40],[5,-36],[5,-31],[0,-34],[-5,-31]],"#23526b",edge,1);
 if(m.cat==="Passenger"){for(let y=-24;y<22;y+=5){fill(c,-7,y,2,3,"#345b72");fill(c,5,y,2,3,"#345b72")}}
 else rectangle(c,-5,-23,10,17,1,"#dce4e0","#8798a1",1);
 path(c,[[-3,24],[3,29],[2,46],[-2,46]],accent,edge,1);
 c.restore();
}

// International and specialist fleet. All figures are game-balanced abstractions.
const INTERNATIONAL=[
 ["a321n","Airbus A321neo","Passenger",4200,530,45,285000000,1,360,206,1.13,.82,"#2e8aaf","airliner",2],
 ["a321lr","Airbus A321LR","Passenger",4600,530,49,340000000,1,420,200,1.15,.84,"#b95578","airliner",2],
 ["a321xlr","Airbus A321XLR","Passenger",5400,535,54,420000000,2,480,196,1.18,.86,"#27869b","airliner",2],
 ["b752","Boeing 757-200","Passenger",4550,535,51,365000000,1,420,218,1.22,.90,"#c97c33","airliner",2],
 ["b763f","Boeing 767-300F","Cargo",5500,540,57,480000000,1,540,0,1.18,1.08,"#456faa","heavy",2],
 ["a306f","Airbus A300-600F","Cargo",4100,535,55,435000000,1,480,0,1.13,1.07,"#9265bd","heavy",2],
 ["a400m","Airbus A400M Atlas","Military",3800,400,44,285000000,1,360,0,1.00,1.0,"#73988b","transport",4],
 ["c17","Boeing C-17 Globemaster III","Military",5100,510,58,510000000,2,600,0,1.10,1.1,"#839fb7","heavy",4],
 ["c390","Embraer C-390 Millennium","Military",3450,540,46,310000000,1,420,0,1.02,.87,"#487b79","heavy",2],
 ["an124","Antonov An-124 Ruslan","Cargo",6200,520,68,680000000,2,720,0,1.25,1.17,"#3d78a9","jumbo",4]
].map(([id,name,cat,range,speed,mult,price,level,minutes,pax,length,span,color,shape,engines])=>({id,name,cat,range,speed,mult,price,run:8,commercial:true,international:true,shape,color,level,delivery:minutes*60000,pax,length,span,engines,mission:cat==="Military"?"Noncombat logistics":cat==="Cargo"?"Priority commercial freight":"International passenger service",requires:{internationalcert:1,jetmaint:3,...(cat==="Military"?{military:level+3,cargo:3}:{[cat==="Cargo"?"freight":"commercial"]:level+1})}}));
MODELS.push(...INTERNATIONAL);

// Global hub catalogue. Range, speed, income and delivery are intentionally game-balanced values.
const GLOBAL_FLEET=[
 ["b763","Boeing 767-300ER","Passenger",6800,540,86,1850000000,1,18,245,1.08,1.05,"#3e7eb1","wide",2],
 ["a333","Airbus A330-300","Passenger",7200,535,94,2400000000,1,20,290,1.15,1.12,"#368c97","wide",2],
 ["md11f","McDonnell Douglas MD-11F","Cargo",6000,545,103,2600000000,1,22,0,1.15,1.05,"#bd9252","wide",3],
 ["a339","Airbus A330-900","Passenger",8200,540,116,3500000000,2,24,300,1.17,1.17,"#2cab88","wide",2],
 ["b77w","Boeing 777-300ER","Passenger",9000,555,122,4250000000,2,28,365,1.30,1.20,"#9569bd","wide",2],
 ["b789","Boeing 787-9","Passenger",8800,555,128,4750000000,2,30,290,1.17,1.22,"#298aca","wide",2],
 ["b77f","Boeing 777F","Cargo",7100,550,132,4900000000,2,30,0,1.22,1.20,"#b46b37","wide",2],
 ["b744","Boeing 747-400","Passenger",8350,565,135,5100000000,2,32,400,1.25,1.18,"#2863a6","deck",4],
 ["a359","Airbus A350-900","Passenger",9700,555,146,6200000000,3,36,325,1.22,1.27,"#bd5f64","wide",2],
 ["a35k","Airbus A350-1000","Passenger",10000,555,158,7500000000,3,42,375,1.36,1.29,"#388578","wide",2],
 ["a388","Airbus A380-800","Passenger",9150,560,174,9000000000,3,48,515,1.36,1.43,"#b49a56","super",4],
 ["er2","Lockheed ER-2","Research",4800,460,74,2100000000,1,18,0,1.12,1.35,"#8797c4","research",0],
 ["wb57","Martin WB-57","Research",2900,470,91,3600000000,2,26,0,1.06,1.22,"#d6ae54","research",2]
].map(([id,name,cat,range,speed,mult,price,level,hours,pax,length,span,color,shape,engines])=>({id,name,cat,range,speed,mult,price,run:8,commercial:true,international:true,global:true,widebody:cat!=="Research",experimental:cat==="Research",shape,color,level,delivery:hours*3600000,pax,length,span,engines,mission:cat==="Research"?"Atmospheric science and observation":cat==="Cargo"?"Intercontinental freight":"Intercontinental passenger service",requires:{globalcert:1,jetmaint:4,[cat==="Research"?"research":cat==="Cargo"?"globalfreight":"widegate"]:level}}));
MODELS.push(...GLOBAL_FLEET);
function globalPaint(c,m,w,h,edition){
 const color=edition?"#eab754":m.color,skin="#f4f1df",edge="#263d52",research=m.experimental;
 const fit=Math.min(1,(research?1.12:1.26)/m.span,1.44/m.length);
 c.save();c.scale(w/155,h/155);c.scale(m.span*fit,m.length*fit);
 for(const side of [-1,1]){
  c.save();c.scale(side,1);
  path(c,research?[[2,-12],[54,-1],[66,5],[65,12],[3,5]]:[[4,-15],[51,12],[58,21],[54,27],[7,13]],skin,edge,1.8);
  path(c,[[49,12],[57,20],[54,27],[49,23]],color,edge,1);
  path(c,[[2,29],[22,39],[23,45],[4,40]],skin,edge,1.4);
  for(let i=0;i<Math.floor(m.engines/2);i++){const x=12+i*19,y=-5+i*9;rectangle(c,x,y,9,22,4,color,edge,1.5);fill(c,x+2,y+3,5,12,"#a6c6d1")}
  c.restore();
 }
 const width=m.shape==="super"?11:m.shape==="deck"?9:research?4:8;
 path(c,[[0,-50],[width*.6,-45],[width,-35],[width,25],[width*.5,43],[0,50],[-width*.5,43],[-width,25],[-width,-35],[-width*.6,-45]],skin,edge,1.8);
 if(m.engines===3)rectangle(c,-4,32,8,17,3,color,edge,1.4);
 if(m.shape==="deck"||m.shape==="super")rectangle(c,-width+1,-34,2*width-2,m.shape==="super"?65:21,4,"#dbe7e7",edge,1);
 fill(c,width-2,-29,2,53,color);path(c,[[-4,-39],[0,-42],[4,-39],[3,-36],[0,-38],[-3,-36]],"#245574",edge,1);
 if(m.cat==="Passenger")for(let y=-26;y<26;y+=5){fill(c,-width+1,y,2,2,"#345b72");fill(c,width-3,y,2,2,"#345b72");}
 if(m.cat==="Cargo")rectangle(c,-5,-23,10,18,2,"#dce4e0","#8798a1",1);
 path(c,[[-3,24],[3,29],[2,46],[-2,46]],color,edge,1);c.restore();
}
