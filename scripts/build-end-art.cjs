const fs=require('node:fs'),path=require('node:path');
const [formSource,faqSource]=process.argv.slice(2);
if(!formSource||!faqSource)throw Error('Usage: node scripts/build-end-art.cjs <form.svg> <faq.svg>');
const art={'form-responsive-ui':fs.readFileSync(formSource,'utf8'),'faq-responsive-ui':fs.readFileSync(faqSource,'utf8')};
fs.writeFileSync(path.join(__dirname,'..','mobile','end-art.js'),'window.BLESS_MOBILE_END_ART='+JSON.stringify(art)+';');
console.log('Exported the form and FAQ artwork.');
