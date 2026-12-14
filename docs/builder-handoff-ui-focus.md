# Builder handoff: focus that can be seen, wherever it lands

**For:** an AI agent maintaining `index.html` in `adamliq/Splunk-pipeline-explorer`
**Start from:** Build 242.
**Applied:** as Build 243, in `index.html` on the branch `claude/build-page-layout-bl6jk1`. It is **not merged to `main`** until a merge is asked for. Nothing is left to apply: the rest of this handoff records what was done and checked. The Splunk app made from it is 1.243.0; its own files change only by the version the build stamps in them.
**One new block, no styles:**
- `<script id="ui-focus-v243">` (175 lines), after `ui-keys-v242`, containing [`docs/mockups/ui-focus-prototype.js`](mockups/ui-focus-prototype.js). It sets no global variables. It listens for focus moving on the document, before the page's own handlers; it wraps `switchView` and the Builder's `drawBuilderDrawer`, as earlier blocks do, and, for the elements of the Builder's diagram only, `Element.prototype.scrollIntoView` (the page already wraps `HTMLElement.prototype.focus`, Build 199); it watches the toolbar's size, and the Builder canvas's and drawer's; it sets `scroll-padding-top` and `--clear243` on the page's root element, and `inert` on the Builder's diagram while its drawer fills the canvas; and in the Builder it pans the canvas through the Builder's own `state.builderViewport` and `applyBuilderViewport`.

**5 in-place edits, 5 replacements,** under "The edits". Each old string occurs as often as the edit says in Build 242, and none changes the number of lines.

The edits and the block are also in [`docs/mockups/ui-focus.diff`](mockups/ui-focus.diff), a unified diff against Build 242's `index.html`. It has no context lines, so it applies with `git apply --unidiff-zero`.

