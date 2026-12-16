import fs from 'node:fs';
import crypto from 'node:crypto';
const diagrams=JSON.parse(fs.readFileSync(new URL('../mermaid-diagrams.json',import.meta.url),'utf8'));
const escape=value=>String(value).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export default function remarkStaticMermaid(){
 return tree=>{
  function visit(node){
   if(node.type==='code'&&node.lang==='mermaid'){
    const hash=crypto.createHash('sha256').update(node.value.trim()).digest('hex');const diagram=diagrams[hash];
    if(!diagram)throw new Error('Unreviewed Mermaid diagram: generate and review a local static SVG first');
    node.type='html';node.value='<figure><a href="'+diagram.src+'"><img src="'+diagram.src+'" alt="'+escape(diagram.alt)+'" width="'+diagram.width+'" height="'+diagram.height+'" loading="lazy"/></a><figcaption>MCP RAG architecture. Open the diagram at full size.</figcaption></figure><details><summary>Diagram source</summary><pre><code>'+escape(node.value)+'</code></pre></details>';
    delete node.lang;delete node.meta;
   }
   for(const child of node.children??[])visit(child);
  }
  visit(tree);
 };
}
