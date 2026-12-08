# Builder handoff: the Builder, element by element

**For:** an AI agent maintaining `index.html` in `adamliq/Splunk-pipeline-explorer`
**Start from:** Build 239.
**Applied:** as Build 240, in `index.html` on the branch `claude/build-page-layout-bl6jk1`. It is **not merged to `main`**, which stays at Build 238 until a merge is asked for. Nothing else is left to apply: the rest of this handoff records what was done and checked.
**One new block, and its styles:**
- `<script id="ui-builder-v240">` (115 lines), after `ui-states-v239`, containing [`docs/mockups/ui-builder-prototype.js`](mockups/ui-builder-prototype.js). It sets no globals. It wraps `showBuilderObjectMenu`, `hideBuilderObjectMenu` and `clearBuilderSearchFocus`, as earlier blocks wrap the app's functions. It watches the canvas (its cards' classes), the topology tools drawer's tabs, the Builder as its panels draw their lists and tables, the presentation's overlay, the help card's style and the Inspector's width. It listens for Escape on the window, ahead of the page's handlers on the document, for the About text and the help card; and after any Escape in the Builder it looks at where focus has ended, to give back focus that was dropped or sent to the canvas.
- `<style id="ui-builder-v240-styles">` (36 lines), after `ui-states-v239-styles`, containing [`docs/mockups/ui-builder-prototype.css`](mockups/ui-builder-prototype.css).

**9 in-place edits, 9 replacements,** under "The edits". Each old string occurs once in Build 239, and none changes the number of lines.

The edits, the block and the styles are also in [`docs/mockups/ui-builder.diff`](mockups/ui-builder.diff), a unified diff against Build 239's `index.html`. It has no context lines, so it applies with `git apply --unidiff-zero`.

**The request:** "Iterate through all elements of the builder applying fixes until none left", after Build 239's states and focus. So every state the Builder can be put in was swept for what a keyboard, a pointer and a screen reader meet there. Each finding was fixed and the sweep run again, until it found none.

