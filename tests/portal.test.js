'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

// Exercise the real page templates and submit handlers with in-memory browser state.
function portal(authenticated=true){
  const read=file=>fs.readFileSync(path.join(__dirname,'../web',file),'utf8');
  const nodes=new Map(),storage=new Map();
  function element(id){
    if(!nodes.has(id))nodes.set(id,{
      innerHTML:'',open:false,showModal(){this.open=true},close(){this.open=false},
      addEventListener(){},focus(){},scrollIntoView(){},querySelector:()=>({focus(){}}),
      elements:{plan:{value:'0'}}
    });
    return nodes.get(id);
  }
  let hash='';
  const context=vm.createContext({
    document:{querySelector:element,getElementById:element,body:{}},
    window:{addEventListener(){}},location:{
      get hash(){return hash},
      set hash(value){hash=value && !value.startsWith('#')?'#'+value:value},
      protocol:'file:'
    },scrollTo(){},
    localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    FormData:class extends Map{
      constructor(form){super(form?.entriesForTest ?? [['subject','Blue & Co'],['country','Italy'],['details','New order']])}
    },
    clearTimeout,setTimeout(){},crypto,structuredClone,console
  });
  const run=script=>vm.runInContext(script,context);
  for(const [,file] of read('index.html').matchAll(/<script src="([^"]+)"/g)){
    if(file!=='assets/pdf-reader.js')run(read(file));
  }
  if(authenticated)run("member=previewMember('exporter');member.profile.complete=true;studioReady=true");
  return {run,element,location:context.location,dialog:element('dialog'),root:element('root')};
}

test('Public routes have no price list, missing icons or broken inline handlers',()=>{
  const {run,location,root}=portal();
  for(const key of [...run('Object.keys(publicPages)'),'pricing','overview','providers','invoices']){
    location.hash='#'+key;
    run('render()');
    assert.doesNotMatch(root.innerHTML,/undefined|₹499|₹999|₹5,999|#pricing/,key);
    for(const [,script] of root.innerHTML.matchAll(/on\w+="([^"]+)"/g)){
      new vm.Script('(function(){'+script+'})');
    }
  }
});

test('Exporter home shows a static sample and keeps the buyer form and assistant available',()=>{
  const {run,root}=portal();
  for (const key of ['home','exporters']) {
    run("siteScreen('"+key+"')");
    assert.doesNotMatch(root.innerHTML,/trade-photo-orbit|exportStage/);
    assert.match(root.innerHTML,/Fictional buyer report/);
    assert.match(root.innerHTML,/assets\/ship\.webp/);
    assert.match(root.innerHTML,/assets\/export\/harbour-sunset\.png/);
    for(const route of ['simulator','negotiation','passport','importer-passport']){
      assert.ok(root.innerHTML.includes('href="#'+route+'"'));
    }
    const launcher=run('exportHelpLauncher()');
    assert.match(launcher,/aria-label="Ask about exports"/);
    assert.match(launcher,/<svg /);
    assert.equal(launcher.replace(/<[^>]+>/g,'').trim(),'');
    assert.match(root.innerHTML,/openExportHelp\(\)/);
    assert.match(root.innerHTML,/searchTrade\(event\)/);
  }
});

test('Control reflections follow the latest pointer position and respect motion preferences',()=>{
  const motion={matches:true},frames=[],styles=new Map();
  const target={
    isConnected:true,closest:()=>target,style:{setProperty:(k,v)=>styles.set(k,v)},
    getBoundingClientRect:()=>({left:20,top:15})
  };
  let move;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../web/controls.js'),'utf8'),{
    window:{matchMedia:()=>motion,addEventListener(type,fn){if(type==='pointermove')move=fn}},
    requestAnimationFrame:fn=>frames.push(fn)
  });
  const point={target,clientX:40,clientY:45,pointerType:'mouse'};
  move(point);
  move({...point,clientX:70});
  assert.equal(frames.length,1);
  frames.shift()();
  assert.equal(styles.get('--gx'),'50px');
  assert.equal(styles.get('--gy'),'30px');
  move({...point,pointerType:'touch'});
  assert.equal(frames.length,0);
  move(point);
  motion.matches=false;
  frames.shift()();
  assert.equal(styles.get('--gx'),'50px');
  move(point);
  assert.equal(frames.length,0);
});

