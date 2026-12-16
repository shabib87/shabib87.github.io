import fs from 'node:fs';
const config=JSON.parse(fs.readFileSync('publishing.config.json','utf8'));
if(config.publicationEnabled!==true){
 console.error('Publication is disabled for this private candidate. A separate explicit publication request and reviewed release configuration are required.');
 process.exit(1);
}
console.log('Publication is enabled. Delivery uses the reviewed GitHub Pages workflow.');
