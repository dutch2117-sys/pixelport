"use strict";
/*
 * Pixelport panorama — original illustrated side-elevation art based on the
 * approved concept B. View layer only: flight timestamps, saves, income and
 * construction are still controlled by engine.js and traffic.js.
 */
const ART_W=1536,ART_H=720,SCENE_W=2048;
const WIDE=SCENE_W/ART_W;
const PAD_Y=416, OWN_Y=494, GUEST_Y=455, TAXI_Y=515;
const ART={landscape:null,facilities:null,aircraft:null,revision:0};
const ink="#23343d",clamp=(a,l,h)=>Math.min(h,Math.max(l,a));
const lerp=(a,b,t)=>a+(b-a)*t;
function rng(i){let n=Math.imul(i+37,0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296}
const FRONT_PLOTS_NARROW={
 museum:{x:18,w:156,name:"MUSEUM"},ground:{x:178,w:155,name:"GROUND OPS"},
 ops:{x:337,w:136,name:"OPS CENTER"},terminal:{x:478,w:292,name:"TERMINAL"},
 tower:{x:775,w:112,name:"TOWER"},hangar:{x:892,w:198,name:"HANGAR"},
 military:{x:1094,w:156,name:"AVIATION"},cargo:{x:1254,w:151,name:"CARGO"},
 research:{x:1408,w:110,name:"RESEARCH"}
};
const FRONT_PLOTS=Object.fromEntries(Object.entries(FRONT_PLOTS_NARROW).map(([id,p])=>[id,{...p,x:p.x*WIDE,w:p.w*WIDE}]));
const PLANE_SIZES={c172:91,pa28:93,c182:96,bonanza:100,cub:84,t6:102,baron:108,c208:120,twinotter:125,spitfire:104,dc3:150,pc12:120};
const spriteVariants=new Map();
function loadPanoramaArt(){
 if(typeof Image==="undefined")return;
 for(const name of ["landscape","facilities","aircraft"]){
  const img=new Image();
  img.onload=()=>{ART[name]=img;ART.revision++;spriteVariants.clear();
   if(typeof spriteCache!=="undefined")spriteCache.clear();
   if(typeof renderPanel==="function"&&typeof tab!=="undefined"&&tab!=="airport")renderPanel(true)
  };
  img.onerror=()=>{ART.revision++};
  img.src="assets/"+name+".webp?v=020p";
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
 const snow=weatherName(code).type==="snow",season=snow?"snow":Math.abs(a.lat)<23||desert?"summer":month>=9&&month<=11?"autumn":month===12||month<=2?"winter":"summer";
 return {season,desert,wet:weatherName(code).type==="rain"};
}
function runwayGeometry(b){const lv=clamp(b.run||1,1,6),margin=(110-(lv-1)*15)*WIDE;return {left:margin,right:SCENE_W-margin,top:548-(lv-1)*2,bottom:618+(lv-1),foot:595+(lv-1)*.6,lv}}
function apronGeometry(b){const extra=Math.min(7,(b.apron||1)-1)*24;return {left:(208-extra)*WIDE,right:(1328+extra)*WIDE,top:PAD_Y-2,bottom:507}}
function ownedStandCount(b){return Math.min(8,4+b.apron)}
function centerFirst(n,i){const center=Math.floor((n-1)/2),order=[center];for(let d=1;order.length<n;d++){if(center+d<n)order.push(center+d);if(center-d>=0)order.push(center-d)}return order[i%n]}
function ownedStand(b,i){const a=apronGeometry(b),n=ownedStandCount(b),x=a.left+(centerFirst(n,i)+.5)*(a.right-a.left)/n;return {x,y:OWN_Y}}
function guestStand(b,i){const a=apronGeometry(b),n=visitorCapacity(b),span=a.right-a.left-90,x=n===1?(a.left+a.right)/2+150:a.left+45+(centerFirst(n,i)+.5)*span/n;return {x,y:GUEST_Y}}
function backScene(c,cl){
 if(ART.landscape){c.save();if("filter" in c){c.filter=cl.season==="snow"?"saturate(0.44) brightness(1.12)":cl.season==="winter"?"saturate(0.77)":cl.season==="autumn"?"saturate(0.82) sepia(0.13)":cl.desert?"saturate(0.62) sepia(0.26)":"none"}
  // Slight vertical compression positions the tree line just behind the airport.
  c.drawImage(ART.landscape,0,0,SCENE_W,ART_H);c.restore();
 }else{
  fill(c,0,0,SCENE_W,ART_H,gradient(c,0,450,[[0,"#299fe0"],[1,"#a9dbee"]]));
  for(let i=0;i<43;i++){let x=i*53-50,y=350+rng(i)*35;ellipse(c,x,y,150,95,"#519c86");ellipse(c,x+24,y+24,107,72,"#6fb276")}
  fill(c,0,406,SCENE_W,ART_H-406,"#91ba56");
  for(let i=0;i<73;i++){let x=i*29,top=300+rng(i+100)*55;ellipse(c,x,top+55,43,65,"#347c53");ellipse(c,x-10,top+42,31,43,"#77af56")}
 }
 if(cl.season==="snow"){fill(c,0,412,SCENE_W,308,"#d5e8e6cc");for(let i=0;i<100;i++){let x=rng(i)*SCENE_W,y=415+rng(i+100)*290;ellipse(c,x,y,12+rng(i+200)*37,2+rng(i+3)*4,"#eff8f3aa")}}
 else if(cl.season==="autumn")fill(c,0,320,SCENE_W,400,"#bb7b2a1e");
 else if(cl.season==="winter")fill(c,0,430,SCENE_W,290,"#b7c4a92a");
 else if(cl.desert)fill(c,0,425,SCENE_W,295,"#c8ad6635");
}
function pavement(c,x,y,w,h,top,bottom){fill(c,x,y,w,h,gradient(c,y,y+h,[[0,top],[1,bottom]]));
 // Subtle deterministic fine aggregate texture, not repeated each animation frame.
 c.save();for(let i=0;i<420;i++){let px=x+rng(i*3+17)*w,py=y+rng(i*3+18)*h;fill(c,px,py,1+rng(i*3+19)*3,1,i%2?"#ffffff12":"#22313c14")}c.restore()
}
function lightsAlong(c,g,night){
 for(let x=g.left+25;x<g.right-15;x+=68){const y=g.top-3;fill(c,x-1,y-5,2,7,"#49555d");ellipse(c,x,y-5,3.4,3.4,night?"#ffe6a1":"#fff4b6");
  if(night){ellipse(c,x,y-5,10,9,"#ffdb8228");ellipse(c,x,y-5,5.5,5.5,"#ffe4a959")}
 }
 for(let x=g.left+48;x<g.right-20;x+=105){const y=g.bottom+3;fill(c,x-1,y,2,5,"#57615d");ellipse(c,x,y,3,3,night?"#ffe499":"#eee6ac");if(night)ellipse(c,x,y,9,8,"#ffd67732")}
}
function drawAirfield(c,b,cl){
 const a=apronGeometry(b),g=runwayGeometry(b),snow=cl.season==="snow";
 // Narrow access road and perimeter fence in the far ground, across the building row.
 fill(c,0,398,SCENE_W,27,snow?"#a9bdc0":"#959a8b");
 for(let x=17;x<SCENE_W;x+=51){fill(c,x,382,2,21,"#52625c");fill(c,x-1,382,4,2,"#b4c0b4")}
 line(c,0,388,SCENE_W,388,"#d3d7ca",1.5);line(c,0,399,SCENE_W,399,"#5d6c64",1);
 // Apron stretches as stands upgrade.
 pavement(c,a.left,a.top,a.right-a.left,a.bottom-a.top,cl.wet?"#84908e":"#a0a7a1",cl.wet?"#666f73":"#858e8d");
 line(c,a.left,a.top+1,a.right,a.top+1,"#e3e5d7",2);line(c,a.left,a.bottom,a.right,a.bottom,"#697b78",2);
 for(let x=a.left+105;x<a.right;x+=105)line(c,x,a.top,x,a.bottom,"#4b5f5e2b",1);
 line(c,a.left,469,a.right,469,"#c3cec335",1);
 // Apron edge lights and painted safety markings ground the illustrated sprites.
 for(let x=a.left+36;x<a.right-25;x+=115){rectangle(c,x,420,7,8,1,"#e7c15f","#5b6257",1);line(c,x+13,425,x+24,425,"#e7cf71",2)}

 // Stands and centerline; blue-white for independent visitors, yellow for owned fleet.
 for(let i=0;i<ownedStandCount(b);i++){const p=ownedStand(b,i),w=Math.min(125,(a.right-a.left)/ownedStandCount(b)-12);
  line(c,p.x-w/2,OWN_Y+8,p.x+w/2,OWN_Y+8,"#f4db79",2.4);line(c,p.x-w/2,OWN_Y-21,p.x-w/2,OWN_Y+8,"#f4db79",2.4);line(c,p.x+w/2,OWN_Y-21,p.x+w/2,OWN_Y+8,"#f4db79",2.4);
  line(c,p.x,OWN_Y-14,p.x,OWN_Y+4,"#d7c26e",1.6);
 }
 for(let i=0;i<visitorCapacity(b);i++){const p=guestStand(b,i),w=Math.min(114,(a.right-a.left)/visitorCapacity(b)-16);
  line(c,p.x-w/2,GUEST_Y+4,p.x+w/2,GUEST_Y+4,"#b4e5ed",2);line(c,p.x-w/2,GUEST_Y-19,p.x-w/2,GUEST_Y+4,"#b4e5ed",2);line(c,p.x+w/2,GUEST_Y-19,p.x+w/2,GUEST_Y+4,"#b4e5ed",2);
  line(c,p.x,GUEST_Y-13,p.x,GUEST_Y+4,"#84bcc9",1.4);
 }
 // Continuous taxi strip, connectors left/right, and visible runway shoulder.
 pavement(c,g.left+20,507,g.right-g.left-40,20,"#929d9a","#747f82");
 for(const x of [g.left+50,g.right-70]){
  path(c,[[x-18,516],[x+39,516],[x+62,g.top+9],[x-40,g.top+9]],"#858d8d");
  line(c,x+10,518,x+10,g.top+9,"#e7cb57",2.5)
 }
 line(c,g.left+35,517,g.right-35,517,"#e8c95a",2);
 fill(c,g.left-11,g.top-8,g.right-g.left+22,g.bottom-g.top+16,snow?"#e6efea":"#a7b59a");
 const paved=(b.run||1)>=2;
 pavement(c,g.left,g.top,g.right-g.left,g.bottom-g.top,paved?(cl.wet?"#525e68":"#5f6972"):"#8b8978",paved?(cl.wet?"#3d4852":"#4c565e"):"#797363");
 line(c,g.left+2,g.top+3,g.right-2,g.top+3,"#eef1e8",2);line(c,g.left+2,g.bottom-3,g.right-2,g.bottom-3,"#e0e5d9",2);
 for(let x=g.left+150;x<g.right-108;x+=120)fill(c,x,(g.top+g.bottom)/2-2,69,4,paved?"#f5f4ed":"#eee6cd");
 for(let i=0;i<5;i++){const xx=g.left+12+i*10,yy=g.top+10;fill(c,xx,yy,6,g.bottom-g.top-20,"#f4f0e7");fill(c,g.right-xx+g.left-6,yy,6,g.bottom-g.top-20,"#f4f0e7")}
 c.save();c.font="800 22px ui-monospace,monospace";c.fillStyle="#f1eee2";c.textBaseline="middle";c.textAlign="center";c.fillText("09",g.left+86,(g.top+g.bottom)/2);c.fillText("27",g.right-86,(g.top+g.bottom)/2);c.restore();
 lightsAlong(c,g,false);
 if(snow){for(let i=0;i<27;i++){let x=g.left+i*(g.right-g.left)/27;ellipse(c,x,g.top-12,20,4,"#f1faf1d0");ellipse(c,x,g.bottom+12,20,4,"#ebf7f3b0")}}
 // A narrow paved road, front verge grass, and small noninteractive roadside details.
 for(let x=10;x<SCENE_W;x+=67){let y=643+rng(x)*28;fill(c,x,y,2,5,snow?"#b1c8c3":"#4f8b50");if(x%3)ellipse(c,x+3,y-2,2,2,snow?"#f6faf7":"#f3d97f")}
}
function drawBuildingFallback(c,id,x,y,w,h){
 const roof=id==="ground"?"#be7740":id==="cargo"?"#d7ad45":id==="museum"?"#ad6e46":"#416c91";
 if(id==="tower"){fill(c,x+w*.33,y+h*.28,w*.34,h*.72,"#d8c9a6");rectangle(c,x+w*.08,y+h*.15,w*.84,h*.24,4,"#bba792",ink,2);fill(c,x+w*.17,y+h*.2,w*.66,h*.12,"#3588a3");line(c,x+w*.5,y,x+w*.5,y+h*.17,"#4c565c",3)}
 else{fill(c,x+3,y+12,w-6,h-12,"#d7cdb4");fill(c,x,y+3,w,13,roof);for(let i=0;i<4;i++)rectangle(c,x+10+i*(w-20)/4,y+h*.45,(w-30)/4,h*.36,2,"#42748b",ink,1);if(id==="hangar"||id==="military"||id==="cargo"){fill(c,x+w*.36,y+h*.32,w*.44,h*.68,"#446071");line(c,x+w*.58,y+h*.32,x+w*.58,y+h,"#95b7bc",2)}}
}
function buildingBox(id,p,lv){const rect=FACILITY_SPRITES[id];let start=id==="terminal"?.80:id==="tower"?.72:.78,frac=Math.min(.98,start+.032*Math.max(0,lv-1));let w=p.w*frac,h=rect?w*rect[3]/rect[2]:w*.5;
 if(id==="tower"){h=Math.min(208,115+lv*16);w=rect?h*rect[2]/rect[3]:p.w*.8}
 return {x:p.x+(p.w-w)/2,y:PAD_Y-h,w,h};
}
function drawStructure(c,id,p,lv,job,cl){
 const left=p.x+4,plotW=p.w-8;
 if(!lv){c.save();c.fillStyle=cl.season==="snow"?"#dbe7e3cb":"#89a95c8e";c.fillRect(left,PAD_Y-28,plotW,31);c.setLineDash([8,6]);c.strokeStyle=job?"#ffe7a2":"#eff6d7";c.lineWidth=2.1;c.strokeRect(left,PAD_Y-28,plotW,31);c.restore();label(c,job?"BUILDING":p.name+" +",p.x+p.w/2,PAD_Y-12,job?"build":"empty");return}
 const q=buildingBox(id,p,lv);ellipse(c,p.x+p.w*.51,PAD_Y+3,q.w*.52,6,"#223d3b36");fill(c,p.x+6,PAD_Y-2,p.w-12,4,"#bac8b8");
 // Added expansion wings at higher facility levels, kept behind the main sprite.
 if(lv>=3&&id!=="tower"){
  let wh=Math.min(41+lv*5,q.h*.6),ey=PAD_Y-wh;
  rectangle(c,left+1,ey,plotW-2,wh,3,"#c8d0c7","#768e91",1.5);fill(c,left,ey-3,plotW,5,id==="cargo"?"#bd983e":"#618ba1");
  for(let x=left+5;x<left+plotW-8;x+=20)fill(c,x,ey+9,12,14,"#578d9e");
 }
 const src=FACILITY_SPRITES[id];if(ART.facilities&&src)c.drawImage(ART.facilities,...src,q.x,q.y,q.w,q.h);else drawBuildingFallback(c,id,q.x,q.y,q.w,q.h);
 if(cl.season==="snow"){ellipse(c,q.x+q.w*.50,PAD_Y+2,q.w*.42,3,"#edf7f2b5")}
 if(job){label(c,"BUILDING • L"+job.level,p.x+p.w/2,PAD_Y-8,"build");line(c,p.x+p.w*.82,q.y-8,p.x+p.w*.82,PAD_Y,"#f0c254",3);line(c,p.x+p.w*.82,q.y-8,p.x+p.w*.32,q.y-8,"#f0c254",3)}
 else label(c,p.name+" · "+lv,p.x+p.w/2,PAD_Y-7);
}
function drawCar(c,x,y,col="#e7b74d",w=28){ellipse(c,x+w/2,y,w*.5,3,"#24383947");rectangle(c,x,y-11,w,9,2,col,"#465960",1);path(c,[[x+w*.2,y-11],[x+w*.34,y-17],[x+w*.72,y-17],[x+w*.86,y-11]],col,"#4c5f64");fill(c,x+w*.40,y-15,w*.27,5,"#88c0cc");ellipse(c,x+6,y-2,4,4,"#344049");ellipse(c,x+w-6,y-2,4,4,"#344049")}
function sceneBase(c,b,cl,night,jobs){
 backScene(c,cl);drawAirfield(c,b,cl);
 for(const [id,p] of Object.entries(FRONT_PLOTS))drawStructure(c,id,p,b[id]||0,jobs.find(j=>j.id===id),cl);
 // A few static landside objects for a lived-in atmosphere.
 for(let i=0;i<4;i++){let x=60+i*38;drawCar(c,x,437,["#bfc6cd","#4b93b8","#d69d4f","#d4d8de"][i],26)}
 const g=runwayGeometry(b),a=apronGeometry(b);
 const runJob=jobs.find(j=>j.id==="run"),apronJob=jobs.find(j=>j.id==="apron");
 if(runJob)label(c,"RUNWAY CONSTRUCTION · "+runJob.level,(g.left+g.right)/2,g.top-13,"build");
 if(apronJob)label(c,"APRON CONSTRUCTION · "+apronJob.level,(a.left+a.right)/2,a.bottom-5,"build");
}
function modelVariant(m,edition){
 const r=AIRCRAFT_SPRITES[m.id];if(!r||!ART.aircraft)return null;
 const changed=edition||m.color!==modelBy[m.id]?.color;if(!changed)return {img:ART.aircraft,rect:r};
 const key=m.id+":"+m.color+":"+edition;if(spriteVariants.has(key))return spriteVariants.get(key);
 const c=document.createElement("canvas");c.width=r[2];c.height=r[3];const g=c.getContext("2d");g.drawImage(ART.aircraft,...r,0,0,c.width,c.height);
 g.globalCompositeOperation="source-atop";g.globalAlpha=edition?.28:.22;fill(g,0,0,c.width,c.height,edition?"#f4c44e":m.color);g.globalCompositeOperation="source-over";g.globalAlpha=1;
 const item={img:c,rect:[0,0,c.width,c.height]};spriteVariants.set(key,item);return item;
}
function fallbackPlane(c,m,w,h,color){
 // Side-profile fallback during image loading or if art fetch fails.
 const hi=m.id==="c172"||m.id==="c182"||m.id==="c208"||m.id==="cub"||m.id==="twinotter";
 const f=m.shape==="fighter",tw=m.shape==="twin";
 path(c,[[-w*.5,h*.03],[-w*.43,-h*.17],[-w*.18,-h*.06],[w*.20,-h*.17],[w*.42,-h*.07],[w*.49,h*.05],[w*.37,h*.16],[-w*.25,h*.15]],"#e9e7d9",ink,Math.max(1,w*.009));
 path(c,[[-w*.45,0],[-w*.49,-h*.47],[-w*.36,-h*.47],[-w*.25,0]],color,ink,1);
 path(c,[[-w*.31,h*.08],[w*.42,-h*.01],[w*.40,h*.11],[-w*.37,h*.15]],color);
 rectangle(c,-w*.08,-h*.16,w*.28,h*.13,2,"#416a7e",ink,.8);
 if(hi)path(c,[[-w*.24,-h*.37],[w*.26,-h*.37],[w*.33,-h*.31],[w*.1,-h*.26],[-w*.25,-h*.29]],"#e7e7d8",ink,1);
 else path(c,[[-w*.06,h*.07],[w*.26,h*.04],[w*.18,h*.15],[-w*.16,h*.17]],"#c2d3d7",ink,1);
 line(c,-w*.08,h*.15,-w*.08,h*.30,ink,1.7);line(c,w*.31,h*.13,w*.31,h*.30,ink,1.7);ellipse(c,-w*.08,h*.31,h*.1,h*.1,"#344047");ellipse(c,w*.31,h*.31,h*.08,h*.08,"#344047");
 line(c,w*.49,-h*.27,w*.49,h*.24,"#68747c",1.5);
 if(tw)ellipse(c,w*.12,h*.08,w*.16,h*.11,color);
 if(f)line(c,w*.42,-h*.22,w*.42,h*.24,"#57656b",2)
}
function planeHeight(m,w){const r=AIRCRAFT_SPRITES[m.id];return r?w*r[3]/r[2]:w*.42}
function paintPlane(c,x,y,m,width,dir=1,pitch=0,edition=false){
 const h=planeHeight(m,width),v=modelVariant(m,edition);c.save();c.translate(x,y-h/2);c.scale(dir,1);c.rotate(pitch);
 if(v)c.drawImage(v.img,...v.rect,-width/2,-h/2,width,h);else fallbackPlane(c,m,width,h,edition?"#e8bd57":m.color);
 c.restore();return h;
}
// Marketplace / fleet / collection icons use the same side-profile atlas.
function drawPlane(c,x,y,m,angle=0,scale=1,edition=false){let w=50*scale,h=planeHeight(m,w);paintPlane(c,x,y+h/2,m,w,1,0,edition)}
function pointAlong(nodes,t){
 const at=clamp(t,0,.999999)*(nodes.length-1),i=Math.floor(at),u=at-i,a=nodes[i],b=nodes[i+1],dx=b[0]-a[0];
 return {x:lerp(a[0],b[0],u),y:lerp(a[1],b[1],u),factor:lerp(a[2]||1,b[2]||1,u),pitch:lerp(a[3]||0,b[3]||0,u),alt:lerp(a[4]||0,b[4]||0,u),dir:dx<0?-1:1}
}
function routeNodes(g,stand,departing){
 const x0=g.left+30,x1=g.right-60,y=g.foot;
 if(departing)return [[stand.x,stand.y,.85,0,0],[stand.x,TAXI_Y,.9,0,0],[x0,TAXI_Y,.91,0,0],[x0+30,y,1.03,0,0],[x0+(x1-x0)*.56,y,1.07,0,0],[x1+50,y-45,1.08,-.16,45],[SCENE_W+120,y-120,1,-.16,120]];
 return [[-125,y-118,1,.1,118],[x0+30,y-56,1.05,.1,56],[x0+(x1-x0)*.32,y,1.08,0,0],[x1,y,1.02,0,0],[x1,TAXI_Y,.93,0,0],[stand.x,TAXI_Y,.9,0,0],[stand.x,stand.y,.85,0,0]];
}
function renderOwned(p,t,idx,b,g){const elapsed=t-p.started,left=p.due-t,window=15000,stand=ownedStand(b,idx);let q;
 if(elapsed>=0&&elapsed<window)q=pointAlong(routeNodes(g,stand,true),elapsed/window);
 else if(left>=0&&left<window)q=pointAlong(routeNodes(g,stand,false),1-left/window);
 else return null;
 return {...q,p,m:modelFor(p),guest:false};
}
function renderVisitor(v,t,b,g){const elapsed=t-v.arrival,left=v.due-t,stand=guestStand(b,v.stand);if(elapsed<0||left<0)return null;let q;
 if(elapsed<VISIT_TAXI_MS)q=pointAlong(routeNodes(g,stand,false),elapsed/VISIT_TAXI_MS);
 else if(left<VISIT_TAXI_MS)q=pointAlong(routeNodes(g,stand,true),1-left/VISIT_TAXI_MS);
 else q={...stand,factor:.82,dir:-1,pitch:0,alt:0};
 return {...q,p:v,m:visitorModel(v),guest:true}
}
function drawActor(c,item,g,ts){
 const w=(PLANE_SIZES[item.p.model]||100)*1.43*(item.factor||1),ground=item.alt>1?g.foot:item.y;
 ellipse(c,item.x,ground-1,w*.44,Math.max(2,4-(item.alt||0)/40),item.alt>1?"#23323a30":"#22333945");
 const h=paintPlane(c,item.x,item.y,item.m,w,item.dir,item.pitch,item.p.edition);
 if(item.guest){let y=item.y-h-7;ellipse(c,item.x,y,4.5,4.5,"#114452");ellipse(c,item.x,y,2.7,2.7,"#8be5f3")}
 if(item.p.edition){let y=item.y-h-7;ellipse(c,item.x,y,4,4,"#554522");ellipse(c,item.x,y,2.4,2.4,"#fbe4a4")}
}
function dayLighting(t){let h=s?hourLocal(t):14,[rise,set]=s?sunTimes(t):[6.5,18.5],dark=0,warm=0;
 if(h<rise-.55||h>=set+.55)dark=.59;else if(h<rise+.6){dark=clamp((rise+.55-h)*.40,0,.55);warm=.23*(1-Math.min(1,Math.abs(h-rise)))}
 else if(h>set-.7){dark=clamp((h-set+.55)*.40,0,.56);warm=.26*(1-Math.min(1,Math.abs(h-set)))}
 return {dark,warm,night:dark>.24}
}
function weatherOverlay(c,wt,ts,light,b,g,cl){
 if(wt==="cloud"||wt==="rain"){fill(c,0,0,SCENE_W,ART_H,"#4b6d832d");fill(c,0,0,SCENE_W,260,gradient(c,0,260,[[0,"#7f949e6b"],[1,"#7f949e00"]]));}
 if(light.warm)fill(c,0,0,SCENE_W,ART_H,"rgba(235,143,71,"+light.warm+")");
 if(light.dark){
  fill(c,0,0,SCENE_W,ART_H,"rgba(13,29,61,"+light.dark+")");
  fill(c,0,0,SCENE_W,310,gradient(c,0,310,[[0,"#0c1c4470"],[1,"#0c1c4400"]]));
  if(light.night){
   if(wt==="clear"){for(let i=0;i<37;i++){let x=rng(i+21)*SCENE_W,y=92+rng(i+141)*155;ellipse(c,x,y,1.1,1.1,"#fff4ceaa")}}
   lightsAlong(c,g,true);
   for(const [id,p] of Object.entries(FRONT_PLOTS)){const lv=b[id]||0;if(!lv)continue;const q=buildingBox(id,p,lv);
    // Warm exterior lamps at building entries, with an understated glow.
    for(const u of [.24,.77]){let x=q.x+q.w*u,y=PAD_Y-Math.min(21,q.h*.22);ellipse(c,x,y,12,9,"#ffd67c22");ellipse(c,x,y,5,4,"#ffe4a86a");ellipse(c,x,y,2.5,2.5,"#fff0b7")}
   }
  }
 }
 if(wt==="rain"||wt==="snow"){const count=wt==="rain"?210:150;for(let i=0;i<count;i++){const x=(rng(i*7+4)*SCENE_W+ts*(wt==="rain"?.081:.022))%SCENE_W,y=(rng(i*7+6)*ART_H+ts*(wt==="rain"?.32:.044))%ART_H;
   if(wt==="snow")ellipse(c,x,y,1+rng(i)*1.5,1+rng(i)*1.5,"#f6faf0e0");else line(c,x,y,x-4,y+11,"#c8e5ef88",1.2)
  }}
 if(wt==="fog")fill(c,0,0,SCENE_W,ART_H,gradient(c,0,720,[[0,"#dde7e955"],[.52,"#e2eceab0"],[1,"#e2ecea38"]]));
}
function startAirportArt(){
 const canvas=document.getElementById("world"),ctx=canvas.getContext("2d");canvas.width=ART_W;canvas.height=ART_H;ctx.imageSmoothingEnabled=true;
 const base=document.createElement("canvas");base.width=SCENE_W;base.height=ART_H;const bg=base.getContext("2d");bg.imageSmoothingEnabled=true;
 let baseKey="",climateKey="",climate=null,light={dark:0,warm:0,night:false},lastFrame=0;
 let camera=(SCENE_W-ART_W)/2,targetCamera=camera,drag=null,suppressClickUntil=0;
 const leftButton=document.getElementById("panLeft"),rightButton=document.getElementById("panRight"),panControls=document.getElementById("panControls");
 function pan(dx){targetCamera=clamp(targetCamera+dx,0,SCENE_W-ART_W)}
 if(leftButton)leftButton.onclick=()=>pan(-ART_W*.27);
 if(rightButton)rightButton.onclick=()=>pan(ART_W*.27);
 canvas.addEventListener("pointerdown",e=>{if(!s||e.button>0)return;drag={id:e.pointerId,x:e.clientX,from:targetCamera,moved:false};if(canvas.setPointerCapture)canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener("pointermove",e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>5)drag.moved=true;if(drag.moved){let r=canvas.getBoundingClientRect(),scale=Math.max(r.width/ART_W,r.height/ART_H);targetCamera=clamp(drag.from-dx/scale,0,SCENE_W-ART_W);camera=targetCamera}});
 const finish=e=>{if(!drag||e.pointerId!==drag.id)return;if(drag.moved)suppressClickUntil=Date.now()+350;drag=null};
 canvas.addEventListener("pointerup",finish);canvas.addEventListener("pointercancel",finish);
 loadPanoramaArt();
 function frame(ts){requestAnimationFrame(frame);if(ts-lastFrame<34)return;lastFrame=ts;
  const t=Date.now(),b=s?s.build:Object.fromEntries(BUILDINGS.map(x=>[x.id,x.start])),home=s?s.home:"PEA",wt=weatherName(weather.code).type,jobs=s?s.jobs:[];
  const nextClimate=[home,Math.floor(t/15000),weather.code,weather.temp,weather.sunrise,weather.sunset].join("|");
  if(nextClimate!==climateKey||!climate){climateKey=nextClimate;climate=localClimate(home,t,weather.code);light=dayLighting(t)}
  const nextKey=[ART.revision,home,JSON.stringify(b),JSON.stringify(climate),JSON.stringify(jobs.map(j=>[j.id,j.level]))].join("|");
  if(nextKey!==baseKey){sceneBase(bg,b,climate,light.night,jobs);baseKey=nextKey}
  camera+= (targetCamera-camera)*.19;if(Math.abs(targetCamera-camera)<.8)camera=targetCamera;
  if(panControls)panControls.hidden=!s;if(leftButton)leftButton.disabled=targetCamera<1;if(rightButton)rightButton.disabled=targetCamera>SCENE_W-ART_W-1;
  ctx.clearRect(0,0,ART_W,ART_H);ctx.save();ctx.translate(-camera,0);ctx.drawImage(base,0,0);
  const g=runwayGeometry(b),actors=[],fleet=s?s.planes:[],ready=fleet.filter(p=>p.phase==="ready");
  for(let i=0;i<Math.min(ownedStandCount(b),ready.length);i++){const p=ready[i];actors.push({...ownedStand(b,i),p,m:modelFor(p),factor:.86,dir:1,alt:0})}
  for(let i=0;i<fleet.length;i++){const p=fleet[i];if(p.phase==="flying"){const a=renderOwned(p,t,i,b,g);if(a)actors.push(a)}}
  if(s?.traffic)for(const v of s.traffic.active){const a=renderVisitor(v,t,b,g);if(a)actors.push(a)}
  if(!s){const p={model:"c172",edition:false};actors.push({...ownedStand(b,2),p,m:modelFor(p),factor:.86,dir:1,alt:0})}
  actors.sort((a,b)=>(a.y+(a.alt||0))-(b.y+(b.alt||0)));for(const a of actors)drawActor(ctx,a,g,ts);
  // A service vehicle circulates independently of aircraft; movement remains visual.
  const apron=apronGeometry(b),progress=(ts/26000)%1,span=apron.right-apron.left-50;drawCar(ctx,apron.left+progress*span,512,"#e8bd5d",24);
  weatherOverlay(ctx,wt,ts,light,b,g,climate);ctx.restore();
 }
 requestAnimationFrame(frame);
 canvas.addEventListener("click",e=>{
  if(!s||Date.now()<suppressClickUntil)return;const r=canvas.getBoundingClientRect(),scale=Math.max(r.width/ART_W,r.height/ART_H),x=camera+(e.clientX-r.left-(r.width-ART_W*scale)/2)/scale,y=(e.clientY-r.top-(r.height-ART_H*scale)/2)/scale;let id=null;
  for(const [k,p] of Object.entries(FRONT_PLOTS)){const lv=s.build[k]||0,q=lv?buildingBox(k,p,lv):{y:PAD_Y-40};if(x>=p.x&&x<=p.x+p.w&&y>=q.y-8&&y<=PAD_Y+15){id=k;break}}
  const g=runwayGeometry(s.build),a=apronGeometry(s.build);
  if(!id&&x>=g.left-10&&x<=g.right+10&&y>=g.top-10&&y<=g.bottom+10)id="run";
  if(!id&&x>=a.left&&x<=a.right&&y>=a.top&&y<=a.bottom+10)id="apron";
  if(id){setTab("build");requestAnimationFrame(()=>document.getElementById("build-"+id)?.scrollIntoView({block:"center"}))}
 });
}
