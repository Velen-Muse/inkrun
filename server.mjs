import {createServer} from 'node:http';import {readFile} from 'node:fs/promises';import path from 'node:path';
const root=path.join(import.meta.dirname,'dist'),port=Number(process.env.PORT||process.env.SERVER_PORT||8080);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.woff':'font/woff'};
const server=createServer(async(req,res)=>{try{
 let file=path.join(root,path.normalize(new URL(req.url,'http://x').pathname));
 let body=file.startsWith(root)?await readFile(file).catch(()=>null):null;
 if(!body){if(path.extname(file)){res.writeHead(404);return res.end('Not found')}file=path.join(root,'index.html');body=await readFile(file)}
 res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});res.end(body)
}catch{res.writeHead(500);res.end('Server error')}});
server.listen(port,'0.0.0.0',()=>console.log(`Listening on 0.0.0.0:${port}`));
for(const s of ['SIGINT','SIGTERM'])process.on(s,()=>process.exit(0));
