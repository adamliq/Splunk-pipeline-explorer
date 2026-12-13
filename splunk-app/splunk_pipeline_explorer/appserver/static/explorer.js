// Splunk Pipeline Explorer: shows the app's page (appserver/static/explorer.html, which is index.html) full screen, in a
// frame that fills the window; the view hides Splunk's bar and the app's menu. Splunk strips iframes from a dashboard's
// own HTML (web.conf, dashboard_html_allow_embeddable_content, off by default), so this script, part of the app, makes
// the frame; it shows only the app's own page, from Splunk Web's own origin. It imports nothing and sets no globals.
(function () {
  'use strict';
  // tools/build-splunk-app.py stamps the version here, as in the view and nav: Splunk Web tells browsers to keep an
  // app's static files for a year, so each version of the page has its own address.
  var PAGE = 'explorer.html?v=1.240.1';
  var APP = 'splunk_pipeline_explorer';

  // /<root>/<locale>/app/<app>/<view>  ->  /<root>/<locale>/static/app/<app>/<page>
  function pageUrl() {
    var m = window.location.pathname.match(new RegExp('^(.*/)app/' + APP + '(/|$)'));
    return (m ? m[1] : '/') + 'static/app/' + APP + '/' + PAGE;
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
    document.documentElement.classList.add('pe-framed');
    fit();
    frame.addEventListener('load', fit);
    window.addEventListener('resize', fit);
    // Splunk Web settles its bars after the dashboard draws; fit again once it has.
    [250, 1000, 3000].forEach(function (ms) { window.setTimeout(fit, ms); });
    return true;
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