test('Export help covers user questions, follows context and declines unsupported lookups',()=>{
  const {run}=portal();
  const answer=run('exportGuide.answer');
  for(const [question,topic] of [
    ['Do I need an IEC?', 'iec'],
    ['What documents do I need for my first export?', 'documents'],
    ['My invoice and PO differ', 'mismatch'],
    ['How do I find new buyers?', 'discover'],
    ['My buyer has not paid', 'late'],
    ['How do I get a buyer report?', 'service'],
    ['What is in a buyer report?', 'buyer'],
    ['Should I allow 60 or 90 days?', 'terms'],
    ['What is the difference between factoring and discounting?', 'factoring'],
    ['Does the buyer need to accept my invoice?', 'acceptance'],
    ['How do I check a foreign buyer?', 'buyer'],
    ['Can I apply for factoring?', 'apply'],
    ['What is the exchange rate today?', 'policy'],
    ['Tell me about cricket', 'other']
  ]) {
    const result=answer(question);
    assert.equal(result.topic,topic,question);
    for(const next of result.next||[])assert.notEqual(answer(next,topic).topic,'other',next);
  }
  assert.equal(answer('How much?', 'buyer').topic,'service');
  assert.equal(answer('How much?', 'factoring').topic,'cash');
  assert.equal(answer('How much cash will I get?', 'buyer').topic,'cash');
});

test('Visitors can open the landing page, country data and sample reports without a session',()=>{
  const {run,root,location}=portal(false);
  for(const key of ['','home','markets','buyers','buyer/creek','report','finance','importers','exporters','about','results']){
    location.hash=key;run('render()');
    assert.match(root.innerHTML,/id="myDesk" href="#login"/,key);
    assert.doesNotMatch(root.innerHTML,/class="accessPane"|undefined/,key);
    if(!key||key==='home'){
      assert.match(root.innerHTML,/Try exporter demo/);
      assert.match(root.innerHTML,/Try importer demo/);
    }
    if(key==='markets')assert.match(root.innerHTML,/data-code="IND"/);
    if(key==='buyer/creek')assert.match(root.innerHTML,/Creek Pacific Trading LLC/);
  }
  run("serviceRequest(3)");
  assert.equal(location.hash,'#login');
  assert.equal(run('drafts().length'),0);
});

test('Sign-in restores a sourcing request without saving or sending it',()=>{
  const {run,dialog}=portal(false);
  run("serviceRequest(3,'','',{country:'Japan',details:'Sample request'});render()");
  run("member=previewMember('importer');resumeWorkspace();render()");
  assert.match(dialog.innerHTML,/Sample request/);
  assert.match(dialog.innerHTML,/Japan/);
  assert.equal(run('drafts().length'),0);
  assert.equal(run('pendingRequest'),null);
});

test('Projected coastlines never span the entire map at the date line',()=>{
  const {run}=portal(false);
  for(const [country,path] of Object.entries(run('marketShapes'))){
    for(const ring of path.split('Z').filter(Boolean)){
      const deltas=ring.split('l')[1].split(' ').map(p=>Number(p.split(',')[0]));
      assert.ok(deltas.every(dx=>Math.abs(dx)<600),country);
      assert.ok(Math.abs(deltas.reduce((a,b)=>a+b,0))<600,country);
    }
  }
});

test('Country classes distinguish zero, change and missing values',()=>{
  const {run}=portal(false);
  assert.equal(run("marketMetric(economies.get('SGP'),'credit')"),'Class 0');
  assert.equal(run("marketMetric(economies.get('USA'),'credit')"),'Benchmark market');
  assert.equal(run("marketMetric(economies.get('ARE'),'growth')"),'6.56%');
  assert.equal(run("marketChange(economies.get('CMR'))"),'6 → 7');
  assert.equal(run("marketMetric(['XX','Example',null,null,null,'missing'],'growth')"),'No data');
  assert.equal(run('economies.size'),218);
  run("compareMarket('ARE');compareMarket('CAN');compareMarket('SGP')");
  assert.equal(run('marketState.comparison.join()'),'IND,ARE,CAN');
});

