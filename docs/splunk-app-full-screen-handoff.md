# Splunk app handoff: the Explorer, full screen (1.240.1)

**For:** an AI agent maintaining `index.html` in `adamliq/Splunk-pipeline-explorer`
**Start from:** the Splunk app 1.240.0 ([`splunk-app-handoff.md`](splunk-app-handoff.md)), and the rules for keeping the
site and the app in step ([`site-and-app-handoff.md`](site-and-app-handoff.md)).
**Applied:** on the branch `claude/build-page-layout-bl6jk1`. It is **not merged to `main`** until a merge is asked
for. `index.html` is unchanged: this is a change to the app alone.
**Since:** version 1.240.2 adds a Back to Splunk button to the Explorer's header, from the app's script, with
`index.html` still unchanged: [`splunk-app-back-button-handoff.md`](splunk-app-back-button-handoff.md).

**The request:** "Make the Splunk app version as full screen".

**What changed:**
- **The Explorer view opens full screen.** Splunk's bar and the app's menu are hidden on it, and the Explorer's frame
  fills the window, edge to edge. The app's other pages, such as Search, keep Splunk's bar and the app's menu. To go
  back to Splunk, use the browser's Back button.
- **Version 1.240.1, build 24001:** `APP_REVISION` is 1. The package,
  `splunk-app/dist/splunk_pipeline_explorer-1.240.1.tgz` (since replaced by 1.240.2's),
  replaces 1.240.0's. 13 files, 1,197,863 bytes, SHA-256
  `ce0ab1872f952d20b0f8294b252e54fbc99790fe792c4a27626b27a9d2a11d83`.
- **The checks** in [`tools/splunk-app-check.js`](../tools/splunk-app-check.js) test full screen. There are still 19.
- **The storyboard**, [`docs/mockups/splunk-app-mockup.html`](mockups/splunk-app-mockup.html), has seven scenes now,
  one of them the app's menu on its Search page.

**Sources:**
- Splunk: [Simple XML Reference, 10.6](https://help.splunk.com/en/splunk-enterprise/create-dashboards-and-reports/simple-xml-dashboards/10.6/simple-xml-reference),
  the `dashboard or form` element's attributes: `hideChrome` ("Hide the Splunk bar, app bar, and footer"),
  `hideTitle`, `hideEdit`, `hideExport`, and `hideFilters` ("Not applicable to `<dashboard>`").
- Splunk Enterprise 10.6.2.5's Simple XML 1.1 runtime, read in the lab: it reads the same attributes from the view, or
  from the dashboard's address.
- The lab, as in [`splunk-app-handoff.md`](splunk-app-handoff.md): Splunk Enterprise 10.6.2.5 (build b07ce3b48d58)
  in the `splunk/splunk` image, with [Splunk AppInspect](https://pypi.org/project/splunk-appinspect/) 4.4.1.

## How it is made, and why

### Splunk's own attribute, on one view

The view, `default/data/ui/views/explorer.xml`, now opens:

```xml
<dashboard version="1.1" theme="dark" script="explorer.js" stylesheet="explorer.css" hideChrome="true" hideTitle="true" hideEdit="true" hideExport="true">
```

- `hideChrome` is Simple XML's documented way to hide Splunk's bar, the app bar and the footer. Splunk then doesn't
  draw them, so the app hides none of Splunk's own markup with CSS, which could change from one Splunk version to the
  next. It applies to this view only: Search, and every other page in Splunk, keep their bars.
- `hideTitle`, `hideEdit` and `hideExport` hide the dashboard's own header: its title, Edit, and Export.
- `hideFilters` is gone. 1.240.0 set it, but the reference says it applies to `<form>` inputs, "not applicable to
  `<dashboard>`".

### The frame fills the window

- `explorer.css` sizes the frame to `100vh`, the whole window, in place of `calc(100vh - 56px)`. The rest is as
  before: no dashboard padding, header or panel edge round the frame, and the page around it doesn't scroll.
- `explorer.js` is unchanged in what it does. It sizes the frame from where it starts to the bottom of the window,
  which is now the window's top, and again on resize. Its comments, and its page address, are the only changes.

### Getting back to Splunk

The Explorer has no Splunk bar or menu, and the page is `index.html` unchanged, so it has no link to Splunk either.
The browser's Back button returns to the Splunk page the person came from, such as the app list. Opened from a bookmark
or a typed address, there is no Splunk page to go back to: the app's other pages, such as
`/en-US/app/splunk_pipeline_explorer/search`, or Splunk's home, keep Splunk's bar and the app's menu.

The menu is unchanged: **Explorer** (the default view), **Open in a new tab** and **Search**. Splunk shows it on the
app's pages other than the Explorer.

### Building it

- `tools/build-splunk-app.py`: `APP_REVISION = 1`, so version 1.240.1 and build 24001 are stamped in `app.conf`,
  `app.manifest`, the README, the view, the nav and `explorer.js`. The new build makes browsers and Splunk Web fetch the
  new files, as [`splunk-app-handoff.md`](splunk-app-handoff.md) explains.
- The script now also stamps the package's name in [`splunk-app/README.md`](../splunk-app/README.md), whose install
  link names it, and `--check` says if that link names another version.
- When the next page build comes, set `APP_REVISION` back to 0: version `1.<build>.0`.

## Checks

### In Splunk Enterprise 10.6.2.5

`tools/splunk-lab.sh` installed the 1.240.1 package into the lab over the earlier version and restarted Splunk. Splunk
registered version 1.240.1, build 24001, and served the view as above. `tools/splunk-app-check.js` then passed all 19
checks, at 1440 × 900 unless a check says otherwise:

- Splunk's app list shows Splunk Pipeline Explorer, with its icon.
- The icon Splunk serves is the app's own, 72 px (after the restart).
- Opening the app shows its Explorer view.
- The frame shows the app's page at this version's address.
- The page Splunk serves is `index.html`, byte for byte, as `text/html`.
- It is Build 240, on its Flow view.
- **At 1440 × 900 the Explorer fills the whole window: Splunk's bar and the app's menu are hidden, and the page doesn't
  scroll.** The frame runs from the window's top left corner to its bottom right, 1440 × 900.
- Every view draws in the frame (9).
- Every OV tab draws (28).
- The Builder adds a component.
- It keeps its drafts and settings in the browser, under Splunk Web's own address.
- File › Export JSON (then Export anyway) saves the topology from inside Splunk Web.
- **The app's Search page keeps Splunk's bar and the app's menu: Explorer, Open in a new tab, Search.**
- Open in a new tab opens the page on its own, in a new tab.
- **The menu's Explorer opens it full screen.**
- **The Explorer fills the window at 1280 × 720 and 1920 × 1080, and again when the window is resized** (to 1366 × 768).
- No errors inside the Explorer, and none on the page beyond what Splunk Web logs on its own Search page.
- Without the app's script, the panel says so and links to the page. It shows full screen too, on Splunk's dark
  background.
- **A user with the `user` role (`peuser`) opens the app, and the Explorer full screen.**

The checks in bold are new or changed for full screen. "Fills the whole window" means the frame's edges are the
window's, to the pixel, with neither Splunk's bar nor the app's menu drawn, and the page not scrolled.

### AppInspect 4.4.1, on the package

| Checks | Success | Failure | Error | Skipped | Warning | Not applicable |
|---|---|---|---|---|---|---|
| All (`--mode precert`) | 100 | 0 | 0 | 0 | 2 | 152 |
| Splunk Cloud (`--included-tags cloud`) | 96 | 0 | 0 | 0 | 2 | 150 |

The same as 1.240.0's, with the same two warnings about `explorer.html`, explained in
[`splunk-app-handoff.md`](splunk-app-handoff.md).

### The package

`python3 -I tools/build-splunk-app.py --check` finds the package in `splunk-app/dist` the same as the page and app
make, and every stamped file, `splunk-app/README.md` included, at 1.240.1. The package AppInspect read and the lab
installed is that file: Splunk's record of the install, `install_source_checksum`, is its SHA-1,
`b632ddcf06856439787dc68768f7eb167de51358`.

### On GitHub

The push of this change (`7fe8766`) ran the workflow,
[run 49092203354](https://github.com/adamliq/Splunk-pipeline-explorer/actions/runs/49092203354). Both jobs passed:

| Job | Result | Time |
|---|---|---|
| Splunk app matches the site and passes AppInspect | success | 33 s |
| The site works offline | success | 2 min 2 s |

## Not covered

- **Splunk Cloud Platform:** not installed in a Cloud stack. AppInspect's Splunk Cloud checks pass.
- **Other Splunk versions:** only 10.6.2.5 was tested.
- **A way back inside the window:** none in this version (see "Getting back to Splunk"). This said a link to Splunk in
  the frame would need a change to `index.html`. It doesn't: 1.240.2's script adds one to the page it frames.
