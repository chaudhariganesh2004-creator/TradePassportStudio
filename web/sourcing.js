'use strict';

// Example comparisons are independent of the buyer's editable search fields.
const purchase={destination:'',quantity:'',days:'',sort:0,selected:new Set(),category:null};
const sourcingExamples=[
  ['Haryana & Punjab','tonnes','Ask for a lot sample, grain length, moisture content and a recent purity report.'],
  ['Gujarat','m²','Ask for a finish sample, tile dimensions and water absorption and abrasion tests.'],
  ['Tamil Nadu & Karnataka','units','Request a flow curve and test record for the required head, flow rate and power supply.']
];
const sourcingGroup=product=>supplierGroups.find(group=>group.match.test(product));

function buyingSearch(){
  return `<form class="buySearch" onsubmit="searchTrade(event)" novalidate>
    <div class="buyFields">
      <label>${icon('Search',23)}<span>Product<input id="lookup" maxlength="120" autocomplete="off" value="${e(queries.importers)}" placeholder="What are you looking for?" aria-describedby="searchErr" oninput="$('searchErr').hidden=true;this.removeAttribute('aria-invalid')"></span></label>
      <label>${icon('MapPin',22)}<span>Deliver to<input id="destination" maxlength="90" autocomplete="country-name" value="${e(purchase.destination)}" placeholder="Country (optional)"></span></label>
      <button class="sourceAction" type="submit">Find suppliers ${icon('ArrowRight',19)}</button>
    </div>
    <p role="alert" id="searchErr" hidden></p>
  </form>`;
}

function importerPage(){
  return `<section class="buyIntro bound">
    <h1>Source from <em>India.</em></h1>
    <p>Find suppliers who can meet your order size, schedule and quality requirements.</p>
    ${buyingSearch()}
    <div><a class="text" href="#importer-passport">${icon('ShieldCheck',17)} My importer passport ${icon('ArrowUpRight',16)}</a></div>
    <button class="briefLink" onclick="sourceBrief(true)">Already have specifications? <b>Start a sourcing brief ${icon('ArrowUpRight',16)}</b></button>
  </section>
  <section class="catalog bound">
    <div class="catalogTitle"><h2>Explore by product</h2><span>Sample comparisons</span></div>
    <div class="productSpread">${supplierGroups.map(({name,entries},i)=>`<button type="button" class="sampleProduct" onclick="browseProduct(${i})">
      <span class="sampleImage view${i}"></span><span class="productLabel"><small>${sourcingExamples[i][0]}</small><strong>${name}</strong></span>
      <span class="glassArrow">${icon('ArrowUpRight',22)}</span><span class="sr">Compare ${entries.length} sample suppliers</span>
    </button>`).join('')}</div>
  </section>
  <section class="buyNotes bound"><div><h2>What goes into a sourcing brief?</h2>
    <p>TradePassport helps overseas buyers specify exactly what an Indian supplier needs to deliver. Sourcing fees depend on the product and checks requested.</p>
    <button class="sourceAction" onclick="sourceBrief(true)">Prepare my brief ${icon('ArrowRight',18)}</button></div>
    <div>${[
      ['Package','Product and quantity','Include the grade, dimensions, quantity and packaging you need.'],
      ['ClipboardCheck','Proof of quality','Specify the tests, certificates or pre-shipment samples you want to review.'],
      ['Ship','Delivery requirements','Add a destination, requested dispatch date and preferred shipping terms.']
    ].map(([ic,t,p])=>`<article>${icon(ic,24)}<div><h3>${t}</h3><p>${p}</p></div></article>`).join('')}</div>
  </section>
  <section class="buyDisclosure bound">${icon('Info',19)}<p>The supplier profiles are fictional examples. You can save and download a brief from My requests. No enquiry is sent or payment taken.</p></section>`;
}
function rememberCountry(){
  const country=$('destination')?.value;
  if(typeof country==='string')purchase.destination=country.trim();
}
function browseProduct(index){
  rememberCountry();
  lookupProduct(supplierGroups[index].name);
}
function setProduct(product){
  const group=sourcingGroup(product);
  if(queries.importers!==product||purchase.category!==group){
    purchase.selected.clear();
    Object.assign(purchase,{category:group,quantity:'',days:'',sort:0});
  }
  queries.importers=product;
}
function supplierResults(){
  const product=queries.importers,group=sourcingGroup(product);
  const example=sourcingExamples[supplierGroups.indexOf(group)];
  return `<section class="bound buyingResults">
    <a class="returnLink" href="#importers">${icon('ArrowLeft',17)} All products</a>
    ${buyingSearch()}
    ${group?`<div class="compareTitle"><div><h1>${e(product)}</h1>
      <p>Fictional supplier profiles for ${group.name.toLowerCase()}. Confirm specifications and shipping time to ${e(purchase.destination||'your destination')} separately.</p></div>
      <button class="sourceAction" onclick="sourceBrief()">Prepare sourcing brief ${icon('ArrowRight',18)}</button></div>
      <div class="purchaseTools">
        <label>Order quantity (${example[1]})<input type="number" min="${example[1]==='units'?1:0.01}" step="${example[1]==='units'?1:0.01}" id="buyQty" placeholder="Any quantity" value="${e(purchase.quantity)}" oninput="applyNeeds()"></label>
        <label>Max. lead time (days)<input type="number" min="1" step="1" id="buyDays" placeholder="Any lead time" value="${e(purchase.days)}" oninput="applyNeeds()"></label>
        <label>Sort by<select id="orderBy" onchange="applyNeeds()">${['Supplier name','Shortest lead time','Smallest order'].map((t,i)=>`<option ${purchase.sort===i?'selected':''}>${t}</option>`).join('')}</select></label>
        <button class="clearNeeds" onclick="clearNeeds()">Clear filters</button>
      </div>
      <div id="supplierRows" aria-live="polite">${supplierRows(group,purchase.sort)}</div>
      <div class="evidenceHint">${icon('ClipboardCheck',24)}<div><h3>What to request for ${group.name.toLowerCase()}</h3><p>${example[2]}</p></div></div>`:
      `<div class="customBrief"><h1>${product?'Request a custom shortlist for “'+e(product)+'”':'What would you like to source?'}</h1>
      <p>${product?'This product has no sample profiles. Specify the quantity, grade, inspection evidence and delivery schedule you need.':'Choose a sample product or describe your own requirements.'}</p>
      <button class="sourceAction" onclick="sourceBrief(true)">Start sourcing brief ${icon('ArrowRight',17)}</button></div>`}
    <p class="scopeNote">Fee by quotation. Briefs are saved locally. Sample suppliers are for comparison only.</p>
  </section>`;
}

