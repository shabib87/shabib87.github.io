import {getCollection} from 'astro:content';
import {postFilter} from '@/utils/postFilter';
import {createAtom} from '@/utils/atom.mjs';
import history from '@/feed-history.json';
export async function GET(){
 const posts=(await getCollection('posts')).filter(postFilter).sort((a,b)=>b.data.pubDatetime.getTime()-a.data.pubDatetime.getTime()).slice(0,10);
 return new Response(createAtom(posts,history),{headers:{'Content-Type':'application/atom+xml; charset=utf-8'}});
}