**Sources:**
- WCAG 2.2: [Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), [Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), [Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), [Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), [Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).
- WAI-ARIA Authoring Practices: [the tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), [the menu button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/), [the dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).
- [ARIA in HTML](https://www.w3.org/TR/html-aria/): which roles an element may take (a button may not be a group; an aside may not be a dialog).
- [axe-core](https://github.com/dequelabs/axe-core) 4.10.2 and [its rules](https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md).

The storyboard is [`docs/mockups/ui-builder-mockup.html`](mockups/ui-builder-mockup.html): eight scenes on the new page with the fixes marked, and Build 239's for comparison.

## The sweep

**States, 62.** The Builder as it opens; each of its seven menus open; a component selected, a link selected, several selected; every panel, drawer and dialog its menus open (History, Find, Bulk edit, Connection template, Patterns, Tidy layout, Containers, Layout profiles, Coverage, Review, Rules, Route validation, Readiness, Trace path, Inventory, Network, Statistics, Configuration draft, Help, About, Print / present, Clear canvas, the SOAR guide); each View toggle (Components, Inspector, Minimap, Line jumps, Focus canvas, Presentation); a card's actions menu, its connection popup, the Insert dialog and its change-impact review, a review popup and the recovery banner. Eight more on the 17-component reference topology (`docs/mockups/ov1-reference-topology.json`): as it opens, collapsed, zoomed out, with a component or a link selected, and with Inventory, Review or Containers open. And eight at 390 × 844: as it opens, with a component or a link selected, the File menu, the palette, the Inspector, the minimap and the reference topology.

**In each state, on what the Builder's screen shows** (the Builder, the page's header and view switcher, and whatever the Builder lays over the page):
- axe-core's WCAG 2.0, 2.1 and 2.2 A and AA rules, and its best practices.
- Five checks of its own: things with a pointer that the keyboard can't reach; controls whose look doesn't change with keyboard focus; focus stops that can't be seen; text cut short with no title to read it whole; and targets under 24 px with no room round them. A target counts by what a pointer hits: of the 9 points of a 24 px square round its centre, all must hit it, so an invisible hit area counts, and a target under an open menu or popup isn't judged.
- axe measures a target by its box. Where it reports one under 24 px, the same 9 points are tried; if all hit it, its hit area is a pseudo-element axe doesn't see, and the report is counted as met, not as a finding.

**And 28 keyboard flows.** Each menu, the drawer, the Insert dialog, a review badge's popup, a link's review marker, a card's actions menu (from Enter and from Shift+F10), a connection handle's popup, About, the presentation, Clear canvas, the help card and the panels (Bulk edit, Containers, Find, History, Layout profiles, Configuration draft), and Escape on a card, a link, the search and the Inspector. Each is opened from its own control with the keyboard alone. A flow passes when focus goes where the pattern says (into the menu, dialog or drawer), the arrow keys move where they should, Escape closes it, and focus comes back to what opened it, or stays where it was when nothing was open. Focus on the canvas never counts as given back.

| | Build 239 | Build 240 |
|---|---|---|
| Findings in the 62 states | 849, in 60 states | none |
| axe-core’s | 667 | 0 |
| The five checks’ own | 182 | 0 |
| axe’s target-size reports met by a hit area (not findings) | 0 | 148 |
| Keyboard flows that pass | 17 of 28 | 28 of 28 |

By fix, Build 239’s findings and failed flows (Build 240 has none of either):

| # | Fix | Build 239 |
|---|---|---|
| 1 | A link’s focus | none found by the sweep or the flows; see the fix |
| 2 | Connection handles | targets under 24 px with no room 4; `target-size` 4 (in 1 state) |
| 3 | Review badges and a card’s actions button | targets under 24 px with no room 141; `target-size` 4 (in 45 states) |
| 4 | Cards’ role and state | `aria-allowed-role` 350 (in 58 states) |
| 5 | The actions menu’s focus | flows failed: card actions menu (Shift+F10) |
| 6 | The drawer: dialog, heading and tabs | `aria-allowed-attr` 168; `aria-allowed-role` 14; `heading-order` 1 (in 14 states); flows failed: drawer from Validate › Review |
| 7 | The rules’ search | targets under 24 px with no room 1 (in 1 state) |
| 8 | Lists’ names | `select-name` 5 (in 5 states) |
| 9 | Tables that scroll | `scrollable-region-focusable` 3 (in 3 states) |
| 10 | Help’s card | flows failed: help |
| 11 | Escape in the Builder | flows failed: about, Escape on a card, Escape on a link, Escape on the search, Escape on the Inspector, find |
| 12 | The palette’s icons | `color-contrast` 14 (in 2 states) |
| 13 | The Insert dialog | `aria-allowed-role` 1; `aria-dialog-name` 1 (in 1 state) |
| 14 | The View menu’s on/off items | `aria-required-parent` 4 (in 1 state) |
| 15 | The resize handle | `aria-required-attr` 48; targets under 24 px with no room 8 (in 48 states) |
| 16 | The find, review and group controls | `aria-prohibited-attr` 47 (in 47 states) |
| 17 | Small buttons | targets under 24 px with no room 3; `target-size` 2 (in 2 states) |
| 18 | Panels’ focus on Escape | flows failed: bulk edit, containers |
| 19 | Cut bands | cut text with no title 17 (in 8 states) |
| 20 | The presentation | pointers with no keyboard 8; `scrollable-region-focusable` 1 (in 1 state) |

The checks were refined as the rounds went (below), and the table runs them as they ended, on both pages, so fix 1 isn't counted in it. The first run counted Build 239's focused links as focus stops that can't be seen (163, in 45 states), measuring a link without its stroke. Measured with it, a focused link on Build 239 has a focus look: the box round its line, two hairlines on a level link. Fix 1 replaces that with a band.

### Six rounds

1. **Build 239: 892 findings of 33 kinds**, in the 48 states the first run could reach of its first 50 (two View toggles it couldn't yet open). The keyboard flows found six faults: focus lost, left behind or sent to the canvas, and an About text that Escape didn't close. The fixes below, 1 to 20.
2. **17**, all targets. Review badges whose 24 px square the selected card's actions button cut into (fix 3), or an open menu covered: nothing under an open menu can be used until it closes, so the check stopped judging those. And, on the reference topology with a link selected, a connection handle that the card below partly covered. Two states were added, Readiness and Patterns. Keyboard flows: 28 of 28.
3. **1**: that handle. Ten states were added: a card's actions menu and connection popup, the change-impact review, several selected, the recovery banner, the reference topology collapsed and zoomed out, and the phone's palette, Inspector and minimap. They found 10 more: a card's handles in two rows whose targets overlapped, badges beside an open popup, and "Not connected" bands cut short. Handles became 24 px tall (fix 2), and every band takes its title (fix 19).
4. **1**, all 62 states and the 28 flows: that handle still. Being 24 px tall didn't help it: the card below, 19 px under the handle's own card, drew over its lower 6 px. A card whose handles show now sits above its neighbours (fix 2). Keyboard flows: 28 of 28.
5. **None**, and 28 of 28.
6. **The flows made stricter.** A panel opened from a menu must give focus back to that menu's button, and focus on the canvas never counts as given back. (The flow had let `div.builderCanvas.navigationEnabled` through, and it read focus inside Build 239's Insert dialog as nowhere, because the dialog drawn inside the overlay had no id.) They found two faults in Build 240's own work. Arrange › Containers took focus to the help card, because fix 10 took any help card shown just after a menu click for its own. And Escape from Containers still went to the canvas. Both are fixed (fixes 10 and 18). Then the sweep found none, and the flows passed 28 of 28: on the tested page, and again on Build 240 as committed (below).

## The changes

Each fix names what it changed: an edit (by its key, under "The edits"), the block or the styles. The table under "The sweep" counts what each fixed.

### Roles and names

- **1. A link with keyboard focus shows a band along it.** A link's focus ring was drawn round its hit path's box, which on a level or upright link has no height: two hairlines along the line, easily missed. Focus now draws the link's hit path itself, 16 units wide along the link, in the focus cyan at half strength (styles).
- **4. A component card is a button that says whether it is selected.** Cards were buttons given `role="group"`, a role a button may not take, and named by the component and its tier. They keep the name, lose the role, and are `aria-pressed` when selected (`card-role`); the block keeps that in step when a selection changes without a redraw.
- **6. The topology tools drawer is a non-modal dialog with tabs.** It was an `aside` with `role="dialog"` and `aria-modal="true"`. An aside may not be a dialog, and the drawer covers the canvas, not the page: the menu bar beside it stays live. It is a `div` (`drawer-element`), a dialog that isn't modal (`drawer-modal`), headed by its title as a level-3 heading (`drawer-title`), above the configuration draft's level-4 headings. Its section buttons carried `aria-selected`, which a plain button may not. They are tabs: a tab list named "Topology tools", the selected tab its one tab stop and naming the panel it shows; Left, Right, Home and End move along them and open each section (the block).
- **8. Lists are named:** Inventory's "Aggregate by", the connection template, the rules' status and the network's plane, which had no name (the block).
- **13. The Insert dialog is one dialog, named by its title.** The overlay it shares with the change-impact review is the dialog, named by `builderImpactTitle`. Inside it, the Insert dialog's `article` claimed to be a second modal dialog, named by `insertTitle`, so the overlay's name pointed at nothing while it showed. The article is plain (`insert-dialog`), and its title takes the id the overlay names (`insert-title`).
- **14. The View menu's on/off items are pressed or not.** They were `menuitemcheckbox`es with no menu round them: the menu bar is a set of disclosures with buttons in them, and they are now buttons, `aria-pressed` (`menu-toggles`).
- **15. The Inspector's resize handle says how wide the Inspector is.** It is a focusable separator, and one that takes focus must give its value: `aria-valuenow`, between 300 and 560, the range it may take, and "Inspector N px wide" (the block). The arrow keys already moved it, 12 px a press.
- **16. The find, review and group controls are a named group.** Their name was on a `div` with no role, which can't carry one (`dock-role`).

### Pointer targets

- **2. A card's connection handles** take 24 px at any zoom: a hit area round each, sized against the canvas's zoom (as Build 237 sized the links' review markers), and 24 px tall themselves, so when they wrap onto two rows their targets don't overlap (they were 20 px tall, 23 px apart). A card whose handles show (selected, one of several selected, or with focus inside) sits above its neighbours, as it already did on hover, so a card close below no longer covers them (styles). The lift is as specific as the page's hover rule, so a dragged card, the search's match and Statistics' highlight stay above it.
- **3. Review badges and a card's actions button** take 24 px at any zoom: a hit area round each, as for handles. On the selected card the badge already moved aside for the actions button (Build 163); it moves up to 16 px further, by the zoom, so their two targets don't overlap (styles).
- **15. The resize handle** has a 24 px grip round its 6 px line (styles).
- **17. Small buttons:** the canvas message's dismiss button, 23 × 18 px, is 24 px or more each way; the link inspector's two ends, 21 px tall, are 24 (styles).
- **7. The rules' search keeps its width** beside the status list, which took the row and left it 18 px; it is 160 px or more and the row wraps (styles).

### Focus and Escape

- **5. A card's actions menu takes focus however it opens.** Enter on a card already put focus on the first action; Shift+F10 and the menu key opened the menu and left focus on the card. All three now put it in the menu. Closing it with focus inside gives focus back to the card, or to the actions button that opened it (the block's wrap of `showBuilderObjectMenu` and `hideBuilderObjectMenu`).
- **10. Help › Canvas controls** shows a card that is a non-modal dialog named "Canvas controls and shortcuts". Opened from that menu item, it takes focus to its Got it button; Escape or Got it closes it and gives focus back to the Help menu's button. Focus was lost. When the page shows the card by itself, as it does for a first visit, focus stays where it is (the block).
- **11. Escape in the Builder.** The page's Escape handler for the palette and Inspector drawers ran even where they are docked beside the canvas, not drawers. It sent focus from wherever it was to the canvas: from a card, a link, a field, an open About text. It acts only in the Builder, and only where they are drawers (`escape-docked`). Escape now closes the About text, from its button or from within it, and focus stays on the button; before, the text stayed open (the block). Escape in the canvas search clears it, as before, and focus stays in the search; clearing redraws the Builder, and focus was lost (the block's wrap of `clearBuilderSearchFocus`).
- **18. Panels give focus back.** Escape closes the find, review and group panels (Bulk edit, Containers and the rest), as before. Focus goes back to what opened them, the menu's button or the dock's toggle. Build 239 dropped it, or sent it to the canvas. The page's own Escape handler for these panels gives focus to the dock's toggle, which the docked layout hides, and focus meant for a hidden control goes to the canvas. Any Escape in the Builder that would leave focus nowhere is handled the same way, once the Builder has redrawn (the block). The block looks only at where focus ends, after the page's handlers, and leaves alone the places where the page sends focus to the canvas on purpose: the docked palette, and the drawers of a narrow window.

