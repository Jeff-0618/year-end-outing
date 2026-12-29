'use strict';
(() => {
 const V=window.POT2,H=window.HOTPOT,entry=SHOW.find(p=>p.id==='kitchen'),old=GAMES.kitchen
 if(!V?.render||!H||!entry||!old)return
 entry.name='火锅夜市 V2'
 const LEAD=3, END=78
 let session,owner,step,paint,sig,stamp
 function late(d){
   for(const i of present())if(!H.find(d.teams,i)){
     if(d.staff)V.late(d.teams,i,x=>HERE.has(x))
     else H.late(d.teams,i,x=>HERE.has(x))
     dirty=true
   }
 }
 function fail(err){
   if(GAMES.kitchen===old)return
   console.warn('market fallback',err)
   GAMES.kitchen=old;entry.name='火锅大楼 · 备用'
   setTimeout(()=>{if(S.prog==='kitchen')start('kitchen')},0)
 }
 function states(d){
   if(owner!==d||step!==S.step){
     owner=d;step=S.step;session=V.room({seed:d.seed,teams:d.teams,staff:d.staff,step})
   }
   return session.sync({step,t:Math.floor(Math.max(0,gone()-LEAD)*10),answers:A})
 }
 function notesFor(d,Ks){
   return each(ids(),i=>{
     const w=H.find(d.teams,i)
     if(!w)return {title:'下一锅加入'}
     // The helper who whispers the answer is only for the organiser alone with pretend players. With real people the others say it.
     const v=V.phone(Ks[w.t],w.j,i===HOST&&!(window.TV_OPEN&&TV_OPEN()))
     return {kind:'tap',title:v.team+'摊 · '+v.name,color:V.PALETTE[w.t],market:{...v,lead:LEAD,end:END,secs:S.secs,seen:V.clean(A[i]).length}}
   })
 }
 function board(d,box){
   const c=document.createElement('canvas');c.width=1280;c.height=720;box.replaceChildren(c)
   paint=V.render(c);stamp=-1;sig=''
 }
 function live(d,box){
   late(d)
   const time=gone()
   if(stamp===Math.floor(time*10))return
   stamp=Math.floor(time*10)
   const ks=states(d),s=JSON.stringify(notesFor(d,ks))
   if(sig!==s){sig=s;dirty=true}
   paint(ks,Math.max(0,time-LEAD),time<LEAD?'ready':'play',Math.max(0,Math.ceil(END-time)))
   if(time<LEAD||time>=END){
     const c=box.querySelector('canvas').getContext('2d')
     c.fillStyle='#261529dc';c.fillRect(390,306,500,108);c.fillStyle='#ffe595';c.font='900 44px Microsoft YaHei';c.textAlign='center'
     c.fillText(time<LEAD?'开档倒数  '+Math.ceil(LEAD-time):'收单中…',640,375)
   }
 }
 function assign(d,box){
   const list=d.teams.map((T,n)=>`<div style="padding:10px 14px;border-radius:18px;background:${V.PALETTE[n]};font-size:24px;color:#241c28"><b>${n+1} · ${V.TEAM[n]}摊</b>　${V.JOBS.map((j,k)=>V.JOB[k]+' '+T[j].map(i=>esc(nameOf(i))).join('/') ).join('　')}</div>`).join('')
   box.innerHTML=`<div style="width:1140px;margin:auto;display:grid;gap:12px"><h1>火锅夜市 · 找到你的摊位</h1>${list}<b style="font-size:26px">看手机喊给队友，听另一位队友报单。亮绿灯，全桌一起出锅！</b></div>`
 }
 const stages={
  team:{label:'分摊',secs:15,round:true,need:true,share:.8,
   enter(d){d.teams=H.teams(shuffle(present().length?present():ids()));d.seed=Math.floor(Math.random()*1e6);d.staff=null},
   phone:d=>({each:each(ids(),i=>{const w=H.find(d.teams,i);return w?{kind:'ready',title:V.TEAM[w.t]+'摊 · '+V.JOB[V.JOBS.indexOf(w.j)],text:'坐到同摊队友旁边，互相喊单。',button:'坐好了'}:{}})}),
   draw:assign,live(d,box){const n=JSON.stringify(d.teams);late(d);if(n!==JSON.stringify(d.teams))assign(d,box)},next:()=>'how'},
  how:{label:'怎么玩',secs:8,draw:assign,phone:()=>({all:{title:'喊单 → 备料 → 全桌出锅',text:'先喊出上方线索，听队友选下方按钮。绿灯亮时一起按。'}}),next:()=>'cook'},
  cook:{label:'开档',cls:'gp',quiet:true,secs:END+1.4,round:true,
    enter(d){late(d);d.staff=d.teams.map(T=>V.JOBS.filter(j=>T[j].length))},
    phone:d=>({each:notesFor(d,states(d))}),draw:board,live,
    next(d){d.result=JSON.parse(JSON.stringify(states(d)));return 'end'}},
  end:{label:'收工',cls:'gp',quiet:true,secs:12,
    phone:d=>({each:each(ids(),i=>{const w=H.find(d.teams,i),r=w&&d.result[w.t];return r?{title:V.TEAM[w.t]+'摊 · '+r.score+' 分',text:r.bowls+' 锅 · 最佳连锅 '+r.best}:{title:'看大屏'}})}),
    draw(d,box){board(d,box);paint(d.result,75,'end',0)},next:()=>null}
 }
 for(const st of Object.values(stages))for(const [k,f] of Object.entries(st))if(typeof f==='function')st[k]=(...args)=>{try{return f(...args)}catch(e){fail(e);return k==='phone'?{}:undefined}}
 GAMES.kitchen={first:'team',bg:'#ffbc73',join:late,stages}
 window.marketReady=()=>GAMES.kitchen!==old
})()
