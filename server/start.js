'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {app}=require('./app');
const port=Number(process.env.TP_PORT||4387);
const dir=path.join(__dirname,'..','data');
fs.mkdirSync(dir,{recursive:true});
const server=app(path.join(dir,'tradepassport.sqlite'));
const url='http://127.0.0.1:'+port;
function open(){
 if(process.argv.includes('--open')&&process.platform==='win32'){
  require('node:child_process').execFile('powershell.exe',['-NoProfile','-NonInteractive','-Command',"Start-Process '"+url+"'"],{windowsHide:true},err=>{if(err)console.log('Open '+url+' in a browser.')});
 }
}
server.once('error',async error=>{
 if(error.code==='EADDRINUSE'){
  try{
   const r=await fetch(url+'/api/health',{redirect:'error',signal:AbortSignal.timeout(1400)});
   if((await r.json()).app==='TradePassport Studio'){
     console.log('An existing TradePassport instance is running at '+url);open();return;
   }
  }catch{}
 }
 console.error('Could not start TradePassport on port '+port+'. Close the other server or set TP_PORT to a free port.');
 process.exitCode=1;
});
server.listen(port,'127.0.0.1',()=>{
 console.log('\n  TradePassport Studio  /  Trade workspace\n\n  '+url+'\n\n  Keep this window open. Press Ctrl+C to stop.\n');
 open();
});
process.on('SIGINT',()=>server.close());
