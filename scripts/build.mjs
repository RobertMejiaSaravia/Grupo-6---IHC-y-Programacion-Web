import {rm,mkdir,cp} from 'node:fs/promises';
await rm('dist',{recursive:true,force:true});
await mkdir('dist',{recursive:true});
for(const path of ['index.html','css','img','js','pages']) await cp(path,'dist/'+path,{recursive:true});
console.log('StudyTime listo en dist/');
