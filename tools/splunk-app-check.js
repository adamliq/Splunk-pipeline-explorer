// The Splunk app, checked in Splunk Web as people use it: Splunk's app list and the app's icon, the Explorer full
// screen (every view and OV tab, the Builder, an export, browser storage, the window filled at three sizes), the app's
// menu on its other pages, Back to Splunk (from the keyboard too, and in a phone-sized window), the panel without the
// app's script, and a user without admin rights. Run it against a Splunk Web with the app installed and restarted, such
// as tools/splunk-lab.sh makes.
// tools/splunk-app-frame-check.js checks the app's script and button in more views and sizes, without Splunk.
//
//   SPLUNK_PASSWORD=<admin password> SPLUNK_USER_PASSWORD=<test user password> node tools/splunk-app-check.js [shots dir]
//
// SPLUNK_WEB (http://127.0.0.1:8000), SPLUNK_LOCALE (en-US) and SPLUNK_TEST_USER (peuser) say where and as whom. The
// version and build it expects are the repository's: app.conf's version, and the build index.html's records set.
const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..'),APP='splunk_pipeline_explorer',APPDIR=path.join(ROOT,'splunk-app',APP),INDEX=path.join(ROOT,'index.html');
const BASE=(process.env.SPLUNK_WEB||'http://127.0.0.1:8000').replace(/\/$/,''),L=process.env.SPLUNK_LOCALE||'en-US';
const ADMIN_PW=process.env.SPLUNK_PASSWORD,TEST_USER=process.env.SPLUNK_TEST_USER||'peuser',TEST_PW=process.env.SPLUNK_USER_PASSWORD;
if(!ADMIN_PW||!TEST_PW){console.error('Set SPLUNK_PASSWORD and SPLUNK_USER_PASSWORD.');process.exit(2)}
const VERSION=(fs.readFileSync(path.join(APPDIR,'default','app.conf'),'utf8').match(/^version\s*=\s*(\S+)/m)||[])[1];
const BUILD=[...fs.readFileSync(INDEX,'utf8').matchAll(/dataset\.buildNumber='(\d+)'/g)].map(m=>m[1]).pop();
const SHOTS=path.resolve(process.argv[2]||fs.mkdtempSync(path.join(os.tmpdir(),'splunk-app-check-')));fs.mkdirSync(SHOTS,{recursive:true});
console.log(`Checking ${APP} ${VERSION} (Build ${BUILD}) at ${BASE}`);
let pass=0,fail=0;const ok=(name,good,seen)=>{good?pass++:fail++;console.log(`${good?'PASS':'FAIL'} ${name}${good?'':' '+String(JSON.stringify(seen)??'').slice(0,700)}`)};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
// Every frame records its own errors, from its first script on.
const RECORD=()=>{window.__peErrs=[];addEventListener('error',e=>window.__peErrs.push(String(e.message||e)));addEventListener('unhandledrejection',e=>window.__peErrs.push('rejection: '+String(e.reason&&e.reason.message||e.reason)))};
async function session(b,user,pw,size=[1440,900],returnTo=''){const ctx=await b.newContext({viewport:{width:size[0],height:size[1]},acceptDownloads:true});await ctx.addInitScript(RECORD);
 const p=await ctx.newPage();await p.goto(`${BASE}/${L}/account/login`+(returnTo?'?return_to='+encodeURIComponent(returnTo):''),{waitUntil:'domcontentloaded'});await p.fill('#username',user);await p.fill('#password',pw);
 await Promise.all([p.waitForNavigation({timeout:30000}).catch(()=>{}),p.click('input[type=submit],button[type=submit]')]);await p.waitForTimeout(2000);return {ctx,p}}
