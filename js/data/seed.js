export const day = (offset=0) => {
  const d=new Date(); d.setDate(d.getDate()+offset);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
};
export function seed(){
 const names=['Alex Fernández','Laura Mendoza','María Torres','Sofía Ruiz','Carlos Vega','Diego García','Andrea Pérez','Luis Ramos','Valeria Soto','Jorge Díaz'];
 const users=names.map((name,i)=>({id:'u'+(i+1),name,email:i===0?'alex@demo.edu.pe':name.split(' ')[0].toLowerCase()+'@demo.edu.pe',demo:true,about:'',university:'Universidad del Valle',career:'',semester:''}));
 const specs=[
 ['Cálculo en equipo','Cálculo II','Integrales','hibrido',8,6],
 ['Código compartido','Estructuras de datos','Pilas y colas','virtual',10,5],
 ['Física paso a paso','Física I','Leyes de Newton','presencial',8,8],
 ['Matemática discreta','Matemática discreta','Grafos y recurrencias','hibrido',8,4],
 ['Álgebra sin dudas','Álgebra lineal','Matrices y espacios vectoriales','presencial',8,5],
 ['Estadística aplicada','Estadística I','Probabilidad e inferencia','virtual',10,3],
 ['Algoritmos colaborativos','Algoritmos II','Complejidad y flujo máximo','hibrido',10,6],
 ['Base de datos en práctica','Diseño de bases de datos','SQL y modelo relacional','virtual',8,4],
 ['Ingeniería de software','Ingeniería de software','Diseño y pruebas','presencial',8,5],
 ['Programación orientada a objetos','Programación orientada a objetos','Clases y patrones','hibrido',8,7]];
 const groups=[],members=[],sessions=[],tasks=[],materials=[],requests=[],notifications=[],messages=[];
 specs.forEach(([name,course,topic,modality,capacity,count],i)=>{
 const id='GRP-'+String(i+1).padStart(3,'0'), owner='u'+(i%5+1);
 const people=[owner,...users.filter(u=>u.id!==owner&&(i<3||u.id!=='u1')).map(u=>u.id)].slice(0,count);
 groups.push({id,name,course,topic,description:'Estudiamos '+topic.toLowerCase()+', resolvemos ejercicios y compartimos recursos para preparar las evaluaciones.',objective:'Dominar '+topic.toLowerCase(),modality,capacity,owner,archived:false,created:day(-30),topics:[{name:'Fundamentos',done:true},{name:topic,done:false},{name:'Ejercicios de práctica',done:false}]});
 people.forEach(uid=>members.push({groupId:id,userId:uid,role:uid===owner?'organizador':'participante'}));
 sessions.push({id:'s'+(i+1),groupId:id,title:'Repaso de '+topic,date:day(i%5+1),start:'16:00',end:'17:30',modality,location:modality==='virtual'?'En línea':'Biblioteca · Sala '+(i+1),link:'',description:'Repasar conceptos y resolver ejercicios.',status:'programada',author:owner,attendance:{}});
 tasks.push({id:'t'+(i+1),groupId:id,title:'Preparar ejercicios de '+topic,description:'Trae dos ejercicios resueltos para compartir.',due:day(i%5+2),done:false});
 materials.push({id:'m'+(i+1),groupId:id,title:'Apuntes de '+topic,type:'Apunte',content:'Revisar los conceptos fundamentales y elaborar un resumen de clase.',author:owner,created:day(-2)});
 });
 requests.push({id:'r1',groupId:'GRP-001',userId:'u10',status:'pendiente',message:'Me gustaría practicar integrales.'});
 notifications.push({id:'n1',userId:'u1',groupId:'GRP-001',title:'Nueva solicitud',message:'Jorge quiere participar en Cálculo en equipo.',read:false,created:new Date().toISOString()});
 return {version:1,users,groups,members,sessions,tasks,materials,requests,notifications,messages};
}
