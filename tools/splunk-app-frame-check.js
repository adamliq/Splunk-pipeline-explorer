// The Splunk app's frame and its Back to Splunk button, checked without Splunk. A stand-in for Splunk Web serves the
// app's view (the panel's HTML from explorer.xml, with explorer.css and explorer.js) and its page, index.html, at Splunk
// Web's addresses. So this checks what the app's script adds to the page: in every view, at the sizes Splunk Web is used
// at, and from each way in. tools/splunk-app-check.js checks the app in Splunk itself. This needs only Playwright, so the
// workflow runs it on every push, and a page build that changes the page's header shows up here.
//
//   node tools/splunk-app-frame-check.js
const {chromium}=require(require('child_process').execSync('npm root -g').toString().trim()+'/playwright');
const fs=require('fs'),http=require('http'),path=require('path');
const ROOT=path.join(__dirname,'..'),APP='splunk_pipeline_explorer',SRC=path.join(ROOT,'splunk-app',APP),L='en-US';
const VERSION=(fs.readFileSync(path.join(SRC,'default','app.conf'),'utf8').match(/^version\s*=\s*(\S+)/m)||[])[1];
const PANEL=(fs.readFileSync(path.join(SRC,'default','data','ui','views','explorer.xml'),'utf8').match(/<html>([\s\S]*?)<\/html>/)||[])[1];
const INDEX=fs.readFileSync(path.join(ROOT,'index.html'));
const VIEW=`/${L}/app/${APP}/explorer`,HOME=`/${L}/app/launcher/home`,SEARCH=`/${L}/app/search/search`,LOGIN=`/${L}/account/login`;
const STATIC=`/${L}/static/app/${APP}/`;
const SIZES=[[1920,1080],[1440,900],[1366,768],[1280,720],[1024,768],[820,900],[640,800],[390,844],[320,700]];
// Splunk Web's pages send no referrer (<meta name="referrer" content="never">), and nor do the stand-in's.
const NEVER='<meta name="referrer" content="never">';
const stub=(title,body)=>`<!doctype html><html lang="en"><head><meta charset="utf-8">${NEVER}<title>${title}</title></head><body>${body}</body></html>`;
// What the view gives Splunk: its stylesheet, its panel's HTML and its script, in a page as bare as Splunk's full screen.
// As in Splunk Web, each dashboard panel is a Tab stop (tabindex 0), and the page is at least 960 px wide.
const DASHBOARD=`<!doctype html><html lang="en"><head><meta charset="utf-8">${NEVER}<title>Explorer | stand-in for Splunk Web</title>
<style>body{min-width:960px}</style><link rel="stylesheet" href="${STATIC}explorer.css"></head><body style="margin:0;background:#171d21;color:#c3cbd4;font-family:sans-serif">
<div class="dashboard-body"><div id="pe_panel"><div class="dashboard-panel" tabindex="0"><div class="panel-body html">${PANEL}</div></div></div></div>
<script src="${STATIC}explorer.js"></script></body></html>`;
const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://stand-in').pathname;
 const send=(code,type,body)=>{res.writeHead(code,{'content-type':type,'cache-control':'no-store'});res.end(body)};
 const html=b=>send(200,'text/html; charset=utf-8',b),go=`<a id="go" href="${VIEW}">Explorer</a>`;
 if(p===VIEW)return html(DASHBOARD);
 if(p===STATIC+'explorer.html')return html(INDEX);
 const file=path.join(SRC,'appserver','static',path.basename(p));
 if(p.startsWith(STATIC)&&/\.(js|css)$/.test(p)&&fs.existsSync(file))return send(200,p.endsWith('.css')?'text/css':'text/javascript',fs.readFileSync(file));
 if(p===HOME)return html(stub('Home | stand-in for Splunk Web','<h1>Home</h1>'));
 if(p===SEARCH)return html(stub('Search | stand-in for Splunk Web',go));
 // As Splunk's: signing in goes on to return_to, or else home, and so does a visit once signed in.
 if(p===LOGIN){const to=new URL(req.url,'http://stand-in').searchParams.get('return_to'),dest=to&&to.startsWith('/')?to:HOME;
  if(req.method==='POST'){res.writeHead(303,{location:dest,'set-cookie':'signedin=1; Path=/','cache-control':'no-store'});return res.end()}
  if(/(^|;\s*)signedin=1/.test(req.headers.cookie||'')){res.writeHead(303,{location:dest,'cache-control':'no-store'});return res.end()}
  return html(stub('Login | stand-in for Splunk Web','<form method="post"><button id="signin">Sign in</button></form>'))}
 if(p==='/favicon.ico'){res.writeHead(204);return res.end()}
 send(404,'text/plain','not found')});
