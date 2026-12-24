"use strict";
// Design coordinates stay anchored to the original airport as new land opens.
function campus(b){
 const stage=b.run>=7||b.apron>=8||b.regional>=3?2:b.run>=4||b.apron>=4||b.regional>=1?1:0;
 const edge=192*stage+(b.commercial||b.freight?160:0);
 const height=720+180*stage+(b.commercial||b.freight?150:0)+(b.passengerhub||b.cargohub||b.hotel||b.mall||b.premium||b.logistics?350:0);
 return {stage,edge,w:1536+edge*2,h:b.globalcert?Math.max(height,1580)+550:height};
}
function glassHall(c,x,y,w,h,rows,accent="#369bb5"){
 const roof=Math.round(h*.34),floor=(h-roof)/rows;
 fill(c,x+6,y+6,w,h,"#19374a65");
 fill(c,x,y,w,h,"#253950");fill(c,x+3,y+3,w-6,roof-3,"#c0d3d9");
 fill(c,x+3,y+3,w-6,4,"#f8f9eb");
 for(let i=8;i<w-6;i+=10)fill(c,x+i,y+7,2,roof-8,"#91aab8");
 for(let j=0;j<rows;j++){
  const top=y+roof+j*floor;
  fill(c,x+3,top,w-6,5,accent);
  fill(c,x+4,top+5,w-8,floor-9,"#235077");
  for(let i=6;i<w-12;i+=15){
   const width=Math.min(13,w-i-4);
   fill(c,x+i,top+6,width,floor-12,gradient(c,top+6,top+floor-5,[[0,"#91ebfa"],[.38,"#4399ba"],[1,"#20466f"]]));
   fill(c,x+i,top+6,2,floor-12,"#deffff");
  }
  fill(c,x+2,top+floor-5,w-4,3,"#e8e4d2");
 }
 for(let i=3;i<w-4;i+=Math.max(40,Math.floor((w-9)/4)))fill(c,x+i,y+roof,4,h-roof-3,"#d8e3df");
}
function shed(c,x,y,w,h,color){
 const roof=y+h*.41;
 path(c,[[x,y+h],[x,y+h*.21],[x+w/2,y],[x+w,y+h*.21],[x+w,y+h]],"#d2d6dd",ink,3);
 path(c,[[x-2,y+h*.21],[x+w/2,y],[x+w+2,y+h*.21],[x+w+2,roof+3],[x+w/2,y+h*.23],[x-2,roof+3]],color,ink,3);
 for(let k=1;k<5;k++){line(c,x+1,roof-k*h*.04,x+w/2,y+h*(.22-k*.04),"#bde6f088",2);line(c,x+w/2,y+h*(.22-k*.04),x+w-1,roof-k*h*.04,"#203b6066",2)}
 fill(c,x+w*.12,roof+2,w*.76,h*.59-2,"#213149");
 for(let k=0;k<4;k++)fill(c,x+w*.14,roof+4+k*h*.065,w*.72,h*.055,"#62768c");
 fill(c,x+2,y+h-4,w-4,4,"#a5b6ba");
}
function towerTop(c,x,y,w){
 for(let side of [-1,1]){fill(c,x+side*w*.29-2,y-21,4,26,ink);fill(c,x+side*w*.29-3,y-23,6,6,"#fc6349")}
 path(c,[[x-w*.5,y],[x+w*.5,y],[x+w*.36,y+34],[x-w*.36,y+34]],"#e2e5d8",ink,3);
 path(c,[[x-w*.45,y+4],[x+w*.45,y+4],[x+w*.34,y+25],[x-w*.34,y+25]],"#1e6387",ink,2);
 for(let i=-2;i<=2;i++)fill(c,x+i*w*.14-2,y+6,4,18,"#83d7ec");
 fill(c,x-w*.54,y-5,w*1.08,8,ink);fill(c,x-w*.51,y-5,w*1.02,4,"#ebf2ee");
}
function evolvedBuilding(c,id,p,l){
 const cx=p.x+p.w/2,base=p.y+p.h-9;
 const finish=()=>{label(c,p.name+" · "+l,cx,base+2);return true};
 if(id==="terminal"&&l>=4){
  const w=260+16*(l-4),h=74+6*l,x=cx-w/2;
  glassHall(c,x,base-h,w,h,l>=7?2:1,l>=7?"#128aa6":"#ca6e42");
  const core=w*(l>=7?.42:.36);
  glassHall(c,cx-core/2,base-h-22,core,h+22,l>=7?3:2,"#307ab5");
  for(let i=-1;i<=1;i++)fill(c,cx-13+i*30,base-h-13,26,18,"#3f799b");
  for(let i=0;i<l-2;i++){const xx=x+14+i*(w-28)/(l-3);fill(c,xx-8,base-18,16,20,ink);fill(c,xx-6,base-17,12,17,"#9dcde5")}
  if(l>=8)for(let side of [-1,1])glassHall(c,cx+side*(w/2-23)-23,base-h-8,46,h+8,2,"#177a98");
  fill(c,cx-40,base-27,80,22,"#163450");fill(c,cx-51,base-31,102,8,"#fff3d7");return finish();
 }
 if(["hangar","rental","jetmaint"].includes(id)&&l>=3){
  const n=l>=6?3:2,w=(p.w-12)/n,h=Math.min(p.h-14,w*.85+3*l);
  if(l>=5)glassHall(c,p.x+10,base-p.h+13,p.w-20,p.h-18,2);
  for(let i=0;i<n;i++)shed(c,p.x+6+w*i,base-h,w-3,h,id==="jetmaint"?"#318e92":l>=6?"#2f6596":"#417dc7");
  return finish();
 }
 if(id==="tower"&&l>=3){
  const h=128+18*(l-3),w=34+l*4;
  glassHall(c,p.x+5,base-52,p.w-10,52,1);
  fill(c,cx-w/2,base-h,w,h,ink);fill(c,cx-w/2+3,base-h,w-6,h-3,"#d7d6c9");fill(c,cx+5,base-h,w/2-9,h-4,"#92a3b5");
  for(let i=0;i<l;i++)fill(c,cx-12,base-23-i*19,11,10,"#265a84");
  if(l>=4)towerTop(c,cx,base-h+27,83);
  towerTop(c,cx,base-h,76+8*l);
  if(l===5){ellipse(c,cx,base-h-17,15,13,ink);ellipse(c,cx,base-h-18,13,11,"#f8f4dd")}
  return finish();
 }
 if(id==="parking"&&l>=4){
  const top=base-54-8*(l-4);
  glassHall(c,p.x,top,p.w,base-top,l>=6?2:1,"#326696");
  for(let i=0;i<3;i++)drawCar(c,p.x+17+i*29,top+12,["#c55643","#ffdf90","#3d88b0"][i],22);
  return finish();
 }
 if(id==="cafe"&&l>=4){
  glassHall(c,p.x+3,base-48-l*3,p.w-6,48+l*3,1,"#ad553b");
  for(let i=0;i<10;i++)fill(c,p.x+6+i*12,base-27,12,10,i%2?"#fff4dd":"#cf583b");
  return finish();
 }
 if(id==="regional"&&l>=2){
  glassHall(c,p.x+5,base-75-l*13,p.w-10,75+l*13,l-1,"#286db7");
  for(let i=0;i<l;i++){fill(c,p.x+14+i*32,base-26,20,26,ink);fill(c,p.x+16+i*32,base-24,16,21,"#d4e5e9")}
  return finish();
 }
 if(["ground","ops","museum","military","cargo"].includes(id)&&l>=3){
  const w=p.w-10,h=p.h*(.48+.065*l),x=p.x+5;
  if(id==="military"||id==="cargo"){
   for(let i=0;i<l-1;i++)shed(c,x+i*w/(l-1),base-h,w/(l-1)-3,h,id==="cargo"?"#cd8446":"#667956");
  }else{
   glassHall(c,x,base-h,w,h,l>=4?2:1,id==="museum"?"#b25746":"#307b9b");
   const r=FACILITY_SPRITES[id],height=p.h-12,width=Math.min(w*.66,height*r[2]/r[3]);
   if(ART.facilities)c.drawImage(ART.facilities,...r,cx-width/2,base-height,width,height);
   if(id==="ground")for(let i=0;i<l-2;i++)drawCar(c,x+17+30*i,base-16,"#f8bb43",24);
  }
  return finish();
 }
 return false;
}
function crane(c,p){
 const x=p.x+p.w*.8,y=p.y+6,b=p.y+p.h-14,w=Math.min(104,p.w*.62);
 fill(c,x-6,y,13,b-y,"#493c32");fill(c,x-4,y,9,b-y,"#f1a435");
 for(let j=y;j<b-10;j+=12)line(c,x-4,j,x+4,j+9,"#986334",2);
 fill(c,x-w,y,w+20,10,"#674534");fill(c,x-w,y+1,w+20,6,"#ffbf48");
 line(c,x-w+12,y+9,x-w+12,y+36,ink,2);fill(c,x-w+6,y+33,12,7,"#eda24a");
 for(let i=0;i<5;i++)fill(c,x-32+i*10,b-8,10,8,i%2?"#fff4cd":"#ed7535");
}
function expansionStand(i){
 const side=i%2?1:-1,j=Math.floor(i/2),col=Math.floor(j/6),row=j%6;
 return {x:768+side*(850+col*160),y:130+row*88,angle:(col?-side:side)*Math.PI/2,size:77,alt:0,parked:true};
}
function globalStandCount(b){return 4*((b.widegate||0)+(b.globalfreight||0))}
function globalStand(b,i){
 const k=campus(b),pass=4*(b.widegate||0),cargo=i>=pass,j=cargo?i-pass:i;
 const left=-k.edge+52+(cargo?k.w/2:0),unit=(k.w/2-105)/6;
 return {x:left+(j%6+.5)*unit,y:1705+Math.floor(j/6)*147,angle:0,size:Math.min(122,unit*.78),alt:0,parked:true,global:true,cargo};
}
function outerStand(b,i){const normal=campus(b).stage*12;return i>=normal?globalStand(b,i-normal):expansionStand(i)}
function globalDistrict(c,b,k){
 if(!b.globalcert)return;
 const left=-k.edge+36,right=ART_W+k.edge-36,width=right-left;
 pavement(c,left,1592,width,344,"#949ca7","#757d8b");
 line(c,left+12,1619,right-12,1619,"#f0d278",4);
 line(c,left+12,1778,right-12,1778,"#f0d278",4);
 line(c,left+12,1921,right-12,1921,"#f0d278",4);
 for(const id of ["widegate","globalfreight"]){
  const cargo=id==="globalfreight",x=left+12+(cargo?width/2:0),level=b[id]||0;
  if(!level){rectangle(c,x+12,1640,width/2-50,250,8,"#739e52","#d4edbf",3);label(c,cargo?"FUTURE FREIGHT TERMINAL":"FUTURE WIDEBODY TERMINAL",x+width/4,1765,"empty");continue}
  for(let i=0;i<level;i++){
   const bx=x+22+i*(width/2-50)/3,bw=(width/2-75)/3;
   if(cargo)shed(c,bx,1597,bw,55,"#c7854b");else glassHall(c,bx,1597,bw,55,2,"#238da8");
   label(c,(cargo?"HEAVY FREIGHT ":"WIDEBODY ")+(i+1),bx+bw/2,1645);
  }
 }
 const unit=(k.w/2-105)/6;
 for(let i=0;i<globalStandCount(b);i++){const a=globalStand(b,i);c.strokeStyle="#ffe198";c.lineWidth=3;c.strokeRect(a.x-unit*.46,a.y-60,unit*.92,120);line(c,a.x,a.y-74,a.x,a.y+60,"#f6d46a",2);label(c,(a.cargo?"F":"W")+(a.cargo?i-4*(b.widegate||0)+1:i+1),a.x,a.y+56)}
 const y=1951;
 if(b.research){for(let i=0;i<b.research;i++){glassHall(c,left+70+i*190,y,171,127,2,"#7b9acb");label(c,"RESEARCH "+(i+1),left+155+i*190,y+115)}}
 else{rectangle(c,left+70,y,560,127,5,"#689743","#dceabb",3);label(c,"FUTURE RESEARCH CAMPUS",left+350,y+65,"empty")}
 if(b.aerospace){for(let i=0;i<b.aerospace;i++){shed(c,right-385+i*180,y,163,127,"#5098a5");label(c,"TEST LAB "+(i+1),right-303+i*180,y+115)}}
 else{rectangle(c,right-385,y,350,127,5,"#689743","#dceabb",3);label(c,"FUTURE TEST FACILITIES",right-210,y+65,"empty")}
 if(b.globalservices){for(let i=0;i<b.globalservices;i++){glassHall(c,480+i*182,y,160,125,2,"#bc9d55");label(c,"GLOBAL SERVICES "+(i+1),560+i*182,y+113)}}
 fence(c,left,2108,right);
}
function campusGround(c,b,cl,k){
 c.save();c.translate(-k.edge,0);backScene(c,cl,k.w,k.h);c.restore();
 if(!k.stage)return;
 const left=50-k.edge,right=ART_W-left;
 for(const side of [-1,1]){
  const x=side<0?left:ART_W+8,w=k.edge-58;
  pavement(c,x,69,w,574,"#989da4","#6d7180");
  const lane=side<0?x+w-12:x+12;
  line(c,lane,80,lane,625,"#f2ca53",4);
  for(let i=0;i<6*k.stage;i++){
   const p=expansionStand(2*i+(side>0?1:0));
   c.strokeStyle="#ffe193";c.lineWidth=2;c.strokeRect(p.x-41,p.y-40,82,80);line(c,p.x,p.y,i>=6?(side<0?left+36:right-36):lane,p.y,"#f9cf55",2);
  }
  if(k.stage===2){pavement(c,lane-19,610,38,140,"#9499a3","#787c88");line(c,lane,610,lane,750,"#f0c957",4)}
  const turn=side<0?runwayGeometry(b).left:runwayGeometry(b).right;
  pavement(c,Math.min(lane,turn)-12,536,Math.abs(lane-turn)+24,44,"#9296a0","#747686");
  line(c,lane,558,turn,558,"#f4ca58",4);
 }
 pavement(c,left,724,right-left,52,"#939398","#757780");
 for(const xx of [left+36,right-36]){
  if(k.stage===2){pavement(c,xx-16,80,32,544,"#939398","#757780");line(c,xx,80,xx,625,"#f0c957",4)}
  pavement(c,xx-20,620,40,k.stage===2?305:132,"#9499a3","#787c88");
  line(c,xx,620,xx,k.stage===2?925:750,"#f0c957",4);
 }
 line(c,left+36,750,right-36,750,"#f0c957",4);
 if(k.stage===1){
  for(const i of [0,7])shed(c,150+160*i,786,134,64,i%2?"#417097":"#658eaa");
 }else{
  for(let i=0;i<14;i++){
   if(i!==2&&i!==11)continue;
   const x=left+142+i*130;
   fill(c,x,779,85,55,"#808894");fill(c,x+3,782,79,48,"#afb4b7");
   for(let j=0;j<3;j++){fill(c,x+7+j*24,788,20,35,["#3e7096","#e5ab5e","#bc5b47"][(i+j)%3]);fill(c,x+9+j*24,790,16,3,"#ffefca")}
  }
  const g={left:left+15,right:right-15,top:874,bottom:984};
  pavement(c,g.left,g.top,g.right-g.left,110,"#595966","#333745");
  for(let y of [880,978])line(c,g.left+4,y,g.right-4,y,"#fffbea",4);
  for(let x=g.left+205;x<g.right-185;x+=100)fill(c,x,927,62,5,"#fffbea");
  for(let i=0;i<7;i++)for(let x of [g.left+12,g.right-68])fill(c,x,891+i*12,56,6,"#fffbea");
  c.save();c.font="bold 33px monospace";c.fillStyle="#fffbea";c.textAlign="center";for(const [x,t] of [[g.left+132,"09R"],[g.right-132,"27L"]])c.fillText(t,x,940);c.restore();
  lightsAlong(c,g,false);fence(c,left,1022,right);
 }
}
// One scale for both axes, in actual canvas pixels. Camera center uses original airport coordinates.
function airportCameraLayout(k,w,h,zoom=1,cx=768,cy=k.h/2){
 const fit=Math.min(w/k.w,h/k.h),scale=fit*zoom,sw=k.w*scale,sh=k.h*scale;
 const x=sw<=w?(w-sw)/2:clamp(w/2-(cx+k.edge)*scale,w-sw,0);
 const y=sh<=h?(h-sh)/2:clamp(h/2-cy*scale,h-sh,0);
 return {w,h,fit,scale,sw,sh,x,y,cx:(w/2-x)/scale-k.edge,cy:(h/2-y)/scale};
}
function bindMapCamera(canvas){
 const points=new Map(),cam={zoom:1,cx:768,cy:360,block:false};
 const initialRect=canvas.getBoundingClientRect?.()||{};
 let auto=true,lastLayout="",k={w:ART_W,h:ART_H,edge:0},w=canvas.width||initialRect.width||ART_W,h=canvas.height||initialRect.height||ART_H;
 const button=document.getElementById("viewZoom");
 function update(){
  if(cam.zoom===1){cam.cx=ART_W/2;cam.cy=k.h/2}
  const v=airportCameraLayout(k,w,h,cam.zoom,cam.cx,cam.cy);
  Object.assign(cam,v);if(button){const label=cam.zoom>1.001?"Fit":"Explore";if(button.textContent!==label){button.textContent=label;button.setAttribute?.("aria-label",cam.zoom>1.001?"Fit whole airport":"Zoom into airport and drag to explore")}}
  return cam;
 }
 cam.resetAuto=()=>{auto=true;lastLayout=""};
 cam.setViewport=(bounds,width,height,adaptive=false)=>{
  k=bounds;w=width;h=height;const key=[k.w,k.h,w,h].join(":");
  if(adaptive&&auto&&key!==lastLayout){
   // Wide phone screens have limited vertical room. Start enlarged on expanded campuses;
   // keep the original airfield in view and let the user drag down to new districts.
   const fit=Math.min(w/k.w,h/k.h);
   cam.zoom=k.w>ART_W&&w/h>2.3?Math.max(1,Math.min(3,w/k.w/fit)):1;
   cam.cx=ART_W/2;cam.cy=ART_H/2;
  }
  lastLayout=key;return update()
 };
 function point(e){
  const r=canvas.getBoundingClientRect?.()||{left:0,top:0,width:w,height:h};
  return [(e.clientX-r.left)*w/(r.width||w),(e.clientY-r.top)*h/(r.height||h)];
 }
 function zoom(f,x=w/2,y=h/2){
  auto=false;const z=clamp(f,1,Math.max(3,Math.min(6,Math.max(w/k.w,h/k.h)/cam.fit))),oldScale=cam.scale;
  const ax=(x-cam.x)/oldScale-k.edge,ay=(y-cam.y)/oldScale;
  cam.zoom=z;const scale=cam.fit*z;
  cam.cx=ax+(w/2-x)/scale;cam.cy=ay+(h/2-y)/scale;update();
 }
 if(button)button.onclick=()=>{
  if(cam.zoom>1.001)zoom(1);
  else{zoom(Math.max(1.75,Math.max(w/k.w,h/k.h)/cam.fit));cam.cx=ART_W/2;cam.cy=ART_H/2;update()}
 };
 const stats=()=>{const [a,b]=[...points.values()];return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(b[0]-a[0],b[1]-a[1])]:[...a,0]};
 let start;
 canvas.addEventListener("pointerdown",e=>{
  if(!points.size){cam.block=false;start=point(e)}else cam.block=true;
  points.set(e.pointerId,point(e));canvas.setPointerCapture?.(e.pointerId);
 });
 canvas.addEventListener("pointermove",e=>{
  if(!points.has(e.pointerId))return;
  const [x,y,d]=stats(),p=point(e);points.set(e.pointerId,p);const [u,v,q]=stats();
  if(Math.hypot(p[0]-start[0],p[1]-start[1])>Math.min(w,h)*.013){cam.block=true;auto=false;}
  if(d>0)zoom(cam.zoom*q/d,x,y);
  cam.cx-=(u-x)/cam.scale;cam.cy-=(v-y)/cam.scale;update();
 });
 for(const event of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(event,e=>points.delete(e.pointerId));
 canvas.addEventListener("wheel",e=>{e.preventDefault();zoom(cam.zoom*Math.exp(-e.deltaY*.0015),...point(e))},{passive:false});
 cam.local=e=>{const [u,v]=point(e);return [(u-cam.x)/cam.scale-k.edge,(v-cam.y)/cam.scale]};
 return update();
}
function remotePath(b,stand,departing){
 const k=campus(b),left=stand.x<0,dir=left?1:-1;
 const near=left?-20:ART_W+20,outer=left?86-k.edge:ART_W+k.edge-86;
 const g=runwayGeometry(b),y=k.stage===2?929:g.foot;
 const outside=k.stage===2&&Math.abs(stand.x-768)>950;
 const nodes=outside?[[stand.x,stand.y],[outer,stand.y]]:[[stand.x,stand.y],[near,stand.y],[near,558]];
 if(k.stage===2){if(!outside)nodes.push([near,750],[outer,750]);nodes.push([outer,y])}
 if(stand.global){const side=stand.x<768?-1:1,outerX=side<0?50-k.edge:ART_W+k.edge-50,farX=side<0?ART_W+k.edge:-k.edge;const nodes=[[stand.x,stand.y],[stand.x,stand.y+66],[outerX,stand.y+66],[outerX,929],[farX+side*220,929],[farX-side*84,819,110]];return departing?nodes:nodes.reverse()}
 const far=left?ART_W+k.edge:-k.edge;
 if(departing)return [...nodes,[far-dir*220,y],[far+dir*84,y-110,110]];
 return [[far+dir*84,y-110,110],[far-dir*230,y],...nodes.reverse()];
}