function applyNeeds(){
  if(!['buyQty','buyDays'].every(id=>$(id).checkValidity())){
    $('supplierRows').innerHTML='<p class="filterStatus">Enter a positive quantity and use whole days for lead time.</p>';
    return;
  }
  purchase.quantity=$('buyQty').value;
  purchase.days=$('buyDays').value;
  purchase.sort=$('orderBy').selectedIndex;
  $('supplierRows').innerHTML=supplierRows(sourcingGroup(queries.importers),purchase.sort);
}
function clearNeeds(){
  $('buyQty').value=$('buyDays').value='';
  applyNeeds();
}
function matchingSuppliers(group,sort){
  const comparators=[(a,b)=>a[0].localeCompare(b[0]),(a,b)=>a[3]-b[3],(a,b)=>parseFloat(a[2])-parseFloat(b[2])];
  return group.entries.filter(r=>(!purchase.quantity||parseFloat(r[2])<=Number(purchase.quantity))&&(!purchase.days||r[3]<=Number(purchase.days))).sort(comparators[sort]);
}
function supplierRows(group,sort){
  const entries=matchingSuppliers(group,sort);
  return `<p class="filterStatus">${entries.length} of ${group.entries.length} sample suppliers match. ${entries.length?'Select the quality checks to include in your brief.':'Adjust your filters or prepare a custom sourcing brief.'}</p>
    ${entries.map(([name,city,min,days,quality,sample])=>{
      const index=group.entries.findIndex(entry=>entry[0]===name);
      return `<article class="supplyRow"><div><h3>${name}</h3><p>${city}</p></div>
      <div><small>Minimum order</small><b>${min}</b></div><div><small>Lead time</small><b>${days} days</b></div>
      <div><small>Quality evidence</small><b>${quality}</b><p>${sample}</p></div>
      <label><input type="checkbox" ${purchase.selected.has(index)?'checked':''} onchange="toggleEvidence(${index},this.checked)">Include check<span class="sr"> for ${name}</span></label></article>`;
    }).join('')}
    ${entries.length?`<div class="nextBrief"><span id="checkCount">${checkSummary(group)}</span><button class="sourceAction" onclick="sourceBrief()">Review brief ${icon('ArrowRight',18)}</button></div>`:''}`;
}
function chosenEvidence(group){
  if(!group)return [];
  return matchingSuppliers(group,0).filter(row=>purchase.selected.has(group.entries.indexOf(row))).map(row=>row[4].replace(/ (pending|available)$/i,''));
}
function checkSummary(group){
  const n=chosenEvidence(group).length;
  return n? n+' quality check'+(n===1?'':'s')+' selected':'Add your own requirements in the brief.';
}
function toggleEvidence(index,checked){
  if(checked)purchase.selected.add(index);
  else purchase.selected.delete(index);
  $('checkCount').textContent=checkSummary(sourcingGroup(queries.importers));
}
function sourceBrief(useSearch=false){
  rememberCountry();
  const entered=($('lookup')?.value??queries.importers).trim();
  if(!useSearch&&entered!==queries.importers){
    $('searchErr').textContent='Select Find suppliers to update your comparison before preparing a brief.';
    $('searchErr').hidden=false;
    $('lookup').focus();
    return;
  }
  if(useSearch)setProduct(entered);
  const group=sourcingGroup(queries.importers);
  if(group&&$('buyQty')?.reportValidity&&(!$('buyQty').reportValidity()||!$('buyDays').reportValidity()))return;
  const lines=[];
  if(group&&purchase.quantity)lines.push('Quantity requested: '+purchase.quantity+' '+sourcingExamples[supplierGroups.indexOf(group)][1]);
  if(purchase.days)lines.push('Maximum lead time: '+purchase.days+(purchase.days==='1'?' day':' days'));
  const checks=chosenEvidence(group);
  if(checks.length)lines.push('Please provide evidence for: '+checks.join(', '));
  serviceRequest(3,'','',{country:purchase.destination,details:lines.join('\n')});
}
