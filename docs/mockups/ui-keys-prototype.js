(function(){
'use strict';
// Build 242: every control outside the Builder, used from the keyboard. Many of them redraw the part of the page they
// sit in, and the control with focus goes with it; this block keeps focus where it was. The block sets no globals.
const warn=e=>console.warn('Build 242',e);

// ---- Focus kept where a redraw would drop it. OV's header buttons, the Failure Lab's scenarios and modes, Diagnose's
// symptoms, Operate's pages and others redraw when pressed: the control with focus is replaced, focus falls to the
// page's body, and a keyboard user has to start again from the top. When that happens, focus goes to the control's
// replacement: the same id; else the same data-* attributes; else the same text, if one control in the same place has
// it (an id a build numbers afresh on each redraw, as Build 231's opsField231-4, doesn't count as the same). Where the
// replacement can't be used now (Previous on the first step, Next on the last), focus goes to the next control beside
// it that can, else the one before. Where the control is gone (Clear, once there is nothing to clear), focus goes to the
// control that was before it, else the one after. Where a key press took the control away with its page (Open parsing
// lab), focus goes to the new page's heading. Nothing changes where focus went somewhere itself. The Builder keeps its
// own focus.
const DATA_SKIP=/^data-(?:k41|scroll241|scroll242|watch240|ax41)$/;
const FOCUSABLE='a[href],button,input:not([type=hidden]),select,textarea,summary,[tabindex]:not([tabindex="-1"])';
const usable=e=>e&&e.isConnected&&!e.matches(':disabled')&&e.checkVisibility()&&!e.closest('[inert],#topologyBuilder');
const GENERATED_ID=/^[A-Za-z]+\d{3}-\d+$/;
function keyOf(e,near){
 if(!(e instanceof Element)||e===document.body||e.closest('#topologyBuilder'))return null;
 const scope=e.parentElement&&e.parentElement.closest('[id]');
 // The controls before and after it in its group, to go to if it is gone.
 let prev=null,next=null;
 if(near)for(let box=e.parentElement,i=0;box&&box!==document.body&&i<3;box=box.parentElement,i++){
  const list=[...box.querySelectorAll(FOCUSABLE)].filter(usable),at=list.indexOf(e);
  if(at<0||list.length<2)continue;prev=at>0?keyOf(list[at-1]):null;next=at<list.length-1?keyOf(list[at+1]):null;break}
 return {id:e.id&&!GENERATED_ID.test(e.id)?e.id:null,tag:e.tagName.toLowerCase(),scope:scope?scope.id:null,prev,next,
  data:[...e.attributes].filter(a=>a.name.startsWith('data-')&&!DATA_SKIP.test(a.name)&&a.value.length<120).map(a=>[a.name,a.value]),
  text:(e.textContent||'').replace(/\s+/g,' ').trim().slice(0,80),
  scopes:(()=>{const s=[];for(let n=e.parentElement;n&&s.length<4;n=n.parentElement)if(n.id)s.push(n.id);return s})()};
}
// The control beside one that can't take focus: the next usable one in its group, else the one before, looking out to
// three levels.
function beside(t){
 for(let box=t.parentElement,i=0;box&&box!==document.body&&i<3;box=box.parentElement,i++){
  const list=[...box.querySelectorAll(FOCUSABLE)].filter(e=>e!==t&&usable(e));if(!list.length)continue;
  return list.find(e=>t.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING)||list[list.length-1]}
 return null;
}
// The heading of what replaced a control's page: in the nearest of its old containers still shown.
function headingFor(k){
 for(const id of k.scopes){const s=document.getElementById(id);if(!s||!s.checkVisibility())continue;
  const h=[...s.querySelectorAll('h1,h2,h3')].find(h=>h.checkVisibility());
  if(h){if(!h.hasAttribute('tabindex'))h.tabIndex=-1;return h}
  return null}
 return null;
}
function findKey(k){
 if(!k)return null;
 const shown=e=>e&&e.isConnected&&e.checkVisibility()&&!e.closest('#topologyBuilder');
 if(k.id){const e=document.getElementById(k.id);return shown(e)?e:null}
 const root=(k.scope&&document.getElementById(k.scope))||document;
 if(k.data.length){const sel=k.tag+k.data.map(([n,v])=>`[${n}="${CSS.escape(v)}"]`).join('');
  return [...root.querySelectorAll(sel)].find(shown)||null}
 if(!k.text)return null;
 const same=[...root.querySelectorAll(k.tag)].filter(e=>shown(e)&&(e.textContent||'').replace(/\s+/g,' ').trim().slice(0,80)===k.text);
 return same.length===1?same[0]:null;
}
let watching=null;
function keep(e,byKey){
 // Enter on a button is a key press and then a click: one watch, which stays a key press's.
 if(watching&&watching.el===e){watching.byKey=watching.byKey||byKey;return}
 const k=keyOf(e,true);if(!k)return;
 const token={el:e,byKey};watching=token;
 const check=()=>{if(watching!==token)return;const a=document.activeElement;if(a&&a!==document.body&&a.isConnected)return;
  try{let t=findKey(k),scroll=false;if(t&&!usable(t))t=beside(t);
   if(!t){t=[findKey(k.prev),findKey(k.next)].find(usable)||null}
   if(!t&&token.byKey){t=headingFor(k);scroll=true}
   if(t)t.focus({preventScroll:!scroll})}catch(err){warn(err)}};
 requestAnimationFrame(()=>requestAnimationFrame(check));setTimeout(check,250);setTimeout(check,700);
 setTimeout(()=>{if(watching===token)watching=null},800);
}
// A control pressed with the keyboard or the pointer, or a list or box changed: watch where focus goes.
document.addEventListener('click',ev=>{const a=document.activeElement;if(a&&ev.target instanceof Element&&(a===ev.target||a.contains(ev.target)))keep(a)},true);
document.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' ')keep(document.activeElement,true)},true);
document.addEventListener('change',ev=>keep(ev.target),true);
})();
(function(){
'use strict';
const warn=e=>console.warn('Build 242',e);
const later=f=>{let id=0;return()=>{if(!id)id=requestAnimationFrame(()=>{id=0;try{f()}catch(e){warn(e)}})}};

// ---- Every box that scrolls with nothing in it to focus. Build 241 named nine; on a phone many more scroll sideways
// (Operate's diagrams and wide tables, the recovery chart, the runbook's commands), and a keyboard couldn't scroll them.
// The boxes are found from the page's own styles: any element a rule, or its own style, lets scroll. While one scrolls
// and holds nothing focusable it takes focus, so the arrow keys scroll it, and where it has no name it is a region named
// by its table's caption, else by the heading, section label or chosen button before it. The Builder keeps its own
// (Build 240).
const SCROLL_SEL242=(()=>{const sel=new Set();
 const walk=rules=>{for(const r of rules){if(r instanceof CSSStyleRule){const s=r.style;
   if(/\b(auto|scroll)\b/.test(s.overflow+' '+s.overflowX+' '+s.overflowY))sel.add(r.selectorText)}
  if(r.cssRules&&r.cssRules.length)walk(r.cssRules)}};
 for(const sh of document.styleSheets){try{walk(sh.cssRules)}catch(e){}}
 return [...sel,'[style*="overflow"]'].filter(s=>{try{document.querySelector(s);return true}catch(e){return false}}).join(',')})();
const FOCUSABLE='a[href],button,input:not([type=hidden]),select,textarea,summary,iframe,[contenteditable=""],[contenteditable=true],[tabindex]:not([tabindex="-1"])';
const HEADING='h1,h2,h3,h4,h5,h6,[role=heading],.sectionLabel';
const words=e=>(e.textContent||'').replace(/\s+/g,' ').trim();
// A long label is cut to its first part (before " · "), else at a word, to 80 characters.
const clip=t=>{if(t.length>60&&t.includes(' · '))t=t.split(' · ')[0];return t.length<=80?t:t.slice(0,t.lastIndexOf(' ',80)>20?t.lastIndexOf(' ',80):80)};
function nameFor(w){
 const cap=w.querySelector('table>caption');if(cap&&words(cap))return clip(words(cap));
 for(let n=w;n&&n!==document.body;n=n.parentElement){
  for(let s=n.previousElementSibling;s;s=s.previousElementSibling){
   if(s.matches(HEADING)&&words(s))return clip(words(s));
   // A header row before it: its heading (SV-2's "Firewall rules" row, with its button), or its title
   // (parsePlacementHead and the like). A row of buttons before it (Generate's Configuration and Test plan): the one
   // that is chosen.
   const h=s.querySelector(':scope>:is(h1,h2,h3,h4,h5,h6,[role=heading],.sectionLabel)');if(h&&words(h))return clip(words(h));
   if(/Head$/.test(s.classList[0]||'')){const t=s.querySelector('h1,h2,h3,h4,h5,h6,small,strong');if(t&&words(t))return clip(words(t))}
   const on=s.querySelector('[aria-pressed="true"],[aria-selected="true"]');if(on&&words(on))return clip(words(on));
   // Another table or box that scrolls: a heading before it is that one's.
   if(s.matches('table,[data-scroll241],[data-scroll242]')||s.querySelector('table'))break}
  if(n.parentElement?.matches('#operationsContent,#failureLab,main,dialog'))break}
 return 'Scrollable content';
}
// Two regions shown together don't share a name: a second "Network paths" takes its table's first columns too.
function uniqueName(w,name){
 const taken=new Set([...document.querySelectorAll('[role=region][aria-label]')].filter(r=>r!==w&&r.checkVisibility()).map(r=>r.getAttribute('aria-label')));
 if(!taken.has(name))return name;
 const cols=[...w.querySelectorAll('thead th')].slice(0,3).map(words).filter(Boolean).join(', ');
 return cols&&!taken.has(name+' · '+cols)?name+' · '+cols:name+' · '+([...taken].filter(x=>x.startsWith(name)).length+1);
}
function syncScrollers242(){if(!SCROLL_SEL242)return;
 for(const w of document.querySelectorAll(SCROLL_SEL242)){
  if(w.closest('#topologyBuilder')||w.dataset.scroll241)continue;const mine=w.dataset.scroll242;
  if(!mine&&w.hasAttribute('tabindex'))continue;
  let scrolls=false;
  if(w.checkVisibility()){const cs=getComputedStyle(w);
   scrolls=(/auto|scroll/.test(cs.overflowX)&&w.scrollWidth>w.clientWidth+1)||(/auto|scroll/.test(cs.overflowY)&&w.scrollHeight>w.clientHeight+1)}
  const holds=scrolls&&[...w.querySelectorAll(FOCUSABLE)].some(e=>e.checkVisibility()&&!e.matches(':disabled'));
  if(scrolls&&!holds&&!mine){w.tabIndex=0;let set='focus';
   if(!w.hasAttribute('role')&&!w.hasAttribute('aria-label')&&!w.hasAttribute('aria-labelledby')){
    w.setAttribute('role','region');w.setAttribute('aria-label',uniqueName(w,nameFor(w)));set='region'}
   w.dataset.scroll242=set}
  else if((!scrolls||holds)&&mine){w.removeAttribute('tabindex');if(mine==='region'){w.removeAttribute('role');w.removeAttribute('aria-label')}
   delete w.dataset.scroll242}}}
const scrollersSoon242=later(syncScrollers242);
// Checked as the views and pages draw, and when the window resizes.
try{for(const id of ['operationsContent','failureLab','routeDiagram','ovWorkspace135','diagnosticMode','changesMode','configView205','matrix','pipeline']){
  const el=document.getElementById(id);if(el)new MutationObserver(scrollersSoon242).observe(el,{childList:true,subtree:true})}
 const switchBefore242=switchView;switchView=function(...a){const r=switchBefore242.apply(this,a);scrollersSoon242();return r};
 addEventListener('resize',scrollersSoon242);syncScrollers242()}catch(e){warn(e)}
})();
