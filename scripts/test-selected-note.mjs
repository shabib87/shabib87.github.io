import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {linkedInPosts,getLinkedInPosts,validatedLinkedInNote} from '../src/linkedin-posts.mjs';
import {getSelectedWriting,publicContact} from '../src/authority.ts';
test('curated LinkedIn replacement does not alter six site articles',()=>{
 const replacement={...linkedInPosts[0],title:'Replacement public note',href:'https://www.linkedin.com/feed/update/urn:li:activity:123/'};
 assert.equal(getLinkedInPosts([replacement])[0].href,replacement.href);
 assert.equal(getLinkedInPosts([replacement])[0].title,replacement.title);
 assert.equal(getSelectedWriting().length,6);
});
test('absent or disabled curated posts leave six articles intact',()=>{
 for(const records of [[],[null],[{...linkedInPosts[0],enabled:false}]]){
  assert.deepEqual(getLinkedInPosts(records),[]);assert.equal(getSelectedWriting().length,6);
 }
});
test('invalid and duplicate curated destinations fail closed',()=>{
 for(const href of ['javascript:alert(1)','https://example.com/','https://www.linkedin.com.evil.test/feed/update/urn:li:activity:1/','https://www.linkedin.com/feed/update/urn:li:activity:1/?tracking=true'])
 assert.throws(()=>validatedLinkedInNote({...linkedInPosts[0],href}));
 assert.throws(()=>validatedLinkedInNote({...linkedInPosts[0],title:''}));
 assert.throws(()=>getLinkedInPosts([linkedInPosts[0],linkedInPosts[0]]));
});
test('equal contact labels retain exact public paths and decorative local icons',()=>{
 assert.equal(publicContact.linkedIn,'https://www.linkedin.com/in/ahmadshabibulhossain/');
 assert.equal(publicContact.email,'mailto:ahmad@codewithshabib.com');
 const home=fs.readFileSync('src/pages/index.astro','utf8');
 assert.match(home,/<LinkedInMark aria-hidden="true" focusable="false" \/>LinkedIn/);
 assert.match(home,/<Mail aria-hidden="true" focusable="false" \/>Email/);
});
test('six real articles stay mobile-first with Platform and AI beside the lead',async()=>{
 const {homepageArticles}=await import('../src/homepage-writing.mjs');
 assert.equal(homepageArticles.length,6);
 assert.equal(homepageArticles[0].id,'the-invisible-bug-how-silent-assumptions-sabotage-mobile-systems');
 assert.equal(homepageArticles[1].theme,'Platform & AI');
 for(const p of homepageArticles){assert.ok(p.href.startsWith('/'));assert.ok(fs.existsSync('src/content/posts/'+p.id+'.md'));}
 assert.equal(new Set(homepageArticles.map(p=>p.href)).size,6);
 assert.equal(getLinkedInPosts().length,2);
 assert.ok(getLinkedInPosts().every(p=>!p.date));
});

test('article titles are the single visible card link with decorative Material arrow',()=>{
 const home=fs.readFileSync('src/pages/index.astro','utf8');
 assert.ok(!home.includes('writing-action-'));
 assert.match(home,/<Forward aria-hidden="true" focusable="false" \/>/);
 assert.ok(!home.includes('item.action'));
 const header=fs.readFileSync('src/components/Header.astro','utf8');
 assert.match(header,/<GitHubMark aria-hidden="true" focusable="false" \/>GitHub/);
 assert.match(header,/config.socials.find/);
});

test('generic UI icon imports use Material; only existing two brands are exceptions',()=>{
 function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(dir+'/'+e.name):[dir+'/'+e.name]);}
 for(const f of files('src').filter(x=>x.endsWith('.astro')))assert.doesNotMatch(fs.readFileSync(f,'utf8'),/assets\/icons\/Icon/);
 assert.deepEqual(fs.readdirSync('src/assets/icons').sort(),['socials']);
 assert.deepEqual(fs.readdirSync('src/assets/icons/socials').sort(),['github.svg','linkedin.svg']);
});
