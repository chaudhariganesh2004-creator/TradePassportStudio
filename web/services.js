'use strict';
const plans=[
  ['Creditworthiness Report','₹499','per company','Company identity research, payment behaviour, financial indicators, available records and evidence gaps'],
  ['Personal Export Assistance','₹999','per order','Company research, buyer communication support, order closing assistance and export documentation support'],
  ['International Buyer Discovery','₹5,999','for six months','Prospective buyer discovery, creditworthiness research and buyer research throughout the selected term']
];

function askImporterName(selectedIndex=0){
  modal('Check an overseas importer',`<p>Enter the overseas buyer’s legal company name to select the appropriate research or order-assistance service.</p>
  <form id="askBuyerForm">
  ${field('buyerInput','Importer legal name',queries.exporters||'')}
  <div class="actions"><button type="button" class="light" onclick="closeModal()">Cancel</button><button type="submit" class="dark shimmer-btn">Continue ${icon('ArrowRight')}</button></div>
  </form>`,()=>{
    $('v-buyerInput').focus({preventScroll:true});
    $('askBuyerForm').onsubmit=ev=>{
      ev.preventDefault();
      const val=$('v-buyerInput').value.trim();
      if(!val)return;
      queries.exporters=val;
      chooseService(val,selectedIndex);
    };
  });
}

function openDiscoveryIntake(previous={}){
  modal('International buyer discovery',`<p>Tell us what product you export and which target markets you want to reach before choosing a service plan.</p>
  <form id="discoveryIntake">
  ${field('prod','Export product or HS category',previous.subject||'')}
  ${field('mkt','Target buyer country or region',previous.country||'')}
  <label class="check"><input type="checkbox" id="discConsent" required>I want to review TradePassport’s buyer discovery support options.</label>
  <div class="actions"><button type="button" class="light" onclick="closeModal()">Back</button><button type="submit" class="dark shimmer-btn">View support options ${icon('ArrowRight')}</button></div>
  </form>`,()=>{
    $('v-prod').focus({preventScroll:true});
    $('discoveryIntake').onsubmit=ev=>{
      ev.preventDefault();
      const data=new FormData(ev.target);
      chooseService('',2,{subject:data.get('prod').trim(),country:data.get('mkt').trim()},true);
    };
  });
}

function chooseService(company='',selectedIndex=0,previous={},fromDiscovery=false){
  const clean=(company||'').trim();
  if(!clean&&!fromDiscovery){
    return askImporterName(selectedIndex);
  }
  const heading=clean?`How would you like to check<br>${e(clean)}?`:'How would you like to discover new buyers?';
  const sub=clean?'Choose the level of support you need for this company or your next export order.':'Choose buyer discovery or combine it with order assistance for your target market.';
  modal(heading,`<form id="planPicker">
    <p class="subject">${sub}</p>
    <fieldset><legend class="sr">Exporter services</legend>
    ${plans.map(([name,price,unit,scope],i)=>`<label class="planChoice">
      <input type="radio" name="plan" value="${i}" ${selectedIndex===i?'checked':''}>
      <span><strong>${name}</strong><small>${scope}</small></span>
      <span><strong>${price}</strong><small>${unit}</small></span>
    </label>`).join('')}</fieldset>
    <p class="muted">Continue to a local draft. Saving a draft does not charge you or submit a live request.</p>
    <div class="planActions">
      <button type="button" id="backToSearch" class="light">Back to search</button>
      <button type="submit" class="dark shimmer-btn">Continue ${icon('ArrowRight')}</button>
    </div>
    </form>`,()=>{
      const form=$('planPicker');
      form.querySelector(':checked').focus({preventScroll:true});
      $('backToSearch').onclick=()=>{
        closeModal();
        const inp=$('lookup');
        if(inp)inp.focus();
      };
      form.onsubmit=ev=>{
        ev.preventDefault();
        const index=Number(form.elements.plan.value);
        serviceRequest(index,'',clean,(index===2)===(selectedIndex===2)?previous:{});
      };
    });
}

