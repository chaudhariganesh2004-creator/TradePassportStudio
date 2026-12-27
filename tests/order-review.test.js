'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {normalize,calculate}=require('../web/order-review');
const {buyerDirectory}=require('../web/demo-data');
const input={sample:'',buyer:'Test',country:'UAE',source:'Ledger',checked:'2026-01-01',next:'',
  status:'clear',days:60,value:14000,deposit:2800,open:4000,pastDue:0,limit:15000,minimum:10000,rate:80};
const run=patch=>calculate(normalize({...input,...patch},buyerDirectory));
test('Order exposure and funding are separate, and the proposed deposit can conflict with the amount test',()=>{
  const s=run({});
  assert.equal(s.exposure,15200);
  assert.equal(s.over,200);
  assert.equal(s.required,3000);
  assert.equal(s.advance,8960);
  assert.equal(s.shortfall,1040);
  assert.equal(s.adjustedAdvance,8800);
  assert.equal(s.adjustedGap,1200);
  assert.equal(s.conflict,true);
  assert.equal(run({minimum:8800}).conflict,false);
  assert.equal(run({deposit:3000,minimum:8800}).over,0);
  assert.equal(run({deposit:3000,minimum:8800}).shortfall,0);
  assert.equal(run({deposit:1500,open:2500}).shortfall,0);
  assert.equal(run({deposit:1500.01,open:2500}).shortfall,0.01);
});
test('Unconfirmed records never imply available credit, and old balances can exhaust the limit',()=>{
  assert.equal(run({limit:null}).required,null);
  assert.equal(run({limit:null}).over,null);
  assert.equal(run({limit:0,open:0}).required,14000);
  assert.equal(run({limit:3000,deposit:14000}).existingExcess,1000);
  assert.equal(run({limit:3000}).required,null);
  for(const patch of [{limit:null},{limit:3000},{status:'unknown'},{status:'disputed'},{source:''},{checked:''},{pastDue:1}]){
    assert.ok(run(patch).blockers.length);
  }
});
test('Order reviews reject unsupported values, identity substitution and inconsistent dates',()=>{
  for(const patch of [{sample:'creek'},{checked:'2026-02-30'},{next:'2025-01-01'},{deposit:15000},
    {pastDue:4001},{open:-1},{days:2.25},{minimum:0.005},{rate:0},{rate:101},{limit:'100'},{status:'approved'}]){
    assert.throws(()=>run(patch),{status:422});
  }
  assert.equal(normalize({...input,extra:'ignored'},buyerDirectory).extra,undefined);
});
