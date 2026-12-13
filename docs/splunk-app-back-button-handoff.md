# Splunk app handoff: Back to Splunk (1.240.2)

**For:** an AI agent maintaining `index.html` in `adamliq/Splunk-pipeline-explorer`
**Start from:** the Splunk app 1.240.1, full screen ([`splunk-app-full-screen-handoff.md`](splunk-app-full-screen-handoff.md)).
**Applied:** on the branch `claude/build-page-layout-bl6jk1`. It is **not merged to `main`** until a merge is asked
for. `index.html` is unchanged: this is a change to the app alone.

**The request:** "For the Splunk page add a back to Splunk button. The button is only for the Splunk app".

**What changed:**
- **Back to Splunk**, first in the Explorer's header, where Splunk's logo was. It goes back to the Splunk page the
  Explorer was opened from, as the browser's Back button would, or else to Splunk's home. The app's script adds it to the
  page in the frame, so the page's file is unchanged, and the site and the page opened on its own have no such button.
- **Version 1.240.2, build 24002:** `APP_REVISION` is 2. The package,
  [`splunk-app/dist/splunk_pipeline_explorer-1.240.2.tgz`](../splunk-app/dist/splunk_pipeline_explorer-1.240.2.tgz),
  replaces 1.240.1's. 13 files, 1,201,124 bytes, SHA-256
  `c14589f33b3c29f2bf58919785072f3a01728d40de40d812d728a358ed725a43`.
- **A new check, [`tools/splunk-app-frame-check.js`](../tools/splunk-app-frame-check.js):** it runs the app's script on
  the page in a stand-in for Splunk Web, with no Splunk, and the workflow runs it on every push. The page's header now
  carries the app's button, so a page build that changes the header has to pass it.
- **[`tools/splunk-app-check.js`](../tools/splunk-app-check.js)** has 22 checks, three of them new and one extended,
  for the button in Splunk Web.
- **[`tools/splunk-lab.sh`](../tools/splunk-lab.sh)** waits for Splunk's KV store after its restart (see "Checks").
- **[`CLAUDE.md`](../CLAUDE.md):** the button stays out of `index.html`; the new check, and the counts.
- **The storyboard**, [`docs/mockups/splunk-app-mockup.html`](mockups/splunk-app-mockup.html): eight scenes, the button
  in four of them.

**Sources:**
- Splunk Enterprise 10.6.2.5, read in the lab: every Splunk Web page sets `<meta name="referrer" content="never">`. A
  signed-in visit to `/account/login` goes on to the page its `return_to` names, or Splunk's home.
