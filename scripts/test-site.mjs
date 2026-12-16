import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {test} from 'node:test';
const baseline=JSON.parse(fs.readFileSync('scripts/fixtures/public-baseline.json','utf8'));
const read=p=>fs.readFileSync(p,'utf8');
const files=p=>fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(p,e.name)):[path.join(p,e.name)]);
const creditCorrections=JSON.parse(read('scripts/fixtures/verified-credit-corrections.json'));
test('30 historical article hashes preserved except the exact verified caption correction',()=>{
 assert.equal(baseline.posts.length,30);
 for(const p of baseline.posts){const text=read('src/content/posts/'+p.slug+'.md');let body=text.replace(/^---\n[\s\S]*?\n---\n/,'');for(const fix of creditCorrections.filter(f=>f.slug===p.slug)){assert.equal(body.split(fix.correctedCaption).length,2,'Exactly one corrected caption required');assert.ok(!body.includes(fix.originalCaption),'Old credit must be absent');body=body.replace(fix.correctedCaption,fix.originalCaption);}assert.equal(crypto.createHash('sha256').update(body).digest('hex'),p.bodySha256,p.slug);}
});
test('approved About text is verbatim',()=>assert.equal(read('src/content/pages/about.md').replace(/^---\n[\s\S]*?\n---\n\n/,''),read('scripts/fixtures/approved-about.txt')));
test('approved mobile-first selected writing, stable intro and contact',async()=>{
 const {selectedWriting,homeIntro}=await import('../src/authority.ts');
 assert.equal(selectedWriting[0].id,'the-invisible-bug-how-silent-assumptions-sabotage-mobile-systems');
 assert.equal(selectedWriting.length,6);assert.equal(selectedWriting[1].theme,'Platform & AI');assert.ok(selectedWriting.every(p=>p.href.startsWith('/')));
 assert.ok(read('scripts/fixtures/approved-about.txt').includes(homeIntro));
 const home=read('src/pages/index.astro');assert.ok(home.includes('View all articles'));assert.ok(home.includes('id="contact"'));assert.ok(home.includes('writing-list'));assert.ok(!home.includes('class=\"pair\"'));
});
test('repository and public inputs contain only website files',()=>{
 const forbidden=/(^|\/)(\.agents|\.codex|\.claude|\.pi|career-ops|docs|migration-inputs|\.migration|review|AGENTS(?:\.[^/]*)?|CLAUDE(?:\.[^/]*)?)(\/|$)/i;
 const candidates=files('.').filter(f=>!f.includes('/node_modules/')&&!f.includes('/dist/')&&!f.includes('/.astro/'));
 assert.deepEqual(candidates.filter(f=>forbidden.test(f.replace(/^\.\//,''))),[]);
 for(const p of [...files('src'),...files('public')])if(/\.(?:ts|js|mjs|astro|md|html|svg|json)$/.test(p)){const text=read(p);assert.doesNotMatch(text,/giscus|googletagmanager\.com|google-analytics\.com|gtag\s*\(|data-goatcounter|gc\.zgo\.at/i,p);assert.doesNotMatch(text,/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\bAKIA[A-Z0-9]{16}\b|\bghp_[A-Za-z0-9]{36}\b/,p);}
 for(const [p,sha]of Object.entries(baseline.assets)){const b=fs.readFileSync('public/'+p);assert.equal(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),sha,p);}
 assert.equal(read('public/CNAME').trim(),'www.codewithshabib.com');
 assert.match(read('public/googlef46b5fcb1c61719b.html'),/google-site-verification/);
});
test('Atom keeps historical IDs and publication dates and XML-escapes metadata',async()=>{
 const {createAtom}=await import('../src/utils/atom.mjs');
 const history=JSON.parse(read('src/feed-history.json'));
 const post={id:'using-notion-as-shared-memory-across-claude-surfaces',data:{title:'A & <B>',description:'Public <description>',pubDatetime:new Date('2026-03-31T04:00:00Z'),modDatetime:new Date('2026-03-31T00:00:00Z')}};
 const xml=createAtom([post],history);
 assert.match(xml,/xmlns="http:\/\/www.w3.org\/2005\/Atom"/);
 assert.ok(xml.includes('<id>'+history[post.id].id+'</id>'));
 assert.ok(xml.includes('<published>'+history[post.id].published+'</published>'));
 assert.ok(xml.includes('<updated>'+history[post.id].updated+'</updated>'));
 assert.ok(xml.includes('A &amp; &lt;B&gt;'));assert.ok(!xml.includes('linkedin.com'));
});
test('historical heading IDs survive compilation without client JavaScript',async()=>{
 const {default:plugin}=await import('../src/utils/rehype-legacy-headings.mjs');
 for(const [slug,ids]of Object.entries(baseline.headings)){
  const tree={type:'root',children:ids.map((_id,i)=>({type:'element',tagName:i===0?'h1':'h2',properties:{},children:[{type:'text',value:'Heading'}]}))};
  if(slug==='dealing-with-telescopic-constructors-anti-pattern')tree.children.push({type:'element',tagName:'p',properties:{},children:[{type:'text',value:'I hope you have enjoyed and understood the pitfalls of this particular anti-pattern.'}]});
  if(slug==='the-cost-of-ignoring-platform-power-in-mobile-development')for(const row of JSON.parse(read('src/platform-fragment-aliases.json')).filter(x=>x.paragraphPrefix))if(!tree.children.some(n=>n.children?.[0]?.value===row.paragraphPrefix))tree.children.push({type:'element',tagName:'p',properties:{},children:[{type:'text',value:row.paragraphPrefix}]});
  plugin()(tree,{path:'/candidate/src/content/posts/'+slug+'.md'});
  assert.deepEqual(tree.children.filter(n=>/^h[1-6]$/.test(n.tagName)).map(n=>n.properties.id),ids,slug);
  assert.ok(tree.children.filter(n=>/^h[1-6]$/.test(n.tagName)).every(n=>n.tagName!=='h1'));
 }
});
test('known Mermaid source maps to a local SVG; unknown diagrams fail closed',async()=>{
 const {default:plugin}=await import('../src/utils/remark-static-mermaid.mjs');
 const text=read('src/content/posts/building-a-mcp-rag-server-enhancing-developer-tools-with-contextual-documentation-search.md');
 const source=text.match(/```mermaid\n([\s\S]*?)\n```/)[1];
 const tree={type:'root',children:[{type:'code',lang:'mermaid',value:source}]};
 plugin()(tree);assert.equal(tree.children[0].type,'html');assert.match(tree.children[0].value,/\/assets\/diagrams\/mcp-rag-architecture\.svg/);
 assert.doesNotMatch(tree.children[0].value,/<script|https?:\/\//i);
 assert.throws(()=>plugin()({type:'root',children:[{type:'code',lang:'mermaid',value:'flowchart LR; A-->B'}]}),/Unreviewed Mermaid/);
});
test('publication profile is explicit and validation CI has no deployment permissions',()=>{
 const publishing=JSON.parse(read('publishing.config.json'));assert.equal(typeof publishing.publicationEnabled,'boolean');assert.equal(typeof publishing.analytics.enabled,'boolean');assert.equal(publishing.analytics.productionOnly,true);assert.equal(publishing.analytics.endpoint,'https://codewithshabib.goatcounter.com/count');assert.equal(publishing.analytics.script,'https://gc.zgo.at/count.js');
 const ci=read('.github/workflows/validate-astro-candidate.yml');assert.match(ci,/contents: read/);assert.doesNotMatch(ci,/pages: write|id-token: write|deploy-pages|git push/);
 for(const use of ci.matchAll(/uses:\s*([^\s#]+)/g))assert.match(use[1],/@[a-f0-9]{40}$/);
});

test('canonical article links become candidate-relative and blank targets are protected',async()=>{
 const {default:plugin}=await import('../src/utils/rehype-site-links.mjs');
 const tree={type:'root',children:[{type:'element',tagName:'a',properties:{href:'https://www.codewithshabib.com/the-invisible-bug-how-silent-assumptions-sabotage-mobile-systems/#break-the-silence',target:'_blank'},children:[]},{type:'element',tagName:'img',properties:{src:'https://codewithshabib.com/assets/images/logo.png'},children:[]}]};
 plugin()(tree);
 assert.equal(tree.children[0].properties.href,'/the-invisible-bug-how-silent-assumptions-sabotage-mobile-systems/#break-the-silence');
 assert.deepEqual(tree.children[0].properties.rel,['noopener','noreferrer']);
 assert.equal(tree.children[1].properties.src,'/assets/images/logo.png');
 assert.throws(()=>plugin()({type:'element',tagName:'a',properties:{href:'javascript:alert(1)'},children:[]}),/Unsafe article/);
});
test('private build has noindex and a single article schema source',()=>{
 assert.match(read('src/layouts/Layout.astro'),/!publishing.publicationEnabled.*name="robots" content="noindex, nofollow"/);
 const schemaFiles=files('src').filter(p=>/\.(astro|ts|mjs|js)$/.test(p)).filter(p=>read(p).includes('type="application/ld+json"'));
 assert.deepEqual(schemaFiles,['src/layouts/PostLayout.astro']);
});

test('historical resume file, route and links remain excluded without reading PDFs',()=>{
 const candidates=['src','public',...(fs.existsSync('dist')?['dist']:[])].flatMap(files);
 for(const f of candidates)assert.ok(!/(^|\/)resume\.pdf(?:[./]|$)/i.test(f),f);
 for(const f of candidates.filter(p=>/\.(?:astro|md|html|json|xml|txt|ts|mjs|js|css|svg)$/.test(p)))assert.ok(!read(f).replaceAll('\\/','/').toLowerCase().includes('assets/files/resume.pdf'),f);
});
test('blog-only licence wording and separate software notices',()=>{
 assert.ok(read('src/components/Footer.astro').includes('Original blog articles: CC BY-SA 4.0 unless noted.'));
 const n=read('public/licenses.txt');assert.ok(n.includes('original blog content'));assert.ok(n.includes('does not relicense other site content, third-party assets, or software'));assert.ok(n.includes('earlier grants remain unchanged'));assert.ok(n.includes('AstroPaper v6.1.0 theme source'));
});
