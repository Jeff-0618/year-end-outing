/* Runtime for the signed-in TV only. No other endpoint or room. */
(() => {
  const jobs=POT2.JOBS
  window.HOTPOT={
    teams(ids){
      const rows=Array.from({length:Math.max(1,Math.min(5,Math.ceil(ids.length/5)))},()=>Object.fromEntries(jobs.map(j=>[j,[]])))
      ids.forEach((id,i)=>rows[i%rows.length][['serve','sauce','fetch','cook','cut'][Math.floor(i/rows.length)%5]].push(id))
      return rows
    },
    find(rows,id){for(const [t,row] of rows.entries())for(const j of jobs)if(row[j].includes(id))return {t,j}},
    late:POT2.late
  }
  const race=SHOW.findIndex(p=>p.id==='race')
  if(race>=0&&!SHOW.some(p=>p.id==='kitchen')){
    SHOW.splice(race+1,0,{id:'kitchen',name:'火锅夜市 V2',game:'kitchen',spare:true,ch:16,time:'19:32',icon:'🍲'})
    GAMES.kitchen={first:'team',stages:{team:{label:'备用',secs:4,draw(d,b){b.textContent='夜市暂不可用 · 返回大厅'},next:()=>null}}}
  }
  window.NEW_RACE=true
  if(window.GP) GAMES.race.extras=()=>[]
  const gate=document.getElementById('gatep')
  if(gate)gate.textContent='R31 · '+(window.ADEN_LOBBY?'大厅方向键':'大厅不可用')+' / '+(window.GP?'ADEN GP':'备用赛车')+' / 火锅夜市 V2'
})()
