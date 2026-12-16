import fs from 'node:fs';
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));if(pkg.name!=='code-with-shabib')throw Error('Run from website root');
// Markdown plugin changes must not reuse an older rendered content store.
for(const path of ['.astro','node_modules/.astro'])fs.rmSync(path,{recursive:true,force:true});