function companyReport(){
  const groups=[
    ['Company identity & registration',[['Registered legal name','Harbourline Distribution Ltd'],['Country of registration','United Kingdom (Company No. 08419204 · Fictional)'],['Registered business activity','Wholesale textiles & general distribution'],['Registry extract','Active · Verified 14 Sep 2026']]],
    ['Payment behaviour',[['Trade references','Three supplier references supplied'],['Agreed credit terms','45 days open account'],['Average actual settlement','52 days (7 days beyond terms)'],['Disputed invoices','One disputed invoice balance flagged']]],
    ['Financial indicators',[['Latest reviewed accounts','Year ended March 2026'],['Current assets','£428,600'],['Current liabilities','£371,200'],['Current liquidity ratio','1.15×']]],
    ['Commercial risk & missing evidence',[['Primary risk indicator','Settlement trending 7 days overdue'],['Missing evidence','Recent county court & bank reference records unavailable'],['Potential commercial risk','Moderate — unverified dispute resolution'],['Recommended next steps','Confirm dispute closure and request 2 recent trade references before 45+ day credit']]]
  ];
  return `<section class="bound dossier">
    <a class="text" href="#exporters">${icon('ArrowLeft',16)} Back to exporters</a>
    ${intro('Fictional illustrative sample · Creditworthiness report','Harbourline Distribution Ltd','All company records, accounts and payment figures below are fictional and illustrate the structure of a buyer intelligence report.')}
    <div class="reportGrid">${groups.map(([heading,rows],i)=>`<section class="sheet" style="--i:${i}"><h2>${heading}</h2>
      ${rows.map(([k,v])=>pair(k,v)).join('')}</section>`).join('')}</div>
    <div class="calloutRow"><div><h2>Check a real overseas importer</h2><p>Enter the buyer’s legal name to choose research or export assistance.</p></div>
    ${btn('Request report','chooseService(queries.exporters)','solid','FileSearch')}</div></section>`;
}

