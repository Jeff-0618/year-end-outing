/* Single controller. The caller owns identity, time, storage and transport. */
(() => {
'use strict';
const Y=window.YEC||(window.YEC={});
let root,key,c,v,o,log=[],timer,signature;
function stop(){
  clearInterval(timer);
  if(root){root.onclick=null;root.remove()}
  root=c=v=o=key=signature=null;log=[]
}
function tick(){
  const ms=o.left();
  return ms==null||!v.secs?-1:Math.floor((c.secs-ms/1000*(c.secs/v.secs)-c.lead)*10+1e-7)
}
function status(t){
  if(o.off)return '断线中 · 等待重连';
  if(v.paused)return '已暂停';
  if(t<0)return '准备开档';
  if(t>=Math.min(750,(c.end-c.lead)*10)||o.over())return '收工 · 看大屏';
  if(c.seen>log.length)return '正在恢复记录';
  if(log.length>=110)return '本局动作已满';
  if(log.length&&t<log.at(-1)[0]+3)return '已按下';
  if(c.phase==='beat'&&t<c.until)return '等绿灯';
  if(c.phase==='beat'&&t>=c.until+26)return '等待下一锅';
  if(log.length>c.seen&&log.at(-1)[1]===c.k&&
    (c.phase==='prep'||log.at(-1)[2]===3))return '等待大屏确认';
  return ''
}
function paint(){
  if(!root.isConnected){stop();return}
  const t=tick(),block=status(t),beat=c.phase==='beat',done=c.phase==='done';
  const wait=beat&&t<c.until,green=beat&&!block&&!c.disabled;
  const heading=done?'本桌得分':beat?'全桌一起按':c.sendTo.replace('告诉','喊给');
  const line=done?c.score+' 分':beat?(wait?'等绿灯 '+Math.min(3,Math.ceil((c.until-t)/8)):green?'现在出锅！':c.result):c.shout;
  const hint=block||(beat?(green?'按下面的绿键':c.result):done||c.complete?c.result:
    (c.reply?'帮手说「'+c.reply+'」':'听'+c.from+'喊')+' · '+(c.result==='听'+c.from+'报单'?'选下面一项':c.result));
  const disabled=!!block||c.disabled;
  const sig=JSON.stringify([heading,line,hint,disabled,green,c.buttons,c.k,c.seen,log.length,c.score]);
  if(sig===signature)return;
  signature=sig;
  const [head,card,help,buttons,receipt]=root.children;
  head.textContent=c.team+'摊 · '+c.name+'　 第 '+(c.k+1)+' 单';
  card.style.background=green?'#83f3c2':'#ffdb86';
  card.firstChild.textContent=heading;
  card.lastChild.textContent=line;
  help.textContent=hint;
  buttons.replaceChildren(...c.buttons.map(({x,label})=>{
    const b=document.createElement('button');
    b.type='button';b.dataset.x=x;b.disabled=disabled;
    b.textContent=beat?(wait?'准备':green?'一起出锅':c.disabled?label:'稍等'):label;
    b.style.cssText='flex:1;min-width:0;padding:6px 0;min-height:82px;border:2px solid #211629;border-radius:17px;box-shadow:0 4px #211629;color:#29182a;font:bold 22px sans-serif;touch-action:manipulation;background:'+(green?'#6cf2ae':disabled?'#d4c7c1':'#fff7e3');
    return b
  }));
  receipt.textContent='大屏已收 '+c.seen+' / '+log.length+' 笔　·　'+c.score+' 分'
}
function draw(box,note,api){
  if(!note.market){stop();return}
  const m=note.market,k=JSON.stringify([api.step,m.no,m.job]);
  if(key!==k||root?.parentNode!==box){
    stop();key=k;
    root=document.createElement('section');
    root.style.cssText='max-width:490px;margin:12px auto;padding:16px;border-radius:24px;background:#342035;color:#fff4dc;text-align:center;font:bold 18px/1.4 sans-serif';
    root.innerHTML='<header></header><div style="border-radius:18px;color:#371e29;padding:14px 2px;margin-top:14px"><span></span><strong style="display:block;font-size:32px"></strong></div><div style="padding:14px 0"></div><div style="display:flex;gap:6px"></div><footer style="margin-top:18px;font-size:14px"></footer>';
    box.replaceChildren(root);
    root.onclick=e=>{
      const b=e.target.closest('button');
      if(!b||!root.contains(b)||b.disabled||c.disabled)return;
      const t=tick();
      if(status(t))return;
      log=log.concat([[t,c.k,Number(b.dataset.x)]]);
      const out=log.map(m=>m.slice());
      paint();o.send(out)
    }
  }
  c=m;v=note;o=api;
  const mine=o.mine();
  if(Array.isArray(mine)&&mine.length>=log.length)log=mine.map(a=>a.slice());
  clearInterval(timer);
  if(!v.paused&&!o.off&&!o.over())timer=setInterval(paint,80);
  paint()
}
Y.market={draw,stop}
})();
