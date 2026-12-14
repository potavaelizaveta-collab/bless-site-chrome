const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const url='file:///'+path.join(root,'scripts','checks','build-colors.html').replaceAll('\\','/');
const result=spawnSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files','--disable-background-networking','--user-data-dir='+path.join(os.tmpdir(),'bless-color-builder'),'--virtual-time-budget=20000','--dump-dom',url],{windowsHide:true,encoding:'utf8',timeout:120000,maxBuffer:64*1024*1024});
if(result.error)throw result.error;
const match=/<pre id="colors-result">([\s\S]*?)<\/pre>/.exec(result.stdout);if(!match)throw Error('Missing color output: '+result.stderr);
const data=JSON.parse(match[1].replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>'));if(data.error)throw Error(data.error);
for(const [name,base64]of Object.entries(data)){const target=path.join(root,name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,Buffer.from(base64,'base64'))}
console.log('Created '+Object.keys(data).length+' color assets');
