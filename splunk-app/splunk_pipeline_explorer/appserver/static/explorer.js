// Splunk Pipeline Explorer: shows the app's page (appserver/static/explorer.html, which is index.html) full screen, in a
// frame that fills the window; the view hides Splunk's bar and the app's menu. Splunk strips iframes from a dashboard's
// own HTML (web.conf, dashboard_html_allow_embeddable_content, off by default), so this script, part of the app, makes
// the frame; it shows only the app's own page, from Splunk Web's own origin. It imports nothing and sets no globals.
//
// It also gives the page a Back to Splunk button, first in the page's header. The button is the app's alone: the page's
// file is unchanged, so the site, and the page opened on its own, have none.
(function () {
  'use strict';
  // tools/build-splunk-app.py stamps the version here, as in the view and nav: Splunk Web tells browsers to keep an
  // app's static files for a year, so each version of the page has its own address.
  var PAGE = 'explorer.html?v=1.241.0';
  var APP = 'splunk_pipeline_explorer';
  var SVG = 'http://www.w3.org/2000/svg';

  // /<root>/<locale>/app/<app>/<view>  ->  /<root>/<locale>/
  function root() {
    var m = window.location.pathname.match(new RegExp('^(.*/)app/' + APP + '(/|$)'));
    return m ? m[1] : '/';
  }

  function pageUrl() {
    return root() + 'static/app/' + APP + '/' + PAGE;
  }

  function home() {
    return root() + 'app/launcher/home';
  }

  // Back to Splunk goes back to the Splunk page the Explorer was opened from, as the browser's Back button would, or else
  // to Splunk's home. Splunk Web sends no referrer (its pages set <meta name="referrer" content="never">), so the page
  // before is found in this tab's history, through the browser's Navigation API, which lists only this site's pages.
  // For the same reason the API gives a Splunk page's address as null. A page that does show its address must be under
  // Splunk Web's root, and not a static file or this app's own address, which would open the Explorer again.
  // Returns the address, '' for a Splunk page whose address is hidden, or null if there is no page to go back to.
  function before() {
    try {
      var nav = window.navigation;
      var i = nav.currentEntry.index;
      if (!(i > 0)) return null;
      var entry = nav.entries()[i - 1];
      if (entry.url === null) return '';
      var url = new URL(entry.url);
      var path = url.pathname;
      if (url.origin !== window.location.origin || path.indexOf(root()) !== 0) return null;
      if (/\/static\//.test(path) || new RegExp('/app/' + APP + '(/explorer)?/?$').test(path)) return null;
      return url.href;
    } catch (e) {
      return null;
    }
  }

  // A plain click goes back through the tab's history, so the page comes back as it was left. Other clicks, for a new tab
  // or window, follow the link's address. Before going back it notes the history entry it goes back to, for cameBack.
  var BACK = 'splunkPipelineExplorerApp.backTo';
  function goBack(e) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || before() === null) return;
    e.preventDefault();
    try { window.sessionStorage.setItem(BACK, String(window.navigation.currentEntry.index - 1)); } catch (err) { /* no note, no guard */ }
    window.history.back();
  }

  // Whether the page Back to Splunk went back to sent the browser straight back here: the Explorer has loaded on that
  // same history entry, by going back. The login page does this when it was asked to open the Explorer, as it is when
  // someone signs in on the way to it. The browser's Forward button, back to the Explorer's own entry, is not this.
  function cameBack() {
    var note = null;
    try {
      note = window.sessionStorage.getItem(BACK);
      window.sessionStorage.removeItem(BACK);
    } catch (e) { return false; }
    if (note === null) return false;
    try {
      var how = window.performance.getEntriesByType('navigation')[0];
      return how.type === 'back_forward' && window.navigation.currentEntry.index === Number(note);
    } catch (e) {
      return false;
    }
  }

  // The button is a link. It looks like the page's Glossary button, with an arrow for its sign. Its name is always Back to
  // Splunk, however much of its label shows (see arrange).
  function backLink(doc, id) {
    var a = doc.createElement('a');
    a.id = id;
    a.className = 'pe-back';
    a.href = before() || home();
    a.setAttribute('aria-label', 'Back to Splunk');
    a.addEventListener('click', goBack);
    var svg = doc.createElementNS(SVG, 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var arrow = doc.createElementNS(SVG, 'path');
    arrow.setAttribute('d', 'M13 8H3.5M7.5 4 3.5 8l4 4');
    svg.appendChild(arrow);
    var text = doc.createElement('span');
    text.className = 'pe-back-text';
    var start = doc.createElement('span');
    start.className = 'pe-back-start';
    start.textContent = 'Back to ';
    text.appendChild(start);
    text.appendChild(doc.createTextNode('Splunk'));
    a.appendChild(svg);
    a.appendChild(text);
    return a;
  }

  // The button's styles, added to the page in the frame and scoped to it. They follow the Glossary button's at each
  // width. In the Builder and OV the page lays its view tabs over the header from a fixed place, so they move along by
  // the room the button takes (--pe-back-room, set by arrange).
  var STYLE = [
    'html.pe-in-splunk .pe-back{flex:none;align-self:center;display:inline-flex;align-items:center;gap:6px;box-sizing:border-box;padding:7px 11px;border:1px solid #5b7489;border-radius:9px;background:rgba(12,23,34,.7);color:var(--text,#edf5fb);font-family:inherit;font-size:.78rem;font-weight:600;line-height:1.2;text-decoration:none;white-space:nowrap;cursor:pointer}',
    'html.pe-in-splunk .pe-back:hover{border-color:var(--cyan,#57c7e8);color:var(--text,#edf5fb);text-decoration:none}',
    'html.pe-in-splunk .pe-back:focus-visible{outline:2px solid #57c7e8;outline-offset:2px}',
    'html.pe-in-splunk .pe-back svg{flex:none;width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
    'html.pe-in-splunk .pe-back-short .pe-back-start,html.pe-in-splunk .pe-back-arrow .pe-back-text{display:none}',
    '@media(max-width:820px){html.pe-in-splunk .pe-back{padding:6px 10px;min-height:32px}}',
    '@media(min-width:761px){html.pe-in-splunk body:is([data-view="builder"],[data-view="ov"]) .pe-back{padding:6px 10px;min-height:0}',
    ' html.pe-in-splunk body:is([data-view="builder"],[data-view="ov"]) .shell>.toolbar{margin-left:var(--pe-back-room,0px)}}',
    '@media print{html.pe-in-splunk .pe-back{display:none}}',
    // While the button is over the frame, what the keyboard scrolls to stays above it.
    'html.pe-in-splunk.pe-back-over{scroll-padding-bottom:56px}'
  ].join('\n');

  // Shows as much of the button as the header has room for: all of Back to Splunk, else "Splunk", else the arrow alone.
  // Room means the header is no taller than it is without the button and, in the Builder and OV, the view tabs scroll no
  // further. Whatever the form, it must leave the header clear: nothing pushed past its edge, squeezed to nothing,
  // spilling out of its own box or overlapping another part, and the page not scrolling sideways. Where no form has room,
  // as on a phone, the clear one that costs least shows: the header grows as little as it can, then the tabs scroll as
  // little further, and of two that cost alike, the longer. Measured, not set by width, since fonts differ from one
  // computer to the next. Where no form is clear, or the page hides its header, as OV does on a narrow screen, the button
  // goes over the frame instead.
  var LABELS = ['', 'pe-back-short', 'pe-back-arrow'];
  function arrange(doc, a, header) {
    var hidden = !header.getClientRects().length;
    overFrame(doc, hidden);
    if (hidden) return;
    var page = doc.documentElement;
    var tabs = doc.querySelector('.shell>.toolbar .seg');
    var look = function () {
      var widths = [], spills = [], boxes = [], overlaps = 0;
      for (var k = 0; k < header.children.length; k++) {
        var part = header.children[k];
        if (part === a) continue;
        var box = part.getBoundingClientRect();
        widths.push(box.width);
        spills.push(part.scrollWidth > part.clientWidth + 1);
        for (var j = 0; j < boxes.length; j++) {
          var o = boxes[j];
          if (box.width && o.width && box.left < o.right - 0.5 && o.left < box.right - 0.5 && box.top < o.bottom - 0.5 && o.top < box.bottom - 0.5) overlaps++;
        }
        boxes.push(box);
      }
      return {
        height: header.getBoundingClientRect().height,
        wide: Math.max(0, header.scrollWidth - header.clientWidth) + Math.max(0, page.scrollWidth - page.clientWidth),
        tabs: tabs ? Math.max(0, tabs.scrollWidth - tabs.clientWidth) : 0,
        widths: widths,
        spills: spills,
        overlaps: overlaps
      };
    };
    var show = function (i) {
      a.classList.remove('pe-back-short', 'pe-back-arrow');
      if (LABELS[i]) a.classList.add(LABELS[i]);
      // The room in the Builder and OV: the button's width and the header's 8 px gap there.
      page.style.setProperty('--pe-back-room', Math.ceil(a.getBoundingClientRect().width + 8) + 'px');
    };
    a.style.display = 'none';
    page.style.setProperty('--pe-back-room', '0px');
    var base = look();
    a.style.display = '';
    var best = -1, least = null;
    for (var i = 0; i < LABELS.length; i++) {
      show(i);
      var now = look();
      var clear = now.wide <= base.wide + 1 && now.overlaps <= base.overlaps &&
        now.widths.every(function (w, k) { return w >= 1 || !(base.widths[k] >= 1); }) &&
        now.spills.every(function (s, k) { return !s || base.spills[k]; });
      if (!clear) continue;
      var taller = Math.max(0, now.height - base.height), further = Math.max(0, now.tabs - base.tabs);
      if (taller <= 0.5 && further <= 1) { best = i; break; }
      if (!least || taller < least.taller - 0.5 || (taller <= least.taller + 0.5 && further < least.further - 1)) {
        best = i;
        least = { taller: taller, further: further };
      }
    }
    // No form leaves the header clear (at 320 px, any of them squeezes the page's title narrower than its longest word):
    // the button goes over the frame instead, and the header is as the page draws it.
    if (best < 0) {
      a.style.display = 'none';
      page.style.setProperty('--pe-back-room', '0px');
      overFrame(doc, true);
      return;
    }
    show(best);
    if (a.classList.contains('pe-back-arrow')) a.title = 'Back to Splunk';
    else a.removeAttribute('title');
  }

  // Puts the button first in the page's header once the page has loaded, and fits it again when the window's size or the
  // page's view changes. If the page has no such header, or hides it, the button goes over the frame instead, at the
  // window's bottom left, so there is always a way back.
  function addBack(frame) {
    var doc = null;
    try { doc = frame.contentDocument; } catch (e) { doc = null; }
    var header = doc && doc.querySelector('.shell>header');
    if (!header) { floatBack(true); return; }
    if (doc.getElementById('pe_back')) return;
    var win = doc.defaultView;
    var style = doc.createElement('style');
    style.id = 'pe_back_style';
    style.textContent = STYLE;
    doc.head.appendChild(style);
    doc.documentElement.classList.add('pe-in-splunk');
    var a = backLink(doc, 'pe_back');
    a.target = '_parent';
    header.insertBefore(a, header.firstChild);
    arrange(doc, a, header);
    var waiting = false;
    var again = function () {
      if (waiting) return;
      waiting = true;
      win.requestAnimationFrame(function () { waiting = false; arrange(doc, a, header); });
    };
    win.addEventListener('resize', again);
    if (win.MutationObserver) new win.MutationObserver(again).observe(doc.body, { attributes: true, attributeFilter: ['data-view'] });
  }

  // Shows the button over the frame, or hides it there while the page's header has it. It goes first in Splunk's page,
  // so that, as in the header, it is the first Tab stop.
  function floatBack(show) {
    var a = document.getElementById('pe_back_float');
    if (!a) {
      if (!show) return;
      a = backLink(document, 'pe_back_float');
      a.className = 'pe-back pe-back-float';
      document.body.insertBefore(a, document.body.firstChild);
    }
    a.hidden = !show;
  }

  // The button over the frame, or not; while it is, the page in the frame keeps what it scrolls to above it.
  function overFrame(doc, on) {
    floatBack(on);
    doc.documentElement.classList.toggle('pe-back-over', on);
  }

  // Splunk makes each dashboard panel a Tab stop, with no name. This one only holds the frame, so it leaves the Tab order:
  // the first Tab after Splunk's own skip link goes into the frame, to Back to Splunk. Splunk Web may draw the panel again.
  function skipPanel(slot) {
    var panel = slot.closest ? slot.closest('.dashboard-panel') : null;
    if (!panel) return;
    var skip = function () { if (panel.getAttribute('tabindex') === '0') panel.setAttribute('tabindex', '-1'); };
    skip();
    if (window.MutationObserver) new MutationObserver(skip).observe(panel, { attributes: true, attributeFilter: ['tabindex'] });
  }

  // The frame runs from where it starts to the bottom of the window: the whole window, with Splunk's bars hidden.
  function fit() {
    var frame = document.getElementById('pe_frame');
    if (!frame) return;
    var top = frame.getBoundingClientRect().top + (window.pageYOffset || 0);
    frame.style.height = Math.max(240, window.innerHeight - top) + 'px';
  }

  function place() {
    var slot = document.getElementById('pe_slot');
    if (!slot) return false;
    if (document.getElementById('pe_frame')) return true;
    var frame = document.createElement('iframe');
    frame.id = 'pe_frame';
    frame.className = 'pe-frame';
    frame.title = 'Splunk Pipeline Explorer';
    frame.src = pageUrl();
    slot.innerHTML = '';
    slot.appendChild(frame);
    skipPanel(slot);
    document.documentElement.classList.add('pe-framed');
    fit();
    frame.addEventListener('load', fit);
    frame.addEventListener('load', function () { addBack(frame); });
    window.addEventListener('resize', fit);
    // Splunk Web settles its bars after the dashboard draws; fit again once it has.
    [250, 1000, 3000].forEach(function (ms) { window.setTimeout(fit, ms); });
    return true;
  }

  // Back to Splunk went back, and the page there sent the browser straight back here: go on to Splunk's home instead.
  if (cameBack()) {
    window.location.replace(home());
    return;
  }

  // The dashboard draws its panels after this script loads: wait for the slot, for up to a minute.
  if (!place()) {
    var tries = 0;
    var timer = window.setInterval(function () {
      tries += 1;
      if (place() || tries > 600) window.clearInterval(timer);
    }, 100);
  }
})();
