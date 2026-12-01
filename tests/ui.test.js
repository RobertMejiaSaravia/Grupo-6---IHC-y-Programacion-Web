import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {db,login,current} from '../js/core/storage.js';
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};};
globalThis.location={search:'?id=GRP-001&session=s1',hash:'',assign:u=>{location.destination=u;}};
globalThis.localStorage=storage();globalThis.sessionStorage=storage();login('u1');
const {params,route,toast}=await import('../js/core/ui.js');
const {activeSection,counts,shellMarkup,navigation,mountShell}=await import('../js/core/shell.js');
const {category,coverPath}=await import('../js/core/visual.js');
const {initPage,supportedPages,refresh}=await import('../js/pages/app-pages.js');
const {localAnswer}=await import('../js/services/agent.js');
const project=new URL('../',import.meta.url);
const root=fileURLToPath(project);
const fresh=()=>{globalThis.localStorage=storage();globalThis.sessionStorage=storage();login('u1');};
function verifyUrls(html){for(const [,url] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
 if(url.startsWith('file:'))assert.ok(existsSync(fileURLToPath(new URL(url.replaceAll('&amp;','&')))),url);
 assert.notEqual(url,'#','No se permiten enlaces placeholder.');
}}
const source=readFileSync(new URL('../js/pages/app-pages.js',import.meta.url),'utf8');
const implemented=new Set([...source.matchAll(/case '([^']+)'/g)].map(m=>m[1]));
function verifyActions(html){
 for(const [,action] of html.matchAll(/data-action="([^"]+)"/g))assert.ok(implemented.has(action.split(':')[0]),action);
}
function element(values={}){
 const events=new Map(),attrs={},classes=new Set();
 return {innerHTML:'',textContent:'',hidden:false,values,events,attrs,
  classList:{toggle:(x,state)=>{const on=state??!classes.has(x);on?classes.add(x):classes.delete(x);return on;},contains:x=>classes.has(x),add:x=>classes.add(x),remove:x=>classes.delete(x)},
  addEventListener:(e,f)=>events.set(e,f),setAttribute:(k,v)=>attrs[k]=v,focus(){this.focused=true;},contains:()=>true};
}
// DOM ligero: comprueba renderizadores y manejadores en Node; no es un navegador.
const defaults={
 'group-search':{q:'',modality:'',scope:'all'},'mine-filter':{q:'',role:'',status:''},'material-filter':{q:'',type:'',sort:'recent'},
 'cal-filter':{gid:''},'task-filter':{gid:'',state:'',sort:'asc'},'progress-filter':{gid:'GRP-001'},'group-task-filter':{q:'',state:''},'request-filter':{state:''},
 'library-filter':{material:''},'book-search':{q:'algoritmos'},'session-chat':{text:'Hola'},'request-form':{message:'Quiero participar.'},
};
function mockDocument(){
 const nodes=new Map(),main=element(),body=element(),events=new Map();
 const doc={body,main,events,nodes,addEventListener:(event,fn)=>events.set(event,fn),dispatchEvent:e=>events.get(e.type)?.(e),querySelector(sel){
  if(sel==='main')return main;
  if(sel[0]==='#'&&sel!=='#st-toast'&&!main.innerHTML.includes('id="'+sel.slice(1)+'"')&&!body.innerHTML.includes('id="'+sel.slice(1)+'"'))return null;
  if(sel.startsWith('[data-action')&&!main.innerHTML.includes(sel.slice(1,-1)))return null;
  if(!nodes.has(sel))nodes.set(sel,element(defaults[sel.slice(1)]||{}));return nodes.get(sel);
 },querySelectorAll:()=>[],getElementById:()=>null};
 globalThis.document=doc;
 globalThis.FormData=class{constructor(form){this.data=Object.entries(form.values||{});}get(k){return this.data.find(([key])=>key===k)?.[1]??null;}[Symbol.iterator](){return this.data[Symbol.iterator]();}};
 return doc;
}
test('menú lateral: 11 destinos existentes, una sección activa y contadores reales',()=>{
 fresh();const u=current();
 for(const p of [...navigation.flatMap(s=>s.items.map(x=>x[0])),'mi-grupo','actividades-de-mi-grupo','integrantes-de-mi-grupo','crear-grupo','grupo-en-explorar']){
  const html=shellMarkup(p,u,counts(db(),u));verifyUrls(html);
  assert.equal((html.match(/aria-current="page"/g)||[]).length,1,p);
  assert.ok(html.includes(route(activeSection(p))),p);
 }
 assert.deepEqual(counts(db(),u),{notifications:1,requests:1});
});
test('menú lateral: contracción persistente y apertura/cierre móvil',()=>{
 fresh();const doc=mockDocument(),mq={matches:false,addEventListener(){}};
 globalThis.matchMedia=()=>mq;mountShell('dashboard');
 const get=s=>doc.querySelector(s),layout=get('#v-layout'),collapse=get('#v-collapse'),toggle=get('#v-menu-toggle'),backdrop=get('#v-backdrop'),side=get('#v-sidebar');
 collapse.events.get('click')();assert.ok(layout.classList.contains('v-collapsed'));assert.equal(sessionStorage.getItem('st_nav_collapsed'),'1');
 collapse.events.get('click')();assert.equal(layout.classList.contains('v-collapsed'),false);
 mq.matches=true;toggle.events.get('click')();assert.equal(toggle.attrs['aria-expanded'],'true');assert.equal(backdrop.hidden,false);assert.equal(side.inert,false);
 doc.events.get('keydown')({key:'Escape'});assert.ok(backdrop.hidden);assert.ok(side.inert);assert.equal(toggle.attrs['aria-expanded'],'false');
 toggle.events.get('click')();backdrop.events.get('click')();assert.ok(backdrop.hidden);
 get('#v-global-search').values={q:'algoritmos'};get('#v-global-search').events.get('submit')({preventDefault(){},currentTarget:get('#v-global-search')});assert.match(location.destination,/explorar\.html\?q=algoritmos/);
 get('#v-logout').events.get('click')();assert.equal(current(),null);assert.match(location.destination,/index\.html$/);
});
test('las 20 pantallas privadas de contenido renderizan y todos sus enlaces y acciones están definidos',()=>{
 fresh();
 for(const name of supportedPages){
  const doc=mockDocument();params.set('id',name==='solicitud'||name==='grupo-en-explorar'||name==='confirmacion-de-solicitud'?'GRP-004':'GRP-001');
  initPage(name);
  const html=doc.main.innerHTML;assert.match(html,/<h1>/,name);assert.doesNotMatch(html,/No se puede abrir esta pantalla/,name);
  for(const target of [doc.main,...doc.nodes.values()]){verifyUrls(target.innerHTML);verifyActions(target.innerHTML);}
 }
});
test('exploración: búsqueda, filtro y botón Limpiar tienen controladores',()=>{
 fresh();const doc=mockDocument();initPage('explorar');
 const form=doc.querySelector('#group-search'),results=doc.querySelector('#group-results');
 assert.equal((results.innerHTML.match(/st-discover-card/g)||[]).length,10);
 form.values={q:'algoritmos',modality:'',scope:'all'};form.events.get('input')();assert.equal((results.innerHTML.match(/st-discover-card/g)||[]).length,1);assert.match(results.innerHTML,/Algoritmos colaborativos/);
 form.values={q:'imposible123',modality:'',scope:'all'};form.events.get('input')();assert.match(results.innerHTML,/No hay grupos/);
 assert.ok(doc.main.innerHTML.includes('data-action="clear-explore"'));
});
test('las vistas restringidas bloquean a no integrantes y no organizadores',()=>{
 fresh();params.set('id','GRP-001');login('u10');
 let doc=mockDocument();initPage('mi-grupo');assert.match(doc.main.innerHTML,/Solo los integrantes/);
 login('u2');doc=mockDocument();initPage('gestion-de-mi-grupo');assert.match(doc.main.innerHTML,/Solo el organizador/);
});
test('25 HTML válidos en rutas, imágenes temáticas locales y módulos sin referencias rotas',()=>{
 let n=1;
 const scan=(dir)=>{for(const entry of readdirSync(dir,{withFileTypes:true})){const path=dir+'/'+entry.name;if(entry.isDirectory())scan(path);else if(path.endsWith('.html')){n++;const html=readFileSync(path,'utf8');assert.match(html,/data-page=/);assert.match(html,/type="module"/);for(const [,ref] of html.matchAll(/(?:href|src)="([^"#]+)"/g)){if(!ref.startsWith('http'))assert.ok(existsSync(fileURLToPath(new URL(ref,'file://'+path))),path+': '+ref);}}}};
 scan(root+'pages');assert.equal(n,25);
 const html=readFileSync(root+'index.html','utf8');for(const [,ref] of html.matchAll(/(?:href|src)="([^"#]+)"/g))assert.ok(existsSync(root+ref),ref);
 const files=readdirSync(root+'img/covers');assert.equal(files.length,13);for(const f of files)assert.match(readFileSync(root+'img/covers/'+f,'utf8'),/<svg/);
 for(const g of db().groups)assert.ok(existsSync(fileURLToPath(coverPath(g))));
 assert.equal(category({course:'Álgebra lineal'}),'algebra');assert.equal(category({course:'Física I'}),'physics');
});
test('asistente local: plan académico y solicitud con confirmación explícita',async()=>{
 fresh();assert.match(await localAnswer('Organiza mi plan de estudio de esta semana'),/Plan sugerido/);
 let apply;const answer=await localAnswer('Solicitar GRP-004',(title,description,cb)=>{apply=cb;return {};});
 assert.match(answer,/Confirma o cancela/);assert.ok(!db().requests.some(r=>r.groupId==='GRP-004'&&r.userId==='u1'));apply();assert.ok(db().requests.some(r=>r.groupId==='GRP-004'&&r.userId==='u1'));
});

test('clics en tareas, notificaciones, solicitudes y calendario cambian datos o vista',async()=>{
 fresh();const click=async(doc,action)=>{doc.events.get('click')({target:{closest:()=>({dataset:{action}})},preventDefault(){}});await new Promise(r=>setImmediate(r));clearTimeout(toast.timer);};
 let doc=mockDocument();doc.addEventListener('studytime:change',refresh);initPage('mis-tareas');
 await click(doc,'task:done:t1');assert.ok(db().tasks.find(t=>t.id==='t1').done);
 assert.match(doc.querySelector('#task-results').innerHTML,/Resuelta/);
 doc=mockDocument();doc.addEventListener('studytime:change',refresh);initPage('notificaciones');await click(doc,'read:all');assert.equal(counts(db(),current()).notifications,0);
 doc=mockDocument();initPage('solicitudes');await click(doc,'request-tab:outgoing');assert.match(doc.main.innerHTML,/Solicitudes enviadas/);
 doc=mockDocument();initPage('calendario');const before=doc.main.innerHTML;await click(doc,'calendar:next');assert.notEqual(doc.main.innerHTML,before);await click(doc,'calendar:today');assert.equal(doc.main.innerHTML,before);
});
