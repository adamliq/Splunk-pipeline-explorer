# Splunk app handoff: narrow windows and the keyboard (1.241.0)

**For:** an AI agent maintaining `index.html` in `adamliq/Splunk-pipeline-explorer`
**Start from:** the Splunk app 1.240.2, Back to Splunk ([`splunk-app-back-button-handoff.md`](splunk-app-back-button-handoff.md)).
**Applied:** on the branch `claude/build-page-layout-bl6jk1`, with Build 241 of the page
([`builder-handoff-ui-views.md`](builder-handoff-ui-views.md)). It is **not merged to `main`** until a merge is asked
for.

**The request:** "Do several iterations of checks for fixes", after the extensive checks of 13 December
([`checks-2026-12-13.md`](checks-2026-12-13.md)). Those had checked the app in Splunk at 1280 px and wider, in English,
at Splunk Web's own address. The rounds here checked it where they hadn't: narrow windows (in the stand-in for Splunk Web,
then in Splunk), the keyboard from the top of Splunk's page, forced colours, print, other languages and a root path. Four
faults turned up; 1.241.0 fixes them, numbered on from the page's twelve fixes.

**What changed:**
- **13. The Explorer fills a window narrower than 960 px.** Splunk Web keeps its pages at least 960 px wide (`body`'s
  `min-width`). With Splunk's bars hidden and the page round the frame not scrolling, which full screen needs, the
  Explorer in a narrower window was 960 px wide and its right side was cut off, out of reach: on a phone, most of each
  view, and the Glossary button. The view's stylesheet lifts the minimum once the frame is in, and the page in the frame
  fits itself to the window, as it does on the site (`explorer.css`).
- **14. Back to Splunk never crowds the header.** Once the page fits a narrow window, all of Back to Splunk could
  squeeze the page's title to nothing and push the page sideways, at 320 px in Flow. The button still takes the longest
  of its three forms (Back to Splunk, Splunk, the arrow) that leaves the header no taller and, in the Builder and OV, the
  view tabs scrolling no further; but whatever form it takes must now leave the header clear: nothing pushed past its
  edge, squeezed to nothing, spilling out of its own box or overlapping another part, and the page not scrolling
  sideways. Where no form has room, as on a phone, it takes the clear one that costs least: the header grows as little as
  it can, then the tabs scroll as little further, and of two that cost alike, the longer. Where no form is clear, as at
  320 px, where any of them squeezes the title narrower than its longest word, it goes over the frame (`explorer.js`,
  `arrange`).
- **15. Back to Splunk over the frame where the header can't have it.** OV hides the page's header at 760 px wide or
  less, and the button with it; and at 320 px no form is clear. Then the button shows over the frame, at the window's
  bottom left, as it already did for a page with no header, and goes back into the header when there is room. It is
  first in Splunk's page, so it is the first Tab stop, as it is in the header; while it shows, the page in the frame
  keeps what the keyboard scrolls to 56 px above the window's bottom, clear of it (`explorer.js`, `floatBack` and
  `overFrame`). It takes the page's font (`explorer.css`).
- **16. The first Tab goes into the Explorer.** Splunk 10.6 makes each Simple XML dashboard panel a Tab stop, with no
  name: on a plain dashboard as on the app's. The app's panel only holds the frame, so the script takes it out of the
  Tab order, and again if Splunk Web draws it again: from Splunk's own skip link, the next Tab goes into the frame, to
  Back to Splunk (`explorer.js`, `skipPanel`).
- **Version 1.241.0, build 24100:** made with Build 241, so `APP_REVISION` is back to 0. The package,
  [`splunk-app/dist/splunk_pipeline_explorer-1.241.0.tgz`](../splunk-app/dist/splunk_pipeline_explorer-1.241.0.tgz),
  replaces 1.240.2's. 13 files, 1,204,455 bytes, SHA-256
  `cf2966e4ff87a5319cc47bcb0b2bdd3e336be5690f27cb1500161d6cc0912385`.
