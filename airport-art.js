"use strict";
/* Original overhead pixel-art airport. This renderer never changes simulation state. */
let reducedGroundMotion=false;
try{const pref=localStorage.getItem("pixelport-ground-motion");reducedGroundMotion=pref===null?matchMedia("(prefers-reduced-motion: reduce)").matches:pref==="reduced"}catch{}
const ART_W=1536,ART_H=720,SCENE_W=ART_W;
const ART={landscape:null,facilities:null,aircraft:null,regional:null,revision:0};
const ink="#26343c",clamp=(n,l,h)=>Math.min(h,Math.max(l,n));
const lerp=(a,b,t)=>a+(b-a)*t;
function rng(i){let n=Math.imul(i+37,0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296}

const FRONT_PLOTS={
 museum:{x:74,y:89,w:246,h:105,name:"MUSEUM"},
 ground:{x:63,y:205,w:225,h:106,name:"GROUND OPS"},
 terminal:{x:441,y:106,w:366,h:181,name:"TERMINAL"},
 tower:{x:835,y:60,w:143,h:227,name:"TOWER"},
 hangar:{x:1006,y:113,w:242,h:174,name:"HANGAR"},
 ops:{x:1280,y:130,w:199,h:157,name:"OPS CENTER"},
 military:{x:174,y:608,w:258,h:90,name:"AVIATION"},
 cargo:{x:639,y:608,w:258,h:90,name:"CARGO"},
 research:{x:1103,y:608,w:246,h:90,name:"RESEARCH"},
 parking:{x:329,y:88,w:96,h:105,name:"PARKING"},
 cafe:{x:303,y:204,w:131,h:82,name:"CAFÉ"},
 fuel:{x:1313,y:315,w:169,h:114,name:"FUEL"},
 rental:{x:442,y:615,w:187,h:83,name:"RENTALS"},
 regional:{x:63,y:325,w:147,h:143,name:"REGIONAL"},
 jetmaint:{x:1359,y:615,w:136,h:83,name:"JET SERVICE"}
};
const PLANE_SIZES={c172:98,pa28:98,c182:103,bonanza:106,cub:90,t6:104,baron:112,c208:120,twinotter:128,spitfire:108,dc3:148,pc12:123,kingair:137,b1900:142,saab340:154,atr42:165,q400:179,atr72:183,erj145:170,crj200:173,crj700:186,e170:190,e190:201,a220:215};
const spriteVariants=new Map();
function loadOverheadArt(){
 if(typeof Image==="undefined")return;
 for(const name of ["landscape","facilities","aircraft","regional"]){
  const img=new Image();
  img.onload=()=>{ART[name]=img;ART.revision++;spriteVariants.clear();
   if(typeof spriteCache!=="undefined")spriteCache.clear();
   if(typeof renderPanel==="function"&&typeof tab!=="undefined"&&tab!=="airport")renderPanel(true)
  };
  img.onerror=()=>{ART.revision++};
  img.src=name==="regional"?"assets/regional-aircraft.webp?v=030":"assets/overhead-"+name+".webp?v=020o";
 }
}
function fill(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function path(c,points,fillColor,strokeColor,width=1){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fillColor){c.fillStyle=fillColor;c.fill()}if(strokeColor){c.lineWidth=width;c.strokeStyle=strokeColor;c.stroke()}}
function line(c,x1,y1,x2,y2,col,w=1){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function ellipse(c,x,y,rx,ry,col){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill()}
function gradient(c,y1,y2,colors){const g=c.createLinearGradient(0,y1,0,y2);colors.forEach(([at,color])=>g.addColorStop(at,color));return g}
function rectangle(c,x,y,w,h,r,fillColor,strokeColor,width=1){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();if(fillColor){c.fillStyle=fillColor;c.fill()}if(strokeColor){c.strokeStyle=strokeColor;c.lineWidth=width;c.stroke()}}
function label(c,text,x,y,theme="dark"){
 const bg=theme==="build"?"#735424e8":theme==="empty"?"#315448d8":"#142e38e0";
 c.save();c.font="700 13px ui-monospace, monospace";c.textAlign="center";c.textBaseline="middle";
 const w=c.measureText(text).width+14;rectangle(c,x-w/2,y-10,w,20,4,bg,theme==="build"?"#d1a650":"#ffffff22");
 c.fillStyle=theme==="build"?"#ffe4a2":"#eaf2e4";c.fillText(text,x,y+1);c.restore();
}
function localClimate(home,time,code){const a=airportBy[home]||airportBy.PEA;let month=+new Intl.DateTimeFormat("en-US",{timeZone:a.tz,month:"numeric"}).format(time);if(a.lat<0)month=((month+5)%12)+1;
 const desert=["PHX","TUS","LAS","DXB","DOH","CAI","AUH","ABQ","RAK"].includes(a.code);
 const snow=weatherName(code).type==="snow",season=snow?"snow":Math.abs(a.lat)<23||desert?"summer":month>=9&&month<=11?"autumn":month===12||month<=2?"winter":month<=5?"spring":"summer";
 return {season,desert,frost:snow||season==="winter"&&Math.abs(a.lat)>=38,wet:weatherName(code).type==="rain"};
}

function runwayGeometry(b){const lv=clamp(b.run||1,1,8),margin=[0,199,155,111,76,62,48,33,24][lv],top=522-(lv-1)*2-Math.max(0,lv-6)*6,bottom=Math.min(606,602+(lv-1));return {left:margin,right:ART_W-margin,top,bottom,foot:(top+bottom)/2,lv}}
function apronGeometry(b){
 const extra=[0,-124,-84,-44,0,16,29,39,49,56,63][b.apron||1];
 return {left:290-extra,right:1250+extra,top:292,bottom:455,taxi:470};
}
function ownedStandCount(b){return Math.min((b.regional||0)>0||b.apron>8?10:8,4+(b.apron||1))}
function centerFirst(n,i){const center=Math.floor((n-1)/2),order=[center];for(let d=1;order.length<n;d++){if(center+d<n)order.push(center+d);if(center-d>=0)order.push(center-d)}return order[i%n]}
function standLayout(b){
 const a=apronGeometry(b),o=ownedStandCount(b),v=visitorCapacity(b),two=o+v>8;
 return {a,o,v,two,cell:(a.right-a.left-44)/(two?Math.max(o,v):o+v),left:a.left+22};
}
function ownedStand(b,i){const l=standLayout(b);return {x:l.left+(centerFirst(l.o,i)+.5)*l.cell,y:l.two?332:365,w:l.cell-12,size:l.two?Math.min(78,l.cell-13):Math.min(115,l.cell-14)}}
function guestStand(b,i){const l=standLayout(b);return {x:l.left+((l.two?(Math.max(l.o,l.v)-l.v)/2:l.o)+centerFirst(l.v,i)+.5)*l.cell,y:l.two?417:365,w:l.cell-12,size:l.two?Math.min(78,l.cell-13):Math.min(115,l.cell-14)}}
// Seasonal terrain is cached by art revision; runway and buildings are rendered on top.
let seasonalTerrainCache=new Map(),seasonalTerrainRevision=-1;
function winterGround(cl){return cl.season==="snow"||cl.season==="winter"&&cl.frost!==false}
function seasonalTerrain(cl){
 if(!ART.landscape||cl.season==="summer")return ART.landscape;
 if(seasonalTerrainRevision!==ART.revision){seasonalTerrainCache.clear();seasonalTerrainRevision=ART.revision}
 const seasonKey=cl.season==="winter"&&!winterGround(cl)?"mild-winter":cl.season;
 if(seasonalTerrainCache.has(seasonKey))return seasonalTerrainCache.get(seasonKey);
 const tile=document.createElement("canvas");tile.width=ART_W;tile.height=ART_H;
 const pen=tile.getContext("2d");pen.drawImage(ART.landscape,0,0,ART_W,ART_H);
 try{
  const pixels=pen.getImageData(0,0,ART_W,ART_H),a=pixels.data;
  for(let i=0;i<a.length;i+=4){
   const r=a[i],g=a[i+1],b=a[i+2];if(g<r*.87||g<b*1.10||g-r<5&&g-b<14)continue;
   const light=.25*r+.60*g+.15*b;
   if(winterGround(cl)){
    // Pale snow over grass, cooler evergreen shadows; actual snowfall appears brighter.
    const frost=cl.season==="snow"?24:5,v=clamp(86+light*.83+frost,0,244);
    a[i]=clamp(v-9,0,255);a[i+1]=clamp(v+3,0,255);a[i+2]=clamp(v+13,0,255);
   }else if(cl.season==="autumn"){
    const warm=clamp((g-45)/165,0,1);
    a[i]=clamp(r+42+warm*20,0,255);a[i+1]=clamp(g*.81+8,0,255);a[i+2]=clamp(b*.68+9,0,255);
   }else if(seasonKey==="mild-winter"){
    a[i]=clamp(r+11,0,255);a[i+1]=clamp(g*.84+7,0,255);a[i+2]=clamp(b+10,0,255);
   }else if(cl.season==="spring"){
    a[i]=clamp(r+7,0,255);a[i+1]=clamp(g*1.09+7,0,255);a[i+2]=clamp(b+9,0,255);
   }
  }
  pen.putImageData(pixels,0,0);
 }catch{return ART.landscape}
 seasonalTerrainCache.set(seasonKey,tile);return tile;
}
function backScene(c,cl,w=ART_W,h=ART_H){
 const cold=winterGround(cl),landscape=seasonalTerrain(cl);
 fill(c,0,0,w,h,cold?"#c6d8df":cl.season==="autumn"?"#b19d52":"#80b745");
 if(landscape){
  if(w===ART_W&&h===ART_H)c.drawImage(landscape,0,0,ART_W,ART_H);
  else{
   // Tile the original terrain and tree border without rescaling the artwork.
   const border=96,iw=ART_W-2*border,ih=ART_H-2*border;
   for(let x=border;x<w-border;){const tw=Math.min(iw,w-border-x);
    for(let y=border;y<h-border;){const th=Math.min(ih,h-border-y);c.drawImage(landscape,border,border,tw,th,x,y,tw,th);y+=th}
    c.drawImage(landscape,border,0,tw,border,x,0,tw,border);
    c.drawImage(landscape,border,ART_H-border,tw,border,x,h-border,tw,border);x+=tw;
   }
   for(let y=border;y<h-border;){const th=Math.min(ih,h-border-y);
    c.drawImage(landscape,0,border,border,th,0,y,border,th);
    c.drawImage(landscape,ART_W-border,border,border,th,w-border,y,border,th);y+=th;
   }
   for(const dx of [0,1])for(const dy of [0,1])c.drawImage(landscape,dx*(ART_W-border),dy*(ART_H-border),border,border,dx*(w-border),dy*(h-border),border,border);
  }
 }else for(let i=0;i<2500*w*h/(ART_W*ART_H);i++){const x=rng(i*4)*w,y=rng(i*4+1)*h;fill(c,x,y,3,3,cold?(i%2?"#d8e5e7":"#b7cbd5"):cl.season==="autumn"?(i%2?"#c9ac5c":"#9a873f"):i%2?"#8ac34b":"#79a939")}
 if(cl.season==="snow")fill(c,0,0,w,h,"#e9f5ef30");
 else if(winterGround(cl))fill(c,0,0,w,h,"#dbe9f021");
 else if(cl.desert)fill(c,0,0,w,h,"#ceb27b55");
}
function pavement(c,x,y,w,h,top,bottom){
 fill(c,x,y,w,h,gradient(c,y,y+h,[[0,top],[1,bottom]]));
 for(let i=0;i<1950;i++){const px=x+rng(i*3+17)*w,py=y+rng(i*3+18)*h;fill(c,px,py,1+rng(i*3+19)*3,1.5,i%2?"#ffffff16":"#1f2e4215")}
}
function lightsAlong(c,g,night){
 for(let x=g.left+12;x<g.right;x+=73)for(const y of [g.top-8,g.bottom+8]){
  fill(c,x-3,y-5,6,10,"#46525c");fill(c,x-2,y-4,4,5,"#ffeab4");
  if(night){ellipse(c,x,y-1,11,10,"#ffdb7940");ellipse(c,x,y-1,5,5,"#ffec99b0")}
 }
}
function fence(c,x1,y,x2){
 for(let x=x1;x<=x2;x+=28){fill(c,x,y-12,4,24,"#535e64");fill(c,x,y-12,3,21,"#bdc4bd")}
 for(const v of [y-7,y+3]){line(c,x1,v,x2,v,"#4d6267",3);line(c,x1,v-1,x2,v-1,"#d6dad0",1)}
}
function taxiPath(c,g,a){
 c.beginPath();c.moveTo(a.left+10,a.bottom-3);c.quadraticCurveTo(a.left-14,a.taxi,a.left-14,a.taxi+18);c.lineTo(a.left-14,g.top+4);
 c.moveTo(a.left+10,a.bottom-3);c.quadraticCurveTo(a.left+26,a.taxi,a.left+52,a.taxi);c.lineTo(a.right-40,a.taxi);c.quadraticCurveTo(a.right-12,a.taxi,a.right-12,a.taxi-25);c.lineTo(a.right-12,a.top+4);
 c.moveTo(768,a.taxi);c.quadraticCurveTo(791,a.taxi,791,a.taxi+25);c.lineTo(791,g.top+4);
 c.moveTo(820,a.taxi);c.quadraticCurveTo(791,a.taxi,791,a.taxi+25);
 c.moveTo(a.right-55,a.taxi);c.quadraticCurveTo(a.right+9,a.taxi,a.right+9,a.taxi+25);c.lineTo(a.right+9,g.top+4);
}
function drawAirfield(c,b,cl){
 const a=apronGeometry(b),g=runwayGeometry(b),snow=winterGround(cl),pave=cl.wet?"#777d85":"#98969f";
 // Landside access road, car park, and perimeter fence.
 pavement(c,592,0,66,112,"#85858c","#64666e");
 c.save();c.setLineDash([12,10]);line(c,625,4,625,85,"#fcfaf0",3);c.restore();
 pavement(c,432,75,382,106,"#8b8993","#696a74");rectangle(c,432,75,382,106,5,null,"#c3c1c4",3);
 for(let x=450;x<806;x+=34){line(c,x,81,x,128,"#f7f4eb",2.5)}
 fence(c,73,69,427);fence(c,830,70,1470);fence(c,48,704,1488);
 // Integral apron and yellow taxi lane. A continuous paved connector meets the runway.
 rectangle(c,a.left-15,a.top-9,a.right-a.left+30,a.bottom-a.top+23,10,"#c3c0bd","#aeacac",2);
 pavement(c,a.left,a.top,a.right-a.left,a.bottom-a.top,pave,cl.wet?"#686d76":"#84818e");
 for(let x=a.left+82;x<a.right;x+=82)line(c,x,a.top,x,a.bottom,"#56586138",1);
 for(let y=a.top+54;y<a.bottom;y+=54)line(c,a.left,y,a.right,y,"#67667435",1);
 c.save();c.lineCap="round";c.lineJoin="round";
 taxiPath(c,g,a);c.strokeStyle="#bdbab8";c.lineWidth=53;c.stroke();
 taxiPath(c,g,a);c.strokeStyle=pave;c.lineWidth=43;c.stroke();
 taxiPath(c,g,a);c.strokeStyle="#edd25b";c.lineWidth=4;c.stroke();c.restore();
 const layout=standLayout(b);
 function stand(p,guest){
  const w=Math.min(p.w,158),h=layout.two?36:49,top=p.y-h,bottom=p.y+h;
  c.save();c.strokeStyle=guest?"#a9e5ee":"#f4d45b";c.lineWidth=2.7;c.beginPath();c.moveTo(p.x-w/2,top);c.lineTo(p.x-w/2,bottom);c.lineTo(p.x+w/2,bottom);c.lineTo(p.x+w/2,top);c.stroke();
  line(c,p.x,top+12,p.x,bottom,guest?"#a9e5ee":"#efd25b",2.5);
  if(!layout.two||guest)line(c,p.x,bottom,p.x,a.taxi,guest?"#a9e5ee":"#edd25b",2);
  else line(c,p.x,bottom,p.x,375,"#edd25b",2);
  c.restore();
 }
 for(let i=0;i<layout.o;i++)stand(ownedStand(b,i),false);
 for(let i=0;i<layout.v;i++)stand(guestStand(b,i),true);
 if(layout.two)line(c,a.left+20,375,a.right-22,375,"#e9cb58",2.2);
 if((b.regional||0)>0){pavement(c,200,369,Math.max(18,a.left-200),43,pave,"#7f8993");line(c,203,390,a.left+5,390,"#efd265",3)}
 if((b.run||1)>=7){for(let x=a.left+30;x<a.right-25;x+=75){fill(c,x,a.bottom+4,4,6,"#76b5d8");fill(c,x,a.top-5,4,6,"#7bb9db")}}
 // Dark paved runway, full-length, with both threshold ends and crisp markings.
 rectangle(c,g.left-7,g.top-5,g.right-g.left+14,g.bottom-g.top+10,3,snow?"#e1ecea":"#c7c6bb","#757c7a",2);
 const lv=b.run||1;
 pavement(c,g.left,g.top,g.right-g.left,g.bottom-g.top,cl.wet?"#4a4b56":lv===1?"#53515c":"#4c4c57",cl.wet?"#373d49":"#393841");
 line(c,g.left+3,g.top+4,g.right-3,g.top+4,"#f3f0e9",3);line(c,g.left+3,g.bottom-4,g.right-3,g.bottom-4,"#f3f0e9",3);
 for(let x=g.left+165;x<g.right-180;x+=112)fill(c,x,g.foot-2,69,4,"#f3f0ea");
 for(let i=0;i<6;i++){let y=g.top+11+i*(g.bottom-g.top-22)/5;fill(c,g.left+16,y,52,5,"#f3f0eb");fill(c,g.right-68,y,52,5,"#f3f0eb")}
 c.save();c.font="bold 31px ui-monospace,monospace";c.fillStyle="#fffdf1";c.textAlign="center";c.textBaseline="middle";c.fillText(campus(b).stage===2?"09L":"09",g.left+102,g.foot);c.fillText(campus(b).stage===2?"27R":"27",g.right-102,g.foot);c.restore();
 if(g.lv>=7){for(const x of [g.left+133,g.right-156]){fill(c,x,g.top+14,23,7,"#e8e7dd");fill(c,x,g.bottom-21,23,7,"#e8e7dd")}}
 lightsAlong(c,g,false);
 for(let i=0;i<12;i++){let x=g.left+45+i*(g.right-g.left-90)/11;fill(c,x,501,5,10,"#5b6261");fill(c,x-2,500,9,6,"#f4da74")}
}
function drawBuildingFallback(c,id,x,y,w,h){
 const roof=id==="ground"?"#be7740":id==="cargo"?"#d7ad45":id==="museum"?"#ad6e46":"#416c91";
 if(id==="tower"){fill(c,x+w*.33,y+h*.28,w*.34,h*.72,"#d8c9a6");rectangle(c,x+w*.08,y+h*.15,w*.84,h*.24,4,"#bba792",ink,2);fill(c,x+w*.17,y+h*.2,w*.66,h*.12,"#3588a3");line(c,x+w*.5,y,x+w*.5,y+h*.17,"#4c565c",3)}
 else{fill(c,x+3,y+12,w-6,h-12,"#d7cdb4");fill(c,x,y+3,w,13,roof);for(let i=0;i<4;i++)rectangle(c,x+10+i*(w-20)/4,y+h*.45,(w-30)/4,h*.36,2,"#42748b",ink,1);if(id==="hangar"||id==="military"||id==="cargo"){fill(c,x+w*.36,y+h*.32,w*.44,h*.68,"#446071");line(c,x+w*.58,y+h*.32,x+w*.58,y+h,"#95b7bc",2)}}
}

function buildingBox(id,p,lv){
 const r=FACILITY_SPRITES[id],ratio=r?r[2]/r[3]:2,wScale=Math.min(.97,.53+.105*Math.max(0,lv-1));
 let w=Math.min(p.w*wScale,(p.h-9)*ratio),h=w/ratio;
 return {x:p.x+(p.w-w)/2,y:p.y+p.h-h-6,w,h}
}
function drawBusiness(c,id,p,lv){
 const x=p.x+5,y=p.y+7,w=p.w-10,h=p.h-17,scale=Math.min(1,.70+lv*.055),cx=x+w/2,bottom=y+h;
 if(id==="parking"){
  rectangle(c,x,y,w,h,3,"#777981","#c0bcb0",2);const n=Math.min(6,2+lv),cw=w/3;
  for(let i=0;i<6;i++){let xx=x+(i%3)*cw,yy=y+Math.floor(i/3)*h/2;line(c,xx+2,yy+5,xx+2,yy+h/2-5,"#f2eaca",1.5);if(i<n)drawCar(c,xx+cw/2+1,yy+h/4,["#d96c57","#62a0d2","#edc45d","#edeae3"][i%4],Math.min(24,cw*.85),Math.PI/2)}
  fill(c,x+4,y+3,16,14,"#34729c");c.save();c.fillStyle="#fff";c.font="bold 11px monospace";c.fillText("P",x+8,y+14);c.restore()
 }else if(id==="fuel"){
  rectangle(c,x,y,w,h,4,"#b2ada1","#747f80",2);
  let tankW=Math.min(32,w*.20),tankH=h*(.42+.022*lv);
  for(let i=0;i<Math.min(4,1+Math.ceil(lv/3));i++){let xx=x+10+i*(tankW+5);rectangle(c,xx,y+5,tankW,tankH,5,"#d4dadb","#52636e",2);fill(c,xx+5,y+9,4,tankH-8,"#f4f5ee");line(c,xx,y+20,xx+tankW,y+20,"#939ca2",2)}
  rectangle(c,cx-w*.37,bottom-33,w*.74,28,2,"#ca7644","#874e36",2);fill(c,cx-w*.37,bottom-32,w*.74,6,"#efc76a");for(let i=0;i<3;i++)fill(c,cx-w*.25+i*w*.25,bottom-24,8,18,"#386a75");line(c,cx-w*.34,bottom-2,cx+w*.34,bottom-2,"#f0d455",2);
 }else if(id==="rental"){
  rectangle(c,x,y+h*.75,w,h*.25,2,"#b6bab3","#929b96",1);
  const r=FACILITY_SPRITES.hangar,hw=w*scale,hh=Math.min(h*.88,hw*r[3]/r[2]);
  if(ART.facilities&&r)c.drawImage(ART.facilities,...r,cx-hw/2,bottom-hh,hw,hh);else drawBuildingFallback(c,"hangar",cx-hw/2,bottom-hh,hw,hh);
  if(lv>=3){fill(c,x+3,bottom-12,22,10,"#688fa7");fill(c,x+w-25,bottom-12,22,10,"#688fa7")}
 }else if(id==="cafe"){
  const bw=w*scale,bx=cx-bw/2,by=y+9;
  fill(c,bx+3,by+12,bw-6,h-18,"#ead0ab");rectangle(c,bx,by,bw,25,2,"#a96646","#85503e",2);
  for(let i=0;i<8;i++)line(c,bx+i*bw/8,by+2,bx+i*bw/8,by+22,"#db9667",1.5);
  for(let i=0;i<4;i++)rectangle(c,bx+5+i*(bw-10)/4,by+28,(bw-17)/4,15,1,"#3484a4","#e5e6d5",1.5);
  fill(c,bx+2,bottom-10,bw-4,10,"#d5c5a4");
  for(let i=0;i<8;i++)fill(c,bx+4+i*(bw-8)/8,by+24,(bw-8)/8,7,i%2?"#f7e7be":"#6cae82");
 }
}
function drawRegionalFacility(c,id,p,lv){
 const x=p.x+4,y=p.y+4,w=p.w-8,h=p.h-12,cx=x+w/2;
 rectangle(c,x,y,w,h,4,"#b4b5b1","#7c8a89",2);
 if(id==="regional"){
  const bw=w-10,bh=42+lv*8,roofY=y+5;
  rectangle(c,x+5,roofY,bw,bh,3,"#c3cad0","#526778",2);
  rectangle(c,x+6,roofY+2,bw-2,14,2,"#5b8dba","#3b6c99",2);
  for(let i=0;i<6;i++){fill(c,x+10+i*(bw-8)/6,roofY+22,(bw-13)/6,14,"#3680a6");fill(c,x+10+i*(bw-8)/6,roofY+22,(bw-13)/6,4,"#83c8eb")}
  const r=FACILITY_SPRITES.terminal,ww=w*.80,hh=Math.min(ww*r[3]/r[2],55);if(ART.facilities)c.drawImage(ART.facilities,...r,cx-ww/2,y+h-hh,ww,hh);else drawBuildingFallback(c,"terminal",cx-ww/2,y+h-hh,ww,hh);
  if(lv>=2){rectangle(c,x+w-29,roofY+bh-7,28,13,2,"#9daeb8","#536d80",2);fill(c,x+w-24,roofY+bh-4,17,5,"#78bade")}
  for(let i=0;i<lv;i++)fill(c,x+10+((w-20)/5)*i,y+h-5,10,4,"#e8ca63")
 }else{
  const r=FACILITY_SPRITES.hangar,ww=w*.78,hh=Math.min(ww*r[3]/r[2],h-6);
  if(ART.facilities)c.drawImage(ART.facilities,...r,cx-ww/2,y+h-hh-3,ww,hh);else drawBuildingFallback(c,"hangar",cx-ww/2,y+h-hh-3,ww,hh);
  rectangle(c,x+2,y+h-22,24,12,2,"#e1b34e","#5c675f",1);fill(c,x+5,y+h-20,8,6,"#8bb7c5");
  for(let i=0;i<Math.min(3,lv);i++)fill(c,x+w-10-i*5,y+h-7,3,4,"#f0d362");
 }
}
function drawStructure(c,id,p,lv,job,cl){
 if(!lv){
  c.save();fill(c,p.x,p.y,p.w,p.h,(winterGround(cl))?"#e5eee054":"#9fcd5538");c.lineWidth=3;c.strokeStyle=job?"#ffdc7a":(winterGround(cl))?"#748b91":"#fff7dd";c.setLineDash([11,7]);c.strokeRect(p.x+2,p.y+2,p.w-4,p.h-4);c.restore();
  c.save();c.font="bold 33px ui-monospace,monospace";c.fillStyle=(winterGround(cl))?"#456874":"#fffce7";c.textAlign="center";c.fillText(job?"⚒":"+",p.x+p.w/2,p.y+p.h/2+4);c.restore();
  label(c,job?"BUILDING":p.name,p.x+p.w/2,p.y+p.h-13,job?"build":"empty");return
 }
 if(evolvedBuilding(c,id,p,lv))return;
 if(["regional","jetmaint"].includes(id)){drawRegionalFacility(c,id,p,lv);label(c,job?"BUILDING · "+job.level:p.name+" · "+lv,p.x+p.w/2,p.y+p.h-7,job?"build":"dark");return}
 if(["parking","fuel","cafe","rental"].includes(id)){drawBusiness(c,id,p,lv);label(c,job?"BUILDING · "+job.level:p.name+" · "+lv,p.x+p.w/2,p.y+p.h-7,job?"build":"dark");return}
 const q=buildingBox(id,p,lv),base=p.y+p.h;
 ellipse(c,p.x+p.w*.53,base-3,q.w*.52,9,"#203a3255");
 rectangle(c,p.x+4,base-13,p.w-8,17,3,"#c1bdb3","#8e9891",1.2);
 if(lv>=3&&id!=="tower"){
  const h=Math.min(q.h*.57,36+lv*4);rectangle(c,p.x+2,base-h,p.w-4,h,3,"#dad6cd","#657781",2);
  fill(c,p.x+2,base-h,p.w-4,7,id==="terminal"?"#bb714f":"#6084a6");
  for(let x=p.x+10;x<p.x+p.w-12;x+=28)fill(c,x,base-h+12,18,Math.min(20,h-17),"#477e99");
 }
 const r=FACILITY_SPRITES[id];if(ART.facilities&&r)c.drawImage(ART.facilities,...r,q.x,q.y,q.w,q.h);else drawBuildingFallback(c,id,q.x,q.y,q.w,q.h);
 if(winterGround(cl))ellipse(c,q.x+q.w*.5,base-2,q.w*.44,5,"#f5faf4be");
 if(job){label(c,"BUILDING • L"+job.level,p.x+p.w/2,base-8,"build");line(c,p.x+p.w*.83,q.y-3,p.x+p.w*.83,base,"#eec155",3);line(c,p.x+p.w*.83,q.y-3,p.x+p.w*.3,q.y-3,"#eec155",3)}
 else label(c,p.name+" · "+lv,p.x+p.w/2,base-7);
}
function drawCar(c,x,y,col="#e7b74d",w=25,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);ellipse(c,2,3,w*.47,10,"#26353550");rectangle(c,-w/2,-9,w,17,3,col,"#414b57",2);
 fill(c,-w*.18,-7,w*.40,14,"#bedce3");fill(c,-w*.04,-7,w*.10,14,col);fill(c,w*.39,-6,3,4,"#fff6c5");fill(c,w*.39,2,3,4,"#fff6c5");c.restore()
}
function sceneBase(c,b,cl,night,jobs){
 const k=campus(b);
 campusGround(c,b,cl,k);drawAirfield(c,b,cl);
 accessRoad(c,b,k);freightDistrict(c,b,k);landsideDetails(c,b);partnerDistrict(c,b,k);globalDistrict(c,b,k);
 for(let i=0;i<Math.min(7,b.terminal+1);i++)drawCar(c,468+i*47,104,["#d95946","#4c9ac4","#f2d46c","#e5e9e7"][i%4],28,Math.PI/2);
 for(const [id,p] of Object.entries(FRONT_PLOTS))drawStructure(c,id,p,b[id]||0,jobs.find(j=>j.id===id),cl);
 const g=runwayGeometry(b),a=apronGeometry(b);
 for(const j of jobs)if(FRONT_PLOTS[j.id])crane(c,FRONT_PLOTS[j.id]);
 const runJob=jobs.find(j=>j.id==="run"),apronJob=jobs.find(j=>j.id==="apron");
 if(runJob)label(c,"RUNWAY CONSTRUCTION · "+runJob.level,768,g.top-15,"build");
 if(apronJob)label(c,"APRON CONSTRUCTION · "+apronJob.level,768,a.top+7,"build");
}
function modelVariant(m,edition){
 if(m.aviation||m.commercial){
  const key="aviation:"+m.id+":"+m.color+":"+edition;
  if(!spriteVariants.has(key)){
   const sprite=document.createElement("canvas");sprite.width=144;sprite.height=120;
   const pen=sprite.getContext("2d");pen.translate(72,60);(m.commercial?commercialPaint:aviationPaint)(pen,m,144,120,edition);
   spriteVariants.set(key,{img:sprite,rect:[0,0,144,120]});
  }
  return spriteVariants.get(key);
 }
 const r=(m.tier?REGIONAL_SPRITES:AIRCRAFT_SPRITES)[m.id],atlas=m.tier?ART.regional:ART.aircraft;if(!r||!atlas)return null;
 const changed=edition||m.color!==modelBy[m.id]?.color;if(!changed)return {img:atlas,rect:r};
 const key=m.id+":"+m.color+":"+edition;if(spriteVariants.has(key))return spriteVariants.get(key);
 const c=document.createElement("canvas");c.width=r[2];c.height=r[3];const g=c.getContext("2d");g.drawImage(atlas,...r,0,0,c.width,c.height);
 g.globalCompositeOperation="source-atop";g.globalAlpha=edition?.28:.22;fill(g,0,0,c.width,c.height,edition?"#f4c44e":m.color);g.globalCompositeOperation="source-over";g.globalAlpha=1;
 const item={img:c,rect:[0,0,c.width,c.height]};spriteVariants.set(key,item);return item;
}

function fallbackPlane(c,m,w,h,color){
 const cx=w*.5,cy=h*.5;
 path(c,[[-w*.07,-h*.4],[w*.07,-h*.4],[w*.10,-h*.10],[cx,-h*.13],[cx,h*.06],[w*.10,h*.06],[w*.055,h*.36],[w*.22,h*.40],[w*.22,cy],[-w*.22,cy],[-w*.22,h*.40],[-w*.055,h*.36],[-w*.10,h*.06],[-cx,h*.06],[-cx,-h*.13],[-w*.10,-h*.10]],"#f1ede3",ink,1.8);
 fill(c,-w*.46,-h*.10,w*.16,h*.12,color);fill(c,w*.3,-h*.10,w*.16,h*.12,color);
 rectangle(c,-w*.06,-h*.34,w*.12,h*.18,3,"#397b9e",ink,1);
 line(c,-w*.13,-h*.46,w*.13,-h*.46,"#747c82",2);
 if(m.shape==="twin"){ellipse(c,-w*.19,-h*.13,w*.065,h*.17,color);ellipse(c,w*.19,-h*.13,w*.065,h*.17,color)}
}
function paintPlane(c,x,y,m,size,angle=0,edition=false,aspect=1){
 const v=modelVariant(m,edition),r=(m.tier?REGIONAL_SPRITES:AIRCRAFT_SPRITES)[m.id],ratio=r?r[2]/r[3]:1.2,w=size*Math.min(1,ratio),h=size*Math.min(1,1/ratio);
 c.save();c.translate(x,y);c.scale(aspect,1);c.rotate(angle);
 if(v)c.drawImage(v.img,...v.rect,-w/2,-h/2,w,h);else fallbackPlane(c,m,w,h,edition?"#e9ba48":m.color);
 c.restore();return h
}
function drawPlane(c,x,y,m,angle=0,scale=1,edition=false){paintPlane(c,x,y,m,Math.min(56,34*scale),angle,edition)}
function smoothNodes(nodes){
 const out=[nodes[0]];
 for(let i=1;i<nodes.length-1;i++){
  const a=nodes[i-1],p=nodes[i],b=nodes[i+1],ab=Math.hypot(p[0]-a[0],p[1]-a[1]),bc=Math.hypot(b[0]-p[0],b[1]-p[1]);if(ab<1||bc<1){out.push(p);continue}
  const d=Math.min(24,ab*.27,bc*.27),k0=d/ab,k1=d/bc;
  const start=[lerp(p[0],a[0],k0),lerp(p[1],a[1],k0),lerp(p[2]||0,a[2]||0,k0)],end=[lerp(p[0],b[0],k1),lerp(p[1],b[1],k1),lerp(p[2]||0,b[2]||0,k1)];
  out.push(start);
  for(let k=1;k<=6;k++){const z=k/6,inv=1-z;out.push([inv*inv*start[0]+2*inv*z*p[0]+z*z*end[0],inv*inv*start[1]+2*inv*z*p[1]+z*z*end[1],inv*inv*start[2]+2*inv*z*(p[2]||0)+z*z*end[2]])}
 }
 out.push(nodes[nodes.length-1]);return out;
}
function pointAlong(nodes,t){
 nodes=smoothNodes(nodes);
 // Round curves and distance-weighted sampling avoid teleporting or snapping onto the taxiway.
 const len=nodes.slice(1).map((v,i)=>Math.hypot(v[0]-nodes[i][0],v[1]-nodes[i][1])),total=len.reduce((a,b)=>a+b,0);
 let at=clamp(t,0,.999999)*total,i=0;while(i<len.length-1&&at>len[i])at-=len[i++];
 const a=nodes[i],b=nodes[i+1],u=len[i]?at/len[i]:0,angle=Math.atan2(b[0]-a[0],-(b[1]-a[1]));
 return {x:lerp(a[0],b[0],u),y:lerp(a[1],b[1],u),angle,alt:lerp(a[2]||0,b[2]||0,u),factor:1,parked:false}
}
function routeNodes(g,stand,departing,b){
 const a=apronGeometry(b),x0=a.left-14,x1=a.right+9,y=g.foot,layout=standLayout(b),lane=layout.two&&stand.y<375?375:a.taxi;
 if(departing)return [[stand.x,stand.y],[stand.x,lane],[a.left+18,lane],[a.left+18,a.taxi],[x0,a.taxi+18],[x0,y],[g.right-190,y],[g.right+90,y-105,105]];
 return [[g.left-90,y-105,105],[g.left+150,y],[x1,y],[x1,a.taxi+20],[a.right-22,a.taxi],[a.right-22,lane],[stand.x,lane],[stand.x,stand.y]];
}
function renderOwned(p,t,idx,b,g,remote=null){
 const elapsed=t-p.started,left=p.due-t,window=15000,stand=remote||ownedStand(b,idx);let q;
 if(elapsed>=0&&elapsed<window)q=pointAlong(remote?remotePath(b,stand,true):routeNodes(g,stand,true,b),elapsed/window);
 else if(left>=0&&left<window)q=pointAlong(remote?remotePath(b,stand,false):routeNodes(g,stand,false,b),1-left/window);
 else return null;
 return {...q,p,m:modelFor(p),guest:false,size:stand.size}
}
function renderHolding(p,t,idx,b,g){
 const angle=(t-p.holdSince)/44000*Math.PI*2+idx*1.47,rx=ART_W*.38,ry=ART_H*.33;
 return {x:ART_W*.5+Math.cos(angle)*rx,y:ART_H*.49+Math.sin(angle)*ry,angle:Math.atan2(-Math.sin(angle)*rx,-Math.cos(angle)*ry),alt:65,parked:false,p,m:modelFor(p),guest:false,holding:true,size:47};
}
function renderVisitor(v,t,b,g,remote=null){
 const elapsed=t-v.arrival,left=v.due-t,stand=remote||guestStand(b,v.stand);if(elapsed<0||left<0)return null;let q;
 if(elapsed<VISIT_TAXI_MS)q=pointAlong(remote?remotePath(b,stand,false):routeNodes(g,stand,false,b),elapsed/VISIT_TAXI_MS);
 else if(left<VISIT_TAXI_MS)q=pointAlong(remote?remotePath(b,stand,true):routeNodes(g,stand,true,b),1-left/VISIT_TAXI_MS);
 else q={...stand,angle:stand.angle||0,alt:0,parked:true};
 return {...q,p:v,m:visitorModel(v),guest:true,size:stand.size}
}
function drawActor(c,item,g,aspect=1){
 const w=Math.min(PLANE_SIZES[item.p.model]||(item.m.commercial?200:item.m.aviation?85+item.m.run*10:100),(item.size||115)*(item.parked?1:(item.alt>0?1.75:1.30)));
 const alt=item.alt||0;ellipse(c,item.x+6,item.y+7+alt,w*.39,w*.23,alt>2?"#26313a3c":"#25323b70");
 const h=paintPlane(c,item.x,item.y,item.m,w,item.angle||0,item.p.edition,aspect);
 if(item.holding||item.guest||item.p.edition){ellipse(c,item.x,item.y-h/2-7,5,5,"#233742");ellipse(c,item.x,item.y-h/2-7,3,3,item.holding?"#ffad65":item.guest?"#8be5f3":"#f9d874")}
}
function dayLighting(t){let h=s?hourLocal(t):14,[rise,set]=s?sunTimes(t):[6.5,18.5],dark=0,warm=0;
 if(h<rise-.55||h>=set+.55)dark=.59;else if(h<rise+.6){dark=clamp((rise+.55-h)*.40,0,.55);warm=.23*(1-Math.min(1,Math.abs(h-rise)))}
 else if(h>set-.7){dark=clamp((h-set+.55)*.40,0,.56);warm=.26*(1-Math.min(1,Math.abs(h-set)))}
 return {dark,warm,night:dark>.24}
}
function weatherOverlay(c,wt,ts,light,b,g,cl){
 const k=campus(b);
 if(wt==="cloud"||wt==="rain"){fill(c,-k.edge,0,k.w,k.h,"#4b6d832d");fill(c,-k.edge,0,k.w,260,gradient(c,0,260,[[0,"#7f949e6b"],[1,"#7f949e00"]]));}
 if(light.warm)fill(c,-k.edge,0,k.w,k.h,"rgba(235,143,71,"+light.warm+")");
 if(light.dark){
  fill(c,-k.edge,0,k.w,k.h,"rgba(13,29,61,"+light.dark+")");
  fill(c,-k.edge,0,k.w,310,gradient(c,0,310,[[0,"#0c1c4470"],[1,"#0c1c4400"]]));
  if(light.night){
   litCampus(c,b,k);
   
   lightsAlong(c,g,true);if(k.stage===2)lightsAlong(c,{left:65-k.edge,right:ART_W+k.edge-65,top:874,bottom:984},true);
   for(const [id,p] of Object.entries(FRONT_PLOTS)){const lv=b[id]||0;if(!lv)continue;const q=buildingBox(id,p,lv);
    // Warm exterior lamps at building entries, with an understated glow.
    for(const u of [.24,.77]){let x=q.x+q.w*u,y=p.y+p.h-Math.min(21,q.h*.22);ellipse(c,x,y,12,9,"#ffd67c22");ellipse(c,x,y,5,4,"#ffe4a86a");ellipse(c,x,y,2.5,2.5,"#fff0b7")}
   }
  }
 }
 if(wt==="rain"||wt==="snow"){const count=wt==="rain"?210:150;for(let i=0;i<count;i++){const x=(rng(i*7+4)*k.w+ts*(wt==="rain"?.081:.022))%k.w-k.edge,y=(rng(i*7+6)*k.h+ts*(wt==="rain"?.32:.044))%k.h;
   if(wt==="snow")ellipse(c,x,y,1+rng(i)*1.5,1+rng(i)*1.5,"#f6faf0e0");else line(c,x,y,x-4,y+11,"#c8e5ef88",1.2)
  }}
 if(wt==="fog")fill(c,-k.edge,0,k.w,k.h,gradient(c,0,720,[[0,"#dde7e955"],[.52,"#e2eceab0"],[1,"#e2ecea38"]]));
}

function drawMuseumExhibits(c,exhibits){
 if(!exhibits?.length)return;
 rectangle(c,13,92,53,106,4,"#a2a9a7","#517267",2);
 for(let i=0;i<Math.min(3,exhibits.length);i++){const p=exhibits[i],x=39,y=108+i*30;rectangle(c,20,y-13,38,28,2,"#bac0b7","#e6e3bf",1);paintPlane(c,x,y,modelFor(p),30,0,p.edition)}
 label(c,"EXHIBITS "+exhibits.length,47,202);
}
function createRunwaySequencer(){
 const pending=[],active=[null,null],seen=new Map();
 let previous=null;
 return {
  reset(){pending.length=0;active.fill(null);seen.clear();previous=null},
  begin(t){if(previous!==null&&(t<previous||t-previous>30000))this.reset();previous=t},
  request(job){if(seen.has(job.key))return;seen.set(job.key,job.nominal);pending.push(job)},
  step(t){
   for(let lane=0;lane<2;lane++)if(active[lane]&&t>=active[lane].start+active[lane].duration)active[lane]=null;
   // Ignore stale visual history after a long fleet burst; never alter actual flight state.
   for(let i=pending.length-1;i>=0;i--)if(t-pending[i].nominal>600000)pending.splice(i,1);
   pending.sort((a,b)=>a.nominal-b.nominal||a.key.localeCompare(b.key));
   for(let lane=0;lane<2;lane++)if(!active[lane]){
    const i=pending.findIndex(j=>j.lane===lane&&!active.some(a=>a?.actorKey===j.actorKey));if(i>=0){
     const n=pending.filter(j=>j.lane===lane).length,job=pending.splice(i,1)[0];
     active[lane]={...job,start:t,duration:n>18?3500:n>7?5500:10000};
    }
   }
   for(const [key,time] of seen)if(t-time>660000)seen.delete(key);
   const running=active.filter(Boolean),busy=new Set([...running,...pending].map(j=>j.actorKey));
   return {actors:running.map(j=>({...pointAlong(j.nodes,(t-j.start)/j.duration),p:j.p,m:j.m,guest:j.guest,size:j.stand.size,actorKey:j.actorKey,runway:j.lane})),busy,waiting:pending.filter(j=>j.departing),active:running};
  }
 }
}
function runwayJob(seq,kind,p,m,stand,b,g,departing,nominal,remote=false,nodes=null){
 const actorKey=kind+":"+p.id,partner=kind==="partner",lane=(partner||remote)&&campus(b).stage===2?1:0;
 seq.request({key:actorKey+":"+(departing?"D":"A")+":"+nominal,actorKey,p:{...p},m,guest:kind!=="owned",stand,departing,nominal,lane,nodes:nodes||(remote?remotePath(b,stand,departing):routeNodes(g,stand,departing,b))});
}
function airportEventDecor(c,event,b){
 if(!event)return;const o=HOST_EVENTS.find(x=>x.id===event.type);if(!o)return;
 const p=FRONT_PLOTS[event.type==="airshow"?"museum":event.type==="cargo"?"cargo":"terminal"]||FRONT_PLOTS.terminal,x=p.x+p.w/2,y=p.y+p.h+12;
 // Small banners by the host facility, not over the apron or runway.
 for(const dx of [-44,44]){line(c,x+dx,y-18,x+dx,y+1,"#415365",2);fill(c,x+dx,y-18,12,7,event.type==="airshow"?"#e8ad48":"#61c9cf")}
 label(c,o.name.toUpperCase(),x,y+3,"build");
}
function startAirportArt(){
 const canvas=document.getElementById("world"),ctx=canvas.getContext("2d");canvas.width=ART_W;canvas.height=ART_H;ctx.imageSmoothingEnabled=true;
 const base=document.createElement("canvas");base.width=ART_W;base.height=ART_H;const bg=base.getContext("2d");bg.imageSmoothingEnabled=true;
 const cam=bindMapCamera(canvas),lastStand=new Map(),guestSlots=new Map(),sequencer=createRunwaySequencer();let oldGame=null,geometryKey="";
 let baseKey="",climateKey="",climate=null,light={dark:0,warm:0,night:false},lastFrame=0,lastSizing=-1000;
 function resizeViewport(){
  const r=canvas.getBoundingClientRect?.();if(!r||r.width<=0||r.height<=0)return;
  const dpr=typeof devicePixelRatio==="number"?devicePixelRatio:1,ratio=Math.min(2,dpr,2048/r.width,1600/r.height);
  const w=Math.max(1,Math.round(r.width*ratio)),h=Math.max(1,Math.round(r.height*ratio));
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;ctx.imageSmoothingEnabled=true}
 }
 loadOverheadArt();
 function frame(ts){requestAnimationFrame(frame);if(ts-lastFrame<40)return;lastFrame=ts;if(ts-lastSizing>200){resizeViewport();lastSizing=ts}
  const t=Date.now(),b=s?s.build:Object.fromEntries(BUILDINGS.map(x=>[x.id,x.start])),home=s?s.home:"PEA",wt=weatherName(weather.code).type,jobs=s?s.jobs:[];
  const nextClimate=[home,Math.floor(t/15000),weather.code,weather.temp,weather.sunrise,weather.sunset].join("|");
  if(nextClimate!==climateKey||!climate){climateKey=nextClimate;climate=localClimate(home,t,weather.code);light=dayLighting(t)}
  const nextKey=[ART.revision,home,JSON.stringify(b),JSON.stringify(climate),JSON.stringify(jobs.map(j=>[j.id,j.level])),JSON.stringify(s?.careers?.museum.map(p=>[p.id,p.model,p.edition])||[]),s?.worldEvents?.active?.type||""].join("|");
  const k=campus(b);
  if(nextKey!==baseKey){base.width=k.w;base.height=k.h;bg.translate(k.edge,0);sceneBase(bg,b,climate,light.night,jobs);drawMuseumExhibits(bg,s?.careers?.museum);airportEventDecor(bg,s?.worldEvents?.active,b);baseKey=nextKey}
  if(oldGame!==s)cam.resetAuto();cam.setViewport(k,canvas.width,canvas.height,true);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();ctx.translate(cam.x,cam.y);ctx.scale(cam.scale,cam.scale);ctx.beginPath();ctx.rect(0,0,k.w,k.h);ctx.clip();ctx.drawImage(base,0,0);ctx.translate(k.edge,0);
  const g=runwayGeometry(b),actors=[],fleet=s?s.planes:[];
  const standCount=ownedStandCount(b);
  if(oldGame!==s){lastStand.clear();guestSlots.clear();sequencer.reset();oldGame=s}
  const geometry=[b.run,b.apron,b.regional,b.commercial,b.freight,b.globalcert,b.widegate,b.globalfreight].join(":");if(geometry!==geometryKey){sequencer.reset();geometryKey=geometry}sequencer.begin(t);
  const layout=apronAssignments(fleet,s?.traffic?.active||[],b,t,lastStand,guestSlots);
  for(const p of fleet){
   const ix=layout.get(p.id),elapsed=t-p.started,left=p.due-t;
   if(ix===undefined)continue;
   const remote=ix>=standCount?outerStand(b,ix-standCount):null,stand=remote||ownedStand(b,ix);
   if(p.phase==="ready")actors.push({...stand,p,m:modelFor(p),parked:true,alt:0,actorKey:"owned:"+p.id});
   else if(p.phase==="flying"){
    if(elapsed>=0&&elapsed<15000)runwayJob(sequencer,"owned",p,modelFor(p),stand,b,g,true,p.started,!!remote);
    else if(left>=0&&left<15000)runwayJob(sequencer,"owned",p,modelFor(p),stand,b,g,false,p.due-15000,!!remote);
   }
  }
  let circles=0;for(const p of fleet){if(p.phase==="holding"&&p.holdReason==="arrival"){actors.push({...renderHolding(p,t,circles++,b,g),actorKey:"owned:"+p.id});if(circles>=4)break}}
  function visitorMotion(v,kind,stand,remote,nodes){
   const elapsed=t-v.arrival,left=v.due-t,m=visitorModel(v);if(elapsed<0||left<0)return;
   if(elapsed<VISIT_TAXI_MS)runwayJob(sequencer,kind,v,m,stand,b,g,false,v.arrival,remote,nodes&&[...nodes].reverse());
   else if(left<VISIT_TAXI_MS)runwayJob(sequencer,kind,v,m,stand,b,g,true,v.due-VISIT_TAXI_MS,remote,nodes);
   else actors.push({...stand,p:v,m,guest:true,parked:true,alt:0,actorKey:kind+":"+v.id});
  }
  if(s?.traffic)for(const v of s.traffic.active){const slot=guestSlots.get(v.id),remote=slot>=standCount?outerStand(b,slot-standCount):null;visitorMotion(v,"visitor",remote||guestStand(b,v.stand),!!remote,null)}
  if(s?.partners)for(const v of s.partners.active){const stand=partnerStand(b,v),outer=v.kind==="cargo"?1536+k.edge-86:86-k.edge,far=v.kind==="cargo"?-k.edge:1536+k.edge;visitorMotion(v,"partner",stand,true,[[stand.x,stand.y],[stand.x,1236],[outer,1236],[outer,929],[far,929],[far,820,110]])}
  const motion=sequencer.step(t);
  for(let i=actors.length-1;i>=0;i--)if(motion.busy.has(actors[i].actorKey))actors.splice(i,1);
  for(const j of motion.waiting)if(!actors.some(a=>a.parked&&Math.hypot(a.x-j.stand.x,a.y-j.stand.y)<35))actors.push({...j.stand,p:j.p,m:j.m,guest:j.guest,parked:true,alt:0,actorKey:j.actorKey});
  actors.push(...motion.actors);
  if(!s){const p={model:"c172",edition:false};actors.push({...ownedStand(b,2),p,m:modelFor(p),angle:0,parked:true,alt:0})}
  if(!reducedGroundMotion)groundTraffic(ctx,b,k,ts,actors);
  actors.sort((a,b)=>(a.y+(a.alt||0))-(b.y+(b.alt||0)));for(const item of actors)drawActor(ctx,item,g);
  weatherOverlay(ctx,wt,reducedGroundMotion?0:ts,light,b,g,climate);ctx.restore();
 }
 requestAnimationFrame(frame);
 canvas.addEventListener("click",e=>{
  if(!s||cam.block)return;
  const bounds=campus(s.build),[x,y]=cam.local(e);let id=null;
  if(x<-bounds.edge||x>ART_W+bounds.edge||y<0||y>bounds.h)return;
  if(bounds.stage&&y>=69&&y<=643&&(x<0&&x>=50-bounds.edge||x>ART_W&&x<=ART_W+bounds.edge-50))id="apron";
  if(bounds.stage===2&&y>=874&&y<=984)id="run";
  if(s.build.globalcert&&y>=1592&&y<=1936)id=x<768?"widegate":"globalfreight";
  if(s.build.globalcert&&y>1936&&y<=2108)id=x<300?"research":x>1230?"aerospace":"globalservices";
  for(const [k,p] of Object.entries(FRONT_PLOTS))if(x>=p.x&&x<=p.x+p.w&&y>=p.y&&y<=p.y+p.h+7){id=k;break}
  const g=runwayGeometry(s.build),a=apronGeometry(s.build);
  if(!id&&x>=g.left-10&&x<=g.right+10&&y>=g.top-10&&y<=g.bottom+10)id="run";
  if(!id&&x>=a.left&&x<=a.right&&y>=a.top&&y<=a.bottom+20)id="apron";
  if(!id&&s.careers?.museum.length&&x>=13&&x<=66&&y>=92&&y<=202&&typeof collectionView!=="undefined"){collectionView="museum";setTab("collection");return}
  if(id&&typeof openConstructionFor==="function"){openConstructionFor(id)}else if(id){if(typeof buildView!=="undefined")buildView="all";setTab("build");requestAnimationFrame(()=>document.getElementById("build-"+id)?.scrollIntoView({block:"center"}))}
 });
}
