import {indexFiles,isSource,findReferences,semanticText} from './indexer.mjs';
import {buildBM25,rankDense,fuseRankings} from './retrieval.mjs';
import {createEmbedder} from './embed.mjs';
import {sample} from './sample.mjs';
const $=id=>document.getElementById(id);
const status=text=>$('status').textContent=text;
const embed=createEmbedder(status);
let files=[],chunks=[],vectors=null,busy=false;
function button(text,action){const b=document.createElement('button');b.textContent=text;b.onclick=action;return b;}
function lock(value){busy=value;for(const id of ['sample','folder','semantic','query'])$(id).disabled=value;$('search-form').querySelector('button').disabled=value;}
function openSource(path,line=1){
 const file=files.find(f=>f.path===path);if(!file)return;
 const title=document.createElement('h3');title.textContent=path+':'+line;
 const pre=document.createElement('pre');pre.textContent=file.text.split(/\r?\n/).map((s,i)=>(i+1===line?'▶ ':'  ')+String(i+1).padStart(4)+'  '+s).join('\n');
 $('source').replaceChildren(title,pre);
 pre.scrollTop=Math.max(0,(line-3)*20.8);
}
function load(next){
 files=next;chunks=indexFiles(files);vectors=null;
 $('file-count').textContent=files.length;$('chunk-count').textContent=chunks.length;$('mode').textContent='Lexical';
 $('files').replaceChildren(...files.map(f=>button(f.path,()=>openSource(f.path))));
 $('results').replaceChildren();$('refs').replaceChildren();$('source').replaceChildren();
 status(chunks.length+' source chunks indexed.');if(files.length)openSource(files[0].path);
}
$('sample').onclick=()=>{if(!busy)load(sample);};
$('folder').onchange=async e=>{
 if(busy)return;lock(true);
 try{
 const selected=[...e.target.files].filter(f=>isSource(f.webkitRelativePath)&&f.size<=256000);
 if(!selected.length)throw new Error('No supported source files found.');
 if(selected.length>100)throw new Error('Choose a smaller folder (up to 100 source files).');
 const next=await Promise.all(selected.map(async f=>({path:f.webkitRelativePath,text:await f.text()})));
 if(indexFiles(next).length>1000)throw new Error('Folder exceeds 1,000 chunks.');
 load(next);
 }catch(err){status(err.message);}finally{lock(false);e.target.value='';}
};
$('semantic').onclick=async()=>{
 if(busy||!chunks.length)return;lock(true);
 try{vectors=await embed(chunks.map(semanticText));$('mode').textContent='Hybrid AI';status('Semantic index ready · '+vectors[0].length+' dimensions');}
 catch(e){status('Model failed: '+e.message);}finally{lock(false);}
};
$('search-form').onsubmit=async e=>{
 e.preventDefault();if(busy)return;lock(true);
 try{
 const q=$('query').value;const lexical=buildBM25(chunks)(q);
 let ranking=lexical;
 if(vectors){const [query]=await embed([q]);ranking=fuseRankings([lexical,rankDense(chunks,vectors,query)]);}
 $('results').replaceChildren(...ranking.slice(0,12).map(hit=>{
 const c=chunks.find(item=>item.id===hit.id);const b=button('',()=>{openSource(c.path,c.start);$('symbol').value=c.symbol;showReferences();});
 const strong=document.createElement('strong');strong.textContent=c.title;
 b.append(strong,document.createTextNode('Lines '+c.start+'–'+c.end+' · score '+hit.score.toFixed(4)+' · '+c.text.slice(0,180)));return b;
 }));
 status(ranking.length?ranking.length+' matching chunks.':'No matching chunks.');
 }catch(err){status(err.message);}finally{lock(false);}
};
function showReferences(){
 const hits=findReferences(chunks,$('symbol').value.trim());
 $('refs').replaceChildren(...hits.map(r=>button(r.path+':'+r.line+' · '+r.text,()=>openSource(r.path,r.line))));
 if(!hits.length)$('refs').textContent='No references found.';
}
$('refs-form').onsubmit=e=>{e.preventDefault();showReferences();};
load(sample);