test('Demo profiles open populated, role-specific dashboards and preserve deletions',async()=>{
  const {run,root}=portal(false);
  await run("member=previewMember('exporter');loadWorkspace()");
  run("location.hash='overview';render()");
  assert.match(root.innerHTML,/Vitrana Ceramics/);
  assert.equal(run("readPassport('exporter').person"),'Anika Patel');
  assert.equal(run('member.reviews.length'),1);
  assert.equal(run('member.reports.length'),2);
  assert.match(run('drafts()[0].subject'),/Creek/);
  await run("updateAccount('reports',{buyer:'creek',save:false})");
  await run("updateAccount('reports',{buyer:'strand',save:false})");
  await run("member=previewMember('importer');loadWorkspace()");
  run("render()");
  assert.match(root.innerHTML,/Find suppliers in India/);
  assert.equal(run("readPassport('importer').person"),'Omar Malik');
  assert.equal(run('member.reports.length'),0);
  assert.match(run('drafts()[0].subject'),/Dubai/);
  await run("member=previewMember('exporter');loadWorkspace()");
  assert.equal(run('member.reports.length'),0);
});

test('Sign in comes before protected screens, followed by personal and business setup',()=>{
  const {run,root}=portal(false);
  for(const page of ['requests','saved-reports','passport','reviews','personal','company','invoices','overview']){
    run("location.hash='"+page+"';render()");
    assert.match(root.innerHTML,/Try a demo account/);
    assert.doesNotMatch(root.innerHTML,/creditPaper/);
  }
  run("member=previewMember('exporter');member.demo=false;member.profile.complete=false;render()");
  assert.match(root.innerHTML,/Full name/);
  run("location.hash='company';render()");
  assert.match(root.innerHTML,/Vitrana Ceramics/);
  run("member.profile.complete=true;location.hash='overview';render()");
  assert.match(root.innerHTML,/Check an overseas buyer/);
  run("member=previewMember('importer');member.profile.complete=true;render()");
  assert.match(root.innerHTML,/Find suppliers in India/);
  assert.doesNotMatch(root.innerHTML,/New bill/);
});

test('Importer searches bypass plans and show only matching fictional records',()=>{
  const {run,element,dialog,root,location}=portal();
  run("siteScreen('exporters')");
  element('lookup').value='Blue & Co';
  run('searchTrade({preventDefault(){}});render()');
  assert.equal(location.hash,'#buyers');
  assert.equal(dialog.open,false);
  assert.match(root.innerHTML,/Blue &amp; Co/);
  assert.match(root.innerHTML,/cannot assess/);
  assert.doesNotMatch(root.innerHTML,/riskReadout|planPicker/);
  run("findBuyer('tiles');render()");
  assert.match(root.innerHTML,/Creek Pacific/);
  assert.match(root.innerHTML,/Strand Building/);
  assert.doesNotMatch(root.innerHTML,/Harbourline/);
  for(const b of run('buyerDirectory')){
    element('lookup').value=b.name;
    run("audience='exporters';searchTrade({preventDefault(){}});render()");
    assert.equal(location.hash,'#buyer/'+b.id);
    assert.equal(dialog.open,false);
    assert.ok(root.innerHTML.includes(b.actual+' days'));
    assert.match(root.innerHTML,/Fictional demo data/);
    assert.doesNotMatch(root.innerHTML,/planPicker|₹499|₹999|₹5,999/);
  }
  run("modelBuyer('creek')");
  assert.equal(run('dealDraft.daysA'),60);
  assert.equal(run('dealDraft.buyer'),'Creek Pacific Trading LLC');
});

test('Importers can compare suppliers or prepare a custom sourcing quote',()=>{
  const {run,element,dialog,location,root}=portal();
  run("siteScreen('importers')");
  element('lookup').value='Pumps';
  run('searchTrade({preventDefault(){}})');
  assert.equal(location.hash,'#results');
  assert.equal(dialog.open,false);
  run("siteScreen('results')");
  assert.match(root.innerHTML,/Flow curve/);
  run('serviceRequest(3)');
  assert.doesNotMatch(dialog.innerHTML,/Fee by quotation|planPicker/);
  assert.match(dialog.innerHTML,/Pumps/);
  assert.doesNotMatch(dialog.innerHTML,/₹/);
  run("closeModal();queries.importers='Custom product';siteScreen('results')");
  assert.match(root.innerHTML,/custom shortlist/);
});

