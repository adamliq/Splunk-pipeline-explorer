# Splunk Pipeline Explorer

One page, two products, kept in step:

- **The site:** `index.html`, one self-contained file. It loads nothing from elsewhere and works offline. GitHub Pages
  serves `main` at https://adamliq.github.io/Splunk-pipeline-explorer/, so `main` is the live site.
- **The Splunk app:** `splunk-app/splunk_pipeline_explorer/` is its source, and
  `splunk-app/dist/splunk_pipeline_explorer-<version>.spl` its package, with the same bytes as a `.tgz` beside it, which the
  site serves too. The app's page is
  `index.html`, byte for byte, framed in a Splunk dashboard.

## A change to the page is a change to the app

1. Each change to `index.html` is a new build. Its records, a script before `</body>`, set the build number and date,
   as in the latest handoff in `docs/`.
2. Run `python3 -I tools/build-splunk-app.py`. It stamps version `1.<build>.0` and build `<build>00` into the app's
   files, writes the new package to `splunk-app/dist/` and removes the old one. If a change to the app alone raised
   `APP_REVISION` (below), set it back to 0 first.
3. Commit `index.html` and `splunk-app/` together, never one without the other.
   `python3 -I tools/build-splunk-app.py --check` says whether they agree.

A change to the app alone needs a new version: its view, menu, script, stylesheet, icons or `app.conf` text. Raise
`APP_REVISION` in `tools/build-splunk-app.py`. The script refuses to write a changed app under an unchanged version,
because browsers and Splunk Web keep an app's files by its version and build.

## Checks

- **Every push** that touches either runs `.github/workflows/site-and-app.yml`. It checks that the package is the one
  `index.html` makes, runs AppInspect's Splunk Cloud checks on the package (no failures or errors), and runs
  `tools/offline-check.js` and `tools/splunk-app-frame-check.js` on the page.
- **The page:** each build's own checks, as its handoff lists them, and `node tools/offline-check.js index.html -`
  (22 checks).
- **The page in the app:** `node tools/splunk-app-frame-check.js` (17 checks) runs the app's script on the page in a
  stand-in for Splunk Web. The app adds a Back to Splunk button to the page's header (`.shell>header`), and in the
  Builder and OV moves the view tabs (`.shell>.toolbar`) to make room. So a page build that changes the header must
  pass it.
- **The app in Splunk:** after a change to the app itself, or for a new Splunk version, test it in Splunk.
  `tools/splunk-lab.sh` starts Splunk Enterprise in Docker with the package installed. Then
  `node tools/splunk-app-check.js` runs 24 checks in Splunk Web. Both read `SPLUNK_PASSWORD` and `SPLUNK_USER_PASSWORD`
  from the environment: never commit them.
- AppInspect warns twice about the page, as expected: example private addresses, and Mako's parser failing on its
  JavaScript. `docs/splunk-app-handoff.md` explains both.

## Keep

- `main` is the live site: work on a branch, and merge to `main` only when asked.
- The app keeps Splunk's defaults. It changes no `web.conf`: iframes stay stripped from dashboard HTML, and the app's
  script makes the frame. It has no Mako templates and no HTML dashboards, which AppInspect's Splunk Cloud checks
  reject. `docs/splunk-app-handoff.md` says why.
- `splunk-app/splunk_pipeline_explorer/` holds no `explorer.html`: the build adds `index.html` as it packages.
- Back to Splunk is the app's alone: `explorer.js` adds it to the page in the frame. Keep it out of `index.html`, so the
  site doesn't show it.
- Splunk-licensed add-ons used in checks, such as the Fortinet FortiGate add-on, stay out of the repository.
- `offline/` keeps a named copy of an older build (Build 234): refresh it only when asked.
