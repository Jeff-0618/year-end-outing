/* Lantern Lane • painted entirely from geometry. World layers are cached at the final screen size. */
(() => {
'use strict';
const {TEAM,PALETTE,BEAT,WINDOW}=POT2;
const ink='#321e36',ivory='#fff2cf',gold='#ffcd55',hot='#f15a3a',mint='#79f1ae',PI=Math.PI,TAU=2*PI;
const clamp=(x,a,b)=>Math.min(b,Math.max(x,a));
function surface(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')}
function poly(c,col,...pts){
  c.fillStyle=col;c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill()
}
function stroke(c,col,w,...pts){
  c.lineCap='round';c.lineJoin='round';c.lineWidth=w;c.strokeStyle=col;c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke()
}
function pill(c,x,y,w,h,r,col,line,n=2){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();if(line){c.lineWidth=n;c.strokeStyle=line;c.stroke()}
}
function oval(c,x,y,rx,ry,col,angle=0){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);c.fill()
}
function text(c,s,x,y,size,col=ivory,align='center',italic=false){
  c.fillStyle=col;c.font=(italic?'italic ':'')+'900 '+size+'px Arial Black,Microsoft YaHei,sans-serif';
  c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)
}
function grad(c,y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
}
function glow(c,x,y,w,h,col){
  c.save();c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function shade(s,k){
  const n=parseInt(s.slice(1,7),16);
  return 'rgb('+[16,8,0].map(i=>Math.round(clamp((n>>i&255)*k+Math.max(0,k-1)*86,0,255))).join(',')+')'
}
function star(c,x,y,r,col=gold){
  poly(c,col,x,y-r,x+.27*r,y-.29*r,x+.89*r,y,x+.27*r,y+.29*r,x,y+r,x-.27*r,y+.29*r,x-.89*r,y,x-.27*r,y-.29*r)
}
function lantern(c,x,y,s,col='#f54c38'){
  c.save();c.translate(x,y);c.scale(s,s);
  glow(c,0,0,62,68,'#ff98307a');
  stroke(c,'#ef4939',3,0,25,0,42);stroke(c,gold,2,0,25,0,36);
  pill(c,-9,-26,18,53,4,ink);
  oval(c,0,0,20,22,shade(col,.72));oval(c,-2,-2,18,20,col);
  oval(c,0,0,11,21,'#ffb844ae');oval(c,-4,-3,4,17,'#ffed988f');
  for(let j=-1;j<=1;j++)stroke(c,'#ffd87290',1.25,-17,j*10,17,j*10);
  pill(c,-8,-24,16,4,2,gold);pill(c,-8,20,16,4,2,gold);c.restore()
}
function plant(c,x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);oval(c,2,1,44,10,'#18142d65');
  for(let j=-3;j<=3;j++){
    const xx=j*19,h=-105+Math.abs(j)*12;
    poly(c,'#185264',-6,-12,xx-18,h*.63,xx,h,xx+19,h*.6,12,-16);
    poly(c,j%2?'#429082':'#75aa74',0,-24,xx,h,xx+19,h*.6)
  }
  poly(c,'#9d4b4f',-32,-39,32,-39,23,0,-23,0);poly(c,'#cd7453',-32,-39,2,-39,9,0,-23,0);
  pill(c,-36,-43,72,10,4,'#ffaf68');c.restore()
}
function boulevard(){
  const c=surface(1280,720);let a=2131;
  const rand=()=>((a=a*16807%2147483647)/2147483647);
  c.fillStyle=grad(c,0,310,'#111c45','#453365','#a35079','#f7896d');c.fillRect(0,0,1280,720);
  for(let j=0;j<88;j++)star(c,rand()*1280,rand()*223,1+rand()*2.8,'#ffeabda4');
  glow(c,972,93,130,130,'#ffb66e6b');oval(c,972,93,44,44,'#ffd181');oval(c,970,90,41,41,'#fff0ba');
  for(let j=0;j<2;j++){
    for(let i=-40;i<1280;){
      const w=17+rand()*43,y=105+j*53+rand()*118;
      const b=j?'#2b254b':'#594472';
      pill(c,i,y,w,300,0,b);poly(c,j?'#3b3157':'#71507b',i+w*.67,y,i+w,y,i+w,310,i+w*.67,310);
      if(rand()>.7)stroke(c,b,3,i+10,y-21,i+10,y+1);
      for(let k=i+5;k<i+w-9;k+=10)for(let v=y+7;v<295;v+=13)if(rand()>.62)pill(c,k,v,4,7,1,j?'#ffaf616e':'#fbc5857d');
      i+=w+2
    }
  }
  for(const x of [214,271]){
    const y=119;
    stroke(c,'#e6b6d0',3,x,y-50,x,y);
    for(let i=0;i<7;i++){
      const w=i*3.6+8;
      pill(c,x-w,y+24*i,w*2,25,0,'#343665');
      for(let k=0;k<5;k++)pill(c,x-w,y+24*i+5*k,w*2,1.4,0,'#d1bef5a6')
    }
  }
  pill(c,214,179,57,9,1,'#625582');pill(c,214,179,57,2,1,'#e0b4ec');
  c.fillStyle=grad(c,281,440,'#382a49','#523656','#37253f','#191a32');c.fillRect(0,281,1280,440);
  for(let i=0;i<16;i++)for(let j=-1;j<16;j++){
    const x=j*96+(i%2?0:48),y=281+i*31;
    poly(c,['#ff9e7a0b','#170e352d','#ffb9790c'][Math.floor(rand()*3)],x-45,y,x,y-28,x+45,y,x,y+28);
    if(rand()>.85)stroke(c,'#edc5ad36',1,x,y-28,x+30,y-9)
  }
  // Timber river rail, evening reflections and strings of café lights.
  for(let i=0;i<1280;i+=80)pill(c,i,242,12,64,3,'#36253f');
  pill(c,0,247,1280,10,0,'#211c34');pill(c,0,248,1280,2,0,'#cc7364');
  for(let i=0;i<3;i++){
    const start=-130+i*555;
    c.beginPath();
    for(let j=0;j<=560;j++)c.lineTo(start+j,-13+103*Math.sin(PI*j/560));
    c.lineWidth=3;c.strokeStyle='#261d3a';c.stroke();
    for(let k=0;k<17;k++){
      const x=start+k*33,y=-13+103*Math.sin(PI*k*33/560);
      if(k%5===0){stroke(c,ink,2,x,y,x,y+28);lantern(c,x,y+34,.72);continue}
      pill(c,x-2,y,4,9,1,ink);glow(c,x,y+10,18,23,'#ffb73995');oval(c,x,y+11,4,6,'#ffe698')
    }
  }
  for(let i=0;i<2;i++){
    c.save();if(i){c.translate(1280,0);c.scale(-1,1)}
    poly(c,'#201e38',0,0,26,0,54,411,0,505);
    for(let k=0;k<4;k++){const x=18+k*36;stroke(c,'#301e39',3,x,0,x,128+28*k);lantern(c,x,156+28*k,.98-k*.09)}
    for(let k=0;k<4;k++)plant(c,6+k*36,332+k*69,.86+k*.2);
    glow(c,72,603,137,100,'#f6935060');
    for(let j=0;j<3;j++){
      const x=20+j*45,y=619-j*22;
      pill(c,x-13,y-25,30,60,4,'#27182f');pill(c,x-10,y-20,24,48,3,'#ed8546');
      glow(c,x+2,y+5,52,64,'#ffbb4de3');pill(c,x-5,y-16,10,38,5,'#ffec9a')
    }
    c.restore()
  }
  return c.canvas
}
// Curved ceramic eaves, translucent awning, posts with gold lacquer, and an axonometric counter.
function stall(c,col){
  glow(c,0,-29,264,87,'#ff934a8a');oval(c,0,-6,198,20,'#24152db0');
  poly(c,'#6e3636',-158,-207,158,-207,169,-66,-169,-66);
  for(let i=-7;i<=7;i++){
    pill(c,i*20-9,-190,17,107,1,grad(c,-190,107,'#8a4639','#f49c48','#6a2e3c'));
    stroke(c,'#ffcc6959',2,i*20-5,-179,i*20-5,-113)
  }
  for(let j=0;j<3;j++)pill(c,-159,-170+j*25,318,4,0,'#642f39');
  glow(c,0,-120,192,98,'#ffb749ce');
  for(const dir of [-1,1]){
    const x=dir*157;
    pill(c,x-9,-228,18,193,1,'#542837');pill(c,x-7,-218,6,146,2,'#c0643e');
    pill(c,x-9,-188,18,7,1,gold);pill(c,x-9,-128,18,6,1,'#f99f4b');
    stroke(c,ink,3,dir*181,-221,dir*181,-169);lantern(c,dir*181,-153,.93)
  }
  // Slated roof.
  poly(c,'#281e35',-198,-218,-143,-262,143,-262,198,-218,184,-202,-184,-202);
  for(let row=0;row<3;row++){
    const w=139+row*16,y=-270+row*16;
    for(let j=-8;j<8;j++){
      const u=j/8,v=(j+1)/8,z=u*u*9,q=v*v*9;
      poly(c,shade(col,.55+row*.12+(j%2?.09:0)),u*w,y-z,v*w,y-q,v*(w+16),y+19-q,u*(w+16),y+19-z);
      stroke(c,'#ffdaa642',1.8,u*w,y-z,u*(w+16),y+16-z)
    }
  }
  stroke(c,ink,10,-146,-281,-122,-270,122,-270,146,-281);
  stroke(c,'#f2ad57',5,-146,-284,-122,-273,122,-273,146,-284);
  for(let j=-7;j<7;j++){
    pill(c,j*25.3,-216,25.8,25+Math.abs(j%2)*3,[0,0,8,8],j%2?shade(col,.81):shade(col,1.04));
    pill(c,j*25.3+1,-200,23,3,1,'#ffdf9385')
  }
  stroke(c,ink,12,-202,-239,-180,-221,180,-221,202,-239);
  stroke(c,'#ffc46b',4,-202,-243,-180,-225,180,-225,202,-243);
  for(const x of [-198,198]){oval(c,x,-242,7,7,'#ee8839');oval(c,x-2,-244,4,4,'#ffe48c')}
  // Marquee plate.
  pill(c,-135,-256,270,55,14,'#54243a','#301e32',3);
  pill(c,-133,-258,266,51,13,grad(c,-258,51,'#48263e','#24192d'),'#ffbd55',3);
  for(const x of [-120,120])star(c,x,-233,6,gold);
  // Wood block base, its tops and bevels.
  poly(c,'#5e2c38',-177,-67,177,-67,153,-8,-153,-8);
  for(let i=-7;i<=7;i++)pill(c,i*20-9,-61,18,50,0,i%2?'#974437':'#ac553b');
  pill(c,-158,-17,316,10,3,'#3d2434');pill(c,-158,-19,316,3,1,'#df7d42');
  poly(c,'#67353b',-188,-73,188,-73,178,-52,-178,-52);
  poly(c,'#ef9e55',-156,-110,156,-110,188,-73,-188,-73);
  for(let i=0;i<4;i++)stroke(c,'#b35e36ab',1,-153-i*8,-107+i*10,153+i*8,-107+i*10);
  poly(c,'#ffcf76',-188,-73,188,-73,181,-65,-181,-65);
  pill(c,-174,-62,348,4,1,'#c1633c');
  for(const dir of [-1,1])for(let j=0;j<3;j++){
    const x=(110+j*19)*dir;
    pill(c,x-7,-49,14,23,3,'#592f37');pill(c,x-5,-46,10,17,2,shade(col,1.03))
  }
  glow(c,0,-52,122,48,'#ff6c2cce')
}

// Each station has an original animal cook. The five tinted hats match the five tool handles.
function cook(c,j){
  const fur=['#f68d43','#fff2dc','#da8b50','#c3a5dd','#ffce58'][j],col=PALETTE[j];
  oval(c,0,26,26,25,shade(col,.85));pill(c,-16,16,32,30,6,'#fff0ca');
  for(let d of [-1,1]){
    if(!j)poly(c,fur,d*9,-17,d*24,-35,d*26,-5);
    if(j===1)oval(c,d*13,-22,7,19,fur,d*.27);
    if(j===2||j===3){oval(c,d*19,-19,10,10,fur);oval(c,d*19,-19,5,5,shade(fur,.72))}
    if(j===1)oval(c,d*13,-23,3,13,'#ffae9c',d*.27)
  }
  oval(c,0,0,27,23,shade(fur,.78));oval(c,-1,-2,26,22,fur);
  if(j===3)for(const d of [-1,1])oval(c,d*12,-1,10,8,'#87668c',d*.3);
  if(j===0||j===2)oval(c,0,6,14,10,ivory);
  for(const d of [-1,1]){
    oval(c,d*11,-2,3.6,5,ink);oval(c,d*11-1,-4,1.3,1.5,'#ffffef');
    oval(c,d*19,4,4.7,2.9,'#fa7169aa')
  }
  if(j===4)oval(c,0,5,10,5,'#ff7833');
  else{oval(c,0,3,4,3,ink);stroke(c,ink,1.6,-5,7,0,9,5,7)}
  if(j===0)for(let i=-1;i<=1;i++)poly(c,'#ac4a32',i*8-3,-16,i*8+3,-16,i*8,-10);
  if(j===2){
    for(const [x,y,r] of [[-13,-31,11],[13,-32,11],[0,-36,14]])oval(c,x,y,r,r,ivory);
    pill(c,-17,-32,34,13,4,'#fff9e3');
  }else if(j===4){
    poly(c,'#ffe8a3',-17,-15,-13,-37,13,-37,18,-15);
    pill(c,-16,-37,32,8,4,'#e57542')
  }else if(j!==1){
    oval(c,0,-22,19,10,shade(col,1.13));oval(c,-9,-23,5,3,'#ffecaeb0')
  }
  pill(c,-20,-24,40,8,4,col);pill(c,-17,-23,34,2,1,'#ffea9185');
  oval(c,0,-20,6,6,ivory);oval(c,0,-20,3,3,col)
}
function food(c,n,x,y,z=1){
  c.save();c.translate(x,y);c.scale(z,z);
  if(n===0){
    poly(c,'#ea4739',5,3,17,-6,16,8,18,13,6,10);
    oval(c,-2,1,13,10,'#f7693e',-.4);oval(c,0,5,6,5,'#ffe9ab');
    stroke(c,'#ffd98d',2,-8,-7,-5,-1);stroke(c,'#ffd98d',2,-1,-8,1,-3);
    oval(c,-10,2,2,2,ink)
  }else if(n===1){
    pill(c,-6,-2,12,15,5,'#fff0b7');oval(c,0,-4,14,10,'#9b4c34');
    stroke(c,'#ffd599',2,-6,-7,5,-2);stroke(c,'#ffd599',2,-4,-1,4,-8)
  }else{
    c.rotate(.47);pill(c,-11,-14,22,27,7,'#e49627');
    for(let i=0;i<3;i++)for(let k=0;k<4;k++)pill(c,i*6-9,k*6-12,5.2,5.2,1.6,k%2?'#fff179':'#ffdb42');
    poly(c,'#5fbd65',-12,-1,-3,11,5,15,-9,14)
  }
  c.restore()
}
function bowl(c,x,y,z,n){
  c.save();c.translate(x,y);c.scale(z,z);
  oval(c,0,7,19,5,'#7e352e5c');
  oval(c,0,0,20,13,'#d6aa91');oval(c,0,-3,20,12,ivory);oval(c,0,-4,17,7,'#f68534');
  food(c,n,1,-7,.73);stroke(c,'#3589ae',2,-14,4,-6,6,6,6,14,4);c.restore()
}
function pot(c,K,t){
  const active=K.phase==='beat',dt=K.t-K.boil,on=active&&dt>=BEAT, heat=active?K.wants[2][0]+1:1;
  c.save();c.translate(0,-74);
  if(active)glow(c,0,2,90,69,on?'#80ff9eaa':'#ffaf46e8');
  oval(c,1,15,58,16,'#502434b5');
  oval(c,0,14,45,13,ink);oval(c,0,8,44,13,'#ff6827');
  for(let i=0;i<9;i++){
    const x=-35+i*9,h=6+heat*(4+Math.sin(t*10+i*2)*3);
    poly(c,i%2?gold:'#ff7537',x-6,19,x,17-h,x+6,18)
  }
  for(const d of [-1,1]){oval(c,d*55,-14,14,8,'#673248');oval(c,d*55,-16,13,7,'#f7ac46');oval(c,d*56,-16,8,4,'#7d3434')}
  oval(c,0,-10,51,25,'#7a302e');
  poly(c,'#bb4e2b',-54,-19,54,-19,43,4,31,10,-31,10,-44,5);
  poly(c,'#e57634',-44,-16,-16,-18,-6,10,-30,10);
  poly(c,'#ffb044',-46,-16,-41,-13,-27,9,-32,8);
  oval(c,0,-20,55,20,'#fcab4a');oval(c,0,-23,55,20,on?mint:'#ffdb82');
  oval(c,0,-23,49,16,'#b83925');oval(c,0,-21,48,14,'#f4622e');
  for(let i=0;i<11;i++){
    const a=i*2.4+t*.42,r=22+i%4*5;
    oval(c,r*Math.cos(a),-22+.27*r*Math.sin(a),4,2,i%2?'#ffb03c':'#ffe483')
  }
  for(const i of [-1,0,1])food(c,(i+K.wants[0][0]+3)%3,27*i,-23+Math.sin(t*3+i)*2,.73);
  for(const i of [-1,1])oval(c,i*12,-17,6,3,'#66c864',i*.7);
  c.restore()
}
function tools(c,j,K,age,ok,t){
  const pulse=age<5?Math.sin(age*.62):0;
  c.save();c.translate([-138,-76,0,76,138][j],-90);
  if(j===0){
    pill(c,-23,-7,46,20,5,'#8c462f');pill(c,-24,-12,48,20,5,'#d5884b');
    for(let n=0;n<3;n++)food(c,n,-15+n*15,-8+n%2*2,.65)
  }
  if(j===1){
    pill(c,-23,-5,42,17,5,'#914b34');pill(c,-23,-8,42,17,5,'#ffde96');
    food(c,ok?K.wants[0][0]:2,-6,-3,.56);
    c.save();c.translate(-13,-4-14*pulse);c.rotate(.19+Math.sin(t*4)*.1);
    pill(c,-8,-5,29,5,2,'#623637');pill(c,5,-12,18,13,2,'#a3d9d7',ink,1);pill(c,5,-3,18,3,1,ivory);c.restore()
  }
  if(j===2){stroke(c,ink,5,30,-38,41,-15);oval(c,41,-14,8,4,ivory)}
  if(j===3)for(let i=-1;i<=1;i++){
    const y=-12+3*Math.abs(i);
    pill(c,i*14-4,y-11,8,12,2,ink);pill(c,i*14-6,y-7,12,22,3,['#ffc63f','#f64542','#78ad53'][i+1]);
    pill(c,i*14-6,y,12,7,1,ivory)
  }
  if(j===4){
    oval(c,0,3,23,8,'#a75b40');oval(c,0,1,22,7,ivory);
    if(ok)bowl(c,0,-7,.81,K.wants[0][0]);
    else{oval(c,1,-8,14,11,'#f79b24');oval(c,1,-10,12,9,gold);pill(c,-3,-21,8,6,3,ink);oval(c,-4,-14,4,2,ivory)}
  }
  c.restore()
}

const station=[-134,-72,0,72,134];
function service(c,K,t,crew,solo){
  const beat=K.phase==='beat',hotNow=beat&&K.t-K.boil>=BEAT,done=K.phase==='done';
  const ok=j=>K.prep[j]===K.wants[j].length;
  const progress=K.prep.filter((_,i)=>ok(i)).length;
  const team=PALETTE[K.no];
  pill(c,-110,-248,35,32,8,team);text(c,K.no+1,-92,-231,22,'#fff8dc');
  text(c,TEAM[K.no],-42,-231,23,ivory);
  stroke(c,'#a36b51',1,-8,-246,-8,-218);
  text(c,K.score+' 分',52,-232,24,gold);
  if(K.chain>=2){
    c.save();c.translate(142,-222);c.rotate(.09);pill(c,-38,-16,76,32,9,hot,ivory);
    text(c,K.chain+' 连锅',0,0,16,ivory);c.restore()
  }
  for(let j=0;j<5;j++){
    const age=t*10-K.acted[j],wrong=K.t-K.miss[j],fail=wrong<8||K.t-K.early[j]<6;
    const met=beat?K.hits[j]>=0:ok(j),jump=age>=0&&age<6?Math.sin(age/6*PI)*13:0;
    const x=station[j]+(fail?Math.sin(t*60)*4:0), y=(j===2?-138:-134)-jump+Math.cos(3*t+j*1.2)*1.8;
    c.save();c.translate(x,y);c.rotate(fail?Math.sin(t*62)*.08:Math.sin(t*2+j)*.03);
    c.drawImage(crew[j],-34,-54,68,99);
    for(const dir of [-1,1]){
      const arm=dir*(met?23:20);
      oval(c,arm,17+(met?-14:Math.sin(t*6+dir)*2.3),7.8,7.8,'#d79469');oval(c,arm,15+(met?-14:Math.sin(t*6+dir)*2.3),7.2,7.2,ivory)
    }
    c.restore();
    if(fail||met||K.help[j]){
      const xx=x+19,yy=y-26;
      oval(c,xx,yy,10,10,ink);oval(c,xx,yy,8.6,8.6,fail?'#ff5743':K.help[j]?gold:mint);
      if(fail)text(c,'!',xx,yy+1,14,ink);
      else stroke(c,ink,2.6,xx-4,yy,xx-1,yy+3,xx+4.5,yy-3.5)
    }
    if(fail){for(let i=0;i<3;i++)star(c,x-22-i*4,y-15-i*8,4,gold)}
    tools(c,j,K,age,ok(j),t)
  }
  pot(c,K,t);
  // Steam, pitches, and returning dishes are driven by the same replay clock as scoring.
  for(let i=0;i<6;i++){
    const p=(t*(beat?.8:.44)+i*.17)%1;
    const x=Math.sin(4*p+i*2)*7+(i%2?1:-1)*(11+i*3);
    c.save();c.globalAlpha=(1-p)*(beat?.58:.31);
    oval(c,x,-110-42*p,2+p*7,5+p*7,ivory);c.restore()
  }
  for(let j=0;j<5;j++){
    const q=(t*10-K.acted[j])/6;
    if(q<0||q>=1)continue;
    const x=station[j]*(1-q),y=-112-79*Math.sin(PI*q);
    stroke(c,'#fff1c89c',3,x+station[j]*.09,y+6,x,y);
    if(j<2)food(c,K.wants[0][0],x,y,.94);else star(c,x,y,13,gold)
  }
  // Large front apron. Only one task per counter is visible from across the room.
  pill(c,-112,-58,224,44,11,'#4d2636','#efa05a',2);
  pill(c,-109,-56,218,39,9,hotNow?mint:'#301d30');
  if(!beat&&!done){
    text(c,K.special?'双倍单':'备料',-64,-35,19,K.special?gold:ivory);
    for(let j=0;j<5;j++){
      const x=-17+j*25;oval(c,x,-36,9,9,ok(j)?mint:'#73505b');if(ok(j))stroke(c,ink,2.5,x-4,-36,x-1,-33,x+4,-39)
    }
  }else if(beat){
    text(c,hotNow?'全桌出锅！':'等绿灯  '+Math.ceil((BEAT+K.boil-K.t)/8),0,-40,25,hotNow?ink:ivory);
    const ratio=hotNow?1-(K.t-K.boil-BEAT)/WINDOW:(K.t-K.boil)/BEAT;
    pill(c,-88,-25,176*clamp(ratio,.01,1),4,2,hotNow?'#258777':gold);
    if(hotNow)for(let i=0;i<9;i++){
      const p=(t+i*.43)%1;star(c,Math.sin(i*4)*86,-87-p*90,6*(1-p)+2,mint)
    }
  }else{
    text(c,K.add?'上菜  +'+K.add:'下锅再来',0,-36,23,K.add?gold:ivory);
    const phase=Math.min(1,(t*10-K.served)/8),y=-114-52*Math.sin(phase*PI);
    glow(c,41*phase,y,95,66,'#ffc039dd');bowl(c,122*phase,y,1.6,K.wants[0][0]);
    for(let i=0;i<10;i++){
      const p=(t*1.3+i*.61)%1;star(c,Math.cos(i*63)*131,-65-116*p,9*(1-p)+1,i%2?gold:ivory)
    }
    if(K.perfect){
      c.save();c.translate(0,-189);c.rotate(-.05);
      pill(c,-62,-15,124,30,10,gold,ink);text(c,'默契满分！',0,1,18,ink);c.restore()
    }
  }
  if(solo){
    const words=['采购','切配','掌勺','调酱','跑堂'];
    for(let i=0;i<5;i++){
      const x=station[i];pill(c,x-25,0,50,19,7,'#251a30ec');
      text(c,words[i],x,10,11.5,ok(i)?mint:ivory)
    }
  }
}
function layout(n){
  if(n===1)return [[640,623,1.91]];
  if(n===4)return [[382,363,1.02],[898,363,1.02],[382,675,1.07],[898,675,1.07]];
  return [[218,357,.99],[640,357,.99],[1062,357,.99],[413,668,1.06],[867,668,1.06]].slice(0,n)
}
function render(canvas){
  const c=canvas.getContext('2d'),background=boulevard(),crew=Array.from({length:5},(_,j)=>{
    const a=surface(136,198);a.scale(2,2);a.translate(34,54);cook(a,j);return a.canvas
  });
  let stage=null,plan=[];
  function set(n){
    const a=surface(1280,720);a.drawImage(background,0,0);plan=layout(n);
    plan.forEach(([x,y,s],i)=>{a.save();a.translate(x,y);a.scale(s,s);stall(a,PALETTE[i]);a.restore()});
    stage=a.canvas
  }
  return (teams,t,mode,remaining)=>{
    if(plan.length!==teams.length)set(teams.length);
    c.drawImage(stage,0,0);
    for(let j=0;j<plan.length;j++){
      const [x,y,s]=plan[j];c.save();c.translate(x,y);c.scale(s,s);service(c,teams[j],t,crew,teams.length===1);c.restore()
    }
    for(let i=0;i<20;i++){
      const x=(i*327+t*8)%1280,y=144+(i*187+Math.sin(t+i)*14)%547;
      if(plan.some(([a,b,s])=>Math.abs(a-x)<175*s&&y>b-282*s&&y<b))continue;
      star(c,x,y,2+Math.sin(i+t)*1.4,'#ffcd707e')
    }
    // Channel bug and the one shared clock.
    pill(c,20,15,254,54,18,'#2a182efd','#feaa50',2);
    pill(c,30,23,86,38,12,hot);text(c,'ADEN',73,43,21,ivory,'center',true);
    text(c,'火锅夜市',191,43,27,ivory);
    pill(c,1012,15,248,54,18,'#261b35ed','#ffbd65',2);
    text(c,'共 '+teams.reduce((v,k)=>v+k.bowls,0)+' 锅',1078,43,23,mint);
    stroke(c,'#865b5b',2,1143,28,1143,56);text(c,String(Math.ceil(remaining)).padStart(2,'0')+' 秒',1200,43,25,gold);
    if(teams.length===1){
      const K=teams[0];pill(c,426,675,428,36,14,'#23192fec');
      text(c,'第 '+(K.k+1)+' 单    ·    '+(K.phase==='beat'?'锅亮绿，全桌一起按':K.special?'叫声报桌，双倍得分':'把你的线索喊给队友'),640,693,22,ivory);
    }
    if(mode==='pause'||mode==='end'){
      c.fillStyle='#16112597';c.fillRect(0,0,1280,720);
      if(mode==='pause'){pill(c,460,301,360,102,24,ink,gold);text(c,'休息一下',640,354,41,gold)}
      else{
        const h=190+teams.length*61,y=(720-h)/2;
        pill(c,346,y,588,h,28,'#291d34',gold,4);text(c,'夜市收摊！',640,y+59,42,gold);
        [...teams].sort((a,b)=>b.score-a.score).forEach((k,i)=>{
          const v=y+135+i*61;
          pill(c,385,v-24,508,49,13,PALETTE[k.no]);text(c,(k.no+1)+' · '+TEAM[k.no],456,v,24,ink);
          text(c,k.bowls+' 锅  /  '+k.best+' 连锅',637,v,21,ink);text(c,k.score+' 分',825,v,25,ink)
        });
        text(c,'今晚一起送出 '+teams.reduce((a,k)=>a+k.bowls,0)+' 锅',640,y+h-34,22,ivory)
      }
    }
  }
}
function badge(canvas,j){
  const c=canvas.getContext('2d');c.clearRect(0,0,144,144);c.save();
  c.translate(72,72);c.scale(2,2);oval(c,0,0,35,35,ink);oval(c,0,0,33,33,PALETTE[j]);
  c.clip();c.translate(0,10);cook(c,j);c.restore()
}
function icon(j,i){
  const c=surface(108,84);c.translate(54,40);c.scale(2.45,2.45);
  if(j===0)food(c,i,0,0,1.12);
  if(j===1){
    c.rotate(-.53);
    if(i){pill(c,-13,-2,23,6,2,'#813e33');pill(c,1,-10,15,21,4,'#e0523d');pill(c,3,-8,11,8,2,'#ff9774')}
    else{pill(c,-16,-5,33,6,3,'#8c4531');pill(c,-4,-8,21,16,3,'#a8dbe7',ink,1.2);pill(c,-3,3,19,4,2,ivory)}
  }
  if(j===2)for(let k=0;k<=i;k++){
    const x=(k-i/2)*12;
    poly(c,'#eb522d',x-4,7,x-7,1,x-2,-6,x-2,-14,x+6,-2,x+6,6,x,11);
    poly(c,ivory,x,9,x-3,4,x,-3,x+4,4)
  }
  if(j===3){
    oval(c,0,3,17,10,'#834534');oval(c,0,0,17,10,ivory);oval(c,0,0,14,8,['#efc076','#985634','#ec3d33'][i]);
    for(let k=-1;k<=1;k++)oval(c,k*6,k%2?1:-2,2.5,1.4,i===2?gold:ivory,.6)
  }
  if(j===4){
    const col=['#eb7636','#ffb936','#fff4d6'][i];
    for(const d of [-1,1]){
      if(i===0)poly(c,col,4*d,-4,d*12,-14,d*14,1);
      if(i===2)oval(c,d*7,-8,3.6,8,col,d*.34)
    }
    oval(c,0,1,14,11,col);for(const d of [-1,1])oval(c,d*6,0,1.7,2.3,ink);
    oval(c,0,4,i===1?6:2,2,i===1?'#f45a2b':ink)
  }
  c.canvas.className='icon';c.canvas.setAttribute('aria-hidden','true');return c.canvas
}
Object.assign(window.POT2,{render,badge,icon});
})();
