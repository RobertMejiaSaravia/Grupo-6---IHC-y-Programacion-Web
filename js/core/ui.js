export const $=(s,root=document)=>root.querySelector(s);
export const $$=(s,root=document)=>[...root.querySelectorAll(s)];
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const root=new URL('../../',import.meta.url);
export const url=(path,params={})=>{const u=new URL(path,root);for(const [k,v] of Object.entries(params))if(v)u.searchParams.set(k,v);return u.href;};
export const route=(page,params={})=>url('pages/'+(page.includes('/')?page:'ambos/'+page)+'.html',params);
export const go=(page,params)=>location.assign(route(page,params));
export const params=new URLSearchParams(location.search);
export const formData=f=>Object.fromEntries(new FormData(f));
export const dateLabel=d=>d?new Date(d+'T12:00:00').toLocaleDateString('es-PE',{day:'numeric',month:'short',year:'numeric'}):'Sin fecha';
export const modes={presencial:'Presencial',virtual:'Virtual',hibrido:'Híbrido'};
export function toast(message,error=false){
 let t=$('#st-toast');if(!t){t=document.createElement('div');t.id='st-toast';t.setAttribute('role','status');document.body.append(t);}
 t.textContent=message;t.className='st-toast'+(error?' st-toast-error':'');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.add('st-toast-hidden'),5000);
}
export const run=async(fn)=>{try{return await fn();}catch(e){toast(e.message||'Ocurrió un error.',true);}};
export const btn=(label,action,primary=false,extra='')=>'<button type="button" class="st-btn st-btn--'+(primary?'red':'outline')+'" data-action="'+esc(action)+'" '+extra+'>'+esc(label)+'</button>';
export const link=(label,page,params={},primary=false)=>'<a class="st-btn st-btn--'+(primary?'red':'outline')+'" href="'+esc(route(page,params))+'">'+esc(label)+'</a>';
export const empty=msg=>'<p class="live-empty">'+esc(msg)+'</p>';
export const tag=(s,red=false)=>'<span class="st-tag st-tag--'+(red?'red':'green')+'">'+esc(s)+'</span>';
export const intro=(title,subtitle,actions='')=>'<header class="st-page-intro live-intro"><div><h1>'+esc(title)+'</h1><p>'+esc(subtitle)+'</p></div><div class="live-actions">'+actions+'</div></header>';
export const panel=(title,body,actions='')=>'<section class="st-panel live-panel"><header class="st-panel__header"><h2>'+esc(title)+'</h2><div class="live-actions">'+actions+'</div></header>'+body+'</section>';
export const stat=(title,value,sub='')=>'<article class="st-stat"><div class="st-stat__top">'+esc(title)+'</div><strong>'+esc(value)+'</strong><span class="st-text-muted">'+esc(sub)+'</span></article>';
export const field=(name,label,type='text',value='',extra='')=>'<label class="live-field"><span>'+esc(label)+'</span><input class="form-control" name="'+esc(name)+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>';
export const area=(name,label,value='',extra='')=>'<label class="live-field"><span>'+esc(label)+'</span><textarea class="form-control" name="'+esc(name)+'" rows="3" '+extra+'>'+esc(value)+'</textarea></label>';
export const select=(name,label,options,value='')=>'<label class="live-field"><span>'+esc(label)+'</span><select class="form-control" name="'+esc(name)+'">'+options.map(([v,l])=>'<option value="'+esc(v)+'" '+(v===value?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label>';
export const listRow=(title,content,actions='')=>'<article class="live-list-row"><div><h3>'+esc(title)+'</h3>'+content+'</div><div class="live-actions">'+actions+'</div></article>';
export function dialog(title,body,onSubmit,submit='Guardar'){
 const existing=$('#st-dialog');existing?.remove();
 const d=document.createElement('dialog');d.id='st-dialog';d.className='live-dialog';d.innerHTML='<form><header><h2>'+esc(title)+'</h2><button type="button" class="live-icon-button" aria-label="Cerrar">×</button></header><div class="live-form">'+body+'</div><p class="live-form-error" role="alert"></p><footer><button class="st-btn st-btn--outline" type="button" data-close>Cancelar</button><button class="st-btn st-btn--red" type="submit">'+esc(submit)+'</button></footer></form>';
 document.body.append(d);d.showModal();
 const close=()=>d.close();$('header button',d).addEventListener('click',close);$('[data-close]',d).addEventListener('click',close);d.addEventListener('close',()=>d.remove());
 $('form',d).addEventListener('submit',async e=>{e.preventDefault();const b=$('button[type=submit]',d);b.disabled=true;try{await onSubmit(formData(e.target));close();}catch(err){$('.live-form-error',d).textContent=err.message;}finally{b.disabled=false;}});
 return d;
}