### Reading and contrast

- **9. Tables wider than their frame can be scrolled by keyboard.** Inventory's table and the network's allow-list matrix, where they scroll, take focus as named regions, so the arrow keys scroll them; nothing in them took focus (the block).
- **12. The palette's icons** mix their tier colour with white, 70 to 30: 4.5:1 or more on their tinted ground, where the collection tier's blue was 4.14:1 (styles).
- **19. A card's band cut short** has its whole text as a title (the block).
- **20. The presentation.** Its stage names took Flow's pointer, a rule for Flow's stage cards, and do nothing on a click: no pointer (styles). Its stage, where it scrolls, takes focus as a named region (the block).

### Notes

- **Why the drawer isn't modal.** Build 239 made the Builder's two modal dialogs, the Insert overlay and the presentation, keep focus (`inert` beside them). The drawer was marked modal but isn't: it covers the canvas, and the menu bar, the header and the view switcher stay live beside it. So it no longer says it is modal, which tells a screen reader to hide everything beside it, the live menu bar included.
- **axe and pseudo-element targets.** axe reports review badges (18 px) and a card's actions button (20 px) as under 24 px: it measures their boxes. Their 24 px is a hit area drawn by a pseudo-element, and the badges' boxes stay as they are, because other code measures them to place link labels. On Build 240 the sweep tried every such report by pointer: 148 reports (140 on badges, 8 on actions buttons), in 45 states, each met: all 9 points of a 24 px square round its centre hit the target.