test('The importer route has its own product catalogue and no exporter workflow',()=>{
  const {run,root}=portal();
  run("siteScreen('importers')");
  assert.match(root.innerHTML,/Source from/);
  assert.match(root.innerHTML,/Deliver to/);
  assert.equal(root.innerHTML.match(/class="sampleProduct"/g).length,3);
  assert.doesNotMatch(root.innerHTML,/ship\.webp|Check importer|invoice financing|planPicker/i);
  run("siteScreen('home')");
  assert.match(root.innerHTML,/Check importer/);
  assert.doesNotMatch(root.innerHTML,/sampleProduct/);
});

test('Filter by order size and lead time, including the boundary and zero matches',()=>{
  const {run}=portal();
  run("setProduct('Basmati rice');purchase.quantity='8';purchase.days='21'");
  assert.equal(run("matchingSuppliers(purchase.category,0).length"),1);
  assert.equal(run("matchingSuppliers(purchase.category,0)[0][0]"),'Karnal Grain Works');
  run("purchase.days='20'");
  assert.equal(run("matchingSuppliers(purchase.category,0).length"),0);
  run("purchase.quantity='';purchase.days=''");
  assert.equal(run("matchingSuppliers(purchase.category,1)[0][3]"),16);
  assert.equal(run("matchingSuppliers(purchase.category,2)[0][2]"),'5 tonnes');
});

test('Only visible quality checks and the requested quantity go into a local sourcing brief',()=>{
  const {run,element,dialog}=portal();
  run("siteScreen('importers')");
  element('lookup').value='Pumps';
  element('destination').value='Netherlands';
  run("searchTrade({preventDefault(){}});siteScreen('results');toggleEvidence(0,true);toggleEvidence(1,true)");
  run("purchase.quantity='32';purchase.days='33';sourceBrief()");
  assert.match(dialog.innerHTML,/Netherlands/);
  assert.match(dialog.innerHTML,/32 units/);
  assert.match(dialog.innerHTML,/33 days/);
  assert.match(dialog.innerHTML,/Pressure test record/);
  assert.doesNotMatch(dialog.innerHTML,/Flow curve|Amaravati|Kaveri/);
  run("setProduct('Ceramic tiles')");
  assert.equal(run("purchase.selected.size"),0);
  assert.equal(run("purchase.quantity+purchase.days"),'');
});

test('Custom product and destination text stays escaped',()=>{
  const {run,root,element}=portal();
  run("siteScreen('importers')");
  element('lookup').value='<blue & yellow>';
  element('destination').value='A "port"';
  run("searchTrade({preventDefault(){}});siteScreen('results')");
  assert.match(root.innerHTML,/&lt;blue &amp; yellow&gt;/);
  assert.match(root.innerHTML,/A &quot;port&quot;/);
  assert.doesNotMatch(root.innerHTML,/<blue & yellow>/);
});

test('Deal simulator reconciles profit, deposit and conditional funding',()=>{
  const {run}=portal();
  const a=run("modelDeal(dealDefaults,'A')");
  assert.equal(a.advance,11200);
  assert.equal(a.cash,11100);
  assert.equal(a.charges,268);
  assert.equal(a.profit,2732);
  const b=run("modelDeal(dealDefaults,'B')");
  assert.equal(b.upfront,2800);
  assert.equal(b.advance,8960);
  assert.equal(b.minimumGap,1040);
  assert.equal(b.cash,2800);
  assert.equal(b.charges,0);
  assert.equal(b.later,11200);
  assert.equal(run("modelDeal({...dealDefaults,minimum:8960},'B').financed"),true);
  const paid=run("modelDeal({...dealDefaults,depositB:100,minimum:0,credit:800},'B')");
  assert.equal(paid.unpaid,0);
  assert.equal(paid.cash,13200);
  assert.equal(paid.charges,0);
  for(const pct of [0,10,20,45,99,100]){
    const result=run("modelDeal({...dealDefaults,minimum:0,credit:600,depositB:"+pct+"},'B')");
    assert.equal(Math.round((result.cash+result.later+result.charges+600)*100),1400000);
  }
});