// Keep only the current comparison in memory, even on a long-running phone session.
let previewCache={key:"",urls:[]};
function previewPair(b,id){
 const key=JSON.stringify([id,b,ART.revision]);
 if(previewCache.key===key)return previewCache.urls;
 const after={...b,[id]:b[id]+1},whole=!FRONT_PLOTS[id]||["run","apron"].includes(id)||campus(b).stage!==campus(after).stage;
 const urls=[b,after].map(levels=>{
  const c=document.createElement("canvas");c.width=372;c.height=184;
  const g=c.getContext("2d"),k=campus(levels),cl={season:"summer"};
  fill(g,0,0,c.width,c.height,"#1d393e");
  if(whole){
   const scale=Math.min(372/k.w,174/k.h);g.translate((372-k.w*scale)/2,5);g.scale(scale,scale);g.translate(k.edge,0);sceneBase(g,levels,cl,false,[]);
  }else{
   const p=FRONT_PLOTS[id],scale=Math.min(348/p.w,164/p.h);
   g.translate(186,92);g.scale(scale,scale);g.translate(-p.x-p.w/2,-p.y-p.h/2);
   backScene(g,cl);drawStructure(g,id,p,levels[id],null,cl);
  }
  return c.toDataURL();
 });
 previewCache={key,urls};return urls;
}