### Not covered

- The sweep covers the Builder, as asked, and what it shows of the page: the header and the view switcher. The other views are as Build 239 left them.
- axe checks the contrast of text, not of lines, borders and icons drawn as shapes. Build 239's visual audit covered those.
- The keyboard flows check where focus goes; they don't check what a screen reader says at each step. The names, roles and states the sweep checks are what a screen reader is given.

## The edits

Each on Build 239's line, in the order of the page.

1. **Line 3,078, in the Insert dialog’s markup.** Fix 13, `insert-dialog`. The Insert dialog is one dialog: the overlay is it, and the article inside it no longer claims to be another.
```
old: <article class="builderImpactDialog" role="dialog" aria-modal="true" aria-labelledby="insertTitle">
new: <article class="builderImpactDialog">
```
2. **Line 3,078, in the Insert dialog’s markup.** Fix 13, `insert-title`. The overlay is named by its title, which the Insert dialog now gives the same id as the change-impact review does.
```
old: <h3 id="insertTitle">
new: <h3 id="builderImpactTitle">
```
3. **Line 3,107, in the topology tools drawer’s creation.** Fix 6, `drawer-element`. The topology tools drawer is a dialog drawn as a div: an aside may not take the dialog role.
```
old: const drawer=document.createElement('aside');drawer.id='builderInspectorDrawer'
new: const drawer=document.createElement('div');drawer.id='builderInspectorDrawer'
```
4. **Line 3,107, in the topology tools drawer’s creation.** Fix 6, `drawer-modal`. The drawer covers the canvas, not the page: the menu bar beside it stays live, so it is a non-modal dialog.
```
old: drawer.setAttribute('role','dialog');drawer.setAttribute('aria-modal','true');
new: drawer.setAttribute('role','dialog');
```
5. **Line 3,107, in the topology tools drawer’s markup.** Fix 6, `drawer-title`. The drawer’s title is a heading, above its sections’ own.
```
old: <div class="builderDrawerTop"><strong>Inspect topology</strong>
new: <div class="builderDrawerTop"><strong role="heading" aria-level="3">Inspect topology</strong>
```
6. **Line 3,352, in the palette’s and Inspector’s Escape handler.** Fix 11, `escape-docked`. Escape closes the Builder’s palette or Inspector where they are drawers; docked beside the canvas they aren’t, and Escape no longer sends focus from wherever it is to the canvas, nor acts outside the Builder.
```
old: document.addEventListener('keydown',event=>{if(event.key!=='Escape'||event.defaultPrevented||!canvasPanelState.palette&&!canvasPanelState.inspector)return;
new: document.addEventListener('keydown',event=>{if(event.key!=='Escape'||event.defaultPrevented||!canvasPanelState.palette&&!canvasPanelState.inspector||state.view!=='builder'||document.getElementById('topologyBuilder')?.classList.contains('builderDocked197'))return;
```
7. **Line 3,801, in the find, review and group controls’ creation.** Fix 16, `dock-role`. The find, review and group controls are a named group: a div with no role can’t carry a name.
```
old: builderDensityDock.setAttribute('aria-label','Find, review and group controls');
new: builderDensityDock.setAttribute('role','group');builderDensityDock.setAttribute('aria-label','Find, review and group controls');
```
8. **Line 8,357, in a component card’s markup.** Fix 4, `card-role`. A component card is a button that says whether it is the selected component; its role, group, isn’t one a button may take.
```
old: draggable="true" tabindex="0" role="group" aria-label="${builderEscape(name+' · '+tier)}"
new: draggable="true" tabindex="0" aria-pressed="${String(node.id===state.builderSelected)}" aria-label="${builderEscape(name+' · '+tier)}"
```
9. **Line 12,077, in the View menu’s on/off items.** Fix 14, `menu-toggles`. The View menu’s on/off items are pressed or not, as buttons in a disclosure menu; menu item roles need a menu around them.
```
old: b.setAttribute('role','menuitemcheckbox');b.setAttribute('aria-checked',String(on));
new: b.setAttribute('aria-pressed',String(on));
```