test('Proposal questions use the selected option, hide costs and react to evidence',()=>{
  const {run,root}=portal();
  run("dealDraft.buyer='<Untrusted>';negotiateDeal('B');render()");
  assert.match(root.innerHTML,/&lt;Untrusted&gt;/);
  assert.doesNotMatch(root.innerHTML,/<Untrusted>/);
  const letter=run("discussionMessage(discussion)");
  assert.match(letter,/20% deposit/);
  assert.match(letter,/45-day/);
  assert.match(letter,/supplier references/);
  assert.doesNotMatch(letter,/11,000|7,200|profit|shortfall|10,000/);
  run('discussion.checks.references=true');
  assert.doesNotMatch(run("discussionMessage(discussion)"),/supplier references/);
  run("dealDraft.buyer='Another buyer';dealDraft.daysB=30");
  const updated=run('discussionMessage(currentDiscussion())');
  assert.match(updated,/Dear Another buyer/);
  assert.match(updated,/30-day/);
  assert.match(updated,/supplier references/);
  run("s=seed(true);negotiateBill()");
  assert.match(run('discussionMessage(discussion)'),/60 days/);
  assert.match(run('discussionMessage(discussion)'),/1900/);
});

test('Passport reuse is opt-in and refuses samples, missing evidence, conflicts and prior claims',()=>{
  const {run}=portal();
  run(`s=seed(true);
    s.docs[1].days=s.docs[0].days;s.docs[2].qty=s.docs[0].qty;
    s.assigned="no";s.ack=true;
    s.buyerChecks={registry:true,nameMatch:true,activityMatch:true};
  `);
  assert.equal(run('canReuseShipment(s)'),false);
  run('s.demo=false');
  assert.equal(run('canReuseShipment(s)'),true);
  assert.equal(run('passportLines(new Map(),{iec:"EXAMPLE"},s).length'),0);
  const lines=run('passportLines(new Map([["reuseProfile",1],["reuseShipment",1]]),{iec:"EXAMPLE"},s).join(" ")');
  assert.match(lines,/EXAMPLE/);
  assert.match(lines,/AWB-DXB-7741/);
  assert.doesNotMatch(lines,/Creek Pacific/);
  for(const change of ['s.assigned="yes"','s.buyerChecks.registry=false','s.docs[2].qty=15','s.transport.ref=""','s.ack=false','s.docs[1]=null']){
    const state=run('structuredClone(s)');
    run(change);
    assert.equal(run('canReuseShipment(s)'),false);
    run('s='+JSON.stringify(state));
  }
});

test('Finance drafts use only the exporter and shipment details selected for this request',()=>{
  const {run,element}=portal();
  run(`s=seed(true);s.demo=false;s.consent=true;s.include=false;
    s.docs[1].days=s.docs[0].days;s.docs[2].qty=s.docs[0].qty;
    s.assigned="no";s.ack=true;
    s.buyerChecks={registry:true,nameMatch:true,activityMatch:true};
    localStorage.setItem(memberKey(profileKey),JSON.stringify({business:"Test Company",email:"test@example.org",iec:"EXAMPLE",evidence:"Test",reviewed:"2026-12-26"}));
  `);
  const form=element('applyForm');
  for(const profile of [true,false])for(const shipment of [true,false]){
    const fields=form.elements={business:{value:'Manual'},contact:{value:'manual@example.org'},reuseProfile:{},product:{}};
    run('applyForFinance()');
    fields.reuseProfile.checked=true;
    fields.reuseProfile.onchange();
    if(!profile){
      fields.reuseProfile.checked=false;
      fields.reuseProfile.onchange();
    }
    form.entriesForTest=[['business',fields.business.value],['contact',fields.contact.value],['product','Factoring'],['institution','Example']];
    if(profile)form.entriesForTest.push(['reuseProfile','on']);
    if(shipment)form.entriesForTest.push(['reuseShipment','on']);
    form.onsubmit({preventDefault(){}});
    const draft=run('drafts()[0].lines.join(" ")');
    assert.ok(draft.includes(profile?'Test Company':'Manual'));
    assert.equal(draft.includes('EXAMPLE'),profile);
    assert.equal(draft.includes('AWB-DXB-7741'),shipment);
    assert.doesNotMatch(draft,/Creek Pacific/);
  }
});

test('Planning screens render and their controls compile',()=>{
  const {run,location,root}=portal();
  for(const page of ['simulator','negotiation','passport','importer-passport']){
    location.hash='#'+page;
    run('render()');
    assert.doesNotMatch(root.innerHTML,/undefined|NaN/);
    for(const [,handler] of root.innerHTML.matchAll(/on\w+="([^"]+)"/g)){
      new vm.Script('(function(){'+handler+'})');
    }
  }
});

