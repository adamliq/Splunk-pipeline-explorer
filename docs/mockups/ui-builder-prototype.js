(function(){
'use strict';
// Build 240: the Builder, element by element. A sweep of every state the Builder can be put in (its menus, panels, drawers,
// dialogs and selections, on its default topology, the 17-component reference topology and a phone) found what screen
// readers, keyboards and pointers meet there; this block and its edits fix it. Each part names what it fixes.
// The block sets no globals.
const warn=e=>console.warn('Build 240',e);
// Runs f once in the next frame, however often it is asked for before then.
const later=f=>{let id=0;return()=>{if(!id)id=requestAnimationFrame(()=>{id=0;try{f()}catch(e){warn(e)}})}};
const builderRoot240=document.getElementById('topologyBuilder');

// ---- The canvas. A card says whether it is the selected component (the edit draws it so; a selection made without a
// redraw is followed here). A card's band, cut short at some zoom levels, has its whole text as a title.
function syncCards240(){const tree=document.getElementById('builderTree');if(!tree)return;
 for(const card of tree.querySelectorAll('.builderNode[data-builder-node]')){const on=String(card.classList.contains('selected'));if(card.getAttribute('aria-pressed')!==on)card.setAttribute('aria-pressed',on)}
 for(const band of tree.querySelectorAll('.builderNode .builderBand')){const t=band.textContent.trim();if(t&&band.title!==t)band.title=t}}
const cardsSoon240=later(syncCards240);
try{const tree=document.getElementById('builderTree');
 new MutationObserver(recs=>{if(recs.some(r=>r.type==='childList'||(r.target.classList&&r.target.classList.contains('builderNode'))))cardsSoon240()})
  .observe(tree,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});syncCards240()}catch(e){warn(e)}

// ---- The Inspector's resize handle is a focusable separator: it says how wide the Inspector is, within the 300 to 560 px it
// may take (the arrow keys already move it, 12 px a press).
function syncResizer240(){const r=document.querySelector('.dockResizer197'),ins=document.getElementById('builderCanvasInspector');if(!r||!ins)return;
 const w=Math.round(ins.getBoundingClientRect().width);if(!w)return;const now=String(Math.max(300,Math.min(560,w)));
 if(r.getAttribute('aria-valuenow')!==now){r.setAttribute('aria-valuemin','300');r.setAttribute('aria-valuemax','560');r.setAttribute('aria-valuenow',now);r.setAttribute('aria-valuetext',`Inspector ${now} px wide`)}}
try{const ins=document.getElementById('builderCanvasInspector');if(ins&&window.ResizeObserver)new ResizeObserver(later(syncResizer240)).observe(ins);syncResizer240()}catch(e){warn(e)}

// ---- The topology tools drawer's buttons are tabs: a tab list, each tab selected or not and naming the panel it shows,
// one tab stop for the list, and the arrow keys, Home and End to move along it, opening each section as it goes. (The
// edits make the drawer a non-modal dialog, as it is: the menu bar beside it stays live.)
const DRAWER240=document.getElementById('builderInspectorDrawer');
function syncDrawerTabs240(){const d=DRAWER240;if(!d)return;const list=d.querySelector('.builderDrawerTabs'),body=d.querySelector('.builderDrawerBody');if(!list||!body)return;
 if(list.getAttribute('role')!=='tablist'){list.setAttribute('role','tablist');list.setAttribute('aria-label','Topology tools')}
 if(!body.id)body.id='builderDrawerBody240';if(body.getAttribute('role')!=='tabpanel')body.setAttribute('role','tabpanel');
 const tabs=[...list.querySelectorAll('[data-drawer-kind]')];let active=tabs.find(t=>t.getAttribute('aria-selected')==='true');
 for(const t of tabs){if(!t.id)t.id='builderDrawerTab240-'+t.dataset.drawerKind;if(t.getAttribute('role')!=='tab')t.setAttribute('role','tab');
  if(t.getAttribute('aria-controls')!==body.id)t.setAttribute('aria-controls',body.id);if(!t.hasAttribute('aria-selected'))t.setAttribute('aria-selected','false');
  const stop=t===(active||tabs[0])?'0':'-1';if(t.getAttribute('tabindex')!==stop)t.setAttribute('tabindex',stop)}
 if(active&&body.getAttribute('aria-labelledby')!==active.id)body.setAttribute('aria-labelledby',active.id)}
const drawerSoon240=later(syncDrawerTabs240);
try{if(DRAWER240){new MutationObserver(drawerSoon240).observe(DRAWER240.querySelector('.builderDrawerTabs'),{childList:true,subtree:true,attributes:true,attributeFilter:['aria-selected']});
 DRAWER240.querySelector('.builderDrawerTabs').addEventListener('keydown',e=>{const tab=e.target.closest('[role="tab"]');if(!tab||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  const tabs=[...tab.parentElement.querySelectorAll('[role="tab"]')].filter(t=>!t.hidden&&t.checkVisibility()),i=tabs.indexOf(tab);if(i<0)return;e.preventDefault();
  const next=tabs[e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length];next.click();next.focus();syncDrawerTabs240()});
 syncDrawerTabs240()}}catch(e){warn(e)}

// ---- Lists with no name, and tables that scroll with nothing in them to focus. Each list is named by what it chooses;
// each wide table's frame takes focus, so the arrow keys scroll it, and is named by its table. The panels draw these as
// they open, so they are named after each change to the Builder, in the next frame.
const SELECT_NAMES240={inventoryAggregateBy:'Aggregate inventory by',builderTemplateSelect:'Connection template',rulesStatus:'Show rules with status',networkPlane:'Show flows on plane'};
const SCROLLERS240=[['.inventoryTableWrap','Inventory table'],['.networkMatrixWrap','Network allow-list matrix'],['.builderPresentationStage','Presentation']];
function syncLabels240(){for(const [id,name] of Object.entries(SELECT_NAMES240)){const s=document.getElementById(id);if(s&&!s.labels?.length&&s.getAttribute('aria-label')!==name)s.setAttribute('aria-label',name)}
 for(const [sel,name] of SCROLLERS240)for(const w of document.querySelectorAll(sel)){const scrolls=w.scrollWidth>w.clientWidth+1||w.scrollHeight>w.clientHeight+1;
  if(scrolls&&w.getAttribute('tabindex')!=='0'){w.setAttribute('tabindex','0');w.setAttribute('role','region');w.setAttribute('aria-label',name)}
  else if(!scrolls&&w.getAttribute('tabindex')==='0'){w.removeAttribute('tabindex');w.removeAttribute('role');w.removeAttribute('aria-label')}}}
const labelsSoon240=later(syncLabels240);
try{new MutationObserver(labelsSoon240).observe(builderRoot240,{childList:true,subtree:true});
 const pres=()=>{const o=document.getElementById('builderPresentationOverlay');if(o&&!o.dataset.watch240){o.dataset.watch240='1';new MutationObserver(labelsSoon240).observe(o,{childList:true,subtree:true,attributes:true,attributeFilter:['class']})}};
 new MutationObserver(pres).observe(document.body,{childList:true});pres();addEventListener('resize',labelsSoon240);syncLabels240()}catch(e){warn(e)}

// ---- A card's actions menu: opened from its button, or from the card with Shift+F10 or the menu key, it takes focus to its
// first action, as Enter on the card already did (the arrow keys, Home and End move through it); closed with focus in it,
// it gives focus back to what opened it, or to the card when that was the button, which shows only on hover.
let menuOpener240=null;
try{const objMenu=document.getElementById('builderObjectMenu');
 const showBefore240=showBuilderObjectMenu;showBuilderObjectMenu=function(context,anchor,point,...rest){const from=document.activeElement;const r=showBefore240.call(this,context,anchor,point,...rest);
  if(objMenu&&!objMenu.hidden){menuOpener240=from instanceof Element&&from!==document.body?from:anchor instanceof Element?anchor:null;
   if(from?.matches?.('[data-card-menu163],#builderTree .builderNode')&&!objMenu.contains(document.activeElement))objMenu.querySelector('[data-object-action]')?.focus()}
  return r};
 const hideBefore240=hideBuilderObjectMenu;hideBuilderObjectMenu=function(...a){const had=!!objMenu&&!objMenu.hidden&&objMenu.contains(document.activeElement),from=menuOpener240;const r=hideBefore240.apply(this,a);
  if(objMenu&&!objMenu.hidden)return r;menuOpener240=null;
  if(had&&from){const id=from.dataset?.cardMenu163||from.dataset?.builderNode;const back=from.isConnected&&from.checkVisibility()?from:id?document.querySelector(`#builderTree [data-card-menu163="${id}"],#builderTree [data-builder-node="${id}"]`):null;back?.focus()}
  return r}}catch(e){warn(e)}

// ---- The About text (ⓘ) closes with Escape, from its button or from within it, and focus stays on the button. (On the
// window, so it comes before the page's own Escape handlers.)
addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented)return;const btn=document.querySelector('.builderInfo159'),text=document.getElementById('builderInfoText159');
 if(!btn||btn.getAttribute('aria-expanded')!=='true'||!(e.target===btn||text?.contains(e.target)))return;e.preventDefault();e.stopPropagation();btn.click();btn.focus()},true);

