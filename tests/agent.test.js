import test from 'node:test';
import assert from 'node:assert/strict';
import {db,login} from '../js/core/storage.js';
import {createGroup,role} from '../js/services/study.js';
import {day} from '../js/data/seed.js';
globalThis.location={search:''};
const {localTools,fallback}=await import('../js/services/agent.js');
const store=()=>{const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};};
test('agente: lectura limitada y modo local funcional',()=>{
 globalThis.localStorage=store();globalThis.sessionStorage=store();login('u1');
 const groups=localTools('mis_grupos');assert.ok(groups.length>0);assert.ok(!JSON.stringify(groups).includes('@demo.edu.pe'));assert.ok(localTools('mis_sesiones').every(s=>s.fecha>=day()));assert.match(fallback('mis tareas'),/Modo local/);
 assert.throws(()=>localTools('delete_all'),/no permitida/);
});
test('agente: propuesta exige confirmación y respeta roles y cupos',()=>{
 globalThis.localStorage=store();globalThis.sessionStorage=store();login('u1');
 const g=createGroup({name:'IA',course:'Algoritmos',topic:'Grafos',description:'Práctica',modality:'virtual',capacity:4},{title:'Primera sesión',date:day(1),start:'10:00',end:'11:00',modality:'virtual'});
 let apply,proposal=(title,detail,cb)=>{apply=cb;return {title,detail,estado:'pendiente_confirmacion'};};
 const r=localTools('proponer_actividad',{grupo_id:g.id,titulo:'Practicar grafos',fecha:day(1)},proposal);assert.equal(r.estado,'pendiente_confirmacion');assert.ok(!db().tasks.some(t=>t.groupId===g.id));apply();assert.ok(db().tasks.some(t=>t.groupId===g.id));
 login('u10');assert.throws(()=>localTools('proponer_actividad',{grupo_id:g.id,titulo:'Otra',fecha:day(1)},proposal),/organiza/);
 localTools('proponer_solicitud',{grupo_id:g.id,mensaje:'Hola'},proposal);assert.ok(!db().requests.some(r=>r.groupId===g.id));apply();assert.equal(db().requests.find(r=>r.groupId===g.id).status,'pendiente');assert.equal(role(db(),g.id,'u10'),undefined);
});