// The stand map belongs to the renderer only. Nothing here changes a parking limit or trip.
const heavyModels=new Set(["connie","c130","c2","beluga","b748f","an26"]);
function largeAirframe(m){return m.commercial||heavyModels.has(m.id)||(PLANE_SIZES[m.id]||0)>=175}
function visualStands(fleet,b,t,previous,reserved=[]){
 const central=ownedStandCount(b),outerEnd=central+campus(b).stage*12,total=outerEnd+globalStandCount(b);
 const taken=new Set([...reserved].filter(i=>i>=0)),layout=new Map();
 function place(p){
  const m=modelFor(p),outer=largeAirframe(m)&&outerEnd>central,old=previous.get(p.id);
  const free=i=>i>=0&&i<total&&!taken.has(i);
  const passEnd=outerEnd+4*(b.widegate||0),u=m.cat==="Cargo"?passEnd:outerEnd,v=m.cat==="Cargo"?total:passEnd;
  let i=-1;
  if(m.widebody&&v>u){if(free(old)&&old>=u&&old<v)i=old;else for(let j=u;j<v;j++)if(free(j)){i=j;break}}
  if(i<0){i=free(old)&&old<outerEnd&&(old>=central)===outer?old:outer?central:0;while(i<outerEnd&&!free(i))i++;if(i===outerEnd){i=0;while(i<total&&!free(i))i++}}
  if(i===total)return;
  taken.add(i);layout.set(p.id,i);previous.set(p.id,i);
 }
 // A newly opened stand can admit the next plane while the previous one is taxiing.
 for(const p of fleet)if(p.phase==="flying"&&t>=p.started&&t-p.started<15000)place(p);
 for(const big of ["wide","other","small"])for(const p of fleet){
  if(taken.size===total)break;
  if((p.phase==="ready"||p.phase==="flying"&&p.due-t<=15000&&p.due>=t)&&(modelFor(p).widebody?"wide":largeAirframe(modelFor(p))?"other":"small")===big&&!layout.has(p.id))place(p);
 }
 return layout;
}
function terminalPier(c,side,stage,b){
 const x=side<0?0:ART_W,center=x+side*(stage===2?162:140);
 const width=stage===2?52:32,left=center-width/2;
 const count=Math.min(6,2+Math.floor((b.terminal||1)/2)+(b.regional?1:0));
 const end=130+(count-1)*88+34;
 fill(c,left+6,82,width,end-76,"#14283155");
 fill(c,left,74,width,end-74,"#183b53");
 fill(c,left+3,77,width-6,end-84,"#6fb7cf");
 fill(c,left+7,78,width-14,end-87,"#e0ece9");
 for(let y=81;y<end-12;y+=14){
  fill(c,left+3,y,width-6,3,"#507993");
  fill(c,left+8,y,width-16,2,"#b3c9cf");
 }
 for(let i=0;i<count;i++){
  const y=130+i*88;
  for(const d of stage===2?[-1,1]:[-side]){
   const start=center+d*(width/2-4),stop=center+d*(stage===2?49:35);
   const xx=Math.min(start,stop),w=Math.abs(stop-start);
   fill(c,xx,y-9,w,19,"#2a4657");fill(c,xx,y-7,w,10,"#d9ebef");
   for(let j=3;j<w;j+=6)fill(c,xx+j,y-6,2,12,"#7a98a5");
   fill(c,stop-6,y-11,12,22,"#253743");fill(c,stop-5,y-9,10,14,"#ffc353");
  }
  const hue=side<0?"#047a9d":"#b9592b";
  rectangle(c,center-15,y-13,30,26,3,hue,"#e9f0e3",2);
  c.save();c.fillStyle="#fff";c.font="bold 17px monospace";c.textAlign="center";c.fillText((side<0?"A":"B")+(i+1),center,y+6);c.restore();
 }
 if(stage===2)glassHall(c,left-4,52,width+8,53,1,side<0?"#1587a0":"#d57741");
}
function commercialDistrict(c,b,k){
 if(b.commercial){const x=-k.edge+18,y=112;for(let i=0;i<b.commercial;i++){glassHall(c,x,y+i*142,132,109,2,"#168da7");label(c,"C"+(i+1),x+66,y+i*142+100)}}
 if(b.internationalcert){const road=-k.edge+20;pavement(c,road,55,24,1135,"#777f84","#535e68");pavement(c,road,1170,1160-road,22,"#777f84","#535e68");pavement(c,380,1050,778,130,"#8f9b9f","#526779");glassHall(c,405,1060,290,96,2,"#2d91ae");label(c,"INTERNATIONAL TERMINAL",550,1148);shed(c,824,1063,292,89,"#4d7e96");label(c,"GLOBAL FREIGHT",970,1148);if(b.intlservices)for(let i=0;i<b.intlservices;i++)glassHall(c,710+i*50,1073,44,74,2,"#e1ad54")}
 if(b.freight){const x=ART_W+k.edge-151,y=112;for(let i=0;i<b.freight;i++){shed(c,x,y+i*142,132,108,"#c57843");label(c,"FREIGHT "+(i+1),x+66,y+i*142+100)}}
}
function accessRoad(c,b,k){
 if(!k.stage&&!b.parking&&b.terminal<2)return;
 const x=-k.edge,w=k.w;
 fill(c,x,9,w,49,"#b6bbb6");fill(c,x,13,w,41,"#545e68");
 for(let i=x+4;i<x+w;i+=38)fill(c,i,32,20,3,"#f1e9c5");
 fill(c,596,33,58,28,"#545e68");
 for(let i=0;i<7;i++)fill(c,598+8*i,56,5,12,"#f7f5e6");
 for(let i=37;i<k.w;i+=148){
  fill(c,x+i,53,4,12,ink);fill(c,x+i-3,51,10,5,"#fff2ab");
 }
 if(k.stage)for(const side of [-1,1])terminalPier(c,side,k.stage,b);commercialDistrict(c,b,k);
}
function freightDistrict(c,b,k){
 if(!k.stage)return;
 const n=Math.min(6,(b.cargo||0)+1);
 for(let i=0;i<n;i++){
  const x=768+(i%2?1:-1)*(80+Math.floor(i/2)*160)-74;
  const y=786;
  shed(c,x,y,148,72,i%2?"#387794":"#c06836");
  for(let j=0;j<3;j++){
   fill(c,x+16+40*j,y+43,34,29,ink);
   fill(c,x+19+40*j,y+46,28,23,"#9aa8af");
   for(let r=0;r<4;r++)fill(c,x+20+40*j,y+49+5*r,26,2,"#738693");
   fill(c,x+20+40*j,y+41,26,3,"#ffdc80");
  }
 }
 if(k.stage===2){
  for(const side of [-1,1]){
   const x=side<0?-230:1516;
   for(let j=0;j<3;j++){
    const y=794+j*21;
    fill(c,x,y,245,18,"#3f4b58");
    for(let a=0;a<4;a++){
     const u=x+a*61+2;
     fill(c,u,y+1,56,14,["#619ab0","#cc633d","#f2ba65","#4b867a"][(a+j)%4]);
     for(let xx=u+4;xx<u+55;xx+=7)fill(c,xx,y+2,2,12,"#ffffff50");
    }
   }
   if(b.cargo>=3){
    for(const dx of [18,211]){fill(c,x+dx,783,11,73,"#553d32");fill(c,x+dx+2,784,6,70,"#ffb53c")}
    fill(c,x+7,782,226,13,"#a45122");fill(c,x+7,782,226,7,"#ffc253");
    fill(c,x+90,779,26,20,ink);fill(c,x+93,782,20,11,"#a5e7ec");
   }
  }
 }
}
function serviceVehicle(c,x,y,type,dir=1){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1);
 const bus=type==="bus",fuel=type==="fuel",w=bus?50:fuel?43:23;
 fill(c,3,4,w,9,"#1e293966");
 for(const a of [4,w-10])fill(c,a,-11,7,22,"#203038");
 fill(c,0,-9,w,18,"#162e43");fill(c,1,-8,w-2,16,bus?"#54c9da":fuel?"#f2f2df":"#ffbc47");
 fill(c,w-10,-7,6,14,"#29546b");fill(c,w-3,-7,3,4,"#fffac5");fill(c,w-3,4,3,4,"#fffac5");
 if(bus)for(let i=3;i<36;i+=7){fill(c,i,-7,5,14,"#225379");fill(c,i,-4,7,8,"#e4fbef")}
 if(fuel){rectangle(c,-6,-9,34,18,7,"#faf4df",ink,2);fill(c,-4,-2,30,5,"#dc5544");fill(c,5,-8,3,16,"#899fa7")}
 if(type==="bags")for(let i=1;i<=2;i++){
  fill(c,-i*22,0,22,3,ink);fill(c,-i*22,-8,18,16,ink);
  fill(c,2-i*22,-6,14,12,i===1?"#6ba6c1":"#e8824c");
  fill(c,8-i*22,-6,2,12,"#fde5af");
 }
 c.restore();
}
function groundTraffic(c,b,k,ts,actors){
 const a=apronGeometry(b),cycle=(period,offset=0)=>(ts/period+offset)%1;
 if(k.stage||b.parking||b.terminal>=2){
  for(let i=0;i<2+k.stage*2;i++){
   const dir=i%2?-1:1,x=768+dir*(cycle(32000+i*1800,i*.281)-.5)*(k.w+120);
   if(i===0&&b.terminal>=3)serviceVehicle(c,x,44,"bus");
   else drawCar(c,x,dir===1?44:23,["#e9b545","#e8ecee","#c84838","#438ab2"][i%4],24,dir===1?0:Math.PI);
  }
 }
 const stop=actors.find(item=>item.parked&&item.x>a.left&&item.x<a.right);
 const stopX=stop?stop.x:a.left+(a.right-a.left)*.52;
 const t=cycle(34000),u=t<.38?t/.38:t<.62?1:(1-t)/.38;
 serviceVehicle(c,a.left+45+(stopX-a.left-45)*u,a.top+7,"bags",t<.62?1:-1);
 if(b.fuel||b.regional){
  const v=cycle(43000,.27),z=v<.42?v/.42:v<.58?1:(1-v)/.42;
  serviceVehicle(c,a.right-22-(a.right-22-stopX)*z,a.bottom-5,"fuel",v<.58?-1:1);
 }
 if(k.stage){
  serviceVehicle(c,115-k.edge+cycle(39000)*(k.w-230),738,"bus");
  serviceVehicle(c,ART_W+k.edge-115-cycle(51000,.33)*(k.w-230),762,"bags",-1);
 }
}
function litCampus(c,b,k){
 if(b.terminal>=4){
  const w=260+16*(b.terminal-4);
  for(let i=0;i<2;i++)for(let j=0;j<4;j++){
   const x=624+(i?1:-1)*(w/2-14-j*15);
   if(j===2&&i===1)continue;
   fill(c,x-5,222,10,18,"#ffc578b0");fill(c,x-5,222,10,4,"#fff6bd");
  }
 }
 if(k.stage||b.parking||b.terminal>=2)for(let x=37-k.edge;x<ART_W+k.edge;x+=148){
  ellipse(c,x,54,20,13,"#ffe88623");fill(c,x-4,51,10,5,"#fff1a9");
 }
 if(k.stage)for(const side of [-1,1]){
  const x=(side<0?0:ART_W)+side*(k.stage===2?162:140);
  for(let j=0;j<Math.min(6,2+Math.floor((b.terminal||1)/2)+(b.regional?1:0));j++){
   for(const d of [-1,1])fill(c,x+d*11-3,104+j*88,6,10,"#ffea9c");
  }
 }
}

