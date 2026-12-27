'use strict';

// Keep sovereign export-credit categories entirely separate from company screening.
const economies=new Map(marketData.map(row=>[row[0],row]));
const marketBuyers={ARE:'creek',NLD:'strand',GBR:'harbourline',SGP:'cove',CAN:'meridian'};
const marketState={iso:'ARE',layer:'credit',comparison:['IND'],zoom:1};
const marketColors={
  credit:['#09655c','#198870','#48b598','#91ce99','#f0ce70','#f2a34d','#e77545','#b44046'],
  growth:['#bc4549','#eea66b','#a6d4c1','#49af9b','#207e83','#174f74']
};
const noClass={missing:'No entry',unclassified:'Unclassified',benchmark:'Benchmark market'};

function companyHome(){
  return `<section class="companyIntro" id="home">
    <div class="bound">
      <span class="marketLabel">TradePassport &nbsp; / &nbsp; International trade</span>
      <h1>Know who you’re<br>trading <em>with.</em></h1>
      <p>We help Indian exporters check overseas buyers and prepare for invoice finance. International buyers can compare Indian suppliers and prepare sourcing requests.</p>
      <div class="demoLaunch">
        ${member?`<a class="mainDemo" href="#overview">My dashboard ${icon('ArrowRight',18)}</a>
          <a href="#markets">Explore markets ${icon('Globe',18)}</a>`:
          ['exporter','importer'].map(role=>`<button class="${role==='exporter'?'mainDemo':'altDemo'}" onclick="enterAccount('demo',{role:'${role}'},this)">${role==='exporter'?'Try exporter demo':'Try importer demo'} ${icon('ArrowRight',17)}</button>`).join('')}
      </div>
      ${member?'':'<small>One click opens a sample account. No password needed.</small><div id="loginError" role="alert"></div>'}
    </div>
  </section>${marketExplorer(false)}${home(true)}`;
}

