import test,{beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {db,login,logout,current,KEY} from '../js/core/storage.js';
import * as S from '../js/services/study.js';
import {signIn,signUp} from '../js/services/auth.js';
import {day} from '../js/data/seed.js';
function store(){const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),clear:()=>map.clear()};}
beforeEach(()=>{globalThis.localStorage=store();globalThis.sessionStorage=store();db();});
const fields={name:'Grupo de pruebas',course:'Algoritmos',topic:'Grafos',description:'Resolver ejercicios',objective:'Aprender',modality:'virtual',capacity:3};
const session={title:'Sesión de grafos',description:'Estudiar Prim',date:day(1),start:'10:00',end:'11:00',modality:'virtual',location:'',link:''};
test('seed idempotente: diez grupos, diez usuarios y cupos coherentes',()=>{
 assert.equal(db().groups.length,10);assert.equal(db().users.length,10);
 for(const g of db().groups){assert.ok(S.memberCount(db(),g.id)<=g.capacity);assert.equal(S.role(db(),g.id,g.owner),'organizador');}
 login('u1');const g=S.createGroup(fields,session);assert.equal(db().groups.length,11);assert.ok(db().groups.some(x=>x.id===g.id));
});
test('registro, validación, contraseña no guardada en texto plano y login',async()=>{
 await assert.rejects(signUp('Nuevo','nuevo@demo.pe','abc','abc'),/13/);
 await assert.rejects(signUp('Nuevo','nuevo@demo.pe','PruebaSegura123','diferente'),/coinciden/);
 const u=await signUp('Nuevo Estudiante','nuevo@demo.pe','PruebaSegura123','PruebaSegura123');
 assert.equal(current().id,u.id);assert.equal(S.mine(db(),u.id).length,0);
 assert.ok(!localStorage.getItem(KEY).includes('PruebaSegura123'));
 await assert.rejects(signUp('Duplicado','nuevo@demo.pe','PruebaSegura123','PruebaSegura123'),/registrado/);
 logout();await assert.rejects(signIn('nuevo@demo.pe','mal'),/incorrectos/);await signIn('nuevo@demo.pe','PruebaSegura123',true);assert.equal(current().id,u.id);
});
test('creación y validación de fechas y horario, organizador y primera sesión',()=>{
 login('u1');assert.throws(()=>S.createGroup(fields,{...session,end:'09:00'}),/posterior/);assert.throws(()=>S.createGroup({...fields,capacity:1},session),/cupo/);
 const g=S.createGroup(fields,session);assert.equal(S.role(db(),g.id,'u1'),'organizador');assert.equal(db().sessions.find(s=>s.groupId===g.id).status,'programada');assert.ok(S.upcoming(db(),'u1').some(s=>s.groupId===g.id));
});
test('solicitud, duplicados, rechazo de permisos y aceptación',()=>{
 login('u1');const g=S.createGroup(fields,session);login('u10');
 const r=S.requestJoin(g.id,'Interés académico');assert.throws(()=>S.requestJoin(g.id),/pendiente/);
 assert.throws(()=>S.decideRequest(r.id,true),/integrantes/);assert.throws(()=>S.createTask(g.id,{title:'Tarea',due:day(1)}),/integrantes/);
 login('u1');S.decideRequest(r.id,true);assert.equal(S.role(db(),g.id,'u10'),'participante');assert.equal(db().requests.find(x=>x.id===r.id).status,'aceptada');assert.ok(db().notifications.some(n=>n.userId==='u10'&&n.groupId===g.id));
 login('u10');assert.throws(()=>S.editGroup(g.id,fields),/organizador/);
});
test('capacidad se vuelve a comprobar al aceptar, transferencia y abandono',()=>{
 login('u1');const g=S.createGroup({...fields,capacity:2},session);login('u9');const r1=S.requestJoin(g.id);login('u10');const r2=S.requestJoin(g.id);login('u1');
 S.decideRequest(r1.id,true);assert.throws(()=>S.decideRequest(r2.id,true),/completo/);assert.throws(()=>S.memberAction(g.id,'u1','leave'),/Transfiere/);
 S.memberAction(g.id,'u9','transfer');assert.equal(S.role(db(),g.id,'u9'),'organizador');assert.equal(S.group(db(),g.id).owner,'u9');S.memberAction(g.id,'u1','leave');assert.equal(S.role(db(),g.id,'u1'),undefined);
});
test('propuestas de sesión, asistencia, actividad colaborativa y archivo',()=>{
 login('u1');const g=S.createGroup(fields,session);login('u10');const r=S.requestJoin(g.id);login('u1');S.decideRequest(r.id,true);
 const t=S.createTask(g.id,{title:'Aplicar Dijkstra',due:day(1)});login('u10');const s=S.createSession(g.id,{...session,title:'Propuesta'});
 assert.equal(s.status,'pendiente');assert.throws(()=>S.changeSession(s.id,'programada'),/organizador/);S.taskAction(t.id,'done');assert.equal(db().tasks.find(x=>x.id===t.id).done,true);
 login('u1');S.changeSession(s.id,'programada');S.taskAction(t.id,'reopen');login('u10');S.attend(s.id,'voy');S.sendMessage(g.id,s.id,'Hola');
 assert.equal(db().sessions.find(x=>x.id===s.id).attendance.u10,'voy');assert.ok(db().messages.some(m=>m.sessionId===s.id));
 login('u1');S.setArchived(g.id,true);assert.throws(()=>S.createTask(g.id,{title:'X',due:day(1)}),/archivado/);S.setArchived(g.id,false);S.deleteGroup(g.id);for(const k of ['groups','members','sessions','requests','tasks','materials','messages'])assert.ok(!db()[k].some(x=>x.id===g.id||x.groupId===g.id));
});
test('materiales seguros, perfil, notificaciones y filtros',()=>{
 login('u1');const g=S.createGroup(fields,session);assert.throws(()=>S.addMaterial(g.id,{title:'X',type:'Página web',content:'javascript:alert(1)'}),/válido/);
 const m=S.addMaterial(g.id,{title:'Libro',type:'Página web',content:'https://openlibrary.org/works/OL123W'});assert.equal(db().materials.find(x=>x.id===m.id).title,'Libro');S.removeMaterial(m.id);S.updateProfile({name:'Alex Modificado',career:'Computación'});assert.equal(current().name,'Alex Modificado');
 S.readNotification();assert.ok(db().notifications.filter(n=>n.userId==='u1').every(n=>n.read));assert.ok(S.searchGroups(db(),'u10','algoritmos').some(x=>x.id===g.id));
});
