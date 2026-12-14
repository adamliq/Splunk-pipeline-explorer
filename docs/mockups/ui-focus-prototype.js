(function(){
'use strict';
// Build 243: where keyboard focus lands. The block sets no global variables; in the Builder it wraps scrollIntoView
// for the diagram's own elements (as the page already wraps focus), and the Builder's drawBuilderDrawer.
const warn=e=>console.warn('Build 243',e);
const safe=f=>(...a)=>{try{return f(...a)}catch(e){warn(e)}};

// ---- Focus not hidden under what sticks. The page's toolbar (search, pipelines, views) sticks to the top of the window
// as the page scrolls, and so do others in their views: Matrix's follow bar and the column heads of its tables, Config's
// file heads, OV's tabs and the first columns of its wide tables. A control reached with Shift+Tab, or one the page
// scrolled to, could end up under one of them, out of sight. Two parts:
// 1. While the toolbar sticks, the page keeps its height clear at the top whenever it scrolls something into view
//    (scroll-padding-top on the page). On a phone, where the toolbar scrolls away with the page, nothing changes. The
//    same height is in --clear243, for the page's own scroll margins that held the toolbar's height (Flow's stages,
//    Operate's packs): they take it off theirs, so what they scroll to stops where it did.
const bar=document.querySelector('.shell>.toolbar');
function clearTop(){
 const root=document.documentElement;
 const cs=bar&&getComputedStyle(bar),sticks=!!cs&&(cs.position==='sticky'||cs.position==='fixed')&&bar.checkVisibility();
 if(!sticks){root.style.removeProperty('scroll-padding-top');root.style.removeProperty('--clear243');return}
 const clear=Math.ceil((parseFloat(cs.top)||0)+bar.getBoundingClientRect().height+8)+'px';
 root.style.setProperty('scroll-padding-top',clear);root.style.setProperty('--clear243',clear);
}
// 2. When keyboard focus lands on a control that its own scroll box has left mostly out of sight, or that something
//    stuck to an edge covers, the boxes that scroll under it move the control into view and clear, with 8 px to spare.
//    What sticks is found from the page's own styles: any element a rule makes sticky or fixed. Focus from a pointer
//    moves nothing.
const STICKY_SEL243=(()=>{const sel=new Set();
 const walk=rules=>{for(const r of rules){if(r instanceof CSSStyleRule&&/sticky|fixed/.test(r.style.position))sel.add(r.selectorText);
  if(r.cssRules&&r.cssRules.length)walk(r.cssRules)}};
 for(const sh of document.styleSheets){try{walk(sh.cssRules)}catch(e){}}
 return [...sel,'[style*="sticky"]','[style*="fixed"]'].filter(s=>{try{document.querySelector(s);return true}catch(e){return false}}).join(',')})();
// The box a sticky element sticks within: its nearest ancestor that clips or scrolls, else the page.
const scrollerOf=(s,axis)=>{for(let a=s.parentElement;a&&a!==document.body&&a!==document.documentElement;a=a.parentElement){
 const o=getComputedStyle(a)[axis==='y'?'overflowY':'overflowX'];if(o!=='visible')return a}return null};
const MARGIN=8;
function uncover(e){
 if(!(e instanceof Element)||e!==document.activeElement||!e.isConnected||!e.matches(':focus-visible'))return;
 let r=e.getBoundingClientRect();if(r.width<1&&r.height<1)return;
 // First, a control its own scroll box has left mostly out of sight: on a phone, Shift+Tab onto a view tab in the
 // toolbar's row leaves Chromium's row where it was, the tab 6 px in view, the rest under the search button. The boxes
 // that scroll round it bring it all into view, if it fits in them.
 for(let a=e.parentElement;a&&a!==document.body&&a!==document.documentElement;a=a.parentElement){
  const cs=getComputedStyle(a),sx=/auto|scroll/.test(cs.overflowX)&&a.scrollWidth>a.clientWidth,sy=/auto|scroll/.test(cs.overflowY)&&a.scrollHeight>a.clientHeight;
  if(!sx&&!sy)continue;const b=a.getBoundingClientRect(),L=b.left+a.clientLeft,T=b.top+a.clientTop,R=L+a.clientWidth,B=T+a.clientHeight;
  const out=(sx&&(r.left<L-1||r.right>R+1)&&r.width<=a.clientWidth)||(sy&&(r.top<T-1||r.bottom>B+1)&&r.height<=a.clientHeight);
  if(out){e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});r=e.getBoundingClientRect();break}}
 // How far each box must move the control: down (or up) clear of what sticks to its top (or bottom), right (or left)
 // clear of what sticks to its left (or right).
 const moves=new Map();const need=(box,axis,d)=>{const k=box||window,m=moves.get(k)||{x:0,y:0};
  if(Math.abs(d)>Math.abs(m[axis]))m[axis]=d;moves.set(k,m)};
 for(const s of document.querySelectorAll(STICKY_SEL243)){
  if(s===e||s.contains(e)||e.contains(s))continue;
  const b=s.getBoundingClientRect();if(b.width<1||b.height<1||b.right<=r.left||b.left>=r.right||b.bottom<=r.top||b.top>=r.bottom)continue;
  const cs=getComputedStyle(s);if(!/sticky|fixed/.test(cs.position)||cs.visibility==='hidden'||+cs.opacity===0||!s.checkVisibility())continue;
  const fixed=cs.position==='fixed';
  // Stuck to the top and over the control's upper half: it covers from above (Config's file heads stick a few px below
  // their list's edge, over a line the browser put at that edge). The same for the bottom, the left and the right.
  const cy=(r.top+r.bottom)/2,cx=(r.left+r.right)/2;
  if(cs.top!=='auto'&&b.top<=cy)need(fixed?null:scrollerOf(s,'y'),'y',-(b.bottom-r.top+MARGIN));
  else if(cs.bottom!=='auto'&&b.bottom>=cy)need(fixed?null:scrollerOf(s,'y'),'y',r.bottom-b.top+MARGIN);
  else if(cs.left!=='auto'&&b.left<=cx)need(fixed?null:scrollerOf(s,'x'),'x',-(b.right-r.left+MARGIN));
  else if(cs.right!=='auto'&&b.right>=cx)need(fixed?null:scrollerOf(s,'x'),'x',r.right-b.left+MARGIN)}
 for(const [box,m] of moves)(box===window?window:box).scrollBy({left:m.x,top:m.y,behavior:'instant'});
}
// After the browser's own scrolling to the control, in the next frame, and again once any smooth scrolling is over.
document.addEventListener('focusin',ev=>{const e=ev.target;requestAnimationFrame(safe(()=>uncover(e)));setTimeout(safe(()=>uncover(e)),350)},true);
try{if(bar)new ResizeObserver(safe(clearTop)).observe(bar);addEventListener('resize',safe(clearTop));
 const switchBefore243=switchView;switchView=function(...a){const r=switchBefore243.apply(this,a);safe(clearTop)();return r};
 clearTop()}catch(e){warn(e)}
})();
(function(){
'use strict';
const warn=e=>console.warn('Build 243',e);
const safe=f=>(...a)=>{try{return f(...a)}catch(e){warn(e)}};

// ---- The Builder's menus close when focus leaves them. A menu (File, Edit, View ...) closed on a click elsewhere or
// on Escape, but not when Tab took focus out of it: it stayed open over the toolbar and the canvas, and Tab went on to
// the Zoom buttons and review markers under it, out of sight.
document.addEventListener('focusin',safe(ev=>{const t=ev.target;if(!(t instanceof Element))return;
 for(const m of document.querySelectorAll('.builderMenu[open]'))if(!m.contains(t))m.open=false}),true);

// ---- The canvas box stays put. It clips what lies past its edges and pans the diagram with a transform; but when
// keyboard focus lands on a card past an edge, the browser scrolls the box itself to show it, and what is laid over
// the canvas goes with it: the drawer of topology tools slid away, half out of sight, and each further Tab took it
// further. The scroll becomes the same pan of the diagram, and the box goes back (in keepInView, below): the card stays
// where the browser put it, and the drawer, the minimap and the zoom buttons stay put.
const pan=(dx,dy)=>{if(typeof state!=='object'||!state.builderViewport||typeof applyBuilderViewport!=='function')return false;
 state.builderViewport.x+=dx;state.builderViewport.y+=dy;applyBuilderViewport();return true};
function unscroll(c){const x=c.scrollLeft,y=c.scrollTop;if(!x&&!y)return;c.scrollLeft=0;c.scrollTop=0;pan(-x,-y)}

// ---- The diagram leaves the Tab order while the drawer covers the canvas. In a window 760 px wide or less the drawer
// of topology tools fills the canvas: the cards, links and markers under it can be neither seen nor clicked, but Tab
// went on to them, out of sight. While the drawer lies over nine tenths of the canvas or more, the diagram is inert, as
// what lies under a sheet is; with the drawer closed, or beside the diagram in a wider window, it is back.
function coverSync(){
 const c=document.querySelector('.builderCanvas'),t=document.getElementById('builderTree'),d=document.getElementById('builderInspectorDrawer');if(!c||!t)return;
 let cover=false;
 if(d&&d.classList.contains('open')&&d.checkVisibility()){const a=c.getBoundingClientRect(),b=d.getBoundingClientRect();
  cover=a.width*a.height>0&&Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top))>=.9*a.width*a.height}
 if(t.inert===cover)return;
 // Focus on a card the drawer has just covered goes to the drawer's chosen tool, not to the page's top.
 const had=t.contains(document.activeElement);t.inert=cover;
 if(cover&&had)d.querySelector('[data-drawer-kind].active,[data-drawer-kind],#builderDrawerClose')?.focus({preventScroll:true})}
