/* Lantern Lane. Deciseconds from the show's run stage. No timers, DOM, network or participant details.
   V1's HOTPOT.teams / late / find and [tick, order, choice] answer envelopes are retained. */
(() => {
'use strict';
const JOBS=['fetch','cut','cook','sauce','serve'], JOB=['采购','切配','掌勺','调酱','跑堂'];
const TEAM=['红椒','青葱','金栗','紫芋','蓝莓'], PALETTE=['#ee5543','#22ab8e','#f6a523','#ac78db','#428ad9'];
const OPTIONS=[['鲜虾','香菇','玉米'],['切','拍'],['小火','中火','大火'],['蒜蓉','麻酱','香辣'],['猫桌','鸭桌','兔桌']];
const TO=[3,2,1,4,0], FROM=[4,2,1,0,3], FINAL=['抛菜','撒葱','关火','淋酱','送菜'];
const SECS=75,BEAT=24,WINDOW=26,SHOW=17,MAX=140;
function recipe(seed,no,k){
  let n=(Math.imul(seed+3,1459)+Math.imul(k+1,49853)+no*6029)>>>0;
  const roll=m=>{n=(Math.imul(n,1664525)+1013904223)>>>0; return Math.floor(n/4294967296*m)};
  const wants=[[roll(3)],[roll(2),roll(2)],[roll(3)],[roll(3)],[roll(3)]];
  return {wants,special:k%3===2,guest:wants[4][0]}
}
function create(seed,no,staff=JOBS){
  const jobs=JOBS.map(j=>staff.includes(j));
  const K={no,t:-1,score:0,bowls:0,chain:0,best:0,k:-1,results:[],jobs};
  const index=[0,0,0,0,0];
  function order(){
    Object.assign(K,recipe(seed,no,++K.k),{born:K.t,phase:'prep',boil:-1,served:-1,add:0,perfect:false,
      prep:[0,0,0,0,0],hits:[-1,-1,-1,-1,-1],acted:[-100,-100,-100,-100,-100],
      miss:[-100,-100,-100,-100,-100],early:[-100,-100,-100,-100,-100],
      help:[false,false,false,false,false],fault:false,fastCut:false})
  }
  function act(j,k,x,helper=false){
    if(k!==K.k||K.phase==='done'||K.t>=SECS*10)return;
    if(x===3){
      if(K.phase!=='beat'||K.hits[j]>=0)return;
      const dt=K.t-K.boil;
      if(dt<BEAT){K.early[j]=K.t;return}
      if(dt>=BEAT+WINDOW||K.early[j]>=0&&K.t-K.early[j]<8)return;
      K.hits[j]=K.acted[j]=K.t;return
    }
    const n=K.prep[j];
    if(K.phase!=='prep'||n===K.wants[j].length||x<0||x>=OPTIONS[j].length)return;
    if(!helper&&(K.t-K.miss[j]<7||K.t-K.acted[j]<3))return;
    if(x!==K.wants[j][n]){K.miss[j]=K.t;K.fault=true;return}
    if(j===1&&n===1&&!helper&&K.t-K.acted[j]<=14)K.fastCut=true;
    K.acted[j]=K.t;K.prep[j]++;
    if(helper)K.help[j]=true
  }
  function settle(){
    const people=K.hits.filter((_,i)=>jobs[i]), good=people.filter(t=>t>=0);
    const together=good.length===people.length&&Math.max(...good)-Math.min(...good)<=15;
    K.perfect=together&&!K.fault&&!K.help.some((v,j)=>v&&jobs[j]);
    K.chain=K.perfect?K.chain+1:0;K.best=Math.max(K.best,K.chain);
    const whole=good.length===people.length;
    const score=good.length?2+Math.round(3*good.length/people.length)+(whole?1:0)+Math.min(3,K.chain):0;
    K.add=score*(K.special?2:1);K.score+=K.add;if(score)K.bowls++;
    K.results.push([K.k,K.add,K.chain]);K.phase='done';K.served=K.t
  }
  function tick(logs){
    K.t++;
    if(K.t===0||K.phase==='done'&&K.t-K.served>=SHOW)order();
    for(let j=0;j<5;j++){
      const l=logs[JOBS[j]]||[];
      while(index[j]<l.length&&l[index[j]][0]<=K.t){
        const [,k,x]=l[index[j]++];if(jobs[j])act(j,k,x)
      }
      if(K.phase==='prep'&&K.t-K.born>=(!jobs[j]?16:90)){
        const x=K.wants[j][K.prep[j]];
        if(x!==undefined)act(j,K.k,x,true)
      }
    }
    if(K.phase==='prep'&&K.prep.every((n,j)=>n===K.wants[j].length)){
      K.phase='beat';K.boil=K.t
    }
    if(K.phase==='beat'&&(K.t-K.boil>=BEAT+WINDOW||
      K.hits.every((v,i)=>v>=0||!jobs[i])||K.t===SECS*10-1&&K.hits.some(v=>v>=0)))settle()
  }
  // On a revised log or a rewind, create a new instance and replay from zero.
  return {to(t,logs){const end=Math.min(SECS*10-1,Math.max(0,Math.floor(t)));while(K.t<end)tick(logs);return K}}
}
function spoken(K,j){
  if(j===4&&K.special)return ['喵喵','嘎嘎','蹦蹦'][K.guest];
  return K.wants[j].map(i=>OPTIONS[j][i]).join('、')
}
function phone(K,j,solo=false){
  if(typeof j==='string')j=JOBS.indexOf(j);
  if(!JOBS[j])return null;
  const to=TO[j],from=FROM[j],alone=!K.jobs[from],t=K.t;
  const complete=K.prep[j]===K.wants[j].length,wrong=t-K.miss[j]<7;
  const shout=K.jobs[to]?spoken(K,to):'帮手切菜';
  const sendTo=K.jobs[to]?'告诉'+JOB[to]:'这桌四人';
  const state={job:JOBS[j],name:JOB[j],team:TEAM[K.no],no:K.no,k:K.k,score:K.score,chain:K.chain,
    sendTo,shout,from:alone?'帮手':JOB[from],special:K.special,phase:K.phase,complete,
    // In a real team the receiver never gets another person's private clue.
    reply:alone||solo&&t-K.born>=8?spoken(K,j):'',buttons:[],disabled:false,
    until:0,result:'',progress:K.prep.filter((n,i)=>n===K.wants[i].length).length};
  if(K.phase==='prep'){
    state.buttons=OPTIONS[j].map((label,x)=>({label,x}));
    state.disabled=complete||wrong;
    state.result=wrong?'拿错啦！再听一次':complete?'就绪 · 帮队友喊单':j===1?'第 '+(K.prep[j]+1)+' 刀，按顺序来':j===4&&K.special?'听叫声猜哪桌':'听'+state.from+'报单';
    if(j===2&&!K.jobs[1])state.result=complete?'准备看锅':'帮手说：'+spoken(K,j)
  }else if(K.phase==='beat'){
    const left=K.boil+BEAT-t;
    state.until=K.boil+BEAT;
    state.disabled=K.hits[j]>=0||t-K.early[j]<8;
    state.result=K.hits[j]>=0?'接住了！':t-K.early[j]<8?'早了，等一下再来':left>0?'一起数，亮绿再按':'现在，一起出锅！';
    state.buttons=[{label:K.hits[j]>=0?'完成':left>0?String(Math.ceil(left/8)):FINAL[j],x:3}]
  }else{state.result=K.add?(K.perfect?'默契满分！':'热腾腾上桌！'):'再来一锅！';state.disabled=true;state.buttons=[{label:'+'+K.add+' 分',x:3}]}
  return state
}
function clean(a){
  return (Array.isArray(a)?a:[]).filter(m=>Array.isArray(m)&&m.length===3&&m.every(Number.isSafeInteger)&&
    m[0]>=0&&m[0]<SECS*10&&m[1]>=0&&m[1]<99&&m[2]>=0&&m[2]<=3).slice(0,MAX).sort((a,b)=>a[0]-b[0])
    .filter((m,i,a)=>!i||m[0]!==a[i-1][0]).map(m=>m.slice())
}
// Apply at the writer, before replacing answers[id]. A replay snapshot is authoritative.
function merge(previous,next){
  const a=clean(previous),b=clean(next);
  return b.length>a.length&&b.length===next.length&&a.every((m,i)=>m.every((x,j)=>x===b[i][j]))?b:a
}
// Staff stays frozen. Sharing an existing job leaves every earlier order reproducible.
function late(teams,id,here=()=>true){
  const slots=[];
  for(const [t,team] of teams.entries()){
    const size=JOBS.reduce((n,j)=>n+team[j].filter(here).length,0);
    for(const j of ['serve','fetch','sauce','cook','cut']){
      if(team[j].includes(id))return {t,j};
      if(team[j].length)slots.push({t,j,size,n:team[j].filter(here).length})
    }
  }
  const slot=slots.sort((a,b)=>a.n-b.n||a.size-b.size||Number(a.j==='cut')-Number(b.j==='cut'))[0];
  if(!slot)return null;
  const {t,j}=slot;teams[t][j].push(id);return {t,j}
}
// Host-only adapter. The sole clock is the programme. Replays late-arriving actions at their original tick.
function room({seed,step,teams,staff}){
  const cache=[];
  function sync({step:current,t,answers={},paused=false,owner=true,inputStep=current}){
    if(current!==step||!owner)return null;
    if(paused&&cache.length)return cache.map(o=>o.K);
    return teams.map((team,n)=>{
      const logs=Object.fromEntries(JOBS.map(j=>[j,team[j].flatMap(id=>clean(answers[id])).sort((a,b)=>a[0]-b[0])]));
      const old=cache[n],fresh=inputStep===step||!old;
      const log=fresh?(inputStep===step?logs:{}):old.log,sig=JSON.stringify(log);
      if(!old||old.sig!==sig||old.K.t>t)cache[n]={sim:create(seed,n,staff[n]),log,sig};
      const item=cache[n];item.K=item.sim.to(t,item.log);return item.K
    })
  }
  return {sync}
}
window.POT2={create,room,phone,recipe,spoken,clean,merge,late,JOBS,JOB,TEAM,PALETTE,TO,FROM,FINAL,SECS,BEAT,WINDOW,MAX,OPTIONS}
})();
