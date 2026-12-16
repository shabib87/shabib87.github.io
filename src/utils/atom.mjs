const origin='https://www.codewithshabib.com';
export const escapeXml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
/** @param {Array<{id:string,data:{title:string,description:string,pubDatetime:Date,modDatetime?:Date|null}}> } posts @param {Record<string,{id:string,published:string,updated:string}>} history */
export function createAtom(posts,history={}){
 const entries=posts.map(post=>{
  const old=history[post.id];const url=origin+'/'+post.id+'/';
  return {title:post.data.title,description:post.data.description,url,id:old?.id??url.replace(/\/$/,''),published:old?.published??post.data.pubDatetime.toISOString(),updated:old?.updated??(post.data.modDatetime??post.data.pubDatetime).toISOString()};
 });
 const updated=new Date(Math.max(0,...entries.flatMap(e=>[Date.parse(e.published),Date.parse(e.updated)]))).toISOString();
 return '<?xml version="1.0" encoding="UTF-8"?>\n'+
 '<feed xmlns="http://www.w3.org/2005/Atom"><id>'+origin+'/feed.xml</id><title>Code with Shabib</title><subtitle>Systems Architecture &amp; AI Platforms</subtitle><link href="'+origin+'/feed.xml" rel="self" type="application/atom+xml"/><link href="'+origin+'/" rel="alternate" type="text/html"/><updated>'+updated+'</updated><author><name>Ahmad Shabibul Hossain</name></author>'+
 entries.map(e=>'<entry><id>'+escapeXml(e.id)+'</id><title>'+escapeXml(e.title)+'</title><link href="'+escapeXml(e.url)+'" rel="alternate" type="text/html"/><published>'+escapeXml(e.published)+'</published><updated>'+escapeXml(e.updated)+'</updated><summary>'+escapeXml(e.description)+'</summary></entry>').join('')+'</feed>';
}
