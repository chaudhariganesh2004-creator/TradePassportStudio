'use strict';
function shell(page,content){
 const nav=[['overview','LayoutDashboard','Overview'],['simulator','Calculator','Deal simulator'],['negotiation','FilePenLine','Negotiation'],['passport','ShieldCheck','Trade passport'],['invoices','Files','Invoices'],['providers','Landmark','Financing routes']];
 const pageTitle=page==='workspace'?'Bill workspace':nav.find(([key])=>key===page)[2];
 document.body.className='work studio';
 document.title=pageTitle+' | TradePassport';
 $('root').innerHTML=`<div class="layout">
 <aside id="side" aria-label="Workspace navigation">
 <div class="logobox">${brand}<button class="sideclose" aria-label="Close menu" onclick="toggleSide(false)">${icon('X',23)}</button></div>
 <div class="navsection">Workspace</div>
 ${nav.map(([key,ic,label])=>`<a class="navitem ${key===page?'current':''}" ${key===page?'aria-current="page"':''} href="#${key}">${icon(ic)}<span>${label}</span></a>`).join('')}
 ${s?`<a class="navitem ${page==='workspace'?'current':''}" href="#workspace">${icon('FolderOpen')}<span>Current bill</span></a>`:''}
 <div class="navsection">Trade services</div>
 <a class="navitem" href="#requests">${icon('ClipboardList')}<span>My requests</span></a>
 <a class="navitem" href="#exporters">${icon('Globe2')}<span>Buyer reports</span></a>
 <a class="navitem" href="#importers">${icon('Package')}<span>Find suppliers</span></a>
 <button class="navitem" onclick="toggleSide(false);openExportHelp()" aria-haspopup="dialog">${icon('CircleHelp')}<span>Ask about exports</span></button>
 <button class="navitem" onclick="toggleSide(false);glossary()">${icon('Languages')}<span>Plain-terms guide</span></button>
 <div class="sidebottom"><a class="navitem" href="#home">${icon('ArrowUpRight')}<span>Home</span></a>
 <div class="local">${icon('Database',17)}<div><b>${online?'Local database':'Storage unavailable'}</b><small>${online?'Private to this computer':'Launch with Node.js'}</small></div></div></div>
 </aside>
 <div class="working">
 <header class="top row"><div class="row"> <button id="openSidebar" class="hamb" aria-controls="side" aria-expanded="false" aria-label="Menu" onclick="toggleSide(true)">${icon('Menu')}</button><span class="crumb">Export desk ${icon('ChevronRight',15)}</span> <b>${pageTitle}</b></div>
 <div class="row">${langPicker()}${page==='workspace'?btn('Guide','guide()','text','BookOpen'):''}${btn('New bill','restart(false)','dark small','Plus')}</div></header>
 ${content}</div></div>`;
}
function toggleSide(open){
 const side=$('side');
 if(!side || (!open && !document.body.classList.contains('sideOpen')))return;
 const trigger=$('openSidebar');
 document.body.classList.toggle('sideOpen',open);
 trigger.setAttribute('aria-expanded',String(open));
 side.nextElementSibling.inert=open;
 if(open)side.querySelector('.sideclose').focus({preventScroll:true});
 else trigger.focus({preventScroll:true});
}
window.addEventListener('keydown',event=>{
 if(!document.body.classList.contains('sideOpen'))return;
 if(event.key==='Escape'){toggleSide(false);return}
 if(event.key!=='Tab')return;
 const links=$('side').querySelectorAll('a,button');
 if(event.shiftKey && document.activeElement===links[0]){
   event.preventDefault();links[links.length-1].focus();
 }else if(!event.shiftKey && document.activeElement===links[links.length-1]){
   event.preventDefault();links[0].focus();
 }
});
window.addEventListener('click',event=>{
 if(event.target.closest?.('#side a') && document.body.classList.contains('sideOpen'))toggleSide(false);
});
window.matchMedia?.('(min-width:768px)').addEventListener('change',event=>{
 if(event.matches)toggleSide(false);
});
function statusFor(x){
 if(x.assigned==='yes')return ['Prior claim','amber'];
 if(Finance.issues(x.docs).length)return ['Review needed','amber'];
 if(x.docs.some(d=>!d))return ['Missing records','amber'];
 return [['Fields match','good'],['Check routes','blue'],['Compare offers','blue'],['Draft prepared','good']][x.step]
}
function dashboard(page){
 if(page==='providers')return shell(page,providerDirectory());
 const overview=page==='overview',items=saved;
 const count=items.filter(({data})=>statusFor(data)[1]==='amber').length;
 const stats=[['Files','Invoices',items.length],['Wallet','Invoice value',usd(items.reduce((a,x)=>a+x.data.docs[0].value,0))],['TriangleAlert','Needs attention',count],['FileText','Drafts',items.filter(x=>statusFor(x.data)[0]==='Draft prepared').length]];
 shell(page,`<main id="main" class="wrap desk board">
 <div class="row dashTitle"><div><h1>${overview?'Exporter overview':'Invoices'}</h1><p>${overview?'Plan an order, prepare buyer questions and reuse reviewed records.':'Manage saved invoices, document checks and financing quotes.'}</p></div></div>
 ${overview?`<div class="toolLinks">
   <a href="#simulator">${icon('Calculator',23)}<b>Export deal simulator</b><span>Compare deposits, cash and profit.</span></a>
   <a href="#negotiation">${icon('FilePenLine',23)}<b>Buyer negotiation copilot</b><span>Draft questions for your buyer.</span></a>
   <a href="#passport">${icon('ShieldCheck',23)}<b>Trade passport</b><span>Reuse checked records with consent.</span></a>
 </div><div class="stats">${stats.map(([ic,t,v])=>`<div><span>${icon(ic,18)}${t}</span><b>${v}</b></div>`).join('')}</div>
 <section class="banner"><div class="eyebrow">Trade finance</div><h2>How much cash will your invoice release?</h2>
 ${btn('Compare quotes',s?.docs[0]?'go(2)':'startComparison()','mint small','Scale')}</section>`:''}
 <section class="panel queue"><div class="row"><h2>${overview?'Recent invoices':'All invoices'}</h2>
 <label class="find">${icon('Search',17)}<input type="search" placeholder="Search invoices or buyers" aria-label="Search invoices" oninput="filterCases(this.value)"></label></div>
 <div class="scrolltable"><table><thead><tr><th>Invoice</th><th>Buyer</th><th>Value</th><th>Terms</th><th>Status</th><th>Actions</th></tr></thead><tbody>
 ${items.slice(0,overview?4:undefined).map(({data:x,updated},i)=>{
 const d=x.docs[0],action='loadCase('+i+')';
 return `<tr><td><button class="text" onclick="${action}">${e(d.ref)}</button>${updated?`<small>${new Date(updated).toLocaleDateString('en-IN')}(${x.demo?'sample':'local'})</small>`:''}</td><td>${e(d.buyer)}</td><td><b>${usd(d.value)}</b></td><td>${d.days} days</td><td>${tag(...statusFor(x))}</td>
 <td><div class="tableactions">${btn('Open',action,'text','ArrowUpRight')}<button aria-label="Delete ${e(d.ref)}" class="text danger" onclick="deleteCase(${i})">${icon('Trash2',16)}</button></div></td></tr>`
 }).join('')}</tbody></table></div>
 <p id="nothing" class="empty" ${items.length?'hidden':''}>${items.length?'No invoices match your search.':'No saved bills yet. Select New bill to check an invoice.'}</p>
 ${overview?btn('View all invoices',"navigate('invoices')",'text seeall','ArrowRight'):''}</section>
 <div class="under">${icon('LockKeyhole',15)}<span>Use redacted samples. Saved cases include buyer details and can be deleted under Invoices.</span></div></main>`)
}
function filterCases(query){
 const rows=Array.from(document.querySelectorAll('tbody tr'));
 rows.forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(query.trim().toLowerCase()));
 $('nothing').hidden=rows.some(row=>!row.hidden)
}
function providerDirectory(){
 return `<main id="main" class="wrap desk board"><h1>Financing routes & public rules</h1><p class="intro">Use these questions to prepare an enquiry. Regulated institutions determine final eligibility, pricing and onboarding.</p>
 <div class="directory">${Object.entries(routes).map(([k,r])=>`<section class="panel"><div class="row"><span class="routeicon">${icon(r.icon,25)}</span>${tag(r.type,'blue')}</div><h2>${r.label}</h2><p>${r.ask}</p>
 <div class="row">${btn(s?.docs[0]?'Check current bill':'Start a bill',s?.docs[0]?'go(1)' :'restart(false)','text','FileSearch')}${r.link?link('Source',r.link):''}</div></section>`).join('')}</div>
 ${note('Independent reference directory','No commercial partnership is implied. Confirm eligibility, recourse, documentation and pricing directly with each institution.')}</main>`;
}
