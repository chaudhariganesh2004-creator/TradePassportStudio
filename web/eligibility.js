function eligibility(){
 const d=s.docs[0],v=d.value,t=Finance.vtx(v,s.percent);
 const product=Finance.recommendProduct({instrument:s.instrument,days:d.days});
 const matrix=Finance.evaluateRoutes({
   value:v,percent:s.percent,monthlyShipments:s.monthlyShipments||1,
   ack:s.ack,assigned:s.assigned,buyerVerified:s.buyer,
   docsComplete:s.docs.every(Boolean),instrument:s.instrument,
   transportReady:typeof transportReady==='function'?transportReady():false
 });
 const badgeClass=st=>st==='ready'?'good':st==='blocked'?'amber':'blue';
 return `<div class="columns leftwide"><div>
 <section class="panel"><div class="row"><h2>Recommended product fit</h2>${tag(product.fit,'blue')}</div>
 <p><strong>${e(product.primary)}</strong> — ${e(product.reason)}</p>
 <p class="muted">${e(product.note)}</p>
 </section>
 <section class="panel rules"><div class="row"><h2>Provider eligibility & gap diagnosis</h2>${tag('Indicative screening')}</div>
 <p>Review how this ${usd(v)} invoice fits each route and what to confirm with the provider.</p>
 <div class="slider"><label for="percent">Assumed advance rate</label><b id="pct">${s.percent}%</b><input id="percent" type="range" min="70" max="100" value="${s.percent}" oninput="previewMin(this)" onchange="workspace()"></div>
 <div class="summary" id="threshold">${minimum(t)}</div>
 ${matrix.map(r=>`<article><div class="row"><h3>${e(r.name)}</h3>${tag(r.badge,badgeClass(r.status))}</div>
 <p><b>Gap / rule:</b> ${e(r.reason)}</p>
 <p class="muted"><b>Next action:</b> ${e(r.action)}</p>
 <div class="row spaced"><small>${e(r.source)} · ${e(r.checked)}</small>${sources[r.id]?link('Source',sources[r.id]):''}</div></article>`).join('')}
 </section></div>
 <aside>${routeSelector()}<section class="panel"><h2>Before you request terms</h2><p>Confirm these conditions with the buyer and your bank.</p>
 <label class="check"><input type="checkbox" ${s.ack?'checked':''} onchange="s.ack=this.checked;invalidate();workspace()">Buyer is willing to acknowledge the invoice</label>
 <label>Already assigned or financed?<select onchange="s.assigned=this.value;invalidate();workspace()">${[['unknown','Still checking'],['no','No, confirmed'],['yes','Yes, existing claim']].map(a=>`<option value="${a[0]}" ${s.assigned===a[0]?'selected':''}>${a[1]}</option>`).join('')}</select></label>
 <div class="spaced">${s.assigned==='no'?note('Keep evidence on file','Your declaration still needs provider verification.','green'):note(s.assigned==='yes'?'Stop before applying':'Confirm any prior claim','Never finance the same receivable twice. Ask your bank to confirm the status before sharing an application.','warn')}</div>
 </section><section class="panel compact"><div class="row"><h2>Government support</h2>${tag('DGFT Export Promotion Mission')}</div><p>Eligible MSMEs using RBI- or IFSCA-regulated export factoring may check for the conditional 2.75% interest subvention (subject to active IEC, Udyam, HS code and non-overlapping claim rules).</p><label class="check"><input type="checkbox" ${s.subvention?'checked':''} onchange="s.subvention=this.checked;invalidate();workspace()">Show indicative 2.75% subvention impact in Compare</label>${link('DGFT scheme information',sources.dgft)}</section>
 ${note('A screening result, not approval','Terms taken from public FAQs. No provider has reviewed this case. You can compare manual scenarios even when a route is blocked.')}</aside></div>
 ${bar('Compare offers')}`
}
function minimum(t){return pair('Single-bill advance',usd(t.financing))+pair(t.passes?'Amount above $10k minimum':'Short of $10k minimum',usd(Math.abs(10000-t.financing)))+pair('Bill needed at this advance',usd(t.required))+pair('Monthly volume ('+(s.monthlyShipments||1)+' bills)',usd(s.docs[0].value*(s.monthlyShipments||1)))}
function previewMin(el){invalidate();s.percent=+el.value;$('pct').textContent=s.percent+'%';$('threshold').innerHTML=minimum(Finance.vtx(s.docs[0].value,s.percent));}
