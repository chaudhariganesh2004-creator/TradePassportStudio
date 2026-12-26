'use strict';

const profileKey='tradepassport.exporter.v1';
function readExporter(){
  try {
    const item=JSON.parse(localStorage.getItem(profileKey)||'null');
    const keys=['business','email','iec','evidence','reviewed'];
    if(!item || !keys.every(k=>typeof item[k]==='string' && item[k].trim() && item[k].length<=100))return null;
    return item;
  } catch { return null; }
}
function editExporter(){
  const p=readExporter()||{};
  modal('Exporter details',`<form id="exporterDetails">
    <p>Use a redacted example. Anyone with access to this browser profile can read these details.</p>
    <div class="formgrid">
      ${field('business','Exporter legal name',p.business)}
      ${field('email','Business email',p.email,'email')}
      ${field('iec','IEC or exemption reference',p.iec)}
      ${field('evidence','Record checked (e.g. IEC extract)',p.evidence)}
    </div>
    <label class="check"><input type="checkbox" required>I checked these details against my records and agree to save them in this browser.</label>
    <div class="actions"><button class="dark">Save passport</button></div>
  </form>`,()=>{
    $('exporterDetails').onsubmit=event=>{
      event.preventDefault();
      const profile={reviewed:new Date().toISOString()};
      for(const [key,value] of new FormData(event.target))profile[key]=value.trim();
      try {localStorage.setItem(profileKey,JSON.stringify(profile));}
      catch {return showMessage('Browser storage is unavailable. Your details were not saved.');}
      closeModal();
      passportScreen();
    };
  });
}
function deleteExporter(){
  modal('Remove exporter details?',`<p>This removes the saved profile from this browser. Existing invoices and application drafts keep their own records.</p>
    <div class="actions">${btn('Cancel','closeModal()','light')}<button class="dark" id="removeProfile">Remove details</button></div>`,()=>{
    $('removeProfile').onclick=()=>{
      try {localStorage.removeItem(profileKey);}
      catch {return showMessage('Unable to access browser storage.');}
      closeModal();
      passportScreen();
    };
  });
}
function shipmentChecks(bill){
  const tr=bill.transport, buyer=bill.buyerChecks;
  return [
    ['Invoice and three supporting records match',bill.docs.every(Boolean)&&!Finance.issues(bill.docs).length],
    ['Transport reference and consignee checked',!!(tr?.mode && tr.mode!=='none' && tr.ref?.trim() && tr.buyerMatch)],
    ['Buyer identity checklist complete',!!(buyer?.registry && buyer.nameMatch && buyer.activityMatch)],
    ['Buyer willing to acknowledge',bill.ack===true],
    ['No prior financing declared',bill.assigned==='no']
  ];
}
function canReuseShipment(bill){
  return !bill.demo && shipmentChecks(bill).every(([,ok])=>ok);
}
function shipmentSummary(bill){
  const invoice=bill.docs[0];
  return [
    'Shipment records reviewed by exporter for '+invoice.ref,
    'Matched purchase order, packing list and shipping bill • '+invoice.qty+' units',
    'Transport • '+Finance.transportModes[bill.transport.mode]+' • '+bill.transport.ref,
    'Consignee checked • Buyer willing to acknowledge • No prior financing declared'
  ];
}
function passportScreen(){
  const p=readExporter(), invoice=s?.docs[0];
  const checks=invoice?shipmentChecks(s):[];
  shell('passport',`<main class="wrap desk tools" id="main">
    <div class="toolTitle"><h1>Trade passport</h1>
      <p>Review business details once and choose what to reuse for each application. Checks are recorded by you. Providers verify the evidence independently.</p>
    </div>
    <div class="passportLayout">
      <section class="passportIdentity">
        <div class="row"><span>Exporter profile</span>${icon('ShieldCheck',26)}</div>
        ${p?`<h2>${e(p.business)}</h2>
          <p>${e(p.email)}</p>
          ${pair('IEC / exemption',e(p.iec))}${pair('Evidence',e(p.evidence))}
          ${pair('Reviewed by you',e(new Date(p.reviewed).toLocaleDateString('en-IN')))}`:
          `<h2>Set up your exporter details</h2><p>Save your company name, business email and registration reference in this browser. Use redacted examples.</p>`}
        <div class="actions">${btn(p?'Update details':'Create passport','editExporter()','light','PenLine')}
          ${p?btn('Remove','deleteExporter()','text','Trash2'):''}</div>
      </section>
      <section class="panel">
        <div class="row"><h2>Shipment evidence</h2>${invoice?tag(s.demo?'Sample only':checks.filter(([,ok])=>ok).length+' of 5 checks','blue'):''}</div>
        ${invoice?`<p>${e(invoice.ref)} · ${e(invoice.buyer)} · ${usd(invoice.value)}</p>
          <ul class="passportChecks">${checks.map(([label,ok])=>`<li class="${ok?'done':''}">${icon(ok?'CircleCheck':'CircleDashed',17)}${label}</li>`).join('')}</ul>
          <p class="muted">${s.demo?'Sample data is for practice. Use a user-entered bill for reusable evidence.':canReuseShipment(s)?'You can include this shipment summary in a draft after review.':'Complete the checks in Documents and Eligibility to reuse the shipment summary.'}</p>
          <div class="actions">${btn('Review bill','go(0)','light','FileSearch')}
            ${canReuseShipment(s)?btn('Review application','reviewPassportApplication()','dark','ArrowRight'):btn('Check eligibility','go(1)','text','ArrowRight')}</div>`:
          `<p>Open a saved invoice below or start a bill to check the purchase order, shipment records and buyer acknowledgement.</p>
          <div class="actions">${btn('Start a bill','restart(false)','dark','FilePlus2')}</div>`}
      </section>
    </div>
    <section class="panel passportSaved">
      <div class="row"><h2>Saved shipments</h2><a href="#invoices" class="text">All invoices ${icon('ArrowRight',15)}</a></div>
      <p>Open the original case to reuse its records for another enquiry. Each application requires a fresh review.</p>
      ${saved.length?saved.map(({data},i)=>`<div class="row shipmentPick"><div><b>${e(data.docs[0].ref)} · ${usd(data.docs[0].value)}</b>
        <small>${e(data.docs[0].buyer)} · ${data.demo?'Sample':canReuseShipment(data)?'Checks completed':'Review needed'}</small></div>
        ${btn('Open','loadCase('+i+')','light small','ArrowUpRight')}</div>`).join(''):'<p class="muted">Use Save case in the bill workspace to list a shipment here.</p>'}
    </section>
  </main>`);
}
function reviewPassportApplication(){
  s.include=false;
  invalidate();
  go(3);
}

