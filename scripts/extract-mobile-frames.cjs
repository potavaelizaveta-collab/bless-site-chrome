const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const chrome='C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const url='file:///'+path.join(root,'scripts','checks','extract-frames.html').replaceAll('\\','/');
const result=spawnSync(chrome,['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files','--disable-background-networking','--user-data-dir='+path.join(os.tmpdir(),'bless-frame-extractor'),'--autoplay-policy=no-user-gesture-required','--virtual-time-budget=20000','--dump-dom',url],{windowsHide:true,encoding:'utf8',timeout:120000,maxBuffer:40*1024*1024});
if(result.error)throw result.error;
const match=/<pre id="frames-result">([\s\S]*?)<\/pre>/.exec(result.stdout);
if(!match){console.error(result.stderr);throw Error('No decoded frame output')}
const output=JSON.parse(match[1].replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>'));
if(output.error)throw Error(output.error);
const dir=path.join(root,'mobile','frames');fs.mkdirSync(dir,{recursive:true});
output.frames.forEach((base64,i)=>fs.writeFileSync(path.join(dir,String(i).padStart(3,'0')+'.webp'),Buffer.from(base64,'base64')));
fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify({count:output.frames.length,width:output.width,height:output.height,duration:output.duration},null,2)+'\n');
console.log(JSON.stringify({count:output.frames.length,width:output.width,height:output.height,duration:output.duration,bytes:fs.readdirSync(dir).filter(n=>n.endsWith('.webp')).reduce((n,f)=>n+fs.statSync(path.join(dir,f)).size,0)}));
