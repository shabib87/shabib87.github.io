export default function rehypeSiteLinks(){
 return tree=>{
  function visit(node){
   if(node.type==='element'){
    const p=node.properties??={};
    for(const key of ['href','src']){
     const value=p[key];if(typeof value!=='string')continue;
     if(/^\s*javascript:/i.test(value))throw new Error('Unsafe article URL scheme');
     if(/^https?:\/\/(?:www\.)?codewithshabib\.com\//i.test(value)){const u=new URL(value);p[key]=u.pathname+u.search+u.hash;}
    }
    if(p.target==='_blank')p.rel=['noopener','noreferrer'];
   }
   for(const child of node.children??[])visit(child);
  }
  visit(tree);
 };
}
