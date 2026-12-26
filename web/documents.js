function docValue(k,v){return k==='qty'?v.toLocaleString('en-IN')+' units':k==='days'?v+' days':k==='value'?usd(v):e(v)}
function buyerStatus(){
 const bc=s.buyerChecks||{};
 const count=[bc.registry,bc.nameMatch,bc.activityMatch].filter(Boolean).length;
 if(s.buyer||count===3)return ['Checklist complete','good'];
 if(count>0)return [count+'/3 checks','blue'];
 return ['Unverified','amber'];
}
function setBuyerCheck(key,val){
 if(!s.buyerChecks)s.buyerChecks={registry:false,nameMatch:false,activityMatch:false,history:'unknown'};
 s.buyerChecks[key]=val;
 s.buyer=Boolean(s.buyerChecks.registry&&s.buyerChecks.nameMatch&&s.buyerChecks.activityMatch);
 invalidate();workspace();
}
function transportReady(){
 const tr=s.transport||{};
 return tr.mode&&tr.mode!=='none'&&Boolean((tr.ref||'').trim())&&Boolean(tr.buyerMatch);
}
function documentView(){
 const d=s.docs[0],all=Finance.issues(s.docs),n=s.docs.filter(Boolean).length;
 const bc=s.buyerChecks||{registry:false,nameMatch:false,activityMatch:false,history:'unknown'};
 const tr=s.transport||{mode:'none',ref:'',buyerMatch:false};
 const tReady=transportReady();
 const [bLabel,bKind]=buyerStatus();
 return `<div class="columns"><div>
 <section class="panel"><div class="row"><h2>Shipment file</h2>${tag((n+(tReady?1:0))+' of 5 records')}</div>
 <p class="muted">${s.demo?'Select a record to review its details.':'Start with the commercial invoice. Other records enable more checks.'}</p>
 <div class="records">${Finance.names.map((t,i)=>{const x=s.docs[i],has=all.some(a=>a.i===i);return `<button class="record" onclick="editDoc(${i})"><span class="fileicon">${icon(x?'FileText':'FileUp',22)}</span><span class="grow">${t}<small>${x?e(x.file):'Upload or enter details'}</small></span>${has?icon('TriangleAlert',20):x?icon('Check',19):icon('Plus',20)}${icon('ChevronRight',17)}</button>`}).join('')}
 <button class="record" onclick="editTransport()"><span class="fileicon">${icon(tReady?'Ship':'FileUp',22)}</span><span class="grow">Transport evidence (AWB / BoL)<small>${tReady?e(Finance.transportModes[tr.mode].split(' (')[0]+' · '+tr.ref):'Courier AWB, Airway Bill or Bill of Lading'}</small></span>${tReady?icon('Check',19):icon('Plus',20)}${icon('ChevronRight',17)}</button></div>
 <div class="row">${btn('Download sample TXT','sampleText()','text','FileDown')}${btn('File guide','fileGuide()','text','CircleHelp')}</div></section>
 ${d?`<section class="panel compact"><div class="row"><h2>Transaction profile</h2>${btn('Edit invoice','editDoc(0)','text','PenLine')}</div>
 ${pair('Buyer',e(d.buyer))}${pair('Bill value',usd(d.value))}${pair('Credit period',d.days+' days')}${pair('Quantity',docValue('qty',d.qty))}
 <div class="formgrid compactgrid">
 <label>Payment instrument<select onchange="s.instrument=this.value;invalidate();workspace()">${Object.entries(Finance.instruments).map(([k,v])=>`<option value="${k}" ${s.instrument===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <label>Monthly shipments to buyer<input type="number" min="1" max="100" step="1" value="${s.monthlyShipments||1}" onchange="s.monthlyShipments=Math.max(1,Math.min(100,Math.round(+this.value||1)));invalidate();workspace()"></label>
 </div>
 ${!s.demo?`<div class="estimate"><div class="row"><b>Estimated gross advance</b>${tag('Illustration','blue')}</div>
 <div class="slider"><label for="quickPct">Advance rate</label><b id="quickRate">${s.percent}%</b><input id="quickPct" type="range" min="70" max="100" value="${s.percent}" oninput="showEstimate(this)"></div>
 <strong id="quickCash" aria-live="polite">${advanceText()}</strong>
 <p class="muted">At ₹${s.fx} per dollar, before fees and any bank repayment. Update the exchange rate in Compare. No offer has been requested.</p></div>`:''}</section>`:''}</div>
 <div><section class="panel"><div class="row"><h2>Document cross-checks</h2>${tag(all.length?all.length+' to review':n===4?'Fields match':'Incomplete',all.length?'amber':n===4?'good':'')}</div>
 ${!d?`<div class="empty">${icon('ScanLine',36)}<h3>Start with a USD invoice</h3><p>Add the buyer, value, quantity and terms. Then compare them against the other records.</p>${btn('Add invoice','editDoc(0)','dark','FileUp')}</div>`:
 all.length?all.map(({i,k,actual,expected})=>`<article class="issue"><h3>${icon('TriangleAlert',17)}${({days:'Payment terms differ',buyer:'Buyer names differ',qty:'Quantities differ',value:'Bill values differ'})[k]}</h3>${pair('Invoice',docValue(k,expected))}${pair(Finance.names[i],docValue(k,actual))}
 <p>${({days:'Check the signed payment terms. Ask for a written amendment if the buyer agreed to a change.',qty:'Confirm whether the shipment was partial. Ask for a corrected record if this is a clerical error.',buyer:'Confirm the contracting legal entity against the original records.',value:'Check partial shipment, freight, insurance and valuation basis. Different values can be legitimate.'})[k]}</p>
 ${s.demo&&((i===1&&k==='days'&&actual===60&&expected===90)||(i===2&&k==='qty'&&actual===1900&&expected===2000))?btn(i===1?'Review sample amendment':'Review corrected packing list','correct('+i+')','light small','FileCheck'):btn('Review record','editDoc('+i+')','light small','FilePenLine')}</article>`).join(''):
 `<div class="spaced">${n===4?note('Compared fields agree','The records are consistent for the selected fields. Transport documents (BoL/AWB) and bank KYC must still be checked by the financier.','green'):note('More records needed','Add '+Finance.names.filter((_,i)=>!s.docs[i]).join(', ').toLowerCase()+' for a full check. You can still explore requirements.')}</div>${s.fixed.map(t=>`<div class="resolved">${icon('CircleCheck',18)} ${e(t)}</div>`).join('')}`}
 </section>
 ${d?`<section class="panel compact"><div class="row"><h2>Buyer identity verification</h2>${tag(bLabel,bKind)}</div>
 <p class="buyer">${e(d.buyer)}</p>
 <p class="muted">${s.demo?'Evidence-based check (no fabricated credit score). Confirm official licence records before shipping or applying.':'Verify company registration on the official registry rather than relying on a country-only score.'}</p>
 <label class="check"><input type="checkbox" ${bc.registry?'checked':''} onchange="setBuyerCheck('registry',this.checked)">Licence active in official business registry</label>
 <label class="check"><input type="checkbox" ${bc.nameMatch?'checked':''} onchange="setBuyerCheck('nameMatch',this.checked)">Registered legal name matches invoice and PO</label>
 <label class="check"><input type="checkbox" ${bc.activityMatch?'checked':''} onchange="setBuyerCheck('activityMatch',this.checked)">Registered business activity matches the goods ordered</label>
 <label>Past payment track record<select onchange="setBuyerCheck('history',this.value)">${[['unknown','New / unverified buyer'],['repeat','Repeat buyer with on-time history'],['new','First-time order (seek extra protection)']].map(([k,v])=>`<option value="${k}" ${bc.history===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <div class="row spaced"><button type="button" class="light small" onclick="importerModal()">${icon('ShieldCheck',16)} Review importer checks</button><button type="button" class="text" onclick="chooseService(s.docs[0].buyer)">Request credit report</button></div></section>`:''}</div></div>${bar('Check eligibility',!d||!!all.length)}`;
}
function advanceText(){
 const gross=s.docs[0].value*s.percent/100;
 return usd(gross)+' · '+inr(gross*s.fx)
}
function showEstimate(el){
 invalidate();s.percent=+el.value;$('quickRate').textContent=s.percent+'%';$('quickCash').textContent=advanceText();
}
function fileGuide(){modal('Preparing your test files',`<p>Use a redacted USD invoice with quantities in consistent units. Upload a TXT file or a selectable-text PDF up to 5 MB. The reader searches the first three pages for labelled fields.</p><pre>${sampleContent()}</pre><p>Review all extracted values. Scanned images, mixed currencies and complex tables require manual entry. Matching fields do not prove the original files are authentic.</p><div class="actions">${btn('Get sample invoice','sampleText()','dark','Download')}</div>`)}
function sampleContent(){return ['Invoice number: ST-2048','Buyer: Creek Pacific Trading LLC','Total: USD 4000','Quantity: 2000 units','Payment terms: Net 90 days'].join('\n')}
function sampleText(){download('Sample-Invoice.txt',sampleContent())}
function correct(i){
 const terms=i===1;
 modal(terms?'Amended purchase order':'Corrected packing list',`<p>${terms?'In this fictional case, the buyer and seller signed an amendment changing the payment period to 90 days.':'In this fictional case, the warehouse confirmed the full shipment of 2,000 units and issued a corrected packing list.'}</p>
 <div class="summary">${pair('Original record',terms?'CT-116 · 60 days':'PL-39 · 1,900 units')}${pair('Replacement record',terms?'CT-116-A · 90 days':'PL-39-R · 2,000 units')}</div>
 ${note('Use authorised records only','This action updates the sample case. It does not change an original document.')}
 <div class="actions">${btn('Use corrected sample','fix('+i+')','dark','Check')}</div>`)}
function fix(i){invalidate();const terms=i===1;Object.assign(s.docs[i],terms?{days:90,file:'Order CT-116-A'}:{qty:2000,file:'Packing list PL-39-R'});s.fixed.push(terms?'Payment amendment reviewed':'Revised packing list reviewed');closeModal();workspace();showMessage('Sample record updated')}
function field(id,label,value,type='text',min=0,max=100000000,st='0.01'){
 return `<label>${label}<input type="${type}" name="${id}" id="v-${id}" value="${e(value??'')}" required ${type==='number'?'min="'+min+'" max="'+max+'" step="'+st+'"':'maxlength="100" pattern=".*\\S.*"'}></label>`;
}
const num=(id,l,v,min,max,st)=>field(id,l,v,'number',min,max,st);
function editDoc(i){
 const x=s.docs[i]||(i===0?{...(s.prefill?{value:s.prefill}:{}),...(s.prefillDays?{days:s.prefillDays}:{}),...(s.prefillBuyer?{buyer:s.prefillBuyer}:{})}:{}), keys=Finance.fields[i];let fname=x.file;
 modal(Finance.names[i],`${i===0&&s.prefillDays?note('Proposed terms','The balance after the deposit and the credit period come from your simulator. Check both against the actual invoice.'):''}<p>Use a redacted test record. Confirm every field against the original document.</p>
 <form id="docForm">
 <label class="drop">${icon('FileUp',22)} Choose or drop a PDF or TXT file<input type="file" id="pick" accept=".pdf,.txt" hidden></label>${i===0?`<div class="row exampleline"><button id="examplePdf" type="button" class="text">${icon('FileText',16)} Read sample PDF</button> <a href="/examples/ST-2048.pdf" target="_blank" rel="noopener" class="out">Preview ${icon("ExternalLink",14)}</a></div>`:''}<p class="muted" id="status" aria-live="polite">${e(fname||'Up to 5 MB. You can also fill in the fields below.')}</p>
 <div class="formgrid">${i===0?field('ref','Invoice number',x.ref):''}${keys.map(k=>k==='buyer'?field(k,Finance.labels[k],x[k]):num(k,Finance.labels[k],x[k],k==='days'?1:0.01,k==='days'?730:100000000,k==='days'?1:.01)).join('')}</div>
 <div class="actions">${s.docs[i]?btn('Remove record','removeDoc('+i+')','text danger'):''}<button class="dark" type="submit">Confirm details</button></div></form>`,()=>{
  const form=$('docForm'),status=$('status');
  let busy=false;
  const drop=form.querySelector('.drop');
  drop.ondragover=ev=>{ev.preventDefault();drop.classList.add('over')};
  drop.ondragleave=()=>drop.classList.remove('over');
  drop.ondrop=ev=>{ev.preventDefault();drop.classList.remove('over');readRecord(ev.dataTransfer.files[0])};
  $('pick').onchange=ev=>readRecord(ev.target.files[0]);
  if(!i)$('examplePdf').onclick=async()=>{
    try{
      const res=await fetch('/examples/ST-2048.pdf');
      if(!res.ok)throw Error();
      await readRecord(new File([await res.blob()],'ST-2048.pdf',{type:'application/pdf'}));
    }catch{status.textContent='Unable to load sample. Check the local server.'}
  };
  async function readRecord(file){
    if(!file||busy)return;busy=true;
    const submit=form.querySelector('[type=submit]');submit.disabled=true;status.textContent='Reading locally…';
    form.querySelectorAll('input:not([type=file])').forEach(t=>t.value='');fname='';
    try{
      if(file.size>5242880||!/[.](pdf|txt)$/i.test(file.name))throw Error();
      let val=/\.pdf$/i.test(file.name)?await readPDF(file):await file.text();
      if(!form.isConnected)return;
      let extracted=Finance.extract(val,i,{allowMixed:true}),found=0;
      const mixed=extracted._mixed;delete extracted._mixed;
      for(let [k,v] of Object.entries(extracted)){if(v){form.elements[k].value=v;found++}}
      fname=file.name;status.textContent=fname+' · '+found+' fields found.'+(mixed?' Mixed INR/USD detected—verify the USD value manually.':' Check the values and complete missing fields.');
    }catch{status.textContent='Unable to read this file. Use a text PDF or TXT under 5 MB, or enter details manually.'}
    finally{submit.disabled=false;busy=false}
  };
  form.onsubmit=ev=>{ev.preventDefault();if(busy)return;let data=Object.fromEntries(new FormData(form));
   for(let k of keys) data[k]=k==='buyer'?data[k].trim():Number(data[k]);
   if(i===0){
     delete s.prefillDays;delete s.prefillBuyer;
     if(s.docs[0]&&(s.docs[0].buyer!==data.buyer||s.docs[0].ref!==data.ref)){
       s.transport={mode:'none',ref:'',buyerMatch:false};
       s.buyerChecks={history:'unknown'};
     }
     delete s.prefill;s.ack=false;s.assigned='unknown';s.include=false;
     if(!s.sampleTerms&&s.docs[0]&&(s.docs[0].buyer!==data.buyer||s.docs[0].ref!==data.ref))s.offers=[];
   }
   s.docs[i]={...data,file:fname||'Manual entry'};s.buyer=false;s.buyerChecks={registry:false,nameMatch:false,activityMatch:false,history:s.buyerChecks?.history||'unknown'};s.fixed=[];s.chosen=null;invalidate();
   closeModal();workspace();if(i===0&&!s.demo)document.querySelector('.estimate')?.scrollIntoView({block:'nearest'});showMessage('Record saved in this tab')}
 });
}
function removeDoc(i){if(!i){s.transport={mode:'none',ref:'',buyerMatch:false};s.buyerChecks={history:'unknown'};s.offers=[];s.sampleTerms=false;s.include=false;s.assigned='unknown';s.ack=false} s.docs[i]=null;s.buyer=false;s.buyerChecks={registry:false,nameMatch:false,activityMatch:false,history:s.buyerChecks?.history||'unknown'};s.fixed=[];s.chosen=null;invalidate();closeModal();workspace()}
function editTransport(){
 const tr=s.transport||{mode:'none',ref:'',buyerMatch:false};
 modal('Transport evidence (AWB / BoL)',`<p>Banks and ITFS platforms require proof of dispatch (Courier AWB for small parcels, Airway Bill, or Bill of Lading) matching the consignee.</p>
 <form id="trForm">
 <label>Dispatch mode<select name="mode">${Object.entries(Finance.transportModes).map(([k,v])=>`<option value="${k}" ${tr.mode===k?'selected':''}>${v}</option>`).join('')}</select></label>
 <label>AWB / BoL number<input type="text" name="ref" value="${e(tr.ref)}" maxlength="100" placeholder="e.g. AWB-DXB-7741 or BL-9920"></label>
 <label class="check"><input type="checkbox" name="buyerMatch" ${tr.buyerMatch?'checked':''}>Consignee name on AWB/BoL matches invoice buyer</label>
 <div class="actions"><button class="dark" type="submit">Save transport check</button></div>
 </form>`,()=>{
  $('trForm').onsubmit=ev=>{ev.preventDefault();const f=ev.target;
   s.transport={mode:f.mode.value,ref:f.ref.value.trim(),buyerMatch:f.buyerMatch.checked};
   invalidate();closeModal();workspace();showMessage('Transport check updated')}
 });
}
