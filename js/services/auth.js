import {db,transact,uid,hash,login} from '../core/storage.js';
export async function signIn(email,password,remember=false){
 const u=db().users.find(u=>u.email===String(email).trim().toLowerCase());
 if(!u || (u.demo?password!=='StudyTime2026!':!u.salt||await hash(password,u.salt)!==u.credential))throw Error('Correo o contraseña incorrectos.');
 login(u.id,remember);return u;
}
export async function signUp(name,email,password,confirm){
 name=String(name).trim();email=String(email).trim().toLowerCase();
 if(name.length<2||!/^\S+@\S+\.\S+$/.test(email))throw Error('Revisa el nombre y el correo.');
 if(password.length<13)throw Error('La contraseña de demostración debe tener al menos 13 caracteres.');
 if(password!==confirm)throw Error('Las contraseñas no coinciden.');
 const salt=uid('salt'),credential=await hash(password,salt);
 const u=transact(d=>{if(d.users.some(u=>u.email===email))throw Error('El correo ya está registrado.');
 const u={id:uid('u'),name,email,salt,credential,about:'',university:'',career:'',semester:''};d.users.push(u);return u;});
 login(u.id);return u;
}
