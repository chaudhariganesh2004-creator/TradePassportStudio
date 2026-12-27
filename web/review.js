'use strict';

const reviewToday=(offset=0)=>{
  const d=new Date();
  d.setDate(d.getDate()+offset);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
};
function reviewStart(b){
  return b?{
    sample:b.id,buyer:b.name,country:b.country,source:'Fictional sample · '+b.ref,checked:reviewToday(),next:reviewToday(7),
    status:b.disputes?'disputed':'clear',days:b.terms,value:14000,deposit:2800,open:4000,pastDue:0,
    limit:15000,rate:80,minimum:10000
  }:{sample:'',buyer:'',country:'',source:'',checked:'',next:'',status:'unknown',limit:null};
}
function reviewList(){
  const rows=member.reviews;
  shell('reviews',`<main class="wrap desk accountDesk reviewDesk" id="main">
    <header class="row accountTitle"><div><span class="accessKicker">Export desk</span>
      <h1>Order <em>reviews</em></h1><p>Check your credit limit and a provider’s minimum before you agree to terms.</p></div>
      ${btn('New review',"navigate('review/new')",'dark','Plus')}</header>
    <section class="panel reviewExample"><div><h2>Could a bigger deposit leave you short of finance?</h2>
      <p>Try a fictional $14,000 tile order with $4,000 already outstanding.</p></div>
      ${btn('Try the example',"navigate('review/creek')",'light','ArrowRight')}</section>
    <section class="panel reviewRecords"><h2>Saved snapshots</h2>
      <p>Check dates are reminders in this workspace. No automated monitoring or messages.</p>
      ${rows.length?rows.map((row,i)=>{
        const d=row.data,when=d.next?(d.next<=reviewToday()?'Review due · ':'Check again · ')+d.next:'No follow-up set';
        return `<div class="reviewRecord">
          <a href="#review/${e(row.id)}"><strong>${e(d.buyer)}</strong>
            <small>${d.sample?'Sample':'Your inputs'} · ${usd(d.value)} · Saved ${new Date(row.saved).toLocaleDateString('en-IN')}</small></a>
          <span class="${d.next&&d.next<=reviewToday()?'dueReview':''}">${e(when)}</span>
          <button class="text" onclick="navigate('review/${e(row.id)}')">Open ${icon('ArrowRight',16)}</button>
          <button class="text danger" aria-label="Delete review for ${e(d.buyer)}" onclick="removeReview(${i})">${icon('Trash2',16)}</button>
        </div>`;
      }).join(''):'<p>No reviews yet. Save a snapshot to compare terms later.</p>'}
    </section></main>`);
}
function reviewScreen(key){
  const previous=member.reviews.find(r=>r.id===key);
  const sample=buyerDirectory.find(b=>b.id===(previous?.data.sample||key));
  if(!previous&&!sample&& !['new','search'].includes(key))return reviewList();
  const d=previous?.data||reviewStart(sample);
  if(key==='search'&&!previous)d.buyer=queries.exporters;
  const textbox=(name,label,locked=false)=>`<label>${label}<input name="${name}" maxlength="120" value="${e(d[name])}" ${locked?'readonly':''} ${name==='source'?'placeholder="e.g. Ledger and licence extract"':'required'}></label>`;
  const amount=(name,label,min=0,max=1e8,step=.01)=>`<label>${label}<input type="number" inputmode="decimal" name="${name}" value="${e(d[name])}" min="${min}" max="${max}" step="${step}" ${name==='limit'?'placeholder="Unconfirmed"':'required'}></label>`;
  shell('reviews',`<main class="wrap desk accountDesk reviewDesk" id="main">
    <div class="row reviewTop"><a class="text" href="#reviews">${icon('ArrowLeft',16)} All reviews</a>
    ${sample?`<a class="text" href="#buyer/${sample.id}">View sample buyer report ${icon('FileText',16)}</a>`:''}</div>
    <div class="accountTitle"><h1>Review an <em>order</em></h1>
      <p>${sample?'Fictional example · Edit the figures to test another scenario.':'Use a buyer alias and redacted figures. No live credit checks.'} All amounts in USD.</p>
      <button class="text jumpReview" onclick="$('reviewResult').scrollIntoView()">See the calculation ${icon('ArrowDown',16)}</button>
    </div>
    <div class="reviewLayout">
      <form class="panel reviewInputs" id="reviewInputs" oninput="refreshReview()" onsubmit="event.preventDefault();saveReview()">
        <input type="hidden" name="sample" value="${e(d.sample)}">
        <h2>Buyer &amp; order</h2>
        ${textbox('buyer','Buyer or alias',!!sample)}
        <div class="formgrid">${textbox('country','Country',!!sample)}${amount('days','Payment term (days)',1,730,1)}
          ${amount('value','Order value',0.01)}${amount('deposit','Proposed deposit')}</div>
        <h2>Credit already in use</h2>
        <div class="formgrid">${amount('open','Unpaid invoices') }${amount('pastDue','Of which overdue')}</div>
        ${amount('limit','Your total credit limit for this buyer')}
        <small>Use the ceiling set by your business. Leave blank if unknown. A sample risk level never sets your limit.</small>
        <h2>Financing assumptions</h2>
        <div class="formgrid">${amount('rate','Advance (%)',1,100,1)}${amount('minimum','Minimum advance')}</div>
        <small>Enter the provider’s terms. The <a target="_blank" rel="noopener noreferrer" href="${sources.vtx}">Vayana TradeXchange FAQ ↗</a> lists a $10,000 minimum financed amount. Other providers may differ. The example assumes 80%.</small>
        <h2>Evidence &amp; follow-up</h2>
        <label>Open disputes<select name="status">${[['unknown','Unknown'],['clear','None recorded'],['disputed','Unresolved dispute']].map(([val,label])=>`<option value="${val}" ${val===d.status?'selected':''}>${label}</option>`).join('')}</select></label>
        ${textbox('source','Evidence reference (optional)')}
        <div class="formgrid"><label>Evidence date<input type="date" name="checked" max="${reviewToday()}" value="${e(d.checked)}"></label>
        <label>Next check<input type="date" name="next" value="${e(d.next)}"></label></div>
        <small>Confirm identity independently. A registration alone says nothing about timely payment.
          <a href="https://u.ae/en/information-and-services/business/important-digital-services/inquire-about-licences-names-and-activities" target="_blank" rel="noopener noreferrer">UAE licence lookup ↗</a> ·
          <a href="https://www.gov.uk/guidance/searching-the-companies-house-register" target="_blank" rel="noopener noreferrer">UK Companies House ↗</a></small>
        <button type="button" class="light jumpReview" onclick="$('reviewResult').scrollIntoView()">Check result ${icon('ArrowDown',16)}</button>
        <button class="dark" id="recordReview">${icon('Save',17)} Save snapshot</button>
      </form>
      <section id="reviewResult" aria-live="polite"></section>
    </div></main>`);
  refreshReview();
}
function currentReview(){
  const form=$('reviewInputs');
  if(!form.checkValidity())throw Error('Complete the buyer, order, balances and financing terms. Enter zero for no deposit or no outstanding invoices.');
  const raw=Object.fromEntries(new FormData(form));
  for(const k of ['days','value','deposit','open','pastDue','limit','rate','minimum']){
    raw[k]=raw[k]===''?null:Number(raw[k]);
  }
  return OrderReview.normalize(raw,buyerDirectory);
}
function reviewFindings(d,x){
  const title=d.limit===null?'No buyer limit recorded':x.existingExcess?'Existing debt exceeds your limit':
    x.over?usd(x.over)+' over your buyer limit':'Within your buyer limit';
  const note=x.over===null?'Enter an internal ceiling to test exposure.':x.existingExcess?
    'Even full prepayment leaves '+usd(x.existingExcess)+' above your ceiling. Reconcile old invoices first.':
    x.over?'A total deposit of '+usd(x.required)+' would keep exposure within '+usd(d.limit)+'.':
    'The proposed terms leave '+usd(Math.round((d.limit-x.exposure)*100)/100)+' of unused credit.';
  let route=x.balance===0?'The order is prepaid. There is no balance to finance.':
    x.shortfall?'The proposed advance is '+usd(x.shortfall)+' below the amount entered.':'The amount test is met. The financier still decides eligibility.';
  if(x.conflict)route+=' No deposit meets both constraints at this rate. Ask about a lower minimum or compare your bank’s written terms. Keep the buyer limit in place.';
  else if(x.over&&x.required!==null)route+=' With the revised deposit, the potential advance is '+usd(x.adjustedAdvance)+'.';
  return {title,note,route};
}
function refreshReview(){
  const target=$('reviewResult');
  let d;
  try{d=currentReview()}catch(error){
    target.innerHTML=`<div class="panel reviewEmpty"><h2>Check the proposed terms</h2><p>${e(error.message)}</p><p>We’ll compare total buyer exposure with your own ceiling, then test the remaining receivable against your financing terms.</p></div>`;
    return;
  }
  const x=OrderReview.calculate(d),f=reviewFindings(d,x);
  target.innerHTML=`<div class="reviewLead"><span class="accessKicker">Exposure after this order</span><h2>${f.title}</h2>
    <p>${f.note}</p>
    <div class="exposureMath"><span>Unpaid invoices<b>${usd(d.open)}</b></span> + <span>New balance<b>${usd(x.balance)}</b></span> = <span>Total exposure<b>${usd(x.exposure)}</b></span></div>
    </div>
    <div class="panel reviewDecision">
    <h2>${x.conflict?'Credit and funding terms conflict':'Financing check'}</h2>
    ${pair('Potential advance at '+d.rate+'%',usd(x.advance))}
    ${pair('Minimum financed amount',usd(d.minimum))}
    ${x.over&&x.required!==null?pair('With a '+usd(x.required)+' deposit',usd(x.adjustedAdvance)+(x.adjustedGap?' · '+usd(x.adjustedGap)+' short':'')):''}
    <p>${f.route}</p>
    <small>Assumes the deposit clears before shipment and only the remaining invoice is financed. Excludes fees. Confirm the financing base in writing.</small>
    <h3>${x.blockers.length?'Review before extending credit':'Next check'}</h3>
    ${x.blockers.length?`<ul>${x.blockers.map(line=>`<li>${line}</li>`).join('')}</ul>`:'<p>Recheck your ledger before dispatch. Confirm invoice acceptance and any existing assignment with the financier.</p>'}
    ${d.next&&d.next<=reviewToday()?'<p class="dueReview">Your scheduled check is due. Update the evidence before relying on it.</p>':''}
    <div class="actions">${btn('Save snapshot','saveReview()','dark','Save')}
      ${btn('Buyer message','reviewLetter()','light','FilePenLine')}
      ${x.balance>0?btn('Financier enquiry','providerLetter()','light','Landmark'):''}
      ${btn('Download review','reviewFile()','text','Download')}</div>
    <p class="reviewFoot">Planning only. No credit decision, insurance or financing offer. Nothing is sent.</p>
    </div>`;
}
function providerLetter(){
  const d=currentReview(),x=OrderReview.calculate(d);
  const text=['Dear trade finance team,',
    'I am comparing terms for a prospective export order. The projected invoice balance after the proposed deposit is '+usd(x.balance)+' on '+d.days+'-day terms.',
    x.over&&x.required!==null?'We are also considering a revised invoice balance of '+usd(Math.round((d.value-x.required)*100)/100)+'.':'',
    'Is your minimum based on the gross invoice, outstanding balance or financed amount? Can you consider this size of invoice? Please confirm the advance rate and whether a partial deposit changes eligibility.',
    'Please list buyer acceptance, prior assignment and document requirements, recourse, fees, interest basis and indicative timing. We will review these before sharing transaction records.',
    'This is a request for indicative information only.',
    'Kind regards,\nExport team'].filter(Boolean).join('\n\n');
  modal('Financier enquiry',`<p>Review the amounts before sharing. This draft omits names, internal limits and ledger details. No application has been submitted.</p><pre class="letter">${e(text)}</pre>
    <button class="dark" id="providerFile">Download draft</button>`,()=>{
      $('providerFile').onclick=()=>download('Indicative-terms-request.txt',text);
    });
}
function reviewLetter(){
  const d=currentReview(),x=OrderReview.calculate(d);
  const proposed=x.required===null?null:Math.max(x.required,d.deposit);
  const terms=proposed===d.value?'Would you consider full payment before shipment?':
    'Could we agree on '+(proposed?usd(proposed)+' before shipment and the balance':'payment')+' within '+d.days+' days of the invoice date?';
  const text=['Dear '+d.buyer+',','Regarding our proposed order of '+usd(d.value)+', please confirm your registered legal name and who will approve the invoice.',
    d.pastDue?'Please share the settlement status of outstanding invoices.':'',
    d.status!=='clear'?'Please confirm whether any disputes are unresolved and how they will be addressed.':'',
    x.blockers.length||d.next&&d.next<=reviewToday()?'We will confirm payment terms after reviewing these details.':terms+(x.shortfall||x.conflict?' This proposal is subject to our final review.':''),
    'Kind regards,\n'+member.profile.company].filter(Boolean).join('\n\n');
  modal('Buyer message',`<p>Check names and dates before sharing. Internal limits and financing details are excluded.</p><pre class="letter">${e(text)}</pre>
    <button class="dark" id="reviewLetterFile">Download draft</button>`,()=>{
      $('reviewLetterFile').onclick=()=>download('Buyer-questions.txt',text);
    });
}
function reviewFile(){
  const d=currentReview(),x=OrderReview.calculate(d),f=reviewFindings(d,x);
  download('TradePassport-order-review.txt',[
    'PRIVATE ORDER REVIEW · '+(d.sample?'FICTIONAL SAMPLE':'EXPORTER INPUTS')+' · '+reviewToday(),
    d.buyer+' · '+d.country+' · '+d.days+' days',
    'Order '+usd(d.value)+' · Deposit '+usd(d.deposit)+' · Unpaid invoices '+usd(d.open)+' · Overdue '+usd(d.pastDue),
    'Exposure '+usd(x.exposure)+' · Internal ceiling '+(d.limit===null?'unknown':usd(d.limit)),
    f.title,f.note,
    'Potential advance '+usd(x.advance)+' at '+d.rate+'% · Minimum '+usd(d.minimum),
    f.route,
    x.over&&x.required!==null?'After revising the deposit: '+usd(x.adjustedAdvance)+' potential advance.':'',
    'Disputes: '+d.status,'Source: '+(d.source||'unconfirmed')+' · Evidence date: '+(d.checked||'unconfirmed'),
    'Next check: '+(d.next||'not set'),...x.blockers,
    'Assumes cleared deposit. Financing on unpaid balance only, before fees. No independent verification or credit approval.'
  ].filter(Boolean).join('\n'));
}
async function saveReview(){
  const form=$('reviewInputs');
  if(form.dataset.saving||!form.reportValidity())return;
  try{
    const record=currentReview();
    form.dataset.saving='yes';
    await updateAccount('reviews',{record});
    if(form.isConnected){navigate('reviews');showMessage('Review saved.')}
  }catch(error){showMessage(error.message)}
  finally{delete form.dataset.saving}
}
async function removeReview(i){
  const entry=member.reviews[i];
  if(!entry||!confirm('Delete this saved snapshot for '+entry.data.buyer+'?'))return;
  try{
    await updateAccount('reviews',{remove:entry.id});
    if(location.hash==='#reviews')reviewList();
  }catch(error){showMessage(error.message)}
}
