export const isSource = name => /\.(?:py|js|mjs|cjs|ts|tsx|jsx|go|rs|java|cs|cpp|c|h|hpp|md|sql|yaml|yml)$/i.test(name) && !/(?:^|\/)(?:node_modules|\.git|dist|build|\.next|vendor|\.venv)(?:\/|$)/.test(name);

const declaration = /^\s*(?:(?:export|default|async|public|private|protected|static|abstract|pub|internal)\s+)*(?:function\*?\s+|def\s+|class\s+|interface\s+|type\s+|struct\s+|fn\s+|func\s+)([A-Za-z_$][\w$]*)/;
export function indexFiles(files) {
  const chunks=[];
  for(const file of files){
    const lines=file.text.split(/\r?\n/);
    let start=0,symbol='Module';
    const emit=end=>{
      if(end<=start)return;
      const text=lines.slice(start,end).join('\n');
      if(!text.trim())return;
      chunks.push({id:file.path+':'+(start+1),title:file.path+' · '+symbol,path:file.path,symbol,start:start+1,end,text});
    };
    for(let i=0;i<lines.length;i++){
      const match=lines[i].match(declaration);
      if((match && i>start)||i-start>=45){emit(i);start=i;symbol=match?.[1]||symbol;}
      else if(match)symbol=match[1];
    }
    emit(lines.length);
  }
  return chunks;
}
export function findReferences(chunks, symbol) {
  if(!/^[A-Za-z_$][\w$]*$/.test(symbol))return [];
  const token=new RegExp('(^|[^\\w$])'+symbol.replace(/\$/g,'\\$')+'(?=[^\\w$]|$)');
  return chunks.flatMap(chunk=>chunk.text.split('\n').flatMap((line,i)=>token.test(line)?[{path:chunk.path,line:chunk.start+i,text:line.trim()}]:[]));
}
export const semanticText = chunk=>chunk.title+'\n'+chunk.text;
