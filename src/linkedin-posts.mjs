// Manually curated public links, not a live feed. Update this file only for a swap.
// Titles are retained approved wording or a verbatim opening excerpt; no dates inferred.
export const linkedInPosts=[
 {id:'kanban-linkedin',title:'Why I tend to prefer Kanban over Scrum',href:'https://www.linkedin.com/feed/update/urn:li:activity:7536055783344574465/',enabled:true,titleSource:'Verbatim opening-sentence excerpt',verification:'Signed-out public web fetch exposed author and full post; newer relative label than AI-native.'},
 {id:'ai-native-linkedin',title:'What does it mean to be AI-native?',href:'https://www.linkedin.com/feed/update/urn:li:activity:7533519218743369729/',enabled:true,titleSource:'Previously approved title retained; post text reverified',verification:'Signed-out public web fetch exposed author and full post.'}
];
export function validatedLinkedInNote(note) {
  if (!note || note.enabled === false) return null;
  if (typeof note.title !== 'string' || !note.title.trim()) throw new Error('Selected note needs a title');
  const url = new URL(note.href);
  if (url.protocol !== 'https:' || url.hostname !== 'www.linkedin.com' || url.username || url.password || url.search || url.hash || !/^\/feed\/update\/urn:li:activity:\d+\/$/.test(decodeURIComponent(url.pathname)))
    throw new Error('Selected note must use a direct public LinkedIn activity URL');
  return note;
}

export function getLinkedInPosts(records=linkedInPosts){
 if(!Array.isArray(records))throw new Error('Curated posts must be an array');
 const selected=records.map(validatedLinkedInNote).filter(Boolean);
 if(new Set(selected.map(p=>p.href)).size!==selected.length)throw new Error('Duplicate curated LinkedIn URL');
 return selected;
}
