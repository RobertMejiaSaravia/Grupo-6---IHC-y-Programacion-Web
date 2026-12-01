import test from 'node:test';
import assert from 'node:assert/strict';
import chat,{functions} from '../netlify/functions/chat.js';
import books from '../netlify/functions/books.js';
const req=(body,method='POST')=>new Request('https://study-time.netlify.app/api/chat',{method,...(method==='POST'?{body:JSON.stringify(body)}:{})});
test('chat: método, clave ausente y herramientas declaradas',async()=>{
 const old=process.env.GEMINI_API_KEY;delete process.env.GEMINI_API_KEY;
 try{assert.equal((await chat(req({},'GET'))).status,405);const r=await chat(req({contents:[]}));assert.equal(r.status,503);assert.equal((await r.json()).code,'NOT_CONFIGURED');assert.equal(functions.length,9);}finally{if(old!==undefined)process.env.GEMINI_API_KEY=old;}
});
test('chat: llamada REST al modelo, devuelve functionCall y no expone clave',async()=>{
 const old=process.env.GEMINI_API_KEY,original=globalThis.fetch;process.env.GEMINI_API_KEY='mock-key';
 try{
 globalThis.fetch=async(url,options)=>{assert.match(url,/generativelanguage.googleapis.com\/v1beta\/models\/gemini-/);assert.equal(options.headers['x-goog-api-key'],'mock-key');const p=JSON.parse(options.body);assert.ok(p.systemInstruction.parts[0].text.includes('StudyTime'));assert.equal(p.tools[0].functionDeclarations.length,9);
 return Response.json({candidates:[{content:{role:'model',parts:[{functionCall:{name:'mis_tareas',args:{}}}]}}]});};
 const result=await chat(req({date:'2026-12-01',contents:[{role:'user',parts:[{text:'Mis tareas'}]}]}));assert.equal(result.status,200);const json=await result.json();assert.equal(json.content.parts[0].functionCall.name,'mis_tareas');assert.ok(!JSON.stringify(json).includes('mock-key'));
 globalThis.fetch=async()=>new Response('{}',{status:429});assert.equal((await chat(req({contents:[{role:'user',parts:[{text:'Hola'}]}]}))).status,429);
 assert.equal((await chat(req({contents:[{role:'system',parts:[]}]}))).status,400);
 }finally{globalThis.fetch=original;if(old===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=old;}
});
test('Open Library: consulta y transformación segura; error externo',async()=>{
 const original=globalThis.fetch;
 try{globalThis.fetch=async url=>{assert.equal(new URL(url).host,'openlibrary.org');assert.equal(new URL(url).searchParams.get('q'),'algoritmos');return Response.json({docs:[{key:'/works/OL123W',title:'Algorithms',author_name:['Autor'],first_publish_year:2020},{key:'javascript:alert(1)',title:'Inválido'}]});};
 const request=new Request('https://study-time.netlify.app/api/books?q=algoritmos');const result=await books(request);assert.equal(result.status,200);const data=await result.json();assert.equal(data.books.length,1);assert.equal(data.books[0].url,'https://openlibrary.org/works/OL123W');
 globalThis.fetch=async()=>new Response('',{status:429});assert.equal((await books(request)).status,429);assert.equal((await books(new Request('https://study-time.netlify.app/api/books?q=a'))).status,400);
 }finally{globalThis.fetch=original;}
});
