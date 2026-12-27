'use strict';
let meta={},saved=[],online=false,busySaving=false;
const routes={
 bank:{label:'Existing bank',ask:'Confirm the available post-shipment limit, recourse, fees and how any packing credit will be adjusted.',type:'Bank bill discounting',icon:'Landmark'},
 m1:{label:'M1NXT',ask:'Confirm the minimum ticket, onboarding steps and the buyer acceptance required before bidding.',type:'Trade finance platform',link:sources.m1,icon:'Building2'},
 vtx:{label:'Vayana TradeXchange',ask:'Check the US$10,000 minimum financed and the permitted advance for this buyer.',type:'Trade finance platform',link:sources.vtx,icon:'Globe'},
 exim:{label:'India Exim Finserve',ask:'Check the buyer limit, recurring volumes and available export factoring terms.',type:'Export factoring',link:sources.exim,icon:'Wallet'}
};
function navigate(page){
 if(location.hash==='#'+page)render();
 else location.hash=page;
}
function openApp(){navigate('overview')}
function render(){
 closeModal();scrollTo({top:0,left:0,behavior:'instant'});
 const key=location.hash.replace(/^#/,'');
 if(!studioReady)return;
 if(!member&&!['login','register'].includes(key)){resumePage='';pendingRequest=null;}
 const sections={workflow:'journey',financing:'estimator',positioning:'discovery',faq:'faq',estimator:'estimator',discovery:'discovery',sourcing:'sourcing',documents:'documents',why:'why'};
 if(!key||Object.hasOwn(sections,key)||['home','markets','exporters','importers','finance','about','results','pricing'].includes(key)){
   siteScreen(Object.hasOwn(sections,key)||key==='pricing'?'exporters':key||'home');
   if(Object.hasOwn(sections,key))$(sections[key])?.scrollIntoView();
   return;
 }
 if(key==='buyers')return directoryScreen(key);
 if(key==='report'||key.startsWith('buyer/'))return reportScreen(key==='report'?'harbourline':key.slice(6));
 if(!member)return accessScreen(localStudio&&key==='register');
 if(key==='personal'||key==='company'||!member.profile.complete){
   return profileScreen(key==='company'&&member.profile.name?'company':'personal');
 }
 if(['login','register','overview'].includes(key)){
   personalDashboard();
   if(pendingRequest){
     const args=pendingRequest;
     pendingRequest=null;
     serviceRequest(...args);
   }
   return;
 }
 if(key==='reviews'||key.startsWith('review/')){
   if(member.role!=='exporter')return personalDashboard();
   return key==='reviews'?reviewList():reviewScreen(key.slice(7));
 }
 if(key==='saved-reports')return directoryScreen(key);
 if(key==='simulator')return dealScreen();
 if(key==='negotiation')return negotiationScreen();
 if(key==='passport')return passportScreen();
 if(key==='importer-passport')return passportScreen('importer');
 if(key==='workspace'&&s)return workspace();
 if(['overview','workspace','invoices','providers'].includes(key))return dashboard(key==='workspace'?'overview':key);
 siteScreen(key==='requests'?key:'home');
}
function switchBill(next){
 if(s?.docs[0]&&isDirty()){
   modal('Leave this bill?',`<p>Unsaved changes will be lost. You can save the case in the workspace before switching.</p><div class="actions">${btn('Stay on bill',"closeModal();go(step)",'light')}<button class="dark" id="leaveBill">Discard and continue</button></div>`);
   $('leaveBill').onclick=()=>{closeModal();next()};
 }else {closeModal();next()}
}
function snapshot(){
 const {include,consent,report,...rest}=s;
 return JSON.stringify({...rest,step});
}
function isDirty(){return s&&snapshot()!==meta.snapshot}
function begin(demo,defaults={}){
 s={...seed(demo),...defaults};step=0;meta={};if(demo)meta.snapshot=snapshot();
 go(0)
}
function restart(demo){if(!member)return navigate('login');switchBill(()=>begin(demo))}
function loadCase(index){
 switchBill(()=>{
   const item=saved[index];
   if(!item)return showMessage('Reload the invoice list.');
   s=structuredClone(item.data);
   step=s.step;delete s.step;s.include=false;invalidate();
   meta={id:item.id,revision:item.revision};
   meta.snapshot=snapshot();
   go(step)
 })
}
async function api(method='GET',data){
 if(!localStudio)throw Error('Run Start.cmd to save invoice cases in SQLite.');
 const response=await fetch('/api/cases',{method,headers:{'Content-Type':'application/json','X-Account':member?.id||''},body:data?JSON.stringify(data):undefined});
 if(response.status===401){leaveAccount();throw Error('Sign in again.')}
 const result=await response.json();
 if(!response.ok)throw Error(result.error||'The local service is unavailable.');
 return result
}
function saveCase(){
 if(!s.docs[0])return showMessage('Add an invoice before saving.');
 if(step===2&&!syncTerms())return;
 modal(meta.id?'Update saved case?':'Save this case locally?',`<p>Store invoice details, buyer name, check results and quotes in SQLite on this computer. Anyone with local access may read these fields. Use redacted or fictional records only.</p>
 ${pair('Invoice',e(s.docs[0].ref))}${pair('Original documents','Excluded')}
 <p class="muted" id="saveError" role="alert"></p>
 <div class="actions">${btn('Cancel','closeModal()','light')}<button id="commit" class="dark" onclick="commitCase()">Save locally</button></div>`)
}
async function commitCase(){
 if(busySaving)return;busySaving=true;
 const current=s,stamp=snapshot(),commit=$('commit');commit.disabled=true;
 try{
  const item=await api('POST',{id:meta.id,revision:meta.revision,data:JSON.parse(stamp)});
  saved=[item,...saved.filter(x=>x.id!==item.id)];online=true;
  if(current===s){meta={id:item.id,revision:item.revision,snapshot:stamp};if(commit.isConnected)closeModal();if(location.hash==='#workspace')workspace()}
  showMessage('Case saved on this computer.')
 }catch(err){if($('saveError'))$('saveError').textContent=err.message;else showMessage(err.message)}
 finally{busySaving=false;commit.disabled=false}
}
function deleteCase(i){
 const item=saved[i];
 modal('Delete saved case?',`<p>Delete ${e(item.data.docs[0].ref)} from this computer? This action cannot be undone. Downloaded copies stay on your device.</p><div class="actions">${btn('Cancel','closeModal()','light')}<button id="deleteConfirm" class="light danger">Delete case</button></div>`);
 $('deleteConfirm').onclick=async()=>{
  try{
   await api('DELETE',{id:item.id,revision:item.revision});saved=saved.filter(x=>x.id!==item.id);
   if(meta.id===item.id){meta={};s=null;step=0}
   render();showMessage('Case deleted.')
  }catch(err){showMessage(err.message)}
 }
}
window.addEventListener('hashchange',render);
window.addEventListener('beforeunload',ev=>{if(s?.docs[0]&&isDirty()){ev.preventDefault();ev.returnValue=true}});
async function startStudio(){
 try{
   if(localStudio)member=await accountAPI('session');
   else{
     const role=sessionStorage.getItem('tp.preview');
     if(Object.hasOwn(demoProfiles,role))member=previewMember(role);
   }
   await loadWorkspace();
 }catch{member=null}
 studioReady=true;
 render();
}
window.addEventListener('pageshow',ev=>{if(ev.persisted)location.reload()});
startStudio();