function submitProfile(app,role,overrides={}){
  app.run(`editPassport('${role}')`);
  const form=app.element('identityForm');
  form.entriesForTest=Object.entries({
    business:'Example & Co',recordName:'  EXAMPLE   & Co ',person:'Sample Trader',
    email:role+'@example.org',country:'India',iec:'DEMO-123',evidence:'Sample licence',
    due:'12',late:'1',cash:'7321',bills:'10000',consent:'on',...overrides
  }).filter(([,value])=>value!==undefined);
  form.onsubmit({target:form,preventDefault(){}});
}

test('Passport rejects mismatched names, missing consent and incomplete or impossible numbers',()=>{
  const app=portal();
  for(const change of [{recordName:'Wrong Co'},{consent:undefined},{due:'0'},{cash:''},{late:'-1'},{due:'1.1'},{cash:'Infinity'}]){
    submitProfile(app,'exporter',change);
    assert.equal(app.run('readExporter()'),null);
    assert.ok(app.element('profileError').textContent);
  }
});

test('Each role retains a distinct ID across edits and can be removed separately',()=>{
  const app=portal();
  submitProfile(app,'importer');
  const id=app.run("readPassport('importer').id");
  assert.match(id,/^TP-IM-[A-F0-9]{12}$/);
  assert.match(app.root.innerHTML,/11 of 12 on time/);
  assert.match(app.root.innerHTML,/0.73×/);
  assert.match(app.root.innerHTML,/Example &amp; Co/);
  assert.doesNotMatch(app.root.innerHTML,/Shipment evidence/);
  submitProfile(app,'exporter');
  const ex=app.run('readExporter().id');
  assert.match(ex,/^TP-EX-[A-F0-9]{12}$/);
  submitProfile(app,'exporter',{iec:'OTHER'});
  assert.equal(app.run('readExporter().iec'),'DEMO-123');
  submitProfile(app,'exporter',{cash:'10500',late:'0'});
  assert.match(app.root.innerHTML,/On time and covered/);
  assert.equal(app.run('readExporter().id'),ex);
  app.run("deletePassport('exporter')");
  assert.ok(app.run('readExporter()'));
  app.element('removeProfile').onclick();
  assert.equal(app.run('readExporter()'),null);
  assert.equal(app.run("readPassport('importer').id"),id);
});

test('Unknown payment history and zero amounts due do not imply missed payments',()=>{
  const app=portal();
  for(const val of ['','0']){
    submitProfile(app,'exporter',{due:val,late:val,cash:val,bills:val});
    assert.match(app.root.innerHTML,/Limited information/);
    assert.match(app.root.innerHTML,/Payment history is unassessed/);
    assert.doesNotMatch(app.root.innerHTML,/Items to review|On time and covered|NaN|Infinity/);
  }
  assert.equal(app.run('creditReview({due:1,late:0,cash:999,bills:1000}).coverage'),'<1.00×');
});

test('Service drafts reuse only the selected role and omit self check data',()=>{
  const app=portal();
  submitProfile(app,'importer');
  submitProfile(app,'exporter');
  for(const index of [0,1,2,3])for(const optIn of [false,true]){
    const role=index===3?'importer':'exporter';
    app.run(`serviceRequest(${index})`);
    assert.match(app.dialog.innerHTML,/name="useIdentity">/);
    const form=app.element('serviceForm');
    form.entriesForTest=[['subject','Sample'],['country','Example'],['details','Test']];
    if(optIn)form.entriesForTest.push(['useIdentity','on']);
    form.onsubmit({preventDefault(){},target:form});
    const lines=app.run('drafts()[0].lines.join(" ")');
    assert.equal(lines.includes(app.run(`readPassport('${role}').id`)),optIn);
    assert.equal(lines.includes(role+'@example.org'),optIn);
    assert.doesNotMatch(lines,/7321|10000|DEMO-123|Sample Trader|Sample licence/);
    assert.doesNotMatch(lines,index===3?/TP-EX-/:/TP-IM-/);
  }
});

