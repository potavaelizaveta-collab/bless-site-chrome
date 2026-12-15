const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),chrome='C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const convert=process.argv.includes('--convert'),report=process.argv.includes('--report');
const scene=process.argv.find(x=>x.startsWith('--scene='))?.split('=')[1]||'hero';
const width=+(process.argv.find(x=>x.startsWith('--width='))?.split('=')[1]||1440);
const height=+(process.argv.find(x=>x.startsWith('--height='))?.split('=')[1]||810);
const url='file:///'+path.join(root,'scripts','checks','desktop-test.html').replaceAll('\\','/')+'?width='+width+'&height='+height+'&scene='+scene+(convert?'&convert=1':report?'&report=1':'');
const args=['--headless=new','--disable-gpu','--no-sandbox','--allow-file-access-from-files','--disable-background-networking','--user-data-dir='+path.join(require('node:os').tmpdir(),'bless-desktop-headless-'+width+'-'+height+'-'+scene),'--window-size='+Math.max(500,width)+','+(height+156),'--hide-scrollbars','--force-device-scale-factor=1','--autoplay-policy=no-user-gesture-required','--virtual-time-budget=12000'];
if(process.argv.includes('--strict-file'))args.splice(args.indexOf('--allow-file-access-from-files'),1);
if(convert||report)args.push('--dump-dom');else args.push('--screenshot='+path.join(root,'scripts','checks','desktop-'+scene+'.png'));
args.push(url);
const result=spawnSync(chrome,args,{windowsHide:true,encoding:'utf8',timeout:45000,maxBuffer:40*1024*1024});
if(result.error)throw result.error;
if(convert||report){const match=/<pre id="test-result">([\s\S]*?)<\/pre>/.exec(result.stdout);if(!match){console.error(result.stderr);console.error(result.stdout.slice(-2000));process.exit(1)}const data=JSON.parse(match[1].replaceAll('&amp;','&').replaceAll('&lt;','<').replaceAll('&gt;','>'));if(convert){if(data.errors)throw Error(JSON.stringify(data));for(const [i,b64]of Object.entries(data))fs.writeFileSync(path.join(root,`mobile/media/image${i}_79_13.webp`),Buffer.from(b64,'base64'));console.log('Converted 8 mobile images')}else { console.log(JSON.stringify(data,null,2)); if(data.errors?.length||data.broken?.length||data.distorted||data.scrollWidth>data.width)process.exitCode=1; }}
else console.log('Saved desktop-'+scene+'.png');