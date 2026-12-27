'use strict';

function buyerMatches(value){
  const words=value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return buyerDirectory.filter(b=>{
    const fields=[b.name,b.product,b.city,b.country,b.aliases,b.ref].join(' ').toLowerCase().split(/[\s-]+/);
    return words.every(w=>fields.some(field=>field.startsWith(w))||b.ref.toLowerCase().startsWith(w));
  });
}
function findBuyer(value=''){
  queries.exporters=value.trim();
  const exact=buyerDirectory.find(b=>b.name.toLowerCase()===queries.exporters.toLowerCase()||b.ref.toLowerCase()===queries.exporters.toLowerCase());
  navigate(exact?'buyer/'+exact.id:'buyers');
}
function buyerSearch(value=''){
  return `<form class="accountSearch" onsubmit="event.preventDefault();findBuyer(this.elements.searchTerm.value)">
    <label>${icon('Search',20)}<input type="search" name="searchTerm" aria-label="Search importers by name, product or country" maxlength="120" value="${e(value)}" placeholder="Company, product or country"></label>
    <button class="dark">Find importers ${icon('ArrowRight',16)}</button></form>`;
}
function buyerMonitor(buyers){
  if(!buyers.length)return '';
  const late=buyers.filter(b=>b.actual>b.terms),disputed=buyers.filter(b=>b.disputes);
  const attention=buyers.filter(b=>b.actual>b.terms||b.disputes)
    .sort((a,b)=>b.disputes-a.disputes||(b.actual-b.terms)-(a.actual-a.terms))[0];
  return `<div class="buyerMonitor">
    <div><span><strong>${late.length}</strong> paying late on average</span>
      <span><strong>${disputed.length}</strong> with disputes</span></div>
    ${attention?`<a href="#buyer/${attention.id}">Review ${attention.name} · ${attention.disputes?attention.disputes+' disputed invoice'+(attention.disputes>1?'s':''):(attention.actual-attention.terms)+' days late'} ${icon('ArrowRight',15)}</a>`:'<small>No average delays or open disputes in this sample.</small>'}
  </div>`;
}
function buyerRow(b){
  return `<a class="buyerRow" href="#buyer/${b.id}">
    <span class="companyMonogram">${b.name.split(' ').slice(0,2).map(s=>s[0]).join('')}</span>
    <span><strong>${b.name}</strong><small>${b.city}, ${b.country}</small></span>
    <span>${b.product}<small>${b.actual} days to pay · ${b.terms} agreed</small></span>
    <span>View report ${icon('ArrowRight',16)}</span></a>`;
}
function actionRow(href,ic,title,body){
  return `<a class="accountAction" href="#${href}">${icon(ic,21)}<span><strong>${title}</strong><small>${body}</small></span>${icon('ChevronRight',16)}</a>`;
}
function personalDashboard(){
  const p=member.profile,exp=member?.role==='exporter';
  const reports=member.reports.map(id=>buyerDirectory.find(b=>b.id===id)).filter(Boolean);
  const due=member.reviews.filter(r=>r.data.next&&r.data.next<=reviewToday()).length;
  const matches=buyerMatches(p.product);
  let requests=[];
  try{requests=drafts()}catch{}
  shell('overview',`<main class="wrap desk accountDesk" id="main">
    <div class="row accountTitle"><div>
      <span class="accessKicker">${member.demo?'Demo · ':''}${exp?'Exporter':'Importer'} dashboard</span>
      <h1>Welcome, <em>${e(p.name.split(' ')[0])}</em></h1>
      <p>${e(p.company)} · ${e(p.city)}, ${e(p.country)}</p>
    </div><a href="#company" class="editCompany">${icon('Building2',17)} Company details</a></div>
    <div class="accountGrid">
      <div>
        <section class="tradeEntry ${exp?'selling':'sourcingEntry'}">
          <div><h2>${exp?'Check an overseas buyer':'Find suppliers in India'}</h2>
            <p>${exp?'Review payment history before you agree to credit terms.':'Compare quality checks, order sizes and dispatch times.'}</p>
          </div>
          ${exp?buyerSearch():`<form class="accountSearch" onsubmit="event.preventDefault();lookupProduct(this.elements.product.value.trim())">
            <label>${icon('Search',20)}<input name="product" maxlength="100" value="${e(p.product)}" aria-label="Product to source" required pattern=".*[^ ].*"></label>
            <button class="dark">Find suppliers ${icon('ArrowRight',16)}</button></form>`}
          <div>${exp?`<button class="quickSample" onclick="findBuyer('Creek Pacific Trading LLC')">Try Creek Pacific Trading LLC ${icon('ArrowUpRight',15)}</button>`:`<a href="#importers" class="quickSample">Browse product catalogue ${icon('ArrowUpRight',15)}</a>`}</div>
        </section>
        ${exp?`<section class="panel buyerList">
          <div class="row"><h2>${reports.length?'Saved reports':matches.length?'Importers for your product':'Sample importers'}</h2><a class="text" href="#${reports.length?'saved-reports':'buyers'}">${reports.length?'Saved reports':'All importers'} ${icon('ArrowRight',16)}</a></div>
          <p>Fictional companies and payment data for this walkthrough.</p>
          ${buyerMonitor(reports)}
          ${(reports.length?reports:matches.length?matches:buyerDirectory).slice(0,3).map(buyerRow).join('')}
        </section>`:`<section class="panel buyerList">
          <h2>Compare sample suppliers</h2><p>Explore fictional suppliers by product and delivery requirements.</p>
          ${supplierGroups.map((g,i)=>`<button class="accountAction" onclick="browseProduct(${i})">${icon('Package',20)}<span><strong>${g.name}</strong><small>${g.entries.length} suppliers · ${sourcingExamples[i][0]}</small></span>${icon('ArrowRight',16)}</button>`).join('')}
        </section>`}
      </div>
      <aside class="panel accountSteps"><h2>${exp?'From order to finance':'Your sourcing desk'}</h2>
        ${exp?[
          ['reviews','ClipboardCheck','Review an order',due?due+' follow-up checks due':'Test buyer exposure and financing limits'],
          ['simulator','Calculator','Simulate an order','Compare cash and payment terms'],
          ['negotiation','FilePenLine','Prepare a negotiation','Draft questions for the buyer'],
          ['passport','ShieldCheck','Trade passport','Review company and shipment records'],
          ['invoices','Files','Invoices',saved.length+' saved · Review documents'],
          ['providers','Landmark','Compare financing','Explore banks and GIFT IFSC routes']
        ].map(item=>actionRow(...item)).join(''):
        actionRow('importers','Search','Supplier search','Set a product and delivery country')+
        actionRow('importer-passport','ShieldCheck','Importer passport','Review your company information')}
          ${actionRow('markets','Globe','Market map',marketSummary())}
        ${actionRow('requests','ClipboardList','My requests',requests.length+' saved drafts')}
        ${exp?`<button class="accountAction" onclick="restart(true)">${icon('CirclePlay',21)}<span><strong>Try the sample invoice</strong><small>Resolve two document differences</small></span>${icon('ChevronRight',16)}</button>`:''}
      </aside>
    </div>
  </main>`);
}
function directoryScreen(page){
  const library=page==='saved-reports',q=library?'':queries.exporters;
  const buyers=library?member.reports.map(id=>buyerDirectory.find(b=>b.id===id)).filter(Boolean):buyerMatches(q);
  shell(page,`<main class="wrap desk accountDesk" id="main">
    <div class="accountTitle"><span class="accessKicker">Buyer research</span><h1>${library?'Saved reports':'Find importers'}</h1>
      <p>Explore fictional records only. No live credit bureau or registry search.</p></div>
    ${library?'':`<div class="directorySearch">${buyerSearch(q)}
      <div class="filterChips">${['','Ceramic tiles','UAE','Textiles','Basmati rice','Industrial pumps'].map(k=>`<button onclick="findBuyer('${k}')" class="light small" aria-pressed="${q===k}">${k||'All buyers'}</button>`).join('')}</div></div>`}
    <section class="panel buyerList">
      <div class="row"><h2>${buyers.length} ${library?'saved':'matching'} ${buyers.length===1?'company':'companies'}</h2>
      <a href="#${library?'buyers':'saved-reports'}" class="text">${library?'Find importers':member?'Saved reports ('+member.reports.length+')':'Sign in for saved reports'} ${icon('ArrowRight',16)}</a></div>
      ${library?buyerMonitor(buyers):''}
      ${buyers.length?buyers.map(buyerRow).join(''):library?'<p>Open an importer report and choose Save report to keep it here.</p>':
      `<p>No sample record for “${e(q)}”. We cannot assess this buyer without evidence.</p><div class="actions">${member?.role==='exporter'?btn('Review my order',"navigate('review/search')",'light'):''}${btn('Show all samples',"findBuyer('')",'light')}${btn('Draft research request',"serviceRequest(0,'',queries.exporters)",'dark')}</div>`}
    </section>
  </main>`);
}
function riskSignal(b){
  if(b.ratio<1||b.disputes>1||b.actual-b.terms>14)return ['High','red'];
  if(b.disputes||b.actual>b.terms||b.onTime<10)return ['Moderate','amber'];
  return ['Lower','green'];
}
function reportScreen(id){
  const b=buyerDirectory.find(item=>item.id===id);
  if(!b)return directoryScreen('buyers');
  const [level,tone]=riskSignal(b),late=b.actual-b.terms,kept=member?.reports.includes(id);
  shell('report',`<main class="wrap desk accountDesk reportDesk" id="main">
    <div class="row reportActions"><a class="text" href="#buyers">${icon('ArrowLeft',16)} Find importers</a>
      <div class="actions"><button class="light small" onclick="downloadReport('${id}')">${icon('Download',17)} Download</button>
      <button class="light small" onclick="window.print()">${icon('Printer',17)} Print / PDF</button>
      <button class="dark small" onclick="keepReport('${id}',${!kept},this)">${icon(kept?'Check':'Save',16)} ${kept?'Remove from saved':member?'Save report':'Sign in to save'}</button></div>
    </div>
    <article class="panel creditPaper">
      <span class="accessKicker">TradePassport &nbsp; / &nbsp; Sample importer creditworthiness report</span>
      <h1>${b.name}</h1>
      <p>${b.city}, ${b.country} · ${b.product} · Registered ${b.since} · ${b.ref}</p>
      <div class="riskReadout ${tone}"><strong>${level} risk</strong>
      <p>${late?'Payments averaged '+late+' days beyond agreed terms.':'Average payment matched the agreed term.'} ${b.disputes?b.disputes+' open dispute'+(b.disputes===1?'':'s')+'.':'No open disputes in this sample.'} ${b.ratio<1?'Current liabilities exceed current assets.':''}</p></div>
      <dl class="creditNumbers">${[['Agreed terms',b.terms+' days'],['Average payment',b.actual+' days'],['On time',b.onTime+' of 12'],['Current ratio',b.ratio.toFixed(2)+'×']].map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
      <a class="text" href="#markets" onclick="setMarketForBuyer('${b.id}')">Explore ${b.country} on the market map ${icon('ArrowUpRight',16)}</a>
      <h2>Before extending credit</h2><p>${b.follow}</p>
      <p class="creditNote">Fictional demo data. This screening uses 12 sample invoices, open disputes and the ratio of current assets to current liabilities. No independent registry, bank or credit bureau checks were made. This is not a credit rating or lending decision.</p>
      <details class="riskMethod"><summary>How the sample risk level works</summary>
        <p>High risk means a current ratio below 1, more than one open dispute or an average delay above 14 days. Otherwise, one dispute, any average delay or fewer than 10 on-time payments gives moderate risk. The remaining examples show lower risk. These illustrative rules have not been validated against real defaults.</p>
      </details>
    </article>
    <div class="actions reportNext">${member?.role==='exporter'?btn('Review this order',"navigate('review/"+id+"')",'dark','ClipboardCheck'):''}
      ${btn('Compare payment terms',"modelBuyer('"+id+"')",'light','Calculator')}
      ${btn('Prepare buyer questions',"modelBuyer('"+id+"',true)",'light','FilePenLine')}</div>
  </main>`);
}
function downloadReport(id){
  const b=buyerDirectory.find(item=>item.id===id);
  const title='TradePassport · Sample importer creditworthiness report';
  const lines=[title,b.name,b.city+', '+b.country+' · '+b.product+' · '+b.ref+' · Registered '+b.since,
    '',riskSignal(b)[0]+' risk (illustration only)','Agreed terms: '+b.terms+' days',
    'Average settlement: '+b.actual+' days','On time: '+b.onTime+' of 12',
    'Open disputes: '+b.disputes,'Current ratio: '+b.ratio.toFixed(2)+'×','',b.follow,'',
    'Fictional demo data. No independent checks. Not a credit rating or lending decision.'];
  download('TradePassport-'+b.id+'-sample.txt',lines.join('\n'));
}
async function keepReport(buyer,save,button){
  if(!member)return signInToResume('buyer/'+buyer);
  button.disabled=true;
  try{
    await updateAccount('reports',{buyer,save});
    if(button.isConnected)reportScreen(buyer);
    showMessage(save?'Report saved to your dashboard.':'Removed from saved reports.');
  }catch(err){button.disabled=false;showMessage(err.message)}
}
function modelBuyer(id,questions=false){
  if(!member)return navigate('login');
  const b=buyerDirectory.find(item=>item.id===id);
  dealDraft={...dealDraft,buyer:b.name,daysA:b.terms};
  if(questions)negotiateDeal('A');
  else navigate('simulator');
}
