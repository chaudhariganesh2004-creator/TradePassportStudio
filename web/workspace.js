function seed(demo){
  return {demo,docs:demo?Finance.example():[null,null,null,null],fx:85,credit:demo?25000:0,need:demo?250000:0,percent:80,
    buyer:false,buyerChecks:{registry:false,nameMatch:false,activityMatch:false,history:demo?'repeat':'unknown'},
    transport:{mode:demo?'courier':'none',ref:demo?'AWB-DXB-7741':'',buyerMatch:demo},
    ack:false,assigned:'unknown',chosen:null,consent:false,
    instrument:'open_account',monthlyShipments:demo?3:1,orderCost:demo?275000:0,subvention:false,
    offers:demo?[{id:0,name:'Offer A · Bank',pct:80,rate:8,fee:1000,basis:360},{id:1,name:'Offer B · IFSC',pct:90,rate:9,fee:2000,basis:360}]:[],
    route:'bank',sampleTerms:demo,report:false,include:false,fixed:[]};
}
function go(n){
  if(step===2&&$('settings')&&!syncTerms())return;
  if(!s)s=seed(false);
  if(n&&(!s.docs[0]||Finance.issues(s.docs).length)){showMessage("Review the invoice and resolve conflicting fields first.");n=0}
  step=n;
  navigate('workspace');
  scrollTo(0,0);
}
const steps=['Documents','Eligibility','Compare','Application'];
const headings=['Verify buyer and documents','Check provider eligibility & gaps','Compare usable cash & margin','Prepare your application'];
const descriptions=['Review shipment records, fix discrepancies and check buyer identity evidence before approaching any financier.','Diagnose which GIFT City and bank routes fit your ticket size, payment instrument and recurring shipments.','Compare usable cash against your working-capital target, effective APR, order margin and conditional subsidies.','Keep your buyer name masked until you consent, then export a structured enquiry package.'];
function workspace(){
  document.title=steps[step]+' | TradePassport';
  document.body.className='work studio';
  const d=s.docs[0];
  const hint=lang!=='en'?note(langCopy[lang].label,tLang('stepHint')[step]):'';
  let content=`<main class="wrap desk" id="main">
  <div class="row casebar"><div class="row caseid">${tag(s.demo?'Sample case':meta.id?'Local case':'Unsaved case',s.demo?'blue':'good')} <b>Exporter workspace</b> <span class="muted">USD invoices</span></div>
  <div class="row">${d?'<span class="muted">'+e(d.ref||'Invoice')+'</span><strong>'+usd(d.value)+'</strong>':''}</div></div>
  <div class="steps" role="navigation" aria-label="Application steps">${steps.map((t,i)=>`<button onclick="go(${i})" ${i===step?'aria-current="step"':''} class="${i===step?'now':i<step?'past':''}"><span>${i<step?icon('Check',16):i+1}</span>${t}</button>`).join('')}</div>
  <div class="row deskhead"><div><h1>${headings[step]}</h1><p>${descriptions[step]}</p></div><div class="row">${d?btn('Ask buyer','negotiateBill()','text','FilePenLine'):''}${btn('Save case','saveCase()','dark small','Save')}</div></div>
  ${hint}${step===0&&d?documentProgress():''}${[documentView,eligibility,compare,application][step]()}
  <div class="under">${icon('LockKeyhole',15)} <span>Original files stay in your browser. Use Save case to keep fields on this computer. No application is sent.</span></div></main>`;
  shell('workspace',content);
  if(s.openInvoiceEditor){delete s.openInvoiceEditor;editDoc(0)}
}
function bar(next='',disabled=false){
return `<div class="row footbar">${step?btn('Back','go('+(step-1)+')','text','ArrowLeft'):btn('Overview',"navigate('overview')",'text')}<button class="dark" ${disabled?'disabled':''} onclick="go(${step+1})">${next}</button></div>`
}