const watch=p=>{const out=[];p.on('console',m=>{if(m.type()==='error')out.push(m.text().slice(0,200))});p.on('pageerror',e=>out.push('page: '+e.message.slice(0,200)));return out};
const explorerFrame=async p=>{for(let i=0;i<100;i++){const f=p.frames().find(f=>/\/explorer\.html/.test(f.url()));if(f){try{await f.waitForFunction(()=>typeof switchView==='function'&&document.readyState==='complete',null,{timeout:30000});return f}catch{}}await p.waitForTimeout(200)}return null};
const openApp=async p=>{await p.goto(`${BASE}/${L}/app/${APP}/explorer`,{waitUntil:'domcontentloaded'});const f=await explorerFrame(p);await p.waitForTimeout(3500);return f};
// Full screen: the frame is the whole window, Splunk's bar and the app's menu are hidden, and the page doesn't scroll.
const fitOf=p=>p.evaluate(()=>{const f=document.getElementById('pe_frame');if(!f)return null;const q=f.getBoundingClientRect();window.scrollTo(0,600);
 const shown=s=>[...document.querySelectorAll(s)].some(e=>e.checkVisibility()&&e.getBoundingClientRect().height>0);
 return {top:Math.round(q.top),bottom:Math.round(q.bottom),left:Math.round(q.left),right:Math.round(q.right),w:innerWidth,h:innerHeight,
  splunkBar:shown('[data-view="views/shared/splunkbar/Master"]'),appMenu:shown('[data-view="views/shared/appbar/Master"],[data-test="nav-panel"]'),scrolled:window.scrollY}});
