import fs from 'node:fs';
const origin=process.env.CWS_PREVIEW_ORIGIN??'http://127.0.0.1:4321';
const parsed=new URL(origin);if(parsed.protocol!=='http:'||parsed.hostname!=='127.0.0.1'||parsed.pathname!=='/')throw Error('HTTP verification is restricted to a loopback preview');
const baseline=JSON.parse(fs.readFileSync('scripts/fixtures/public-baseline.json'));
const aliases=JSON.parse(fs.readFileSync('src/legacy-aliases.json'));
const routes=[...new Set([...baseline.publicRoutes,...Object.keys(aliases),'/404.html','/feed.xml','/rss.xml','/sitemap.xml','/about/','/search/','/robots.txt','/licenses.txt',...Object.keys({...baseline.assets,...JSON.parse(fs.readFileSync('scripts/fixtures/historical-public-assets.json'))}).map(p=>'/'+p)])];
const failures=[];
for(const route of routes){const r=await fetch(origin+route,{redirect:'manual'});if(r.status!==200)failures.push({route,status:r.status}); if(aliases[route]){const h=await r.text();if(!h.includes('href="https://www.codewithshabib.com/'+aliases[route]+'/"'))failures.push({route,canonical:false});}}
for(const slug of ['mock-dependencies-in-swift-unit-test','dealing-with-telescopic-constructors-anti-pattern']){const r=await fetch(origin+'/'+slug+'/');const h=await r.text();if(!h.includes('id="conclusion"'))failures.push({route:'/'+slug+'/#conclusion',missingFragment:true});}
for(const route of ['/docs/','/AGENTS/','/CLAUDE/','/.agents/skills/','/scripts/','/pnpm-lock.yaml','/not-a-real-post/']){const r=await fetch(origin+route,{redirect:'manual'});if(r.status!==404)failures.push({route,expected:404,status:r.status});}
console.log(JSON.stringify({passed:failures.length===0,origin,publicEndpoints:routes.length,excludedPaths:7,failures},null,2));if(failures.length)process.exit(1);
