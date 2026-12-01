import {db,current,logout} from './storage.js';
import {$,$$,esc,url,route,go} from './ui.js';
import {icon,brand,avatar,art} from './visual.js';
import {role} from '../services/study.js';
export const navigation=[
 {heading:'ESPACIO DE ESTUDIO',items:[['dashboard','Inicio','home'],['mis-grupos','Mis grupos','groups'],['explorar','Explorar','compass'],['calendario','Calendario','calendar'],['mis-tareas','Mis tareas','tasks'],['progreso','Mi progreso','chart']]},
 {heading:'HERRAMIENTAS',items:[['solicitudes','Solicitudes','inbox'],['biblioteca','Biblioteca','book'],['asistente','Asistente Study','spark']]},
 {heading:'CUENTA',items:[['notificaciones','Notificaciones','bell'],['configuracion','Mi perfil','user']]}
];
const groupPages=['mi-grupo','gestion-de-mi-grupo','materiales-de-mi-grupo','sesion-de-estudio-de-mi-grupo','actividades-de-mi-grupo','integrantes-de-mi-grupo','grupo-creado','crear-grupo'];
const publicPages=['grupo-en-explorar','solicitud','confirmacion-de-solicitud'];
export const activeSection=page=>groupPages.includes(page)?'mis-grupos':publicPages.includes(page)?'explorar':page;
export function counts(d,user){
 return {notifications:d.notifications.filter(n=>n.userId===user.id&&!n.read).length,
 requests:d.requests.filter(r=>r.status==='pendiente'&&role(d,r.groupId,user.id)==='organizador').length};
}
export function shellMarkup(page,user,badges={}){
 const active=activeSection(page), section=navigation.flatMap(s=>s.items).find(x=>x[0]===active);
 const links=navigation.map(({heading,items})=>'<div class="v-nav-section"><p class="v-nav-label">'+heading+'</p>'+items.map(([p,l,i])=>'<a class="v-nav-link'+(p===active?' v-active':'')+'" href="'+esc(route(p))+'" '+(p===active?'aria-current="page" ':'')+'aria-label="'+esc(l)+'" title="'+esc(l)+'">'+icon(i)+'<span class="v-nav-text">'+esc(l)+'</span>'+(['solicitudes','notificaciones'].includes(p)?'<span data-badge="'+(p==='solicitudes'?'requests':'notifications')+'" class="v-nav-count" '+(!badges[p==='solicitudes'?'requests':'notifications']?'hidden':'')+'>'+esc(badges[p==='solicitudes'?'requests':'notifications']||0)+'</span>':'')+'</a>').join('')+'</div>').join('');
 return '<a class="v-skip" href="#main-content">Saltar al contenido</a><div id="v-layout" class="v-layout"><aside id="v-sidebar" class="v-sidebar" aria-label="Barra lateral"><div class="v-sidebar-top"><a class="v-brand" href="'+esc(route('dashboard'))+'" aria-label="StudyTime, inicio">'+brand()+'</a><button type="button" class="v-icon-btn v-drawer-close" id="v-drawer-close" aria-label="Cerrar menú">'+icon('close')+'</button></div><nav class="v-nav" aria-label="Menú principal">'+links+'</nav><div class="v-sidebar-bottom"><div class="v-side-promo">'+art('agent','v-side-art')+'<strong>¿Necesitas ayuda?</strong><p>Organiza tu estudio con Study.</p><a href="'+esc(route('asistente'))+'" class="v-side-promo-link">Abrir asistente '+icon('arrow')+'</a></div><button type="button" id="v-logout" class="v-nav-link v-logout" title="Cerrar sesión" aria-label="Cerrar sesión">'+icon('exit')+'<span class="v-nav-text">Cerrar sesión</span></button></div></aside><div id="v-backdrop" class="v-backdrop" hidden></div><div class="v-workspace"><header class="v-topbar"><div class="v-top-left"><button type="button" id="v-menu-toggle" class="v-icon-btn v-menu-toggle" aria-label="Abrir menú" aria-expanded="false" aria-controls="v-sidebar">'+icon('menu')+'</button><button type="button" id="v-collapse" class="v-icon-btn v-collapse" aria-label="Contraer barra lateral" aria-controls="v-sidebar" aria-expanded="true">'+icon('collapse')+'</button><div class="v-top-title"><span>StudyTime</span><strong>'+esc(section?.[1]||'Estudio')+'</strong></div></div><form id="v-global-search" class="v-global-search" role="search">'+icon('search')+'<input name="q" aria-label="Buscar grupos" placeholder="Buscar grupos o cursos…" maxlength="120" required><button type="submit" class="v-icon-btn" aria-label="Buscar">'+icon('arrow')+'</button></form><div class="v-top-right"><a class="v-icon-btn v-bell" href="'+esc(route('notificaciones'))+'" aria-label="Notificaciones" title="Notificaciones">'+icon('bell')+'<span data-badge="notifications" class="v-notify-dot" '+(!badges.notifications?'hidden':'')+'>'+esc(badges.notifications||0)+'</span></a><a class="v-account" href="'+esc(route('configuracion'))+'" title="Mi perfil">'+avatar(user)+'<span class="v-account-text"><strong data-user-name>'+esc(user.name)+'</strong><small>Mi perfil</small></span>'+icon('chevron')+'</a></div></header><main id="main-content" class="v-main st-content" tabindex="-1" aria-label="Contenido principal"></main><footer class="v-app-footer"><span>StudyTime · Aprende en comunidad</span><span>Prototipo académico local</span></footer></div></div>';
}
export function mountShell(page){
 const u=current();document.body.className='st-live st-v3';document.body.innerHTML=shellMarkup(page,u,counts(db(),u));
 const layout=$('#v-layout'),side=$('#v-sidebar'),toggle=$('#v-menu-toggle'),collapse=$('#v-collapse'),backdrop=$('#v-backdrop'),close=$('#v-drawer-close'),mq=matchMedia('(max-width: 899px)');
 let mobileOpen=false;
 function setDrawer(open,focus=true){mobileOpen=open&&mq.matches;layout.classList.toggle('v-drawer-open',mobileOpen);toggle.setAttribute('aria-expanded',String(mobileOpen));toggle.setAttribute('aria-label',mobileOpen?'Cerrar menú':'Abrir menú');backdrop.hidden=!mobileOpen;side.inert=mq.matches&&!mobileOpen;document.body.classList.toggle('v-lock-scroll',mobileOpen);if(focus){if(mobileOpen)close.focus();else if(mq.matches)toggle.focus();}}
 function setCollapsed(value){layout.classList.toggle('v-collapsed',value);collapse.setAttribute('aria-expanded',String(!value));collapse.setAttribute('aria-label',value?'Expandir barra lateral':'Contraer barra lateral');sessionStorage.setItem('st_nav_collapsed',value?'1':'0');}
 setCollapsed(sessionStorage.getItem('st_nav_collapsed')==='1');setDrawer(false,false);
 toggle.addEventListener('click',()=>setDrawer(!mobileOpen));close.addEventListener('click',()=>setDrawer(false));backdrop.addEventListener('click',()=>setDrawer(false));collapse.addEventListener('click',()=>setCollapsed(!layout.classList.contains('v-collapsed')));
 mq.addEventListener('change',()=>setDrawer(false,false));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mobileOpen)setDrawer(false);if(e.key==='Tab'&&mobileOpen){const f=$$('a[href],button:not(:disabled)',side).filter(x=>x.getClientRects().length);if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f.at(-1)?.focus();}else if(!e.shiftKey&&document.activeElement===f.at(-1)){e.preventDefault();f[0]?.focus();}}});
 $('#v-logout').addEventListener('click',()=>{logout();location.assign(url('index.html'));});
 $('#v-global-search').addEventListener('submit',e=>{e.preventDefault();const q=new FormData(e.currentTarget).get('q').trim();if(q)go('explorar',{q});});
}
export function syncShell(){
 const u=current();if(!u)return;
 const c=counts(db(),u);
 $$('[data-badge]').forEach(b=>{const n=c[b.dataset.badge]||0;b.textContent=n;b.hidden=n===0;});
 const account=$('[data-user-name]');if(account)account.textContent=u.name;
 const photo=$('.v-account .v-avatar');if(photo)photo.outerHTML=avatar(u);
}
