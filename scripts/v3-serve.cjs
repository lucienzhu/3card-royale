'use strict';
// No installation, external resources or directory listings. Serve just this build.
const http=require('node:http'),path=require('node:path'),fs=require('node:fs');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript',
  '.json':'application/json','.webmanifest':'application/manifest+json','.wasm':'application/wasm',
  '.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.pdf':'application/pdf'};
function serve(folder,port=0){
  const root=fs.realpathSync(folder)+path.sep;
  if(!fs.existsSync(root+'standalone.js'))throw Error('Run this preview from a built V3 directory.');
  return http.createServer((req,res)=>{
    const fail=code=>{res.writeHead(code);res.end()};
    if(req.method!=='GET'&&req.method!=='HEAD')return fail(405);
    try{
      const file=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).replace(/\/$/,'/index.html');
      const filename=fs.realpathSync(path.join(root,file));
      if(!filename.startsWith(root)||!fs.statSync(filename).isFile())return fail(404);
      res.writeHead(200,{'Content-Type':mime[path.extname(filename)]||'application/octet-stream','Cache-Control':'no-cache'});
      if(req.method==='HEAD')return res.end();
      fs.createReadStream(filename).on('error',()=>res.destroy()).pipe(res);
    }catch{return fail(404)}
  }).listen(port,'127.0.0.1');
}
if(require.main===module){
  const server=serve(__dirname,Number(process.argv[2]||7333));
  server.on('listening',()=>{
    const url='http://127.0.0.1:'+server.address().port+'/';
    console.log('深圳花牌 · 3Card Royale   '+url+'   Control+C 停止');
    if(process.platform==='darwin'&&process.argv.includes('--chrome')){
      require('node:child_process').execFile('open',['-a','Google Chrome',url],err=>{
        if(err)console.log('请在 Chrome 打开 '+url);
      });
    }
  });
}
module.exports=serve;
