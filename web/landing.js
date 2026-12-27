'use strict';
const publicPages={
  home:'Trade intelligence & export finance readiness',exporters:'For exporters',importers:'For importers',
  markets:'Market map',finance:'Trade finance',about:'About us',report:'Company report',results:'Supplier search',requests:'My requests'
};
const queries={exporters:'',importers:''};
let audience='exporters',docCorrected=false;
let revealObserver;

function siteHeader(key){
  const links=['exporters','importers','markets','finance','about'];
  return `<header class="sitehead" id="siteHead"><div class="bound">
    ${brand}
    <nav id="siteLinks" aria-label="Main">${links.map(k=>`<a href="#${k}" ${(key===k||key==='results'&&k==='importers')?'aria-current="page"':''}>${publicPages[k]}</a>`).join('')}</nav>
    <a class="solid" id="myDesk" href="#${member?'overview':'login'}">${member?'My dashboard':'Sign in'} ${icon('ArrowUpRight',17)}</a>
    <button class="navToggle" aria-label="Menu" aria-expanded="false" aria-controls="siteLinks" onclick="this.setAttribute('aria-expanded',$('siteLinks').classList.toggle('visible'))">${icon('Menu',24)}</button>
  </div></header>`;
}
window.addEventListener('scroll',()=>{
  $('siteHead')?.classList?.toggle('scrolled',(window.scrollY||0)>16);
},{passive:true});

function siteScreen(key){
  if(['home','exporters','report','finance'].includes(key))audience='exporters';
  if(['importers','results'].includes(key))audience='importers';
  document.title=publicPages[key]+' | TradePassport';
  const exporterHome = key === 'home' || key === 'exporters';
  document.body.className = key==='markets' ? 'portal buying' : exporterHome ? 'portal buying exporting' : ['importers','results'].includes(key) ? 'portal buying' : 'portal';
  const pages={home:companyHome,markets:()=>marketExplorer(true),exporters:home,importers:importerPage,finance:financePage,about:aboutPage,
    report:companyReport,results:supplierResults,requests:requestList};
  $('root').innerHTML=siteHeader(key)+`<main id="main">${pages[key]()}</main>
    <footer class="bound sitefoot">${brand}<a href="#about">About us</a><a href="#${audience==='importers'?'importer-passport':'passport'}">Trade passport</a><a href="#requests">My requests</a>
    ${audience==='importers'?'<a href="#importers">Supplier search</a>':`<a href="#overview">Invoice workspace ${icon('ArrowUpRight',16)}</a>`}</footer>
    ${exportHelpLauncher()}`;
  $('siteHead')?.classList?.toggle('scrolled',(window.scrollY||0)>16);
  const shipVideo=document.querySelector?.('.heroShipVideo');
  if(shipVideo&&typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches){
    shipVideo.pause?.();
  }
  revealObserver?.disconnect();
  if(key!=='markets'&&!exporterHome && 'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    revealObserver=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        entry.target.classList.add('arriving');
        revealObserver.unobserve(entry.target);
      }
    },{threshold:.06});
    document.querySelectorAll('#main > section').forEach(section=>revealObserver.observe(section));
  }
}

function searchTrade(ev){
  ev.preventDefault();
  const val=$('lookup').value.trim();
  if(!val){
    const err=$('searchErr');
    if(err){err.textContent=audience==='exporters'?'Enter the buyer’s legal company name first.':'Enter a product category you want to source from India.';err.hidden=false;}
    $('lookup').focus();
    return;
  }
  if(audience==='exporters'){
    queries.exporters=val;
    chooseService(val);
  }else{
    rememberCountry();
    lookupProduct(val);
  }
}
function lookupProduct(product){
  setProduct(product);
  navigate('results');
}
function switchAudience(role){
  if(role!==audience)navigate(role);
}

