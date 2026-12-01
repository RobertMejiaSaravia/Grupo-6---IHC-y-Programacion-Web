import {seed} from '../data/seed.js';
export const KEY='studytime_db_v2';
export function db(){
 const raw=localStorage.getItem(KEY);
 if(raw){try{const data=JSON.parse(raw);if(data.version===1&&Array.isArray(data.groups))return data;}catch{}}
 const data=seed();save(data);return data;
}
export function save(data){localStorage.setItem(KEY,JSON.stringify(data));}
export function transact(fn){const data=db(),result=fn(data);save(data);return result;}
export const uid=(prefix='id')=>prefix+'-'+crypto.randomUUID();
export function current(){const id=sessionStorage.getItem('st_session')||localStorage.getItem('st_session');return db().users.find(u=>u.id===id)||null;}
export function login(id,remember=false){logout();(remember?localStorage:sessionStorage).setItem('st_session',id);}
export function logout(){sessionStorage.removeItem('st_session');localStorage.removeItem('st_session');}
export function mustUser(){const u=current();if(!u)throw Error('Inicia sesión primero.');return u;}
export async function hash(value,salt){const enc=new TextEncoder(),key=await crypto.subtle.importKey('raw',enc.encode(value),'PBKDF2',false,['deriveBits']);const buffer=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:100000},key,256);return Array.from(new Uint8Array(buffer),b=>b.toString(16).padStart(2,'0')).join('');}