// In step with the drawer as it opens and closes, at once (closing it gives focus back to a card at once), and with
// the canvas's and the drawer's sizes as the window changes. The Builder calls drawBuilderDrawer on every redraw:
// only a change of open or closed is acted on, so a redraw measures nothing.
let drawerOpen243=null;
try{const drawBefore243=drawBuilderDrawer;drawBuilderDrawer=function(...a){const r=drawBefore243.apply(this,a);
  const d=document.getElementById('builderInspectorDrawer'),open=!!d&&d.classList.contains('open');if(open!==drawerOpen243){drawerOpen243=open;safe(coverSync)()}return r};
 const ro=new ResizeObserver(safe(coverSync));for(const e of [document.querySelector('.builderCanvas'),document.getElementById('builderInspectorDrawer')])if(e)ro.observe(e);
 coverSync()}catch(e){warn(e)}

// ---- The canvas keeps what has keyboard focus in view. Topology tools (History, Review, Inventory and the others) open
// in a drawer over the right of the canvas, and the cards, links and markers under it stay in the Tab order: focus went
// to them out of sight. And a card past the canvas's edge, panned or zoomed away, took focus where it couldn't be seen.
// When keyboard focus lands on part of the diagram outside the open part of the canvas (the canvas, less the drawer
// where one is open), the canvas pans the least it can to bring it in, with 16 px to spare, as a drag would. Focus from
// a pointer moves nothing.
const ROOM=16;
// The open part of the canvas, for a box r: the canvas, or, with a drawer or panel laid over a quarter or more of it,
// the largest part beside it that the box fits.
function openPart(canvas,tree,r){
 const c=canvas.getBoundingClientRect();let open={l:c.left,r:c.right,t:c.top,b:c.bottom};
 const over=[...canvas.children].find(o=>o!==tree&&!o.contains(tree)&&o.checkVisibility()&&/absolute|fixed/.test(getComputedStyle(o).position)&&
  (b=>Math.max(0,Math.min(b.right,c.right)-Math.max(b.left,c.left))*Math.max(0,Math.min(b.bottom,c.bottom)-Math.max(b.top,c.top))>=c.width*c.height/4)(o.getBoundingClientRect()));
 if(over){const o=over.getBoundingClientRect();
  const free=[{l:c.left,r:o.left,t:c.top,b:c.bottom},{l:o.right,r:c.right,t:c.top,b:c.bottom},{l:c.left,r:c.right,t:c.top,b:o.top},{l:c.left,r:c.right,t:o.bottom,b:c.bottom}]
   .filter(f=>f.r-f.l>=Math.min(r.width,160)+2*ROOM&&f.b-f.t>=Math.min(r.height,120)+2*ROOM).sort((a,b)=>(b.r-b.l)*(b.b-b.t)-(a.r-a.l)*(a.b-a.t))[0];
  if(free)open=free}
 return {open,over}}
