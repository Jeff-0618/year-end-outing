/* Closed rehearsal. Reuse the existing signed room's answer slot for discrete steps.
   No persistent socket, no access to any other person's input on a phone. */
function roomSteps(id,accept,connect){
  const seen=new Map(),serial=new Map()
  const timer=setInterval(()=>{
    if(!started||lost||S.paused||!link||S.prog!=='idle'||!S.hall)return
    const seats=ids().map((i,k)=>i===HOST||HERE.has(i)?k:-1).filter(k=>k>=0).slice(0,25)
    connect(seats)
    for(const k of seats){
      const packet=A[ids()[k]]
      if(!Array.isArray(packet)||packet[0]!==id||!Array.isArray(packet[1]))continue
      for(const [n,op] of packet[1].filter(x=>Array.isArray(x)).slice(-5)){
        if(!Number.isSafeInteger(n)||n<=(seen.get(k)||0))continue
        seen.set(k,n)
        const vec={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0],jump:[0,0],push:[0,0]}[op]
        if(!Array.isArray(vec))continue
        const seq=(serial.get(k)||0)+1;serial.set(k,seq)
        accept({mountId:id,seat:k,seq,x:vec[0],z:vec[1],action:op,actionId:seq})
      }
    }
  },90)
  return ()=>clearInterval(timer)
}
