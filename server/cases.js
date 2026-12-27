'use strict';
const { DatabaseSync } = require('node:sqlite');
const { randomUUID } = require('node:crypto');
const rules = require('../web/finance.js');

const money = (n,max=1e12)=>Number.isFinite(n) && n>=0 && n<=max;
const label = t=>typeof t==='string' && t.trim().length>0 && t.length<=150 && !/[\x00-\x1F]/.test(t);
const optLabel = t=>typeof t==='string' && t.length<=150 && !/[\x00-\x1F]/.test(t);
function check(ok){
  if(!ok)throw Object.assign(new Error('Check the bill fields and try again.'),{status:422});
}

// Never persist browser file objects, original filenames, consent or rendered markup.
function normalize(x){
  check(x && Array.isArray(x.docs) && x.docs.length===4 && x.docs[0]);
  const docs=x.docs.map((doc,i)=>{
    if(doc===null)return null;
    check(doc && label(doc.buyer) && (i!==0 || label(doc.ref)));
    const out={buyer:doc.buyer.trim(),file:'Saved fields'};
    if(!i)out.ref=doc.ref.trim();
    for(const k of rules.fields[i].filter(k=>k!=='buyer')){
      check(money(doc[k],k==='days'?730:1e8) && doc[k]>0);
      if(k==='days')check(Number.isInteger(doc[k]));
      out[k]=doc[k];
    }
    return out;
  });
  check(money(x.fx,1000)&&x.fx>=0.01&&money(x.need)&&money(x.credit));
  check(Number.isInteger(x.percent)&&x.percent>=70&&x.percent<=100);
  check(['unknown','yes','no'].includes(x.assigned));
  check(Array.isArray(x.offers)&&(x.offers.length===0 || (x.offers.length>=2 && x.offers.length<=20)));
  const offers=x.offers.map((o,id)=>{
    check(o&&label(o.name)&&money(o.pct,100)&&o.pct>=1&&money(o.rate,100)&&money(o.fee,1e10)&&[360,365].includes(o.basis));
    return {id,name:o.name,pct:o.pct,rate:o.rate,fee:o.fee,basis:o.basis};
  });
  const bc=x.buyerChecks&&typeof x.buyerChecks==='object'?x.buyerChecks:{};
  const buyerChecks={
    registry:bc.registry===true,
    nameMatch:bc.nameMatch===true,
    activityMatch:bc.activityMatch===true,
    history:['repeat','new','unknown'].includes(bc.history)?bc.history:(x.demo?'repeat':'unknown')
  };
  const buyer=x.buyer===true||(buyerChecks.registry&&buyerChecks.nameMatch&&buyerChecks.activityMatch);
  const tr=x.transport&&typeof x.transport==='object'?x.transport:{};
  check(optLabel(tr.ref||''));
  const transport={
    mode:['none','courier','air','sea'].includes(tr.mode)?tr.mode:(x.demo?'courier':'none'),
    ref:(tr.ref||'').trim()||(x.demo?'AWB-DXB-7741':''),
    buyerMatch:tr.buyerMatch===true||Boolean(x.demo)
  };
  const monthlyShipments=Number.isInteger(x.monthlyShipments)&&x.monthlyShipments>=1&&x.monthlyShipments<=100?x.monthlyShipments:(x.demo?3:1);
  const orderCost=money(x.orderCost)?x.orderCost:0;
  const step=rules.issues(docs).length ? 0 : [0,1,2,3].includes(x.step)?x.step:0;
  return {docs,offers,step,demo:x.demo===true,fx:x.fx,credit:x.credit,need:x.need,percent:x.percent,
    sampleTerms:x.sampleTerms===true,buyer,buyerChecks,transport,ack:x.ack===true,assigned:x.assigned,
    instrument:['open_account','lc','bill_of_exchange','unknown'].includes(x.instrument)?x.instrument:'open_account',
    monthlyShipments,orderCost,subvention:x.subvention===true,
    route:['bank','m1','vtx','exim'].includes(x.route)?x.route:'bank',
    chosen:Number.isInteger(x.chosen) && x.chosen>=0 && x.chosen<offers.length?x.chosen:null,
    fixed:Array.isArray(x.fixed)?x.fixed.filter(f=>['Payment amendment reviewed','Revised packing list reviewed'].includes(f)).slice(0,2):[]};
}
function ledger(filename){
  const db=new DatabaseSync(filename);
  db.exec('PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS cases (id TEXT PRIMARY KEY, revision INTEGER, updated TEXT, body TEXT NOT NULL)');
  if(!db.prepare('PRAGMA table_info(cases)').all().some(c=>c.name==='owner')){
    db.exec("ALTER TABLE cases ADD COLUMN owner TEXT NOT NULL DEFAULT 'legacy'");
  }
  db.exec('CREATE INDEX IF NOT EXISTS owner_cases ON cases(owner,updated)');
  const session=require('./accounts').accounts(db);
  const select=db.prepare('SELECT id,revision,updated,body FROM cases WHERE owner=? ORDER BY updated DESC');
  const insert=db.prepare('INSERT INTO cases(id,revision,updated,body,owner) VALUES (?,1,?,?,?)');
  const update=db.prepare('UPDATE cases SET body=?,updated=?,revision=revision+1 WHERE id=? AND revision=? AND owner=?');
  const remove=db.prepare('DELETE FROM cases WHERE id=? AND revision=? AND owner=?');
  const conflict=()=>{throw Object.assign(new Error('This case changed in another window. Reload before saving.'),{status:409})};
  return {
    session,
    list(owner='legacy'){return select.all(owner).map(({body,...meta})=>({...meta,data:JSON.parse(body)}))},
    save(x,owner='legacy'){
      const data=normalize(x?.data),id=x.id||randomUUID(),updated=new Date().toISOString();
      if(x.id){
        check(typeof id==='string'&&Number.isSafeInteger(x.revision));
        if(!update.run(JSON.stringify(data),updated,id,x.revision,owner).changes)conflict()
      }else insert.run(id,updated,JSON.stringify(data),owner);
      return {id,updated,revision:x.id?x.revision+1:1,data};
    },
    delete(x,owner='legacy'){
      check(x && typeof x.id==='string' && Number.isSafeInteger(x.revision));
      if(!remove.run(x.id,x.revision,owner).changes)conflict();
      return {deleted:true};
    },
    close(){db.close()}
  };
}
module.exports={ledger,normalize};
