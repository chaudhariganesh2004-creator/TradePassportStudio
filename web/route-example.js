"use strict";

// Model a self-contained, reconciled example. Previewing it never edits a working bill.
let exampleDays=90;
function routeCase(days=exampleDays){
  const sample=seed(true);
  sample.docs[0].days=sample.docs[1].days=days;
  sample.docs[2].qty=sample.docs[0].qty;
  sample.offers[0].name='Bank discounting';
  sample.offers[1].name='Export factoring';
  return sample;
}
function routeQuotes(sample){
  const terms={...sample,...sample.docs[0]};
  return sample.offers.map(q=>Finance.quote(terms,q));
}
function routeExample(){
  const sample=routeCase(),invoice=sample.docs[0];
  return `<section class="routeSheet" aria-label="Illustrative financing comparison">
    <div class="invoiceScene">
      <div class="tradeLabel">Sample invoice</div>
      <h2>${usd(invoice.value)} <small>USD</small></h2>
      <p>${inr(invoice.value*sample.fx)} at ${inr(sample.fx)} per dollar</p>
      <div class="invoiceFacts">
        ${pair('Invoice',invoice.ref)}${pair('Packing credit due',inr(sample.credit))}${pair('Cash needed today',inr(sample.need))}
      </div>
      <div class="termPeriod"><b>Buyer payment period</b>
        <div class="exampleOptions" role="group" aria-label="Buyer payment period">
          ${[30,60,90].map(day=>`<button type="button" aria-pressed="${day===exampleDays}" onclick="setExampleDays(${day},this)">${day} days</button>`).join('')}
        </div>
      </div>
    </div>
    <div class="routeFigures" id="routeFigures" aria-live="polite">${routeBreakdown(sample)}</div>
    <div class="routeApply">
      <div><b>Ready to prepare an application?</b><p>Use your invoice or the example. Drafts stay on this device.</p></div>
      <button type="button" class="dark" onclick="routeApplication()">Apply for trade finance ${icon('ArrowRight',17)}</button>
    </div>
  </section>`;
}
function setExampleDays(days,button){
  exampleDays=days;
  for(const item of button.parentElement.children)item.setAttribute('aria-pressed',String(item===button));
  $('routeFigures').innerHTML=routeBreakdown(routeCase());
}
function routeBreakdown(sample){
  const rows=routeQuotes(sample),[bank,factor]=rows;
  const line=(name,value,cls='')=>`<tr class="${cls}"><th scope="row">${name}</th>${rows.map(q=>`<td>${value(q)}</td>`).join('')}</tr>`;
  return `<table>
    <thead><tr><th scope="col">Estimated payout</th>${rows.map(q=>`<th scope="col">${q.name}</th>`).join('')}</tr></thead>
    <tbody>
      ${line('Cash today',q=>`<strong>${inr(q.cash)}</strong><span class="payoutBar" aria-hidden="true"><i style="width:${100*q.cash/q.face}%"></i></span>`,'netCash')}
      ${line('Cash target',q=>inr(Math.abs(q.gap))+(q.meets?' over':' short'),'targetDelta')}
      ${line('Gross advance',q=>`${inr(q.advance)} <small>(${q.pct}%)</small>`)}
      ${line('Upfront fee',q=>inr(q.fee))}
      ${line('Annual rate',q=>q.rate+'%')}
      ${line('Interest · '+sample.docs[0].days+' days',q=>inr(q.interest))}
      ${line('Total cost',q=>inr(q.cost),'costLine')}
      ${line('Paid later',q=>inr(q.later))}
    </tbody></table>
    <p class="routeDelta">Factoring releases <b>${inr(factor.cash-bank.cash)} more today</b> and costs <b>${inr(factor.cost-bank.cost)} more</b> over ${sample.docs[0].days} days.</p>
    <details><summary>How the estimates work ${icon("Plus",16)}</summary>
      <p>Cash today is the advance less the upfront fee and ${inr(sample.credit)} packing credit. Interest is charged on the advance using a 360-day year. The remaining invoice balance pays out after interest when the buyer pays. These fictional terms assume on-time payment and a fixed exchange rate. Taxes and currency conversion charges are excluded.</p>
    </details>`;
}
function routeApplication(){
  if(!member)return navigate('login');
  const sample=routeCase();
  modal('Apply for trade finance',`<p>Choose a bill to review before preparing a local draft. No application will be sent.</p>
    <div class="stack">
      ${s?.docs[0]?btn('Review current bill · '+e(s.docs[0].ref),'closeModal();go(3)','dark','Files'):''}
      ${btn('Use a new invoice','switchBill(()=>begin(false,{openInvoiceEditor:true}))',s?.docs[0]?'light':'dark','FilePlus2')}
    </div>
    <form id="trialApplication" onsubmit="event.preventDefault();openRouteExample(3,+this.elements.scenario.value,this.elements.enquiry.value)">
      <h3>Try the example</h3>
      <p>${sample.docs[0].ref} · ${usd(sample.docs[0].value)} · ${exampleDays} days. The figures are fictional and independent of the provider you choose.</p>
      <label>Sample scenario<select name="scenario">${routeQuotes(sample).map(q=>`<option value="${q.id}">${q.name} · ${inr(q.cash)} today</option>`).join('')}</select></label>
      <label>Enquiry destination<select name="enquiry">${Object.entries(routes).map(([key,r])=>`<option value="${key}">${r.label}</option>`).join('')}</select></label>
      <button class="light">Review sample application ${icon('ArrowRight',16)}</button>
    </form>`);
}
function openRouteExample(target,choice=null,destination='bank'){
  switchBill(()=>{
    s=routeCase();
    s.route=destination;
    s.chosen=choice;
    if(choice!==null)s.percent=s.offers[choice].pct;
    step=target;
    meta={snapshot:snapshot()};
    navigate('workspace');
  });
}
