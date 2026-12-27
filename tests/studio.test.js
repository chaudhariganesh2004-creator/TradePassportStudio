'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {ledger,normalize}=require('../server/cases');
const {install}=require('../scripts/install');
const {app}=require('../server/app');
const f=require('../web/finance');
const sample=()=>({docs:f.example(),offers:[{id:0,name:'A',pct:80,fee:1000,rate:8,basis:360},{id:1,name:'B',pct:90,fee:2000,rate:9,basis:360}],fx:85,percent:80,need:250000,credit:25000,assigned:'unknown',step:3,demo:true,include:true,consent:true,unexpected:'ignore'});
test('Two mismatches reset the stage to document review',()=>{
 const d=sample();assert.equal(f.issues(d.docs).length,2);assert.equal(normalize(d).step,0);
 d.docs[1].days=90;d.docs[2].qty=2000;assert.equal(normalize(d).step,3);
});
test('Invalid case input is rejected',()=>{
 for(const change of [{fx:0},{need:-3},{docs:[]},{offers:[{}]},{percent:101},{assigned:'random'}])
 assert.throws(()=>normalize({...sample(),...change}),{status:422});
});
test('Review acknowledgement, filenames and unexpected input stay out of storage',()=>{
 const x=normalize(sample());assert.equal(x.consent,undefined);assert.equal(x.include,undefined);
 assert.equal(x.docs[0].file,'Saved fields');assert.equal(x.unexpected,undefined);
});
test('SQLite create, update, stale write, reopen and deletion',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'tp-case-'));
 const p=path.join(dir,'test.sqlite');
 let db=ledger(p);
 const initial=db.save({data:sample()});assert.equal(db.list().length,1);
 const update=db.save({...initial,data:{...initial.data,need:240000}});
 assert.throws(()=>db.save(initial),{status:409});assert.throws(()=>db.delete(initial),{status:409});
 db.close();db=ledger(p);assert.equal(db.list()[0].data.need,240000);
 db.delete(update);assert.deepEqual(db.list(),[]);db.close();
 fs.unlinkSync(p);fs.rmdirSync(dir);
});
test('Usable cash, repayment and settlement reconcile',()=>{
 const x=sample();const q=x.offers.map(o=>f.quote({...x,...x.docs[0]},o));
 assert.deepEqual(q.map(a=>a.cash),[246000,279000]);assert.equal(q[1].cost-q[0].cost,2445);
 for(const a of q)assert.equal(a.cash+a.later+a.cost+x.credit,a.face);
});
test('Target changes select the lowest fitting offer or neither',()=>{
 const x=sample();const check=need=>f.pick(x.offers.map(o=>f.quote({...x,...x.docs[0],need},o)));
 assert.equal(check(250000),1);assert.equal(check(240000),0);assert.equal(check(246000),0);assert.equal(check(280000),null);
});
test('Provider minimum checks the financed amount',()=>{
 assert.equal(f.vtx(4000,100).passes,false);assert.equal(f.vtx(12500,80).passes,true);
});
test('A comparison keeps the chosen institution beyond the first two quotes',()=>{
 const input=sample();
 input.offers.push({...input.offers[1],name:'Third quote',fee:500});
 input.chosen=2;
 const data=normalize(input);
 const quotes=data.offers.map(offer=>f.quote({...data,...data.docs[0]},offer));
 assert.equal(f.pick(quotes),2);
 assert.equal(data.offers[data.chosen].name,'Third quote');
 assert.equal(normalize({...input,chosen:3}).chosen,null);
 assert.throws(()=>normalize({...input,offers:Array(21).fill(input.offers[0])}),{status:422});
});
test('Product fit recommends factoring for open account and forfaiting for transferable bills',()=>{
 assert.equal(f.recommendProduct({instrument:'open_account'}).primary,'Export factoring');
 assert.equal(f.recommendProduct({instrument:'bill_of_exchange'}).primary,'Forfaiting');
 assert.equal(f.recommendProduct({instrument:'lc'}).primary,'LC discounting');
 assert.equal(f.recommendProduct({instrument:'unknown'}).primary,'Pre-export structuring');
});
test('Route evaluation diagnoses $10,000 gaps and prior-claim blocks',()=>{
 const r=f.evaluateRoutes({value:4000,percent:80,monthlyShipments:3,ack:false,assigned:'no',docsComplete:true});
 const vtx=r.find(x=>x.id==='vtx'),m1=r.find(x=>x.id==='m1');
 assert.equal(vtx.status,'blocked');assert.match(vtx.action,/3 monthly bills/);
 assert.equal(m1.badge,'Buyer acceptance pending');
 const blocked=f.evaluateRoutes({value:15000,percent:80,assigned:'yes',docsComplete:true});
 assert.ok(blocked.every(x=>x.status==='blocked'));
});
test('APR, conditional subvention and decision summary calculate accurately',()=>{
 const x={...sample(),subvention:true};
 const rows=x.offers.map(o=>f.quote({...x,...x.docs[0]},o));
 assert.ok(rows[0].apr>9 && rows[0].subventionSaving>0 && rows[0].costAfterSubvention<rows[0].cost);
 const summary=f.decisionSummary(rows);
 assert.equal(summary.bestFitId,1);assert.equal(summary.lowestCostId,0);assert.equal(summary.highestCashId,1);
});
test('Buyer checklist and transaction profile persist safely through normalize',()=>{
 const x=normalize({...sample(),instrument:'lc',monthlyShipments:4,orderCost:275000,subvention:true,buyerChecks:{registry:true,nameMatch:true,activityMatch:true,history:'repeat'},transport:{mode:'courier',ref:'AWB-992',buyerMatch:true}});
 assert.equal(x.buyer,true);assert.equal(x.instrument,'lc');assert.equal(x.monthlyShipments,4);assert.equal(x.orderCost,275000);assert.equal(x.subvention,true);
 assert.equal(x.transport.mode,'courier');assert.equal(x.transport.ref,'AWB-992');assert.equal(x.transport.buyerMatch,true);
});
test('Tally/GST mixed INR+USD extraction works with allowMixed while preserving strict default',()=>{
 const tally='Inv. No.: ST-2090\nConsignee: Al Noor Fabrics LLC\nTotal Invoice Value: USD 4,500\nTaxable Value (INR): INR 3,82,500\nQuantity (Mtrs): 2200\nUsance: Net 60 days';
 assert.equal(f.extract(tally,0).value,'');
 const flex=f.extract(tally,0,{allowMixed:true});
 assert.equal(flex.ref,'ST-2090');assert.equal(flex.buyer,'Al Noor Fabrics LLC');assert.equal(flex.value,4500);assert.equal(flex.qty,2200);assert.equal(flex.days,60);assert.equal(flex._mixed,true);
});
test('Local service validates input, keeps database files private and serves the app',async t=>{
 const server=app(':memory:');
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>server.close());
 const u='http://127.0.0.1:'+server.address().port;
 const login=await fetch(u+'/api/demo',{method:'POST',headers:{origin:u,'content-type':'application/json'},body:JSON.stringify({role:'exporter'})});
 const headers={cookie:login.headers.getSetCookie().map(x=>x.split(';')[0]).join('; '),'x-account':(await login.json()).id};
 assert.equal((await fetch(u+'/api/cases')).status,401);
 const send=(body,origin=u)=>fetch(u+'/api/cases',{method:'POST',headers:{...headers,origin,'content-type':'application/json'},body:JSON.stringify(body)});
 assert.equal((await fetch(u+'/')).status,200);assert.equal((await fetch(u+'/data/tradepassport.sqlite')).status,404);
 assert.equal((await send({})).status,422);assert.equal((await send({data:sample()},'https://example.org')).status,403);
 assert.equal((await send({data:sample()})).status,200);assert.equal((await (await fetch(u+'/api/cases',{headers})).json()).length,1);
});
test('Installer handles spaces and refuses to replace an existing installation',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'tp-install-'));
 const dest=path.join(dir,'GIFT Young Builder');
 install(dest);
 assert.ok(fs.existsSync(path.join(dest,'web','index.html')));
 assert.equal(fs.existsSync(path.join(dest,'data')),false);
 assert.throws(()=>install(dest),/No files were replaced/);
 // Remove only this test's private temporary fixture.
 if(fs.realpathSync(dir)===dir && path.dirname(dir)===path.resolve(os.tmpdir()) && path.basename(dir).startsWith('tp-install-')) fs.rmSync(dir,{recursive:true});
});
