import {esc,url} from './ui.js';
const paths={
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
 groups:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 7a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-3.9"/><circle cx="9" cy="7" r="4"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h2m4 0h2m-8 4h2"/>',
 tasks:'<rect x="4" y="4" width="16" height="17" rx="2"/><path d="M9 3h6v4H9zM8 13l2 2 5-5M8 18h8"/>',
 chart:'<path d="M4 19V5m0 14h16M8 15l4-4 3 3 5-7"/><path d="M17 7h3v3"/>',
 bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 exit:'<path d="M11 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6m5-4 5-5-5-5m5 5H9"/>',
 book:'<path d="M12 6C9 3 5 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2Zm0 0v15"/>',
 spark:'<path d="M12 2 9.5 9.5 2 12l7.5 2.5L12 22l2.5-7.5L22 12l-7.5-2.5ZM19 2v4m-2-2h4"/>',
 inbox:'<path d="m3 4 18 0 2 12v4H1v-4L3 4Zm-2 12h7l2 3h4l2-3h7"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 collapse:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m7-11-3 3 3 3"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="m17 17 4 4"/>',
 arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>',
 back:'<path d="M19 12H5m5-5-5 5 5 5"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18m0-18a14 14 0 0 0 0 18"/>',
 chevron:'<path d="m9 18 6-6-6-6"/>',
 file:'<path d="M6 3h9l5 5v13H6zM14 3v6h6M9 13h7m-7 4h7"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M10 2h4l1 3 3 1 3 3-1 3 1 3-3 3-3 1-1 3h-4l-1-3-3-1-3-3 1-3-1-3 3-3 3-1Z"/>'
};
export const icon=(name,size='')=>'<svg class="v-icon '+esc(size)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[name]||paths.spark)+'</svg>';
const norm=s=>String(s??'').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'');
export function category(g={}){
 const txt=norm([g.course,g.topic,g.name].join(' '));
 if(/fisica|newton|quimica/.test(txt))return 'physics';
 if(/estadistica|probabilidad/.test(txt))return 'stats';
 if(/base de datos|sql/.test(txt))return 'database';
 if(/algebra|matrices/.test(txt))return 'algebra';
 if(/grafos|discreta|flujo maximo|algoritmos/.test(txt))return 'graphs';
 if(/ingenieria de software|diseno|pruebas/.test(txt))return 'software';
 if(/programacion|codigo|estructuras de datos|computacion|python|java/.test(txt))return 'code';
 if(/calculo|integral|matematica|derivada/.test(txt))return 'math';
 return 'general';
}
export const coverPath=g=>url('img/covers/'+category(g)+'.svg');
export const art=(name,cls='',alt='')=>'<img class="'+esc(cls)+'" src="'+esc(url('img/covers/'+name+'.svg'))+'" alt="'+esc(alt)+'" loading="lazy" decoding="async">';
export const cover=(g,cls='v-cover')=>'<img class="'+esc(cls)+'" src="'+esc(coverPath(g))+'" alt="" loading="lazy" decoding="async">';
const portraits={u1:'alex.jpg',u3:'maria.jpg',u4:'sofia.jpg'};
export function avatar(user={},size=''){
 const name=String(user.name||'Estudiante'),initials=name.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase();
 const photo=portraits[user.id];
 return '<span class="v-avatar '+esc(size)+'" aria-hidden="true">'+(photo?'<img src="'+esc(url('img/'+photo))+'" alt="" loading="lazy">':esc(initials))+'</span>';
}
export const brand=()=>'<span class="v-brand-mark">'+icon('book')+'</span><span>Study<span class="v-brand-red">Time</span></span>';
