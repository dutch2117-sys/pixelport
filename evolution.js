"use strict";
// Design coordinates stay anchored to the original airport as new land opens.
function campus(b){
 const stage=b.run>=7||b.apron>=8||b.regional>=3?2:b.run>=4||b.apron>=4||b.regional>=1?1:0;
 const edge=192*stage;
 return {stage,edge,w:1536+edge*2,h:720+180*stage};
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
 return {x:768+side*(850+col*160),y:130+row*88,angle:side*Math.PI/2,size:77,alt:0,parked:true};
}
function campusGround(c,b,cl,k){
 c.save();c.translate(-k.edge,0);c.scale(k.w/ART_W,k.h/ART_H);backScene(c,cl);c.restore();
 if(!k.stage)return;
 const left=50-k.edge,right=ART_W-left;
 for(const side of [-1,1]){
  const x=side<0?left:ART_W+8,w=k.edge-58;
  pavement(c,x,69,w,574,"#989da4","#6d7180");
  const lane=side<0?x+w-12:x+12;
  line(c,lane,80,lane,625,"#f2ca53",4);
  for(let i=0;i<6*k.stage;i++){
   const p=expansionStand(2*i+(side>0?1:0));
   c.strokeStyle="#ffe193";c.lineWidth=2;c.strokeRect(p.x-41,p.y-40,82,80);line(c,p.x,p.y,lane,p.y,"#f9cf55",2);
  }
  if(k.stage===2){pavement(c,lane-19,610,38,140,"#9499a3","#787c88");line(c,lane,610,lane,750,"#f0c957",4)}
  const turn=side<0?runwayGeometry(b).left:runwayGeometry(b).right;
  pavement(c,Math.min(lane,turn)-12,536,Math.abs(lane-turn)+24,44,"#9296a0","#747686");
  line(c,lane,558,turn,558,"#f4ca58",4);
 }
 pavement(c,left,724,right-left,52,"#939398","#757780");
 for(const xx of [left+36,right-36]){
  pavement(c,xx-20,620,40,k.stage===2?305:132,"#9499a3","#787c88");
  line(c,xx,620,xx,k.stage===2?925:750,"#f0c957",4);
 }
 line(c,left+36,750,right-36,750,"#f0c957",4);
 if(k.stage===1){
  for(let i=0;i<8;i++)shed(c,150+160*i,786,134,64,i%2?"#417097":"#658eaa");
 }else{
  for(let i=0;i<14;i++){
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
function bindMapCamera(canvas){
 const points=new Map(),cam={zoom:1,x:0,y:0,block:false};
 const limit=()=>{cam.x=clamp(cam.x,1-cam.zoom,0);cam.y=clamp(cam.y,1-cam.zoom,0)};
 function point(e){
  const r=canvas.getBoundingClientRect(),fit=typeof getComputedStyle==="function"&&getComputedStyle(canvas).objectFit==="fill",scale=Math.min(r.width/ART_W,r.height/ART_H),w=fit?r.width:scale*ART_W,h=fit?r.height:scale*ART_H;
  return [(e.clientX-r.left-(r.width-w)/2)/w,(e.clientY-r.top-(r.height-h)/2)/h];
 }
 const button=document.getElementById("viewZoom");
 function zoom(f,x,y){
  const z=clamp(f,1,3),ratio=z/cam.zoom;
  cam.x=x-(x-cam.x)*ratio;cam.y=y-(y-cam.y)*ratio;cam.zoom=z;limit();
  if(button)button.textContent=z>1?"Fit":"Zoom";
 }
 if(button)button.onclick=()=>zoom(cam.zoom>1?1:1.75,.5,.5);
 const stats=()=>{const [a,b]=[...points.values()];return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot((b[0]-a[0])*ART_W,(b[1]-a[1])*ART_H)]:[...a,0]};
 let start;
 canvas.addEventListener("pointerdown",e=>{
  if(!points.size){cam.block=false;start=point(e)}else cam.block=true;
  points.set(e.pointerId,point(e));canvas.setPointerCapture?.(e.pointerId);
 });
 canvas.addEventListener("pointermove",e=>{
  if(!points.has(e.pointerId))return;
  const [x,y,d]=stats(),p=point(e);points.set(e.pointerId,p);const [u,v,q]=stats();
  if(Math.hypot(p[0]-start[0],p[1]-start[1])>.013)cam.block=true;
  if(d>0)zoom(cam.zoom*q/d,x,y);cam.x+=u-x;cam.y+=v-y;limit();
 });
 for(const event of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(event,e=>points.delete(e.pointerId));
 canvas.addEventListener("wheel",e=>{e.preventDefault();zoom(cam.zoom*Math.exp(-e.deltaY*.0015),...point(e))},{passive:false});
 cam.local=(e,k)=>{const [u,v]=point(e);return [(u-cam.x)*k.w/cam.zoom-k.edge,(v-cam.y)*k.h/cam.zoom]};
 return cam;
}
function remotePath(b,stand,departing){
 const k=campus(b),left=stand.x<0,dir=left?1:-1;
 const near=left?-20:ART_W+20,outer=left?86-k.edge:ART_W+k.edge-86;
 const g=runwayGeometry(b),y=k.stage===2?929:g.foot;
 const nodes=[[stand.x,stand.y],[near,stand.y],[near,558]];
 if(k.stage===2)nodes.push([near,750],[outer,750],[outer,y]);
 const far=left?ART_W+k.edge:-k.edge;
 if(departing)return [...nodes,[far-dir*220,y],[far+dir*84,y-110,110]];
 return [[far+dir*84,y-110,110],[far-dir*230,y],...nodes.reverse()];
}

// Keep only the current comparison in memory, even on a long-running phone session.
let previewCache={key:"",urls:[]};
function previewPair(b,id){
 const key=JSON.stringify([id,b,ART.revision]);
 if(previewCache.key===key)return previewCache.urls;
 const after={...b,[id]:b[id]+1},whole=["run","apron"].includes(id)||campus(b).stage!==campus(after).stage;
 const urls=[b,after].map(levels=>{
  const c=document.createElement("canvas");c.width=372;c.height=184;
  const g=c.getContext("2d"),k=campus(levels),cl={season:"summer"};
  fill(g,0,0,c.width,c.height,"#1d393e");
  if(whole){
   g.translate(0,5);g.scale(372/k.w,372/k.w);g.translate(k.edge,0);sceneBase(g,levels,cl,false,[]);
  }else{
   const p=FRONT_PLOTS[id],scale=Math.min(348/p.w,164/p.h);
   g.translate(186,92);g.scale(scale,scale);g.translate(-p.x-p.w/2,-p.y-p.h/2);
   backScene(g,cl);drawStructure(g,id,p,levels[id],null,cl);
  }
  return c.toDataURL();
 });
 previewCache={key,urls};return urls;
}
