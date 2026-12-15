const fs=require('node:fs'),path=require('node:path');
const source=process.argv[2];if(!source)throw Error('Usage: node scripts/build-desktop-form.cjs <form.svg>');
fs.writeFileSync(path.join(__dirname,'..','desktop-form-art.js'),'window.BLESS_DESKTOP_FORM_ART='+JSON.stringify(fs.readFileSync(source,'utf8'))+';');
console.log('Exported the desktop application-screen artwork.');
