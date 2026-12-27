'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {DatabaseSync}=require('node:sqlite');
const {app}=require('../server/app');
const finance=require('../web/finance');
const sample={docs:finance.example(),fx:85,credit:0,need:500,percent:80,assigned:'unknown',offers:[],demo:true};
async function local(t){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'tp-account-'));
  const file=path.join(dir,'test.sqlite');
  const initial=new DatabaseSync(file);
  initial.exec('CREATE TABLE cases(id TEXT PRIMARY KEY,revision INTEGER,updated TEXT,body TEXT NOT NULL)');
  initial.prepare('INSERT INTO cases VALUES(?,1,?,?)').run('before','2026',JSON.stringify(sample));
  initial.close();
  let server,base;
  async function restart(){
    if(server)await new Promise(resolve=>server.close(resolve));
    server=app(file);
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    base='http://127.0.0.1:'+server.address().port;
  }
  t.after(async()=>{
    await new Promise(resolve=>server.close(resolve));
    fs.rmSync(dir,{recursive:true,force:true});
  });
  await restart();
  function client(){
    const cookies=new Map();
    let id='';
    return async (endpoint,body,status=200,method=body?'POST':'GET',override)=>{
      const response=await fetch(base+'/api/'+endpoint,{
        method,headers:{origin:base,'content-type':'application/json','x-account':override??id,
          cookie:[...cookies].map(([k,v])=>k+'='+v).join('; ')},
        body:body?JSON.stringify(body):undefined
      });
      for(const value of response.headers.getSetCookie()){
        assert.match(value,/HttpOnly; SameSite=Strict/);
        const [key,token]=value.split(';')[0].split('=');
        cookies.set(key,token);
      }
      const result=await response.json();
      assert.equal(response.status,status,endpoint+' '+(result?.error||''));
      if(['register','login','demo'].includes(endpoint)&&response.ok)id=result.id;
      return result;
    };
  }
  return {client,restart,file};
}
test('Personal and company data persist after restart, with a separate login and scoped invoice records',async t=>{
  const {client,restart,file}=await local(t);
  const a=client(),b=client();
  const identity={email:'a@example.com',password:'Sample-Password-01',role:'exporter'};
  const first=await a('register',identity);
  assert.equal(first.demo,false);
  assert.equal(first.password_hash,undefined);
  assert.equal((await a('cases')).length,0);
  await b('register',identity,409);
  await b('login',{...identity,password:'not-the-password'},401);
  await b('register',{...identity,email:'b@example.com',role:'importer'});
  const company={step:'company',company:'Test Exports',country:'India',city:'Rajkot',product:'Pumps',registration:'DEMO-1'};
  await a('profile',company,422);
  await a('profile',{step:'personal',name:'Anika',position:'Director',phone:'12345'});
  await a('profile',company);
  await a('reports',{buyer:'creek',save:true});
  await a('reports',{buyer:'unlisted',save:true},422);
  const item=await a('cases',{data:sample});
  assert.deepEqual(await b('cases'),[]);
  await b('cases',item,409);
  await b('cases',item,409,'DELETE');
  await b('profile',company,401,'POST',first.id);
  assert.deepEqual((await b('session')).reports,[]);
  await a('logout',{});
  assert.equal(await a('session'),null);
  await a('cases',null,401);
  await restart();
  const back=await a('login',identity);
  assert.equal(back.id,first.id);
  assert.equal(back.profile.company,company.company);
  assert.equal(back.profile.name,'Anika');
  assert.equal(back.profile.complete,true);
  assert.equal((await a('cases'))[0].id,item.id);
  assert.deepEqual(back.reports,['creek']);
  assert.deepEqual((await a('reports',{save:false,buyer:'creek'})).reports,[]);
  const db=new DatabaseSync(file);
  assert.equal(db.prepare("SELECT owner FROM cases WHERE id='before'").get().owner,'legacy');
  assert.equal(db.prepare('SELECT length(password_hash) AS size FROM members LIMIT 1').get().size,64);
  db.close();
});
test('Demo profiles stay separate by role and browser, and resume without a password',async t=>{
  const {client}=await local(t);
  const a=client(),b=client();
  await a('demo',{role:'unknown'},422);
  const exporter=await a('demo',{role:'exporter'});
  assert.equal(exporter.profile.complete,true);
  assert.equal(exporter.profile.company,'Vitrana Ceramics');
  await a('profile',{step:'personal',name:'Changed',position:'Manager'});
  await a('reports',{buyer:'creek',save:true});
  await a('logout',{});
  const importer=await a('demo',{role:'importer'});
  assert.equal(importer.profile.complete,true);
  assert.equal(importer.profile.company,'Creek Pacific Trading LLC');
  assert.deepEqual(importer.reports,[]);
  assert.notEqual(importer.id,exporter.id);
  const again=await a('demo',{role:'exporter'});
  assert.equal(again.profile.name,'Changed');
  assert.deepEqual(again.reports,['creek']);
  assert.equal(again.id,exporter.id);
  assert.notEqual((await b('demo',{role:'exporter'})).id,again.id);
});
test('Order reviews persist privately, reject altered fields and support owner deletion',async t=>{
  const {client,restart}=await local(t);
  const a=client(),b=client(),c=client();
  await a('demo',{role:'exporter'});
  await b('demo',{role:'exporter'});
  await c('demo',{role:'importer'});
  const record={sample:'',buyer:'Buyer A',country:'UAE',source:'Ledger',checked:'2026-01-01',next:'',
    status:'clear',days:60,value:14000,deposit:2800,open:4000,pastDue:0,limit:15000,minimum:10000,rate:80};
  await c('reviews',{record},403);
  await a('reviews',{record:{...record,pastDue:5000}},422);
  const item=(await a('reviews',{record})).reviews[0];
  assert.deepEqual(item.data,record);
  await restart();
  assert.deepEqual((await a('session')).reviews[0],item);
  assert.deepEqual((await b('session')).reviews,[]);
  await b('reviews',{remove:item.id},404);
  assert.deepEqual((await a('reviews',{remove:item.id})).reviews,[]);
});
