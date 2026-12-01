export default async function handler(request){
 const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
 if(request.method!=='GET')return reply({error:'Método no permitido.'},405);
 const q=(new URL(request.url).searchParams.get('q')||'').trim();
 if(q.length<2||q.length>120)return reply({error:'Introduce entre 2 y 120 caracteres.'},400);
 try{
  const url=new URL('https://openlibrary.org/search.json');url.searchParams.set('q',q);url.searchParams.set('limit','6');url.searchParams.set('fields','key,title,author_name,first_publish_year,cover_i');
  const res=await fetch(url,{headers:{Accept:'application/json','User-Agent':'StudyTimeAcademic/3.0 (educational prototype)'},signal:AbortSignal.timeout(9000)});
  if(!res.ok)return reply({error:'Open Library no está disponible en este momento. Intenta nuevamente.'},res.status===429?429:502);
  const json=await res.json();
  const books=(json.docs||[]).filter(x=>typeof x.key==='string'&&/^\/(?:works|books)\/[A-Za-z0-9]+$/.test(x.key)).map(x=>({title:String(x.title||'Sin título').slice(0,250),author:(x.author_name||[]).slice(0,3).join(', ')||'Autor no indicado',year:x.first_publish_year||null,url:'https://openlibrary.org'+x.key,coverUrl:Number.isInteger(x.cover_i)&&x.cover_i>0?'https://covers.openlibrary.org/b/id/'+x.cover_i+'-M.jpg':null}));
  return reply({books});
 }catch{return reply({error:'No pudimos conectar con Open Library. Revisa la conexión e intenta de nuevo.'},502);}
}
