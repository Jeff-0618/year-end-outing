/* Aden • open studio. Classic script, no assets, globals other than ADEN_LOBBY, timers or sockets at load. */
(() => {
'use strict';
const W=1280, H=720, TAU=2*Math.PI, K=.55, UP=Math.sqrt(1-K*K);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), num=i=>String(i+1).padStart(2,'0');
const ink='#211935', cream='#fff5d5', gold='#ffcf46';
const font='Arial Black, Microsoft YaHei, sans-serif';
function layer(w,h){
  const c=document.createElement('canvas'); c.width=w; c.height=h; return c.getContext('2d');
}
function poly(c,pts,fill,stroke,width=1){
  c.beginPath(); for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]); c.closePath();
  if(fill){c.fillStyle=fill;c.fill()} if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function box(c,x,y,w,h,r,fill,stroke,lw=1){
  c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
}
function oval(c,x,y,w,h,fill,stroke,lw=1){
  c.beginPath(); c.ellipse(x,y,w,h,0,0,TAU);if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
}
function label(c,s,x,y,size,color,style='900'){
  c.textAlign='center';c.textBaseline='middle';c.font=style+' '+size+'px '+font;c.fillStyle=color;c.fillText(s,x,y);
}
function grad(c,y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h); colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
}
function glow(c,x,y,w,h,col){
  c.save();c.translate(x,y);c.scale(w,h);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function sparkle(c,x,y,r,col){
  poly(c,[x,y-r,x+r*.25,y-r*.26,x+r*.82,y,x+r*.25,y+r*.26,x,y+r,x-r*.25,y+r*.26,x-r*.82,y,x-r*.25,y-r*.26],col)
}
function line(c,x,y,X,Y,color,lw=1){
  c.strokeStyle=color;c.lineWidth=lw;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
function shade(s,b){
  const code=parseInt(s.slice(1),16);
  return 'rgb('+[16,8,0].map(i=>clamp(Math.round((code>>i&255)*b+(b>1?(b-1)*50:0)),0,255)).join(',')+')'
}
// The deck is the ground plane. Positions use world X and Z, never screen-space Y.
function widthAt(z){return 535-Math.max(0,Math.abs(z)-235)*.84}
function deckPath(c,d=0){
  c.beginPath();
  for(const [x,z] of [[-1,-373],[1,-373],[1,-235],[1,235],[1,373],[-1,373],[-1,235],[-1,-235]]){
    c.lineTo(640+widthAt(z)*x,398+z*K+d)
  }
  c.closePath()
}
function setPiece(){
  const c=layer(W,H);let n=7309;
  const rnd=()=>((n=n*16807%2147483647)/2147483647);
  c.fillStyle=grad(c,0,570,'#302354','#844b8c','#fa8980','#2d2857','#181735');c.fillRect(0,0,W,H);
  glow(c,640,126,630,260,'#ffac6faa');
  for(let i=0;i<78;i++)sparkle(c,rnd()*W,rnd()*190,rnd()*3+1,'#fff2c5aa');
  // A sunset skyline and a row of dark, angular rooftops.
  for(let j=0;j<2;j++){
    let x=-20;
    while(x<W){
      const w=rnd()*60+27,y=110+rnd()*88+j*38;
      box(c,x,y,w,315,0,j?'#463466':'#875078');
      if(rnd()>.58)box(c,x+9,y-12,10,14,1,'#573566');
      for(let k=x+7;k<x+w-6;k+=12)for(let t=y+9;t<260;t+=14)
        if(rnd()>.66)box(c,k,t,6,5,1,j?'#ffb975b5':'#ffbe8259');
      x+=w+2
    }
  }
  glow(c,640,435,835,350,'#734c9e');
  // An extruded octagonal island with glowing edge trim.
  function base(d,fill,stroke,lw){deckPath(c,d);c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=lw;c.lineJoin='round';c.stroke()}
  base(39,'#211b43','#13132c',22);base(31,'#393464','#64519a',15);
  base(16,'#322755','#201939',12);base(8,'#453758','#fba351',9);
  base(0,grad(c,194,425,'#514376','#76629a','#675287'),'#ffc982',5);
  c.save();deckPath(c);c.clip();
  const colors=['#352d6517','#feffff06','#fff5ec0a','#3023520a'];
  for(let i=-9;i<9;i++)for(let j=-6;j<6;j++){
    const x=640+i*68,y=398+j*37.4;
    box(c,x+1,y+1,66,35.4,3,colors[Math.floor(rnd()*4)],'#e6cfff0f')
  }
  glow(c,650,413,520,295,'#cfa8dd66');glow(c,170,300,340,240,'#ffa26575');glow(c,1122,315,337,256,'#66e5e561');
  c.save();c.translate(640,398);c.scale(.955,.905);c.translate(-640,-398);
  deckPath(c);c.strokeStyle='#ffedd193';c.lineWidth=2;c.stroke();c.restore();
  for(let i=0;i<2;i++){
    const x=145+i*990;
    for(let j=0;j<8;j++)line(c,x-4,292+j*29,x+4,284+j*29,'#ffedc970',5)
  }
  // Silk-screened orbital rings, not a HUD.
  c.save();c.translate(640,398);c.scale(1,K);
  oval(c,0,0,217,217,'#4131681c','#ffefd666',3);
  oval(c,0,0,201,201,null,'#ffefd63a',2);
  c.setLineDash([4,11]);oval(c,0,0,233,233,null,'#ffe7bc88',5);c.setLineDash([]);
  for(let i=0;i<4;i++){c.rotate(TAU/4);poly(c,[-10,-255,0,-242,10,-255],'#fff1cc9e')}
  sparkle(c,0,0,104,'#fff0c051');sparkle(c,70,-57,30,'#fff0c061');sparkle(c,-68,55,24,'#fff0c061');c.restore();
  for(let i=0;i<4;i++)for(const side of [-1,1]){
    const x=640+side*(298+15*i);poly(c,[x,389,x+side*8,398,x,407,x+side*5,407,x+side*13,398,x+side*5,389],'#fff3d82e')
  }
  c.restore();
  for(let i=0;i<16;i++){const x=250+i*52;box(c,x,622,13,6,3,'#fff2b4');glow(c,x+6,625,22,12,'#ffba5885')}
  // Matching studio wings with truss, monitor speakers and low-poly plants.
  for(let side=0;side<2;side++){
    c.save();if(side){c.translate(W,0);c.scale(-1,1)}
    const tint=side?'#89f6e5':'#ffc675';
    for(const x of [69,108])line(c,x,62,x,295,'#211b40',9);
    for(let i=0;i<6;i++){
      const y=73+i*34;line(c,69,y,108,y+34,'#3f3562',6);line(c,108,y,69,y+34,'#30294e',5)
    }
    for(let j=0;j<6;j++){
      const x=175+44*j, y=208-j*1.9;
      box(c,x,y-17,34,17,4,ink);box(c,x+3,y-15,27,8,3,tint);glow(c,x+16,y-13,42,28,tint+'80')
    }
    c.save();c.translate(98,105);c.rotate(-.97);
    box(c,-22,-29,44,48,9,ink);box(c,-16,-25,30,18,4,'#625378');
    box(c,-28,9,56,16,5,'#1c1935');box(c,-23,19,46,7,4,tint);c.restore();
    c.save();c.globalCompositeOperation='lighter';
    poly(c,[105,134,132,101,545,288,227,367],grad(c,105,260,tint+'73',tint+'00'));glow(c,121,119,70,65,tint+'aa');c.restore();
    for(let j=0;j<2;j++){
      const x=10+j*68,y=223-j*43;
      poly(c,[x,y,x+60,y-7,x+80,y+6,x+20,y+14],'#67517c');
      poly(c,[x,y,x+20,y+14,x+20,y+109,x,y+92],'#261f44');
      poly(c,[x+20,y+14,x+80,y+6,x+80,y+101,x+20,y+109],'#332853',ink,3);
      for(let k=0;k<2;k++){
        const cy=y+33+k*44,r=13+k*7;
        oval(c,x+50,cy,r,r,'#1b1837','#6b5a88',2);oval(c,x+50,cy,r*.54,r*.54,'#45385d',tint,2);
        glow(c,x+50,cy,r,r,tint+'44')
      }
    }
    for(const [x,y,s] of [[31,488,.85],[80,574,1.15],[168,624,.76]]){
      c.save();c.translate(x,y);c.scale(s,s);
      for(let j=-3;j<=3;j++){
        const vx=j*22,vy=-60-rnd()*65;
        poly(c,[0,0,vx-18,vy*.6,vx,vy,vx+17,vy*.55],j%2?'#20596b':'#277478');
        poly(c,[0,0,vx,vy,vx+17,vy*.55],j%2?'#39998c':'#65ba9e')
      }
      poly(c,[-40,-20,40,-20,31,29,-31,29],'#39294b');poly(c,[-40,-20,1,-20,1,29,-31,29],'#6b4764');box(c,-44,-25,88,13,3,'#e18c69');c.restore()
    }
    // Festoon cable.
    c.beginPath();
    for(let i=0;i<=480;i++){let t=i/480;c.lineTo(i,18+32*t+72*Math.sin(t*Math.PI))}c.strokeStyle='#2a203e';c.lineWidth=3;c.stroke();
    for(let i=0;i<10;i++){
      const x=20+46*i,t=x/480,y=18+32*t+72*Math.sin(t*Math.PI);
      box(c,x-3,y,6,10,2,ink);glow(c,x,y+13,20,20,'#ffac62af');oval(c,x,y+13,5,7,i%3?'#fff1a5':'#ff9873')
    }
    c.restore()
  }
  // Marquee and feet cast onto the stage.
  glow(c,640,194,250,34,'#211436ce');
  for(const x of [501,762]){box(c,x,144,20,53,4,ink);box(c,x+4,144,6,50,1,'#886084')}
  c.save();c.translate(640,109);c.rotate(-.033);
  glow(c,0,0,280,140,'#ff9d7280');
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const len=88-i*15;box(c,side<0?-160-len:160,-22+i*20,len,11,5,['#ff9362','#ffcc61','#7bdbc9'][i],ink,3)
  }
  box(c,-186,-49,372,113,28,'#532440',ink,7);box(c,-186,-52,372,103,26,'#f97251',ink,6);
  box(c,-178,-44,356,87,20,grad(c,-44,90,'#bc444e','#e35849'),'#ffbf71',3);
  for(const k of [-1,1])for(let j=-1;j<2;j++)oval(c,k*164,j*22,3.7,3.7,'#ffe99a');
  c.save();c.transform(1,0,-.08,1,0,0);
  label(c,'ADEN',-48,7,65,'#812c48');label(c,'ADEN',-48,1,65,cream);
  box(c,59,-27,86,57,11,ink);box(c,59,-31,86,56,10,gold);label(c,'TV',102,0,40,ink);
  c.restore();c.restore();
  return c.canvas
}

// Orthographic, flat-lit meshes. Each ring is [height, x radius, z radius].
// All convex rings are projected from world space and back faces are culled.
function mesh(c,rings,color,yaw,count=10,cx=0,cz=0){
  const d=TAU/count;
  function point(i,j){
    const [h,rx,rz=rx]=rings[j],a=(i-.5)*d+yaw;
    return [cx+Math.sin(a)*rx, K*(cz+Math.cos(a)*rz)-UP*h]
  }
  c.lineJoin='round';
  for(let j=1;j<rings.length;j++){
    const dy=rings[j][0]-rings[j-1][0], dr=rings[j-1][1]-rings[j][1], slope=Math.atan2(dr,dy);
    for(let i=0;i<count;i++){
      const a=i*d+yaw, A=point(i,j-1),B=point(i+1,j-1),C=point(i+1,j),D=point(i,j);
      if((B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])>=0)continue;
      const light=(-.62*Math.sin(a)+.2*Math.cos(a))*Math.cos(slope)+.85*Math.sin(slope);
      const s=shade(color,.81+.39*light);
      poly(c,[...A,...B,...C,...D],s,s,.75)
    }
  }
  let p=[];for(let i=0;i<count;i++)p.push(...point(i,rings.length-1));
  const top=shade(color,1.14);poly(c,p,top,top,.65)
}
function model(color,dir,style){
  const c=layer(110,135);c.translate(55,113);
  const a=dir*TAU/24,s=Math.sin(a),f=Math.cos(a),r=style%5;
  // Enamel bell, scarf, articulated brass neck, frosted lamp and a switch.
  mesh(c,[[9,14],[12,18],[25,15],[31,10]],color,a);
  mesh(c,[[24,16],[28,17],[31,14]],'#fff2c9',a);
  mesh(c,[[30,7],[42,7]],'#bf7952',a,8);
  if(f>0){oval(c,s*14,K*f*14-16,4,4,ink);oval(c,s*14,K*f*14-17,2,2,cream)}
  mesh(c,[[36,20],[40,26],[58,26],[63,21]],'#ffdfa3',a,12);
  mesh(c,[[40,19,26],[44,25,27],[54,25,27],[58,20,26]],'#28233b',a,12);
  for(const i of [-1,1]){
    const t=a+i*.32;
    if(Math.cos(t)<.07)continue;
    const x=Math.sin(t)*26.4,y=K*Math.cos(t)*27-UP*48,w=Math.cos(t)*3.6;
    box(c,x-w,y-5,w*2,10,Math.min(w,4),'#fff4ba');glow(c,x,y,9,11,'#fff3b644')
  }
  const br=[30,28,31,30,27][r],tip=[17,11,16,21,13][r],h=[77,81,75,73,79][r];
  mesh(c,[[57,br],[60,br+1],[62,br]],'#fff5cd',a,12);
  mesh(c,[[61,br],[65,br-1],[h,tip],[h+2,tip-4]],color,a,12);
  mesh(c,[[h+2,5],[h+6,5]],'#85516a',a,8);
  if(r===1||r===4){
    line(c,0,-UP*(h+5),6,-UP*(h+15),ink,3);oval(c,6,-UP*(h+15),5,5,gold)
  }else mesh(c,[[h+5,6],[h+10,4]],'#ffbf4e',a,8);
  return c.canvas
}
function prism(c,x,y,ang,scale){
  c.save(); c.translate(x,y);c.scale(scale,scale);
  mesh(c,[[0,28],[5,33],[36,33],[40,29]],'#ec8357',ang,6);
  mesh(c,[[29,34],[34,34]],'#ffde83',ang,6);
  mesh(c,[[40,28],[45,28]],'#ffc059',ang,6);
  c.translate(0,-38);c.scale(1,K);c.rotate(ang);sparkle(c,0,0,22,'#fff7c3');c.restore()
}
function paintPlayer(c,p,t,cache,scale){
  const x=640+p.x,y=398+p.z*K-p.h*UP;
  const dir=(Math.round(p.angle/TAU*24)+24)%24,key=p.color+'-'+dir+'-'+p.seat%5;
  let head=cache.get(key);if(!head){
    head=model(p.color,dir,p.seat);
    if(cache.size>=640)cache.delete(cache.keys().next().value);
    cache.set(key,head)
  }
  const f=Math.cos(p.angle),s=Math.sin(p.angle),step=Math.sin(p.phase)*p.gait;
  const squash=1-(p.pre>0?.16:p.land*.16)+Math.min(.09,p.h*.002);
  c.save();c.translate(x,y);c.scale(scale,scale);
  const lean=clamp(p.vx*.00038,-.13,.13)+p.tilt*.17;
  for(let side of [-1,1]){
    const walk=step*side*11,tx=f*side*10+s*walk,ty=K*(-s*side*10+f*walk)-Math.max(0,walk)*.44-p.h*.05;
    line(c,tx*.7,-16,tx,ty-4,ink,6);
    oval(c,tx,ty-2,9,5.5,ink);oval(c,tx,ty-5,8.5,5,cream);
  }
  c.translate(0,-Math.abs(step)*3);c.rotate(lean);c.scale(1+(1-squash)*.44,squash);
  const hand=side=>{
    const z=6-step*side*8+p.shove*29,tx=f*side*20+s*z,ty=-15+K*(-s*side*20+f*z)-p.shove*8-Math.min(16,p.h*.4);
    line(c,side*f*13,-15,tx,ty,'#643c4e',5);oval(c,tx,ty,7,7,shade(p.color,.65));oval(c,tx-1,ty-2,6,6,cream);
  };
  hand(s>=0?1:-1);c.drawImage(head,-55,-113);hand(s>=0?-1:1);
  c.restore()
}
function tag(c,p,x,y,active,t){
  const lead=active||p.beacon>0, w=lead?48:36, h=lead?27:21;
  poly(c,[x-7,y+h/2-1,x+7,y+h/2-1,x,y+h/2+6],ink);
  box(c,x-w/2,y-h/2,w,h,9,lead?gold:ink,lead?ink:p.color,2);
  label(c,num(p.seat),x,y+1,lead?18:15,lead?ink:cream);
  if(p.beacon>0)for(let k of [-1,1])sparkle(c,x+k*33,y,6+Math.sin(t*9)*2,gold)
}
function paintHUD(c,count,keys){
  c.save();c.translate(25,21);
  box(c,0,0,187,48,24,'#211831e8','#ffffff44',1);
  oval(c,24,24,6,6,'#83f3c3');label(c,'自由活动',78,24,19,cream,'700');
  line(c,130,14,130,34,'#fff5d554',1);label(c,String(count).padStart(2,'0'),157,25,20,gold);
  c.restore();
  if(!keys)return;
  const tips=[['WASD','移动',78],['空格','跳跃',62],['J','碰一下',37],['F','找自己',37]];
  let x=340;
  for(const [key,txt,w] of tips){
    box(c,x,659,w,35,10,'#151425');box(c,x,656,w,34,10,'#40395e','#aaa0ce',1.4);label(c,key,x+w/2,674,17,cream,'bold');
    label(c,txt,x+w+9+txt.length*9,673,18,'#f4e7ff','700');x+=w+txt.length*18+49
  }
}

