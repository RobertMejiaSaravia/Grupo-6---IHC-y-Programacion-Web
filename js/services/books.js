export async function findBooks(query){
 const q=String(query??'').trim().slice(0,120);if(!q)throw Error('Escribe un tema para buscar.');
 let res;try{res=await fetch('/api/books?q='+encodeURIComponent(q),{signal:AbortSignal.timeout(12000)});}catch{throw Error('No se pudo conectar con la biblioteca. Revisa tu conexión.');}
 const data=await res.json().catch(()=>({}));if(!res.ok)throw Error(data.error||'La búsqueda externa no está disponible. Usa la versión desplegada o Netlify Dev.');
 return Array.isArray(data.books)?data.books:[];
}