// Visitor reservations last through taxi-out. The map is discarded on an airport switch.
function apronAssignments(fleet,visits,b,t,previous,guests){
 const central=ownedStandCount(b),active=new Set(visits.map(v=>v.id));
 for(const id of guests.keys())if(!active.has(id)||campus(b).stage!==2)guests.delete(id);
 const owned=visualStands(fleet,b,t,previous,guests.values());
 if(campus(b).stage===2){
  const used=new Set([...owned.values(),...guests.values()]);
  for(const v of visits){
   if(guests.has(v.id))continue;
   // A negative index keeps a visitor at the main terminal for the entire visit.
   let slot=-1;
   if(modelFor(v).widebody){const start=central+24,end=start+globalStandCount(b),mid=start+4*(b.widegate||0),lo=modelFor(v).cat==="Cargo"?mid:start,hi=modelFor(v).cat==="Cargo"?end:mid;for(let i=lo;i<hi;i++)if(!used.has(i)){slot=i;used.add(i);break}}
   if(slot<0&&largeAirframe(modelFor(v)))for(let i=central+23;i>=central;i--)if(!used.has(i)){slot=i;used.add(i);break}
   guests.set(v.id,slot);
  }
 }
 return owned;
}
function landsideDetails(c,b){
 if(b.terminal>=3){
  // Separate arrivals and departures entrances and covered curbside shelters.
  for(const x of [445,737]){
   fill(c,x,112,68,12,"#263d4d");fill(c,x+2,112,64,5,"#b3e5e9");
   for(let j=0;j<5;j++)fill(c,x+j*15,100,3,16,"#eee3c3");
  }
 }
 if(b.parking>=2){
  const rows=b.parking>=5?2:1;
  for(let j=0;j<rows;j++){
   const x=1020+j*236;
   pavement(c,x,74,216,50,"#77828b","#566574");
   for(let i=0;i<7;i++){
    fill(c,x+4+i*30,78,2,36,"#f6eac9");
    if((i+j)%4!==1)drawCar(c,x+19+i*30,96,["#eec347","#c74845","#4088af","#e2f2f2"][(i+2*j)%4],28,Math.PI/2);
   }
  }
 }
 if(b.terminal>=6){
  const level=b.terminal;
  for(const side of [-1,1]){
   const width=28+(level-6)*4,x=side<0?440:808-width;
   glassHall(c,x,202,width,72,2,"#168d9f");
   fill(c,x+4,206,width-8,8,"#438394");
  }
 }
 if(b.run>=4){
  for(const x of [21,1497]){
   fill(c,x-7,374,31,16,"#868e8e");fill(c,x-4,376,25,5,"#e7e3ba");
   fill(c,x,58,17,319,"#8e9995");fill(c,x+7,58,3,319,"#f6e7a8");
   for(let y=80;y<360;y+=32){fill(c,x-3,y,5,5,"#fff1ad");fill(c,x+15,y,5,5,"#fff1ad")}
  }
 }
}

