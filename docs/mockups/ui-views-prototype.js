(function(){
'use strict';
// Build 241: every view outside the Builder, checked as Build 240 checked the Builder: each view and its states, OV's
// pages in both its themes, and a phone. This build's edits fix most of what that found; this block does the rest.
// The block sets no globals.
const warn=e=>console.warn('Build 241',e);
// Runs f once in the next frame, however often it is asked for before then.
const later=f=>{let id=0;return()=>{if(!id)id=requestAnimationFrame(()=>{id=0;try{f()}catch(e){warn(e)}})}};

// ---- Boxes that scroll with nothing in them to focus, which a keyboard couldn't scroll: the Failure Lab's stage map, the
// glossary, the route on a phone, the custody path, the walkthrough's before and after, the combined boundaries, and the
// evidence pack's and report's previews. While one scrolls it takes focus, so the arrow keys scroll it, and where it has
// no name of its own it is a region named for what it shows. Build 240 did the same for the Builder's.
const SCROLLERS241=[['#failureLab .failureMap',''],['.gloss238Body','Glossary entries'],['#routeDiagram',''],['.custodyMap','Custody path'],
 ['.walkCode:not(.after)','Configuration before the change'],['.walkCode.after','Configuration after the change'],
 ['.combinedOverlayCanvas','Combined boundaries'],['#manifestPreview','Manifest preview'],['#reportPreview','Report preview']];
function syncScrollers241(){for(const [sel,name] of SCROLLERS241)for(const w of document.querySelectorAll(sel)){
 const scrolls=w.scrollWidth>w.clientWidth+1||w.scrollHeight>w.clientHeight+1,mine=w.dataset.scroll241;
 if(scrolls&&!mine&&!w.hasAttribute('tabindex')){w.tabIndex=0;let set='focus';
  if(name&&!w.hasAttribute('role')&&!w.hasAttribute('aria-label')){w.setAttribute('role','region');w.setAttribute('aria-label',name);set='region'}
  w.dataset.scroll241=set}
 else if(!scrolls&&mine){w.removeAttribute('tabindex');if(mine==='region'){w.removeAttribute('role');w.removeAttribute('aria-label')}delete w.dataset.scroll241}}}
const scrollersSoon241=later(syncScrollers241);
// They are drawn as their views, pages and dialogs open: checked again after each change there, and when the window resizes.
try{for(const id of ['operationsContent','failureLab','routeDiagram']){const el=document.getElementById(id);if(el)new MutationObserver(scrollersSoon241).observe(el,{childList:true,subtree:true})}
 const gloss=document.querySelector('dialog.gloss238');if(gloss)new MutationObserver(scrollersSoon241).observe(gloss,{attributes:true,attributeFilter:['open']});
 document.getElementById('gloss238Find')?.addEventListener('input',scrollersSoon241);
 const switchBefore241=switchView;switchView=function(...a){const r=switchBefore241.apply(this,a);scrollersSoon241();return r};
 addEventListener('resize',scrollersSoon241);syncScrollers241()}catch(e){warn(e)}
})();
