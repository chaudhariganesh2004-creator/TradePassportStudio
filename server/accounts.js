'use strict';
const {randomUUID,randomBytes,createHash,scrypt,timingSafeEqual}=require('node:crypto');
const derive=require('node:util').promisify(scrypt);
const {demoProfiles,buyerDirectory}=require('../web/demo-data');
const OrderReview=require('../web/order-review');
const token=()=>randomBytes(32).toString('hex');
const digest=value=>createHash('sha256').update(value).digest('hex');
function requireValue(ok,message,status=422){
  if(!ok)throw Object.assign(new Error(message),{status});
}
function clean(value,label,max=100,optional=false){
  requireValue(typeof value==='string' && (optional || value.trim()) && value.length<=max && !/[\x00-\x1f]/.test(value),'Check '+label+'.');
  return value.trim();
}
function accounts(db){
  db.exec(`CREATE TABLE IF NOT EXISTS members(
    id TEXT PRIMARY KEY, email TEXT UNIQUE, salt TEXT, password_hash BLOB,
    role TEXT NOT NULL, demo_key TEXT UNIQUE, profile TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions(
    hash TEXT PRIMARY KEY, member TEXT NOT NULL REFERENCES members(id), expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS reports(
    member TEXT NOT NULL REFERENCES members(id), buyer TEXT NOT NULL, saved INTEGER NOT NULL,
    PRIMARY KEY(member,buyer));
    CREATE TABLE IF NOT EXISTS order_reviews(
    id TEXT PRIMARY KEY, member TEXT NOT NULL REFERENCES members(id), saved INTEGER NOT NULL, body TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS reviews_by_member ON order_reviews(member,saved);`);
  const find=id=>db.prepare('SELECT * FROM members WHERE id=?').get(id);
  function view(m){
    const reports=db.prepare('SELECT buyer FROM reports WHERE member=? ORDER BY saved DESC').all(m.id).map(r=>r.buyer);
    const reviews=db.prepare('SELECT id,saved,body FROM order_reviews WHERE member=? ORDER BY saved DESC').all(m.id)
      .map(r=>({id:r.id,saved:r.saved,data:JSON.parse(r.body)}));
    return {id:m.id,role:m.role,demo:!!m.demo_key,profile:JSON.parse(m.profile),reports,reviews};
  }
  function session(req,res){
    const cookies=(req.headers.cookie||'').split(/;\s*/);
    const get=name=>cookies.find(v=>v.startsWith(name+'='))?.split('=')[1]||'';
    const set=(name,value,age)=>name+'='+value+'; Path=/api; HttpOnly; SameSite=Strict; Max-Age='+age;
    const hash=digest(get('tp_sid'));
    const user=db.prepare('SELECT m.* FROM members m JOIN sessions s ON m.id=s.member WHERE s.hash=? AND s.expires>?').get(hash,Date.now());
    function check(){
      requireValue(user,'Sign in to continue.',401);
      requireValue(user.id===req.headers['x-account'],'Account changed. Sign in again.',401);
      return user.id;
    }
    const clear=()=>db.prepare('DELETE FROM sessions WHERE hash=? OR expires<=?').run(hash,Date.now());
    async function handle(path,data){
      if(path==='/api/session')return user?view(user):null;
      if(path==='/api/logout'){
        if(user)check();
        clear();
        res.setHeader('Set-Cookie',set('tp_sid','',0));
        return {ok:true};
      }
      if(path==='/api/profile'){
        const id=check(),p=JSON.parse(user.profile);
        if(data.step==='personal'){
          p.name=clean(data.name,'your name');
          p.position=clean(data.position,'your job title');
          p.phone=clean(data.phone||'','phone',28,true);
        }else{
          requireValue(data.step==='company' && p.name,'Complete your personal details first.');
          for(const field of ['company','city','country','product'])p[field]=clean(data[field],field);
          p.registration=clean(data.registration||'','registration reference',80,true);
          p.complete=true;
        }
        db.prepare('UPDATE members SET profile=? WHERE id=?').run(JSON.stringify(p),id);
        return view(find(id));
      }
      if(path==='/api/reviews'){
        const id=check();
        requireValue(user.role==='exporter','Exporter account required.',403);
        if(data.remove){
          requireValue(typeof data.remove==='string'&&db.prepare('DELETE FROM order_reviews WHERE member=? AND id=?').run(id,data.remove).changes,'Review unavailable.',404);
        }else{
          const record=OrderReview.normalize(data.record,buyerDirectory);
          db.prepare('INSERT INTO order_reviews VALUES(?,?,?,?)').run(randomUUID(),id,Date.now(),JSON.stringify(record));
        }
        return view(user);
      }
      if(path==='/api/reports'){
        const id=check();
        requireValue(buyerDirectory.some(b=>b.id===data.buyer)&&typeof data.save==='boolean','Select a sample buyer.');
        if(data.save)db.prepare('INSERT OR REPLACE INTO reports VALUES (?,?,?)').run(id,data.buyer,Date.now());
        else db.prepare('DELETE FROM reports WHERE member=? AND buyer=?').run(id,data.buyer);
        return view(user);
      }
      const {role,password}=data;
      const headers=[];
      let member;
      if(path==='/api/demo'||path==='/api/register')requireValue(typeof role==='string' && Object.hasOwn(demoProfiles,role),'Choose exporter or importer.');
      if(path==='/api/demo'){
        const current=get('tp_device');
        const device=/^[a-f0-9]{64}$/.test(current)?current:token();
        headers.push(set('tp_device',device,31536000));
        const key=digest(device+role);
        db.prepare('INSERT OR IGNORE INTO members(id,role,demo_key,profile) VALUES(?,?,?,?)')
          .run(randomUUID(),role,key,JSON.stringify(demoProfiles[role]));
        member=db.prepare('SELECT * FROM members WHERE demo_key=?').get(key);
        const profile=JSON.parse(member.profile);
        if(!profile.complete){
          member.profile=JSON.stringify({...demoProfiles[role],...profile,complete:true});
          db.prepare('UPDATE members SET profile=? WHERE id=?').run(member.profile,member.id);
        }
      }else{
        const email=clean(data.email,'email address').toLowerCase();
        requireValue(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),'Enter a valid email.');
        requireValue(typeof password==='string' && password.length>=10 && password.length<=128,'Use 10 to 128 characters for your password.');
        if(path==='/api/register'){
          const salt=token(),id=randomUUID(),key=await derive(password,salt,64);
          const result=db.prepare('INSERT OR IGNORE INTO members(id,email,salt,password_hash,role,profile) VALUES(?,?,?,?,?,?)')
            .run(id,email,salt,key,role,JSON.stringify({email,country:role==='exporter'?'India':''}));
          requireValue(result.changes,'This email is already registered. Sign in instead.',409);
          member=find(id);
        }else{
          member=db.prepare('SELECT * FROM members WHERE email=?').get(email);
          const key=await derive(password,member?.salt||token(),64);
          requireValue(member && timingSafeEqual(member.password_hash,key),'Email or password is incorrect.',401);
        }
      }
      clear();
      const sid=token();
      db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest(sid),member.id,Date.now()+8*3600000);
      res.setHeader('Set-Cookie',[...headers,set('tp_sid',sid,28800)]);
      return view(member);
    }
    return {check,handle};
  }
  return session;
}
module.exports={accounts};
