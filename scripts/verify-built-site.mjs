import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {spawnSync} from 'node:child_process';
if(!fs.existsSync('dist/index.html')){console.error('BLOCKED: generated Astro output is missing. Complete the locked install and production build before running built-site verification.');process.exit(1);}
const baseline=JSON.parse(fs.readFileSync('scripts/fixtures/public-baseline.json','utf8'));
const failures=[];const expect=(x,m)=>{if(!x)failures.push(m)};
const walk=p=>fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(p,e.name)):[path.join(p,e.name)]);
const files=walk('dist');const outputFor=p=>'dist'+(p==='/'?'/index.html':p.endsWith('/')?p+'index.html':p);
const resolveOutput=p=>{const variants=[outputFor(p),'dist'+p+'/index.html'];return variants.find(f=>fs.existsSync(f)&&fs.statSync(f).isFile());};
const read=p=>fs.readFileSync(p,'utf8');const attrs=html=>[...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m=>m[1]);
const forbidden=/(^|\/)(AGENTS(?:\.[^/]*)?|CLAUDE(?:\.[^/]*)?|career-ops|docs|scripts|\.agents|\.codex|\.claude|\.opencode|\.pi|migration-inputs|\.migration|review)(\/|$)/i;
const roots=new Set(['index.html','404.html','about','posts','writing','tags','archives','archive','categories','search','rss.xml','feed.xml','sitemap.xml','sitemap-index.xml','sitemap-0.xml','robots.txt','CNAME','favicon.svg','og.svg','googlef46b5fcb1c61719b.html','licenses.txt','_astro','pagefind','assets',...baseline.posts.map(p=>p.slug)]);
const aliases=JSON.parse(read('src/legacy-aliases.json'));
const aliasFiles=new Set(Object.keys(aliases).map(route=>route.slice(1)+'index.html'));
for(const f of files){const rel=f.slice(5);expect(!forbidden.test(rel),'Prohibited output path '+rel);expect(roots.has(rel.split('/')[0])||aliasFiles.has(rel)||new Set(['fonts/SpaceGrotesk-Regular.ttf','fonts/IBMPlexSans-Regular.ttf','fonts/spacegrotesk-OFL.txt','fonts/ibmplexsans-OFL.txt','licenses/Material-Symbols-Apache-2.0.txt','licenses/Tabler-MIT.txt']).has(rel),'Output outside website allowlist '+rel);}
const routes=[...new Set([...baseline.publicRoutes,...Object.keys(aliases),'/404.html','/feed.xml','/rss.xml','/sitemap.xml','/about/','/search/','/robots.txt'])];
for(const route of routes)expect(!!resolveOutput(route),'Missing public route '+route);
for(const [route,id] of Object.entries(aliases)){const f=resolveOutput(route);if(f){const html=read(f);expect(html.includes('href="https://www.codewithshabib.com/'+id+'/"'),'Wrong alias canonical '+route);for(const anchor of baseline.headings[id])expect(attrs(html).includes(anchor),'Missing alias fragment '+route+'#'+anchor);}}
for(const post of baseline.posts){
 const f=resolveOutput(post.route);if(!f)continue;const html=read(f);
 expect(html.includes('href="https://www.codewithshabib.com'+post.route+'"'),'Wrong canonical '+post.route);
 expect((html.match(/type=["']application\/ld\+json["']/g)||[]).length===1,'Expected exactly one schema object '+post.route);
 const ids=attrs(html);for(const id of baseline.headings[post.slug])expect(ids.includes(id),'Missing historical fragment '+post.route+'#'+id);
}
const historicAssets=JSON.parse(read('scripts/fixtures/historical-public-assets.json'));
for(const [asset,sha]of Object.entries({...baseline.assets,...historicAssets})){
 const f='dist/'+asset;expect(fs.existsSync(f),'Missing public asset '+asset);
 if(fs.existsSync(f)){const b=fs.readFileSync(f);expect(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')===sha,'Changed legacy asset '+asset);}
}
const legacyTaxonomy=v=>String(v).toLowerCase().replace(/[^a-z0-9-]/g,'-');
for(const [route,values]of Object.entries({
 '/tags/':[...new Set(baseline.posts.flatMap(p=>p.tags).map(legacyTaxonomy))],
 '/categories/':[...new Set(baseline.posts.flatMap(p=>p.categories).map(legacyTaxonomy))],
 '/archive/':[...new Set(baseline.posts.map(p=>p.date.slice(0,4)))],
 '/':['quick-links']
})){
 const f=resolveOutput(route);if(!f)continue;const ids=attrs(read(f));for(const id of values)expect(ids.includes(id),'Missing archive fragment '+route+'#'+id);
}
let linksChecked=0;
const publishing=JSON.parse(read('publishing.config.json'));
for(const f of files.filter(f=>f.endsWith('.html'))){
 const html=read(f);const ids=attrs(html);expect(new Set(ids).size===ids.length,'Duplicate HTML IDs '+f);
 if(/<html\b/i.test(html)){
  expect((html.match(/id="goatcounter-loader"/g)||[]).length===(publishing.publicationEnabled&&publishing.analytics.enabled?1:0),'Wrong analytics profile '+f);
  const noindex=[...html.matchAll(/<meta\b[^>]*>/gi)].some(([tag])=>/\bname=["']robots["']/i.test(tag)&&/\bcontent=["'][^"']*\b(?:noindex|none)\b/i.test(tag));
  expect(noindex===(!publishing.publicationEnabled||f==='dist/404.html'),'Wrong robots indexing profile '+f);
 }
 expect(!/<(?:iframe|object|embed)\b|\bon\w+\s*=\s*["']|javascript:/i.test(html),'Unsafe active markup '+f);
 for(const m of html.matchAll(/<(?:a|img|link|script)\b[^>]*?\b(?:href|src)=["']([^"']+)["']/gi)){
  const value=m[1].replace(/&amp;/g,'&');let u;try{u=new URL(value,'https://www.codewithshabib.com/'+f.slice(5).replace(/index\.html$/,''));}catch{continue}
  if(!['www.codewithshabib.com','codewithshabib.com'].includes(u.hostname))continue;
  const p=decodeURIComponent(u.pathname);const target=resolveOutput(p);linksChecked++;
  expect(!!target,'Broken local target '+p+' in '+f);
  if(target&&u.hash&&/\.html$/.test(target)){let id;try{id=decodeURIComponent(u.hash.slice(1));}catch{continue}expect(attrs(read(target)).includes(id),'Broken fragment '+p+u.hash+' in '+f);}
 }
}
for(const f of files.filter(f=>/\.(?:html|js|css|xml|svg|json|txt)$/.test(f))){
 const text=read(f);
 if(/data-goatcounter|gc\.zgo\.at|codewithshabib\.goatcounter\.com/i.test(text))expect(publishing.publicationEnabled&&publishing.analytics.enabled&&f.endsWith('.html')&&text.includes('id="goatcounter-loader"')&&text.split('https://gc.zgo.at/count.js').length===2&&text.split('https://codewithshabib.goatcounter.com/count').length===2,'Unexpected analytics output '+f);
 expect(!/giscus|googletagmanager\.com|google-analytics\.com|gtag\s*\(/i.test(text),'Unexpected tracking/comment code '+f);
 expect(!/Agent Contract: Repository Execution Policy|# PRD: codewithshabib|# TRD: codewithshabib|\.agents\/skills\//.test(text),'Internal text in output '+f);
 expect(!/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\bAKIA[A-Z0-9]{16}\b|\bghp_[A-Za-z0-9]{36}\b/.test(text),'Secret-pattern finding '+f);
}
const feed=fs.existsSync('dist/feed.xml')?read('dist/feed.xml'):'';
expect(feed.includes('xmlns="http://www.w3.org/2005/Atom"'),'feed.xml is not Atom');
const history=JSON.parse(read('src/feed-history.json'));
for(const entry of Object.values(history)){expect(feed.includes('<id>'+entry.id+'</id>'),'Historical feed ID changed '+entry.id);expect(feed.includes('<published>'+entry.published+'</published>'),'Historical feed date changed '+entry.id);}
expect(!feed.includes('linkedin.com'),'Outbound note appeared in feed');
const {getSelectedWriting}=await import('../src/authority.ts');
const selected=getSelectedWriting();
const home=read('dist/index.html');expect((home.match(/data-selected-writing=/g)||[]).length===selected.length,'Wrong selected-writing count');
for(const item of selected)expect(home.includes('data-selected-writing="'+item.id+'"'),'Missing selected writing '+item.id);
if(selected.length>1)expect(home.indexOf('data-selected-writing="'+selected[0].id+'"')<home.indexOf('data-selected-writing="'+selected[1].id+'"'),'Mobile Systems must lead selected writing');
expect(home.includes('Mobile systems / Platform'),'Missing approved orientation');
expect(home.includes('id="contact"')&&home.includes('mailto:ahmad@codewithshabib.com'),'Missing public email contact');
expect(home.includes('https://www.linkedin.com/in/ahmadshabibulhossain/'),'Missing public LinkedIn contact');
expect(fs.existsSync('dist/assets/diagrams/mcp-rag-architecture.svg'),'Static Mermaid SVG missing');
const xml=spawnSync('python3',['scripts/verify-xml.py'],{encoding:'utf8'});expect(xml.status===0,'XML parser check failed: '+(xml.stderr||xml.error||''));
for(const slug of ['mock-dependencies-in-swift-unit-test','dealing-with-telescopic-constructors-anti-pattern'])expect(attrs(read('dist/'+slug+'/index.html')).includes('conclusion'),'Missing historical conclusion alias '+slug);
const platformHtml=read('dist/the-cost-of-ignoring-platform-power-in-mobile-development/index.html');
expect(!attrs(platformHtml).includes('references'),'Unfaithful references target introduced');
for(const row of JSON.parse(read('src/platform-fragment-aliases.json')))expect(attrs(platformHtml).includes(row.oldAnchor)===!!row.paragraphPrefix,'Wrong platform fragment policy '+row.oldAnchor);
for(const file of files.filter(f=>f.endsWith('.html')&&read(f).includes('id="main-content"')))expect(/id="main-content"[^>]*tabindex="-1"|tabindex="-1"[^>]*id="main-content"/.test(read(file)),'Skip target not focusable '+file);
for(const slug of ['shviewpager-android-like-view-pager-control-for-ios-version-2-finally','better-architecture-in-ios-breaking-down-massive-view-controller-using-solid-mvp-for-dummies','the-quiet-sabotage-how-frontend-framing-undercuts-mobile-teams']){const html=read('dist/'+slug+'/index.html');expect(!/<h[34][^>]*class="[^"]*legacy-h/.test(html),'Semantic heading regression '+slug);}
for(const post of baseline.posts){const html=read('dist'+post.route+'index.html');const levels=[...html.matchAll(/<h([1-6])\b/gi)].map(m=>Number(m[1]));for(let i=1;i<levels.length;i++)expect(levels[i]<=levels[i-1]+1,'Heading-order jump '+post.route);}
const report={passed:failures.length===0,publicRoutes:routes.length,historicalPosts:30,historicalArticleAnchors:Object.values(baseline.headings).flat().length,legacyAssets:Object.keys(baseline.assets).length,historicalAssets:Object.keys(historicAssets).length,internalLinksChecked:linksChecked,outputFiles:files.length,failures:[...new Set(failures)],scope:'Generated static output only. Candidate HTTP, network, desktop/phone accessibility/visual tests and deployment behavior require separate checks.'};
console.log(JSON.stringify(report,null,2));if(failures.length)process.exit(1);