const fits=r=>!!r&&r.top===0&&r.left===0&&Math.abs(r.bottom-r.h)<=1&&Math.abs(r.right-r.w)<=1&&!r.splunkBar&&!r.appMenu&&r.scrolled===0;
(async()=>{const b=await chromium.launch();const index=fs.readFileSync(INDEX);
 // ---- Splunk's own console errors on a page of its own, to tell them from the app's.
 {const {ctx,p}=await session(b,'admin',ADMIN_PW);const e=watch(p);await p.goto(`${BASE}/${L}/app/search/search`,{waitUntil:'domcontentloaded'});await p.waitForTimeout(8000);
  global.SPLUNK_NOISE=new Set(e);console.log('Splunk Web\'s own console errors on Search:',[...new Set(e)].length);await ctx.close()}
 const {ctx,p}=await session(b,'admin',ADMIN_PW);const errs=watch(p);
 // ---- The app list.
 await p.goto(`${BASE}/${L}/app/launcher/home`,{waitUntil:'domcontentloaded'});await p.waitForTimeout(6000);
 const tile=await p.evaluate(app=>{const imgs=[...document.querySelectorAll('img')].filter(i=>i.getAttribute('src')&&i.getAttribute('src').includes(app+'/static/appIcon'));
  const a=[...document.querySelectorAll('a')].find(a=>/Splunk Pipeline Explorer/.test(a.textContent)&&a.getAttribute('href')&&a.getAttribute('href').includes('/app/'+app));
  return {icons:imgs.map(i=>[i.getAttribute('src'),i.naturalWidth]),link:a&&a.getAttribute('href')}},APP);
 await p.screenshot({path:path.join(SHOTS,'launcher.png')});
 ok('Splunk\'s app list shows Splunk Pipeline Explorer, with its icon',!!tile.link&&tile.icons.some(([,w])=>w>=36),tile);
 const icon=await ctx.request.get(`${BASE}/${L}/splunkd/__raw/servicesNS/nobody/${APP}/static/appIcon_2x.png`);
 ok('The icon Splunk serves is the app\'s own, 72 px (after the restart)',icon.ok()&&sha(await icon.body())===sha(fs.readFileSync(path.join(APPDIR,'static','appIcon_2x.png'))),icon.status());
 // ---- Open it from the list.
 if(tile.link){await Promise.all([p.waitForNavigation({timeout:30000}).catch(()=>{}),p.click(`a[href="${tile.link}"]`).catch(async()=>p.goto(BASE+tile.link))])}
 let f=await explorerFrame(p);await p.waitForTimeout(3500);
 ok('Opening the app shows its Explorer view',new RegExp(`/app/${APP}/explorer$`).test(new URL(p.url()).pathname)&&!!f,p.url());
 const src=await p.evaluate(()=>document.getElementById('pe_frame')?.getAttribute('src'));
 ok('The frame shows the app\'s page at this version\'s address',src===`/${L}/static/app/${APP}/explorer.html?v=${VERSION}`,src);
 const page=await ctx.request.get(BASE+src);
 ok('The page Splunk serves is index.html, byte for byte, as text/html',page.ok()&&sha(await page.body())===sha(index)&&/text\/html/.test(page.headers()['content-type']),[page.status(),page.headers()['content-type']]);
 const doc=f&&await f.evaluate(()=>({title:document.title,build:document.getElementById('topologyBuilder')?.dataset.buildNumber,view:state.view}));
 ok(`It is Build ${BUILD}, on its Flow view`,!!doc&&doc.build===BUILD&&doc.title.includes(`Build ${BUILD}`)&&doc.view==='flow',doc);
 const fit1=await fitOf(p);await p.screenshot({path:path.join(SHOTS,'app-1440.png')});
 ok('At 1440 x 900 the Explorer fills the whole window: Splunk\'s bar and the app\'s menu are hidden, and the page doesn\'t scroll',fits(fit1),fit1);
 // ---- The Explorer at work inside Splunk Web.
 const views=await f.evaluate(()=>[...new Set([...document.querySelectorAll('[data-view]')].map(e=>e.dataset.view).filter(Boolean))]);
 const drawn=[];for(const v of views){await f.evaluate(v=>switchView(v),v);await p.waitForTimeout(450);if(await f.evaluate(v=>state.view===v,v))drawn.push(v)}
 ok(`Every view draws in the frame (${views.length})`,views.length>=9&&drawn.length===views.length,{views,drawn});
 await f.evaluate(()=>switchView('ov'));await p.waitForTimeout(600);
 const tabs=await f.evaluate(()=>[...document.querySelectorAll('[data-ov-tab]')].map(e=>e.dataset.ovTab));let shown=0;
 for(const t of tabs){await f.evaluate(t=>document.querySelector(`[data-ov-tab="${t}"]`).click(),t);await p.waitForTimeout(200);if(await f.evaluate(()=>!!document.querySelector('#ovWorkspace135 [data-ov-panel]:not([hidden])')))shown++}
 ok(`Every OV tab draws (${tabs.length})`,tabs.length>=28&&shown===tabs.length,{tabs:tabs.length,shown});
 await f.evaluate(()=>switchView('builder'));await p.waitForTimeout(1200);
 const n0=await f.evaluate(()=>state.builderNodes.length);await f.evaluate(()=>addBuilderNode('uf'));await p.waitForTimeout(1200);const n1=await f.evaluate(()=>state.builderNodes.length);
 await p.screenshot({path:path.join(SHOTS,'app-builder.png')});
 ok('The Builder adds a component',n1===n0+1,{n0,n1});
 await p.waitForTimeout(2500);
 const stored=await f.evaluate(()=>{try{return Object.keys(localStorage).filter(k=>k.startsWith('splunkPipelineExplorer.')).length}catch(e){return 'error '+e.message}});
 const top=await p.evaluate(()=>{try{return Object.keys(localStorage).filter(k=>k.startsWith('splunkPipelineExplorer.')).length}catch(e){return 'error '+e.message}});
 ok('It keeps its drafts and settings in the browser, under Splunk Web\'s own address',typeof stored==='number'&&stored>0&&stored===top,{stored,top});
 // Export JSON, from the Builder's File menu, as a person would: the page asks for a review first, and Export anyway saves.
 const dl=p.waitForEvent('download',{timeout:20000}).catch(()=>null);
 await f.locator('.builderMenuBar198 .builderMenu>summary',{hasText:'File'}).click();await p.waitForTimeout(400);
 await f.locator('.builderMenuBar198 .builderMenu[open] button',{hasText:'Export JSON'}).first().click();await p.waitForTimeout(700);
 const review=await f.evaluate(()=>[...document.querySelectorAll('#builderImpactOverlay.open button')].filter(b=>b.checkVisibility()).map(b=>b.textContent.trim()));
 if(review.includes('Export anyway'))await f.locator('#builderImpactOverlay.open button',{hasText:'Export anyway'}).click();
 const d=await dl;let json=null;if(d){try{json=JSON.parse(fs.readFileSync(await d.path(),'utf8'))}catch{}}
 const nodes=json&&(function find(x){if(Array.isArray(x))return null;for(const [k,v] of Object.entries(x||{})){if(/nodes$/i.test(k)&&Array.isArray(v))return v.length;if(v&&typeof v==='object'){const n=find(v);if(n!=null)return n}}return null})(json);
 ok('File > Export JSON (then Export anyway) saves the topology from inside Splunk Web',!!d&&/\.json$/.test(d.suggestedFilename())&&nodes===n1,{review,file:d&&d.suggestedFilename(),nodes,n1,keys:json&&Object.keys(json).slice(0,8)});
 // ---- The app's menu.
 await p.goto(`${BASE}/${L}/app/${APP}/search`,{waitUntil:'domcontentloaded'});await p.waitForTimeout(5000);
 const nav=await p.evaluate(()=>[...document.querySelectorAll('[data-test="nav-panel"] a')].filter(a=>a.checkVisibility()).map(a=>({t:a.textContent.trim().replace(/\s+/g,' '),href:a.href,target:a.target})).filter(x=>x.t));
 const newTab=nav.find(x=>/Open in a new tab/.test(x.t)),search=nav.find(x=>/^Search$/.test(x.t)),explorer=nav.find(x=>/^Explorer$/.test(x.t));
 const chrome=await p.evaluate(()=>{const shown=s=>[...document.querySelectorAll(s)].some(e=>e.checkVisibility()&&e.getBoundingClientRect().height>0);
  return {splunkBar:shown('[data-view="views/shared/splunkbar/Master"]'),appMenu:shown('[data-test="nav-panel"]')}});
 ok('The app\'s Search page keeps Splunk\'s bar and the app\'s menu: Explorer, Open in a new tab, Search',/Search/.test(await p.title())&&chrome.splunkBar&&chrome.appMenu&&!!explorer&&!!newTab&&!!search,{title:await p.title(),chrome,nav});
 const popup=ctx.waitForEvent('page',{timeout:20000}).catch(()=>null);await p.locator('[data-test="nav-panel"] a[href*="explorer.html"]').first().click().catch(()=>{});const tab=await popup;
 let tabDoc=null;if(tab){await tab.waitForLoadState('load');await tab.waitForTimeout(1500);tabDoc={url:tab.url().replace(BASE,''),title:await tab.title()};await tab.setViewportSize({width:1440,height:900});await tab.screenshot({path:path.join(SHOTS,'new-tab.png')});await tab.close()}
 ok('Open in a new tab opens the page on its own, in a new tab',!!tabDoc&&tabDoc.url===`/${L}/static/app/${APP}/explorer.html?v=${VERSION}`&&tabDoc.title.includes(`Build ${BUILD}`)&&!!newTab&&newTab.target==='_blank',{tabDoc,newTab});
 await p.goto(`${BASE}/${L}/app/${APP}/search`,{waitUntil:'domcontentloaded'});await p.waitForTimeout(4000);
 await Promise.all([p.waitForNavigation({timeout:30000}).catch(()=>{}),p.locator('[data-test="nav-panel"] a[href$="/explorer"]').first().click().catch(()=>{})]);
 f=await explorerFrame(p);await p.waitForTimeout(3000);const fromMenu=await fitOf(p);
 ok('The menu\'s Explorer opens it full screen',new RegExp(`/app/${APP}/explorer$`).test(new URL(p.url()).pathname)&&fits(fromMenu),{url:p.url(),fromMenu});
 // ---- Back to Splunk: back to the page the Explorer was opened from, or else Splunk's home.
 const backOf=f=>f.evaluate(()=>{const a=document.getElementById('pe_back'),h=document.querySelector('.shell>header');
  return a&&{first:!!h&&h.firstElementChild===a,name:a.getAttribute('aria-label'),label:a.innerText.trim(),href:a.href,target:a.target}});
 const takeBack=async(page,f)=>{await Promise.all([page.waitForNavigation({timeout:30000}).catch(()=>{}),f.click('#pe_back').catch(()=>{})]);await page.waitForTimeout(3500);
  return page.evaluate(()=>({path:location.pathname,splunkBar:[...document.querySelectorAll('[data-view="views/shared/splunkbar/Master"]')].some(e=>e.checkVisibility()),frame:!!document.getElementById('pe_frame')}))};
 const fromSearch=f&&await backOf(f),afterSearch=f&&await takeBack(p,f);
 ok('Back to Splunk, first in the Explorer\'s header, returns to the page it was opened from: the app\'s Search page',!!fromSearch&&fromSearch.first&&fromSearch.name==='Back to Splunk'&&
  fromSearch.label==='Back to Splunk'&&fromSearch.target==='_parent'&&afterSearch.path===`/${L}/app/${APP}/search`&&afterSearch.splunkBar&&!afterSearch.frame,{fromSearch,afterSearch});
 {const q=await ctx.newPage();await q.goto(`${BASE}/${L}/app/${APP}/explorer`,{waitUntil:'domcontentloaded'});const g=await explorerFrame(q);await q.waitForTimeout(1500);
  const direct=g&&await backOf(g),afterDirect=g&&await takeBack(q,g);await q.close();
  ok('Opened in a new tab, with nothing before it, Back to Splunk goes to Splunk\'s home',!!direct&&new URL(direct.href).pathname===`/${L}/app/launcher/home`&&afterDirect.path===`/${L}/app/launcher/home`&&afterDirect.splunkBar,{direct,afterDirect})}
 // ---- Other window sizes, and a resize.
 const sizes={};for(const [w,h] of [[1280,720],[1920,1080]]){await p.setViewportSize({width:w,height:h});await openApp(p);sizes[`${w}x${h}`]=await fitOf(p)}
 await p.screenshot({path:path.join(SHOTS,'app-1920.png')});
 await p.setViewportSize({width:1366,height:768});await p.waitForTimeout(1200);sizes['resized to 1366x768']=await fitOf(p);
 ok('The Explorer fills the window at 1280 x 720 and 1920 x 1080, and again when the window is resized',Object.values(sizes).every(fits),sizes);
 // ---- Errors: inside the frame, and on the page around it.
 f=await explorerFrame(p);const inFrame=f?await f.evaluate(()=>window.__peErrs||[]):['no frame'];
 const ours=errs.filter(e=>!SPLUNK_NOISE.has(e));
 ok('No errors inside the Explorer, and none on the page beyond what Splunk Web logs on its own Search page',inFrame.length===0&&ours.length===0,{inFrame,ours});
 await ctx.close();
 // ---- With the app's script blocked, the panel still offers the page.
 {const {ctx,p}=await session(b,'admin',ADMIN_PW);await p.route('**/explorer.js',r=>r.abort());await p.goto(`${BASE}/${L}/app/${APP}/explorer`,{waitUntil:'domcontentloaded'});await p.waitForTimeout(9000);
  const r=await p.evaluate(()=>{const a=document.querySelector('.pe-fallback a'),back=document.querySelector('.pe-fallback a[href$="launcher/home"]');
   return {frame:!!document.getElementById('pe_frame'),text:document.querySelector('.pe-fallback')?.textContent.trim(),href:a&&a.href,target:a&&a.target,back:back&&back.href}});
  await p.screenshot({path:path.join(SHOTS,'fallback.png')});
  ok('Without the app\'s script, the panel says so, and links to the page and back to Splunk',!r.frame&&!!r.href&&r.href===`${BASE}/${L}/static/app/${APP}/explorer.html?v=${VERSION}`&&r.target==='_blank'&&r.back===`${BASE}/${L}/app/launcher/home`,r);await ctx.close()}
 // ---- Signing in on the way to the Explorer: Back to Splunk goes to Splunk's home, not round to the Explorer again.
 {const {ctx,p}=await session(b,'admin',ADMIN_PW,[1440,900],`/${L}/app/${APP}/explorer`);const f=await explorerFrame(p);await p.waitForTimeout(1500);
  const at=p.url(),after=f&&await takeBack(p,f);await p.waitForTimeout(2000);const end=new URL(p.url()).pathname;
  ok('Straight after signing in on the way to the Explorer, Back to Splunk goes to Splunk\'s home, not round to the Explorer again',/\/explorer$/.test(new URL(at).pathname)&&!!after&&end===`/${L}/app/launcher/home`&&after.splunkBar,{at,after,end});await ctx.close()}
 // ---- The keyboard, from the top of Splunk's page: past Splunk's own skip link, the next Tab goes into the frame, to Back
 // to Splunk. Splunk makes each dashboard panel a Tab stop, with no name; the app leaves its own, which holds the frame, out.
 {const {ctx,p}=await session(b,'admin',ADMIN_PW);const f=await openApp(p);const stops=[];
  for(let i=0;i<6&&f;i++){await p.keyboard.press('Tab');await p.waitForTimeout(200);
   const s=await p.evaluate(()=>{const a=document.activeElement;if(!a||a===document.body)return {where:'body'};
    return {where:a.id==='pe_frame'?'frame':a.tagName.toLowerCase()+(typeof a.className==='string'&&a.className?'.'+a.className.split(' ')[0]:''),name:(a.getAttribute('aria-label')||a.textContent||'').trim().slice(0,40)}});
   if(s.where==='frame')s.inFrame=await f.evaluate(()=>document.activeElement&&document.activeElement.id);
   stops.push(s);if(s.where==='frame')break}
  const last=stops[stops.length-1],before=stops.slice(0,-1);
  ok('From the top of Splunk\'s page, past Splunk\'s own skip link, the next Tab goes into the frame, to Back to Splunk',
   !!last&&last.where==='frame'&&last.inFrame==='pe_back'&&before.every(s=>s.where==='a.navSkip'&&!!s.name),stops);
  await ctx.close()}
 // ---- A phone-sized window: Back to Splunk in every view, in the header, or over the frame where OV hides its header.
 {const {ctx,p}=await session(b,'admin',ADMIN_PW,[390,844]);const f=await openApp(p);const miss=[];
  const views=f?await f.evaluate(()=>[...new Set([...document.querySelectorAll('.seg [data-view]')].map(e=>e.dataset.view))]):[];
  for(const v of views){await f.evaluate(v=>switchView(v),v);await p.waitForTimeout(600);
   const inHeader=await f.evaluate(()=>{window.scrollTo({top:0,left:0,behavior:'instant'});const a=document.getElementById('pe_back'),q=a.getBoundingClientRect();
    return a.checkVisibility()&&q.width>0&&q.left>=0&&q.right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth+1});
   const over=await p.evaluate(()=>{const a=document.getElementById('pe_back_float');if(!a||!a.checkVisibility())return false;const q=a.getBoundingClientRect();
    return q.left>=0&&q.bottom<=innerHeight&&document.elementFromPoint(q.left+q.width/2,q.top+q.height/2)?.closest('#pe_back_float')===a});
   const fit=await p.evaluate(()=>{const q=document.getElementById('pe_frame').getBoundingClientRect();return Math.abs(q.left)<=1&&Math.abs(q.width-innerWidth)<=1&&document.documentElement.scrollWidth<=innerWidth+1});
   if(inHeader===over||!fit)miss.push({view:v,inHeader,over,fit})}
  if(f){await f.evaluate(()=>switchView('ov'));await p.waitForTimeout(600)}await p.screenshot({path:path.join(SHOTS,'phone-ov.png')});
  ok(`In a phone-sized window (390 x 844), the frame is the window's width, and every view (${views.length}) has Back to Splunk: in the header, or over the frame where OV hides its header`,views.length>=9&&miss.length===0,{views,miss});
  await ctx.close()}
 // ---- A user without admin rights.
 {const {ctx,p}=await session(b,TEST_USER,TEST_PW);const e=watch(p);const f=await openApp(p);
  const r=f&&await f.evaluate(()=>({title:document.title,views:document.querySelectorAll('[data-view]').length}));await p.screenshot({path:path.join(SHOTS,'user.png')});
  ok(`A user with the user role (${TEST_USER}) opens the app, and the Explorer full screen`,!!r&&r.title.includes(`Build ${BUILD}`)&&fits(await fitOf(p)),r);await ctx.close()}
 await b.close();console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
