'use strict';

// Same validation in the browser and SQLite API. Never infer a limit from a risk label.
const OrderReview=(()=>{
  function check(ok,message){
    if(!ok)throw Object.assign(new Error(message),{status:422});
  }
  function day(date){
    const t=Date.parse(date+'T00:00:00Z');
    return /^\d{4}-\d\d-\d\d$/.test(date)&&Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===date;
  }
  function normalize(raw,examples){
    check(raw&&typeof raw==='object','Enter the order details.');
    const data={};
    for(const key of ['sample','buyer','country','source','checked','next','status']){
      check(typeof raw[key]==='string'&&raw[key].length<=120&&!/[\x00-\x1F]/.test(raw[key]),'Check the buyer and evidence fields.');
      data[key]=raw[key].trim();
    }
    check(data.buyer&&data.country,'Enter a buyer and country.');
    check(['unknown','clear','disputed'].includes(data.status),'Check the dispute status.');
    if(data.sample){
      const b=examples.find(b=>b.id===data.sample);
      check(b&&b.name===data.buyer&&b.country===data.country,'Use a new review for a different buyer.');
    }
    check(!data.checked||day(data.checked),'Check the evidence date.');
    check(!data.next||day(data.next),'Check the follow-up date.');
    check(!data.checked||!data.next||data.next>=data.checked,'Follow-up cannot be earlier than the evidence date.');
    const today=new Date();
    const localDate=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
    check(!data.checked||data.checked<=localDate,'Evidence cannot be dated in the future.');
    for(const key of ['value','deposit','open','pastDue','limit','minimum','rate','days']){
      const n=raw[key];
      if(key==='limit' && n===null){data.limit=null;continue}
      check(Number.isFinite(n)&&n>=0&&n<=1e8&&Math.abs(Math.round(n*100)-n*100)<.00001,'Use non-negative amounts with up to two decimals.');
      data[key]=n;
    }
    check(data.value>0&&data.deposit<=data.value,'Deposit cannot exceed the order value.');
    check(data.pastDue<=data.open,'Past due cannot exceed the outstanding balance.');
    check(data.rate>0&&data.rate<=100&&Number.isInteger(data.rate),'Use a whole advance percentage from 1 to 100.');
    check(data.days>0&&data.days<=730&&Number.isInteger(data.days),'Enter a term of 1 to 730 days.');
    return data;
  }

  function calculate(d){
    const cents=n=>Math.round(n*100);
    const gross=cents(d.value), paid=cents(d.deposit), open=cents(d.open);
    const balance=gross-paid, exposure=open+balance, floor=cents(d.minimum);
    const cap=d.limit===null?null:cents(d.limit);
    // A fractional cent of potential funding never passes an amount threshold.
    const advance=Math.floor(balance*d.rate/100);
    const room=cap===null?null:Math.max(0,cap-open);
    const required=room===null||open>cap?null:Math.max(0,gross-room);
    const corrected=required===null?null:Math.max(paid,required);
    const adjustedAdvance=corrected===null?null:Math.floor((gross-corrected)*d.rate/100);
    const minBalance=Math.ceil(floor*100/d.rate);
    const blockers=[];
    if(!d.source||!d.checked)blockers.push('Record the evidence source and date.');
    if(d.status==='unknown')blockers.push('Check for open disputes.');
    if(d.status==='disputed')blockers.push('Resolve the dispute and record the outcome.');
    if(d.pastDue>0)blockers.push('Reconcile the overdue balance before offering more credit.');
    if(cap===null)blockers.push('Obtain an internal buyer limit from your business.');
    if(cap!==null&&open>cap)blockers.push('Collect or reconcile the existing excess before discussing new credit.');
    const over=cap===null?null:Math.max(0,exposure-cap);
    const existingExcess=cap===null?null:Math.max(0,open-cap);
    const conflict=required!==null && floor>0 && gross-required<minBalance;
    return {
      balance:balance/100,exposure:exposure/100,advance:advance/100,
      over:over===null?null:over/100,existingExcess:existingExcess===null?null:existingExcess/100,
      required:required===null?null:required/100,
      adjustedAdvance:adjustedAdvance===null?null:adjustedAdvance/100,
      shortfall:Math.max(0,floor-advance)/100,
      adjustedGap:adjustedAdvance===null?null:Math.max(0,floor-adjustedAdvance)/100,
      minBalance:minBalance/100,conflict,blockers
    };
  }
  return {normalize,calculate};
})();
if(typeof module!=='undefined')module.exports=OrderReview;
