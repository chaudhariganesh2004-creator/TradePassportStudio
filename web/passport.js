'use strict';

const profileKey='tradepassport.exporter.v1';
const passportKeys={exporter:profileKey,importer:'tradepassport.importer.v1'};
function readPassport(role){
  if(!member)return null;
  try {
    const p=JSON.parse(localStorage.getItem(memberKey(passportKeys[role]))||'null');
    const valid=k=>typeof p[k]==='string' && p[k].trim() && p[k].length<=100;
    if(!p || !['business','email','iec','evidence','reviewed'].every(valid) || !Number.isFinite(Date.parse(p.reviewed)))return null;
    // Earlier exporter records remain usable until their owner completes the new review.
    if(!p.id)return role==='exporter' && !p.role ? p : null;
    if(p.role!==role || !valid('person') || !valid('country') || !valid('id') ||
      !p.id.startsWith(role==='exporter'?'TP-EX-':'TP-IM-') || !validCredit(p.credit))return null;
    return p;
  } catch { return null; }
}
function readExporter(){return readPassport('exporter')}

function validCredit(c){
  const number=n=>Number.isFinite(n)&&n>=0&&n<=1e12;
  return !!c && ((c.due===null && c.late===null) ||
    (number(c.due)&&number(c.late)&&Number.isInteger(c.due)&&Number.isInteger(c.late)&&c.late<=c.due)) &&
    ((c.cash===null && c.bills===null)||(number(c.cash)&&number(c.bills)));
}
function creditReview(c){
  if(!validCredit(c))return null;
  const history=c.due===null?'Not provided':c.due===0?'No payments due':
    `${c.due-c.late} of ${c.due} on time`;
  let coverage=c.bills===null?'Not provided':'No payments due';
  if(c.bills>0){
    const ratio=c.cash/c.bills;
    coverage=ratio.toFixed(2)+'×';
    if(ratio>0 && ratio<.01)coverage='<0.01×';
    if(ratio<1 && ratio>=.995)coverage='<1.00×';
  }
  const findings=[];
  if(c.late>0)findings.push(`Late or overdue payments · ${c.late}. Check settlement dates and any unresolved balances.`);
  if(c.bills>c.cash)findings.push('Available cash falls short of payments due in the next 30 days. Review expected receipts and due dates.');
  if(!c.due)findings.push('Payment history is unassessed. You can add supplier references or payment records when available.');
  if(!c.bills)findings.push('Cash coverage is unassessed without a positive amount due.');
  const title=c.late>0 || c.bills>c.cash?'Items to review':!c.due||!c.bills?'Limited information':'On time and covered';
  if(!findings.length)findings.push('All reported payments were on time and current cash covers the next 30 days of payments.');
  return {history,coverage,title,findings};
}
function creditInputs(c={}){
  const input=(key,label,step)=>`<label>${label}<input type="number" name="${key}" min="0" max="1000000000000" step="${step}" value="${e(c[key])}"></label>`;
  return `<h3>Credit self check</h3><p>Optional. Enter both figures in a pair or leave both blank if unknown. Use the same currency for both amounts.</p>
    <div class="formgrid">
    ${input('due','Payments due in the last 12 months (count)',1)}
    ${input('late','Of those, late or still overdue (count)',1)}
    ${input('cash','Available cash today',.01)}
    ${input('bills','Amount due in the next 30 days',.01)}
    </div>`;
}
function recordName(name){
  return String(name??'').normalize('NFKC').toLowerCase().trim().replace(/\s+/g,' ');
}
function editPassport(role){
  const a=member?.role===role?member.profile:{};
  const p=readPassport(role)||{person:a.name,business:a.company,email:a.email,country:a.country,iec:a.registration}, exporting=role==='exporter';
  modal(exporting?'Exporter passport':'Importer passport',`<form id="identityForm">
    <p>Use fictional or redacted details. Anyone using this browser can access the saved profile. Do not enter personal ID numbers or bank details.</p>
    <div class="formgrid">
      ${field('person','Your name',p.person)}
      ${field('business','Legal trading name',p.business)}
      ${field('email','Business email',p.email,'email')}
      ${field('country','Country of registration',p.country)}
      ${field('iec',exporting?'IEC or exemption reference':'Trade registration reference',p.iec)}
      ${field('evidence','Record checked (e.g. licence)',p.evidence)}
    </div>
    ${p.id?'<p class="muted">Registration and country are fixed for this ID.</p>':''}
    <div class="recordCheck">
      ${field('recordName','Legal trading name on the record',p.id?p.business:'')}
      <small>Copy the name from your record to compare it with the trading name above. This check uses the text you enter.</small>
    </div>
    ${creditInputs(p.credit)}
    <label class="check"><input name="consent" type="checkbox" required>I checked the name and registration against the record shown and agree to save this profile and self check in this browser.</label>
    <p id="profileError" role="alert" hidden></p>
    <div class="actions"><button class="dark">${p.id?'Update passport':'Create passport'} ${icon('ArrowRight',16)}</button></div>
  </form>`,()=>{
    if(p.id){
      $('v-iec').readOnly=true;
      $('v-country').readOnly=true;
    }
    $('identityForm').onsubmit=event=>{
      event.preventDefault();
      const data=new FormData(event.target);
      const fail=message=>{
        const error=$('profileError');
        error.hidden=false;
        error.textContent=message;
        error.scrollIntoView({block:'nearest'});
      };
      const profile={role,reviewed:new Date().toISOString(),credit:{}};
      for(const key of ['person','business','email','country','iec','evidence']){
        profile[key]=String(data.get(key)||'').trim();
        if(!profile[key]||profile[key].length>100)return fail('Enter all six identity details.');
      }
      if(recordName(data.get('recordName'))!==recordName(profile.business)){
        return fail('The legal names differ. Check spelling and company suffixes against your record.');
      }
      if(p.id && (recordName(p.iec)!==recordName(profile.iec) || recordName(p.country)!==recordName(profile.country))){
        return fail('This ID belongs to the original registration and country. To register a different business, remove the old passport and create a new one.');
      }
      for(const key of ['due','late','cash','bills']){
        const value=data.get(key);
        profile.credit[key]=value===''||value==null?null:Number(value);
      }
      if(!validCredit(profile.credit))return fail('Enter both figures in each pair. Late payments cannot exceed total payments due.');
      if(!data.has('consent'))return fail('Confirm the identity check and local storage first.');
      profile.id=p.id||'TP-'+(exporting?'EX-':'IM-')+crypto.randomUUID().replaceAll('-','').slice(0,12).toUpperCase();
      try {localStorage.setItem(memberKey(passportKeys[role]),JSON.stringify(profile));}
      catch {return fail('Browser storage is unavailable. Your details were not saved.');}
      closeModal();
      passportScreen(role);
    };
  });
}
function deletePassport(role){
  modal('Remove '+role+' passport?',`<p>This removes this profile, its local ID and credit self check. Existing invoices and drafts keep their own records.</p>
    <div class="actions">${btn('Cancel','closeModal()','light')}<button class="dark" id="removeProfile">Remove passport</button></div>`,()=>{
    $('removeProfile').onclick=()=>{
      try {localStorage.removeItem(memberKey(passportKeys[role]));}
      catch {return showMessage('Unable to access browser storage.');}
      closeModal();
      passportScreen(role);
    };
  });
}

