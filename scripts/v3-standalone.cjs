'use strict';
// Build a relocatable V3 site without Classic, V2 or a dependency on a parent URL.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const from=p=>path.join(root,p);
const shared=[
  'LICENSE','gamecore.js','app/theme-tokens.js','app/card-face.js','app/bloom-assets.js',
  'app/standard-rules.js','app/locales/rules.js','app/probability-data.js',
  'app/godlike-ai.js','app/godlike-worker.js','app/policy-worker.js',
  'sdk','policies','vendor/onnxruntime','models/structured-policy/manifest.json',
  'models/structured-policy/policy.onnx','arena/results/leaderboard.json',
  'assets/fonts','assets/wordmark-en.svg','assets/wordmark-zh.svg'
];
function build(dir){
  if(!dir)throw Error('Usage: node scripts/v3-standalone.cjs <empty-output-directory>');
  const dest=path.resolve(dir);
  if(dest.startsWith(from('v3')+path.sep)||shared.some(p=>dest.startsWith(from(p)+path.sep)))throw Error('Choose a destination outside the input files.');
  if(fs.existsSync(dest)&&fs.readdirSync(dest).length)throw Error('Refusing to overwrite a non-empty directory: '+dest);
  fs.mkdirSync(dest,{recursive:true});
  const out=p=>path.join(dest,p);
  const write=(name,text)=>fs.writeFileSync(out(name),text);
  const copy=(src,file)=>fs.cpSync(from(src),out(file),{recursive:true,filter:p=>!path.basename(p).startsWith('.')});
  for(const p of shared)copy(p,p);
  for(const p of fs.readdirSync(from('v3'))){
    if(p.startsWith('.')||p==='README.md')continue;
    if(!/\.(html|css|js)$/.test(p)){copy('v3/'+p,p);continue}
    let text=fs.readFileSync(from('v3/'+p),'utf8').replace(/\.\.\/(?=gamecore\.js|(?:assets|app|sdk)\/)/g,'./');
    if(p.endsWith('.html'))text=text.replace(/<meta charset="utf-8">/i,'$&\n<script src="standalone.js"></script>');
    write(p,text);
  }
  write('standalone.js',[
    "'use strict';",
    "window.SZ_STANDALONE=true;",
    "const routeParams=new URLSearchParams(location.search);",
    "if(/\\/(index\\.html)?$/.test(location.pathname)&&!routeParams.has('from')&&",
    "  ['seed','first','daily','lesson','classic','policy','transfer','resume','version'].some(k=>routeParams.has(k)))",
    "  location.replace('play.html'+location.search+location.hash);",
    "if(location.protocol!=='file:'){",
    "  const manifest=document.createElement('link');manifest.rel='manifest';",
    "  manifest.href='site.webmanifest';document.head.append(manifest);",
    "}"
  ].join('\n'));
  write('site.webmanifest',JSON.stringify({
    name:'深圳花牌 · 3Card Royale',short_name:'3Card Royale',start_url:'./index.html',
    scope:'./',display:'standalone',background_color:'#f7f7f6',theme_color:'#f7f7f6',
    icons:[{src:'app-icon.svg',sizes:'any',type:'image/svg+xml'},{src:'app-icon.png',type:'image/png',sizes:'1024x1024'}]
  },null,2));
  for(const [name,page,hash] of [['about','index',''],['brand','design-system','#identity']]){
    write(name+'.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>深圳花牌 · 3Card Royale</title>'+
      '<script>location.replace("'+page+'.html"+location.search+(location.hash||"'+hash+'"))</script>'+
      '<a href="'+page+'.html'+hash+'">深圳花牌 · 3Card Royale</a></html>');
  }
  copy('docs/V3-STANDALONE.md','README.md');
  copy('scripts/v3-serve.cjs','serve.cjs');
  copy('scripts/v3-preview.command','Start.command');
  fs.chmodSync(out('Start.command'),0o755);
  return dest;
}
if(require.main===module)console.log(build(process.argv[2]));
module.exports=build;
