'use strict';
// Build the independent site, optionally keeping Classic under classic/ for migration.
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const from=p=>path.join(root,p);
const shared=[
  'LICENSE','gamecore.js','app/theme-tokens.js','app/card-face.js','app/bloom-assets.js',
  'app/standard-rules.js','app/locales/rules.js','app/probability-data.js',
  'app/godlike-ai.js','app/godlike-worker.js','app/policy-worker.js',
  'sdk','policies','vendor/onnxruntime','models/structured-policy/manifest.json',
  'models/structured-policy/policy.onnx','arena/results/leaderboard.json',
  'assets/fonts','assets/wordmark-en.svg','assets/wordmark-zh.svg',
  'assets/trailer-still.jpg','assets/3card-royale-trailer.mp4'
];
const classicFiles=[
  'classic','app','assets/brand-mark-dark.svg','arena/arena.css','arena/observation.css',
  'arena/page.mjs','arena/observation.mjs','arena/structured-examples.json',
  'models/nn-policy/policy-mlp-256-v1.onnx',
  'site.css','site.js','rl.css','brand-mark.svg','brand-mark-solid.svg',
  'emoji-huapai.png','social-preview.png','docs/DESIGN.md','docs/DESIGN.zh-CN.md',
  'docs/experiments/complete-baseline','docs/experiments/neural-baselines/README.md',
  ...['zh-CN','en','ja','ko','es'].map(lang=>'docs/shenzhen-flower-rules-a4.'+lang+'.pdf')
];
function build(dir,{withClassic=false}={}){
  if(!dir||dir.startsWith('--'))throw Error('Usage: node scripts/v3-standalone.cjs <empty-output-directory> [--with-classic]');
  const dest=path.resolve(dir);
  const inputs=['v3',...shared,...(withClassic?classicFiles:[])];
  if(inputs.some(p=>dest.startsWith(from(p)+path.sep)))throw Error('Choose a destination outside the input files.');
  if(fs.existsSync(dest)&&fs.readdirSync(dest).length)throw Error('Refusing to overwrite a non-empty directory: '+dest);
  fs.mkdirSync(dest,{recursive:true});
  const out=p=>path.join(dest,p);
  const write=(name,text)=>fs.writeFileSync(out(name),text);
  const copy=(src,file)=>fs.cpSync(from(src),out(file),{recursive:true,filter:p=>!path.basename(p).startsWith('.')});
  for(const p of shared)copy(p,p);
  if(withClassic)for(const p of classicFiles)copy(p,p);
  for(const p of fs.readdirSync(from('v3'))){
    if(p.startsWith('.')||p==='README.md'||p.endsWith('.html'))continue;
    if(!/\.(css|js)$/.test(p)){copy('v3/'+p,p);continue}
    write(p,fs.readFileSync(from('v3/'+p),'utf8').replace(/\.\.\/(?=gamecore\.js|(?:assets|app|sdk)\/)/g,'./'));
  }
  entries(write,withClassic,'');
  copy('docs/V3-STANDALONE.md','README.md');
  copy('scripts/v3-serve.cjs','serve.cjs');
  copy('scripts/v3-preview.command','Start.command');
  fs.chmodSync(out('Start.command'),0o755);
  return dest;
}
// The static host serves main directly. Only HTML, entry settings and the
// small shared flower mark are needed at its root, with one copy of the art.
function entries(write,withClassic,media){
  // A saved game loads the SVGs directly and never needs the atlas captions.
  // Keep its cached faces in sync with the gallery, even when a rank is reused.
  const plates=createHash('sha256');
  if(media)for(const file of fs.readdirSync(from('v3/landmarks')).filter(f=>f.endsWith('.svg')).sort()){
    plates.update(file).update(fs.readFileSync(from('v3/landmarks/'+file)));
  }
  const plateRevision=plates.digest('hex').slice(0,12);
  const pdfs=createHash('sha256');
  for(const name of ['atlas','card-proof','rules-print']){
    for(const lang of ['zh-CN','en','ja','ko','es']){
      const file='v3/'+name+'.'+lang+'.pdf';
      pdfs.update(file).update(fs.readFileSync(from(file)));
    }
  }
  const pdfRevision=pdfs.digest('hex').slice(0,12);
  for(const page of fs.readdirSync(from('v3')).filter(p=>p.endsWith('.html'))){
    const html=fs.readFileSync(from('v3/'+page),'utf8')
      .replace(/\b(src|href)="\.\.\//g,'$1="./')
      .replace(/\b(src|href)="(?=[\w.-]+\.(?:js|css|svg|png|pdf)")/g,'$1="'+media)
      .replace(/<meta charset="utf-8">/i,'$&\n<script src="standalone.js"></script>');
    // Embedded browsers can keep individual scripts from the previous release.
    // Version Pages assets by content, leaving the portable file:// build alone.
    const versioned=media?html.replace(/\b(src|href)="(v3\/(?:[\w.-]+\.(?:js|css|pdf)|favicon\.svg)|\.\/assets\/[\w.-]+\.(?:jpg|mp4))"/g,(_,attr,file)=>{
      const revision=createHash('sha256').update(fs.readFileSync(from(file))).digest('hex').slice(0,12);
      const extra=file==='v3/ui.js'?' data-plates="'+plateRevision+'" data-pdfs="'+pdfRevision+'"':'';
      return attr+'="'+file+'?v='+revision+'"'+extra;
    }):html;
    write(page,versioned);
  }
  write('standalone.js',[
    "'use strict';",
    "window.SZ_STANDALONE=true;",
    ...(media?["window.SZ_MEDIA='v3/';"]:[]),
    ...(withClassic?["window.SZ_CLASSIC_ROOT='classic/';"]:[]),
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
    icons:[{src:media+'app-icon.svg',sizes:'any',type:'image/svg+xml'},{src:media+'app-icon.png',type:'image/png',sizes:'1024x1024'}]
  },null,2));
  for(const [name,page,hash] of [['about','index',''],['brand','design-system','#identity']]){
    write(name+'.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>深圳花牌 · 3Card Royale</title>'+
      '<script>location.replace('+(name==='about'?'location.hash==="#learn"?"rules.html"+location.search+"#rb-pdf":':'')+
      '"'+page+'.html"+location.search+(location.hash||"'+hash+'"))</script>'+
      '<a href="'+page+'.html'+hash+'">深圳花牌 · 3Card Royale</a></html>');
  }
}
function pages(check){
  const write=(file,text)=>{
    if(check){
      if(fs.readFileSync(from(file),'utf8')!==text)throw Error('Run node scripts/v3-standalone.cjs --pages to refresh '+file);
    }else fs.writeFileSync(from(file),text);
  };
  entries(write,true,'v3/');
  write('petal.svg',fs.readFileSync(from('v3/petal.svg'),'utf8'));
}
if(require.main===module){
  const [dir,...flags]=process.argv.slice(2);
  if(dir==='--pages'){
    if(flags.some(f=>f!=='--check'))throw Error('Unknown Pages option');
    pages(flags.includes('--check'));
  }else{
    if(flags.some(f=>f!=='--with-classic'))throw Error('Unknown build option');
    console.log(build(dir,{withClassic:flags.includes('--with-classic')}));
  }
}
module.exports=build;
