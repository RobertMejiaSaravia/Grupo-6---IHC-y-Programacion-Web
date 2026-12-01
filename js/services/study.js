import {db,transact,uid,mustUser} from '../core/storage.js';
import {day} from '../data/seed.js';
export const clean=(s,max=250)=>String(s??'').trim().slice(0,max);
const req=(v,msg)=>{if(!v)throw Error(msg);return v;};
export const safeUrl=v=>{try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)?u.href:'';}catch{return '';}};
export const role=(d,gid,userId)=>d.members.find(m=>m.groupId===gid&&m.userId===userId)?.role;
export const group=(d,id)=>req(d.groups.find(g=>g.id===id),'No se encontró el grupo.');
export const memberCount=(d,id)=>d.members.filter(m=>m.groupId===id).length;
export const mine=(d,id)=>d.groups.filter(g=>role(d,g.id,id));
export const active=(d,id)=>mine(d,id).filter(g=>!g.archived);
export const progress=g=>g.topics.length?Math.round(100*g.topics.filter(t=>t.done).length/g.topics.length):0;
export const upcoming=(d,id)=>d.sessions.filter(s=>s.status==='programada'&&s.date>=day()&&active(d,id).some(g=>g.id===s.groupId)).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));
export const myTasks=(d,id)=>d.tasks.filter(t=>active(d,id).some(g=>g.id===t.groupId));
export function searchGroups(d,userId,q='',modality=''){
 q=clean(q).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
 return d.groups.filter(g=>!g.archived&&!role(d,g.id,userId)&&(!modality||g.modality===modality)&&[g.id,g.name,g.course,g.topic].join(' ').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().includes(q));
}
function check(d,gid,u,owner=false,write=true){
 const g=group(d,gid),r=role(d,gid,u.id);
 req(r,'Solo los integrantes pueden acceder a este grupo.');
 if(owner)req(r==='organizador','Solo el organizador puede realizar esta acción.');
 if(write)req(!g.archived,'El grupo está archivado.');
 return g;
}
export function notify(d,userId,gid,title,message){
 d.notifications.unshift({id:uid('n'),userId,groupId:gid,title,message,read:false,created:new Date().toISOString()});
}
function notifyMembers(d,gid,except,title,msg){d.members.filter(m=>m.groupId===gid&&m.userId!==except).forEach(m=>notify(d,m.userId,gid,title,msg));}
function details(v){
 const name=req(clean(v.name),'Indica el nombre.'),course=req(clean(v.course),'Indica el curso.'),topic=req(clean(v.topic),'Indica el tema.'),description=req(clean(v.description,1500),'Indica una descripción.');
 const modality=req(['presencial','virtual','hibrido'].includes(v.modality)&&v.modality,'Modalidad inválida.');
 const capacity=Number(v.capacity);req(Number.isInteger(capacity)&&capacity>=2&&capacity<=50,'El cupo debe estar entre 2 y 50.');
 return {name,course,topic,description,objective:clean(v.objective)||topic,modality,capacity};
}
const validDate=v=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v+'T12:00:00Z').toISOString().slice(0,10)===v;
function sessionFields(v){
 const title=req(clean(v.title),'Indica el título de la sesión.'),date=clean(v.date),start=clean(v.start),end=clean(v.end);
 req(validDate(date)&&date>=day(),'Selecciona una fecha válida desde hoy.');
 req(/^([01]\d|2[0-3]):[0-5]\d$/.test(start)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(end)&&end>start,'La hora final debe ser posterior al inicio.');
 const modality=req(['presencial','virtual','hibrido'].includes(v.modality)&&v.modality,'Modalidad inválida.');
 const location=clean(v.location),link=safeUrl(v.link);
 if(modality!=='virtual')req(location,'Indica el lugar de encuentro.');
 if(v.link)req(link,'Introduce un enlace HTTP o HTTPS válido.');
 return {title,date,start,end,modality,location,link,description:clean(v.description,1200)};
}
export function createGroup(v,firstSession){
 const u=mustUser(),fields=details(v),sf=sessionFields(firstSession);
 return transact(d=>{const gid=uid('GRP'),g={id:gid,...fields,owner:u.id,archived:false,created:day(),topics:[{name:fields.topic,done:false}]};d.groups.push(g);d.members.push({groupId:gid,userId:u.id,role:'organizador'});
 d.sessions.push({id:uid('s'),groupId:gid,...sf,status:'programada',author:u.id,attendance:{}});
 if(clean(v.material))d.materials.push({id:uid('m'),groupId:gid,title:'Material inicial',type:'Apunte',content:clean(v.material,2000),author:u.id,created:day()});return g;});
}
export function editGroup(gid,v){const u=mustUser();return transact(d=>{const g=check(d,gid,u,true);const f=details(v);req(f.capacity>=memberCount(d,gid),'El cupo no puede ser menor a los integrantes actuales.');Object.assign(g,f);return g;});}
export function requestJoin(gid,message=''){const u=mustUser();return transact(d=>{const g=group(d,gid);req(!g.archived&&!role(d,gid,u.id),'No puedes solicitar el ingreso.');req(memberCount(d,gid)<g.capacity,'El grupo está completo.');req(!d.requests.some(r=>r.groupId===gid&&r.userId===u.id&&r.status==='pendiente'),'Ya tienes una solicitud pendiente.');
 const r={id:uid('r'),groupId:gid,userId:u.id,status:'pendiente',message:clean(message,500)};d.requests.push(r);notify(d,g.owner,gid,'Nueva solicitud',u.name+' quiere unirse a '+g.name+'.');return r;});}