// Fixed-step motion, including a short jump anticipation, collision impulses and damping.
function create(seat,color,count){
  const i=seat%25,cols=count<=20?5:6;
  const x=count===1?0:(i%cols-(cols-1)/2)*155+(Math.floor(i/cols)%2?38:-38), z=count===1?40:(Math.floor(i/cols)-(Math.ceil(count/cols)-1)/2)*139;
  return {seat,color,x,z,h:0,vx:0,vz:0,vy:0,ax:0,az:0,angle:0,pre:0,land:0,shove:0,cool:0,tilt:0,beacon:0,phase:0,gait:0,age:0,seq:-1,actionId:0,r:27}
}
function move(p,x,z){
  const d=Math.max(1,Math.hypot(x,z));p.ax=x/d;p.az=z/d;p.age=0;
  if(x||z)p.angle=Math.atan2(x,z)
}
function act(p,action){
  if(action==='jump' && !p.pre && !p.h)p.pre=.08;
  if(action==='push' && !p.cool){ p.shove=1;p.cool=.55;p.hit=true }
  if(action==='find')p.beacon=1.25
}
function physics(players,items,sparks,dt){
  const all=players.concat(items);
  function burst(x,z,color,jump){
    for(let i=0;i<7;i++){
      const a=TAU*i/7;
      sparks.push({x,z,h:jump?0:26,vx:Math.sin(a)*134,vz:Math.cos(a)*133,vy:jump?47:109+i*12,color,age:0})
    }
  }
  for(const p of players){
    p.age+=dt;if(p.age>.25){p.ax=0;p.az=0}
    p.land=Math.max(0,p.land-dt*7);p.shove=Math.max(0,p.shove-dt*4.3);p.cool=Math.max(0,p.cool-dt);p.tilt*=.86;p.beacon-=dt;
    if(p.pre>0 && (p.pre=Math.max(0,p.pre-dt))===0)p.vy=565;
    if(p.vy||p.h){
      p.vy-=2550*dt;p.h+=p.vy*dt;
      if(p.h<=0){p.h=0;p.vy=0;p.land=1;burst(p.x,p.z,cream,true)}
    }
    const a=p.h?.09:.16;
    p.vx+=(p.ax*258-p.vx)*a;p.vz+=(p.az*258-p.vz)*a;
    p.gait=Math.min(1,Math.hypot(p.vx,p.vz)/190);p.phase+=dt*15*p.gait;
    if(p.hit){
      p.hit=false;
      for(const q of all){
        if(p===q||Math.abs(p.h-q.h)>41)continue;
        const x=q.x-p.x,z=q.z-p.z,d=Math.hypot(x,z)||1;
        if(d>112||(Math.sin(p.angle)*x+Math.cos(p.angle)*z)<d*.03)continue;
        const power=q.item?410:595;q.vx+=power*x/d;q.vz+=power*z/d;q.tilt=x/d;p.vx-=110*x/d;p.vz-=110*z/d;
        burst((p.x+q.x)/2,(p.z+q.z)/2,gold,false)
      }
    }
  }
  for(const q of items){q.vx*=.944;q.vz*=.944;q.spin+=(q.vx+q.vz)*dt*.007}
  for(const p of all){p.x+=p.vx*dt;p.z+=p.vz*dt}
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
    const p=all[i],q=all[j],x=q.x-p.x,z=q.z-p.z,d=Math.hypot(x,z),overlap=p.r+q.r-d;
    if(overlap<=0||Math.abs(p.h-q.h)>43)continue;
    const nx=d?x/d:1,nz=d?z/d:0;
    const impulse=Math.min(230,Math.max(0,((p.vx-q.vx)*nx+(p.vz-q.vz)*nz)*.62));
    p.x-=nx*overlap*.5;p.z-=nz*overlap*.5;q.x+=nx*overlap*.5;q.z+=nz*overlap*.5;
    p.vx-=nx*impulse;p.vz-=nz*impulse;q.vx+=nx*impulse;q.vz+=nz*impulse
  }
  for(const p of all){
    const z=clamp(p.z,-331,331);if(z!==p.z)p.vz*=-.3;p.z=z;
    const w=widthAt(z)-46,x=clamp(p.x,-w,w);if(x!==p.x)p.vx*=-.3;p.x=x
  }
  for(let i=sparks.length-1;i>=0;i--){
    const p=sparks[i];p.age+=dt;p.vy-=400*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.h+=p.vy*dt;
    if(p.age>.39)sparks.splice(i,1)
  }
}
let current;
function dispose(){if(current)current()}
function mount(container,bus,options={}){
  dispose();
  const initial=bus.read();if(!initial.allowed)return;
  const id=initial.mountId,abort=new AbortController(), signal=abort.signal;
  const c=layer(W,H),bg=setPiece(),cache=new Map(),canvas=c.canvas;
  canvas.style.cssText='width:100%;height:100%;display:block;touch-action:none';
  canvas.setAttribute('aria-label','Aden 电视台自由活动大厅');
  container.appendChild(canvas);
  let players=[],items=[],sparks=[],done=false,request=0,previous=0,acc=0,t=0,off,close;
  const keys=new Set();let pointer=null,local=false;
  function stop(){
    if(done)return;
    done=true; cancelAnimationFrame(request);abort.abort();keys.clear();cache.clear();
    canvas.remove();canvas.width=bg.width=0;
    if(current===stop)current=null;
    try{off?.()}finally{try{close?.()}finally{options.onExit?.()}}
  }
  current=stop;
  function sync(s){
    if(done)return;
    if(!s.allowed||s.mountId!==id||s.step!==initial.step||s.epoch!==initial.epoch||s.paused||!s.owner||!s.link){stop();return}
    const seats=s.seats.filter(p=>p.here).slice(0,25);
    players=seats.map(o=>{
      const color=/^#[a-f\d]{6}$/i.test(o.color)?o.color:gold;
      const p=players.find(p=>p.seat===o.seat)||create(o.seat,color,seats.length);
      p.color=color;return p
    });
    if(players.length>4)items=[];
    else if(!items.length)items=[[-269,-99],[262,36],[-165,211]].map(([x,z],i)=>({x,z,spin:.18+i*.72,r:32,h:0,vx:0,vz:0,item:true}))
  }
  function input(m){
    if(done||m.mountId!==id||!Number.isSafeInteger(m.seq)||!Number.isFinite(m.x)||!Number.isFinite(m.z))return false;
    const p=players.find(p=>p.seat===m.seat);
    if(!p||m.seq<=p.seq)return false;
    p.seq=m.seq;
    if(p!==players[0]||!local)move(p,clamp(m.x,-1,1),clamp(m.z,-1,1));
    if(Number.isSafeInteger(m.actionId)&&m.actionId>p.actionId){p.actionId=m.actionId;act(p,m.action)}
    return true
  }
  function on(el,name,fn){el.addEventListener(name,fn,{signal})}
  function controls(){
    const actions={Space:'jump',KeyJ:'push',KeyF:'find'},arrows=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS'];
    on(window,'keydown',e=>{
      if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.altKey||e.ctrlKey||e.metaKey)return;
      if(!actions[e.code]&&!arrows.includes(e.code))return;
      if(e.code==='Space'&&e.target.tagName==='BUTTON')return;
      e.preventDefault();keys.add(e.code);if(!e.repeat&&players[0]&&actions[e.code])act(players[0],actions[e.code])
    });
    on(window,'keyup',e=>keys.delete(e.code));
    on(window,'blur',()=>{keys.clear();pointer=null});
    function aim(e){const b=canvas.getBoundingClientRect();pointer=[(e.clientX-b.left)*W/b.width-640,((e.clientY-b.top)*H/b.height-398)/K]}
    on(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);aim(e)});
    on(canvas,'pointermove',e=>{if(pointer)aim(e)});
    for(const type of ['pointercancel','pointerup','lostpointercapture'])on(canvas,type,()=>{pointer=null});
    on(canvas,'dblclick',()=>{if(players[0])act(players[0],'jump')})
  }
  function drive(){
    const p=players[0];if(!p)return;
    const key=(k,a)=>Number(keys.has('Key'+k)||keys.has('Arrow'+a));
    let x=key('D','Right')-key('A','Left'),z=key('S','Down')-key('W','Up');
    if(pointer){x=pointer[0]-p.x;z=pointer[1]-p.z;if(Math.hypot(x,z)<10)x=z=0}
    if(x||z||local)move(p,x,z);
    local=!!(x||z)
  }
  function draw(){
    c.drawImage(bg,0,0);c.lineCap='round';
    const scale=players.length<=4?1.14:.87,all=players.concat(items).sort((a,b)=>a.z-b.z);
    for(const p of all){
      const x=640+p.x,y=398+p.z*K;
      oval(c,x+6,y+3,36*scale,15*scale,'#23173a33');oval(c,x+2,y,27*scale,10*scale,'#20183c69');
      if(p.item)continue;
      if((p===players[0]&&options.keys)||p.beacon>0){
        const life=p.beacon>0?1-p.beacon/1.25:0,r=37*scale+life*47+Math.sin(4*t)*1.5;
        oval(c,x,y,r,r*K,'#ffcf4617',gold,3)
      }
      if(p.shove>0){
        c.save();c.translate(x,y-p.h*UP-8);c.scale(1,K);c.beginPath();
        const start=Math.PI/2-p.angle;c.arc(0,0,38+(1-p.shove)*54,start-.88,start+.88);
        c.strokeStyle='#fff3bc';c.lineWidth=p.shove*8;c.stroke();c.restore()
      }
    }
    for(const p of all){
      if(p.item)prism(c,640+p.x,398+p.z*K,p.spin,1);
      else paintPlayer(c,p,t,cache,scale)
    }
    for(const a of sparks) sparkle(c,640+a.x,398+a.z*K-a.h,7*(1-a.age/.4),a.color);
    // Seat chips sidestep a neighbour's face. Connect moved labels back to the cap.
    const labels=[], heads=players.map(p=>({p,x:640+p.x,y:398+p.z*K-p.h*UP-52*scale}));
    for(const h of heads){
      const p=h.p, top=h.y-49*scale, sign=p.seat%2?-1:1;
      let x=h.x,y=top;
      for(const [dx,dy] of [[0,0],[45,15],[-45,15],[50,43],[-50,43],[0,-27],[58,-15],[-58,-15],[0,-55]]){
        const a=h.x+dx*sign,b=top+dy;
        if(b<16||heads.some(q=>Math.abs(a-q.x)<43&&Math.abs(b-q.y)<36)||labels.some(q=>Math.abs(a-q.x)<45&&Math.abs(b-q.y)<26))continue;
        x=a;y=b;break
      }
      y=Math.max(18,y);labels.push({x,y,p});
      if(x!==h.x||y!==top)line(c,x,y,h.x,h.y-26*scale,ink,2)
    }
    for(const {x,y,p} of labels)tag(c,p,x,y,options.keys&&p===players[0],t);
    paintHUD(c,players.length,options.keys)
  }
  function tick(ms){
    if(done)return;
    const elapsed=previous?ms-previous:0;previous=ms;
    if(elapsed>250)for(const p of players)move(p,0,0);
    acc+=Math.min(.1,elapsed/1000);
    const stepped=acc>=1/60;
    while(acc>=1/60){t+=1/60;acc-=1/60;if(options.keys)drive();physics(players,items,sparks,1/60)}
    draw();options.frame?.(elapsed,players,items,stepped);
    if(!done)request=requestAnimationFrame(tick)
  }
  try{
    sync(initial);off=bus.on(sync);if(options.keys)controls();
    on(window,'pagehide',stop);on(document,'visibilitychange',()=>{if(document.hidden)stop()});
    close=options.open?.(id,input,stop);
    request=requestAnimationFrame(tick);
  }catch(e){stop();throw e}
}
window.ADEN_LOBBY=Object.freeze({mount,dispose});
})();