- The Navigation API: [Baseline since January 2026](https://web.dev/blog/baseline-navigation-api), in Chrome and Edge
  102, Firefox 147 and Safari 26.2 ([web features explorer](https://web-platform-dx.github.io/web-features-explorer/features/navigation)).
- The page's own Glossary button (Build 238) and its look (Build 239's F5), which the button follows.

## How it works

### Where it goes, and how it looks

`explorer.js` waits for the page in the frame to load, then puts a link first in `.shell>header`, before the page's
mark. With it go its styles, scoped to the app with a class on the page's root (`pe-in-splunk`). It looks like the
Glossary button, with an arrow where the Glossary has its "?": the same border, corners, type, height and focus ring.

In the Builder and OV the header is one 48 px row, and the page lays its view tabs (`.shell>.toolbar`) over it from
276 px. There the script moves the tabs along by the button's width and the header's 8 px gap, so the tabs clear the
button and the page's title. The tabs already scroll sideways when they're short of room.

### How much of it shows

All of "Back to Splunk", else "Splunk", else the arrow alone. The script tries each in turn and keeps the first that
leaves the header no taller than it is without the button and, in the Builder and OV, the view tabs scrolling no
further. It measures again when the window's size or the page's view changes. It measures rather than sets widths, since
fonts differ from one computer to the next. Its name is always Back to Splunk, and the arrow alone has that as its
tooltip too. Where the header has no room even for the arrow, the button shows the arrow anyway, and the page's subtitle
takes a second line (21 px). With this container's fonts that starts below 1024 px wide, in Flow and the views like it.
On GitHub's runners, whose fonts are wider, it starts at 1024 px.

In the stand-in, on Linux's fonts:
- From 1280 px wide: "Back to Splunk" in every view.
- At 1024 px: the arrow in Flow and the other views with the header's figures, "Splunk" in the Builder and OV.
- At 820 px: "Back to Splunk" in Flow and the like, where the page hides the figures; the arrow in the Builder and OV.
- On a phone: the arrow.

### Where it leads

Splunk Web sends no referrer: each of its pages sets `<meta name="referrer" content="never">`. So the Explorer can't
learn from `document.referrer` where it was opened from. The first version tried that, and the lab caught it: from the
app's Search page, the button went to Splunk's home.

Instead the script reads the tab's history through the browser's Navigation API. The API lists only this site's pages,
and gives a Splunk page's address as null, for the same referrer policy. So:
- **There is a page before the Explorer in this tab's history, from this Splunk Web:** a plain click goes back to it,
  with `history.back()`. The page comes back as it was left, Search with its search, the app list where it was. A page
  that does show its address must be under Splunk Web's root, and not a static file or this app's own address.
- **There is none:** the Explorer was opened in a new tab, from a bookmark, a typed address, or another site. The link
  goes to Splunk's home, `/<locale>/app/launcher/home`. It never goes back out of Splunk.
- **The link's address** is that page when the browser shows it, else Splunk's home. A middle click, or a click with
  Ctrl, Shift or Cmd, opens that address in a new tab or window.

### Signing in on the way to the Explorer

Someone signs in with the Explorer as `return_to`: the tab's history holds the login page, then the Explorer. Going back
reopens the login page, and Splunk Web sends a signed-in person on to `return_to`, the Explorer. Unguarded, the button
went round in that circle, in the lab.

So, before going back, the button notes the history entry it goes back to, in the tab's `sessionStorage`
(`splunkPipelineExplorerApp.backTo`). When the Explorer next loads, the script reads and clears the note. If the
Explorer came back on that same entry, by going back (`back_forward`), the page there sent it straight back. The script
then goes on to Splunk's home, replacing the entry. The browser's Forward button, back to the Explorer's own entry, is a
different entry, and the Explorer stays. A check covers each.

### Without the header, without the script

- If the page has no `.shell>header`, the button goes over the frame, at the window's bottom left, styled in
  `explorer.css` (`.pe-back-float`). The frame check fails if the button isn't in the header, so a page build that moves
  the header shows on its push, and the app keeps a way back meanwhile.
- With the script blocked, the view's own panel says "The Explorer opens here. If it doesn't, open it in a new tab, or go
  back to Splunk", with links to both.

### Why not in `index.html`

The request: the button is only for the Splunk app. The site is the same file, and a button there would lead nowhere.
So the page stays byte for byte, and the app adds the button to the page it frames. `CLAUDE.md` now says so.

## Checks

### Without Splunk: `node tools/splunk-app-frame-check.js`

A stand-in for Splunk Web serves the app's view (the panel's HTML from `explorer.xml`, with `explorer.css` and
`explorer.js`) and `index.html` at Splunk Web's addresses. Its pages send no referrer, as Splunk's do, and its login page
behaves like Splunk's. All 16 checks pass:

- The view's script makes the frame, with the page at this version's address.
- Back to Splunk is first in the page's header: a link, named Back to Splunk.
- Opened in a new tab, it goes to Splunk's home, in the whole window rather than the frame.
- It looks like the page's Glossary button, and lines up with it: height, type, border, corners and colours.
- From the keyboard, Enter on it does the same.
- Without the app's script, the view's panel links to the page and back to Splunk's home.
- From a Splunk page, it goes back to that page, as the browser's Back button would.
- Back there, the browser's Forward button brings the Explorer back, and it stays.
- From another site, it goes to Splunk's home, never back out of Splunk.
- Straight after signing in on the way to the Explorer, it goes to Splunk's home, not round to the Explorer again.
- In every view, at 1920 × 1080, 1440 × 900, 1366 × 768, 1280 × 720, 1024 × 768 and 820 × 900: in the header, clear of
  the page's own parts and the view tabs, and the header no taller unless it has no room even for the arrow. It prints
  where the header grew. Here: nowhere; at 1000 px, in Flow and the views like it.
- From 1280 px wide it reads Back to Splunk in every view; narrower, it shortens to Splunk or the arrow where the header
  is short of room.
- On a phone (390 px) it shows the arrow alone, named Back to Splunk, inside the window.
- The page on its own, as on the site and Open in a new tab, has no Back to Splunk.
- Given a page without that header, it goes over the frame, at the window's bottom left.
- No errors in the stand-in's pages or the frame.

### In Splunk Enterprise 10.6.2.5: `node tools/splunk-app-check.js`

`tools/splunk-lab.sh` installed the 1.240.2 package over 1.240.1 and restarted Splunk, which registered version
1.240.2, build 24002. `tools/splunk-app-check.js` then passed all 22 checks. Those on Back to Splunk:

- **Back to Splunk, first in the Explorer's header, returns to the page it was opened from: the app's Search page.**
- **Opened in a new tab, with nothing before it, Back to Splunk goes to Splunk's home.**
- **Straight after signing in on the way to the Explorer, Back to Splunk goes to Splunk's home, not round to the Explorer
  again.**
- **Without the app's script, the panel says so, and links to the page and back to Splunk** (extended).

The other 18 are as in [`splunk-app-full-screen-handoff.md`](splunk-app-full-screen-handoff.md). Before them, the working
script was tried in the lab against all four ways in: from the app's Search page (back to it, and Forward returns to
the Explorer, which stays), from the app list (back to it), straight after signing in (Splunk's home), and in a new tab
(Splunk's home).

Two runs failed along the way, and both led to fixes:
- **The referrer.** The first run, with the button reading `document.referrer`, went to Splunk's home from Search. Splunk
  Web sends no referrer, so the button now reads the tab's history (see "Where it leads").
- **The lab's timing.** A later run failed one check: Splunk's own pages logged 503s for their KV store requests (the
  home page's cards, recently viewed), 12 to 30 s after the restart. `tools/splunk-lab.sh` had returned before the KV
  store was ready. It now waits until `splunk show kvstore-status` says ready. From a fresh install and restart, with
  the wait, all 22 passed.

### AppInspect 4.4.1, on the package

| Checks | Success | Failure | Error | Skipped | Warning | Not applicable |
|---|---|---|---|---|---|---|
| All (`--mode precert`) | 100 | 0 | 0 | 0 | 2 | 152 |
| Splunk Cloud (`--included-tags cloud`) | 96 | 0 | 0 | 0 | 2 | 150 |

The same as before, with the same two warnings about `explorer.html`, explained in
[`splunk-app-handoff.md`](splunk-app-handoff.md).

### The package

`python3 -I tools/build-splunk-app.py --check` finds the package in `splunk-app/dist` the same as the page and app make.
The package AppInspect read and the lab installed is that file: Splunk's record of the install,
`install_source_checksum`, is its SHA-1, `58891e88d3e44233a880fd4761a2cffb92e79bb8`.

### On GitHub

The push of this change (`2e13f86`) ran the workflow,
[run 49096596349](https://github.com/adamliq/Splunk-pipeline-explorer/actions/runs/49096596349). The app's job passed.
The site's job failed on the new frame check, at 1024 px in Flow and the views like it: on the runner's wider fonts,
even the arrow had no room, and the check had asked for a header no taller everywhere. The script was right, showing
the arrow alone. The check now holds it to that rule (`07501df`),
[run 49097166517](https://github.com/adamliq/Splunk-pipeline-explorer/actions/runs/49097166517). Both jobs passed:

| Job | Result | Time |
|---|---|---|
| Splunk app matches the site and passes AppInspect | success | 35 s |
| The site works offline | success | 2 min 58 s |

The site's job ran the offline check (22 of 22) and the frame check (16 of 16). On the runner, the header grew at 1024 px
in Flow, Matrix, Config, Operate, Diagnose, Failure Lab and Changes.

## Not covered

- **Splunk Cloud Platform:** not installed in a Cloud stack. AppInspect's Splunk Cloud checks pass.
- **Browsers without the Navigation API** (before Chrome and Edge 102, Firefox 147, Safari 26.2): the button goes to
  Splunk's home every time. The browser's Back button still goes back.
- **OV on a narrow screen:** below 761 px the page hides its header in OV (its Glossary moves to OV's Actions menu), and
  the button with it. The browser's Back button still works.
- **The page on its own** (Open in a new tab) has no button, by design: it is the page alone, and Splunk is still open in
  the tab it came from.
