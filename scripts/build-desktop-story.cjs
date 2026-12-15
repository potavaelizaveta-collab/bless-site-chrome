const fs=require('node:fs'),path=require('node:path');
const source=process.argv[2];if(!source)throw Error('Usage: node scripts/build-desktop-story.cjs <story.svg>');
fs.writeFileSync(path.join(__dirname,'..','desktop-story-art.js'),'window.BLESS_DESKTOP_STORY_ART='+JSON.stringify(fs.readFileSync(source,'utf8'))+';');
console.log('Exported the story SVG with its original clipping and image patterns.');
