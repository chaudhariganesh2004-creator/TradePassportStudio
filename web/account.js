'use strict';

let member=null, studioReady=false, resumePage='', pendingRequest=null;
function signInToResume(page){
  resumePage=page;
  navigate('login');
}
function resumeWorkspace(){
  const target=resumePage||'overview';
  resumePage='';
  navigate(target);
}
const localStudio=location.protocol==='http:' && location.hostname==='127.0.0.1';
const memberKey=key=>member?'tp.'+member.id+'.'+key:key;
const demoOnlyNote='Static preview · Demo profiles stay in this browser. Run Start.cmd for SQLite and personal accounts.';
// Other local tabs share the session cookie. Clear the previous view on account changes.
const accountChannel=localStudio && typeof BroadcastChannel==='function'?new BroadcastChannel('tp-session'):null;
if(accountChannel)accountChannel.onmessage=()=>{
  if(member)leaveAccount();
};

async function accountAPI(path,input){
  const response=await fetch('/api/'+path,{
    method:input?'POST':'GET',headers:{'Content-Type':'application/json','X-Account':member?.id||''},
    body:input?JSON.stringify(input):undefined
  });
  if(response.status===401 && member){leaveAccount();throw Error('Sign in again.')}
  const data=await response.json();
  if(!response.ok)throw Error(data.error||'Unable to reach your workspace.');
  return data;
}
function leaveAccount(){
  member=null;s=null;saved=[];meta={};online=false;
  location.replace(location.pathname+'#home');
  location.reload();
}
function accountMenu(){
 const p=member.profile;
 modal('My account',`<p>${e(p.name)} · ${e(p.company)}<br>${e(p.email)}</p>
   <div class="actions"><a class="text" href="#personal">Personal details</a>
   <a class="text" href="#company">Company details</a>
   <button class="dark" onclick="signOut()">Sign out</button></div>`);
}
async function signOut(){
  if(s?.docs[0]&&isDirty()&&!confirm('Sign out and discard unsaved invoice changes?'))return;
  try{
    if(localStudio){
      await accountAPI('logout',{});
      accountChannel?.postMessage('signed-out');
    }
    else sessionStorage.removeItem('tp.preview');
  }catch(err){return showMessage(err.message)}
  leaveAccount();
}
function previewMember(role){
  const id='preview-'+role;
  const entry=JSON.parse(localStorage.getItem(id)||'null');
  return {role,id,demo:true,profile:{...demoProfiles[role],...entry?.profile,complete:true},reports:entry?.reports||[],reviews:entry?.reviews||[]};
}
async function updateAccount(path,input){
  if(localStudio)member=await accountAPI(path,input);
  else {
    const next=structuredClone(member);
    if(path==='profile'){
      const {step,...values}=input;
      Object.assign(next.profile,values);
      if(step==='company')next.profile.complete=true;
    }else if(path==='reviews'){
      if(input.remove)next.reviews=next.reviews.filter(r=>r.id!==input.remove);
      else next.reviews.unshift({id:crypto.randomUUID(),saved:Date.now(),data:OrderReview.normalize(input.record,buyerDirectory)});
    }else{
      next.reports=next.reports.filter(id=>id!==input.buyer);
      if(input.save)next.reports.unshift(input.buyer);
    }
    localStorage.setItem(next.id,JSON.stringify(next));
    member=next;
  }
}
async function enterAccount(path,input,trigger){
  const status=$('loginError');
  if(trigger.disabled)return;
  const controls=Array.from(document.querySelectorAll('.accessPane button,.demoLaunch button'));
  controls.forEach(c=>c.disabled=true);
  if(status)status.textContent='';
  try{
    if(localStudio){
      member=await accountAPI(path,input);
      accountChannel?.postMessage('signed-in');
    }
    else{
      member=previewMember(input.role);
      sessionStorage.setItem('tp.preview',input.role);
    }
    await loadWorkspace();
    if(member.profile.complete)resumeWorkspace();
    else navigate('personal');
  }catch(err){
    const message=err instanceof TypeError?'Start the local service with Start.cmd and try again.':err.message;
    if(status)status.textContent=message;
    else showMessage(message);
    controls.forEach(c=>c.disabled=false);
  }
}
async function loadWorkspace(){
  if(!member)return;
  audience=member.role+'s';
  purchase.destination=member.profile.country||'';
  if(localStudio){
    try{saved=await api();online=true}catch{online=false;showMessage('Could not load saved invoices.')}
  }
  if(member.demo){
    try{await seedDemoWorkspace()}catch{showMessage('Some examples could not be loaded. Check local storage and reload.')}
  }
}
// Only initialise this demo once. Editing or removing examples should survive the next visit.
async function seedDemoWorkspace(){
  const key=memberKey('demo.v1');
  if(localStorage.getItem(key))return;
  const {role,profile:p}=member,exp=role==='exporter';
  const put=(k,value)=>{
    if(!localStorage.getItem(memberKey(k)))localStorage.setItem(memberKey(k),JSON.stringify(value));
  };
  put(passportKeys[role],{id:exp?'TP-EX-104':'TP-IM-218',person:p.name,business:p.company,
    email:p.email,country:p.country,iec:p.registration,role,evidence:'Fictional registration record',
    reviewed:new Date().toISOString(),credit:exp?{due:12,late:1,cash:540000,bills:450000}:{due:12,late:2,cash:32000,bills:25000}});
  put('tradepassport.requests',[{id:crypto.randomUUID(),date:'Demo',name:exp?services[1]:services[3],
    subject:exp?'Creek Pacific Trading LLC':'Ceramic tiles for Dubai',
    lines:exp?['Sample order CT-116 · Creek Pacific Trading LLC','Confirm payment at 60 days. Invoice ST-2048 shows 90 days.','Check the packing list against the order before shipping.']:
    ['Sample sourcing brief · Creek Pacific Trading LLC','2,000 m² of porcelain floor tiles, 600 × 600 mm, for Dubai.','Ask Vitrana Ceramics for a water absorption test, a sample and a dispatch date.']}]);
  if(exp){
    if(!member.reports.length)for(const buyer of ['strand','creek'])await updateAccount('reports',{buyer,save:true});
    if(!member.reviews.length)await updateAccount('reviews',{record:reviewStart(buyerDirectory[0])});
    if(online&&!saved.length){
      const {include,consent,report,...data}=seed(true);
      saved=[await api('POST',{data:{...data,step:0}})];
    }
  }
  localStorage.setItem(key,'1');
}
function accessScreen(register=false){
  document.body.className='access';
  document.title=(register?'Create account':'Sign in')+' | TradePassport';
  $('root').innerHTML=`<main id="main" class="accessPage">
    <section class="accessPane">
    ${brand}
    <div class="loginBox">
    <h1>${!localStudio?'Explore TradePassport':register?'Create your account':'Sign in'}</h1>
    <p>${!localStudio?'Choose a side of the same trade to explore the demo.':register?'Choose your role to personalise your workspace.':pendingRequest?'Sign in to continue preparing your request.':resumePage?'Sign in to return to your selection, then choose Save.':'Welcome back to your trade workspace.'}</p>
    ${localStudio?`<form id="loginForm" onsubmit="event.preventDefault();enterAccount('${register?'register':'login'}',Object.fromEntries(new FormData(this)),this.querySelector('button'))">
      ${register?`<label>Account type<select name="role"><option value="exporter">Indian exporter</option><option value="importer">International importer</option></select></label>`:''}
      <label>Email address<input type="email" name="email" autocomplete="username" required maxlength="100" placeholder="you@company.com"></label>
      <label>Password<input type="password" name="password" autocomplete="${register?'new':'current'}-password" required minlength="10" maxlength="128" placeholder="${register?'At least 10 characters':'Enter your password'}"></label>
      <button class="dark">${register?'Create account':'Sign in'} ${icon('ArrowRight',18)}</button>
    </form>
    <div class="loginLink">${register?'Already have an account?':'New to TradePassport?'} <a href="#${register?'login':'register'}">${register?'Sign in':'Create account'}</a></div>`:''}
    <p role="alert" id="loginError"></p>
    ${register?'':`<div class="demoTitle"><span>Try a demo account</span></div>
    <div class="demoButtons">${Object.entries(demoProfiles).map(([role,p])=>`<button type="button" onclick="enterAccount('demo',{role:'${role}'},this)">
      <span class="demoIcon">${icon(role==='exporter'?'Ship':'Package',22)}</span>
      <span><strong>${role==='exporter'?'Indian exporter':'Foreign importer'}</strong><small>${p.city} · ${p.name}</small></span>${icon('ArrowUpRight',16)}
    </button>`).join('')}</div>`}
    <p class="accessHint">${localStudio?(register?'Local prototype. Use sample details and a unique test password.':'No password needed for demos. Use fictional details only.'):demoOnlyNote}</p>
    </div><span class="accessFoot">${icon('Database',15)} ${localStudio?'Local workspace · SQLite':'Browser preview'}</span>
    </section>
    <aside class="accessPhoto">
      <div><span class="accessKicker">TradePassport &nbsp; / &nbsp; Export &amp; sourcing</span>
      <h2>From first enquiry<br>to final payment.</h2></div>
      <div class="accessRoute"><div><small>Exporter · India</small><b>Morbi</b></div>
        <span>${icon('Ship',21)}</span><div><small>Importer · UAE</small><b>Dubai</b></div>
        <p>Sample trade &nbsp; / &nbsp; Ceramic tiles</p></div>
    </aside>
  </main>`;
}
function profileScreen(stepName){
  const p=member.profile,personal=stepName==='personal',exporting=member.role==='exporter';
  const input=(key,label,placeholder='',optional=false)=>`<label>${label}<input name="${key}" value="${e(p[key])}" placeholder="${placeholder}" maxlength="${key==='phone'?28:key==='registration'?80:100}" ${optional?'':'required pattern=".*[^ ].*"'}></label>`;
  document.body.className='access';
  document.title=(personal?'Your profile':'Company details')+' | TradePassport';
  $('root').innerHTML=`<main id="main" class="profilePage">
    <header class="row">${brand}<button class="text" onclick="signOut()">Sign out ${icon('ArrowUpRight',16)}</button></header>
    <section class="profileBody">
      <aside><span class="accessKicker">${member.demo?'Demo · ':''}${exporting?'Indian exporter':'Foreign importer'}</span>
        <h1>${p.complete?'Your account':'Set up your workspace'}</h1>
        <nav>${['Personal details','Company details','Dashboard'].map((title,i)=>{
          const current=i===(personal?0:1);
          const label=`<b>${i+1}</b> ${title}`;
          return (i===0||p.complete||current)?`<a href="#${['personal','company','overview'][i]}" ${current?'aria-current="step"':''}>${label}</a>`:`<span>${label}</span>`;
        }).join('')}</nav>
      </aside>
      <form id="profileForm" class="panel" onsubmit="saveProfile(event,'${stepName}')">
        <h2>${personal?'Personal details':'Company details'}</h2>
        <p>${member.demo?'Fictional demo details are filled in. Review or edit them to continue.':personal?'Tell us who will manage this account.':'Add the business you represent.'}</p>
        ${personal?`${input('name','Full name','Your name')}
          <label>Email address<input type="email" value="${e(p.email)}" readonly></label>
          ${input('position','Role at company','e.g. Director') }${input('phone','Phone (optional)','Include country code',true)}`:
          `${input('company','Company legal name','Registered business name')}
          <div class="formgrid">${input('city','City') }${input('country','Country')}</div>
          ${input('product',exporting?'Main export product':'Product to source','e.g. Ceramic tiles')}
          ${input('registration',exporting?'IEC or exemption reference (optional)':'Trade registration (optional)','Use a sample reference',true)}`}
        <small>${member.demo?'Anyone using this browser can reopen the demo.':'Local prototype. Use fictional or redacted details.'}</small>
        <p id="profileStatus" role="alert"></p>
        <div class="row"><a class="text" href="#${personal?'overview':'personal'}" ${personal&&!p.complete?'hidden':''}>${personal?'Cancel':'Back'}</a>
        <button class="dark">${personal?'Save & continue':'Save & open dashboard'} ${icon('ArrowRight',16)}</button></div>
      </form>
    </section>
  </main>`;
}
async function saveProfile(event,stepName){
  event.preventDefault();
  const form=event.target,button=form.querySelector('button');
  const input={step:stepName};
  for(const [key,value] of new FormData(form))input[key]=value.trim();
  button.disabled=true;
  try{
    await updateAccount('profile',input);
    purchase.destination=member.profile.country||'';
    if(stepName==='personal')navigate('company');
    else resumeWorkspace();
  }catch(err){$('profileStatus').textContent=err.message;button.disabled=false}
}
