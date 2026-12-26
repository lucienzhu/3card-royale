'use strict';
// No installation, external resources or directory listings. Serve just this build.
const http=require('node:http'),path=require('node:path'),fs=require('node:fs');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript',
  '.json':'application/json','.webmanifest':'application/manifest+json','.wasm':'application/wasm',
  '.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.pdf':'application/pdf','.mp4':'video/mp4'};
function serve(folder,port=0){
  const root=fs.realpathSync(folder)+path.sep;
  if(!fs.existsSync(root+'standalone.js'))throw Error('Run this preview from a built V3 directory.');
  return http.createServer((req,res)=>{
    const fail=code=>{res.writeHead(code);res.end()};
    if(req.method!=='GET'&&req.method!=='HEAD')return fail(405);
    try{
      const file=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).replace(/\/$/,'/index.html');
      const filename=fs.realpathSync(path.join(root,file));
      if(!filename.startsWith(root))return fail(404);
      const stat=fs.statSync(filename);
      if(!stat.isFile())return fail(404);
      const headers={'Content-Type':mime[path.extname(filename)]||'application/octet-stream','Cache-Control':'no-cache','Content-Length':stat.size};
      let range;
      if(path.extname(filename)==='.mp4'){
        // Mobile video players probe the container with a single byte range before playback.
        headers['Accept-Ranges']='bytes';
        const part=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
        if(req.method==='GET'&&part&&(part[1]||part[2])){
          const start=part[1]?Number(part[1]):Math.max(0,stat.size-Number(part[2]));
          const end=part[1]&&part[2]?Math.min(Number(part[2]),stat.size-1):stat.size-1;
          if(start>end){
            res.writeHead(416,{'Content-Range':'bytes */'+stat.size});return res.end();
          }
          range={start,end};
          headers['Content-Range']='bytes '+start+'-'+end+'/'+stat.size;
          headers['Content-Length']=end-start+1;
        }
      }
      res.writeHead(range?206:200,headers);
      if(req.method==='HEAD')return res.end();
      const source=fs.createReadStream(filename,range);
      res.on('close',()=>source.destroy());
      source.on('error',()=>res.destroy()).pipe(res);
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
