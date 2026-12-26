'use strict';
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const root=path.resolve(__dirname,'..');
const parts=['server','web','tests','scripts','Start.cmd','Install-GIFT.cmd','README.md','DESIGN.md','THIRD-PARTY.txt','package.json','.gitignore'];

function install(destination) {
  const target=path.resolve(destination);
  if(target.toLowerCase()===root.toLowerCase())return;
  for(const name of parts) {
    if(!fs.existsSync(path.join(root,name)))throw Error('Missing '+name+'. Extract the whole ZIP first.');
    if(fs.existsSync(path.join(target,name)))throw Error('Existing '+name+' in destination. No files were replaced. Use Start.cmd in the installed project or run Start.cmd from the extracted folder.');
  }
  fs.mkdirSync(target,{recursive:true});
  for(const name of parts)fs.cpSync(path.join(root,name),path.join(target,name),{recursive:true,force:false,errorOnExist:true});
}
if(require.main===module){
 const target=path.join(os.homedir(),'Desktop','Project','GIFT Young Builder');
 try{
   install(target);
   console.log('Project ready in '+target);
 }catch(err){console.error(err.message);process.exitCode=1}
}
module.exports={install,parts};