test('Homepage preview reconciles the order and leaves edited simulator values alone',()=>{
 const {run,root}=portal();
 run("dealDraft.value=8200; siteScreen('home')");
 assert.match(root.innerHTML,/20% deposit · 45 days/);
 for(const side of ['A','B']){
   const example=run(`exampleBreakdown('${side}')`);
   const result=run(`modelDeal(dealDefaults,'${side}')`);
   assert.equal(result.cash+result.later+result.charges,14000);
   assert.ok(example.includes(run(`usd(${result.cash})`)));
 }
 assert.equal(run('dealDraft.value'),8200);
});

test('Workspace navigation exposes accessible controls and active routes',()=>{
 const {run,root}=portal();
 for(const key of ['overview','negotiation','passport','simulator','invoices','providers']){
   run(`location.hash='${key}';render()`);
   assert.match(root.innerHTML,/aria-label="Close menu"/);
   assert.match(root.innerHTML,/aria-controls="side" aria-expanded="false"/);
   assert.ok(root.innerHTML.includes(`aria-current="page" href="#${key}"`));
 }
});

test('Every page has one accessible chat launcher, including all four bill steps',()=>{
  const {run,root,location}=portal();
  for (const route of [...run('Object.keys(publicPages)'),'overview','negotiation','simulator','passport','importer-passport','providers','invoices']){
    location.hash=route;
    run('render()');
    assert.equal(root.innerHTML.split(run('exportHelpLauncher()')).length,2,route);
  }
  run('s=routeCase()');
  for (let i=0;i<4;i++){
    run(`step=${i};workspace()`);
    assert.equal(root.innerHTML.split(run('exportHelpLauncher()')).length,2);
  }
});

test('Financing estimates reconcile at each term without modifying the working invoice',()=>{
  const {run,root,location}=portal();
  run('s=seed(true);s.credit=19500;step=1');
  const before=run('snapshot()');
  for(const days of [30,60,90]){
    run(`exampleDays=${days}`);
    const [bank,factor]=run('routeQuotes(routeCase())');
    assert.equal(bank.cash,246000);
    assert.equal(factor.cash,279000);
    assert.equal(factor.interest,76.5*days);
    assert.equal(bank.interest,Math.round(272000*8*days/360)/100);
    for(const q of [bank,factor]){
      assert.equal(q.cash+q.later+q.cost+25000,340000);
    }
    for(const page of ['providers','finance']){
      location.hash=page;
      run('render()');
      assert.ok(root.innerHTML.includes('Interest · '+days+' days'));
      assert.ok(root.innerHTML.includes(run('inr('+factor.cost+')')));
      assert.ok(root.innerHTML.indexOf('Apply for trade finance')>root.innerHTML.indexOf('Paid later'));
    }
    assert.equal(run('snapshot()'),before);
  }
});

test('Application review carries the selected sample, keeps consent off and protects unsaved bills',()=>{
  const {run,dialog,root}=portal();
  run("exampleDays=60;routeApplication()");
  assert.match(dialog.innerHTML,/ST-2048 · \$4,000 · 60 days/);
  run("openRouteExample(3,1,'exim');render()");
  assert.equal(run('step'),3);
  assert.equal(run('s.consent || s.include'),false);
  assert.equal(run('s.percent'),90);
  assert.equal(run('s.route'),'exim');
  assert.equal(run('Finance.issues(s.docs).length'),0);
  assert.equal(run('selected().cost'),6590);
  assert.match(root.innerHTML,/Export factoring \(sample\)/);
  assert.match(root.innerHTML,/Withheld until consent/);
  assert.match(root.innerHTML,/disabled onclick="applyForFinance\(\)"/);
  run('s.need=345678;openRouteExample(3,0)');
  assert.match(dialog.innerHTML,/Leave this bill/);
  assert.equal(run('s.need'),345678);
  assert.equal(run('s.chosen'),1);
});

test('Negotiation checklist updates the draft and progress while preserving shipment issues',()=>{
  const {run,element}=portal();
  run("s=seed(true);negotiateBill();negotiationScreen();confirmDetail('references',true)");
  assert.equal(element('confirmedProgress').value,1);
  assert.doesNotMatch(element('discussionDraft').innerHTML,/supplier references/);
  assert.match(element('discussionDraft').innerHTML,/90 days/);
  run("confirmDetail('references',false)");
  assert.match(element('discussionDraft').innerHTML,/supplier references/);
  assert.equal(element('confirmedProgress').value,0);
});
