'use strict';
function calculatorLanding(){
 return `<section class="calculator wrap" id="estimator">
 <div><div class="eyebrow">Advance & eligibility check</div><h2>What could you receive today?</h2>
 <p>Estimate gross advance and net cash after illustrative financing charges and packing credit deductions.</p></div>
 <div class="calcbox">
 <div class="formgrid">
   <label>Invoice value (USD)<input value="4000" id="quickUsd" type="number" min="1" max="100000000" step="0.01" required oninput="quickCalc()"></label>
   <label>Credit period (days)<input value="90" id="quickDays" type="number" min="1" max="365" step="1" required oninput="quickCalc()"></label>
 </div>
 <div class="slider"><label for="ratio">Advance percentage</label><b id="percentLabel">80%</b><input type="range" min="70" max="100" id="ratio" value="80" oninput="quickCalc()"></div>
 <div class="spaced">
   ${pair('Gross advance (at ₹85/USD)','<span id="quickGross">₹2,72,000</span>')}
   ${pair('Illustrative charges (8% p.a. + ₹1,000 fee)','<span id="quickCharges">₹6,440</span>')}
   ${pair('Illustrative packing credit deduction','₹25,000')}
 </div>
 <div class="row spaced"><strong id="resultCalc" aria-live="polite">₹2,46,000</strong>${btn('Diagnose my bill','startEstimate()','mint small','ArrowRight')}</div>
 <small id="quickMinHint">Estimated net cash today (excludes GST & FX spread). $3,200 advance is below Vayana’s $10,000 minimum.</small></div></section>`
}
function quickCalc(){
 const el=$('quickUsd'),daysEl=$('quickDays'),pct=+$('ratio').value;
 $('percentLabel').textContent=pct+'%';
 if(!el.checkValidity()||(daysEl&&!daysEl.checkValidity())){$('resultCalc').textContent='Check value';$('quickMinHint').textContent='Enter a valid USD invoice value and credit period.';return}
 const val=+el.value, days=daysEl?+daysEl.value:90, t=Finance.vtx(val,pct);
 const q=Finance.quote({value:val,fx:85,days,credit:25000,need:0,subvention:false},{id:0,pct,rate:8,fee:1000,basis:360});
 if($('quickGross'))$('quickGross').textContent=inr(q.advance);
 if($('quickCharges'))$('quickCharges').textContent=inr(q.cost);
 $('resultCalc').textContent=inr(q.cash);
 $('quickMinHint').textContent=`Estimated net cash today (interest ₹${q.interest.toLocaleString('en-IN')} settled later + ₹1,000 fee + ₹25,000 PCFC). ${usd(t.financing)} advance ${t.passes?'meets':'is below'} Vayana’s $10,000 minimum.`;
}
function startEstimate(){
 if(!member)return navigate('login');
 if(!$('quickUsd').reportValidity())return;
 const amount=+$('quickUsd').value,rate=+$('ratio').value;
 switchBill(()=>{begin(false);s.percent=rate;s.prefill=amount;});
}
function documentProgress(){
 const issues=Finance.issues(s.docs),n=s.docs.filter(Boolean).length+(typeof transportReady==='function'&&transportReady()?1:0);
 const total=s.docs.slice(1).reduce((a,d,i)=>a+(d?Finance.fields[i+1].length:0),0);
 const [bText]=buyerStatus();
 return `<div class="checkstats">${[['Files entered',n+' / 5','Files'],['Matching fields',(total? (total-issues.length)+' / '+total : '0 / 8'),'ListChecks'],['Discrepancies',issues.length,'FileSearch'],['Buyer verification',bText,'ShieldCheck']].map(([k,v,ic])=>`<div>${icon(ic,20)}<div><small>${k}</small><b>${v}</b></div></div>`).join('')}</div>`
}
function routeSelector(){
 const r=routes[s.route];
 return `<section class="panel"><h2>Enquiry route</h2><p>Choose where to direct your questions.</p><label class="routepick">Provider or bank
 <select onchange="s.route=this.value;invalidate();workspace()">${Object.entries(routes).map(([key,v])=>`<option value="${key}" ${key===s.route?'selected':''}>${v.label}</option>`).join('')}</select></label>
 <p class="muted">${r.ask}</p><p class="muted">The comparison uses independent scenarios. No price is attributed to this route.</p></section>`
}
function cashChart(rows){
 const limit=Math.max(s.need,1,...rows.map(o=>o.cash))*1.08;
 const winner=rows.find(o=>o.id===Finance.pick(rows));
 const target=100*s.need/limit;
 return `<section class="chart panel"><div class="row"><h2>Usable cash today</h2><b>Target &nbsp; ${inr(s.need)}</b></div>
 ${rows.map(o=>`<div class="barline"><b>${e(o.name)}</b><div class="bartrack"><div class="barfill ${o.meets?'hit':''}" style="width:${Math.max(0,100*o.cash/limit)}%"></div><span style="left:${target}%"></span></div><strong>${inr(o.cash)}</strong></div>`).join('')}
 <div class="row callout"><span>${winner?`<b>${e(winner.name)}</b> has the lowest cost among offers meeting the target.`:'Neither offer covers this order.'}</span>
 ${s.demo?btn(s.need===250000?'Test ₹2,40,000':'Reset ₹2,50,000','setTarget('+(s.need===250000?240000:250000)+')','text','RotateCcw'):''}</div>
 </section>`
}
function setTarget(v){$('v-need').value=v;$('settings').requestSubmit()}
function reviewLetter(){
 if(!s.consent)return;
 const d=s.docs[0],r=routes[s.route],issues=pending(),product=Finance.recommendProduct({instrument:s.instrument,days:d.days});
 const blocked=s.assigned==='yes'||(s.route==='vtx'&&!Finance.vtx(d.value,s.percent).passes);
 const body=[
 'DRAFT FOR REVIEW   /   '+r.label,
 'Subject — Export receivable '+d.ref+' · '+usd(d.value)+' ('+product.primary+')',
 '',
 'Dear trade finance team,',
 '',
 'I would like to confirm eligibility and indicative pricing for a USD export invoice from India. The invoice is payable in '+d.days+' days (recurring shipments: '+(s.monthlyShipments||1)+'/month).'+(s.include?' The buyer is '+d.buyer+'.':' Buyer identity will be shared upon onboarding consent.'),
 '',
 blocked?'Note: This case currently flags a prior claim or ticket-size minimum gap. Please clarify restrictions or recurring-facility options before any formal submission.':'Please confirm whether the invoice size, buyer country and payment terms fit your requirements.',
 r.ask,
 '',
 'Please specify the advance percentage, interest basis, upfront fees, taxes, FX conversion spread, packing-credit adjustment, recourse conditions and net cash available on disbursement.',
 '',
 'Items still to confirm',...issues.map(t=>'• '+t),
 '',
 'Regards,','Exporter representative',
 '',
 'No attachments. This is a local readiness draft only.'
 ].join('\n');
 modal('Enquiry preview',`${blocked?note('Hold or clarify before sharing','Resolve the flagged restriction or minimum-ticket gap with the provider first.','warn'):''}<pre class="letter">${e(body)}</pre><div class="actions"><button class="dark" id="downloadLetter">${icon('Download')} Save draft</button></div>`);
 $('downloadLetter').onclick=()=>download('TradePassport-Enquiry.txt',body)
}
