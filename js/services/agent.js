import {db,current} from '../core/storage.js';
import * as S from './study.js';
import {findBooks} from './books.js';
import {day} from '../data/seed.js';
import {$,btn,esc,toast,run} from '../core/ui.js';
const summary=(d,g)=>({id:g.id,nombre:g.name,curso:g.course,tema:g.topic,modalidad:g.modality,cupo_disponible:g.capacity-S.memberCount(d,g.id)});
const check=(cond,msg)=>{if(!cond)throw Error(msg);};
export function localTools(name,args={},propose){
 const d=db(),u=current();if(!u)throw Error('Inicia sesión primero.');
 switch(name){
 case 'buscar_grupos':return S.searchGroups(d,u.id,args.consulta,args.modalidad).filter(g=>S.memberCount(d,g.id)<g.capacity&&!d.requests.some(r=>r.groupId===g.id&&r.userId===u.id&&r.status==='pendiente')).slice(0,10).map(g=>summary(d,g));
 case 'mis_grupos':return S.mine(d,u.id).map(g=>({...summary(d,g),rol:S.role(d,g.id,u.id),avance:S.progress(g),archivado:g.archived}));
 case 'mis_sesiones':return S.upcoming(d,u.id).slice(0,12).map(s=>({id:s.id,grupo:d.groups.find(g=>g.id===s.groupId)?.name,titulo:s.title,fecha:s.date,inicio:s.start,fin:s.end,modalidad:s.modality}));
 case 'mis_tareas':return S.myTasks(d,u.id).filter(t=>!t.done).slice(0,15).map(t=>({id:t.id,titulo:t.title,grupo:d.groups.find(g=>g.id===t.groupId)?.name,fecha:t.due}));
 case 'buscar_libros':return findBooks(args.consulta);
 case 'proponer_solicitud':{
 const g=S.group(d,args.grupo_id);check(!g.archived&&!S.role(d,g.id,u.id)&&S.memberCount(d,g.id)<g.capacity,'No hay cupos o ya perteneces al grupo.');check(!d.requests.some(r=>r.groupId===g.id&&r.userId===u.id&&r.status==='pendiente'),'Ya tienes una solicitud pendiente.');
 return propose('Enviar solicitud a '+g.name,'Motivo: '+S.clean(args.mensaje||'Quiero participar.',500),()=>S.requestJoin(g.id,args.mensaje));}
 case 'proponer_actividad':{
 const g=S.group(d,args.grupo_id);check(!g.archived&&S.role(d,g.id,u.id)==='organizador','Solo puedes crear actividades en grupos que organizas.');
 check(S.clean(args.titulo)&&/^\d{4}-\d{2}-\d{2}$/.test(args.fecha)&&args.fecha>=day(),'Falta un título o fecha válida.');
 return propose('Crear actividad en '+g.name,args.titulo+' · Vence '+args.fecha+' · '+S.clean(args.descripcion,500),()=>S.createTask(g.id,{title:args.titulo,due:args.fecha,description:args.descripcion}));}
 case 'proponer_sesion':{
 const g=S.group(d,args.grupo_id);check(!g.archived&&S.role(d,g.id,u.id),'No perteneces a un grupo activo.');
 check(S.clean(args.titulo)&&/^\d{4}-\d{2}-\d{2}$/.test(args.fecha)&&args.fecha>=day()&&/^\d{2}:\d{2}$/.test(args.inicio)&&/^\d{2}:\d{2}$/.test(args.fin)&&args.fin>args.inicio&&['virtual','hibrido','presencial'].includes(args.modalidad),'Faltan datos válidos de la sesión.');
 return propose(S.role(d,g.id,u.id)==='organizador'?'Programar sesión en '+g.name:'Proponer sesión en '+g.name,args.titulo+' · '+args.fecha+' · '+args.inicio+'–'+args.fin+' · '+args.modalidad+' · '+S.clean(args.ubicacion)+' · '+S.clean(args.enlace)+' · '+S.clean(args.descripcion),()=>S.createSession(g.id,{title:args.titulo,description:args.descripcion,date:args.fecha,start:args.inicio,end:args.fin,modality:args.modalidad,location:args.ubicacion,link:args.enlace}));}
 case 'proponer_completar_tarea':{
 const t=S.myTasks(d,u.id).find(t=>t.id===args.tarea_id&&!t.done);check(t,'Tarea pendiente no encontrada.');
 return propose('Marcar actividad como resuelta',t.title,()=>S.taskAction(t.id,'done'));}
 default:throw Error('Herramienta no permitida.');
 }
}
export function fallback(query){
 const q=query.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
 const list=(xs,fmt,none)=>xs.length?xs.map(x=>'• '+fmt(x)).join('\n'):none;
 const prefix='Modo local (sin IA generativa):\n';
 if(/plan|organiza|semana/.test(q)){
 const tasks=localTools('mis_tareas').slice().sort((a,b)=>a.fecha.localeCompare(b.fecha)),sessions=localTools('mis_sesiones');
 return prefix+'Plan sugerido según tus datos:\n'+list(tasks.slice(0,5),x=>'Prioriza '+x.titulo+' antes del '+x.fecha+' (grupo '+x.grupo+')','No hay entregas pendientes.')+'\n\nSesiones:\n'+list(sessions.slice(0,5),x=>x.fecha+' · '+x.inicio+' — '+x.titulo,'No hay sesiones próximas.')+'\n\nReserva bloques de 25–50 minutos para las tareas; deja descansos y tiempo para repasar.';
 }
 if(/tarea|actividad|pendiente/.test(q))return prefix+list(localTools('mis_tareas'),x=>x.titulo+' — '+x.grupo+' · '+x.fecha,'No tienes tareas pendientes.');
 if(/sesion|calendario|horario/.test(q))return prefix+list(localTools('mis_sesiones'),x=>x.titulo+' — '+x.fecha+' '+x.inicio+' · '+x.grupo,'No tienes próximas sesiones.');
 if(/mis grupos|mi grupo|progreso/.test(q))return prefix+list(localTools('mis_grupos'),x=>x.nombre+' — '+x.rol+' · '+x.avance+'%','Todavía no tienes grupos.');
 if(/grupo|recomienda|buscar|estudiar/.test(q)){
 let term=q.replace(/^.*?(?:grupos? (?:de|sobre|para)|estudiar)\s+/,'').replace(/[?¿!]/g,'').trim();if(term===q||term.length>80)term='';
 let xs=localTools('buscar_grupos',{consulta:term});if(!xs.length&&term)xs=localTools('buscar_grupos',{consulta:''});
 return prefix+list(xs,x=>x.nombre+' · '+x.curso+' · '+x.cupo_disponible+' cupos · '+x.id,'No hay grupos con cupo.');
 }
 return prefix+'Puedo consultar tus grupos, sesiones y tareas, o listar grupos disponibles. Para generar explicaciones, planes y usar herramientas mediante IA, configura GEMINI_API_KEY en Netlify.';
}
export async function localAnswer(query,propose){
 const q=query.trim(),norm=q.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
 const rawId=q.match(/\bGRP-[A-Z0-9-]+\b/i)?.[0];
 const id=rawId&&db().groups.find(g=>g.id.toLowerCase()===rawId.toLowerCase())?.id;
 if(/solicita|unirme|ingresar/.test(norm)&&id){
  localTools('proponer_solicitud',{grupo_id:id,mensaje:'Me interesa participar en este grupo.'},propose);return 'Revisa la solicitud propuesta. Confirma o cancela; todavía no se ha guardado.';
 }
 const pending=localTools('mis_tareas');
 if(/completa|resuel|marcar/.test(norm)){
  const tokens=norm.split(/[^a-z0-9-]+/);
  const task=pending.find(t=>tokens.includes(t.id.toLowerCase())||norm.includes(t.titulo.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'')));
  if(task){localTools('proponer_completar_tarea',{tarea_id:task.id},propose);return 'Revisa la actividad propuesta y confirma o cancela.';}
  return 'Indica el ID o título de una tarea pendiente.\n'+pending.map(t=>'• '+t.id+' · '+t.titulo).join('\n');
 }
 if(/libros?|lecturas?|biblioteca/.test(norm)){
  const term=q.replace(/^.*?\b(?:libros?|lecturas?)\s*(?:sobre|de|para)?\s*/i,'').replace(/[?¿!]/g,'').trim();
  if(!term||term===q)return 'Escribe “Buscar libros sobre algoritmos”, por ejemplo.';
  const books=await localTools('buscar_libros',{consulta:term});
  return books.length?'Resultados de Open Library:\n'+books.slice(0,5).map(b=>'• '+b.title+' — '+b.author+(b.year?' ('+b.year+')':'')).join('\n')+'\nAbre Biblioteca para consultar las fichas y guardar enlaces.':'No encontré libros para ese tema. Prueba otra búsqueda.';
 }
 return fallback(q);
}
async function ask(contents){
 const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents,date:day()}),signal:AbortSignal.timeout(26000)});
 const payload=await response.json().catch(()=>({}));if(!response.ok)throw Error(payload.error||'El servicio de IA no está disponible.');return payload;
}
export function mountAgent(inline=null){
 const toggle=document.createElement('button');toggle.className='live-agent-toggle';toggle.type='button';toggle.textContent='✦ Asistente Study';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','study-agent');
 const panel=document.createElement('section');panel.id='study-agent';panel.className='live-chat-panel'+(inline?' v-agent-inline':'');panel.hidden=!inline;panel.setAttribute('aria-label','Asistente Study');
 panel.innerHTML='<header class="live-agent-header"><div><h2>✦ Study · Asistente IA</h2><p>Tu compañero académico</p></div><button class="live-icon-button" type="button" data-agent-close aria-label="Cerrar asistente">×</button></header><div class="live-agent-status" role="status">Gemini · requiere configuración en Netlify</div><div class="live-agent-messages" role="log" aria-live="polite"></div><div class="live-agent-hints"><button type="button" class="st-btn st-btn--outline" data-hint="Recomiéndame grupos">Grupos</button><button type="button" class="st-btn st-btn--outline" data-hint="¿Qué sesiones tengo?">Sesiones</button><button type="button" class="st-btn st-btn--outline" data-hint="Muéstrame mis tareas">Tareas</button><button type="button" class="st-btn st-btn--outline" data-hint="Organiza mi plan de estudio de esta semana">Plan de estudio</button><button type="button" class="st-btn st-btn--outline" data-hint="Buscar libros sobre algoritmos">Libros</button></div><form class="live-agent-form"><input class="form-control" name="message" aria-label="Mensaje para Study" placeholder="Pregunta algo..." maxlength="1500" required><button type="button" class="live-icon-button" data-mic aria-label="Hablar al asistente">🎙</button><button class="st-btn st-btn--red" type="submit">Enviar</button></form><div class="live-agent-status">No compartas datos personales o contraseñas. Las consultas y resultados relevantes pueden enviarse a Gemini.</div>';
 if(inline)inline.append(panel);else document.body.append(toggle,panel);
 const log=$('.live-agent-messages',panel),status=$('.live-agent-status',panel),form=$('form',panel),input=$('input',form),send=$('button[type=submit]',form);
 let history=[],busy=false,pending=false,spoken=false;
 const line=(text,user=false)=>{const el=document.createElement('div');el.className='live-agent-message'+(user?' live-agent-message-user':'');el.textContent=text;log.append(el);log.scrollTop=log.scrollHeight;return el;};
 const welcome=()=>line('¡Hola! Soy Study. Puedo recomendar grupos, consultar tus sesiones y tareas, encontrar libros y ayudarte a planificar. ¿Qué te gustaría hacer?');welcome();
 function open(value){panel.hidden=!value;toggle.setAttribute('aria-expanded',String(value));if(value)input.focus();else toggle.focus();}
 const closeButton=$('[data-agent-close]',panel);
 if(inline){closeButton.textContent='↻';closeButton.setAttribute('aria-label','Nueva conversación');closeButton.title='Nueva conversación';closeButton.addEventListener('click',()=>{if(busy||pending){line('Termina o cancela la acción anterior antes de reiniciar.');return;}history=[];log.replaceChildren();welcome();status.textContent='Nueva conversación · Study';input.focus();});}
 else {toggle.addEventListener('click',()=>open(panel.hidden));closeButton.addEventListener('click',()=>open(false));panel.addEventListener('keydown',e=>{if(e.key==='Escape')open(false);});}
 function propose(title,description,callback){
 if(pending)throw Error('Ya hay una acción pendiente. Confirma o cancela primero.');
 const userId=current().id;pending=true;
 const el=line(title+'\n'+description+'\n¿Confirmas esta acción?');const row=document.createElement('div');row.className='live-actions';
 row.innerHTML='<button type="button" class="st-btn st-btn--red">Confirmar</button><button type="button" class="st-btn st-btn--outline">Cancelar</button>';el.append(row);
 const finish=(text)=>{pending=false;row.remove();line(text);history=[];};
 row.children[0].addEventListener('click',()=>{try{check(current()?.id===userId,'La sesión cambió.');callback();finish('Listo. Acción guardada en StudyTime.');document.dispatchEvent(new Event('studytime:change'));toast('Acción del asistente guardada.');}catch(e){finish('No se realizó la acción: '+e.message);}});
 row.children[1].addEventListener('click',()=>finish('Acción cancelada. No se guardaron cambios.'));
 return {estado:'pendiente_confirmacion',accion:title,detalle:description};
 }
 function speak(text){if(spoken&&'speechSynthesis'in window){const utter=new SpeechSynthesisUtterance(text);utter.lang='es-PE';speechSynthesis.cancel();speechSynthesis.speak(utter);}spoken=false;}
 async function submit(q){
 q=q.trim();if(!q||busy)return;if(pending){line('Confirma o cancela la acción pendiente antes de enviar otra consulta.');return;}
 busy=true;send.disabled=true;input.value='';line(q,true);status.textContent='Consultando…';
 if(history.length>22)history=[];
 history.push({role:'user',parts:[{text:q}]});
 try{
 let answer='';
 for(let i=0;i<5;i++){
 const data=await ask(history),content=data.content;
 history.push(content);status.textContent='IA activa · '+data.model;
 const calls=content.parts.filter(p=>p.functionCall).map(p=>p.functionCall);
 if(!calls.length){answer=content.parts.filter(p=>p.text&&!p.thought).map(p=>p.text).join('\n').trim();break;}
 const responses=[];
 for(const call of calls){let result;try{result=await localTools(call.name,call.args||{},propose);}catch(e){result={error:e.message};}responses.push({functionResponse:{name:call.name,response:{result},...(call.id?{id:call.id}:{})}});}
 history.push({role:'user',parts:responses});
 if(pending){answer='Revisa la acción propuesta y pulsa Confirmar o Cancelar. No se ha realizado ningún cambio.';history=[];break;}
 }
 if(!answer)answer='No pude completar la consulta. Prueba una instrucción más específica.';
 line(answer);speak(answer);
 }catch(e){history=[];status.textContent='Modo local · '+e.message;let answer;try{answer=pending?'Revisa la acción pendiente.':await localAnswer(q,propose);}catch(err){answer='No pude completar la acción local: '+err.message;}line(answer);speak(answer);}
 finally{busy=false;send.disabled=false;input.focus();}
 }
 form.addEventListener('submit',e=>{e.preventDefault();submit(input.value);});panel.querySelectorAll('[data-hint]').forEach(b=>b.addEventListener('click',()=>submit(b.dataset.hint)));
 const mic=$('[data-mic]',panel),Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Recognition){mic.disabled=true;mic.title='Reconocimiento de voz no disponible en este navegador.';}
 else {let recording=false;const recognition=new Recognition();recognition.lang='es-PE';recognition.interimResults=false;recognition.maxAlternatives=1;
 recognition.onstart=()=>{recording=true;mic.textContent='■';status.textContent='Escuchando…';};
 recognition.onend=()=>{recording=false;mic.textContent='🎙';};
 recognition.onerror=()=>{status.textContent='No se pudo usar el micrófono. Puedes escribir.';};
 recognition.onresult=e=>{spoken=true;submit(e.results[0][0].transcript);};
 mic.addEventListener('click',()=>{if(recording)recognition.stop();else try{window.speechSynthesis?.cancel();recognition.start();}catch{status.textContent='No se pudo iniciar el micrófono.';}});
 }
}
