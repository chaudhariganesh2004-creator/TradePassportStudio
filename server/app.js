'use strict';
const http=require('node:http');
const path=require('node:path');
const fs=require('node:fs');
const {ledger}=require('./cases');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.webm':'video/webm','.mp4':'video/mp4','.pdf':'application/pdf','.txt':'text/plain; charset=utf-8'};
function app(filename){
 const db=ledger(filename);
 const web=path.join(__dirname,'../web');
 const server=http.createServer(async(req,res)=>{
   const reply=(status,val)=>{
     res.writeHead(status,{'Content-Type':'application/json'});
     res.end(JSON.stringify(val));
   };
   res.setHeader('Cache-Control','no-store');
   res.setHeader('X-Content-Type-Options','nosniff');
   res.setHeader('X-Frame-Options','DENY');
   res.setHeader('Referrer-Policy','no-referrer');
   res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline'; worker-src 'self' blob:; img-src 'self' data:; media-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
   const host='127.0.0.1:'+req.socket.localPort;
   if(req.headers.host!==host || (req.headers.origin && req.headers.origin!=='http://'+host))
     return reply(403,{error:'Local access only'});
   try{
     const route=req.url.split('?')[0];
     if(route==='/api/health')return reply(200,{app:'TradePassport Studio',version:2});
     if(['/api/session','/api/register','/api/login','/api/demo','/api/logout','/api/profile','/api/reports','/api/reviews','/api/cases'].includes(route)){
       const auth=db.session(req,res);
       if(route==='/api/session' && req.method==='GET')return reply(200,await auth.handle(route));
       if(route==='/api/session'||(route!=='/api/cases' && req.method!=='POST'))return reply(405,{error:'Unsupported command'});
       if(req.method==='GET')return reply(200,db.list(auth.check()));
       if(!['POST','DELETE'].includes(req.method))return reply(405,{error:'Unsupported command'});
       if(req.headers['content-type']!=='application/json'||req.headers.origin!=='http://'+host)
         return reply(403,{error:'Open the local workspace first.'});
       let n=0,chunks=[];
       for await(const chunk of req){
         n+=chunk.length;if(n>32768)return reply(413,{error:'Case is too large.'});
         chunks.push(chunk);
       }
       const input=JSON.parse(Buffer.concat(chunks).toString('utf8'));
       if(!input || typeof input!=='object'||Array.isArray(input))return reply(400,{error:'Invalid request'});
       if(route!=='/api/cases')return reply(200,await auth.handle(route,input));
       const owner=auth.check();
       return reply(200,req.method==='POST'?db.save(input,owner):db.delete(input,owner));
     }
     if(req.method!=='GET'||!/^\/[\w./-]*$/.test(route)||route.includes('..'))return reply(404,{error:'Unknown path'});
     const file=path.join(web,route==='/'?'index.html':route);
     if(!mime[path.extname(file)]||!fs.existsSync(file)||!fs.statSync(file).isFile())return reply(404,{error:'Unknown path'});
     res.writeHead(200,{'Content-Type':mime[path.extname(file)]});
     fs.createReadStream(file).pipe(res);
   }catch(err){
     if(err instanceof SyntaxError)return reply(400,{error:'Invalid JSON'});
     reply(err.status||500,{error:err.status?err.message:'Could not access the local database.'});
   }
 });
 server.on('close',()=>db.close());
 return server;
}
module.exports={app};