function searchFocus(role){
  switchAudience(role);
  window.scrollTo({top:0,behavior:'smooth'});
  setTimeout(()=>$('lookup')?.focus(),300);
}

function toggleDocLab(){docCorrected=!docCorrected;$('documents').outerHTML=documentSection()}
function documentSection(){
  const rows=docCorrected
    ?[['Commercial invoice','Net 90 days · 2,000 m','Matched','good'],['Purchase order (CT-116-A)','Net 90 days (amended)','Matched','good'],['Packing list (PL-39-R)','2,000 m verified','Matched','good'],['Shipping bill & Courier AWB','USD 4,000 · AWB-DXB-7741','Ready','good']]
    :[['Commercial invoice','Net 90 days · 2,000 m','Baseline','blue'],['Purchase order (CT-116)','Net 60 days (vs 90 d)','Term mismatch','amber'],['Packing list (PL-39)','1,900 m (vs 2,000 m)','Qty mismatch','amber'],['Shipping bill & Courier AWB','USD 4,000 · AWB-DXB-7741','Consistent','good']];
  return `<section id="documents" class="bound sec"><div class="split">
    <div><h2>Catch a mismatch before filing.</h2>
    <p>Compare your Commercial Invoice against the Purchase Order, Packing List, Shipping Bill and Transport Evidence (AWB / BoL). Identify discrepancies before a bank or factor rejects the application.</p>
    <div class="actions">${btn(docCorrected?'Show detected mismatches':'Preview after correction','toggleDocLab()','light small','RefreshCcw')}${btn('Open document check','financeStep(0)','solid','FileCheck2')}</div></div>
    <div class="docLab"><div class="row"><b>Shipment ST-2048 · Document Check</b>${tag(docCorrected?'0 mismatches':'2 mismatches flagged',docCorrected?'good':'amber')}</div>
    <div class="spaced">${rows.map(([doc,val,st,kind])=>`<div class="docRow"><b>${doc}</b><span>${val}</span><span>${docCorrected?'Authorised record confirmed':(kind==='amber'?'Obtain written amendment':'Checked')}</span>${tag(st,kind)}</div>`).join('')}</div></div>
  </div></section>`;
}

function answers(){
  const questions=[
    ['How does overseas company research work?','You enter the importer’s legal name, registration country and optional website or licence number to prepare a structured verification request.'],
    ['What information is required for an enquiry?','Start with the importer’s legal name for buyer intelligence, or your product specifications, MOQ and target delivery market for sourcing or buyer discovery.'],
    ['How does supplier sourcing work?','Global importers can compare sample categories (Basmati rice, ceramic tiles, industrial pumps) by order size, lead time and inspection evidence, or request a tailored shortlist.'],
    ['What does the sample report represent?','Harbourline Distribution Ltd is an illustrative fictional report demonstrating the format. User-entered companies never receive fabricated financial data or scores.'],
    ['How does invoice finance comparison work?','Enter your invoice and two written bank or factor quotes to compare net spendable cash after packing-credit deductions, upfront fees and effective APR.'],
    ['Where do my uploaded documents and drafts go?','Uploaded PDF/TXT files are parsed locally in your browser. Saved cases store confirmed fields on this computer in SQLite; buyer names stay masked until you consent.'],
    ['What are the current platform capabilities?','This local workspace provides cross-document checking, $10,000 ITFS gap diagnostics, quote comparisons and draft exports. Live bank APIs and payments are offline.'],
    ['Who makes the actual financing decision?','Your chosen AD bank, factor or regulated GIFT IFSC institution independently handles KYC, buyer underwriting, FEMA reporting and disbursement.']
  ];
  return `<section class="band"><div class="bound story" id="faq"><div><h2>Clear answers before you start.</h2>
    <p>TradePassport prepares decisions and files locally without automated submissions or hidden charges.</p>
    <div class="actions">${btn(audience==='importers'?'Return to supplier search':'Return to importer check',"searchFocus(audience)",'solid','ArrowUpRight')}</div></div>
    <div>${questions.map(([q,a])=>`<details><summary>${q} ${icon('Plus',18)}</summary><p>${a}</p></details>`).join('')}</div></div></section>`;
}