// Keep permissions scoped to this form. Only the selected fields enter the draft.
function passportChoices(p,bill){
  return `<fieldset class="reuseChoices">
    <legend>Reuse from trade passport</legend>
    ${p?`<label class="check"><input type="checkbox" name="reuseProfile">
      <span>Use ${e(p.business)} and ${e(p.email)}<small>Include IEC / exemption · ${e(p.iec)}</small></span></label>`:
      '<p class="muted">To reuse company details, first create a profile in Trade passport.</p>'}
    ${canReuseShipment(bill)?`<label class="check"><input type="checkbox" name="reuseShipment">
      <span>Include checked shipment details<small>${e(shipmentSummary(bill).join(' · '))}</small></span></label>`:
      '<p class="muted">Shipment reuse requires a user-entered bill with all five passport checks.</p>'}
    </fieldset>`;
}
function connectPassport(form,p){
  if(!p)return;
  const {reuseProfile,business,contact}=form.elements;
  let previous;
  reuseProfile.onchange=()=>{
    if(reuseProfile.checked)previous=[business.value,contact.value];
    [business.value,contact.value]=reuseProfile.checked?[p.business,p.email]:previous;
    business.readOnly=contact.readOnly=reuseProfile.checked;
  };
}
function passportLines(data,p,bill){
  const lines=[];
  if(p&&data.has('reuseProfile'))lines.push('Exporter IEC / exemption • '+p.iec);
  if(data.has('reuseShipment')&&canReuseShipment(bill))lines.push(...shipmentSummary(bill));
  return lines;
}
