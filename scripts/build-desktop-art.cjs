const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const names=['layers','a'].flatMap(dir=>fs.readdirSync(path.join(root,dir)).filter(n=>n.endsWith('.svg')).map(n=>dir+'/'+n));
const art=Object.fromEntries(names.map(name=>[name,fs.readFileSync(path.join(root,name),'utf8')]));
fs.writeFileSync(path.join(root,'desktop-art.js'),'window.BLESS_DESKTOP_ART='+JSON.stringify(art)+';\n');
console.log('Built '+names.length+' SVG sources for independent desktop components');
