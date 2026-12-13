// Draws the Splunk app's icons from the page's own mark (the header's chevron and steps, on its tile) into
// splunk-app/splunk_pipeline_explorer/static/, at the sizes Splunk Web asks for: appIcon and appIconAlt, 36 and 72 px
// square, with transparent corners. node tools/splunk-app-icons.js
const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const path=require('path'),fs=require('fs');
const OUT=path.join(__dirname,'..','splunk-app','splunk_pipeline_explorer','static');
// The mark as index.html's header draws it (.mark: a 46 px tile, #0e1e2a, a 1 px #294052 edge, 13 px corners, the
// 32-unit mark at 28 px), scaled to the icon's size.
const MARK='<path d="M3 7h8l6 9-6 9H3l6-9L3 7Z" fill="#66e0a3"/><path d="M17 7h12v6h-8l-4-6Zm4 12h8v6H17l4-6Z" fill="#57c7e8"/>';
const page=size=>{const r=size*13/46,m=size*28/46,o=(size-m)/2,e=Math.max(1,size/46);
 return `<!doctype html><html><head><style>html,body{margin:0;background:transparent}</style></head><body>
 <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <rect x="${e/2}" y="${e/2}" width="${size-e}" height="${size-e}" rx="${r}" fill="#0e1e2a" stroke="#294052" stroke-width="${e}"/>
  <svg x="${o}" y="${o}" width="${m}" height="${m}" viewBox="0 0 32 32">${MARK}</svg>
 </svg></body></html>`};
(async()=>{fs.mkdirSync(OUT,{recursive:true});const b=await chromium.launch();
 for(const [name,size] of [['appIcon.png',36],['appIcon_2x.png',72],['appIconAlt.png',36],['appIconAlt_2x.png',72]]){
  const p=await b.newPage({viewport:{width:size,height:size},deviceScaleFactor:1});await p.setContent(page(size));
  await p.screenshot({path:path.join(OUT,name),omitBackground:true,clip:{x:0,y:0,width:size,height:size}});await p.close();
  console.log(name,size+'x'+size)}
 await b.close()})().catch(e=>{console.error(e);process.exit(2)});
