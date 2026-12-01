import {$,$$,esc,route,go,params,dateLabel,modes,btn,link,empty,tag,intro,panel,stat,field,area,select,listRow,dialog,formData,toast,run} from '../core/ui.js';
import {db,current} from '../core/storage.js';
import * as S from '../services/study.js';
import {day} from '../data/seed.js';
import {findBooks} from '../services/books.js';
import {icon,art,cover,avatar} from '../core/visual.js';
const E=esc, G=()=>db(), U=()=>current(), main=()=>document.querySelector('main'), id=()=>params.get('id'), sid=()=>params.get('session');
const modeOptions=Object.entries(modes), nameOf=(d,uid)=>d.users.find(u=>u.id===uid)?.name||'Estudiante';
const groupName=(d,gid)=>d.groups.find(g=>g.id===gid)?.name||'Grupo';
const pending=(d,gid)=>d.requests.find(r=>r.groupId===gid&&r.userId===U().id&&r.status==='pendiente');
const h=(s)=>'<p>'+E(s)+'</p>';
const person=(d,id,subtitle='')=>'<div class="v-person">'+avatar(d.users.find(u=>u.id===id)||{})+'<span><strong>'+E(nameOf(d,id))+'</strong><small>'+E(subtitle)+'</small></span></div>';
const metric=(title,value,sub,ico,color='')=>'<article class="st-stat"><span class="v-stat-icon '+E(color)+'">'+icon(ico)+'</span><div class="st-stat__top">'+E(title)+'</div><strong>'+E(value)+'</strong><span class="st-text-muted">'+E(sub)+'</span></article>';
const normalize=s=>String(s||'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const groupMatch=(g,q,mode)=>!g.archived&&(!mode||g.modality===mode)&&normalize([g.id,g.name,g.course,g.topic].join(' ')).includes(normalize(q).trim());
const memberStack=(d,g)=>'<span class="v-member-stack">'+d.members.filter(m=>m.groupId===g.id).slice(0,3).map(m=>avatar(d.users.find(u=>u.id===m.userId)||{},'v-avatar-small')).join('')+'</span>';
const dateTile=date=>'<span class="v-date-tile"><strong>'+E(String(date||'').slice(8,10))+'</strong><small>'+E(date?new Date(date+'T12:00:00').toLocaleDateString('es-PE',{month:'short'}):'')+'</small></span>';

const prog=(g)=>'<div class="st-prog-label"><span>Avance del plan de estudio</span><strong>'+S.progress(g)+'%</strong></div><progress class="live-progress" max="100" value="'+S.progress(g)+'">'+S.progress(g)+'%</progress>';
const render=(html)=>{main().innerHTML='<div class="live-content">'+html+'</div>';};
const sessionUrl=s=>link('Ver sesión','sesion-de-estudio-de-mi-grupo',{id:s.groupId,session:s.id});
const sessionRow=(d,s,showGroup=true,actions='')=>listRow(s.title,h((showGroup?groupName(d,s.groupId)+' · ':'')+dateLabel(s.date)+' · '+s.start+'–'+s.end+' · '+modes[s.modality])+h(s.location||'En línea')+tag(s.status),actions||sessionUrl(s));
const taskRow=(d,t,canEdit=false)=>listRow(t.title,h(groupName(d,t.groupId)+' · Vence: '+dateLabel(t.due))+h(t.description)+tag(t.done?'Resuelta':'Pendiente',!t.done),
 (!t.done?btn('Marcar resuelta','task:done:'+t.id,true):'')+(canEdit?((t.done?btn('Reabrir','task:reopen:'+t.id):btn('Editar','task-edit:'+t.id))+btn('Eliminar','task:delete:'+t.id)):''));
const members=(d,g)=>d.members.filter(m=>m.groupId===g.id);
const role=(d,g)=>S.role(d,g.id,U().id);
const isOwner=(d,g)=>role(d,g)==='organizador';
const writable=(g)=>!g.archived;
function privateGroup(d){const g=S.group(d,id());if(!role(d,g))throw Error('Solo los integrantes pueden consultar este contenido.');return g;}
function availableGroup(d){return S.group(d,id());}
function publicCard(d,g){
 const spots=g.capacity-S.memberCount(d,g.id),r=pending(d,g.id),membership=role(d,g);
 return '<article class="st-discover-card"><div class="v-card-image-wrap">'+cover(g)+'<span class="v-card-badge">'+E(modes[g.modality])+'</span></div><div class="v-card-content"><div class="v-card-meta">'+tag(membership?'Mi grupo':spots>0?spots+' lugares disponibles':'Completo',spots===0&&!membership)+(r?tag('Solicitud pendiente',true):'')+'</div><h3>'+E(g.name)+'</h3><div class="v-course-label">'+E(g.course+' · '+g.topic)+'</div><p class="v-card-description">'+E(g.description)+'</p><div class="v-card-meta">'+(membership?memberStack(d,g):icon('groups'))+E(S.memberCount(d,g.id)+'/'+g.capacity+' integrantes')+'</div><div class="v-card-meta">'+icon('user')+E(nameOf(d,g.owner))+'</div></div><footer class="v-card-footer">'+link(membership?'Abrir mi grupo':'Ver grupo',membership?'mi-grupo':'participante/grupo-en-explorar',{id:g.id},true)+(!membership&&spots>0&&!r?link('Solicitar ingreso','participante/solicitud',{id:g.id}):'')+'</footer></article>';
}
function ownCard(d,g){
 return '<article class="st-group-card"><div class="v-card-image-wrap">'+cover(g)+'<span class="v-card-badge">'+E(modes[g.modality])+'</span></div><div class="v-card-content"><div class="live-actions">'+tag(role(d,g),isOwner(d,g))+tag(g.archived?'Archivado':'Activo',g.archived)+'</div><h3>'+E(g.name)+'</h3><p>'+E(g.course+' · '+g.topic)+'</p><div class="v-card-meta">'+memberStack(d,g)+E(S.memberCount(d,g.id)+'/'+g.capacity+' integrantes')+'</div>'+prog(g)+'</div><footer class="v-card-footer">'+link('Ver grupo','mi-grupo',{id:g.id},true)+(isOwner(d,g)?link('Gestionar','gestion-de-mi-grupo',{id:g.id}):'')+'</footer></article>';
}
let page,filters={},booksCache=[],bookQuery='',bookError='',bookLoading=false;
export function initPage(p){page=p;filters=p==='explorar'?{q:params.get('q')||'',scope:params.get('scope')||'all',modality:''}:{};document.addEventListener('click',e=>{const b=e.target.closest('[data-action]');if(b&&main().contains(b)){e.preventDefault();run(()=>action(b.dataset.action));}});refresh();}
export function refresh(){const fn=pages[page];if(!fn)return;try{fn();if(location.hash){const target=document.getElementById(location.hash.substring(1));target?.scrollIntoView();}}catch(e){render(intro('No se puede abrir esta pantalla',e.message)+link('Volver a mis grupos','mis-grupos',{},true));}}
function dashboard(){
 const d=G(),u=U(),gs=S.active(d,u.id),ss=S.upcoming(d,u.id),ts=S.myTasks(d,u.id).filter(t=>!t.done),ns=d.notifications.filter(n=>n.userId===u.id);
 const avg=gs.length?Math.round(gs.reduce((a,g)=>a+S.progress(g),0)/gs.length):0;
 const upcomingCards=ss.slice(0,4).map(s=>'<article class="live-list-row"><div class="v-list-identity">'+dateTile(s.date)+'<div><h3>'+E(s.title)+'</h3><p>'+E(groupName(d,s.groupId)+' · '+s.start+'–'+s.end)+'</p><span class="v-inline-date">'+icon('globe')+E(modes[s.modality])+'</span></div></div>'+sessionUrl(s)+'</article>').join('');
 const groupRows=gs.slice(0,4).map(g=>'<article class="live-list-row"><div class="v-list-identity">'+cover(g,'v-list-thumb')+'<div class="v-flex"><h3>'+E(g.name)+'</h3><p>'+E(g.course)+' · '+E(role(d,g))+'</p>'+prog(g)+'</div></div>'+link('Abrir','mi-grupo',{id:g.id})+'</article>').join('');
 render('<section class="v-dashboard-hero"><div class="v-hero-copy"><span class="v-overline">'+E(new Date().toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'long'}))+'</span><h1>¡Hola, '+E(u.name.split(' ')[0])+'! 👋</h1><p>Tu próxima meta comienza hoy. Organiza tus sesiones, completa tus tareas y avanza junto a tu comunidad.</p><div class="live-actions">'+link('Explorar grupos','explorar',{},true)+link('Crear grupo','organizador/crear-grupo')+'</div></div>'+art('study','v-hero-art','Ilustración de un espacio de estudio')+'</section>'+
 '<section class="dashboard-metrics">'+metric('Grupos activos',gs.length,'Organizas '+gs.filter(g=>isOwner(d,g)).length,'groups')+metric('Próximas sesiones',ss.length,'Sesiones programadas','calendar','v-metric-blue')+metric('Tareas pendientes',ts.length,'Actividades compartidas','tasks','v-metric-gold')+metric('Avance de los grupos',avg+'%','Promedio del plan','chart','v-metric-green')+'</section>'+
 '<div class="dashboard-columns"><div class="dashboard-column">'+panel('Próximas sesiones',upcomingCards||empty('Todavía no tienes sesiones programadas.'),link('Ver calendario','calendario'))+
 panel('Tus grupos y su avance',groupRows||empty('Explora grupos o crea uno para comenzar.'),link('Mis grupos','mis-grupos'))+'</div><div class="dashboard-column">'+panel('Tareas pendientes',ts.slice(0,4).map(t=>taskRow(d,t)).join('')||empty('No tienes actividades pendientes.'),link('Ver todas','mis-tareas'))+panel('Novedades',ns.slice(0,3).map(n=>listRow(n.title,h(n.message))).join('')||empty('No hay novedades.'),link('Notificaciones','notificaciones'))+'<div class="v-mini-tip">'+art('agent','v-tip-art')+'<h3>Study, tu compañero inteligente</h3><p>Consulta tus tareas, sesiones y grupos o solicita un plan de estudio.</p><div class="live-actions v-tip-action">'+link('Abrir asistente','asistente',{},true)+'</div></div></div></div>');
}
function explore(){
 const d=G(),u=U();
 render(intro('Explorar grupos','Encuentra estudiantes con intereses similares y solicita unirte a sus grupos.',link('Crear grupo','organizador/crear-grupo',{},true))+
 '<div class="v-resource-banner v-explore-banner"><div><span class="v-overline">APRENDE EN COMUNIDAD</span><h2>Tu próximo equipo de estudio te espera</h2><p>Busca tu curso, revisa la disponibilidad e ingresa a los grupos que ya integras.</p></div>'+art('general','')+'</div>'+
 '<section class="st-explore-search"><form id="group-search" class="live-toolbar">'+field('q','¿Qué quieres estudiar?','search',filters.q||'','placeholder="Curso, tema, nombre o ID"')+select('modality','Modalidad',[['','Todas las modalidades'],...modeOptions],filters.modality||'')+select('scope','Mostrar',[['all','Todos los grupos'],['available','Con cupos disponibles'],['mine','Mis grupos']],filters.scope||'all')+'<button class="st-btn st-btn--red" type="submit">'+icon('search')+' Buscar</button>'+btn('Limpiar','clear-explore')+'</form></section><div class="st-section"><div class="st-heading-row"><h2 id="result-count" aria-live="polite">Grupos para explorar</h2></div><div class="st-discover-grid" id="group-results"></div></div>');
 const f=$('#group-search'),draw=()=>{filters=formData(f);const data=G(),gs=data.groups.filter(g=>groupMatch(g,filters.q,filters.modality)&&(filters.scope==='mine'?S.role(data,g.id,u.id):filters.scope==='available'?!S.role(data,g.id,u.id)&&S.memberCount(data,g.id)<g.capacity:true));$('#result-count').textContent='Grupos para explorar · '+gs.length;$('#group-results').innerHTML=gs.map(g=>publicCard(data,g)).join('')||empty('No hay grupos con esos filtros. Prueba otra búsqueda.');};
 f.addEventListener('submit',e=>{e.preventDefault();draw();});f.addEventListener('input',draw);draw();
}
function myGroups(){
 const d=G(),u=U(),gs=S.mine(d,u.id),act=gs.filter(g=>!g.archived),reqs=d.requests.filter(r=>r.userId===u.id&&r.status==='pendiente');
 render(intro('Mis Grupos','Tu espacio para estudiar, organizar y avanzar en equipo.',link('Crear grupo','organizador/crear-grupo',{},true))+'<section class="st-stat-grid">'+metric('Grupos activos',act.length,'En colaboración','groups')+metric('Creados por ti',gs.filter(g=>isOwner(d,g)).length,'Eres organizador','user','v-metric-blue')+metric('Archivados',gs.length-act.length,'Historial','inbox','v-metric-gold')+'</section>'+
 '<form id="mine-filter" class="live-toolbar">'+field('q','Buscar en mis grupos','search',filters.q||'')+select('role','Rol',[['','Todos'],['organizador','Organizador'],['participante','Participante']],filters.role||'')+select('status','Estado',[['','Todos'],['active','Activos'],['archive','Archivados']],filters.status||'')+'</form><div class="st-active-grid" id="own-results"></div>'+
 panel('Solicitudes pendientes',reqs.map(r=>listRow(groupName(d,r.groupId),h(r.message||'Esperando la respuesta del organizador.'),btn('Cancelar solicitud','cancel-request:'+r.id))).join('')||empty('No tienes solicitudes pendientes.')));
 const f=$('#mine-filter'),draw=()=>{filters=formData(f);const q=normalize(filters.q);const result=gs.filter(g=>normalize(g.name+' '+g.course+' '+g.id).includes(q)&&(!filters.role||role(d,g)===filters.role)&&(!filters.status||(filters.status==='archive')===g.archived));$('#own-results').innerHTML=result.map(g=>ownCard(d,g)).join('')||empty('No hay grupos para mostrar.');};f.addEventListener('submit',e=>{e.preventDefault();draw();});f.addEventListener('input',draw);draw();
}
function created(){
 const d=G(),g=privateGroup(d);
 render('<div class="v-success-banner"><span class="v-success-check">'+icon('check')+'</span><h1>¡Tu grupo se creó correctamente!</h1><p>Todo listo, '+E(U().name.split(' ')[0])+'. Comparte el ID con tus compañeros.</p></div><div class="v-group-columns"><section class="st-panel live-panel">'+cover(g,'v-created-cover')+'<h2>'+E(g.name)+'</h2>'+h(g.course+' · '+g.topic)+h(g.description)+'<div class="v-code-box"><span>ID del grupo</span><code>'+E(g.id)+'</code>'+btn('Copiar ID','copy-group:'+g.id)+'</div>'+tag('Organizador · tú',true)+'<div class="live-actions v-tip-action">'+link('Ver mi grupo','mi-grupo',{id:g.id},true)+link('Volver al inicio','dashboard')+'</div></section><div>'+panel('Primera sesión',d.sessions.filter(s=>s.groupId===g.id).map(s=>sessionRow(d,s,false)).join(''))+'<div class="v-mini-tip">'+art('study','v-tip-art')+'<h3>¡Invita a tus compañeros!</h3><p>Comparte el ID de tu grupo. Podrás aceptar solicitudes desde el menú Solicitudes.</p>'+link('Ir a solicitudes','solicitudes')+'</div></div></div>');
}
function publicDetail(){
 const d=G(),g=availableGroup(d),r=pending(d,g.id),m=role(d,g),spots=g.capacity-S.memberCount(d,g.id),requestPage=page==='solicitud',confirmed=page==='confirmacion-de-solicitud';
 const last=d.requests.filter(r=>r.groupId===g.id&&r.userId===U().id).at(-1);
 const path=link('← Volver a explorar','explorar');
 render(path+'<section class="v-group-hero"><div><div class="live-actions">'+tag(modes[g.modality])+tag(g.archived?'Archivado':spots+' lugares disponibles',spots<=0)+'</div><h1>'+E(g.name)+'</h1><p>'+E(g.course+' · '+g.topic)+'</p><p>'+E(g.description)+'</p><div class="v-group-stats"><span>'+icon('groups')+E(S.memberCount(d,g.id)+'/'+g.capacity+' integrantes')+'</span><span>'+icon('book')+E(g.objective)+'</span></div></div>'+cover(g)+'</section><div class="v-group-columns v-spacing-top"><div>'+
 panel('Sobre el grupo',h(g.description)+h('Tema: '+g.topic)+h('Objetivo: '+g.objective)+h('El ingreso requiere aprobación del organizador. Los horarios detallados, integrantes, actividades y materiales son privados.'))+
 panel('Organiza este grupo',person(d,g.owner,'Organizador'))+'</div><div>'+
 panel(confirmed?'Estado de tu solicitud':requestPage?'Solicitar ingreso':'¿Te gustaría participar?',m?tag('Ya eres integrante')+h('Puedes acceder a los recursos y sesiones del grupo.')+link('Abrir mi grupo','mi-grupo',{id:g.id},true):r?tag('Solicitud pendiente',true)+h('Tu solicitud fue enviada al organizador. Recibirás una notificación cuando se resuelva.')+btn('Cancelar solicitud','cancel-request:'+r.id)+link('Ver mis solicitudes','solicitudes'):g.archived||spots<=0?empty('El grupo no admite solicitudes en este momento.'):requestPage?'<form id="request-form" class="live-form">'+area('message','¿Por qué quieres unirte?','','maxlength="500" placeholder="Cuenta brevemente tu interés en el curso"')+'<p class="live-form-error" id="request-error" role="alert"></p><div class="live-actions">'+link('Cancelar','participante/grupo-en-explorar',{id:g.id})+'<button class="st-btn st-btn--red" type="submit">Enviar solicitud</button></div></form>':(confirmed&&last?tag('Solicitud '+last.status,last.status!=='aceptada')+h('Puedes volver a solicitar ingreso si el grupo tiene cupo.'):'')+link('Solicitar unirme','participante/solicitud',{id:g.id},true))+'</div></div>');
 const f=$('#request-form');f?.addEventListener('submit',e=>{e.preventDefault();try{S.requestJoin(g.id,formData(f).message);go('participante/confirmacion-de-solicitud',{id:g.id});}catch(err){$('#request-error').textContent=err.message;}});
}
function hero(d,g){
 const tabs=[['mi-grupo','Resumen'],['sesion-de-estudio-de-mi-grupo','Sesiones'],['actividades-de-mi-grupo','Actividades'],['materiales-de-mi-grupo','Materiales'],['integrantes-de-mi-grupo','Integrantes']];
 return '<section class="v-group-hero"><div><div class="live-actions">'+tag(role(d,g),isOwner(d,g))+tag(g.archived?'Archivado':'Activo',g.archived)+'</div><h1>'+E(g.name)+'</h1><p>'+E(g.course+' · '+g.topic)+'</p><p>'+E(g.description)+'</p><div class="live-actions">'+(isOwner(d,g)?link('Gestionar grupo','gestion-de-mi-grupo',{id:g.id}):btn('Abandonar grupo','leave:'+g.id))+(writable(g)?btn(isOwner(d,g)?'Crear sesión':'Proponer sesión','session-new:'+g.id,true):'')+'</div><div class="v-group-stats"><span>'+icon('groups')+E(S.memberCount(d,g.id)+'/'+g.capacity+' integrantes')+'</span><span>'+icon('globe')+E(modes[g.modality])+'</span><span>'+icon('user')+E(nameOf(d,g.owner))+'</span></div></div>'+cover(g)+'</section>'+
 '<nav class="st-tabs" aria-label="Contenido del grupo">'+tabs.map(([p,l])=>'<a href="'+E(route(p,{id:g.id}))+'" '+(p===page?'aria-current="page"':'')+'>'+l+'</a>').join('')+'</nav>';
}
function groupPage(){
 const d=G(),g=privateGroup(d),owner=isOwner(d,g)&&writable(g),ss=d.sessions.filter(s=>s.groupId===g.id),tasks=d.tasks.filter(t=>t.groupId===g.id),mat=d.materials.filter(m=>m.groupId===g.id);
 render(link('← Mis grupos','mis-grupos')+hero(d,g)+
 '<div class="v-group-columns"><div>'+panel('Sesiones de estudio',ss.map(s=>sessionRow(d,s,false)).join('')||empty('Aún no hay sesiones.'),link('Ver todas','sesion-de-estudio-de-mi-grupo',{id:g.id}))+
 '<div id="activities">'+panel('Actividades compartidas',tasks.map(t=>writable(g)?taskRow(d,t,owner):listRow(t.title,h(t.description)+tag(t.done?'Resuelta':'Pendiente'))).join('')||empty('No hay actividades.'),link('Ver actividades','actividades-de-mi-grupo',{id:g.id})+(owner?btn('Nueva actividad','task-new:'+g.id,true):''))+'</div>'+
 panel('Materiales',mat.slice(0,3).map(m=>listRow(m.title,h(m.type))).join('')||empty('Aún no hay materiales.'),link('Ver materiales','materiales-de-mi-grupo',{id:g.id}))+'</div><div>'+
 panel('Plan de estudio',prog(g)+g.topics.map((t,i)=>listRow(t.name,tag(t.done?'Estudiado':'Pendiente',!t.done),owner?btn(t.done?'Reabrir':'Completar','topic:'+g.id+':'+i):'')).join(''),owner?btn('Añadir tema','topic-new:'+g.id):'')+
 '<div id="members">'+panel('Integrantes ('+members(d,g).length+')',members(d,g).slice(0,4).map(m=>'<article class="live-list-row">'+person(d,m.userId,m.role)+'</article>').join(''),link('Ver integrantes','integrantes-de-mi-grupo',{id:g.id}))+'</div></div></div>');
}
function manage(){
 const d=G(),g=privateGroup(d);if(!isOwner(d,g))throw Error('Solo el organizador puede gestionar el grupo.');
 const reqs=d.requests.filter(r=>r.groupId===g.id&&r.status==='pendiente');
 render(intro('Gestionar grupo',g.name+' · '+g.id,link('Volver al grupo','mi-grupo',{id:g.id}))+panel('Información del grupo',h(g.course+' · '+g.topic)+h(g.description)+h('Capacidad: '+S.memberCount(d,g.id)+' / '+g.capacity)+tag(g.archived?'Archivado':'Activo',g.archived),!g.archived?btn('Editar información','group-edit:'+g.id,true):'')+
 panel('Solicitudes ('+reqs.length+')',reqs.map(r=>listRow(nameOf(d,r.userId),h(r.message||'Solicita ingresar al grupo.'),!g.archived?btn('Aceptar','request-accept:'+r.id,true)+btn('Rechazar','request-reject:'+r.id):'')).join('')||empty('No hay solicitudes pendientes.'))+
 panel('Integrantes ('+members(d,g).length+')',members(d,g).map(m=>listRow(nameOf(d,m.userId),person(d,m.userId,m.role),m.role!=='organizador'?btn('Retirar','remove-member:'+g.id+':'+m.userId)+(!g.archived?btn('Transferir organización','transfer:'+g.id+':'+m.userId):''):'')).join(''))+
 panel('Sesiones',d.sessions.filter(s=>s.groupId===g.id).map(s=>sessionRow(d,s,false)).join('')||empty('No hay sesiones.'),link('Gestionar sesiones','sesion-de-estudio-de-mi-grupo',{id:g.id}))+
 panel('Estado del grupo',h(g.archived?'Puedes reactivar el grupo y conservar su historial.':'Archivar conserva toda la información del grupo.'),btn(g.archived?'Reactivar':'Archivar','archive:'+g.id)+btn('Eliminar permanentemente','delete-group:'+g.id)));
}
function materials(){
 const d=G(),g=privateGroup(d),all=d.materials.filter(m=>m.groupId===g.id);
 render(link('← Mis grupos','mis-grupos')+hero(d,g)+panel('Materiales compartidos',h('Comparte enlaces o apuntes. No se suben archivos al servidor.')+'<form class="live-toolbar" id="material-filter">'+field('q','Buscar material','search',filters.q||'')+select('type','Tipo',[['','Todos'],...['Apunte','Documento','Presentación','Vídeo','Google Drive','Página web'].map(x=>[x,x])],filters.type||'')+select('sort','Orden',[['recent','Más recientes'],['old','Más antiguos']],filters.sort||'recent')+'</form><div id="material-results"></div>',writable(g)?btn('Compartir material','material-new:'+g.id,true):'')+
 '<div class="v-resource-banner"><div><span class="v-overline">BIBLIOTECA</span><h2>Recursos para tu grupo</h2><p>Busca libros de Open Library y guarda enlaces directamente en '+E(g.name)+'.</p></div>'+art('library','')+'</div>'+
 panel('Buscar libros','<form id="book-search" class="live-toolbar">'+field('q','Buscar libros','search',bookQuery||g.course,'required minlength="2" maxlength="120"')+'<button class="st-btn st-btn--red" type="submit">Buscar libros</button></form><div id="book-results" aria-live="polite">'+bookCards(writable(g))+'</div>'));
 const f=$('#material-filter'),draw=()=>{filters=formData(f);let ms=all.filter(m=>normalize(m.title).includes(normalize(filters.q))&&(!filters.type||m.type===filters.type));ms.sort((a,b)=>filters.sort==='old'?a.created.localeCompare(b.created):b.created.localeCompare(a.created));$('#material-results').innerHTML=ms.map(m=>listRow(m.title,h(m.type+' · '+nameOf(d,m.author)+' · '+dateLabel(m.created))+(m.type==='Apunte'?h(m.content):(S.safeUrl(m.content)?'<a class="st-link" href="'+E(S.safeUrl(m.content))+'" target="_blank" rel="noopener noreferrer">Abrir recurso ↗</a>':h('Enlace no disponible.'))),writable(g)&&(isOwner(d,g)||m.author===U().id)?btn('Eliminar','material-delete:'+m.id):'')).join('')||empty('No hay materiales para mostrar.');};f.addEventListener('submit',e=>{e.preventDefault();draw();});f.addEventListener('input',draw);draw();wireBookSearch();
}
function sessions(){
 const d=G(),g=privateGroup(d),ss=d.sessions.filter(s=>s.groupId===g.id).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start)),s=ss.find(s=>s.id===sid()),owner=isOwner(d,g)&&writable(g); 
 const all=ss.map(s=>sessionRow(d,s,false,sessionUrl(s)+(owner&&s.status==='pendiente'?btn('Aprobar','session-status:'+s.id+':programada',true)+btn('Rechazar','session-status:'+s.id+':rechazada'):'')+(owner&&['programada','pendiente'].includes(s.status)?btn('Editar','session-edit:'+s.id):'')+(owner&&s.status==='programada'?btn('Cancelar','session-status:'+s.id+':cancelada')+btn('Completar','session-status:'+s.id+':completada'):'') )).join('')||empty('No hay sesiones todavía.');
 let detail='';
 if(s){const canAttend=writable(g)&&s.status==='programada'&&new Date(s.date+'T'+s.start)>new Date(),canChat=writable(g)&&s.status==='programada';
 detail=panel(s.title,h(dateLabel(s.date)+' · '+s.start+'–'+s.end+' · '+modes[s.modality])+h(s.description)+h(s.location)+tag(s.status)+(S.safeUrl(s.link)?'<p><a class="st-link" href="'+E(S.safeUrl(s.link))+'" target="_blank" rel="noopener noreferrer">Abrir enlace de reunión ↗</a></p>':'')+h('Tu asistencia: '+(s.attendance[U().id]||'sin respuesta'))+(canAttend?'<div class="live-actions">'+['voy','no voy','sin respuesta'].map(v=>btn(v,'attend:'+s.id+':'+v)).join('')+'</div>':'')+
 '<h3 class="v-spacing-top">Sala de estudio (simulación)</h3><p>No activa cámara ni micrófono ni comunica con otros dispositivos.</p><div class="v-session-people">'+members(d,g).map(m=>'<div class="v-session-person">'+avatar(d.users.find(u=>u.id===m.userId)||{},'v-avatar-small')+'<div><strong>'+E(nameOf(d,m.userId))+'</strong><small>'+E(s.attendance[m.userId]||'sin respuesta')+'</small></div></div>').join('')+'</div>'+
 (canChat?'<div class="live-actions">'+btn('Iniciar cronómetro','timer:start')+btn('Pausar cronómetro','timer:pause')+btn('Reiniciar','timer:reset')+'<strong class="v-session-clock" id="session-timer">00:00</strong></div>':'')+
 '<h3>Chat local de la sesión</h3><div class="live-chat-box" id="session-messages">'+(d.messages.filter(m=>m.sessionId===s.id).map(m=>'<p class="live-chat-line"><strong>'+E(nameOf(d,m.author))+':</strong> '+E(m.text)+'</p>').join('')||empty('Aún no hay mensajes.'))+'</div>'+(canChat?'<form id="session-chat" class="live-toolbar">'+field('text','Mensaje','text','','required maxlength="1000"')+'<button class="st-btn st-btn--red" type="submit">Enviar</button></form>':''));
 }
 render(hero(d,g)+detail+panel('Sesiones del grupo',all,writable(g)?btn(owner?'Crear sesión':'Proponer sesión','session-new:'+g.id,true):''));
 $('#session-chat')?.addEventListener('submit',e=>{e.preventDefault();run(()=>{S.sendMessage(g.id,s.id,formData(e.target).text);refresh();});});updateTimer();
}
let timerStart=null,elapsed=0,interval=null;
function updateTimer(){const t=$('#session-timer');if(!t)return;const sec=Math.floor((elapsed+(timerStart===null?0:Date.now()-timerStart))/1000);t.textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');const start=$('[data-action="timer:start"]'),pause=$('[data-action="timer:pause"]'),reset=$('[data-action="timer:reset"]');if(start)start.disabled=timerStart!==null;if(pause)pause.disabled=timerStart===null;if(reset)reset.disabled=timerStart===null&&elapsed===0;}
let month=new Date();month.setDate(1);
function calendar(){
 const d=G(),gs=S.active(d,U().id),ss=d.sessions.filter(s=>s.status==='programada'&&gs.some(g=>g.id===s.groupId)&&(filters.gid?filters.gid===s.groupId:true)),start=new Date(month.getFullYear(),month.getMonth(),1),count=new Date(month.getFullYear(),month.getMonth()+1,0).getDate(),offset=(start.getDay()+6)%7;
 let cells=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(x=>'<div class="live-calendar-label">'+x+'</div>').join('')+'<div></div>'.repeat(offset);
 for(let i=1;i<=count;i++){const date=[month.getFullYear(),String(month.getMonth()+1).padStart(2,'0'),String(i).padStart(2,'0')].join('-');cells+='<div class="live-calendar-day '+(date===day()?'live-calendar-today':'')+'"><strong>'+i+'</strong>'+ss.filter(s=>s.date===date).map(s=>'<a class="live-calendar-event" href="'+E(route('sesion-de-estudio-de-mi-grupo',{id:s.groupId,session:s.id}))+'">'+E(s.start+' '+s.title)+'</a>').join('')+'</div>';}
 render(intro('Calendario','Organiza tu tiempo para los próximos encuentros de tus grupos.',gs.length?btn('Programar o proponer sesión','session-new-global',true):link('Explorar grupos','explorar',{},true))+'<form id="cal-filter" class="live-toolbar">'+select('gid','Mis grupos',[['','Todos'],...gs.map(g=>[g.id,g.name])],filters.gid||'')+'</form>'+panel(month.toLocaleDateString('es-PE',{month:'long',year:'numeric'}),'<div class="live-calendar">'+cells+'</div>',btn('‹ Anterior','calendar:prev')+btn('Hoy','calendar:today')+btn('Siguiente ›','calendar:next'))+panel('Próximas sesiones',ss.filter(s=>s.date>=day()).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start)).map(s=>sessionRow(d,s)).join('')||empty('No tienes próximas sesiones.')));
 const calFilter=$('#cal-filter');calFilter.addEventListener('submit',e=>{e.preventDefault();filters=formData(e.currentTarget);refresh();});calFilter.addEventListener('change',e=>{filters=formData(e.currentTarget);refresh();});
}
function tasks(){
 const d=G(),gs=S.active(d,U().id),all=S.myTasks(d,U().id);
 render(intro('Mis tareas','Tus compromisos compartidos con los grupos.',gs.some(g=>isOwner(d,g))?btn('Nueva actividad','task-new-global',true):'')+'<div class="st-stat-grid">'+metric('Pendientes',all.filter(t=>!t.done).length,'Por resolver','tasks')+metric('Vencen hoy',all.filter(t=>!t.done&&t.due===day()).length,'Entrega inmediata','clock','v-metric-gold')+metric('Resueltas',all.filter(t=>t.done).length,'Trabajo completado','check','v-metric-green')+'</div>'+panel('Actividades','<form id="task-filter" class="live-toolbar">'+select('gid','Grupo',[['','Todos'],...gs.map(g=>[g.id,g.name])],filters.gid||'')+select('state','Estado',[['','Todas'],['pending','Pendientes'],['done','Resueltas']],filters.state||'')+select('sort','Orden',[['asc','Fecha más próxima'],['desc','Fecha más lejana']],filters.sort||'asc')+'</form><div id="task-results"></div>'));
 const f=$('#task-filter'),draw=()=>{filters=formData(f);const ts=all.filter(t=>(!filters.gid||filters.gid===t.groupId)&&(!filters.state||(filters.state==='done')===t.done)).sort((a,b)=>filters.sort==='desc'?b.due.localeCompare(a.due):a.due.localeCompare(b.due));$('#task-results').innerHTML=ts.map(t=>taskRow(d,t,S.role(d,t.groupId,U().id)==='organizador')).join('')||empty('No hay actividades con esos filtros.');};f.addEventListener('submit',e=>{e.preventDefault();draw();});f.addEventListener('change',draw);draw();
}
function progressPage(){
 const d=G(),gs=S.active(d,U().id),ts=S.myTasks(d,U().id);const avg=gs.length?Math.round(gs.reduce((a,g)=>a+S.progress(g),0)/gs.length):0;
 render(intro('Progreso de tus grupos','Un vistazo al avance de los planes de estudio compartidos.')+'<div class="st-stat-grid">'+metric('Grupos activos',gs.length,'Planes compartidos','groups')+metric('Avance promedio',avg+'%','Temas estudiados','chart','v-metric-blue')+metric('Actividades completadas',ts.filter(t=>t.done).length,'Objetivos alcanzados','check','v-metric-green')+'</div>'+panel('Tus grupos y su avance',gs.map(g=>listRow(g.name,h(g.course)+prog(g),link('Ver plan','mi-grupo',{id:g.id}))).join('')||empty('Aún no tienes grupos activos.'))+panel('Detalle de temas','<form id="progress-filter" class="live-toolbar">'+select('gid','Grupo',gs.map(g=>[g.id,g.name]),filters.gid||gs[0]?.id)+'</form><div id="progress-topics"></div>'));
 const f=$('#progress-filter'),draw=()=>{filters=formData(f);const g=gs.find(g=>g.id===filters.gid);$('#progress-topics').innerHTML=g?g.topics.map(t=>listRow(t.name,tag(t.done?'Estudiado':'Pendiente',!t.done))).join(''):empty('Sin temas.');};f.addEventListener('submit',e=>{e.preventDefault();draw();});f.addEventListener('change',draw);draw();
}
function notifications(){
 const d=G(),all=d.notifications.filter(n=>n.userId===U().id),ns=all.filter(n=>!filters.unread||!n.read);
 render(intro('Notificaciones','Solicitudes, próximos encuentros y cambios importantes.')+panel('Centro de notificaciones ('+all.filter(n=>!n.read).length+' sin leer)', '<div class="live-actions">'+btn('Todas','notifications:all',false,'aria-pressed="'+(!filters.unread)+'"')+btn('No leídas','notifications:unread',false,'aria-pressed="'+(!!filters.unread)+'"')+'</div>'+ (ns.map(n=>listRow(n.title,h(n.message)+h(new Date(n.created).toLocaleString('es-PE'))+tag(n.read?'Leída':'Nueva',!n.read),(n.read?'':btn('Marcar leída','read:'+n.id))+(d.groups.some(g=>g.id===n.groupId)&&S.role(d,n.groupId,U().id)?link('Ir al grupo',S.role(d,n.groupId,U().id)==='organizador'?'gestion-de-mi-grupo':'mi-grupo',{id:n.groupId}):''))).join('')||empty('No hay notificaciones.')),btn('Marcar todas como leídas','read:all')));
}
function settings(){
 const u=U();
 render(intro('Mi perfil','Consulta y edita tu información personal y académica.')+'<div class="live-grid">'+panel('Información personal','<form id="profile-form" class="live-form">'+field('name','Nombre completo','text',u.name,'required maxlength="250"')+field('email','Correo electrónico','email',u.email,'readonly')+area('about','Acerca de mí',u.about,'maxlength="300"')+field('university','Universidad','text',u.university)+field('career','Carrera','text',u.career)+field('semester','Ciclo o semestre','text',u.semester)+'<div class="live-actions"><button class="st-btn st-btn--red" type="submit">Guardar cambios</button><button class="st-btn st-btn--outline" type="reset">Cancelar</button></div></form>')+panel('Tu perfil','<div class="v-profile-card">'+avatar(u,'v-avatar-large')+'<h3>'+E(u.name)+'</h3>'+h(u.email)+tag('Cuenta local activa')+h('Datos guardados solo en este navegador. No uses contraseñas reales.')+'</div>' )+'</div>');
 $('#profile-form').addEventListener('submit',e=>{e.preventDefault();run(()=>{S.updateProfile(formData(e.target));after('Perfil actualizado.');});});
}
function groupActivities(){
 const d=G(),g=privateGroup(d),owner=isOwner(d,g)&&writable(g),all=d.tasks.filter(t=>t.groupId===g.id);
 render(link('← Mis grupos','mis-grupos')+hero(d,g)+'<div class="st-stat-grid">'+metric('Total',all.length,'Actividades del grupo','tasks')+metric('Pendientes',all.filter(t=>!t.done).length,'Por realizar','clock','v-metric-gold')+metric('Resueltas',all.filter(t=>t.done).length,'Trabajo completado','check','v-metric-green')+'</div>'+
 panel('Actividades del grupo','<form class="live-toolbar" id="group-task-filter">'+field('q','Buscar actividad','search',filters.q||'')+select('state','Estado',[['','Todas'],['pending','Pendientes'],['done','Resueltas']],filters.state||'')+'</form><div id="group-task-results"></div>',owner?btn('Nueva actividad','task-new:'+g.id,true):''));
 const form=$('#group-task-filter'),draw=()=>{filters=formData(form);const data=G(),rows=data.tasks.filter(t=>t.groupId===g.id&&normalize(t.title).includes(normalize(filters.q))&&(!filters.state||(filters.state==='done')===t.done));$('#group-task-results').innerHTML=rows.map(t=>writable(g)?taskRow(data,t,owner):listRow(t.title,h(t.description)+tag(t.done?'Resuelta':'Pendiente'))).join('')||empty('No hay actividades con estos filtros.');};
 form.addEventListener('submit',e=>{e.preventDefault();draw();});form.addEventListener('input',draw);draw();
}
function groupMembers(){
 const d=G(),g=privateGroup(d),owner=isOwner(d,g),ms=members(d,g);
 render(link('← Mis grupos','mis-grupos')+hero(d,g)+panel('Integrantes · '+ms.length+'/'+g.capacity,'<div class="v-members-grid">'+ms.map(m=>'<article class="v-member-card">'+avatar(d.users.find(u=>u.id===m.userId)||{},'v-avatar-large')+'<h3>'+E(nameOf(d,m.userId))+'</h3>'+tag(m.role,m.role==='organizador')+(owner&&m.role!=='organizador'?'<div class="live-actions">'+(!g.archived?btn('Transferir','transfer:'+g.id+':'+m.userId):'')+btn('Retirar','remove-member:'+g.id+':'+m.userId)+'</div>':'')+'</article>').join('')+'</div>',owner?link('Gestionar solicitudes','solicitudes'):''));
}
function requestsPage(){
 const d=G(),u=U(),incoming=d.requests.filter(r=>S.role(d,r.groupId,u.id)==='organizador'),outgoing=d.requests.filter(r=>r.userId===u.id);
 const choose=filters.type||(incoming.length||!outgoing.length?'incoming':'outgoing'),status=filters.state||'',selected=choose==='incoming'?incoming:outgoing,visible=selected.filter(r=>!status||r.status===status);
 const row=r=>{const g=d.groups.find(x=>x.id===r.groupId);if(!g)return '';let actions=link('Ver grupo',S.role(d,g.id,u.id)?'mi-grupo':'participante/grupo-en-explorar',{id:g.id});if(r.status==='pendiente'){if(choose==='incoming'&&!g.archived)actions=btn('Aceptar','request-accept:'+r.id,true)+btn('Rechazar','request-reject:'+r.id)+actions;else if(choose==='outgoing')actions=btn('Cancelar solicitud','cancel-request:'+r.id)+actions;}
 return '<article class="live-list-row"><div class="v-list-identity">'+cover(g,'v-list-thumb')+'<div><h3>'+E(choose==='incoming'?nameOf(d,r.userId):g.name)+'</h3><p>'+E(choose==='incoming'?g.name+' · '+g.course:g.course+' · '+nameOf(d,g.owner))+'</p><p>'+E(r.message||'Sin mensaje adicional')+'</p>'+tag(r.status==='pendiente'&&g.archived?'Pendiente · grupo archivado':r.status,r.status!=='aceptada')+'</div></div><div class="live-actions">'+actions+'</div></article>';};
 render(intro('Solicitudes','Revisa las solicitudes que recibes y el estado de tus solicitudes enviadas.',link('Explorar grupos','explorar',{},true))+
 '<div class="st-stat-grid">'+metric('Recibidas pendientes',incoming.filter(r=>r.status==='pendiente').length,'Grupos que organizas','inbox')+metric('Enviadas pendientes',outgoing.filter(r=>r.status==='pendiente').length,'Esperando respuesta','clock','v-metric-gold')+metric('Aceptadas',outgoing.filter(r=>r.status==='aceptada').length,'Integraciones aprobadas','check','v-metric-green')+'</div>'+
 panel(choose==='incoming'?'Solicitudes recibidas':'Solicitudes enviadas','<div class="v-tabs-filter">'+btn('Recibidas','request-tab:incoming',false,'aria-pressed="'+(choose==='incoming')+'"')+btn('Enviadas','request-tab:outgoing',false,'aria-pressed="'+(choose==='outgoing')+'"')+'</div><form id="request-filter" class="live-toolbar">'+select('state','Estado',[['','Todos los estados'],['pendiente','Pendientes'],['aceptada','Aceptadas'],['rechazada','Rechazadas'],['cancelada','Canceladas']],status)+'</form><div id="request-results">'+(visible.map(row).join('')||empty('No hay solicitudes con este estado.'))+'</div>'));
 const requestFilter=$('#request-filter');requestFilter.addEventListener('submit',e=>{e.preventDefault();filters.state=formData(e.currentTarget).state;refresh();});requestFilter.addEventListener('change',e=>{filters.state=formData(e.currentTarget).state;refresh();});
}
function bookCards(eligible){
 if(bookLoading)return '<p class="live-empty" role="status">Buscando libros en Open Library…</p>';
 if(bookError)return '<div class="v-api-error" role="alert">'+E(bookError)+' '+btn('Reintentar','book-retry')+'</div>';
 if(!bookQuery)return empty('Escribe un tema para encontrar libros.');
 if(!booksCache.length)return empty('No encontramos libros. Prueba con otro tema.');
 return '<div class="v-resource-grid">'+booksCache.map((r,i)=>'<article class="v-resource-card">'+(r.coverUrl?'<img class="v-book-art v-book-cover" src="'+E(S.safeUrl(r.coverUrl))+'" alt="Portada de '+E(r.title)+'" loading="lazy" data-book-cover>':art('library','v-book-art'))+'<h3>'+E(r.title)+'</h3><p>'+E(r.author)+' · '+E(r.year||'Sin año')+'</p><footer><a class="st-btn st-btn--outline" href="'+E(S.safeUrl(r.url))+'" target="_blank" rel="noopener noreferrer">Ver libro ↗</a>'+(eligible?btn('Guardar','save-book:'+i,true):'')+'</footer></article>').join('')+'</div>';
}
let bookSeq=0;
async function loadBooks(q){
 q=String(q||'').trim();if(q.length<2){toast('Escribe al menos dos caracteres.',true);return;}
 const attempt=++bookSeq;bookLoading=true;bookQuery=q;bookError='';booksCache=[];refresh();
 try{const results=await findBooks(q);if(attempt!==bookSeq)return;booksCache=results.filter(r=>S.safeUrl(r.url));}catch(e){if(attempt!==bookSeq)return;bookError=e.message;}finally{if(attempt===bookSeq){bookLoading=false;refresh();}}
}
function wireBookSearch(){
 $('#book-search')?.addEventListener('submit',e=>{e.preventDefault();loadBooks(formData(e.currentTarget).q);});
 $$('[data-book-cover]').forEach(img=>img.addEventListener('error',()=>{img.outerHTML=art('library','v-book-art');},{once:true}));
}
function libraryPage(){
 const d=G(),u=U(),gs=S.mine(d,u.id),active=gs.filter(g=>!g.archived);
 const all=d.materials.filter(m=>gs.some(g=>g.id===m.groupId));const filtered=all.filter(m=>normalize([m.title,m.type,groupName(d,m.groupId)].join(' ')).includes(normalize(filters.material||''))).sort((a,b)=>b.created.localeCompare(a.created));
 render(intro('Biblioteca de recursos','Descubre libros y reúne los materiales compartidos por tus grupos.',link('Mis grupos','mis-grupos'))+
 '<div class="v-resource-banner"><div><span class="v-overline">OPEN LIBRARY · API REST</span><h2>Encuentra tu próxima lectura</h2><p>Busca referencias académicas y guárdalas en un grupo de estudio.</p></div>'+art('library','')+'</div>'+
 panel('Buscar libros','<form class="live-toolbar" id="book-search">'+field('q','Título, autor o tema','search',bookQuery,'required minlength="2" maxlength="120" placeholder="Ej. Algoritmos y estructuras de datos"')+'<button type="submit" class="st-btn st-btn--red">'+icon('search')+' Buscar libros</button></form><div id="book-results" aria-live="polite">'+bookCards(active.length>0)+'</div>'+(active.length?'':'<p class="v-muted">Debes participar en un grupo activo para guardar libros.</p>'+link('Explorar grupos','explorar')))+
 panel('Materiales de mis grupos','<form id="library-filter" class="live-toolbar">'+field('material','Buscar materiales','search',filters.material||'','placeholder="Título, tipo o grupo"')+'</form><div id="library-materials">'+(filtered.map(m=>listRow(m.title,h(groupName(d,m.groupId)+' · '+m.type)+(m.type==='Apunte'?h(m.content):(S.safeUrl(m.content)?'<a class="st-link" href="'+E(S.safeUrl(m.content))+'" target="_blank" rel="noopener noreferrer">Abrir recurso ↗</a>':h('Enlace no disponible.'))),link('Ver en grupo','materiales-de-mi-grupo',{id:m.groupId}))).join('')||empty('No tienes materiales que coincidan.'))+'</div>'));
 wireBookSearch();$('#library-filter').addEventListener('submit',e=>{e.preventDefault();filters.material=formData(e.currentTarget).material;refresh();});$('#library-filter').addEventListener('input',e=>{filters.material=formData(e.currentTarget).material;const q=normalize(filters.material),rows=all.filter(m=>normalize([m.title,m.type,groupName(d,m.groupId)].join(' ')).includes(q));$('#library-materials').innerHTML=rows.map(m=>listRow(m.title,h(groupName(d,m.groupId)+' · '+m.type)+(m.type==='Apunte'?h(m.content):(S.safeUrl(m.content)?'<a class="st-link" href="'+E(S.safeUrl(m.content))+'" target="_blank" rel="noopener noreferrer">Abrir recurso ↗</a>':h('Enlace no disponible.'))),link('Ver en grupo','materiales-de-mi-grupo',{id:m.groupId}))).join('')||empty('No tienes materiales que coincidan.');});
}
function assistantPage(){
 render(intro('Asistente Study','Tu compañero académico: consulta grupos, sesiones y tareas, busca recursos y organiza tu semana.')+
 '<div class="v-group-columns v-agent-layout"><div id="agent-slot"></div><aside><section class="st-panel live-panel">'+art('agent','v-cover')+'<h2 class="v-spacing-top">¿Qué puede hacer Study?</h2><p>Consulta información de tu aplicación y prepara acciones que tú decides confirmar.</p><ul class="v-clean-list"><li>'+icon('groups')+' Recomendar grupos</li><li>'+icon('calendar')+' Consultar sesiones</li><li>'+icon('tasks')+' Organizar tareas</li><li>'+icon('book')+' Buscar libros</li><li>'+icon('spark')+' Generar planes con Gemini</li></ul></section><div class="v-mini-tip"><h3>Privacidad y control</h3><p>Las acciones de escritura siempre requieren confirmación. Si Gemini no está configurado, Study puede realizar consultas locales sin IA generativa.</p></div></aside></div>');
}
const pages={dashboard,solicitudes:requestsPage,biblioteca:libraryPage,asistente:assistantPage,'actividades-de-mi-grupo':groupActivities,'integrantes-de-mi-grupo':groupMembers,explorar:explore,'mis-grupos':myGroups,'grupo-creado':created,'grupo-en-explorar':publicDetail,solicitud:publicDetail,'confirmacion-de-solicitud':publicDetail,'mi-grupo':groupPage,'gestion-de-mi-grupo':manage,'materiales-de-mi-grupo':materials,'sesion-de-estudio-de-mi-grupo':sessions,calendario:calendar,'mis-tareas':tasks,progreso:progressPage,notificaciones:notifications,configuracion:settings};
function after(message='Cambios guardados.'){toast(message);document.dispatchEvent(new Event('studytime:change'));}
function confirmAction(title,copy,fn){dialog(title,h(copy),()=>{fn();},'Confirmar');}
function sessionForm(v={}){return field('title','Nombre de la sesión','text',v.title,'required')+area('description','Agenda o descripción',v.description)+field('date','Fecha','date',v.date||day(1),'required min="'+day()+'"')+field('start','Hora de inicio','time',v.start||'16:00','required')+field('end','Hora de fin','time',v.end||'17:30','required')+select('modality','Modalidad',modeOptions,v.modality||'hibrido')+field('location','Ubicación (si corresponde)','text',v.location)+field('link','Enlace de reunión (opcional)','url',v.link);}
function taskForm(v={}){return field('title','Nombre de la actividad','text',v.title,'required')+area('description','Descripción',v.description)+field('due','Fecha de entrega','date',v.due||day(1),'required');}
async function action(a){
 const [cmd,x,y]=a.split(':'),d=G();
 switch(cmd){
 case 'clear-explore':filters={q:'',scope:'all',modality:''};return refresh();
 case 'request-tab':filters.type=x;filters.state='';return refresh();
 case 'book-retry':return loadBooks(bookQuery);
 case 'save-book':{
 const r=booksCache[Number(x)];if(!r||!S.safeUrl(r.url))throw Error('Libro no disponible.');
 const gs=S.active(d,U().id);if(!gs.length)throw Error('Necesitas pertenecer a un grupo activo.');
 const found=page==='materiales-de-mi-grupo'?gs.find(g=>g.id===id()):null;
 return dialog('Guardar libro en un grupo',h(r.title)+select('gid','Grupo de destino',gs.map(g=>[g.id,g.name]),found?.id||gs[0].id),v=>{S.addMaterial(v.gid,{title:r.title,type:'Página web',content:r.url});after('Libro guardado en tus materiales.');},'Guardar libro');
 }
 case 'copy-group':{
 const g=S.group(d,x);try{await navigator.clipboard.writeText(g.id);toast('ID copiado al portapapeles.');}catch{return dialog('ID del grupo',field('id','Selecciona y copia el ID','text',g.id,'readonly'),()=>{},'Cerrar');}return;
 }
 case 'session-new-global':{
 const gs=S.active(d,U().id);if(!gs.length)throw Error('Únete a un grupo activo primero.');
 return dialog('Programar o proponer sesión',select('gid','Grupo',gs.map(g=>[g.id,g.name]),gs[0].id)+sessionForm({modality:gs[0].modality}),v=>{S.createSession(v.gid,v);after('Sesión registrada.');});
 }
 case 'task-new-global':{
 const gs=S.active(d,U().id).filter(g=>isOwner(d,g));if(!gs.length)throw Error('Solo los organizadores pueden crear actividades.');
 return dialog('Nueva actividad',select('gid','Grupo',gs.map(g=>[g.id,g.name]),gs[0].id)+taskForm(),v=>{S.createTask(v.gid,v);after('Actividad creada.');});
 }

 case 'cancel-request':return confirmAction('Cancelar solicitud','Se cancelará tu solicitud de ingreso.',()=>{S.cancelRequest(x);after('Solicitud cancelada.');});
 case 'request-accept':case 'request-reject':return confirmAction(cmd==='request-accept'?'Aceptar solicitud':'Rechazar solicitud','Se notificará a la persona solicitante.',()=>{S.decideRequest(x,cmd==='request-accept');after();});
 case 'leave':return confirmAction('Abandonar grupo','Perderás acceso a sus sesiones y materiales.',()=>{S.memberAction(x,U().id,'leave');go('mis-grupos');});
 case 'remove-member':case 'transfer':return confirmAction(cmd==='transfer'?'Transferir organización':'Retirar integrante',cmd==='transfer'?'Pasarás a ser participante del grupo.':'El integrante perderá acceso al grupo.',()=>{S.memberAction(x,y,cmd==='transfer'?'transfer':'remove');if(cmd==='transfer')go('mi-grupo',{id:x});else after();});
 case 'archive':return confirmAction('Cambiar estado','El historial se conservará.',()=>{S.setArchived(x,!S.group(d,x).archived);after();});
 case 'delete-group':return confirmAction('Eliminar permanentemente','Se eliminarán el grupo, sus integrantes, sesiones, actividades y materiales. No se puede deshacer.',()=>{S.deleteGroup(x);go('mis-grupos');});
 case 'group-edit':{const g=S.group(d,x);return dialog('Editar grupo',field('name','Nombre','text',g.name,'required')+field('course','Curso','text',g.course,'required')+field('topic','Tema','text',g.topic,'required')+area('description','Descripción',g.description,'required')+field('objective','Objetivo','text',g.objective)+select('modality','Modalidad',modeOptions,g.modality)+field('capacity','Capacidad','number',g.capacity,'required min="'+S.memberCount(d,g.id)+'" max="50"'),v=>{S.editGroup(x,v);after();});}
 case 'session-new':return dialog('Programar o proponer sesión',sessionForm({modality:S.group(d,x).modality}),v=>{S.createSession(x,v);after('Sesión registrada.');});
 case 'session-edit':return dialog('Editar sesión',sessionForm(d.sessions.find(s=>s.id===x)),v=>{S.changeSession(x,'edit',v);after();});
 case 'session-status':return confirmAction('Cambiar estado de sesión','La sesión quedará '+y+'.',()=>{S.changeSession(x,y);after();});
 case 'attend':S.attend(x,y);return after('Asistencia actualizada.');
 case 'task-new':return dialog('Nueva actividad',taskForm(),v=>{S.createTask(x,v);after();});
 case 'task-edit':return dialog('Editar actividad',taskForm(d.tasks.find(t=>t.id===x)),v=>{S.taskAction(x,'edit',v);after();});
 case 'task':if(x==='delete')return confirmAction('Eliminar actividad','Esta actividad se quitará del grupo.',()=>{S.taskAction(y,x);after();});S.taskAction(y,x);return after();
 case 'material-new':return dialog('Compartir material',field('title','Título','text','','required')+select('type','Tipo',['Apunte','Documento','Presentación','Vídeo','Google Drive','Página web'].map(x=>[x,x]),'Apunte')+area('content','Contenido del apunte o enlace HTTPS','','required maxlength="4000"'),v=>{S.addMaterial(x,v);after();});
 case 'material-delete':return confirmAction('Eliminar material','Se quitará la referencia del grupo.',()=>{S.removeMaterial(x);after();});
 case 'topic-new':return dialog('Añadir tema',field('name','Nombre del tema','text','','required'),v=>{S.topicAction(x,-1,v.name);after();});
 case 'topic':S.topicAction(x,Number(y));return after();
 case 'calendar':if(x==='today'){month=new Date();month.setDate(1);}else month.setMonth(month.getMonth()+(x==='next'?1:-1));return refresh();
 case 'read':S.readNotification(x==='all'?null:x);return after('Estado de lectura actualizado.');
 case 'notifications':filters.unread=x==='unread';return refresh();
 case 'timer':if(x==='start'&&timerStart===null){timerStart=Date.now();clearInterval(interval);interval=setInterval(updateTimer,1000);}else if(x==='pause'&&timerStart!==null){elapsed+=Date.now()-timerStart;timerStart=null;clearInterval(interval);}else if(x==='reset'){elapsed=0;timerStart=null;clearInterval(interval);}return updateTimer();
 default:throw Error('Acción no disponible.');
 }
}

export const supportedPages=Object.keys(pages);