// ---- The canvas search: Escape clears it, and focus stays in it (clearing redraws the Builder, and focus was lost).
try{const clearBefore240=clearBuilderSearchFocus;clearBuilderSearchFocus=function(...a){const was=document.activeElement?.id==='builderSearchInput';const r=clearBefore240.apply(this,a);
 if(was&&document.activeElement?.id!=='builderSearchInput')document.getElementById('builderSearchInput')?.focus();return r}}catch(e){warn(e)}

// ---- Help › Canvas controls and shortcuts: the card it shows is a non-modal dialog named by what it is. Opened from the
// menu, it takes focus to its Got it button; Escape or Got it closes it and gives focus back to the Help menu's button.
let helpFrom240=null,menuAt240=0,menuFrom240=null;
// Only Help › Canvas controls arms it: the page shows the card by itself too, and other items' panels keep their focus.
document.addEventListener('click',e=>{const item=e.target.closest?.('.builderMenuBar198 .mbItem198');if(item&&/Canvas controls/.test(item.textContent)){menuAt240=performance.now();menuFrom240=item.closest('.builderMenu')?.querySelector(':scope>summary')||null}},true);
function syncHelp240(){for(const pop of document.querySelectorAll('.builderSpaceHelpPopover140')){if(pop.getAttribute('role')!=='dialog'){pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Canvas controls and shortcuts')}
 const shown=pop.checkVisibility()&&getComputedStyle(pop).display!=='none';
 if(shown&&!pop.dataset.shown240){pop.dataset.shown240='1';if(performance.now()-menuAt240<1500&&menuFrom240){helpFrom240=menuFrom240;pop.querySelector('.builderHelpGotIt163')?.focus()}}
 else if(!shown&&pop.dataset.shown240){delete pop.dataset.shown240;const back=helpFrom240;helpFrom240=null;if(back&&(document.activeElement===document.body||!document.activeElement))back.focus()}}}
const helpSoon240=later(syncHelp240);
try{for(const pop of document.querySelectorAll('.builderSpaceHelpPopover140'))new MutationObserver(helpSoon240).observe(pop,{attributes:true,attributeFilter:['style','hidden','class']});
 document.addEventListener('click',e=>{if(/Canvas controls/.test(e.target.closest?.('.builderMenuBar198 .mbItem198')?.textContent||''))setTimeout(syncHelp240,0)});syncHelp240()}catch(e){warn(e)}
addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented)return;const pop=e.target.closest?.('.builderSpaceHelpPopover140');if(!pop)return;
 e.preventDefault();e.stopPropagation();const back=helpFrom240;pop.querySelector('.builderHelpGotIt163')?.click();setTimeout(()=>{syncHelp240();if(document.activeElement===document.body||pop.contains(document.activeElement))(back||document.querySelector('.builderMenuBar198 .builderMenu summary'))?.focus()},0)},true);

