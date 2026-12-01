import {db,current} from './core/storage.js';
import {route,toast} from './core/ui.js';
import {mountShell,syncShell} from './core/shell.js';
import {initAuth,initLanding} from './pages/auth.js';
import {initCreation} from './pages/group-creation.js';
import {initPage,refresh} from './pages/app-pages.js';
import {mountAgent} from './services/agent.js';
const page=document.body.dataset.page;
try{
 db();
 if(page==='landing')initLanding();
 else if(['login','signup'].includes(page))initAuth(page);
 else if(!current())location.replace(route('auth/login'));
 else{
  mountShell(page);
  if(page==='crear-grupo')initCreation();else initPage(page);
  const inline=page==='asistente'?document.querySelector('#agent-slot'):null;
  mountAgent(inline);
  document.addEventListener('studytime:change',()=>{syncShell();if(!['crear-grupo','asistente'].includes(page))refresh();});
  window.addEventListener('storage',e=>{if(e.key==='studytime_db_v2'){syncShell();if(!['crear-grupo','asistente'].includes(page))refresh();}});
  // Reload cached history entries so membership and session changes are reflected.
  window.addEventListener('pageshow',e=>{if(e.persisted){if(!current())location.replace(route('auth/login'));else{syncShell();if(!['crear-grupo','asistente'].includes(page))refresh();}}});
 }
}catch(e){toast('No se pudo iniciar StudyTime: '+e.message,true);console.error(e);}