export function cancelRequest(id){const u=mustUser();transact(d=>{const r=req(d.requests.find(r=>r.id===id&&r.userId===u.id&&r.status==='pendiente'),'Solicitud no disponible.');r.status='cancelada';});}
export function decideRequest(id,accept){const u=mustUser();transact(d=>{const r=req(d.requests.find(r=>r.id===id&&r.status==='pendiente'),'Solicitud no disponible.');const g=check(d,r.groupId,u,true);if(accept){req(memberCount(d,g.id)<g.capacity,'El grupo está completo.');req(!role(d,g.id,r.userId),'Ya pertenece al grupo.');d.members.push({groupId:g.id,userId:r.userId,role:'participante'});}r.status=accept?'aceptada':'rechazada';notify(d,r.userId,g.id,'Solicitud '+r.status,'Tu solicitud a '+g.name+' fue '+r.status+'.');});}
export function memberAction(gid,target,action){const u=mustUser();transact(d=>{const g=check(d,gid,u,action!=='leave',false),m=req(d.members.find(m=>m.groupId===gid&&m.userId===target),'No es integrante.');
 if(action==='transfer'){req(!g.archived&&m.role==='participante','No se puede transferir.');d.members.find(m=>m.groupId===gid&&m.userId===u.id).role='participante';m.role='organizador';g.owner=target;notify(d,target,gid,'Eres organizador',g.name);return;}
 req(action==='leave'?target===u.id&&m.role!=='organizador':m.role!=='organizador','Transfiere la organización antes de salir.');d.members=d.members.filter(x=>x!==m);if(action!=='leave')notify(d,target,gid,'Integración finalizada','Ya no perteneces a '+g.name+'.');});}