let pass=0,fail=0;const ok=(name,good,seen)=>{good?pass++:fail++;console.log(`${good?'PASS':'FAIL'} ${name}${good?'':' '+String(JSON.stringify(seen)??'').slice(0,900)}`)};
// Every frame records its own errors, from its first script on.
const RECORD=()=>{window.__peErrs=[];addEventListener('error',e=>window.__peErrs.push(String(e.message||e)));addEventListener('unhandledrejection',e=>window.__peErrs.push('rejection: '+String(e.reason&&e.reason.message||e.reason)))};
const errors=[];
// Another site, on another port, with a link to the Explorer.
let elsewhereLink='';const elsewhere=http.createServer((req,res)=>{res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end(stub('Another site',elsewhereLink))});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const BASE=`http://127.0.0.1:${server.address().port}`;
 await new Promise(r=>elsewhere.listen(0,'127.0.0.1',r));const OTHER=`http://127.0.0.1:${elsewhere.address().port}/`;elsewhereLink=`<a id="go" href="${BASE}${VIEW}">Explorer</a>`;
 console.log(`Checking ${APP} ${VERSION}'s frame and Back to Splunk button, with index.html, in a stand-in for Splunk Web`);
 const b=await chromium.launch();
 // A window with its own browser context. Its console errors count, except where a check blocks a file on purpose.
 const open=async(size=[1440,900],quiet=false)=>{const ctx=await b.newContext({viewport:{width:size[0],height:size[1]}});await ctx.addInitScript(RECORD);
  const p=await ctx.newPage();if(!quiet)p.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text().slice(0,200))});return {ctx,p}};
 const frameOf=async p=>{for(let i=0;i<200;i++){const f=p.frames().find(f=>/\/explorer\.html/.test(f.url()));
  if(f){try{await f.waitForFunction(()=>typeof switchView==='function'&&document.readyState==='complete',null,{timeout:30000});await p.waitForTimeout(300);return f}catch{}}await p.waitForTimeout(100)}return null};
 const done=async(ctx,p)=>{for(const fr of p.frames()){try{errors.push(...await fr.evaluate(()=>window.__peErrs||[]))}catch{}}await ctx.close()};
 const back=f=>f.evaluate(()=>{const a=document.getElementById('pe_back'),h=document.querySelector('.shell>header');
  return a&&{first:!!h&&h.firstElementChild===a,text:a.textContent.trim(),name:a.getAttribute('aria-label'),tag:a.tagName,href:a.href,target:a.target}});

 // ---- Opened directly, at 1440 x 900.
 {const {ctx,p}=await open();await p.goto(BASE+VIEW);const f=await frameOf(p);
  const src=await p.evaluate(()=>document.getElementById('pe_frame')?.getAttribute('src'));
  ok('The view\'s script makes the frame, with the page at this version\'s address',!!f&&src===`${STATIC}explorer.html?v=${VERSION}`,src);
  const r=f&&await back(f);
  ok('Back to Splunk is first in the page\'s header: a link, named Back to Splunk',!!r&&r.first&&r.tag==='A'&&r.text==='Back to Splunk'&&r.name==='Back to Splunk',r);
  ok('Opened in a new tab, it goes to Splunk\'s home, in the whole window rather than the frame',!!r&&r.href===BASE+HOME&&r.target==='_parent',r);
  const look=f&&await f.evaluate(()=>{const s=e=>{const c=getComputedStyle(e),q=e.getBoundingClientRect();
    return {height:Math.round(q.height),top:Math.round(q.top),font:c.fontSize+' '+c.fontWeight,corners:c.borderRadius,border:c.borderTopColor,fill:c.backgroundColor,ink:c.color}};
   return {back:s(document.getElementById('pe_back')),glossary:s(document.querySelector('.shell>header>.glossBtn238'))}});
  ok('It looks like the page\'s Glossary button, and lines up with it: height, type, border, corners and colours',!!look&&Object.keys(look.back).every(k=>look.back[k]===look.glossary[k]),look);
  await f.focus('#pe_back');await Promise.all([p.waitForNavigation({timeout:15000}).catch(()=>{}),p.keyboard.press('Enter')]);
  ok('From the keyboard, Enter on it does the same',new URL(p.url()).pathname===HOME&&!p.frames().some(x=>/explorer\.html/.test(x.url())),p.url());
  await done(ctx,p)}

 // ---- The keyboard from the top of the window: the panel around the frame, a Tab stop in Splunk, is left out, so the first
 // Tab goes into the frame, to Back to Splunk.
 {const {ctx,p}=await open();await p.goto(BASE+VIEW);const f=await frameOf(p);await p.keyboard.press('Tab');await p.waitForTimeout(200);
  const at=await p.evaluate(()=>{const e=document.activeElement;return e&&(e.id||e.className||e.tagName)});
  const inFrame=at==='pe_frame'&&f?await f.evaluate(()=>document.activeElement&&document.activeElement.id):null;
  const panel=await p.evaluate(()=>document.querySelector('.dashboard-panel').getAttribute('tabindex'));
  ok('From the top of the window, the first Tab goes into the frame, to Back to Splunk: the panel around the frame, a Tab stop in Splunk, is left out',
   at==='pe_frame'&&inFrame==='pe_back'&&panel==='-1',{at,inFrame,panel});
  await done(ctx,p)}

 // ---- Without the app's script, the view's own panel: a link to the page, and one back to Splunk.
 {const {ctx,p}=await open([1440,900],true);await p.route('**/explorer.js',r=>r.abort());await p.goto(BASE+VIEW);await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>({frame:!!document.getElementById('pe_frame'),links:[...document.querySelectorAll('.pe-fallback a')].map(a=>[a.textContent,a.href,a.target])}));
  ok('Without the app\'s script, the view\'s panel links to the page and back to Splunk\'s home',!r.frame&&r.links.length===2&&r.links[0][1]===`${BASE}${STATIC}explorer.html?v=${VERSION}`&&r.links[0][2]==='_blank'&&r.links[1][1]===BASE+HOME&&r.links[1][2]==='',r);
  await done(ctx,p)}

 // ---- From a Splunk page: back to it, through the tab's history, as the browser's Back button. From another site: Splunk's
 // home. Straight after signing in on the way to the Explorer: Splunk's home, since the login page would only send the
 // browser back to the Explorer.
 const nav=p=>p.evaluate(()=>({url:location.href,index:window.navigation?navigation.currentEntry.index:null}));
 const ways=[['search',BASE+SEARCH,'#go',BASE+SEARCH,-1,'From a Splunk page, it goes back to that page, as the browser\'s Back button would'],
  ['elsewhere',OTHER,'#go',BASE+HOME,1,'From another site, it goes to Splunk\'s home, never back out of Splunk'],
  ['sign-in',`${BASE}${LOGIN}?return_to=${encodeURIComponent(VIEW)}`,'#signin',BASE+HOME,-1,'Straight after signing in on the way to the Explorer, it goes to Splunk\'s home, not round to the Explorer again']];
 for(const [way,from,click,want,step,name] of ways){
  const {ctx,p}=await open();await p.goto(from);await Promise.all([p.waitForNavigation(),p.click(click)]);const f=await frameOf(p);
  const r=f&&await back(f),at=(await nav(p)).index;
  await Promise.all([p.waitForNavigation({timeout:15000}).catch(()=>{}),f&&f.click('#pe_back')]);await p.waitForURL(want,{timeout:15000}).catch(()=>{});await p.waitForTimeout(500);
  const now=await nav(p);
  ok(name,!!r&&now.url===want&&now.index===at+step,{href:r&&r.href,at,now});
  if(way==='search'){await p.goForward({waitUntil:'load'}).catch(()=>{});const g=await frameOf(p);await p.waitForTimeout(1500);const later=await nav(p);
   ok('Back there, the browser\'s Forward button brings the Explorer back, and it stays',!!g&&later.url===BASE+VIEW&&later.index===at,later)}
  await done(ctx,p)}

 // ---- Every view, at each size: in the header, clear of the page's own parts and of the view tabs, nothing in the header
 // pushed past its edge, squeezed to nothing, spilling out of its own box or overlapping another part, and the page not
 // scrolling sideways. Of its three forms (Back to Splunk, Splunk, the arrow) it shows the longest that leaves the header
 // no taller and, in the Builder and OV, the view tabs scrolling no further. Where none does, as on a phone, the clear one
 // that grows the header least, then moves the tabs least, and of forms that cost alike, the longest. Where no form is
 // clear, or the page hides its header (OV, on a narrow screen), the button is over the frame instead.
 const bad=[],labels={},grown=[];
 for(const [w,h] of SIZES){const {ctx,p}=await open([w,h]);await p.goto(BASE+VIEW);const f=await frameOf(p);
  if(!f){bad.push({size:`${w}x${h}`,frame:false});await done(ctx,p);continue}
  const views=await f.evaluate(()=>[...new Set([...document.querySelectorAll('.seg [data-view]')].map(e=>e.dataset.view))]);
  for(const v of views){await f.evaluate(v=>switchView(v),v);await p.waitForTimeout(400);
   const r=await f.evaluate(()=>{const R=e=>{const q=e.getBoundingClientRect();return {l:q.left,t:q.top,r:q.right,b:q.bottom}};
    const shown=e=>!!e&&e.checkVisibility()&&e.getBoundingClientRect().width>0;
    const hit=(x,y)=>x.l<y.r-.5&&y.l<x.r-.5&&x.t<y.b-.5&&y.t<x.b-.5;
    const a=document.getElementById('pe_back'),hd=document.querySelector('.shell>header'),page=document.documentElement;
    // The header scrolls with the page, and some views scroll their work into view when opened: measure from the top (at
    // once: the page scrolls smoothly).
    window.scrollTo({top:0,left:0,behavior:'instant'});
    if(!hd.getClientRects().length)return {hidden:true,label:null,inHeader:shown(a)};
    // Where no form is clear the script hides it in the header: measure its forms all the same.
    const inHeader=shown(a),display=a.style.display;a.style.display='';
    const ra=R(a),clash=[...hd.children].filter(e=>e!==a&&shown(e)&&hit(ra,R(e))).map(e=>String(e.className));
    // In the Builder and OV the view tabs lie over the header's row: they must clear the button and the page's title.
    const tb=document.querySelector('.shell>.toolbar'),seg=tb&&tb.querySelector('.seg'),title=hd.querySelector('.headcopy');
    const tabs=tb&&getComputedStyle(tb).position==='absolute'&&shown(seg)?[hit(ra,R(seg))&&'button',shown(title)&&hit(R(title),R(seg))&&'title'].filter(Boolean):[];
    // The header as it is, without the button, and with each form of it.
    const look=()=>({height:hd.getBoundingClientRect().height,wide:Math.max(0,hd.scrollWidth-hd.clientWidth)+Math.max(0,page.scrollWidth-page.clientWidth),
     tabs:seg?Math.max(0,seg.scrollWidth-seg.clientWidth):0,widths:[...hd.children].filter(e=>e!==a).map(e=>e.getBoundingClientRect().width),
     spills:[...hd.children].filter(e=>e!==a).map(e=>e.scrollWidth>e.clientWidth+1),
     overlaps:(q=>q.reduce((n,x,i)=>n+q.slice(0,i).filter(y=>x.width&&y.width&&hit(R2(x),R2(y))).length,0))([...hd.children].filter(e=>e!==a).map(e=>e.getBoundingClientRect()))});
    const R2=q=>({l:q.left,t:q.top,r:q.right,b:q.bottom});
    const clearOf=(x,base)=>x.wide<=base.wide+1&&x.overlaps<=base.overlaps&&x.widths.every((w,k)=>w>=1||!(base.widths[k]>=1))&&x.spills.every((s,k)=>!s||base.spills[k]);
    const now=look(),cls=a.className,room=page.style.getPropertyValue('--pe-back-room');
    a.style.display='none';page.style.setProperty('--pe-back-room','0px');const base=look();a.style.display='';
    const forms=[['','Back to Splunk'],['pe-back-short','Splunk'],['pe-back-arrow','']].map(([c,label])=>{a.classList.remove('pe-back-short','pe-back-arrow');if(c)a.classList.add(c);
     page.style.setProperty('--pe-back-room',Math.ceil(a.getBoundingClientRect().width+8)+'px');const x=look();
     return {label,taller:Math.max(0,x.height-base.height),further:Math.max(0,x.tabs-base.tabs),clear:clearOf(x,base)}});
    a.className=cls;page.style.setProperty('--pe-back-room',room);a.style.display=display;
    return {shown:inHeader,label:inHeader?a.innerText.trim():null,inside:ra.l>=0&&ra.t>=0&&ra.r<=innerWidth&&ra.b<=innerHeight,clash,tabs,clear:clearOf(now,base),
     taller:Math.round(now.height-base.height),forms,sideways:page.scrollWidth>innerWidth+1}});
   let floatShown=false;try{floatShown=await p.evaluate(()=>{const a=document.getElementById('pe_back_float');return !!a&&a.checkVisibility()})}catch{}
   // The frame is the window's width, whatever the width, and nothing round it scrolls sideways.
   const fit=await p.evaluate(()=>{const q=document.getElementById('pe_frame').getBoundingClientRect();return Math.abs(q.left)<=1&&Math.abs(q.width-innerWidth)<=1&&document.documentElement.scrollWidth<=innerWidth+1});
   if(!fit)bad.push({size:`${w}x${h}`,view:v,frameFitsWindow:false});
   (labels[w]=labels[w]||{})[v]=r.label??null;
   if(r.hidden){if(!floatShown||r.inHeader)bad.push({size:`${w}x${h}`,view:v,headerHidden:true,floatShown});continue}
   // Where no form leaves the header clear: over the frame, and not in the header.
   // The form it should show: the longest that leaves the header no taller and the view tabs scrolling no further (to half a
   // pixel and a pixel); where none does, of the clear forms, the one that grows the header least, then the one that moves
   // the tabs least, the longer of two that cost alike.
   let want=null,least=null;for(const x of r.forms||[]){if(!x.clear)continue;if(x.taller<=0.5&&x.further<=1){want=x.label;least=null;break}
    if(!least||x.taller<least.taller-0.5||(x.taller<=least.taller+0.5&&x.further<least.further-1)){want=x.label;least=x}}
   if(want===null){if(r.shown||!floatShown||r.sideways)bad.push({size:`${w}x${h}`,view:v,want:'over the frame',floatShown,...r});continue}
   if(r.taller)grown.push(`${w} ${v} +${r.taller}`);
   if(!r.shown||!r.inside||r.clash.length||r.tabs.length||!r.clear||r.sideways||r.label!==want||floatShown)bad.push({size:`${w}x${h}`,view:v,want,floatShown,...r})}
  await done(ctx,p)}
 ok(`In every view, at ${SIZES.map(([w,h])=>w+' x '+h).join(', ')}: the frame the window's width; in the header, clear of its parts and the view tabs, nothing pushed out, squeezed, spilling or overlapping, no sideways scroll; the longest form with room, else the clear one that grows the header and moves the tabs least; over the frame where none is clear or OV hides its header`,bad.length===0,bad.slice(0,4));
 console.log('  Where no form had room, and the header grew:',grown.length?grown.join(', '):'nowhere');
 // Its label, by size: the whole of it from 1280 px in every view; narrower, as much as the header has room for.
 const seen=Object.fromEntries(SIZES.map(([w])=>[w,[...new Set(Object.values(labels[w]||{}))].map(t=>t===''?'(arrow)':t===null?'(over the frame)':t).join(' / ')]));
 ok('From 1280 px wide it reads Back to Splunk in every view; narrower, it shortens to Splunk or the arrow where the header is short of room',
  SIZES.filter(([w])=>w>=1280).every(([w])=>Object.values(labels[w]||{}).every(t=>t==='Back to Splunk'))&&SIZES.every(([w])=>Object.keys(labels[w]||{}).length>=9),seen);
 console.log('  Labels by width:',JSON.stringify(seen));

 // ---- Where the page hides its header, as OV does on a phone: the button over the frame, at the window's bottom left,
 // named Back to Splunk; with the header back, in another view or a wider window, in the header again.
 {const {ctx,p}=await open([390,844]);await p.goto(BASE+VIEW);const f=await frameOf(p);
  const over=()=>p.evaluate(()=>{const a=document.getElementById('pe_back_float');if(!a||!a.checkVisibility())return null;const q=a.getBoundingClientRect();
   return {left:Math.round(q.left),bottom:Math.round(innerHeight-q.bottom),height:Math.round(q.height),name:a.getAttribute('aria-label'),href:a.href,onTop:document.elementFromPoint(q.left+q.width/2,q.top+q.height/2)?.closest('#pe_back_float')===a}});
  const inHeader=()=>f.evaluate(()=>document.getElementById('pe_back').checkVisibility());
  await f.evaluate(()=>switchView('ov'));await p.waitForTimeout(600);const onPhone=await over(),phoneHeader=await inHeader();
  // As first in the header, so first over the frame: the first Tab from the top of the window.
  await p.evaluate(()=>document.activeElement&&document.activeElement.blur());await p.keyboard.press('Tab');await p.waitForTimeout(200);
  const firstTab=await p.evaluate(()=>document.activeElement&&document.activeElement.id);
  // And what the keyboard scrolls to in the page stays above it.
  const pad=()=>f.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom)||0);const phonePad=await pad();
  await f.evaluate(()=>switchView('flow'));await p.waitForTimeout(600);const inFlow=await over(),flowHeader=await inHeader();
  await f.evaluate(()=>switchView('ov'));await p.setViewportSize({width:1440,height:900});await p.waitForTimeout(900);const wide=await over(),wideHeader=await inHeader(),widePad=await pad();
  ok('Where the page hides its header, as OV does on a phone, it goes over the frame at the window\'s bottom left, the first Tab stop, with what the keyboard scrolls to kept above it; with the header back, in another view or a wider window, it is in the header again',
   !!onPhone&&onPhone.onTop&&onPhone.left<=16&&onPhone.bottom<=16&&onPhone.height>=24&&onPhone.name==='Back to Splunk'&&onPhone.href===BASE+HOME&&!phoneHeader&&firstTab==='pe_back_float'&&
   phonePad>=onPhone.height+onPhone.bottom&&!inFlow&&flowHeader&&!wide&&wideHeader&&widePad===0,
   {onPhone,phoneHeader,firstTab,phonePad,inFlow,flowHeader,wide,wideHeader,widePad});
  await done(ctx,p)}

 // ---- The page on its own, as on the site or Open in a new tab: no button.
 {const {ctx,p}=await open();await p.goto(`${BASE}${STATIC}explorer.html?v=${VERSION}`);await p.waitForFunction(()=>typeof switchView==='function');await p.waitForTimeout(500);
  const r=await p.evaluate(()=>({button:!!document.querySelector('.pe-back'),marked:document.documentElement.classList.contains('pe-in-splunk'),title:document.title}));
  ok('The page on its own, as on the site and Open in a new tab, has no Back to Splunk',!r.button&&!r.marked&&/Splunk Pipeline Explorer/.test(r.title),r);await done(ctx,p)}

 // ---- A page without the Explorer's header: the button goes over the frame, at the window's bottom left.
 {const {ctx,p}=await open();await p.route('**/explorer.html*',r=>r.fulfill({status:200,contentType:'text/html',body:stub('No header','<p>A page without the Explorer\'s header.</p>')}));
  await p.goto(BASE+VIEW);await p.waitForTimeout(2500);
  const r=await p.evaluate(()=>{const a=document.getElementById('pe_back_float');if(!a)return null;const q=a.getBoundingClientRect();
   return {shown:a.checkVisibility(),left:Math.round(q.left),bottom:Math.round(innerHeight-q.bottom),href:a.href,target:a.target,name:a.getAttribute('aria-label'),onTop:document.elementFromPoint(q.left+q.width/2,q.top+q.height/2)?.closest('#pe_back_float')===a}});
  ok('Given a page without that header, it goes over the frame, at the window\'s bottom left',!!r&&r.shown&&r.onTop&&r.left<=16&&r.bottom<=16&&r.href===BASE+HOME&&r.name==='Back to Splunk',r);await done(ctx,p)}

 ok('No errors in the stand-in\'s pages or the frame',errors.length===0,errors.slice(0,8));
 await b.close();server.close();elsewhere.close();console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0)})().catch(e=>{console.error(e);process.exit(2)});
