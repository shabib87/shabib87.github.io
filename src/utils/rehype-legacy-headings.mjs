import fs from 'node:fs';
import path from 'node:path';
const platformFragments=JSON.parse(fs.readFileSync(new URL('../platform-fragment-aliases.json',import.meta.url),'utf8'));
const baseline=JSON.parse(fs.readFileSync(new URL('../legacy-headings.json',import.meta.url),'utf8'));
export default function rehypeLegacyHeadings(){
 return (tree,file)=>{
  const declared=file.data?.astro?.frontmatter?.legacyPath??file.data?.astro?.frontmatter?.canonicalURL;
  const slug=declared?new URL(declared,'https://www.codewithshabib.com/').pathname.replace(/^\/|\/$/g,''):path.basename(String(file.path??file.history?.[0]??''),'.md');
  const ids=baseline[slug];if(!ids)return;
  const headings=[];
  function visit(node){if(node.type==='element'&&/^h[1-6]$/.test(node.tagName))headings.push(node);for(const child of node.children??[])visit(child)}
  visit(tree);
  if(headings.length!==ids.length)throw new Error('Legacy heading count changed for '+slug+': expected '+ids.length+', received '+headings.length);
  headings.forEach((node,index)=>{node.properties??={};node.properties.id=ids[index];if(node.tagName==='h1')node.tagName='h2';});
  const legacyRanks={
   'shviewpager-android-like-view-pager-control-for-ios-version-2-finally': 'h3',
   'better-architecture-in-ios-breaking-down-massive-view-controller-using-solid-mvp-for-dummies':'h3',
   'the-quiet-sabotage-how-frontend-framing-undercuts-mobile-teams':'h4'
  };
  const oldRank=legacyRanks[slug];
  if(oldRank)for(const node of headings)if(node.tagName===oldRank){node.tagName='h2';node.properties.className=[...(node.properties.className??[]),'legacy-'+oldRank+'-appearance'];}
  // A public historical coming-soon link points to this section.
  if(slug==='designing-for-ambiguity-from-chaos-to-clarity'){
   const alias={type:'element',tagName:'span',properties:{id:'coming-soon','aria-hidden':'true'},children:[]};
   const index=tree.children.findIndex(n=>n.properties?.id==='next-steps');
   if(index>=0)tree.children.splice(index,0,alias);
  }
  const fragmentAliases={
   'mock-dependencies-in-swift-unit-test':{id:'conclusion',targetId:'final-words'},
   'dealing-with-telescopic-constructors-anti-pattern':{id:'conclusion',paragraphPrefix:'I hope you have enjoyed and understood the pitfalls'}
  };
  const fragment=fragmentAliases[slug];
  if(fragment){
   const text=node=>(node.value??'')+(node.children??[]).map(text).join('');
   const index=tree.children.findIndex(node=>fragment.targetId?node.properties?.id===fragment.targetId:node.tagName==='p'&&text(node).startsWith(fragment.paragraphPrefix));
   if(index<0)throw new Error('Historical fragment destination missing for '+slug);
   tree.children.splice(index,0,{type:'element',tagName:'span',properties:{id:fragment.id,'aria-hidden':'true'},children:[]});
  }

  if(slug==='the-cost-of-ignoring-platform-power-in-mobile-development'){
   const text=node=>(node.value??'')+(node.children??[]).map(text).join('');
   for(const item of platformFragments.filter(x=>x.paragraphPrefix)){
    const target=tree.children.findIndex(n=>n.tagName==='p'&&text(n).startsWith(item.paragraphPrefix));
    if(target<0)throw new Error('Missing faithful legacy anchor target '+item.oldAnchor);
    tree.children.splice(target,0,{type:'element',tagName:'span',properties:{id:item.oldAnchor,'aria-hidden':'true',className:['legacy-fragment-target']},children:[]});
   }
  }

 };
}