**The request:** "Do another round of checks", after Build 242's rounds ([`builder-handoff-ui-keys.md`](builder-handoff-ui-keys.md)), which had ended with a round that found nothing. This round checked what those hadn't: where keyboard focus lands, Tab by Tab, forward and back, in every view at four window sizes (WCAG 2.2's Focus Not Obscured); every view, Operate page and OV page in short windows, a phone on its side and 200% zoom; the Builder in the settings people turn on (high contrast, less motion, wider text spacing, storage off), which round 7 had checked outside the Builder only; and whether status messages reach a screen reader. What it found was fixed, and the checks run again on the page as committed: they find nothing. The first such run, on a draft of Build 243, found two things more, fixed here too: Build 239's own check that "Show affected stages" stops just below the toolbar failed (fix 1), and in the Builder at 720 × 450 and on a phone, the cases fixes 6 to 8 deal with.

**Sources:**
- WCAG 2.2: [Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), [Focus Not Obscured (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-enhanced.html) (the "partly hidden" counts below), [Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), [Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html), [Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html).
- WCAG technique [C43: using CSS scroll-padding to un-obscure content](https://www.w3.org/WAI/WCAG22/Techniques/css/C43). MDN: [`scroll-padding-top`](https://developer.mozilla.org/en-US/docs/Web/CSS/scroll-padding-top), [`position: sticky`](https://developer.mozilla.org/en-US/docs/Web/CSS/position#sticky_positioning), [`Element.scrollIntoView()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollIntoView).
- [axe-core](https://github.com/dequelabs/axe-core) 4.10.2 and [its rules](https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md).

The storyboard is [`docs/mockups/ui-focus-mockup.html`](mockups/ui-focus-mockup.html): scenes on Build 243 with the fixes marked, and Build 242's for comparison.

## The round

Round 9, in the scratch work. Each check ran first on Build 242; what it found was fixed, and where a finding was the check's own mistake, the check was mended and says so.

- **Where focus lands** (`focus43.js`): in each view, each Operate page, each OV page and the Builder, at 1440 × 900, at 720 × 450 (1440 × 900 at 200% zoom), on a phone (390 × 844) and on a phone on its side (844 × 390): Tab from the top 120 times, then Shift+Tab back 60, and after each step, two frames on, whether the control with focus can be seen: whether anything fixed or sticky lies over all of it (`focus-obscured`), anything else does (`focus-covered`), it is outside the window (`focus-offscreen`), or it isn't shown at all; and whether Tab stops moving. On Build 242, in its 264 runs: 632 findings in 95 of 264 runs (`focus-obscured` 444, `focus-covered` 177, `focus-offscreen` 11). Nearly all were the same few things: the toolbar, which sticks to the top of the window, and Matrix's follow bar, its column heads and Config's file heads, which stick under it, over a control the browser had just scrolled to the window's top edge (Shift+Tab does that); on a phone, the view tabs' row, where Chromium left a tab 6 px in view under the search button. The check's own first mistakes, mended before these counts: a clear hit area over a link counted as covering it; a flat SVG line, which has no height, counted as unseen; two buttons alike (two Remove buttons) counted as one that Tab couldn't leave; and a link under its own label, in its own diagram, counted as covered, though its ring is drawn round both. It now looks through clear boxes, gives a line a little room, tells controls apart by identity, and lets a diagram's parts overlap. Later, with the Builder's menus and its drawer of topology tools open, and its 17-component reference topology: on Build 242, 267 findings in 25 of the 32 runs of those states (`focus-covered` 149, `focus-obscured` 108, `focus-offscreen` 10): an open menu stayed open when Tab left it, over the toolbar and the canvas; and the drawer covered the cards, links and markers under it, which Tab still reached. Long bent links are now judged at points along them, not across their box. And in a window 760 px wide or less, where the Builder stands its cards in one column and its drawer fills the canvas (the confirmation run's finds): with the drawer open, Tab went on to the cards under it, out of sight; Tab to a card past the canvas's edge scrolled the canvas box itself, which is meant never to scroll, and the drawer slid away with it (on Build 242, with the reference topology at 720 × 450, 5,287 px down); and in the column, links' labels and the review markers on them lay under cards.
- **The sweep in short windows** (`sweep43.js`, the sweep of round 8 with its states again at 844 × 390 and at 720 × 450: the views, the glossary and a stage's dialog, each Operate page and each OV page, 124 states; and `sweep40b.js`, Build 240's Builder sweep with 14 of its states again at both sizes, 28 states). On Build 242: the views none; the Builder 8 (`small-target` 4, `axe:target-size` 4), all in one state (see "Notes").
- **The Builder in the settings people use** (`modes43.js`, round 7's check on 12 Builder states, with its menus and drawers open and the reference topology): on Build 242, high contrast and the page's own colours 24 each, all the same controls, hidden under an open menu or the drawer, not missing a focus look; less motion 2: with a component selected the page never rested, drawing a frame and redrawing its inspector's capability panel about 60 times a second; wider text spacing 4 (see "Notes"); storage off none.
- **Status messages**: every element the page uses for one is a live region or inside one: the Builder's status line, Operate's and Config's notices, the toasts. Three copy buttons say "Copied" by changing their own label (see "Notes").

## The changes

Each fix names what it changed: an edit (by its key, under "The edits"), or the block.

### Focus not hidden

- **1. The toolbar's height kept clear.** While the toolbar sticks to the top of the window (not on a phone, where it scrolls away with the page), the page keeps its height and 8 px clear at the top whenever it scrolls something into view: `scroll-padding-top` on the page, kept in step with the toolbar's size, which changes as it wraps (WCAG technique C43). Shift+Tab, and the page's own scrolling to a stage or a heading, now stop below it (the block). Two of the page's own scroll margins already held the toolbar's height: "Show affected stages" stops with the first highlighted stage 16 px below the toolbar (Build 239), and Operate's scenario pack and the banner that says where a scenario's settings came from keep 96 px above them (Build 235). With both, they stopped 91 px lower; Build 239's own check found it. The block puts the same height in `--clear243`, and they take it off theirs (`stage-margin`, `pack-margin`), so they stop where they did, at every width: the stage 99 px from the top at 1440, 1024 and 900 px, 16 px at 800 and 390 px, as on Build 242.
- **2. Nothing stuck over what has focus.** Below the toolbar other things stick in their views: Matrix's follow bar and its column heads, Config's file heads in their list, OV's tabs and the first columns of its wide tables. When keyboard focus lands on a control that one of them lies over (over the control's top half, or bottom, left or right), the box it sticks within scrolls the control clear, with 8 px to spare. The block finds what sticks from the page's own styles: any element a rule makes sticky or fixed. It acts once the browser has scrolled (in the next frame), and again after any smooth scrolling. Focus from a pointer moves nothing.
- **3. A control half out of its row comes into view.** On a phone, Shift+Tab along the view tabs' row left Chromium's row where it was, with the tab 6 px in view and the rest under the search button: Chromium doesn't scroll a box for a control it can see any of. When keyboard focus lands on a control its own scroll box has left partly out of sight, and it fits in the box, the box brings it all into view (the block).

### The Builder

- **4. A menu closes when Tab leaves it.** The Builder's menus (File, Edit, View and the others) closed on a click elsewhere or on Escape, not when Tab took focus out: the menu stayed open over the toolbar and the canvas, and Tab went on to the Zoom buttons and review markers under it. Now focus moving anywhere outside an open menu closes it, as a click there did (the block).
- **5. The canvas keeps what has focus in view.** Topology tools (History, Review, Inventory and the others) open in a drawer over the right of the canvas, and what was under it stayed in the Tab order; and a card past the canvas's edge, panned or zoomed away, took focus where it couldn't be seen. When keyboard focus lands on a card, link, handle or marker outside the open part of the canvas (the canvas, less the drawer where one is open), the canvas pans the least it can to bring it in, with 16 px to spare, as a drag would; and then off the canvas's minimap or its hint on moving about, if one would lie over its middle (the block).
- **6. The canvas box stays put; what is brought into view is panned to.** The canvas clips what lies past its edges and pans the diagram with a transform. But to show a card that keyboard focus lands on past an edge, the browser scrolls the box itself (a box that clips can still be scrolled), and what is laid over the canvas goes with it: the drawer, the minimap, the zoom buttons. On Build 242, Tab through the reference topology scrolled the box 5,287 px down at 720 × 450, and 868 px across at 1440 × 900; with Review's drawer open, the drawer slid out of sight, further with each Tab. The Builder's own way of showing a card, from Inventory, Rules or a network path, scrolls it to the middle (`scrollIntoView`), and did the same to the box; and as a box can't scroll before its corner, a card left of or above it couldn't be reached at all: at 160% on the reference topology, of four cards far apart, Build 242 brought two near the middle (118 px off it) and left two out of sight. Now a focus scroll of the box becomes the same pan of the diagram, and the box goes back, and `scrollIntoView` on an element of the diagram scrolls the page to show the canvas, as before, then pans the diagram to put the element where it was asked (the middle, an edge or the nearest place) in the open part of the canvas: the four cards each come to the middle, within 1 px, and the box never scrolls (the block).
- **7. Tab passes by the diagram the drawer covers.** In a window 760 px wide or less the drawer of topology tools is as wide as the canvas, and fills it. The cards, links and markers under it could be neither seen nor clicked, but Tab went on to them: on Build 242 on a phone, with History open, 120 Tabs stopped 53 times in the diagram, 29 of them under the drawer, and the rest only because the canvas box had scrolled the drawer aside (fix 6). While the drawer lies over nine tenths of the canvas or more, the diagram is inert, as what lies under a sheet is; with the drawer closed, or beside the diagram in a wider window, it is back. It keeps in step at once as the drawer opens and closes (closing it gives focus back, which may be to a card), and as the window changes; focus on a card the drawer has just covered goes to the drawer's chosen tool (the block).
- **8. Labels and review markers clear of the cards in the column.** In a window 760 px wide or less the Builder stands its cards in one column, its links running down beside them. The label placement (Build 157) keeps a link's label, and the review marker on it, off the cards; but it looked for the cards where the wide layout's model has them, as much as several hundred pixels from where the column draws them, and put labels under cards: in the reference topology at 720 × 450, 7 of its 12, and Tab reached three review markers that couldn't be seen. In the column it now takes the cards where they are drawn (`column-cards`). In the reference topology on a phone, of the six labels that lay under cards, three now stand clear of them, and three, with no clear place near their link, are hidden, the link carrying their text as its title, as the placement does in the wide layout; their review markers stand on the link, clear of the cards, one touching a card's edge.
- **9. The Builder rests with a component selected.** With a component selected, the inspector redrew its capability panel every frame: the Builder counts any change inside it as a change from outside, which makes its panels stale, and the panel's own redraw was such a change, so the next frame redrew it again; and the inspector's tab strip wrote its chosen tab into its attributes on every pass, a change each time, even when the tab was the same. The panel's own redraw no longer counts (changes made before it still do), and the tab strip writes only a new tab (`capability-own-redraw`, `inspector-tab-same`). It is a fix of the page's work, not its look: nothing on the screen moved, but it drew about 60 frames a second, and redrew the panel as often, while nothing happened.

### Notes

- **Three copy buttons say "Copied" in their own label**: one in Config's tools, and two in the Builder's fleet tools (the deployment server's client search and an app's event search). The button has focus when its label changes, and most screen readers read out the new name of the control with focus. A live region would make sure of it in the rest but say it twice in most, so they stay as they are. Every other status message is in a live region.
- **The Builder's help on a phone on its side.** With Help › Canvas controls open at 844 × 390, the help covers the review markers of the cards under it: 14 px buttons whose hit areas the sweep counts as 24 px, but axe's `target-size` judges by the part that shows, a sliver, and Build 240's sweep's own rule the same (8 findings in that one state). Keyboard focus doesn't land under it (the focus check finds nothing there), and the help, opened by the person, closes with Got it or Escape. It stays as it is.
- **Builder cards with wider text spacing.** A card's band name ("Cloud identity provider") is cut short with an ellipsis, as it already is at times without wider spacing; it has a title, and the card's name says it. A managed service's facts ("Region not set · 0 playbooks · Automation Broker: Not recorded") are cut short at the bottom. Both are summaries: the inspector shows them whole once the card is chosen. The spacing check now leaves a Builder card's summary lines out, as it leaves out Flow's stage cards.
- **Partly hidden** (WCAG's AAA level, not a finding): the focus check also counts controls that something lies over in part. On Build 242, 284 in all; on Build 243, 6.

### Not covered

- What a screen reader says at each step.
- Browsers other than Chromium; scrolling a box for a control partly in view differs between browsers, and fix 3 makes it the same.
- The Builder's layout model for the narrow column, which places cards elsewhere than the column draws them. Only the label placement now takes what is drawn; nothing else the checks reach reads the model there.

## The edits

Each on Build 242's line, in the order of the page.

1. **Line 7,867, in the Builder’s label placement (Build 157).** Fix 8, `column-cards`. In the narrow layout (760 px or less) the cards stand in one column, drawn where the column puts them, but the label placement (Build 157) looked for them where the wide layout’s model has them: labels, and the review markers on them, were put under cards. In the column it takes the cards as drawn.
```
old:  const cards=new Map(state.builderNodes.filter(n=>positions.has(n.id)).map(n=>[n.id,builderV123Pad(builderCardBox(n.id,positions),2)]));
new:  const drawn243=resolvedUnifiedLayoutMode()==='vertical'?new Map([...document.querySelectorAll('#builderTree [data-unified-node-wrap]')].filter(w=>w.offsetWidth).map(w=>[Number(w.dataset.unifiedNodeWrap),{x:w.offsetLeft,y:w.offsetTop,w:w.offsetWidth,h:w.offsetHeight}])):null,cards=new Map(state.builderNodes.filter(n=>positions.has(n.id)).map(n=>[n.id,builderV123Pad(drawn243?.get(n.id)||builderCardBox(n.id,positions),2)])); // in the column, the cards where they are drawn
```
2. **Line 12,468, in the Builder inspector’s tab strip.** Fix 9, `inspector-tab-same`. The same loop: the inspector’s tab strip wrote its chosen tab into its attributes on every pass, a change each time, even when the tab was the same; it writes only a new one.
```
old:  bar.dataset.tab=tab;selectTabButton(tab);
new:  if(bar.dataset.tab!==tab)bar.dataset.tab=tab;selectTabButton(tab);
```
3. **Line 12,594, in the Builder inspector’s upkeep.** Fix 9, `capability-own-redraw`. With a component selected, the Builder never rested: each frame the inspector redrew the capability panel, the Builder counted that redraw as a change from outside, which made the panel stale, so the next frame redrew it again. The panel’s own redraw no longer counts; changes made before it still do.
```
old:  if(mode==='component')renderBuilderCapabilityInspector(); // the click path skips it; it is memoised
new:  if(mode==='component'){if(builderRenderObserver160.takeRecords().length)invalidateBuilderRender160();renderBuilderCapabilityInspector();builderRenderObserver160.takeRecords()} // the click path skips it; it is memoised, and its own redraw is not a change from outside
```
4. **Line 17,158, in Operate’s scenario library styles (Build 235).** Fix 1, `pack-margin`. Operate’s pack and the banner that says where a scenario’s settings came from kept 96 px above them when scrolled to, for the toolbar; the page now keeps the toolbar’s height clear itself (--clear243, fix 1), so they keep what is left of the 96 px.
```
old: .sl235Pack,.sl235Banner{scroll-margin-top:96px}
new: .sl235Pack,.sl235Banner{scroll-margin-top:max(0px,96px - var(--clear243,0px))}
```
5. **Line 17,556, in Flow’s stage styles (Build 239).** Fix 1, `stage-margin`. “Show affected stages” stops with the first stage 16 px below the toolbar (Build 239): its margin held the toolbar’s height, which the page now keeps clear itself (--clear243, fix 1), so it takes that off, and the stage stops where it did.
```
old: #pipeline,#pipeline .stage{scroll-margin-top:calc(var(--stick231,83px) + 16px)}
new: #pipeline,#pipeline .stage{scroll-margin-top:calc(var(--stick231,83px) + 16px - var(--clear243,0px))}
```

## The records

Before `</body>`, after Build 242's records, `<script id="ui-focus-records-v243">` adds to the change register's "Explorer foundations" group:

```
['Focus that can be seen, wherever it lands','Every view, Operate page and OV page tabbed through, forward and back, at 1440 by 900, at 200% zoom, on a phone and on a phone on its side, and the Builder in each of its menus and drawers, and fixed until no stop was hidden: the page keeps the sticky toolbar, table heads and file heads clear of what has focus; a control half scrolled out of its row comes into view; the Builder’s menus close when Tab leaves them; the canvas pans what has focus clear of the drawer, the minimap and its edges; and with a component selected the Builder rests, where its inspector had redrawn every frame.',true]
```

and sets the build to 243 of 14 Dec 2026: the Builder's `data-build-number` and `data-build-date`, the page's title, and the ⓘ text.

## The checks

All in the scratch work, run on `index.html` as committed, and on Build 242 for comparison where it says so. One change came after the full run: the Builder's drawer wrapper (fix 7) had measured the canvas and the drawer on every redraw, as the Builder calls it on each, and now acts only when the drawer opens or closes. The timing runs (section 9) found no difference that held from one order to the other, but a redraw no longer measures anything. Everything that reaches the Builder, and the repository's checks, then ran again on the page as committed: sections 1, 6, 7, 8, 10 and 11, Build 242's keyboard flows, the Builder's focus runs and settings, and Build 240's Builder sweeps; and the timing runs. The checks of the views alone (round 8's sweeps, every control pressed, the settings on the views, and the focus runs outside the Builder) are from the full run on the page before it, which differs only in that wrapper.

### 1. Build 243's acceptance checks

`acc43.js` checks each fix where a person meets it. On Build 243, 10 passed, 0 failed; on Build 242, 9 failed and 1 passed, check 7, which holds what Build 242 already did:

- 1. Matrix: Shift+Tab back up through 25 rows, each row with focus is in sight, none under the sticky toolbar, follow bar or column heads; the page keeps the toolbar’s height clear when it scrolls
- 2. Config: Shift+Tab back up the file list, each line’s stage with focus is in sight, none under the file’s sticky head
- 3. A phone: Shift+Tab back along the view tabs’ row, each tab with focus is all in view in its row, none left under the search button
- 4. Builder: Tab out of the open File menu closes it, and the next control has focus in sight
- 5. Builder, reference topology, Review’s drawer open: Tab through the diagram, every card, link and marker with focus is in sight (the canvas pans it clear of the drawer, the minimap and its edges)
- 6. Builder: with a component selected and nothing happening, the page rests: no frames drawn and the capability panel not redrawn, over a second
- 7. Show affected stages stops with the first stage 16 px below the toolbar, at 1440, 1024 and 390 px, and Operate’s pack keeps 96 px (12 on a phone): the toolbar’s clearance and their own margins are not added twice
- 8. Builder at 720 × 450, reference topology: Tab through the diagram, the canvas box never scrolls (the diagram pans instead) and every card, link and marker with focus is in sight
- 9. Builder at 720 × 450, History’s drawer filling the canvas: Tab passes by the diagram under it (no stop there in 60 Tabs); Close gives focus back to the Edit menu, and Tab reaches the diagram again
- 10. Builder at 160%, reference topology: bringing a card to the middle (as Inventory, Rules and a network path do) brings each of four far-apart cards to the canvas’s middle, within 2 px, and the canvas box doesn’t scroll

### 2. Where focus lands

`focus43.js` on Build 243: 66 states at 4 sizes (1440 × 900, 844 × 390, 720 × 450, 390 × 844), 264 runs, 47,520 Tab and Shift+Tab steps: no findings; page errors: none.

### 3. The sweeps

| Sweep | States | Build 243 |
|---|---|---|
| Round 8’s sweep of the views (`sweep42.js`): the views, the glossary, Operate’s and OV’s pages, at 1440 × 900, 390 × 844 and 320 × 700, OV in both themes | 213 | no findings; page errors none |
| The same in short windows (`sweep43.js`): at 844 × 390 and 720 × 450 | 124 | no findings; page errors none |
| Build 240’s Builder sweep (`sweep40.js`): the Builder at 1440 × 900 and 390 × 844 | 62 | no findings; page errors none |
| The same in short windows (`sweep40b.js`): at 844 × 390 and 720 × 450 | 28 | `small-target` 4, `axe:target-size` 4; page errors none |

### 4. The settings people use

| Check | Setting | States | Findings |
|---|---|---|---|
| `modes42.js`: the views, Operate’s and OV’s pages | Windows high contrast: a control’s look with focus, in pixels (726 controls) | 59 | none |
| `modes42.js`: the views, Operate’s and OV’s pages | The page’s own colours: the same picture test (726 controls) | 59 | none |
| `modes42.js`: the views, Operate’s and OV’s pages | Less motion: anything still moving | 59 | none |
| `modes42.js`: the views, Operate’s and OV’s pages | Browser storage off: page errors and warnings | 59 | none |
| `modes42.js`: the views, Operate’s and OV’s pages | Wider text spacing: text newly cut off | 59 | none |
| `modes43.js`: the Builder, 12 states | Windows high contrast: a control’s look with focus, in pixels (470 controls) | 12 | none |
| `modes43.js`: the Builder, 12 states | The page’s own colours: the same picture test (470 controls) | 12 | none |
| `modes43.js`: the Builder, 12 states | Less motion: anything still moving | 12 | none |
| `modes43.js`: the Builder, 12 states | Browser storage off: page errors and warnings | 12 | none |
| `modes43.js`: the Builder, 12 states | Wider text spacing: text newly cut off | 12 | none |

### 5. Every control pressed, and the keyboard flows

`controls42.js` on Build 243: 717 controls pressed in 61 states: no findings; page errors and warnings: none. Build 242's keyboard flows (`keys42.js`): 30 passed, 0 failed.

### 6. Earlier builds' checks on Build 243

| Check | Build 243 |
|---|---|
| Build 242's acceptance checks (`acc42.js`) | 8 passed, 0 failed |
| Build 241's (`acc41.js`) | 15 passed, 0 failed |
| Build 240's (`acc40.js`) | 29 passed, 0 failed |
| Build 239's (`acc39.js`) | 38 passed, 0 failed |
| Build 238's (`acc38.js`) | 26 passed, 0 failed |
| Build 240's keyboard flows (`keys40.js`) | 28 passed, 0 failed |
| Build 240's sweep of the Builder's states (`sweep40.js`) | no findings, in 62 states |

### 7. Regression against Build 242

`reg40.js` opens each page state on Build 242 and on Build 243, both in OV's light theme: the 7 views, the 23 Operate pages and the 28 OV views, 58 states. It compares the text a person sees and the visible controls.

| Window | States | The same | Different |
|---|---|---|---|
| 1440 × 900 | 58 | 27 | 31 |
| 390 × 844 | 58 | 27 | 31 |

Every difference is the build's own: the build number and date in the page's and the exports' stamps, the change register's counts (one item more), and the exports' times and sizes. No text a person sees and no visible control differs otherwise.

### 8. The repository's checks

| Tool | Build 243 |
|---|---|
| `tools/offline-check.js`: every view and OV tab drawn, and every export made, with no network | 22 passed, 0 failed |
| `tools/builder-connector-check.js`: the Builder's links as cards are added and dragged | 66 of 66 link states OK, the same output as Build 242’s |
| `tools/builder-space-check.js`: the canvas's share of the screen at 7 window sizes | 7 of 7 meet their targets, the same output as Build 242’s |
| `tools/splunk-app-frame-check.js`: the app's script on the page, in a stand-in for Splunk Web | 17 passed, 0 failed |

### 9. Time

The Builder's redraw tool (`tools/builder-perf-check.js`), five times on each page in turn, alone in the browser, with the Splunk lab stopped: medians of the five runs' medians, and their spread.

| Topology | Build 242 | Build 243 | Budget |
|---|---|---|---|
| default | 26 ms (22 to 29); 27 ms (25 to 31) moved | 25 ms (22 to 30); 27 ms (23 to 32) moved | 40 ms |
| fan5 | 35 ms (31 to 38); 35 ms (30 to 42) moved | 35 ms (28 to 47); 35 ms (30 to 40) moved | 50 ms |
| fan8 | 57 ms (52 to 65); 61 ms (53 to 67) moved | 57 ms (53 to 65); 61 ms (53 to 69) moved | 80 ms |
| reference | 61 ms (56 to 62); 68 ms (60 to 72) moved | 62 ms (55 to 69); 70 ms (67 to 77) moved | 120 ms |

Every median is within its budget, in both orders. No run needed the tool’s retry.

The same five runs again with the order reversed, Build 243 first in each pair: medians, Build 242 then Build 243, default 29 and 28 ms (32 and 31 moved); fan5 40 and 38 ms (40 and 39 moved); fan8 63 and 62 ms (68 and 68 moved); reference 68 and 61 ms (78 and 78 moved). The tool times the wide layout at its own window size: of Build 243's changes to the Builder, the label placement's (fix 8) works only in the narrow column, and the others act on focus, on the drawer opening and closing, and on bringing a card into view, none of which the tool does.

### 10. The app in Splunk

Splunk Enterprise 10.6.2.5 in Docker, started by `tools/splunk-lab.sh` with 1.243.0 (Build 243) installed: `tools/splunk-app-check.js`, 24 passed, 0 failed. The language probes, with the keyboard, in English, German and Japanese: 10 passed, 0 failed. The lab was stopped before the timing runs.

`splunk-appinspect` 4.4.1 on the package, the two tag sets the workflow runs: Splunk Cloud's checks (`cloud`), 0 errors, 0 failures, 2 warnings, 96 passed; the full set (`splunk_appinspect`), 0 errors, 0 failures, 2 warnings, 100 passed. The same as 1.242.0’s; the two warnings are the expected ones, the page’s example private addresses and Mako’s parser failing on its JavaScript ([`splunk-app-handoff.md`](splunk-app-handoff.md)).

### 11. The build

`index.html` as committed, Build 243, is the tested page with this handoff's records. `python3 -I tools/build-splunk-app.py` made the Splunk app 1.243.0, build 24300, from it, and `--check` says they agree. The package, [`splunk-app/dist/splunk_pipeline_explorer-1.243.0.tgz`](../splunk-app/dist/splunk_pipeline_explorer-1.243.0.tgz), replaces 1.242.0's: 13 files, 1,213,924 bytes, SHA-256 `adde6e4ed11ca83c193105e1a939288421f619598c8b030d57abb52e178222e7`. `APP_REVISION` stays 0: the app's own files change only by the version stamped in them. The workflow, `.github/workflows/site-and-app.yml`, ran on this build's push (run 49418235105, on `f12939c`), and both jobs passed: the package is the one the page makes, and AppInspect's Splunk Cloud checks found no failures or errors, with the two expected warnings; the offline check and the frame check passed.