function savedMarkets(){
  if(!member)return [];
  try{
    const choices=JSON.parse(localStorage.getItem(memberKey('markets'))||'null');
    if(Array.isArray(choices))return choices.filter(id=>economies.has(id));
  }catch{}
  return !member.demo?[]:member.role==='importer'?['IND','SGP']:['ARE','NLD','GBR'];
}
function marketSummary(){
  const list=savedMarkets();
  return list.length?list.length+' saved · '+list.slice(0,3).map(id=>economies.get(id)[1]).join(', '):'Compare countries and save markets';
}
function toggleMarket(){
  if(!member)return signInToResume('markets');
  const iso=marketState.iso,list=savedMarkets();
  try{
    localStorage.setItem(memberKey('markets'),JSON.stringify(list.includes(iso)?list.filter(id=>id!==iso):[iso,...list]));
  }catch{return showMessage('Unable to save this market. Check browser storage.')}
  refreshMarket();
  $('marketSave').focus({preventScroll:true});
}
function setMarketForBuyer(id){
  marketState.iso=Object.keys(marketBuyers).find(code=>marketBuyers[code]===id)||'ARE';
}
function marketMetric(row,layer){
  if(!row)return 'No data';
  if(layer==='credit')return row[2]===null?noClass[row[5]]:'Class '+row[2];
  return row[4]===null?'No data':row[4].toFixed(2)+'%';
}
function marketColor(row,layer){
  const value=row?.[layer==='credit'?2:4];
  if(value==null)return '#d6dfe8';
  const index=layer==='credit'?value:[0,2,4,6,8].filter(n=>value>=n).length;
  return marketColors[layer][index];
}
function marketChange(row){
  const [,,now,prior]=row;
  if(now===null||prior===null)return '—';
  return now===prior?'Unchanged':prior+' → '+now;
}
function marketGraphic(){
  const {iso,layer}=marketState;
  const shapes=Object.entries(marketShapes).map(([code,path])=>{
    const row=economies.get(code);
    return `<path d="${path}" fill="${marketColor(row,layer)}" ${row?`data-code="${code}"`:''} class="${iso===code?'chosenLand':''}" vector-effect="non-scaling-stroke"/>`;
  }).join('');
  // A centre point keeps small trading hubs selectable at world scale.
  const dots={ARE:[929,252],SGP:[1130,345],HKG:[1161,260],BHR:[914,244],QAT:[918,247],MLT:[774,204]};
  return `<svg viewBox="0 0 1440 600" role="img" aria-label="World map. Use the country list for keyboard selection." onclick="if(event.target.dataset.code)pickMarket(event.target.dataset.code)" onpointermove="marketHint(event)" onpointerleave="$('marketHint').hidden=true">
    <g fill-rule="evenodd">${shapes}</g>
    ${Object.entries(dots).map(([code,[x,y]])=>`<circle data-code="${code}" cx="${x}" cy="${y}" r="5" fill="${marketColor(economies.get(code),layer)}" class="${iso===code?'chosenLand':''}"/>`).join('')}
    </svg>`;
}
function marketHint(ev){
  const row=economies.get(ev.target.dataset.code),el=$('marketHint');
  el.hidden=!row;
  if(!row)return;
  el.textContent=row[1]+' · '+marketMetric(row,marketState.layer);
  const rect=$('mapWindow').getBoundingClientRect();
  el.style.left=Math.max(4,Math.min(rect.width-el.offsetWidth-4,ev.clientX-rect.left+12))+'px';
  el.style.top=Math.max(4,ev.clientY-rect.top-el.offsetHeight-8)+'px';
}
function zoomMarket(delta=0){
  const state=marketState,area=$('mapScroll'),svg=area.querySelector('svg');
  state.zoom=Math.min(5,Math.max(1,state.zoom+delta));
  svg.style.width=(state.zoom*100)+'%';
  const box=svg.querySelector('.chosenLand')?.getBBox();
  area.scrollLeft=area.scrollWidth*(box?(box.x+box.width/2)/1440:0.5)-area.clientWidth/2;
  area.scrollTop=area.scrollHeight*(box?(box.y+box.height/2)/600:0.5)-area.clientHeight/2;
}
function changeLayer(layer){
  marketState.layer=layer;
  for(const button of document.querySelectorAll('[data-layer]'))button.setAttribute('aria-pressed',String(button.dataset.layer===layer));
  $('mapScroll').innerHTML=marketGraphic();
  $('mapLegend').innerHTML=marketLegend();
  $('marketHint').hidden=true;
  zoomMarket();
}
function pickMarket(iso){
  if(!economies.has(iso))return;
  marketState.iso=iso;
  $('marketSelect').value=iso;
  $('marketHint').hidden=true;
  const map=$('mapScroll');
  for(const el of map.querySelectorAll('.chosenLand'))el.classList.remove('chosenLand');
  for(const el of map.querySelectorAll('[data-code="'+iso+'"]'))el.classList.add('chosenLand');
  if(marketState.zoom>1)zoomMarket();
  refreshMarket();
}
function marketLegend(){
  const {layer}=marketState;
  const labels=layer==='credit'?['0','1','2','3','4','5','6','7']:['<0%','0–<2%','2–<4%','4–<6%','6–<8%','≥8%'];
  return `<strong>${layer==='credit'?'OECD class · Oct 2026':'GDP growth · 2024'}</strong>
    ${[...marketColors[layer],'#d6dfe8'].map((c,i)=>`<span><i style="background:${c}"></i>${e(labels[i]||(layer==='credit'?'No class':'No data'))}</span>`).join('')}`;
}
function marketPanel(){
  const {iso,comparison}=marketState,row=economies.get(iso);
  const buyer=buyerDirectory.find(b=>b.id===marketBuyers[iso]);
  const watching=savedMarkets().includes(iso),comparing=comparison.includes(iso);
  const change=marketChange(row);
  return `<div aria-live="polite"><h3>${e(row[1])}</h3>
    <dl><div><dt>Export credit</dt><dd>${marketMetric(row,'credit')}</dd></div>
      ${change==='—'?'':`<div><dt>Class change</dt><dd>${change}</dd></div>`}
      <div><dt>GDP growth, 2024</dt><dd>${marketMetric(row,'growth')}</dd></div></dl>
    ${!marketShapes[iso]?'<small>Selected via the country list. The full territory is too small or unavailable at this scale.</small>':''}
    </div>
    <div class="marketActions">
      <button id="compareAction" aria-pressed="${comparing}" onclick="compareMarket('${iso}')" ${!comparing&&comparison.length>=3?'disabled':''}>${comparing?'Remove':'Compare'} ${comparing?'−':'+'}</button>
      <button id="marketSave" aria-pressed="${watching}" onclick="toggleMarket()">${watching?'Saved ✓':member?'Save market':'Sign in to save'}</button>
    </div>
    ${iso==='IND'?`<a href="#importers">Find Indian suppliers ${icon('ArrowRight',16)}</a>`:
      buyer?`<a href="#buyer/${buyer.id}">Sample buyer · ${buyer.product} ${icon('ArrowRight',16)}</a>`:
      `<a href="#buyers">Browse sample buyers ${icon('ArrowRight',16)}</a>`}`;
}
function compareMarket(iso){
  const a=marketState.comparison;
  if(a.includes(iso))a.splice(a.indexOf(iso),1);
  else if(a.length<3&&economies.has(iso))a.push(iso);
  refreshMarket();
  $('compareAction').focus({preventScroll:true});
}
function marketLists(){
  const markets=savedMarkets(),list=marketState.comparison;
  return `${markets.length?`<div class="marketSaved"><strong>Saved markets</strong>${markets.map(id=>`<button onclick="pickMarket('${id}')">${e(economies.get(id)[1])}</button>`).join('')}</div>`:''}
    ${list.length?`<div class="compareWrap"><div class="compareHead"><strong>Compare markets · ${list.length}/3</strong>
      <span>${list.length===3?'Remove a market to add another.':'Choose a country and select Compare.'}</span></div>
      <div class="marketTable"><table><thead><tr><th>Country or economy</th><th>OECD class</th><th>Class change</th><th>GDP growth · 2024</th><th aria-label="Remove"></th></tr></thead>
      <tbody>${list.map(code=>{
        const row=economies.get(code);
        return `<tr><td><button onclick="pickMarket('${code}')">${e(row[1])}</button></td><td>${marketMetric(row,'credit')}</td><td>${marketChange(row)}</td><td>${marketMetric(row,'growth')}</td><td><button onclick="compareMarket('${code}')" aria-label="Remove ${e(row[1])}">${icon('X',16)}</button></td></tr>`;
      }).join('')}</tbody></table></div></div>`:''}`;
}
function refreshMarket(){
  $('marketPanel').innerHTML=marketPanel();
  $('marketLists').innerHTML=marketLists();
}
function marketExplorer(full){
  marketState.zoom=1;
  const title=full?'h1':'h2';
  return `<section class="marketExplorer bound" aria-labelledby="mapTitle">
    <div class="mapHeading"><div><span class="marketLabel">Market intelligence</span>
      <${title} id="mapTitle">Explore global markets</${title}></div>
      <div class="marketLayers" role="group" aria-label="Map indicator">
        ${[['credit','Export credit'],['growth','GDP growth']].map(([key,label])=>`<button data-layer="${key}" aria-pressed="${marketState.layer===key}" onclick="changeLayer('${key}')">${label}</button>`).join('')}
      </div></div>
    <div class="marketFrame"><div class="mapBody">
      <div class="mapWindow" id="mapWindow">
        <div id="mapScroll" tabindex="0" aria-label="Interactive map. Scroll to pan when zoomed.">${marketGraphic()}</div>
        <div id="marketHint" hidden></div>
        <div class="mapTools">${[[1,'Zoom in','+'],[-1,'Zoom out','−'],[-5,'Reset zoom','↺']].map(([n,label,sign])=>`<button title="${label}" aria-label="${label}" onclick="zoomMarket(${n})">${sign}</button>`).join('')}</div>
      </div>
      <div id="mapLegend">${marketLegend()}</div>
    </div>
    <aside><label for="marketSelect">Country or economy</label>
      <select id="marketSelect" onchange="pickMarket(this.value)">${[...marketData].sort((a,b)=>a[1].localeCompare(b[1])).map(([id,name])=>`<option value="${id}" ${marketState.iso===id?'selected':''}>${e(name)}</option>`).join('')}</select>
      <div id="marketPanel">${marketPanel()}</div>
    </aside></div>
    ${full?`<div class="marketSaved classUpdates"><strong>OECD class changes · October 2026</strong>
      ${marketData.filter(row=>row[2]!==null&&row[3]!==null&&row[2]!==row[3]).map(row=>`<button onclick="pickMarket('${row[0]}')">${e(row[1])} &nbsp;${marketChange(row)}</button>`).join('')}</div>`:''}
    <div id="marketLists">${marketLists()}</div>
    <div class="marketNotes"><p>OECD country classifications help determine minimum premiums for officially supported export credits. They do not assess individual buyers.</p>
      <details><summary>Sources and coverage</summary>
      <p><a href="https://www.oecd.org/content/dam/oecd/en/topics/policy-sub-issues/country-risk-classification/cre-crc-current-english.pdf" target="_blank" rel="noopener">OECD Arrangement · 16 October 2026</a> compares each assigned class with the previous published value. A higher class indicates greater country risk for this purpose. Grey areas have no numeric class in this snapshot. Benchmark markets are treated separately. The Participants neither endorse nor encourage other uses.</p>
      <p><a href="https://data.worldbank.org/indicator/NY.GDP.MKTP.KD.ZG" target="_blank" rel="noopener">World Bank · 2024</a> annual real GDP growth, rounded to two decimals (CC BY 4.0). Grey means unavailable on this layer. Both datasets are static snapshots.</p>
      <p>Generalised boundaries from Natural Earth via world-atlas. Some small economies are available only in the list. Boundaries are illustrative and imply no position on territorial status. Buyer reports use fictional data.</p>
      </details></div>
  </section>`;
}
