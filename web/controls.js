'use strict';
// Batch pointer updates into one paint, including on dynamically rendered controls.
(()=>{
  const selector=':is(button:enabled,a[href]):is(.solid,.dark,.accent,.light,.mint,.sourceAction,.askExport,'+
    '.tradeShortcuts a,.toolLinks a,.reportPreview,.exampleOptions button,.passportRoles a)';
  const motion=window.matchMedia?.('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)');
  let frame=0,target=null,x=0,y=0;
  function paint(){
    frame=0;
    if(!target?.isConnected||!motion?.matches)return;
    const box=target.getBoundingClientRect();
    target.style.setProperty('--gx',Math.round(x-box.left)+'px');
    target.style.setProperty('--gy',Math.round(y-box.top)+'px');
  }
  window.addEventListener('pointermove',event=>{
    if(!motion?.matches||event.pointerType==='touch')return;
    target=event.target.closest?.(selector);
    if(!target)return;
    x=event.clientX;y=event.clientY;
    if(!frame)frame=requestAnimationFrame(paint);
  },{passive:true});
})();