## The new block

The block's files, in order, each a part of one function scope:
- `10-common.js`: helpers.
- `20-canvas.js`: fixes 4 and 19, cards' `aria-pressed` and bands' titles as the canvas changes; fix 15, the resize handle's value.
- `30-drawer.js`: fix 6, the drawer's tabs.
- `40-labels.js`: fixes 8, 9 and 20, the lists' names and the scrolling regions.
- `50-keys.js`: fixes 5, 10, 11 and 18, focus and Escape.
- `90-end.js`: the end of the function.

## Build records

A `<script id="ui-builder-records-v240">` before `</body>`, after Build 239's: the change register's "Explorer foundations" gets

```
['The Builder, element by element','Every state the Builder can be put in swept for what keyboards, pointers and screen readers meet, and fixed until the sweep found nothing: cards are buttons that say which is selected; the topology tools drawer is a non-modal dialog with real tabs; menus, dialogs, popups and panels take focus and give it back, and Escape no longer throws focus to the canvas; small targets on the canvas keep 24 px at any zoom; lists, scrolling tables and the resize handle are named; a focused link shows a band along it.',true]
```

and the build number, date, title and the Builder's build note read Build 240, 7 Dec 2026.

## Check before uploading

### 1. The checks: 29. All pass on Build 240; 2 pass and 27 fail on Build 239

