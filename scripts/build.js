'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {parts}=require('./install');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const index=read('web/index.html');
const tags=[...index.matchAll(/<script src="([^"]+)"/g)].map(m=>'web/'+m[1]);
if(!tags.includes('web/router.js'))throw Error('Missing router');
new vm.Script(tags.map(read).join('\n'));
for(const item of ['markets.css','assets/export/port-view.jpg','review.css','account.css','styles.css','studio.css','assets/instrument-sans/font.css','assets/instrument-sans/latin.woff2','assets/instrument-sans/OFL.txt','assets/ship.png','assets/port.png','portal.css','sourcing.css','controls.css','exporter.css','export-help.css','deal-tools.css','workspace.css','assets/ship.webp','assets/port.webp','assets/export/textile-team.png','assets/export/harbour-sunset.png','assets/export/harbour-sunset.webm','assets/export/finance-desk.png','assets/tradepassport.svg','assets/products.png','examples/ST-2048.pdf']){
 if(!fs.statSync(path.join(root,'web',item)).size)throw Error('Missing '+item);
}
const dist=path.join(root,'dist');
fs.mkdirSync(dist,{recursive:true});
for(const part of parts){const src=path.join(root,part);if(fs.existsSync(src))fs.cpSync(src,path.join(dist,part),{recursive:true,force:true});}
console.log('Validated '+tags.length+' browser modules. Release assembled in dist.');
