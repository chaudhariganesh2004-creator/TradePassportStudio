'use strict';
function shell(page,content){
 if(!member){
   document.body.className='portal publicResearch';
   document.title=(page==='report'?'Buyer report':'Importer directory')+' | TradePassport';
   $('root').innerHTML=siteHeader('exporters')+'<div class="studio">'+content+'</div>'+exportHelpLauncher();
   return;
 }
 const importing=member?.role==='importer';
 const nav=[['overview','LayoutDashboard','Overview'],['reviews','ClipboardCheck','Order reviews'],['buyers','Search','Find importers'],['saved-reports','FileCheck','Saved reports'],['simulator','Calculator','Deal simulator'],['negotiation','FilePenLine','Negotiation'],['passport','ShieldCheck','Trade passport'],['invoices','Files','Invoices'],['providers','Landmark','Financing routes']];
 const visible=importing?[nav[0],['importers','Package','Find suppliers'],['importer-passport','ShieldCheck','Trade passport']]:nav;
 const pageTitle=page==='workspace'?'Bill workspace':page==='report'?'Buyer report':nav.find(([key])=>key===page)[2];
 document.body.className='work studio';
 document.title=pageTitle+' | TradePassport';
 $('root').innerHTML=`<div class="layout">
 <aside id="side" aria-label="Workspace navigation">
 <div class="logobox">${brand.replace('#home','#overview')}<button class="sideclose" aria-label="Close menu" onclick="toggleSide(false)">${icon('X',23)}</button></div>
 <div class="navsection">Workspace</div>
 ${visible.map(([key,ic,label])=>`<a class="navitem ${key===page?'current':''}" ${key===page?'aria-current="page"':''} href="#${key}">${icon(ic)}<span>${label}</span></a>`).join('')}
 ${s?`<a class="navitem ${page==='workspace'?'current':''}" href="#workspace">${icon('FolderOpen')}<span>Current bill</span></a>`:''}
 <div class="navsection">Trade services</div>
 <a class="navitem" href="#markets">${icon('Globe')}<span>Market map</span></a>
 <a class="navitem" href="#requests">${icon('ClipboardList')}<span>My requests</span></a>
 <a class="navitem" href="#personal">${icon('UserRound')}<span>Personal details</span></a>
 <a class="navitem" href="#company">${icon('Building2')}<span>Company details</span></a>
 ${importing?'':'<a class="navitem" href="#importers">'+icon('Package')+'<span>Find suppliers</span></a>'}
 <button class="navitem" onclick="toggleSide(false);glossary()">${icon('Languages')}<span>Plain-terms guide</span></button>
 <div class="sidebottom"><button class="navitem" onclick="signOut()">${icon('ArrowLeft')}<span>Sign out</span></button><a class="navitem" href="#home">${icon('ArrowUpRight')}<span>Home</span></a>
 <div class="local">${icon('Database',17)}<div><b>${online?'Local database':'Browser preview'}</b><small>${online?'SQLite on this computer':'Launch with Start.cmd'}</small></div></div></div>
 </aside>
 <div class="working" data-page="${page}">
 <header class="top row"><div class="row"> <button id="openSidebar" class="hamb" aria-controls="side" aria-expanded="false" aria-label="Menu" onclick="toggleSide(true)">${icon('Menu')}</button><a href="#overview" class="crumb">My workspace ${icon('ChevronRight',15)}</a> <b>${pageTitle}</b></div>
 <div class="row">${langPicker()}${page==='workspace'?btn('Guide','guide()','text','BookOpen'):''}${importing?'':btn('New bill','restart(false)','dark small','Plus')}<button class="avatarBtn" aria-label="Account and sign out" onclick="accountMenu()">${e(member?.profile.name?.[0]||'T')}</button></div></header>
 ${content}${exportHelpLauncher()}</div></div>`;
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
 ${overview?`<header class="deskCover">
   <div class="tradeLabel">My workspace</div>
   <h1>Exporter overview</h1>
   <p>Compare the cash you could receive today against the cost of financing your invoice.</p>
   <a class="mint" href="#providers">Compare financing routes ${icon('ArrowRight',17)}</a>
 </header>
 ${tradeShortcuts()}
 <div class="stats">${stats.map(([ic,t,v])=>`<div><span>${icon(ic,18)}${t}</span><b>${v}</b></div>`).join('')}</div>`:
 `<div class="dashTitle"><h1>Invoices</h1><p>Open a saved bill to check shipment documents, compare offers or prepare an application.</p></div>`}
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
 const hasBill=!!s?.docs[0];
 return `<main id="main" class="wrap desk board financeDesk">
  <header class="row dashTitle"><div><h1>Financing <em>routes</em></h1>
    <p>Compare upfront cash, fees and final payment on the same invoice.</p></div>
    ${hasBill?btn('Compare current bill','go(2)','light small','Scale'):'<a href="#invoices" class="text">Saved invoices '+icon('ArrowUpRight',16)+'</a>'}
  </header>
  ${routeExample()}
  <section class="providerList">
    <div class="row"><h2>Questions for providers</h2>
      ${btn(hasBill?'Check current bill':'Start a bill',hasBill?'go(1)':'restart(false)','text','FileSearch')}</div>
    ${Object.values(routes).map(r=>`<article>
      <span class="routeicon">${icon(r.icon,22)}</span><div><h3>${r.label}</h3><small>${r.type}</small></div>
      <p>${r.ask}</p>${r.link?link('Source',r.link):''}</article>`).join('')}
    <p class="muted">Independent directory. Confirm eligibility and pricing with each provider. TradePassport has no commercial affiliation with these institutions.</p>
  </section>
 </main>`;
}