`acc40.js`, in the scratch work, checks each fix as a person meets it, with the keyboard, the pointer and what a screen reader is told, at 1440 px:

- Cards are buttons (no group role), named by the component and its tier, and say which one is selected
- A card’s band cut short keeps its whole text as a title
- A link with keyboard focus shows a cyan band along it
- Review badges and a card’s actions button take a 24 px square round their centre, at the default and the reference topology’s zoom
- A connection handle, reached by Tab from its card, takes a 24 px square
- The Inspector’s resize handle takes a 24 px square round its line
- A selected card’s handles stay above a card close below it (the reference topology, a link selected)
- The resize handle is a separator that says the Inspector’s width, and the arrow keys change it
- The message’s dismiss button is 24 px or more each way, and the link inspector’s two ends 24 px tall
- The topology tools drawer is a non-modal dialog drawn as a div, with a level-3 heading
- Its sections are tabs: a tab list, the selected tab the one tab stop, naming the panel it shows
- Right, End and Home move along the tabs and open each section
- Escape closes the drawer and focus goes back to the Validate menu
- The configuration draft’s headings follow the drawer’s, skipping no level
- The find, review and group controls are a named group
- The View menu’s on/off items are pressed or not, with no menu item roles outside a menu
- The Insert dialog is one dialog, named by its title
- Every list in the drawer is named: inventory, template, rule status and network plane
- A table that scrolls sideways takes focus, as a named region, so the arrow keys scroll it
- The rules’ search keeps its width beside the status list (160 px or more)
- The palette’s icons are 4.5:1 or more on their ground
- The presentation’s stage names take no pointer, and its stage, where it scrolls, takes focus
- Escape on a card, a link or the canvas search leaves focus where it is (it went to the canvas, or nowhere)
- Escape closes the About text, and focus stays on its button
- A card’s actions menu, opened with Enter or Shift+F10, takes focus and gives it back to the card
- Help › Canvas controls opens a dialog that takes focus; Escape gives it back to the Help menu
- Arrange › Containers takes focus into its panel (not to the help card), and Escape gives it back to the Arrange menu (not the canvas)
- axe-core finds nothing in the Builder, a drawer open, or a component selected (a target-size report on a target whose 24 px square is its own is its pseudo-element hit area)
- No page errors

