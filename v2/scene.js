"use strict";
// Classic supplies drawing primitives and sprite atlases only.
function visitorCapacity(b){return b.tower?1:0}
const plots={
 terminal:{x:430,y:85,w:372,h:200,name:"TERMINAL"},
 hangar:{x:1020,y:85,w:295,h:200,name:"HANGAR"},
 tower:{x:821,y:50,w:164,h:235,name:"TOWER"},
 ground:{x:93,y:137,w:300,h:144,name:"GROUND CREW"},
 fuel:{x:1300,y:320,w:195,h:123,name:"FUEL"},
 cafe:{x:36,y:335,w:188,h:108,name:"CAFÉ"},
 apron:{x:420,y:309,w:696,h:132,name:"APRON"},
 run:{x:195,y:523,w:1146,h:84,name:"GRASS STRIP"}
};
function terrain(c,f,g){
 const b=f.b,cl={season:"summer"},r=runwayGeometry(b);
 backScene(c,cl);
 fence(c,72,61,540);fence(c,700,61,1450);fence(c,68,670,1460);
 pavement(c,575,0,92,175,"#787e85","#414b55");
 for(let y=0;y<150;y+=30)fill(c,619,y,4,17,"#fff4d5");
 pavement(c,445,88,354,104,"#899199","#5f6a73");
 for(let x=460;x<790;x+=44)fill(c,x,92,3,51,"#fff4d5");
 drawCar(c,482,115,g.color,32,Math.PI/2);
 drawCar(c,744,115,"#ffc65e",32,Math.PI/2);
 if(f===g.fields[0]){
  const floors=Math.min(3,g.hq);
  glassHall(c,1328,275-52*floors,128,52*floors,floors,g.color);
  if(g.hqEnd)crane(c,{x:1328,y:110,w:128,h:165});
  label(c,"HQ · L"+g.hq,1392,274);
 }else if(municipal(f)){glassHall(c,1328,165,128,110,2,g.color);label(c,"MUNI · "+f.code,1392,274)}else{shed(c,1328,180,128,95,g.color);label(c,"SITE OFFICE",1392,274)}
 if(b.run){
  c.save();c.beginPath();c.rect(0,b.apron?287:495,1536,350);c.clip();drawAirfield(c,b,cl);c.restore();
  if(b.run===1){
   for(let i=0;i<24;i++)fill(c,r.left+i*(r.right-r.left)/24,r.top,(r.right-r.left)/24+1,r.bottom-r.top,i%2?"#699343":"#719d4a");
   for(let x=r.left+155;x<r.right-140;x+=92)fill(c,x,r.foot-3,48,6,"#fff4d9");
   c.save();c.fillStyle="#fffce7";c.font="bold 41px monospace";c.fillText("09",r.left+35,r.foot+14);c.fillText("27",r.right-85,r.foot+14);c.restore();
  }
 }else if(b.apron){
  c.save();c.beginPath();c.rect(0,287,1536,186);c.clip();drawAirfield(c,b,cl);c.restore();
 }
 for(const [k,p] of Object.entries(plots)){
  const job=f.job?.k===k?f.job:null;
  if(!b[k]){
   c.save();c.setLineDash([14,8]);rectangle(c,p.x,p.y,p.w,p.h,7,job?"#80512a80":"#20492f42",job?"#ffda7d":"#fffbd5",4);c.restore();
   const x=p.x+p.w/2,y=p.y+p.h/2;
   c.save();c.textAlign="center";c.font="bold 25px monospace";const title=(job?"◷ ":"+ ")+p.name;
   const w=c.measureText(title).width+22;
   rectangle(c,x-w/2,y-20,w,40,6,"#123c39dd");c.fillStyle="#fff9db";c.fillText(title,x,y+8);c.restore();
  }else if(k!=="run"&&k!=="apron")drawStructure(c,k,p,b[k],null,cl);
  if(job)crane(c,p);
 }
}
function trafficFrame(c,f,g,t,night){
 const b=f.b,r=runwayGeometry(b);
 if(b.apron)serviceVehicle(c,apronGeometry(b).left+60+t%32000/32000*550,448,"bags");
 function movement(p,pos,elapsed,left,guest){
  const q=elapsed<11500?pointAlong(routeNodes(r,pos,!guest,b),elapsed/11500):
   left<11500?pointAlong(routeNodes(r,pos,guest,b),1-left/11500):guest||!p.flight?{...pos,angle:0,alt:0,parked:true}:null;
  if(q)drawActor(c,{...q,p,m:{...modelBy[p.model],color:guest?"#f39641":g.color},size:pos.size,guest},r);
 }
 f.planes.forEach((p,i)=>movement(p,ownedStand(b,i),p.flight?t-p.flight.start:Infinity,p.flight?p.flight.end-t:Infinity,false));
 if(b.fuel)serviceVehicle(c,1140-t%40000/40000*440,299,"fuel",-1);
 if(b.tower)movement({model:visitorType(f,t)},guestStand(b,0),t%180000,180000-t%180000,true);
 if(night){
  fill(c,0,0,1536,720,"#081b4859");
  if(b.run)lightsAlong(c,r,true);
  for(const [k,p] of Object.entries(plots))if(b[k]&&!["run","apron"].includes(k)){
   for(const u of [.4,.6]){ellipse(c,p.x+p.w*u,p.y+p.h-28,13,9,"#ffd17355");ellipse(c,p.x+p.w*u,p.y+p.h-28,4,4,"#fff1ac")}
  }
 }
}
function animate(canvas,getGame){
 const bg=document.createElement("canvas");bg.width=1536;bg.height=720;
 const c=canvas.getContext("2d"),pen=bg.getContext("2d");
 let key="",last=-1,minute=-1,dark=false;
 loadOverheadArt();
 function frame(ts){
  requestAnimationFrame(frame);if(ts-last<52)return;last=ts;
  const g=getGame(),f=field(g),t=Date.now(),id=[ART.revision,g.hq,g.hqEnd,g.fields[0].code,f.code,g.color,JSON.stringify(f.b),f.job?.k].join("/");
  if(id!==key){terrain(pen,f,g);key=id}
  if(minute!==Math.floor(t/60000)){
   minute=Math.floor(t/60000);const h=+new Intl.DateTimeFormat("en-US",{timeZone:airportBy[f.code].tz,hour:"numeric",hourCycle:"h23"}).format(t);
   dark=h<6||h>=20;
  }
  c.drawImage(bg,0,0);trafficFrame(c,f,g,t,dark);
 }
 requestAnimationFrame(frame);
}
