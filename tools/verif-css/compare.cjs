// node compare.cjs <ref> <new> : liste les captures qui diffèrent
const fs=require('fs'),{PNG}=require('pngjs'),pm=require('pixelmatch');const [a,bdir]=process.argv.slice(2);let bad=0;
for(const f of fs.readdirSync(a).filter(f=>f.endsWith('.png')).sort()){const p2=bdir+'/'+f;if(!fs.existsSync(p2)){console.log('MANQUE',f);bad++;continue}
const A=PNG.sync.read(fs.readFileSync(a+'/'+f)),B=PNG.sync.read(fs.readFileSync(p2));
if(A.width!==B.width||A.height!==B.height){console.log('TAILLE',f,A.width+'x'+A.height,'->',B.width+'x'+B.height);bad++;continue}
const d=new PNG({width:A.width,height:A.height});const n=pm(A.data,B.data,d.data,A.width,A.height,{threshold:0.1});
if(n>0){fs.mkdirSync(bdir+'/diff',{recursive:true});fs.writeFileSync(bdir+'/diff/'+f,PNG.sync.write(d));console.log('DIFF',f,n,'px');bad++}}
console.log(bad?bad+' écart(s)':'identique');
