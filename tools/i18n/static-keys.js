// static keys: CatI18n.t("...") and CatI18n.tx`...`
const acorn=require('acorn'),walk=require('acorn-walk'),fs=require('fs'),path=require('path');
const dir=path.join(__dirname,'..','..','src'), out={};
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js')).concat(['index.html'])){
  if(f==='i18n.js')continue;
  let src=fs.readFileSync(path.join(dir,f),'utf8');
  if(f==='index.html'){const o=src.lastIndexOf('<script>')+8;src=src.slice(o,src.indexOf('</script>',o));}
  const ast=acorn.parse(src,{ecmaVersion:'latest'});
  walk.full(ast,n=>{
    if(n.type==='CallExpression'&&src.slice(n.callee.start,n.callee.end)==='CatI18n.t'&&n.arguments[0]&&n.arguments[0].type==='Literal') out[n.arguments[0].value]={ctx:f};
    if(n.type==='TaggedTemplateExpression'&&src.slice(n.tag.start,n.tag.end)==='CatI18n.tx'){
      const q=n.quasi; let k=''; q.quasis.forEach((x,i)=>{k+=(i?`{${i-1}}`:'')+x.value.cooked;});
      out[k]={ctx:f, code:src.slice(q.start,q.end)};
    }
  });
}
fs.writeFileSync(path.join(__dirname,'static.json'),JSON.stringify(out,null,1)); console.log(Object.keys(out).length);