// ---- The find, review and group panels (Bulk edit, Containers and the rest): Escape closes the open one, as before, and
// focus goes back to what opened it, the menu's button or the dock's toggle, where it was dropped or sent to the canvas.
// Any Escape in the Builder that leaves focus nowhere does the same.
let panelFrom240=null;
document.addEventListener('click',e=>{const t=e.target.closest?.('.builderDensityToggle,.builderMenuBar198 .mbItem198');if(t)panelFrom240=t.matches('.mbItem198')?t.closest('.builderMenu')?.querySelector(':scope>summary')||null:t},true);
// The page's own Escape handler for these panels runs first and marks the key handled: this looks only at where focus ends.
addEventListener('keydown',e=>{if(e.key!=='Escape'||!builderRoot240?.contains(e.target))return;const from=e.target,back=panelFrom240,
 rescue=()=>{const a=document.activeElement,gone=!(from.isConnected&&from.checkVisibility());
  // Focus nowhere; or on the canvas, where the page sends focus meant for a panel's hidden toggle, once the panel has closed.
  // (Elsewhere the page sends focus to the canvas on purpose: the docked palette, the drawers of a narrow window.)
  if(a&&a!==document.body&&!(gone&&a!==from&&a.matches?.('.builderCanvas')&&from.closest?.('.builderDensityPanels')))return;if(!gone){from.focus();return}
  const dock=from.closest?.('details')?.id?document.querySelector(`.builderDensityToggle[aria-controls="${from.closest('details').id}"]`):null;
  (back?.checkVisibility()?back:dock?.checkVisibility()?dock:null)?.focus()};
 // Now, and again once the Builder has redrawn: clearing a selection redraws the Inspector a frame or two later.
 setTimeout(rescue,0);setTimeout(rescue,150)},true);
})();