function toolArtwork(page){
  const drawings={
    simulator:`<g transform="rotate(-9 40 42)">
      <rect x="12" y="10" width="53" height="65" rx="9" fill="#3466d9"/>
      <rect x="16" y="6" width="53" height="65" rx="9" fill="#fff" stroke="#aec7ff"/>
      <path stroke="#9cb8fe" stroke-width="4" stroke-linecap="round" d="M26 17h21"/>
      <path d="M26 55V44m11 11V38m11 17V42m11 13V30" stroke="#4a77eb" stroke-width="6" stroke-linecap="round"/>
      <path d="m25 36 12-9 11 4 15-12" stroke="#1a47af" stroke-width="2.6" fill="none"/>
    </g><circle cx="65" cy="61" r="14" fill="#ffb54b" stroke="#fca137" stroke-width="2"/>
    <path d="M70 56c-9-4-13 4-5 5s3 9-5 5m5-14v18" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
    negotiation:`<g transform="rotate(8 43 42)"><path d="M36 19h34q10 0 10 11v20q0 10-10 10h-2l2 12-17-12H36q-11 0-11-10V30q0-11 11-11" fill="#cb5333"/>
    <path d="M41 30h26M42 39h19" stroke="white" stroke-linecap="round" stroke-width="4"/></g>
    <g transform="rotate(-9 34 49)"><path d="M17 30h31q10 0 10 10v16q0 10-10 10H29L13 76l2-10Q5 66 5 56V40Q5 30 17 30" fill="#fff" stroke="#f8bda0" stroke-width="1.5"/>
    <path d="M20 48h.1m10.9 0h.1m11 0h.1" stroke="#ee7640" stroke-linecap="round" stroke-width="6"/></g>
    <path d="M19 2q0 13 12 13-12 0-12 12 0-12-12-12 12 0 12-13" fill="#ef7624"/>`,
    passport:`<g transform="rotate(10 42 42)">
      <rect x="14" y="6" width="53" height="70" rx="8" fill="#0b594f"/>
      <rect x="15" y="9" width="54" height="64" rx="7" fill="#fff"/>
      <rect x="12" y="6" width="55" height="64" rx="7" fill="#087a72"/>
      <path d="M19 7v62" stroke="#0a625c" stroke-width="2"/>
      <g fill="none" stroke="#f8d68c" stroke-width="1.8"><circle cx="42" cy="35" r="14"/><ellipse cx="42" cy="35" rx="6" ry="14"/>
      <path d="M28 35h28m-26-7h24M30 42h24M31 56h22"/></g>
    </g><circle cx="64" cy="61" r="14" fill="#fff"/><path d="m57 61 5 5 9-11" stroke="#078070" stroke-linecap="round" stroke-linejoin="round" stroke-width="4" fill="none"/>`
  };
  return `<svg aria-hidden="true" viewBox="0 0 86 84" class="toolArt">${drawings[page]}</svg>`;
}

function tradeShortcuts(){
  const tools=[
    ['simulator','Export deal simulator','Compare terms, fees and profit.'],
    ['negotiation','Buyer negotiation copilot','Draft questions and buyer replies.'],
    ['passport','Reusable trade passport','Create an ID and review payments.']
  ];
  return `<nav class="tradeShortcuts" aria-label="Trade tools">${tools.map(([page,title,detail])=>`
    <a href="#${page}">${toolArtwork(page)}
      <span><strong>${title}</strong><small>${detail}</small></span>${icon('ArrowUpRight',18)}</a>`).join('')}</nav>`;
}

function exampleBreakdown(side){
  const result=modelDeal(dealDefaults,side);
  const {value,minimum,advance}=dealDefaults;
  const portions=[['Cash at dispatch',result.cash],['Later payment',result.later],['Financing cost',result.charges]];
  return `<div class="row"><span>Cash at dispatch</span><b>${usd(result.cash)}</b></div>
    <div class="cashStrip" aria-hidden="true">${portions.map(([,v])=>`<i style="width:${100*v/value}%"></i>`).join('')}</div>
    <div class="stripKey">${portions.map(([key,v])=>`<span>${key}<b>${usd(v)}</b></span>`).join('')}</div>
    <p>${result.financed?
      `The ${advance}% advance is ${usd(result.advance)}. A ${usd(dealDefaults.fee)} fee comes out at dispatch. Interest comes out of the final payment.`:
      `The ${usd(result.upfront)} deposit leaves a potential advance of ${usd(result.advance)}, below the assumed ${usd(minimum)} minimum. Only the deposit is available at dispatch.`}</p>`;
}
function selectExample(button,side){
  button.parentElement.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
  $('cashExample').innerHTML=exampleBreakdown(side);
}
function dealExample(){
  return `<section class="exampleBand"><div class="bound homeSplit">
    <div><div class="kicker">Simulator preview</div><h2>What changes with a deposit?</h2>
      <p>Try two payment plans for a fictional $14,000 order. The example assumes an 80% advance, a $10,000 minimum advance and 9% annual interest.</p>
      <a class="text" href="#simulator">Adjust the assumptions ${icon('ArrowRight',16)}</a>
    </div>
    <div class="exampleWidget">
      <div class="exampleOptions" role="group" aria-label="Sample payment terms">
        <button aria-pressed="true" onclick="selectExample(this,'A')">No deposit · 60 days</button>
        <button aria-pressed="false" onclick="selectExample(this,'B')">20% deposit · 45 days</button>
      </div>
      <div id="cashExample" aria-live="polite">${exampleBreakdown('A')}</div>
    </div>
  </div></section>`;
}

function home(compact=false){
  return `<section id="${compact?'buyerSearch':'home'}" class="bound exportHero">
    <div class="exportLead">
      <div class="tradeLabel">${icon('Globe2',17)} International trade desk</div>
      ${compact?'<h2>Check an overseas buyer</h2>':'<h1>Know your buyer<br><em>before you ship.</em></h1>'}
      <p>Research overseas buyers, negotiate payment terms and compare financing for your next export order.</p>
      <form novalidate onsubmit="searchTrade(event)">
        <div class="buyerField">
          ${icon('Search',21)}
          <label for="lookup">Overseas buyer
            <input id="lookup" maxlength="120" value="${e(queries.exporters)}"
              placeholder="Legal company name" aria-describedby="searchErr"
              oninput="queries.exporters=this.value;$('searchErr').hidden=true">
          </label>
          <button type="submit" class="sourceAction">Check importer ${icon('ArrowRight',17)}</button>
        </div>
        <p id="searchErr" role="alert" hidden></p>
      </form>
      <div class="exportLinks">Still looking for customers?
        <button type="button" onclick="openDiscoveryIntake()">Find new buyers ${icon('ArrowUpRight',15)}</button>
      </div>
    </div>
    <aside class="buyerSample" aria-label="Fictional sample buyer report">
      <video class="heroShipVideo" autoplay muted loop playsinline preload="auto" poster="assets/export/harbour-sunset.png" aria-label="A container ship leaving a busy port at sunset">
        <source src="assets/export/harbour-sunset.webm" type="video/webm">
        <img src="assets/export/harbour-sunset.png" alt="A container ship leaving a busy port at sunset" fetchpriority="high"
          onerror="this.onerror=null;this.src='assets/ship.webp'">
      </video>
      <a href="#report" class="reportPreview">
        <span class="row">Fictional buyer report ${icon('ArrowUpRight',18)}</span>
        <h2>Harbourline Distribution Ltd</h2>
        <dl>
          <div><dt>Agreed terms</dt><dd>45 days</dd></div>
          <div><dt>Average payment</dt><dd>52 days</dd></div>
          <div><dt>Disputed invoices</dt><dd>1</dd></div>
        </dl>
        <span class="sr">View sample report</span>
      </a>
    </aside>
    ${tradeShortcuts()}
  </section>
  <section class="identityStory">
    <div class="bound homeSplit">
      <img src="assets/export/textile-team.png" alt="Two exporters reviewing a textile shipment in a warehouse" width="1536" height="1024" loading="lazy">
      <div>
        <div class="kicker">Trade passport</div>
        <h2>One profile for your next order.</h2>
        <p>Check your details against a business record and get a reusable TradePassport ID. Add payment history and available cash for a credit self check in this browser.</p>
        <p>Choose when to include your details in a sourcing brief, buyer enquiry or financing draft. Your financial figures stay out of those drafts.</p>
        <div class="actions"><a class="solid" href="#passport">Exporter passport ${icon('ArrowRight',16)}</a>
          <a class="text" href="#importer-passport">Importer passport ${icon('ArrowRight',16)}</a></div>
      </div>
    </div>
  </section>
  <section class="bound exportFlow" id="journey">
    <h2 id="why">From enquiry to payment</h2>
    <div class="tradeTasks">
      <article id="discovery">
        ${icon('FileSearch',26)}
        <h3>Agree on payment terms</h3>
        <p>A buyer asks for 60 days to pay. Look at recent payment dates, ask for trade references and agree on a deposit in writing.</p>
        <button onclick="chooseService(queries.exporters,1)">Get export assistance ${icon('ArrowRight',16)}</button>
      </article>
      <article id="documents">
        ${icon('Files',26)}
        <h3>Check shipment records</h3>
        <p>Does the order say 60 days while the invoice says 90? Compare terms, quantities and buyer names across the shipment file.</p>
        <button onclick="financeStep(0)">Check documents ${icon('ArrowRight',16)}</button>
      </article>
      <article id="estimator">
        ${icon('Landmark',26)}
        <h3>Compare cash after fees</h3>
        <p>Compare bank and factoring quotes after fees and packing credit repayment. Prepare an application draft for your chosen provider.</p>
        <a href="#finance">Explore invoice finance ${icon('ArrowRight',16)}</a>
      </article>
    </div>
  </section>
  ${dealExample()}
  <section class="bound sourcingStory homeSplit">
    <div>
      <div class="kicker">For importers</div>
      <h2>Find the right supplier in India.</h2>
      <p>Compare sample suppliers by minimum order, dispatch time and inspection records. Add your delivery country and quality requirements to a sourcing brief.</p>
      <div class="actions"><a href="#importers" class="solid">Explore suppliers ${icon('ArrowRight',16)}</a>
        <a href="#importer-passport" class="text">My importer passport ${icon('ArrowUpRight',16)}</a></div>
    </div>
    <img src="assets/port.webp" loading="lazy" alt="Shipping containers being moved at a freight terminal" width="960" height="960" onerror="this.onerror=null;this.src='assets/port.png'">
  </section>
  <section id="faq" class="bound exportQuestions">
    <h2>Before you start</h2>
    <details><summary>How does the passport assess my credit profile? ${icon('Plus',18)}</summary>
      <p>It compares payments made on time with payments due and checks whether available cash covers your next 30 days of bills. Missing records stay unknown. The results use only your entries and cannot verify your identity, produce a bureau score or approve credit.</p></details>
    <details><summary>Where is my passport stored? ${icon('Plus',18)}</summary>
      <p>Your ID and self check stay in this browser on this device. Use sample data because other people using this browser can see it. Removing the passport or clearing site data deletes the ID. Existing drafts keep copies you chose to include.</p></details>
    <details><summary>What happens when I enter a buyer’s name? ${icon('Plus',18)}</summary>
      <p>Search fictional importer records by name, country or product. Open a sample report directly or draft a research request for a company outside the directory.</p></details>
    <details><summary>How can I explore financing through GIFT City? ${icon('Plus',18)}</summary>
      <p>Review the available financing routes and ask each provider about invoice size, buyer acceptance and charges. Compare written quotes in the workspace. Your chosen provider reviews the application and decides whether to fund it.</p>
      <a href="#providers">Review providers ${icon('ArrowRight',16)}</a></details>
    <details id="sourcing"><summary>Can overseas importers find Indian suppliers here? ${icon('Plus',18)}</summary>
      <p>Importers can compare sample suppliers by product, minimum order, dispatch time and inspection evidence, or prepare a sourcing brief.</p>
      <a href="#importers">Find Indian suppliers ${icon('ArrowRight',16)}</a></details>
  </section>`;
}
function intro(label,title,copy){
  return `<div class="pageIntro"><div class="kicker">${label}</div><h1>${title}</h1><p>${copy}</p></div>`;
}
function aboutPage(){
  return `<section class="bound split sec"><div>
    ${intro('About TradePassport','A trade desk for small businesses.','TradePassport brings buyer research, sourcing and export finance preparation into one workspace for Indian MSMEs and international buyers.')}
    <p>Our role starts with the three commercial questions behind an order: who is the legal buyer, what evidence supports the shipment, and how much cash will the invoice release after deductions?</p>
    <div class="actions"><a class="solid" href="#exporters">Check an importer</a><a class="text" href="#importers">Source from India</a></div></div>
    <picture><source srcset="assets/port.webp" type="image/webp"><img src="assets/port.png" loading="lazy" alt="Containers awaiting shipment at an export terminal"></picture></section>
    <section class="band"><div class="bound story"><h2>How we support each stage</h2><div>
    <p><strong>Before the sale.</strong> Prepare a buyer verification brief or define sourcing specifications and quality checks before agreeing to payment terms.</p>
    <p><strong>While preparing shipment.</strong> Reconcile Invoice, Purchase Order, Packing List, Shipping Bill and Transport AWB/BoL records so discrepancies are resolved early.</p>
    <p><strong>After dispatch.</strong> Compare written AD bank and GIFT IFSC factoring quotes on net usable cash, then export a consent-first application pack.</p></div></div></section>
    ${answers()}`;
}
function financeStep(target){
  if(!member)return navigate('login');
  if(!s)return restart(false);
  go(s.docs[0]?target:0);
}
function financePage(){
  return `<section class="bound split sec financeIntro"><div>${intro('Trade finance','Turn invoices into working capital.','Check your documents and compare written offers from banks and factors before preparing a financing draft.')}
  <div class="actions">${btn(s?'Continue invoice':'Start an application','financeStep(0)','solid','FilePlus2')}
  <a class="text" href="#providers">Financing providers ${icon('ArrowUpRight',16)}</a></div>
  <img class="financePhoto" src="assets/export/finance-desk.png" alt="An exporter reviewing shipment paperwork overlooking a container terminal"></div>
  <div>${calculatorLanding()}</div></section>
  <section class="band"><div class="bound financeDesk"><h2>Bank discounting or factoring?</h2>
  ${routeExample()}
  ${s?.docs[0]?btn('Compare current quotes','go(2)','light','Scale'):btn('Edit example quotes','openRouteExample(2)','light','Scale')}</div></section>
  ${documentSection()}${answers()}`;
}
function guide(){
  modal('Invoice workspace',`<p>Enter your USD invoice and review the fields against the purchase order, packing list and shipping bill. Record the transport reference and confirm any prior assignment.</p><p>Select a route and compare written quotes for the same invoice. Review the cash available today, then prepare an application draft to share with your chosen provider.</p>`);
}