On Build 239 the 2 that pass check what already held there: Escape closes the drawer and focus goes back to the Validate menu; no page errors.

### 2. The sweep and the keyboard flows, before and after

The table under "The sweep": Build 239, and Build 240 as committed.

### 3. Build 239's checks on Build 240

`acc39.js`, Build 239's acceptance checks, on Build 240: 38 pass and 0 fail.

### 4. Regression against Build 239

`reg40.js` opens each page state on Build 239 and on the new page, both in OV's light theme: the 7 views, the 23 Operate pages and the 28 OV views, 58 states. It compares the text a person sees and the visible controls, after taking off what Build 240 adds on purpose (the scrolling tables' tab stops). Build 240 changes no visible text.

| Window | States | The same | Different |
|---|---|---|---|
| 1440 × 900 | 58 | 56 | 2 |
| 390 × 844 | 58 | 56 | 2 |

The two at each width are Evidence pack and Architecture report, which print the time they were made. Page errors: none on either page.

### 5. The repository's checks

Each run on Build 239 and on the new page, one at a time:

| Tool | Build 239 | With the edits |
|---|---|---|
| `tools/offline-check.js`: every view and OV tab drawn, and every export made, with no network | 22 passed, 0 failed | 22 passed, 0 failed |
| `tools/builder-connector-check.js`: the Builder’s links as cards are added and dragged | 66 of 66 link states OK | the same output |
| `tools/builder-space-check.js`: the canvas’s share of the screen at 7 window sizes | 7 of 7 meet their targets | the same output |

### 6. Time

The Builder's redraw tool (`tools/builder-perf-check.js`), five times on each page in turn, alone in the browser: medians, and each one's spread.

| Topology | Build 239 | With the edits | Budget |
|---|---|---|---|
| default | 28 ms (22 to 30); 31 ms moved (25 to 33) | 22 ms (22 to 29); 24 ms moved (23 to 32) | 40 ms |
| fan5 | 37 ms (29 to 39); 38 ms moved (32 to 41) | 34 ms (28 to 39); 33 ms moved (30 to 41) | 50 ms |
| fan8 | 63 ms (55 to 65); 67 ms moved (51 to 68) | 62 ms (50 to 68); 67 ms moved (53 to 71) | 80 ms |
| reference | 68 ms (55 to 68); 78 ms moved (65 to 80) | 67 ms (57 to 71); 74 ms moved (73 to 78) | 120 ms |

Every median is within its budget on both pages.
Each median with the edits is within Build 239’s spread, but for default after a card moves (24 ms, against 25 to 33: faster); and each of Build 239’s within the edits’ spread. Build 240 adds to each redraw the cards’ `aria-pressed` and the bands’ titles, set in the next frame by a watch on the canvas, and the styles’ hit areas.

### 7. The build

`index.html` as committed, Build 240, is the tested page with this handoff's records.
- Its page title, build number and date, ⓘ text, change register and Changes view name the build, as do the OV header's label and OV-1's title block; nothing on the Builder page names Build 239; no page errors: 11 passed, 0 failed.
- The new checks pass on Build 240 as on the tested page: 29 of 29.
