function pending(){
 const a=Finance.names.filter((_,i)=>!s.docs[i]);
 if(typeof transportReady==='function'&&!transportReady())a.push('Transport evidence (Courier AWB / Airway Bill / BoL) & consignee match');
 if(!s.buyer)a.push('Complete 3-point buyer licence & activity check');
 if(!s.ack)a.push('Buyer acknowledgement where required');
 if(s.assigned!=='no')a.push('Bank confirmation of prior claims');
 a.push('Provider-specific KYC and onboarding');
 if(!selected()||s.sampleTerms||s.demo)a.push('Written financing quotation');
 if(s.route==='vtx'&&!Finance.vtx(s.docs[0].value,s.percent).passes)a.push('Below $10,000 Vayana minimum (confirm recurring facility or alternative route)');
 return a;
}
function application(){
 const d=s.docs[0],q=selected(),product=Finance.recommendProduct({instrument:s.instrument,days:d.days});
 return `<div class="columns leftwide"><div><section class="panel">
 <div class="row"><h2>Exporter review summary</h2>${tag('Draft only','blue')}</div>
 ${pair('Recommended product',e(product.primary))}${pair('Enquiry route',routes[s.route].label)}${pair('Invoice',e(d.ref))}${pair('Buyer',s.include?e(d.buyer):'Withheld until consent')}${pair('Invoice amount',usd(d.value))}${pair('Monthly shipments',String(s.monthlyShipments||1)+' bills')}${pair('Payment period',d.days+' days')}${pair('Selected scenario',q?e(q.name)+(s.sampleTerms?' (sample)':''):'Request terms')}
 ${q?pair('Cash needed',inr(s.need))+pair('Estimated usable cash',inr(q.cash),'total')+pair('Estimated balance later',inr(q.later))+pair('Financing cost · '+q.apr+'% APR',inr(q.cost)):''}
 <h3 class="sectionhead">Records reviewed</h3>${s.docs.map((x,i)=>x?pair(Finance.names[i],'Reviewed'):'').join('')}${typeof transportReady==='function'&&transportReady()?pair('Transport ('+Finance.transportModes[s.transport.mode].split(' (')[0]+')',e(s.transport.ref)):''}
 <h3 class="sectionhead">Still to confirm</h3>${pending().map(f=>`<p class="todo">${icon('CircleDashed',16)} ${f}</p>`).join('')}</section></div>
 <aside><section class="panel"><h2>Review & apply</h2>
 <a class="text" href="#passport">${icon('ShieldCheck',16)} Review trade passport</a><p>Use this summary to discuss the case with your bank or a GIFT City provider. Buyer identity stays masked unless you opt in below.</p>
 <label class="check"><input type="checkbox" ${s.include?'checked':''} onchange="s.include=this.checked;invalidate();workspace()">Include buyer’s legal name in my copy</label>
 <label class="check"><input type="checkbox" ${s.consent?'checked':''} onchange="s.consent=this.checked;workspace()">I reviewed the figures and understand that this is a draft. Nothing will be submitted.</label>
 <div class="stack"><button class="dark" ${s.consent&&s.assigned!=='yes'?'':'disabled'} onclick="applyForFinance()">${icon('FilePlus2')} Prepare application</button><button class="light" ${s.consent?'':'disabled'} onclick="reviewLetter()">${icon('FileText')} Preview enquiry</button><button class="light" onclick="copyAudit()" ${s.consent?'':'disabled'}>${icon('Send')} Copy WhatsApp audit</button><button class="light" onclick="saveReport()" ${s.consent?'':'disabled'}>${icon('Download')} Download summary</button><button class="light" onclick="window.print()" ${s.consent?'':'disabled'}>${icon('Printer')} Print or save PDF</button></div>
 ${s.report?'<p class="positive">Draft generated locally. No application sent.</p>':''}</section>
 ${note(s.assigned==='yes'?'Existing claim flagged':'Regulatory & privacy boundary',s.assigned==='yes'?'Stop. Resolve the prior assignment with your bank before seeking any new funding.':'TradePassport prepares readiness packs only. Formal KYC, underwriting, FEMA reconciliation and disbursement happen directly through the regulated bank or GIFT IFSC partner.',s.assigned==='no'?'':'warn')}
 <div class="actions">${btn('All invoices',"navigate('invoices')",'light','Files')}${btn('New bill','restart(false)','light','Plus')}</div></aside></div>
 <div class="footbar row">${btn('Back to offers','go(2)','text','ArrowLeft')}${btn('Overview',"navigate('overview')",'text','')}</div>`
}
function download(name,str){
 const url=URL.createObjectURL(new Blob(['\uFEFF'+str],{type:'text/plain;charset=utf-8'}));let a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
async function copyAudit(){
 if(!s.consent)return;
 const d=s.docs[0],q=selected(),product=Finance.recommendProduct({instrument:s.instrument,days:d.days});
 const todo=pending();
 const msg=[
   '*TradePassport · 1-Bill Readiness Audit*',
   `Invoice: ${d.ref} (${usd(d.value)} · ${d.days} days)`,
   `Buyer: ${s.include?d.buyer:'Masked until consent'}`,
   `Recommended route: ${product.primary} → ${routes[s.route].label}`,
   `Vayana $10k min check: ${Finance.vtx(d.value,s.percent).passes?'Meets $10k minimum':'Below $10k (need '+Math.ceil(10000/Math.max(d.value*s.percent/100,0.01))+'+ recurring bills or AD bank quote)'}`,
   q?`Best fit (${q.name}): ${inr(q.cash)} usable today (${q.apr}% APR, cost ${inr(q.cost)})`:'Quotes: Pending written bank/factor quote',
   todo.length?'Pending checks:\n'+todo.map(x=>'• '+x).join('\n'):'All readiness checks complete.',
   '_Draft readiness summary only — no application submitted._'
 ].join('\n');
 try{
   if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(msg);showMessage('WhatsApp audit copied to clipboard.');return}
 }catch{}
 modal('WhatsApp-ready audit',`<p>Copy and share this summary with the exporter or bank relationship manager.</p><pre class="letter">${e(msg)}</pre>`);
}
function saveReport(){
 if(!s.consent)return;
 const d=s.docs[0], q=selected(), product=Finance.recommendProduct({instrument:s.instrument,days:d.days});
 let lines=['TRADEPASSPORT   /   EXPORTER READINESS REVIEW','DRAFT ONLY   |   '+(s.demo?'Illustrative sample':'User-entered case')+(s.sampleTerms?' · Fictional offers':'')+'   |   '+new Date().toLocaleDateString('en-IN'),'Export from India','Recommended product   '+product.primary,'Enquiry route   '+routes[s.route].label,'No provider submission or financing approval.','','Invoice   '+d.ref,'Buyer   '+(s.include?d.buyer:'Withheld'),'Value   '+usd(d.value),'Monthly shipments   '+(s.monthlyShipments||1),'Quantity   '+d.qty+' units','Payment term   '+d.days+' days','','DOCUMENTS REVIEWED',...s.docs.map((x,i)=>Finance.names[i]+'   '+(x?'Present':'Missing')),...s.fixed,'','PRIOR CLAIM   '+s.assigned.toUpperCase(),'Confirm ownership and prior borrowing before seeking funding.','','CASH REQUIREMENT   '+inr(s.need),'INR per USD   '+s.fx,'Packing credit   '+inr(s.credit)];
 for(let x of offers())lines.push('',x.name+(q?.id===x.id?'   [SELECTED]':''),'Advance   '+x.pct+'%   '+inr(x.advance),'Upfront charges   '+inr(x.fee),'Interest at '+x.rate+'% on '+x.basis+'-day basis   '+inr(x.interest),'Effective APR   '+x.apr+'%','Cash now   '+inr(x.cash),'Balance later   '+inr(x.later),'Cost   '+inr(x.cost),'Surplus / shortfall   '+inr(x.gap));
 lines.push('','PUBLISHED CHECKS','Vayana TradeXchange   US$10,000 minimum financed. At '+s.percent+'%: '+usd(Finance.vtx(d.value,s.percent).financing),sources.vtx,'M1NXT   confirm buyer acceptance, size and onboarding',sources.m1,'India Exim Finserve   confirm buyer and bank adjustments',sources.exim,'','OUTSTANDING',...pending().map(x=>'- '+x),'','Confirm recourse, fees, payment dates, bank claims and any government support independently.','Estimated figures assume on-time payment, no exchange-rate movement and interest at settlement. No subsidy assumed unless verified. This draft includes no original documents.');
 download('TradePassport-Review.txt',lines.join('\r\n'));s.report=true;workspace();showMessage('Draft ready. Nothing was submitted.')
}