// The least move that puts a..b inside lo..hi: its near edge at the far side's room if it is bigger than the room left.
const fit=(lo,hi,a,b)=>b-a>hi-lo-2*ROOM?lo+ROOM-a:a<lo+ROOM?lo+ROOM-a:b>hi-ROOM?hi-ROOM-b:0;
function keepInView(e){
 if(!(e instanceof Element)||e!==document.activeElement||!e.matches(':focus-visible'))return;
 const tree=document.getElementById('builderTree'),canvas=e.closest('.builderCanvas');
 if(!tree||!canvas||!tree.contains(e)||typeof state!=='object'||!state.builderViewport||typeof applyBuilderViewport!=='function')return;
 unscroll(canvas);
 const r=e.getBoundingClientRect();if(r.width<1&&r.height<1)return;
 const {open,over}=openPart(canvas,tree,r);
 let dx=fit(open.l,open.r,r.left,r.right),dy=fit(open.t,open.b,r.top,r.bottom);
 // Then the canvas's small boxes (the minimap, the hint on how to move about): where one would lie over the middle of
 // it, the least further move that takes it off, staying in the open part.
 const at={l:r.left+dx,r:r.right+dx,t:r.top+dy,b:r.bottom+dy},mx=(at.l+at.r)/2,my=(at.t+at.b)/2;
 const small=[...canvas.children].find(o=>o!==tree&&!o.contains(tree)&&o!==over&&o.checkVisibility()&&/absolute|fixed/.test(getComputedStyle(o).position)&&
  (b=>mx>=b.left&&mx<=b.right&&my>=b.top&&my<=b.bottom)(o.getBoundingClientRect()));
 if(small){const o=small.getBoundingClientRect();
  const ways=[[o.left-ROOM-at.r,0],[o.right+ROOM-at.l,0],[0,o.top-ROOM-at.b],[0,o.bottom+ROOM-at.t]]
   .filter(([x,y])=>at.l+x>=open.l&&at.r+x<=open.r&&at.t+y>=open.t&&at.b+y<=open.b).sort((a,b)=>Math.abs(a[0])+Math.abs(a[1])-Math.abs(b[0])-Math.abs(b[1]));
  if(ways.length){dx+=ways[0][0];dy+=ways[0][1]}}
 if(dx||dy)pan(dx,dy);
}
document.addEventListener('focusin',ev=>{const e=ev.target;requestAnimationFrame(safe(()=>keepInView(e)))},true);