const supplierGroups=[
  {name:'Basmati rice',match:/\b(basmati|rice)\b/i,entries:[
    ['Karnal Grain Works','Karnal, Haryana','8 tonnes',21,'Lot moisture analysis','Sample available'],
    ['Sutlej Valley Foods','Amritsar, Punjab','12 tonnes',16,'Grain length & purity report','Request a lot sample'],
    ['Sona Harvest Mills','Sonipat, Haryana','5 tonnes',28,'Mill inspection pending','Sample available']]},
  {name:'Ceramic tiles',match:/\b(tiles?|ceramic|porcelain)\b/i,entries:[
    ['Vitrana Ceramics','Morbi, Gujarat','900 m²',18,'Water absorption test','Sample available'],
    ['Terra Kiln Works','Rajkot, Gujarat','640 m²',24,'Abrasion test pending','Request a finish sample']]},
  {name:'Industrial pumps',match:/\bpumps?\b/i,entries:[
    ['Amaravati Flow Systems','Coimbatore, Tamil Nadu','24 units',32,'Pressure test record','Witness test on request'],
    ['Kaveri Pump Works','Belagavi, Karnataka','48 units',23,'Flow curve available','Inspection pending']]}
];
function serviceRequest(planIndex,quality='',company='',previous={}){
  const importer=planIndex===3,discovery=planIndex===2;
  const [name,price,unit]=plans[planIndex]||['Supplier sourcing','Fee by quotation',''];
  const subject=importer||discovery?'Product or HS category':'Company legal name';
  const country=importer?'Delivery country':discovery?'Target market':'Country of registration';
  const details=importer?'Quantity, grade, inspection & timeline requirements':discovery?'Ideal buyers, order size and monthly export capacity':planIndex===1?'Order details and assistance needed':'Company website or registration number (optional)';
  const profile=readPassport(importer?'importer':'exporter');
  const initSub=previous.subject??(importer?queries.importers:(discovery?'':company));
  modal(name,`<p>${price} ${unit}</p>
    <form id="serviceForm">
    ${field('subject',subject,initSub)}
    ${field('country',country,previous.country||'')}
    <label>${details}<textarea name="details" rows="3" maxlength="1200" ${planIndex?'required':''}>${e(previous.details??quality)}</textarea></label>
    ${profile?.id?`<fieldset class="reuseChoices"><legend>${importer?'Importer':'Exporter'} passport</legend>
    <label class="check"><input type="checkbox" name="useIdentity"><span>Include ${e(profile.business)} and ${e(profile.email)}<small>Passport ID · ${e(profile.id)}</small></span></label></fieldset>`:''}
    <p class="muted">Saves a local request draft in this browser. No payment is charged and no external request is sent.</p>
    <div class="planActions">
      ${importer?'':'<button id="backToPlans" type="button" class="light">Change service</button>'}
      <button type="submit" class="dark shimmer-btn">Save request draft ${icon('ArrowRight')}</button>
    </div></form>`,()=>{
      $('serviceForm').onsubmit=ev=>{
        ev.preventDefault();
        const data=new FormData(ev.target);
        const subVal=data.get('subject').trim();
        if(!importer&&!discovery&&subVal)queries.exporters=subVal;
        const lines=[name,price+' '+unit,subject+' — '+subVal,country+' — '+data.get('country').trim(),details+' — '+(data.get('details')||'Unspecified')];
        if(profile?.id && data.has('useIdentity')){
          lines.push(`${importer?'Importer':'Exporter'} · ${profile.business} · ${profile.email} · ${profile.id}`);
        }
        saveRequest(name,subVal,lines);
      };
      $('v-subject').maxLength=120;
      if(!importer){
        $('backToPlans').onclick=()=>{
          const values=Object.fromEntries(new FormData($('serviceForm')));
          const preservedCompany=discovery?(company||queries.exporters):values.subject;
          chooseService(preservedCompany,planIndex,values,discovery);
        };
      }
      $('v-subject').focus({preventScroll:true});
    })
}
function drafts(){
  return JSON.parse(localStorage.getItem('tradepassport.requests')||'[]');
}
function saveRequest(name,subject,lines){
  try{
    const item={id:crypto.randomUUID(),date:new Date().toLocaleDateString('en-IN'),name,subject,lines};
    localStorage.setItem('tradepassport.requests',JSON.stringify([item,...drafts()]));
  }catch{
    showMessage('Could not save. Check browser storage and try again.');
    return;
  }
  closeModal();
  navigate('requests');
  showMessage('Draft saved in this browser.');
}
function requestList(){
  let items;
  try{items=drafts()}catch{return '<section class="bound dossier">Browser storage unavailable.</section>'}
  return `<section class="bound dossier">${intro('My workspace','My requests','Drafts saved locally in this browser. Nothing has been charged or transmitted.')}
    ${items.length?items.map(item=>`<div class="calloutRow"><div><small>${e(item.date)} · ${e(item.name)}</small><h3>${e(item.subject)}</h3></div>
    <button type="button" class="text" data-id="${e(item.id)}" onclick="viewDraft(this.dataset.id)">Review draft ${icon('ArrowRight')}</button></div>`).join(''):
    `<div class="sheet"><h2>No saved requests yet</h2><p>Check an importer, find Indian suppliers or prepare an invoice finance application to save a local draft.</p></div>`}
    <div class="actions"><a href="#exporters" class="solid">Exporter services</a><a href="#importers" class="text">Supplier search</a><a href="#finance" class="text">Trade finance</a></div></section>`;
}
function viewDraft(id){
  const item=drafts().find(entry=>entry.id===id);
  if(!item)return render();
  const body=['TRADEPASSPORT  /  DRAFT ONLY',item.date,...item.lines].join('\n\n');
  modal('Review draft',`<pre class="letter">${e(body)}</pre>
    <div class="actions"><button id="getDraft" class="dark">Download draft</button><button class="text danger" id="discardDraft">Delete draft</button></div>`,()=>{
      $('getDraft').onclick=()=>download('TradePassport-request.txt',body);
      $('discardDraft').onclick=()=>{
        if(!confirm('Delete this local draft?'))return;
        localStorage.setItem('tradepassport.requests',JSON.stringify(drafts().filter(entry=>entry.id!==id)));
        closeModal();
        render();
      };
    })
}
function applyForFinance(){
  if(!s.consent||s.assigned==='yes')return;
  const invoice=s.docs[0],quote=selected(),profile=readExporter();
  modal('Finance application',`<p>${e(routes[s.route].label)} · ${usd(invoice.value)}</p>
    <form id="applyForm">
    ${passportChoices(profile,s)}
    ${field('institution','Bank or financial institution',quote&&!s.sampleTerms?quote.name:routes[s.route].label)}
    ${field('business','Exporter legal name','')}
    <label>Product<select name="product"><option>Export factoring</option><option>Bill discounting</option><option>LC discounting</option><option>Forfaiting</option></select></label>
    ${field('contact','Business email','','email')}
    ${pair('Buyer',s.include?e(invoice.buyer):'Withheld')}
    <p>Save an application draft in this browser. Confirm the institution and product before saving. Only the provider can confirm terms and approve funding.</p>
    <button class="dark">Save application draft</button></form>`,()=>{
      const form=$('applyForm');
      connectPassport(form,profile);
      const exampleProduct=s.demo&&s.sampleTerms&&quote?({'Bank discounting':1,'Export factoring':0})[quote.name]:undefined;
      form.elements.product.selectedIndex=({lc:2,bill_of_exchange:3})[s.instrument]??exampleProduct??(s.route==='bank'?1:0);
      form.onsubmit=ev=>{
        ev.preventDefault();
        const f=new FormData(form);
        saveRequest(f.get('product'),invoice.ref,[
          f.get('product')+' · '+f.get('institution'),
          f.get('business')+' · '+f.get('contact'),
          (s.demo?'Sample invoice ':'Invoice ')+invoice.ref+' · '+usd(invoice.value)+' · '+invoice.days+' days',
          'Buyer — '+(s.include?invoice.buyer:'Withheld'),
          ...passportLines(f,profile,s),
          'Prior assignment — '+s.assigned,
          'Cash needed — '+inr(s.need),
          quote?(s.sampleTerms?'Illustration':'Comparison')+' — '+quoteDescription(quote):'Please provide indicative terms',
          'Still to confirm',...pending()
        ]);
      };
    })
}
function quoteDescription(q){
  return q.name+' · '+q.pct+'% advance · '+inr(q.cash)+' net cash · '+inr(q.cost)+' financing cost';
}