- **[`tools/splunk-app-frame-check.js`](../tools/splunk-app-frame-check.js)** has 17 checks (was 16), and its stand-in
  for Splunk Web does what Splunk's own pages were found to do: its panel is a Tab stop, and its page at least 960 px
  wide. See "Checks".
- **[`tools/splunk-app-check.js`](../tools/splunk-app-check.js)** has 24 checks (was 22): the keyboard from the top of
  Splunk's page, and a phone-sized window.
- **[`tools/builder-perf-check.js`](../tools/builder-perf-check.js)** times a topology over budget again, up to twice,
  and keeps its best run; each result says how many tries it took. The extensive checks found single runs over budget
  on a slower machine, from a busy moment rather than the page, while a page that is slower is slow every time.
- **[`tools/splunk-lab.sh`](../tools/splunk-lab.sh)** finds the newest package with `find` rather than `ls`
  (ShellCheck SC2012).
- **[`CLAUDE.md`](../CLAUDE.md):** the two checks' counts.
- **The storyboard**, [`docs/mockups/ui-views-mockup.html`](mockups/ui-views-mockup.html), shows fixes 13 to 16 in its
  last three scenes, with the page's.

**Sources:**
- Splunk Enterprise 10.6.2.5, read in the lab: Splunk Web's stylesheet sets `body{min-width:960px}`; every Simple XML
  panel is a `div.dashboard-panel` with `tabindex="0"` and no name, on a dashboard made with nothing but one HTML panel as
  on the app's; Splunk's pages begin with a "Skip Navigation" link.
- WCAG 2.2: [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html),
  [Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html),
  [Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).

## How each was found

1. **Round 1, the stand-in at 320 px (fix 14).** The page alone fits 320 px in every view. With the app's button, Flow
   chose all of Back to Splunk: the header was no taller, because the title had been squeezed to no width at all, and the
   page scrolled 4 px sideways. The button had only compared the header's height.
2. **Round 1, the lab, the keyboard (fix 16).** From the top of Splunk's page: Splunk's skip link, then a stop with no
   name, then the frame. The stop is the dashboard panel, a Tab stop in every Simple XML dashboard in Splunk 10.6, found
   by making one with a single HTML panel and nothing of the app's.
3. **Round 2, the lab, a phone-sized window (fix 13).** The new check for every view at 390 × 844 passed, but its
   screenshot showed the Explorer cut off at the right: the frame was 960 px wide in a 390 px window. The check had
   measured inside the frame. It now measures the frame against the window, the stand-in has Splunk's 960 px minimum, and
   without the fix both fail.
4. **Fix 15 follows from 13:** once the frame is the window's width, OV hides its header on a phone, and the button with
   it.
5. **Round 3, the storyboard's picture at 320 px (fix 14 again).** With the page fitting the window, the button chose
   "Splunk" at 320 px, and the page's title, squeezed narrower than its longest word, ran under the Glossary button. The
   rule had checked the header's edge and its parts' widths, not what spills out of a part. It now checks both that and
   overlaps; at 320 px no form passes, so the button goes over the frame. The frame check holds it to the same rule.

Also checked in round 1, on 1.240.2, all as expected: forced colours (the button keeps its border and text), print (no
button), 640 px (no sideways scroll); and in Splunk under `/de-DE/`, `/ja-JP/` and a root path, `/splunk` (`web.conf`'s
`root_endpoint`): the frame's address, Back to Splunk to Splunk's home, and back to the page the Explorer was opened
from, 15 checks, all passing. (Their keyboard check failed, under both addresses: fix 16.) On 1.241.0, with that check now looking past Splunk's skip link, the probes pass 17 of 17: 10 at Splunk Web's own address in English, German and Japanese (rounds 3 and 4), and 7 under `/splunk` (round 3). 1.241.0 doesn't change how the script finds those addresses.

## Where the button goes, by width

In the stand-in, on Linux's fonts, in the nine views:

| Width | The button |
|---|---|
| 1280 px and wider | Back to Splunk |
| 1024 px | the arrow in Flow and the views like it; Splunk in the Builder and OV |
| 820 px | Back to Splunk; the arrow in the Builder and OV |
| 640 px | Back to Splunk (the Builder's header 21 px taller); over the frame in OV |
| 390 px | Splunk, the header 25 px taller, as any clear form makes it; the arrow in the Builder (25 px taller); over the frame in OV |
| 320 px | over the frame, in every view: no form leaves the header clear |

## Checks

### The stand-in: `tools/splunk-app-frame-check.js`, 17 checks

What changed in it:
- **The stand-in** is like Splunk Web where the rounds found it matters: its panel is a Tab stop, and its page at least
  960 px wide.
- **The sizes:** 640 × 800, 390 × 844 and 320 × 700 as well as the six it had. At each, in every view, the frame is the
  window's width and nothing round it scrolls sideways; the button is in the header, clear of its parts and the view
  tabs, nothing in the header is pushed out, squeezed, spilling or overlapping, and its form is the one the rule above
  picks; where no form is clear, or OV hides its header, the button is over the frame instead.
- **New:** from the top of the window, the first Tab goes into the frame, to Back to Splunk.
- **Replaced:** "on a phone it shows the arrow alone" by: where OV hides its header, the button goes over the frame at
  the window's bottom left, named Back to Splunk, the first Tab stop, with the page's scroll margin to keep focus clear
  of it; and back into the header in another view or a wider window.

| | 1.240.2 | 1.241.0 |
|---|---|---|
| With Build 241 | 14 passed, 3 failed: the first Tab, the sizes (the frame 960 px wide), OV on a phone | 17 passed, 0 failed |

### In Splunk: `tools/splunk-app-check.js`, 24 checks

Two are new: from the top of Splunk's page, past Splunk's skip link, the next Tab goes into the frame, to Back to
Splunk; and in a 390 × 844 window, the frame is the window's width and every view has Back to Splunk, in the header or
over the frame. 1.241.0 was packaged again each time a round found something, and each package went into Splunk
Enterprise 10.6.2.5 through `tools/splunk-lab.sh` and was checked there:

| Round | Lab | Result |
|---|---|---|
| 2 | 1.240.2 upgraded to 1.241.0, with fixes 14 to 16 | 24 passed, 0 failed (the 22 then, and the two new) |
| 2 | Upgraded again, with fix 13 | 24 passed, 0 failed |
| 3 | A new lab, installed clean | 24 passed, 0 failed |
| 3 | Upgraded again, with the stricter rule (spills and overlaps), and again with the scroll margin | 24 passed, 0 failed, both times |
| 4 | Upgraded again: 1.241.0 as committed | 24 passed, 0 failed; and the probes in English, German and Japanese, 10 of 10 |

The first of these is how the phone-sized window was found cut off (fix 13): its screenshot, not its result.

### AppInspect

`splunk-appinspect` 4.4.1 on the package: Splunk Cloud's checks (`cloud`) and the full set, as the workflow runs them, on 1.241.0 as committed: no failures, no errors, 2 warnings each. The other seven tag sets (`private_classic`, `private_victoria`, `migration_victoria`, `packaging_standards`, `aarch64_compatibility`, `ast`, `private_app`), on round 2's package: no failures, no errors. Its two warnings are the expected ones
([`splunk-app-handoff.md`](splunk-app-handoff.md)).

### The workflow

`.github/workflows/site-and-app.yml` runs `tools/splunk-app-frame-check.js` on every push, as before, now with its 17
checks. On this build's push (run 49127291552, on `f5588d2`) both jobs passed: the package is the one the page makes and
AppInspect's Splunk Cloud checks found no failures or errors; the offline check passed 22 of 22 and the frame check 17
of 17. GitHub's runners have wider fonts, so there the button chose by the same rule as here but differently: at
1024 px all of Back to Splunk in Flow and the views like it, the header 21 px taller, as any form makes it; at 640 px
"Splunk"; at 390 px the arrow; at 320 px over the frame.
