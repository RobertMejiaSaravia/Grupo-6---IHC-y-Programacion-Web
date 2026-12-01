import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import chat from '../netlify/functions/chat.js';
import books from '../netlify/functions/books.js';
const base=process.cwd(), port=Number(process.env.PORT||8000), mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
http.createServer(async(req,res)=>{
 try{
 const u=new URL(req.url,'http://'+req.headers.host);
 if(['/api/chat','/api/books'].includes(u.pathname)){
 let body='';for await(const c of req)body+=c;
 const r=await (u.pathname.endsWith('chat')?chat:books)(new Request(u,{method:req.method,headers:req.headers,...(req.method==='POST'?{body}:{})}));
 res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));return;
 }
 const rel=decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname).replace(/^\/+/,''),file=path.resolve(base,rel);
 if(!file.startsWith(base+path.sep)||!['index.html','pages','css','img','js'].includes(rel.split('/')[0])||!(await stat(file)).isFile()){res.writeHead(404);res.end('No encontrado');return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(await readFile(file));
 }catch{res.writeHead(404);res.end('No encontrado');}
}).listen(port,()=>console.log('StudyTime: http://localhost:'+port));
