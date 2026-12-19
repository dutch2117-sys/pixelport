"use strict";
/*
 * Original Pixelport isometric renderer. A 2:1-ish pixel grid with depth, not
 * a reproduction of any existing game. All artwork is drawn by this renderer.
 */
const ART_W=768,ART_H=360,SX=18,SY=8.5,OX=329,OY=36;
const isoP=(u,v,z=0)=>[OX+(u-v)*SX,OY+(u+v)*SY-z];
function pix(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function polygon(c,points,color){if(!points.length)return;c.fillStyle=color;c.beginPath();points.forEach((p,i)=>i?c.lineTo(Math.round(p[0]),Math.round(p[1])):c.moveTo(Math.round(p[0]),Math.round(p[1])));c.closePath();c.fill()}
function isoPoly(c,arr,color){polygon(c,arr.map(p=>isoP(...p)),color)}
function tile(c,u,v,w,d,color,z=0){isoPoly(c,[[u,v,z],[u+w,v,z],[u+w,v+d,z],[u,v+d,z]],color)}
function line(c,u,v,u2,v2,width,color,z=0){const a=isoP(u,v,z),b=isoP(u2,v2,z);c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(Math.round(a[0]),Math.round(a[1]));c.lineTo(Math.round(b[0]),Math.round(b[1]));c.stroke()}
function tone(hex,delta){if(!/^#[0-9a-f]{6}$/i.test(hex))return hex;const n=parseInt(hex.slice(1),16),a=[n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,v+delta)));return "#"+a.map(v=>v.toString(16).padStart(2,"0")).join("")}
function noise(i){let n=Math.imul(i+31,0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296}
function front(c,u,v,w,z0,z1,color){isoPoly(c,[[u,v,z0],[u+w,v,z0],[u+w,v,z1],[u,v,z1]],color)}
function right(c,u,v,d,z0,z1,color){isoPoly(c,[[u,v,z0],[u,v+d,z0],[u,v+d,z1],[u,v,z1]],color)}
function cuboid(c,u,v,w,d,h,color,roof=color,z=0){front(c,u,v+d,w,z,z+h,color);right(c,u+w,v,d,z,z+h,tone(color,-33));tile(c,u,v,w,d,roof,z+h)}
function shadow(c,u,v,w,d,h=15){tile(c,u+.12+h/150,v+.12+h/180,w,d,"#283e2b25")}
function labelAt(c,text,u,v,z=0,color="#f0e6c9",bg="#27474b"){const p=isoP(u,v,z);c.font="bold 8px monospace";c.textBaseline="middle";c.textAlign="center";let w=Math.ceil(c.measureText(text).width)+8;pix(c,p[0]-w/2,p[1]-5,w,10,bg);c.fillStyle=color;c.fillText(text,Math.round(p[0]),Math.round(p[1]))}
function door(c,u,v,w,h,color="#45646b"){front(c,u,v,w,0,h,color);front(c,u+.04,v,w-.08,h-2,h,"#80a2a2");front(c,u+w*.48,v,.04,0,h,"#314952")}
function frontWindow(c,u,v,w,z,h=6,lit=false){front(c,u,v,w,z,z+h,lit?"#f5ce82":"#335b68");front(c,u+.04,v,w-.08,z+h-1,z+h,lit?"#ffe9ad":"#9bc4c7")}
function sideWindow(c,u,v,d,z,h=5,lit=false){right(c,u,v,d,z,z+h,lit?"#e6a860":"#274e5b");right(c,u,v+.035,d-.07,z+h-1,z+h,lit?"#fff1bc":"#719a9f")}
function roofRim(c,u,v,w,d,h,col){front(c,u-.04,v+d+.04,w+.08,h-2,h+1,tone(col,-27));right(c,u+w+.04,v-.04,d+.08,h-2,h+1,tone(col,-43));tile(c,u-.04,v-.04,w+.08,d+.08,col,h+1)}
function roofUnit(c,u,v,z){cuboid(c,u,v,.32,.28,3,"#909e9f","#c2ceca",z);tile(c,u+.045,v+.045,.20,.17,"#697f80",z+3)}
function treeIso(c,u,v,season,kind=0,k=1){let [x,y]=isoP(u,v);let green=season==="autumn"?["#735d38","#a77b42","#d08a43","#e5aa65"]:season==="winter"?["#485f55","#59786a","#7e9680","#b6c3a4"]:["#2e634a","#407b54","#65965c","#87b66c"];
 if(kind===1)green=season==="winter"?["#42675f","#587e70","#78978a","#b7c9ba"]:["#305d4b","#387b5a","#56916a","#80ab77"];
 tile(c,u-.13,v-.11,.65*k,.54*k,"#324d3938");pix(c,x-1,y-8*k,3*k,8*k,"#765641");
 const q=(pts,col)=>polygon(c,pts.map(([a,b])=>[x+a*k,y+b*k]),col);
 if(kind===1){q([[-7,-4],[-6,-11],[-3,-11],[-5,-16],[0,-26],[5,-16],[3,-16],[7,-9],[7,-4]],green[0]);q([[-6,-9],[-3,-14],[-5,-14],[0,-23],[4,-14],[3,-14],[5,-9]],green[1]);q([[-3,-16],[0,-22],[2,-15]],green[2]);pix(c,x-2*k,y-14*k,2*k,2*k,green[3]);}
 else{q([[-8,-8],[-9,-14],[-5,-14],[-5,-20],[1,-20],[5,-16],[8,-16],[9,-7],[5,-3],[-4,-3]],green[0]);q([[-8,-12],[-5,-12],[-5,-19],[1,-19],[4,-15],[7,-14],[6,-7],[0,-4],[-6,-6]],green[1]);q([[-6,-14],[-3,-17],[1,-17],[4,-13],[3,-8],[-2,-7],[-6,-10]],green[2]);pix(c,x-4*k,y-15*k,3*k,2*k,green[3]);}
 if(season==="snow"){pix(c,x-5*k,y-19*k,7*k,2*k,"#f2f6e8");pix(c,x-3*k,y-21*k,4*k,2*k,"#f2f6e8")}
}
function bush(c,u,v,season){const [x,y]=isoP(u,v);pix(c,x-4,y-3,8,3,season==="snow"?"#c0d9c6":"#49784f");pix(c,x-3,y-5,5,3,season==="snow"?"#edf2df":"#7fa356")}
function car(c,u,v,color="#e7c86d",z=0){shadow(c,u,v,.42,.26,3);cuboid(c,u,v,.45,.28,3,color,tone(color,16),z);cuboid(c,u+.10,v+.04,.19,.20,3,"#597f8b","#a5c9ce",z+3);front(c,u+.04,v+.28,.07,z,z+2,"#263d40");front(c,u+.34,v+.28,.07,z,z+2,"#263d40")}
function lamp(c,u,v,night=false){let [x,y]=isoP(u,v);pix(c,x,y-10,1,10,"#697d80");pix(c,x-1,y-11,4,2,night?"#ffe8a2":"#e8d6a0");if(night){pix(c,x-4,y-14,10,8,"#ffdc8624");pix(c,x-1,y-11,4,2,"#ffe9b4")}}
function apronMark(c,u,v,w=.9){line(c,u-w/2,v-.6,u+w/2,v-.6,1,"#dfc987");line(c,u,v-.6,u,v+.32,1,"#dfc987");line(c,u-w/2,v+.45,u+w/2,v+.45,1,"#d5ddc9")}
function plot(c,u,v,w,d,season,id){tile(c,u,v,w,d,season==="snow"?"#c2d5c8":"#a4b78e");tile(c,u+.05,v+.05,w-.10,d-.10,season==="snow"?"#d7e2d4":"#99ab82");for(let x=0;x<w;x+=.33){tile(c,u+x,v,.17,.035,"#e1e4c5");tile(c,u+x,v+d-.04,.17,.035,"#e1e4c5")}for(let y=0;y<d;y+=.33){tile(c,u,v+y,.035,.17,"#e1e4c5");tile(c,u+w-.04,v+y,.035,.17,"#e1e4c5")}let [x,y]=isoP(u+w/2,v+d/2);pix(c,x-5,y-1,11,3,"#728c70");pix(c,x-1,y-5,3,11,"#728c70")}
function structure(c,id,u,v,w,d,l,season,night){
 const roofSnow=season==="snow"?"#e2ebe1":null;
 if(!l){plot(c,u,v,w,d,season,id);return}
 const roofs={terminal:"#6c929b",hangar:"#63878f",ground:"#c77b55",tower:"#6e8f9b",ops:"#547f83",museum:"#b68a69",military:"#648279",cargo:"#7ea2a3"};
 const walls={terminal:"#d2d4bf",hangar:"#c6bda4",ground:"#d9c6a4",ops:"#c7d0c6",museum:"#d8b995",military:"#aebcac",cargo:"#c3c9b9",tower:"#c7c9b5"};
 let z=id==="terminal"?17+Math.min(l,8)*3:id==="tower"?24+Math.min(l,5)*6:id==="hangar"?15+Math.min(l,6)*2:14+Math.min(l,5)*2;
 let roof=roofSnow||roofs[id]||"#799697",wall=walls[id]||"#c3cdbb";
 const inset=.11;u+=inset;v+=inset;w-=inset*2;d-=inset*2;
 if(id==="tower"){
  tile(c,u,v,w,d,"#9aaea5");let tx=u+w*.32,tv=v+d*.29,tw=w*.36,td=d*.42;shadow(c,tx,tv,tw,td,z);cuboid(c,tx,tv,tw,td,z,wall,"#c2c9bc");for(let n=6;n<z-6;n+=8)frontWindow(c,tx+tw*.35,tv+td,tw*.29,n,4,night);
  let a=tx-.28,b=tv-.23,ww=tw+.56,dd=td+.46;cuboid(c,a,b,ww,dd,9,"#365a69","#7198ae",z);for(let i=0;i<3;i++){frontWindow(c,a+.08+i*(ww-.15)/3,b+dd,(ww-.15)/3-.06,z+2,5,night);sideWindow(c,a+ww,b+.08+i*(dd-.15)/3,(dd-.15)/3-.05,z+2,5,night)}
  roofRim(c,a,b,ww,dd,z+9,roof);let [x,y]=isoP(a+ww*.5,b+dd*.5,z+10);pix(c,x,y-10,1,10,"#637579");pix(c,x-4,y-10,8,1,"#a3b5b3");pix(c,x-1,y-12,2,2,"#ea8664");return;
 }
 shadow(c,u,v,w,d,z);cuboid(c,u,v,w,d,z,wall,roof);front(c,u,v+d,w,0,2,tone(wall,-38));right(c,u+w,v,d,0,2,tone(wall,-44));
 if(id==="hangar"||id==="cargo"||id==="military"){
  const ridge=z+6+Math.min(l,3);isoPoly(c,[[u,v,z],[u+w,v,z],[u+w,v+d/2,ridge],[u,v+d/2,ridge]],tone(roof,12));isoPoly(c,[[u,v+d/2,ridge],[u+w,v+d/2,ridge],[u+w,v+d,z],[u,v+d,z]],tone(roof,-13));isoPoly(c,[[u+w,v,z],[u+w,v+d,z],[u+w,v+d/2,ridge]],tone(roof,-24));
  const dw=w*.68, du=u+(w-dw)/2;door(c,du,v+d,dw,Math.min(z-4,16),id==="military"?"#4a655c":"#49646d");for(let i=1;i<5;i++)front(c,du+dw*i/5,v+d,.025,1,Math.min(z-6,14),"#829695");
  for(let k=0;k<3;k++)sideWindow(c,u+w,v+.16+k*(d-.2)/3,(d-.2)/3-.1,6,5,night);line(c,u,v+d/2,u+w,v+d/2,1,tone(roof,26),ridge);
 }else{
  roofRim(c,u,v,w,d,z,roof);let levels=id==="terminal"?Math.min(3,Math.ceil(l/2)):1;
  const rows=Array.from({length:levels},(_,i)=>Math.min(z-8,6+i*9));for(let r of rows){for(let i=0;i<Math.max(2,Math.floor(w/.5));i++){let ww=w/Math.max(2,Math.floor(w/.5));frontWindow(c,u+i*ww+.09,v+d,ww-.16,r,5,night)}for(let i=0;i<Math.max(2,Math.floor(d/.47));i++){let dd=d/Math.max(2,Math.floor(d/.47));sideWindow(c,u+w,v+i*dd+.07,dd-.12,r,5,night)}}
  door(c,u+w*.42,v+d,w*.16,8);
  if(id==="terminal"){const can=w*.57;let cu=u+(w-can)/2;tile(c,cu,v+d-.02,can,.42,"#7f9ea5",8);front(c,cu,v+d+.40,can,6,8,"#4b6d7a");for(const p of [.06,.94]){front(c,cu+can*p,v+d+.35,.06,0,6,"#c9cdbd")}}
  roofUnit(c,u+w*.25,v+d*.31,z+1);if(l>2)roofUnit(c,u+w*.68,v+d*.49,z+1);
 }
 if(season==="snow"){tile(c,u+.06,v+.06,w-.12,.15,"#f6f4e9",z+2)}
 if(id==="terminal"){labelAt(c,"TERMINAL",u+w*.5,v+d-.08,z+4)}
 if(id==="hangar")labelAt(c,"HANGAR",u+w*.5,v+d,z+1);
 if(id==="museum")labelAt(c,"MUSEUM",u+w*.5,v+d,z+4);
 if(id==="ground")labelAt(c,"OPS",u+w*.5,v+d,z+3);
 if(id==="military")labelAt(c,"AVIATION",u+w*.5,v+d,z+2);
 if(id==="cargo")labelAt(c,"CARGO",u+w*.5,v+d,z+2);
}
// The original 2.5D aircraft sprite renderer is also used for marketplace thumbnails.
function drawPlane(c,x,y,m,angle=0,scale=1,edition=false){
 const co=Math.cos(angle),si=Math.sin(angle),color=edition?"#ead17c":m.color,trim=edition?"#a27643":m.cat==="Military"?"#435d50":m.id==="cub"?"#ad7546":m.id==="pa28"?"#a66156":"#568897";
 const shape=m.shape, fighter=shape==="fighter",twin=shape==="twin",L=m.id==="dc3"?18:twin?16:fighter?14:13,wing=m.id==="dc3"?13:twin?12:10;
 function p(a,b,z=0){let u=a*co-b*si,v=a*si+b*co;return [x+(u-v)*.85*scale,y+(u+v)*.43*scale-z*scale]}
 function P(pts,col,z=0){polygon(c,pts.map(([a,b,h])=>p(a,b,h===undefined?z:h)),col)}
 // Soft ground shadow under the actual airframe.
 P([[-L,-2],[-5,-wing],[4,-wing],[6,-3],[L,0],[6,3],[4,wing],[-5,wing],[-L,3],[-L-3,0]],"#1d354143",-1);
 // Wings with model-specific silhouette.
 const wingBack=fighter?-7:-3,wingFront=fighter?5:2;
 P([[wingBack,-wing],[wingFront,-wing+1],[wingFront+2,-3],[wingFront+2,3],[wingFront,wing-1],[wingBack,wing],[-2,3],[-2,-3]],tone(color,-30),1);
 P([[wingBack,-wing],[wingFront,-wing+1],[wingFront+2,-3],[wingFront+2,3],[wingFront,wing-1],[wingBack,wing],[-2,3],[-2,-3]],color,3);
 P([[wingBack+.2,-wing],[wingFront-.4,-wing+1],[wingFront-.4,-wing+2],[wingBack+.2,-wing+1]],trim,3.2);
 P([[wingBack+.2,wing-1],[wingFront-.4,wing-2],[wingFront-.4,wing-1],[wingBack+.2,wing]],trim,3.2);
 // Fuselage and tailplane; side and lit top are distinct.
 P([[-L,-1],[-L-1,-5],[-L+3,-5],[-L+5,-2],[-L+5,2],[-L+3,5],[-L-1,5],[-L,1]],tone(color,-25),2);
 P([[-L-1,-1],[-L+2,-2.2],[L-4,-2.7],[L,0],[L-4,2.7],[-L+2,2.2]],tone(color,-41),2);
 P([[-L-1,-1],[-L+2,-1.8],[L-4,-2.25],[L,0],[L-4,2.25],[-L+2,1.8]],color,4);
 P([[L-7,-1.8],[L-3,-1.55],[L-2,0],[L-4,1.6],[L-7,1.6]],"#294e61",4.3);
 P([[L-6,-1.4],[L-3,-1.15],[L-3.7,-.4],[L-6,-.55]],"#9bc1c6",4.5);
 P([[-L+1,0],[-L-1,0,7],[-L+3,0,8],[-L+5,0,4]],trim,4);
 P([[-L+4,-1.5],[-L+7,-1.6],[-L+7,1.6],[-L+4,1.5]],trim,4.5);
 if(twin){for(const e of [-5.6,5.6]){P([[-1,e-1.2],[6,e-1.2],[8,e],[6,e+1.2],[-1,e+1.2]],tone(color,-30),3);P([[0,e-1],[6,e-1],[7,e],[6,e+1],[0,e+1]],tone(color,7),4);P([[7,e-.4],[7,e-2.8],[7.4,e-2.8],[7.4,e+2.8],[7,e+2.8]],"#53686a",4)}}
 else if(!fighter){P([[L-.25,-4],[L+.25,-4],[L+.25,4],[L-.25,4]],"#586d71",4)}
 else{P([[L-.6,-2.5],[L+.3,-2.5],[L+.3,2.5],[L-.6,2.5]],"#596a64",3)}
 for(const j of [-1,1]){const a=p(wingBack+1,j*(wing-1),3);pix(c,a[0],a[1],1.5,1.5,j<0?"#e68e71":"#87bd86")}
}
const PLOTS={
 ground:{u:1.6,v:2.9,w:2.3,d:1.7},hangar:{u:4.15,v:2.5,w:3.0,d:2.1},
 terminal:{u:8.05,v:2.25,w:5.0,d:2.3},tower:{u:14.0,v:2.55,w:1.9,d:2.1},
 ops:{u:16.25,v:2.55,w:2.45,d:2.1},military:{u:19.1,v:2.3,w:2.35,d:2.35},
 museum:{u:1.6,v:.45,w:3.1,d:1.75},cargo:{u:19.2,v:5.25,w:2.15,d:2.55},
 research:{u:16.5,v:.35,w:2.5,d:1.65}
};
function apronWidth(b){return 9.2+Math.min(5,Math.max(0,b.apron-1))*.65}
function ownedStandCount(b){return Math.min(8,4+b.apron)}
function ownedStand(b,i){let n=ownedStandCount(b);return {u:5.8+(i%n)*(apronWidth(b)-1.5)/Math.max(1,n-1),v:7.22}}
function guestStand(b,i){const n=visitorCapacity(b),step=(apronWidth(b)-1.5)/Math.max(1,n-1);return {u:5.05+apronWidth(b)-.75-i*step,v:5.79}}
function runwayGeometry(b){return {u:2.0-(Math.min(b.run-1,5)*.16),v:9.1,w:18.2+Math.min(b.run-1,5)*.48,d:2.25+(b.run>=4?.28:0)}}
function climate(home,time,code,temp){const a=airportBy[home]||airportBy.PEA;let mo=Number(new Intl.DateTimeFormat("en-US",{timeZone:a.tz,month:"numeric"}).format(time));if(a.lat<0)mo=((mo+5)%12)+1;
 const desert=["PHX","TUS","LAS","DXB","DOH","CAI","AUH","ABQ","RAK"].includes(a.code),coast=["HNL","OGG","LIH","KOA","MIA","SYD","SFO","SAN","NCE","DPS","SIN","BNE","CPT","AKL","YVR","LIS"].includes(a.code);
 let season=Math.abs(a.lat)<23?"summer":mo>=9&&mo<=11?"autumn":mo===12||mo<=2?"winter":"summer";if(weatherName(code).type==="snow")season="snow";else if(desert&&season==="winter")season="summer";
 return {season,desert,coast,wet:weatherName(code).type==="rain"};
}
function sceneBase(c,b,home,cl,night){
 const snow=cl.season==="snow",winter=cl.season==="winter";
 let grass=snow?"#d4e4d5":cl.desert?"#c9b58a":winter?"#8ea68b":cl.season==="autumn"?"#a5ad75":"#86ad75";
 let dark=snow?"#bfd3c9":cl.desert?"#bba77d":winter?"#7a987e":cl.season==="autumn"?"#929d65":"#739c66",light=tone(grass,10);
 pix(c,0,0,ART_W,ART_H,grass);
 // Large original patches of farmland and scenery around the airport parcel.
 for(let i=0;i<4;i++){tile(c,-5+i*7,-4,6.7,3.6,i%2?light:dark);for(let j=0;j<7;j++)line(c,-5+i*7+j*.91,-3.8,-5+i*7+j*.91,-.45,1,tone(dark,-3))}
 for(let i=0;i<5;i++){tile(c,-5+i*7,13.6,6.7,5, i%2?light:dark);for(let j=0;j<7;j++)line(c,-5+i*7+j*.9,13.7,-5+i*7+j*.9,18,1,tone(dark,4))}
 if(cl.coast){isoPoly(c,[[-8,-7],[-2,-7],[-1,3],[-2,9],[-5,15],[-8,14]],"#79aeb4");for(let i=0;i<12;i++)tile(c,-3.3+noise(i)*1.2,-3+i*1.5,.5,.035,"#b5d5d5")}
 // Fine, non-repeating pixel texture.
 for(let i=0;i<350;i++){let u=-3+noise(i*3)*29,v=-2+noise(i*3+1)*19;let [x,y]=isoP(u,v);pix(c,x,y,1+Math.floor(noise(i*3+2)*3),1,i%2?dark:light)}
 // Back access road, boundary and car park; roads are appropriately isometric.
 tile(c,-1,0,24,.43,snow?"#91aaa7":"#828f90");line(c,-1,.22,23,.22,1,"#d0cdb2");
 tile(c,-.1,12.6,23,.5,"#65787a");line(c,-.1,12.86,22.8,12.86,1,"#e2d29e");for(let i=0;i<10;i++)tile(c,i*2.4,12.81,.7,.10,"#e4d7a8");
 for(let i=0;i<23;i++){const q=.3+i*.99,[x,y]=isoP(q,13.35);pix(c,x,y-5,1,5,"#829782");if(i<22)line(c,q,13.35,q+.99,13.35,1,"#b6c7aa",3)}
 // Airport grounds, aprons and taxiways.
 const g=runwayGeometry(b),paved=b.run>=2,asphalt=cl.wet?"#6b797d":"#818a89",concrete=cl.wet?"#9aafae":"#b5bdb5",shoulder=snow?"#e9efe1":"#a4b28c";
 tile(c,g.u-.28,g.v-.20,g.w+.56,g.d+.4,shoulder);
 tile(c,g.u,g.v,g.w,g.d,paved?"#505e65":"#9a937e");
 tile(c,g.u+.06,g.v+.05,g.w-.12,.05,"#eee5c6");tile(c,g.u+.06,g.v+g.d-.1,g.w-.12,.05,"#eee5c6");
 for(let i=1;i<g.w-.5;i+=1.12)tile(c,g.u+i,g.v+g.d/2-.045,.61,.09,"#f5eedb");
 for(let j=0;j<5;j++){let v=g.v+.24+j*(g.d-.48)/5;tile(c,g.u+.28,v,.65,.085,"#f4eed8");tile(c,g.u+g.w-.93,v,.65,.085,"#f4eed8")}
 for(let i=0;i<65;i++){let u=g.u+.9+noise(i*3)*(g.w-1.8),v=g.v+.2+noise(i*3+1)*(g.d-.4);tile(c,u,v,.1,.025,paved?"#657076":"#a9a18a")}
 const taxiV=8.14,taxiU1=2.9,taxiU2=19.4;
 tile(c,taxiU1,taxiV,taxiU2-taxiU1+.55,.65,asphalt);tile(c,taxiU1,taxiV,.64,g.v-taxiV,asphalt);tile(c,taxiU2,taxiV,.64,g.v-taxiV,asphalt);
 line(c,taxiU1+.32,taxiV+.32,taxiU2+.32,taxiV+.32,1,"#dec879");
 line(c,taxiU1+.32,taxiV+.32,taxiU1+.32,g.v,1,"#dec879");line(c,taxiU2+.32,taxiV+.32,taxiU2+.32,g.v,1,"#dec879");
 const apronW=apronWidth(b);
 tile(c,5.05,5.14,apronW,3.01,concrete);tile(c,5.05,5.14,apronW,.08,"#c8d1c7");tile(c,5.05,8.03,apronW,.06,"#9daaa5");line(c,5.15,7.75,5.05+apronW-.12,7.75,1,"#deca86");
 for(let i=0;i<ownedStandCount(b);i++){let p=ownedStand(b,i);apronMark(c,p.u,p.v,.9)}
 // Cyan markings identify visitor stands in a distinct row. This is visual
 // capacity only; owned aircraft are never limited by these parking stands.
 for(let i=0;i<visitorCapacity(b);i++){const p=guestStand(b,i);line(c,p.u-.43,p.v-.50,p.u+.43,p.v-.50,1,"#5997aa");line(c,p.u,p.v-.50,p.u,p.v+.42,1,"#5997aa");line(c,p.u-.43,p.v+.46,p.u+.43,p.v+.46,1,"#dbe8e5")}

 // Terminal parking on the landside.
 tile(c,8.15,.65,4.8,1.36,"#a3b1ac");for(let i=0;i<10;i++){let u=8.23+i*.45;line(c,u,.72,u,1.91,1,"#e2e1cc");if(i%3!==1)car(c,u+.02,.94,["#e3cab0","#759eaa","#c88964","#cadbd8"][i%4])}
 // Apron service equipment, fenced green spaces, and footpaths.
 tile(c,1.65,5.4,3.0,1.64,concrete);tile(c,1.65,6.96,3,.06,"#d9e0cb");for(let i=0;i<4;i++){cuboid(c,1.92+i*.58,5.73,.35,.28,4,"#c6b66f","#ecd38b")}
 for(let i=0;i<10;i++){const u=1.1+i*2.15;treeIso(c,u,13.75,cl.season,i%3===0?1:0,.82+noise(i)*.2)}
 for(let i=0;i<7;i++){const u=.25+i*3.4;treeIso(c,u,.22,cl.season,i%2,.65+noise(20+i)*.15)}
 for(let i=0;i<5;i++)bush(c,8.45+i*.92,2.16,cl.season);
 // Depth sort buildings so front facets correctly cover their neighbours.
 const sorted=Object.entries(PLOTS).sort(([,a],[,b])=>(a.u+a.v+a.w+a.d)-(b.u+b.v+b.w+b.d));
 for(const [id,p] of sorted){const lv=b[id]||0;structure(c,id,p.u,p.v,p.w,p.d,lv,cl.season,night)}
 // Runway and apron lamp housings. Nighttime light drawn after the tint in frame().
 for(let i=0;i<Math.floor(g.w/.62);i++){const u=g.u+.25+i*.62;for(const v of [g.v-.09,g.v+g.d+.09]){let [x,y]=isoP(u,v);pix(c,x,y,2,1,"#e4e4c4")}}
 for(const u of [5.2,8.0,11.0,14.0,17.0,20.5])lamp(c,u,5.02,night);
 // Windsock, flags, and miniature landscaping.
 let [wx,wy]=isoP(4.7,7.2);pix(c,wx,wy-16,1,16,"#65767a");polygon(c,[[wx+1,wy-16],[wx+12,wy-13],[wx+10,wy-9],[wx+1,wy-11]],"#d67e5a");pix(c,wx+5,wy-13,2,3,"#f3ead5");
 if(snow){for(let i=0;i<12;i++){const u=g.u+i*g.w/12;tile(c,u,g.v-.15,.38,.11,"#fbf9ef");tile(c,u,g.v+g.d+.06,.38,.11,"#fbf9ef")}}
}
function startAirportArt(){
 const canvas=document.getElementById("world"),ctx=canvas.getContext("2d");canvas.width=ART_W;canvas.height=ART_H;ctx.imageSmoothingEnabled=false;const base=document.createElement("canvas");base.width=ART_W;base.height=ART_H;const bg=base.getContext("2d");let baseKey="",lastFrame=0,lastClimateKey="",light={darkness:0,night:false},currentClimate=null;
 const valueAt=(a,b,t)=>a+(b-a)*t;
 const pointAlong=(nodes,progress)=>{let u=Math.max(0,Math.min(.999999,progress))*(nodes.length-1),i=Math.floor(u),t=u-i;const a=nodes[i],b=nodes[i+1];return {u:valueAt(a[0],b[0],t),v:valueAt(a[1],b[1],t),z:valueAt(a[2]||0,b[2]||0,t),angle:Math.atan2(b[1]-a[1],b[0]-a[0])}};
 function renderFlight(p,t,geo,index,b){const elapsed=t-p.started,left=p.due-t,windowMs=15000,{u:gate,v:gateV}=ownedStand(b,index);let q;
 if(elapsed<windowMs){let nodes=[[gate,gateV,0],[gate,8.43,0],[geo.u+1.05,8.43,0],[geo.u+1.05,geo.v+geo.d/2,0],[geo.u+geo.w*.52,geo.v+geo.d/2,0],[geo.u+geo.w+.72,geo.v+geo.d/2,25]];q=pointAlong(nodes,elapsed/windowMs)}
 else if(left<windowMs){let nodes=[[geo.u+geo.w+.78,geo.v+geo.d/2,30],[geo.u+geo.w*.8,geo.v+geo.d/2,8],[geo.u+geo.w*.48,geo.v+geo.d/2,0],[geo.u+1.03,geo.v+geo.d/2,0],[geo.u+1.03,8.43,0],[gate,8.43,0],[gate,gateV,0]];q=pointAlong(nodes,1-left/windowMs)}
 else{return null}
 return {...q,p};
 }
 function renderGuest(v,t,geo,b){
 const elapsed=t-v.arrival,left=v.due-t,{u:gate,v:gateV}=guestStand(b,v.stand);let q;
 if(elapsed<0||left<0)return null;
 if(elapsed<VISIT_TAXI_MS){const nodes=[[geo.u+geo.w+.7,geo.v+geo.d/2,28],[geo.u+geo.w*.83,geo.v+geo.d/2,8],[geo.u+geo.w*.5,geo.v+geo.d/2,0],[geo.u+1.05,geo.v+geo.d/2,0],[geo.u+1.05,8.43,0],[gate,8.43,0],[gate,gateV,0]];q=pointAlong(nodes,elapsed/VISIT_TAXI_MS)}
 else if(left<VISIT_TAXI_MS){const nodes=[[gate,gateV,0],[gate,8.43,0],[geo.u+1.05,8.43,0],[geo.u+1.05,geo.v+geo.d/2,0],[geo.u+geo.w*.55,geo.v+geo.d/2,0],[geo.u+geo.w+.72,geo.v+geo.d/2,28]];q=pointAlong(nodes,1-left/VISIT_TAXI_MS)}
 else q={u:gate,v:gateV,z:0,angle:-Math.PI/2};
 return {...q,p:v,guest:true};
 }
 function frame(ts){requestAnimationFrame(frame);if(ts-lastFrame<55)return;lastFrame=ts;const t=Date.now(),b=s?s.build:Object.fromEntries(BUILDINGS.map(x=>[x.id,x.start])),home=s?s.home:"PEA",wt=weatherName(weather.code).type;
 const climateKey=[home,Math.floor(t/15000),weather.code,weather.temp,weather.sunrise,weather.sunset].join("|");
 if(climateKey!==lastClimateKey||!currentClimate){lastClimateKey=climateKey;currentClimate=climate(home,t,weather.code,weather.temp);let h=s?hourLocal(t):14,[rise,set]=s?sunTimes(t):[6,19];let dark=0;if(h<rise-.6||h>=set+.6)dark=.50;else if(h<rise+.6)dark=Math.max(0,(rise+.6-h)*.42);else if(h>set-.6)dark=Math.max(0,(h-set+.6)*.42);light={darkness:Math.min(.5,dark),night:dark>.22}}
 const key=home+JSON.stringify(b)+JSON.stringify(currentClimate)+light.night;
 if(key!==baseKey){sceneBase(bg,b,home,currentClimate,light.night);baseKey=key}
 ctx.clearRect(0,0,ART_W,ART_H);ctx.drawImage(base,0,0);
 const g=runwayGeometry(b),fleet=s?s.planes:[],parked=[],moving=[],ready=fleet.filter(p=>p.phase==="ready");for(let i=0;i<Math.min(ready.length,ownedStandCount(b));i++){const p=ready[i];parked.push({...ownedStand(b,i),z:0,angle:-Math.PI/2,p})}
 for(let i=0;i<fleet.length;i++){const p=fleet[i];if(p.phase==="flying"){let q=renderFlight(p,t,g,i,b);if(q)moving.push(q)}}
 if(s?.traffic)for(const v of s.traffic.active){const q=renderGuest(v,t,g,b);if(q)moving.push(q)}
 if(!s)parked.push({u:8.5,v:6.9,z:0,angle:-Math.PI/2,p:{model:"c172",edition:false}});
 const all=parked.concat(moving).sort((a,b)=>(a.u+a.v)-(b.u+b.v));for(const item of all){const [x,y]=isoP(item.u,item.v,item.z);if(item.z>1){const a=isoP(item.u,item.v);polygon(ctx,[[a[0]-9,a[1]-2],[a[0]+8,a[1]-1],[a[0]+6,a[1]+3],[a[0]-7,a[1]+2]],"#334b3c40")}drawPlane(ctx,x,y,item.guest?visitorModel(item.p):modelFor(item.p),item.angle,1.02,item.p.edition);if(item.guest){pix(ctx,x-2,y-16,4,3,"#235566");pix(ctx,x-1,y-16,2,2,"#b3e6ed")}}
 // A tiny ground tug moves between the apron and taxiway independently of aircraft.
 const tugProgress=((ts/18000)%1),tugU=5.35+tugProgress*9;car(ctx,tugU,7.85,"#e5bc61");
 // Job markers distinguish construction from reserved empty plots.
 if(s)for(const job of s.jobs){if(job.id==="run"){labelAt(ctx,"BUILD",g.u+g.w*.45,g.v+.05,10,"#ffe3a2","#735c35");continue}let p=PLOTS[job.id];if(p){labelAt(ctx,"BUILD",p.u+p.w*.5,p.v+p.d*.5,23,"#ffe3a2","#735c35");const a=isoP(p.u+p.w*.5,p.v+p.d*.5,34);pix(ctx,a[0],a[1],2,14,"#c9a55a") }else if(job.id==="apron")labelAt(ctx,"BUILD",9.7,7.6,6,"#ffe3a2","#735c35")}
 if(wt==="cloud"||wt==="rain"){pix(ctx,0,0,ART_W,ART_H,"#526f8921");for(let i=0;i<7;i++){let x=(ts/280+i*131)%900-100,y=15+i%3*28;pix(ctx,x,y,70,8,"#d9e7df16");pix(ctx,x+9,y-4,47,6,"#d9e7df18")}}
 if(light.darkness>0){pix(ctx,0,0,ART_W,ART_H,"rgba(15,29,53,"+light.darkness+")");if(light.night){for(let i=0;i<Math.floor(g.w/.62);i++){const u=g.u+.25+i*.62;for(const v of [g.v-.09,g.v+g.d+.09]){const [x,y]=isoP(u,v);pix(ctx,x-2,y-2,6,5,"#fff3ad2b");pix(ctx,x,y,2,1,"#fff1b8")}}for(const u of [5.2,8.0,11.0,14.0,17.0,20.5])lamp(ctx,u,5.02,true);const p=PLOTS.terminal;for(let i=0;i<8;i++)frontWindow(ctx,p.u+.22+i*.58,p.v+p.d-.11,.28,7,5,true)}}
 if(wt==="rain"||wt==="snow"){for(let i=0;i<(wt==="rain"?125:100);i++){let x=(noise(i*9)*ART_W+ts*(wt==="rain"?.036:.008))%ART_W,y=(noise(i*9+1)*ART_H+ts*(wt==="rain"?.19:.025))%ART_H;pix(ctx,x,y,wt==="snow"?2:1,wt==="rain"?6:2,wt==="rain"?"#bbd8e5aa":"#fcfdf1dd")}}
 if(wt==="fog")pix(ctx,0,0,ART_W,ART_H,"#e4eddf69");
 }
 requestAnimationFrame(frame);
 canvas.addEventListener("click",e=>{if(!s)return;let r=canvas.getBoundingClientRect(),scale=Math.max(r.width/ART_W,r.height/ART_H),x=(e.clientX-r.left-(r.width-ART_W*scale)/2)/scale,y=(e.clientY-r.top-(r.height-ART_H*scale)/2)/scale;
 const g=runwayGeometry(s.build),u=((x-OX)/SX+(y-OY)/SY)/2,v=((y-OY)/SY-(x-OX)/SX)/2;
 let id=null;
 // Account for tall building silhouettes using depth-sorted screen boxes, then ground hits.
 for(const [key,p] of Object.entries(PLOTS).sort(([,a],[,b])=>(b.u+b.v)-(a.u+a.v))){const [cx,cy]=isoP(p.u+p.w/2,p.v+p.d/2);const height=(s.build[key]||0)>0?(key==="tower"?60:30):3;if(Math.abs(x-cx)<(p.w+p.d)*SX*.53&&y>cy-height-(p.w+p.d)*SY*.48&&y<cy+(p.w+p.d)*SY*.48){id=key;break}}
 if(!id&&u>=g.u-.4&&u<=g.u+g.w+.4&&v>=g.v-.4&&v<=g.v+g.d+.4)id="run";
 if(!id&&u>=5&&u<=17&&v>=5.1&&v<=8.2)id="apron";
 if(id){setTab("build");requestAnimationFrame(()=>document.getElementById("build-"+id)?.scrollIntoView({block:"center"}))}
 });
}