function partnerStand(b,v){
 const k=campus(b),left=-k.edge+60+(v.kind==="cargo"?k.w/2:0),unit=(k.w/2-120)/12;
 return {x:left+(v.stand+v.units/2)*unit,y:1300,angle:0,size:Math.min(166,unit*v.units-10)};
}
function partnerDistrict(c,b,k){
 if(k.h<1500)return;
 for(const kind of ["passenger","cargo"]){
  const level=b[kind==="cargo"?"cargohub":"passengerhub"]||0;if(!level)continue;
  const left=-k.edge+60+(kind==="cargo"?k.w/2:0),w=k.w/2-120,unit=w/12;
  pavement(c,left,1220,w,170,"#9398a1","#737783");
  const outer=kind==="cargo"?1536+k.edge-86:86-k.edge; pavement(c,outer-19,980,38,256,"#9398a1","#737783");line(c,outer,980,outer,1236,"#f2cb56",4);
  line(c,left+10,1236,left+w-10,1236,"#f2cb56",4);
  for(let i=0;i<level*3;i++){const x=left+i*unit;c.strokeStyle="#f9df87";c.lineWidth=3;c.strokeRect(x+3,1260,unit-6,94);line(c,x+unit/2,1236,x+unit/2,1260,"#e9c455",2)}
  label(c,kind==="cargo"?"CARGO PARTNER GATES":"PASSENGER PARTNER GATES",left+w/2,1374,"");
 }
 const ids=["hotel","mall","premium","logistics"],names=["HOTEL","RETAIL","PREMIUM","LOGISTICS"],colors=["#4090ae","#b77753","#597eb1","#557f68"];
 for(let i=0;i<ids.length;i++){const l=b[ids[i]]||0;const x=-k.edge+100+i*(k.w-200)/4,w=(k.w-200)/4-35;
  if(!l){c.strokeStyle="#f0f5c8";c.lineWidth=3;c.strokeRect(x,1440,w,95);label(c,names[i]+" +",x+w/2,1487,"empty");continue}
  pavement(c,x-10,1432,w+20,115,"#9b9d9e","#80838a");
  if(i===3)shed(c,x,1440,w,82,colors[i]);else glassHall(c,x,1440,w,68+7*l,l,colors[i]);
  label(c,names[i]+" "+l,x+w/2,1535,"");
 }
}
function renderPartner(v,t,b){
 const stand=partnerStand(b,v),elapsed=t-v.arrival,left=v.due-t;
 const k=campus(b),outer=v.kind==="cargo"?1536+k.edge-86:86-k.edge,far=v.kind==="cargo"?-k.edge:1536+k.edge;
 const nodes=[[stand.x,stand.y],[stand.x,1236],[outer,1236],[outer,929],[far,929],[far,820,110]];
 let q=elapsed<VISIT_TAXI_MS?pointAlong([...nodes].reverse(),elapsed/VISIT_TAXI_MS):left<VISIT_TAXI_MS?pointAlong(nodes,1-left/VISIT_TAXI_MS):{...stand,parked:true,alt:0};
 return {...q,p:v,m:visitorModel(v),guest:true,size:stand.size};
}