// ---- Bringing part of the diagram into view pans the diagram. The Builder shows a card from Inventory, Rules or a
// network path by scrolling it to the middle (scrollIntoView), and in the canvas that too scrolled the box: the drawer
// slid away, and a card left of or above the box's corner could not be reached at all. For an element of the diagram,
// the page scrolls to show the canvas as before, and the diagram pans to put the element where it was asked (the
// middle, an edge, or the nearest place) in the open part of the canvas. Anything else scrolls as it always has.
const scrollBefore243=Element.prototype.scrollIntoView;
Element.prototype.scrollIntoView=function(arg){
 const tree=document.getElementById('builderTree'),canvas=tree&&tree.closest('.builderCanvas');
 if(!canvas||this===tree||!tree.contains(this)||!canvas.getClientRects().length||typeof state!=='object'||!state.builderViewport||typeof applyBuilderViewport!=='function')
  return scrollBefore243.apply(this,arguments);
 try{
  const o=arg&&typeof arg==='object'?arg:{block:arg===false?'end':'start',inline:'nearest'};
  scrollBefore243.call(canvas,{block:'nearest',inline:'nearest',behavior:o.behavior==='smooth'?'smooth':'instant'});unscroll(canvas);
  const r=this.getBoundingClientRect();if(r.width<1&&r.height<1)return;
  const {open}=openPart(canvas,tree,r);
  const to=(lo,hi,a,b,how)=>how==='center'?(lo+hi)/2-(a+b)/2:how==='start'?lo+ROOM-a:how==='end'?hi-ROOM-b:fit(lo,hi,a,b);
  const dx=to(open.l,open.r,r.left,r.right,o.inline||'nearest'),dy=to(open.t,open.b,r.top,r.bottom,o.block||'start');
  if(Math.abs(dx)>=.5||Math.abs(dy)>=.5)pan(dx,dy);
 }catch(e){warn(e)}
};
})();