export function setArchived(gid,archived){const u=mustUser();transact(d=>{const g=check(d,gid,u,true,false);g.archived=archived;notifyMembers(d,gid,u.id,archived?'Grupo archivado':'Grupo reactivado',g.name);});}
export function deleteGroup(gid){const u=mustUser();transact(d=>{check(d,gid,u,true,false);d.groups=d.groups.filter(g=>g.id!==gid);for(const key of ['members','sessions','tasks','materials','requests','notifications','messages'])d[key]=d[key].filter(x=>x.groupId!==gid);});}
export function createSession(gid,v){const u=mustUser(),f=sessionFields(v);return transact(d=>{const g=check(d,gid,u),s={id:uid('s'),groupId:gid,...f,status:g.owner===u.id?'programada':'pendiente',author:u.id,attendance:{}};d.sessions.push(s);notifyMembers(d,gid,u.id,'Nueva sesión',s.title+' · '+s.status);return s;});}
export function changeSession(id,action,v){const u=mustUser();transact(d=>{const s=req(d.sessions.find(s=>s.id===id),'Sesión no encontrada.');check(d,s.groupId,u,true);if(action==='edit'){req(['pendiente','programada'].includes(s.status),'Esta sesión ya terminó.');Object.assign(s,sessionFields(v));}else{req((s.status==='pendiente'&&['programada','rechazada'].includes(action))||(s.status==='programada'&&['completada','cancelada'].includes(action)),'Cambio de estado inválido.');s.status=action;}notifyMembers(d,s.groupId,u.id,'Sesión actualizada',s.title+' · '+s.status);});}
export function attend(id,value){const u=mustUser();transact(d=>{const s=req(d.sessions.find(s=>s.id===id),'Sesión no encontrada.');check(d,s.groupId,u);req(s.status==='programada'&&new Date(s.date+'T'+s.start)>new Date(),'Ya no puedes cambiar la asistencia.');req(['voy','no voy','sin respuesta'].includes(value),'Respuesta inválida.');s.attendance[u.id]=value;});}
export function createTask(gid,v){const u=mustUser();return transact(d=>{check(d,gid,u,true);const title=req(clean(v.title),'Indica el título.');const due=clean(v.due);req(validDate(due)&&due>=day(),'Indica una fecha válida.');const t={id:uid('t'),groupId:gid,title,description:clean(v.description,1000),due,done:false};d.tasks.push(t);notifyMembers(d,gid,u.id,'Nueva actividad',title);return t;});}
export function taskAction(id,action,v){const u=mustUser();transact(d=>{const t=req(d.tasks.find(t=>t.id===id),'Tarea no encontrada.');check(d,t.groupId,u,action!=='done');if(action==='delete')d.tasks=d.tasks.filter(x=>x!==t);else if(action==='edit'){t.title=req(clean(v.title),'Indica el título.');t.description=clean(v.description,1000);t.due=req(validDate(v.due)&&v.due,'Fecha inválida.');}else if(action==='done')t.done=true;else if(action==='reopen')t.done=false;else throw Error('Acción inválida.');});}
export function addMaterial(gid,v){const u=mustUser();return transact(d=>{check(d,gid,u);const title=req(clean(v.title),'Indica el título.'),type=req(['Apunte','Documento','Presentación','Vídeo','Google Drive','Página web'].includes(v.type)&&v.type,'Tipo inválido.'),content=type==='Apunte'?clean(v.content,4000):safeUrl(v.content);req(content,'Introduce un apunte o enlace HTTP/HTTPS válido.');req(!d.materials.some(m=>m.groupId===gid&&m.content===content&&m.type===type),'Este material ya está guardado en el grupo.');const m={id:uid('m'),groupId:gid,title,type,content,author:u.id,created:day()};d.materials.push(m);notifyMembers(d,gid,u.id,'Nuevo material',title);return m;});}
export function removeMaterial(id){const u=mustUser();transact(d=>{const m=req(d.materials.find(x=>x.id===id),'Material no encontrado.');const g=check(d,m.groupId,u);req(g.owner===u.id||m.author===u.id,'No puedes eliminar este material.');d.materials=d.materials.filter(x=>x!==m);});}
export function topicAction(gid,index,name){const u=mustUser();transact(d=>{const g=check(d,gid,u,true);if(index===-1)g.topics.push({name:req(clean(name),'Indica un tema.'),done:false});else{const t=req(g.topics[index],'Tema no encontrado.');t.done=!t.done;}});}
export function sendMessage(gid,sid,text){const u=mustUser();transact(d=>{check(d,gid,u);req(d.sessions.some(s=>s.id===sid&&s.groupId===gid&&s.status==='programada'),'Sesión no disponible.');d.messages.push({id:uid('msg'),groupId:gid,sessionId:sid,author:u.id,text:req(clean(text,1000),'Escribe un mensaje.'),created:new Date().toISOString()});});}
export function readNotification(id){const u=mustUser();transact(d=>d.notifications.filter(n=>n.userId===u.id&&(!id||n.id===id)).forEach(n=>n.read=true));}
export function updateProfile(v){const u=mustUser();transact(d=>{Object.assign(d.users.find(x=>x.id===u.id),{name:req(clean(v.name),'Indica tu nombre.'),about:clean(v.about,300),university:clean(v.university),career:clean(v.career),semester:clean(v.semester)});});}