function identityPanel(role,p){
  const exporting=role==='exporter', label=exporting?'Exporter':'Importer';
  const review=p?.id?creditReview(p.credit):null;
  return `<div class="passportLayout">
    <section class="passportIdentity">
      <div class="row"><span>${label} profile</span>${icon('ShieldCheck',26)}</div>
      ${p?`<h2>${e(p.business)}</h2>
        ${p.id?`<strong class="passportId">${e(p.id)}</strong><p>${e(p.person)} · ${e(p.country)}</p>`:'<p>Update your existing details to create a reusable ID in this browser.</p>'}
        ${pair('Email',e(p.email))}
        ${pair(exporting?'IEC / exemption':'Registration',e(p.iec))}
        ${pair('Evidence',e(p.evidence))}
        ${p.id?pair('Entered names','Match'):''}
        ${pair('Checked by you',e(new Date(p.reviewed).toLocaleDateString('en-IN')))}`:
        `<h2>Create your ${role} ID</h2><p>Check your name and business registration against your records once. Reuse your ID and contact details in ${exporting?'buyer enquiries and financing drafts':'supplier sourcing briefs'} with your permission.</p>`}
      <div class="actions">${btn(p?'Update details':'Create passport',`editPassport('${role}')`,'light','PenLine')}
        ${p?btn('Remove',`deletePassport('${role}')`,'text','Trash2'):''}</div>
    </section>
    <section class="panel creditPanel">
      <div class="kicker">Credit self check</div>
      ${review?`<h2>${review.title}</h2>
        ${pair('Payments · past 12 months',e(review.history))}
        ${pair('Cash coverage · next 30 days',e(review.coverage))}
        ${review.findings.map(text=>`<p>${text}</p>`).join('')}`:
        `<h2>Review your payment record</h2>
        <p>Compare the number of payments made on time over the past year with the total due. See how much of the next 30 days of bills your available cash covers.</p>
        <p>You can create an ID without payment history. Missing figures remain unassessed.</p>`}
      <p class="muted">Based on your entries only. TradePassport does not verify identity or issue a bureau score, credit rating or lending decision. Financial figures stay out of service drafts.</p>
    </section>
  </div>`;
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
function passportScreen(role='exporter'){
  const p=readPassport(role), invoice=s?.docs[0], exporting=role==='exporter';
  const checks=invoice?shipmentChecks(s):[];
  shell('passport',`<main class="wrap desk tools" id="main">
    <div class="toolTitle"><h1>Trade <em>passport</em></h1>
      <p>Save one profile per role in this browser. You choose what to reuse each time.</p>
    </div>
    <nav class="passportRoles" aria-label="Passport role">
      <a href="#passport" ${exporting?'aria-current="page"':''}>Exporter</a>
      <a href="#importer-passport" ${!exporting?'aria-current="page"':''}>Importer</a>
    </nav>
    ${identityPanel(role,p)}
    <div class="actions passportNext">
      ${exporting?`<a href="#exporters" class="text">Buyer research ${icon('ArrowRight',16)}</a>
        <a href="#finance" class="text">Trade finance ${icon('ArrowRight',16)}</a>`:
        `<a href="#importers" class="text">Find suppliers ${icon('ArrowRight',16)}</a>`}
      <a href="#requests" class="text">View saved requests ${icon('ArrowRight',16)}</a>
    </div>
    ${exporting?`<div class="passportLayout">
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
    <section class="panel passportSaved">
      <div class="row"><h2>Saved shipments</h2><a href="#invoices" class="text">All invoices ${icon('ArrowRight',15)}</a></div>
      <p>Open the original case to reuse its records for another enquiry. Each application requires a fresh review.</p>
      ${saved.length?saved.map(({data},i)=>`<div class="row shipmentPick"><div><b>${e(data.docs[0].ref)} · ${usd(data.docs[0].value)}</b>
        <small>${e(data.docs[0].buyer)} · ${data.demo?'Sample':canReuseShipment(data)?'Checks completed':'Review needed'}</small></div>
        ${btn('Open','loadCase('+i+')','light small','ArrowUpRight')}</div>`).join(''):'<p class="muted">Use Save case in the bill workspace to list a shipment here.</p>'}
    </section>
    </div>`:''}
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
      <span>Use ${e(p.business)} and ${e(p.email)}<small>Include IEC / exemption · ${e(p.iec)}${p.id?` · ${e(p.id)}`:''}</small></span></label>`:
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
  if(p&&data.has('reuseProfile')){
    lines.push('Exporter IEC / exemption • '+p.iec);
    if(p.id)lines.push('Exporter passport • '+p.id);
  }
  if(data.has('reuseShipment')&&canReuseShipment(bill))lines.push(...shipmentSummary(bill));
  return lines;
}
