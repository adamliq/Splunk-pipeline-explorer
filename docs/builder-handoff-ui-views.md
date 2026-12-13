# Builder handoff: every view, element by element

**For:** an AI agent maintaining `index.html` in `adamliq/Splunk-pipeline-explorer`
**Start from:** Build 240.
**Applied:** as Build 241, in `index.html` on the branch `claude/build-page-layout-bl6jk1`. It is **not merged to `main`** until a merge is asked for. Nothing is left to apply: the rest of this handoff records what was done and checked. The Splunk app made from it is 1.241.0, which also fixes what the same checks found in the app: [`splunk-app-narrow-handoff.md`](splunk-app-narrow-handoff.md).
**One new block, and its styles:**
- `<script id="ui-views-v241">` (30 lines), after `ui-builder-v240`, containing [`docs/mockups/ui-views-prototype.js`](mockups/ui-views-prototype.js). It sets no globals. It wraps `switchView`, as earlier blocks do, and watches Operate's pages, the Failure Lab and Flow's route as they draw, and the glossary as it opens.
- `<style id="ui-views-v241-styles">` (21 lines), after `ui-builder-v240-styles`, containing [`docs/mockups/ui-views-prototype.css`](mockups/ui-views-prototype.css).

**31 in-place edits, 43 replacements,** under "The edits". Each old string occurs as often as the edit says in Build 240, and none changes the number of lines.

The edits, the block and the styles are also in [`docs/mockups/ui-views.diff`](mockups/ui-views.diff), a unified diff against Build 240's `index.html`. It has no context lines, so it applies with `git apply --unidiff-zero`.

**The request:** "Do several iterations of checks for fixes", after the extensive checks of the site and the app ([`checks-2026-12-13.md`](checks-2026-12-13.md)). Those had found nothing to fix, by what they checked, so the rounds here checked what they hadn't: every view outside the Builder, as Build 240 had checked the Builder; and the Splunk app on narrow screens, from the keyboard, in other languages and under a root path. Each round's findings were fixed and the checks run again, until a round found nothing.

**Sources:**
- WCAG 2.2: [Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), [Info and Relationships](https://www.w3.org/WAI/WCAG22/Understanding/info-and-relationships.html), [Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), [Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) (its "equivalent" exception), [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html).
- WAI-ARIA Authoring Practices: [the tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), [landmark regions](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/).
- [ARIA in HTML](https://www.w3.org/TR/html-aria/): which roles an element may take (a list may not be a tab panel; an aside may be a region).
- [axe-core](https://github.com/dequelabs/axe-core) 4.10.2 and [its rules](https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md).

The storyboard is [`docs/mockups/ui-views-mockup.html`](mockups/ui-views-mockup.html): six scenes on the new page and app with the fixes marked, and Build 240's with app 1.240.2 for comparison.

## The sweep

**States, 104.** Flow (as it opens, with a component, a path, a search, the parallel pipelines, and a stage's dialog opened from the keyboard), Matrix (and a search), Config (and its example read), Diagnose and the Failure Lab (each with a selection), Changes, the glossary, each of Operate's 23 pages, each of OV's 28 views in its dark theme and again in its light one, and nine views at 390 × 844 (Flow, Matrix, Config, Diagnose, the Failure Lab, Changes, Operate, OV and the glossary). The Builder is Build 240's sweep's, run again below.

**In each state, on everything the screen shows:**
- axe-core's WCAG 2.0, 2.1 and 2.2 A and AA rules, and its best practices.
- The five checks of Build 240's sweep: things with a pointer that the keyboard can't reach; controls whose look doesn't change with keyboard focus (an outline or outer shadow that the control's own mask or clip-path hides doesn't count); focus stops that can't be seen; text cut short with no title to read it whole; and targets under 24 px with no room round them.

| | Build 240 | Build 241 |
|---|---|---|
| Findings in the 104 states | 465, in 68 states | none |
| axe-core's | 465 | 0 |
| The five checks' own | 0 | 0 |
| Page errors | none | none |

By fix, Build 240's findings (Build 241 has none):

| # | Fix | Build 240 |
|---|---|---|
| 1 | OV’s status words | `color-contrast` 220 (in 21 states) |
| 2 | A short link’s label | none found by the sweep; found looking at SV-1’s one small target (above) |
| 3 | Boxes that scroll | `scrollable-region-focusable` 13 (in 12 states) |
| 4 | Diagnose’s and Changes’ bars | `aria-prohibited-attr` 31 (in 5 states) |
| 5 | Config’s tab panels | `listitem` 42; `aria-allowed-role` 1 (in 1 state) |
| 6 | Operate’s lists | `select-name` 5 (in 4 states) |
| 7 | The scenario library’s headings | `heading-order` 1 (in 1 state) |
| 8 | OV’s details panels and legend | `landmark-complementary-is-top-level` 23 (in 23 states) |
| 9 | OV’s diagrams | `nested-interactive` 9 (in 9 states) |
| 10 | OV-3’s chips | `label` 16 (in 2 states) |
| 11 | Column headers’ pressed state | `aria-allowed-attr` 96 (in 10 states) |
| 12 | SvcV-3’s header cells | `empty-table-header` 8 (in 4 states) |

### Four rounds

1. **Build 240: 893 findings**, of 14 kinds, in the 104 states as they then were. 425 were the sweep's own mistake: a Flow stage card's text is cut short on the card, with no title, but Enter or a click on the card opens the stage's dialog, which has the whole text. The sweep now opens one and checks that it does, and counts the cards' text as met. One more came from a state that isn't one: the sweep had called `switchView('rules')`, a view the page doesn't have (OV's Rules page is one of its tabs, swept with the others). And SV-1's link SI-2, 11 × 12 px, is the one small target: it runs straight down between two stacked systems. Its label, a button, and its row in the table below pick the same interface, and each is 24 px or more, so the target meets WCAG 2.2's "equivalent" exception; the sweep now counts it so. Looking at it showed what was wrong there: SI-2's label was drawn on SI-3's line (fix 2). The rest, 465 findings, are fixes 1 and 3 to 12.
2. **2**, both the sweep's own again, in the stage's dialog, the state added in round 1: its two source links, 19 px tall, were judged against stage cards behind the dialog, which a modal dialog makes inert. The sweep now judges only the dialog's own targets while one is open: none. Build 241's own acceptance checks (below) found one fault in its own work: the cell made plain above SvcV-3's Role column took OV's zone colour, while the theme draws the row's header cells in their own, `#e5eef2` light and `#183546` dark; it takes those now (fix 12). The same round found two faults in the Splunk app, in Splunk itself rather than in the stand-in: below 960 px wide the Explorer was cut off, and the first Tab stopped on an unnamed panel. 1.241.0 fixes both: [`splunk-app-narrow-handoff.md`](splunk-app-narrow-handoff.md).
3. **Two faults the checks had missed**, found by looking at the storyboard's pictures. The Failure Lab's stage map took focus from the keyboard (fix 3) but showed no focus ring: Build 231's fade at the edge of a box that scrolls is a mask, and a mask hides the ring drawn round the box. The same held for Operate's custody path and combined boundaries. The sweep had compared the map's styles, focused and not, and the outline had changed; it now counts an outline or outer shadow that the element's own mask or clip-path hides as no change, and so counted the three, in 4 states. The fade goes while the box has focus (fix 3), and the acceptance checks now compare the pixels round the map with and without focus. The other was in the app at 320 px: [`splunk-app-narrow-handoff.md`](splunk-app-narrow-handoff.md).
4. **None**, on Build 241 as committed: the sweep, Build 241's acceptance checks, Build 238's, 239's and 240's, the keyboard flows, the Builder's sweep, the repository's checks and the app's, in the stand-in and in Splunk.

## The changes

Each fix names what it changed: an edit (by its key, under "The edits"), the block or the styles. The table under "The sweep" counts what each fixed.

### Contrast

- **1. OV's status words read clearly in its light theme.** A status word sits on a 12 to 14% tint of its own colour, at 11 px. In the light theme several read at under 4.5:1 there: the stop red 3.8:1, SvcV-3's rust 3.7 to 4.1, the teal 4.0 to 4.5, Build 238's status green 4.2, the planned blue 4.35. Each word is a step darker in its own hue (teal `#076657`, red `#9c3a3a`, rust `#a64020`, blue `#006587`, Build 238's green `#266729`), 4.75:1 or more on the darkest tint it sits on, and the tints stay as they are. In the dark theme, SvcV-3's stop red was 4.45:1 on its tint and is a step lighter, `#ee876c`, 4.9:1 (styles).

### Diagrams

- **2. A short link's label sits beside it.** SV-1, SV-2 and SV-10c place a link's label on its line where there's room, else beside the column of systems, where other links run. A link straight down between two stacked systems, 10 units long, has no room on it, so its label went beside the column, onto the next link's line: in SV-1, SI-2's label sat on SI-3's. It now sits just beside its own arrow, if no label is there already (`sv-drop-label`).
- **9. Diagrams that hold controls are groups.** OV-1's diagram (its markers), OV-2's (its nodes) and SvcV-1's and SvcV-2's were pictures (`role="img"`), whose contents a screen reader doesn't read, holding controls it then can't reach. They are groups, named as before (`ov1-diagram`, `ov2-diagram`, `svcv-diagram`).

### Names, roles and structure

- **4. Diagnose's match bars and Changes' progress bar are pictures named by their value.** Their name, "94 percent triage match", sat on a `div` with no role, which a screen reader may not read (`triage-match`, `changes-progress`).
- **5. Config's file tabs have a real panel.** A file kind's lines were an `ol` with the tab panel's role, so its lines weren't list items to a screen reader. A box round the list is the tab panel now, named as the list was, and the list is a list (`props-panel-open`, `props-panel-close`). The lookup files' tab, the same way; it puts its panel in place of the file kind's whole panel (`lookup-panel-open`, `lookup-panel-close`, `lookup-panel-swap`).
- **6. Operate's lists are named:** Health's profile, Security's data classification and environment (drawn in two places), Authentication's scope (`health-profile`, `security-class`, `security-env`, `auth-scope`).
- **7. The scenario library's headings follow the page's.** "Built in" and "Yours" were level 4 under the page's level 2; they are level 3 (`packs-built-in`, `packs-yours`).
- **8. OV's details panels are named regions.** Each OV page's details panel, and OV-1's legend and key measures, was an `aside`, a complementary landmark, inside the page's main landmark, where one may not be. They are regions named "Details" and "Legend and key measures" (`ov-detail`, `ov-detail-row`, `ov-detail-pages`, `ov1-legend`).
- **10. OV-3's filter chips.** Each chip keeps a checkbox, hidden and out of the Tab order, that holds its state for the page; its button says whether it is pressed. The checkbox, with no name, was still there for a screen reader; it is hidden from it now (`ov3-chip`).
- **11. Column headers' buttons say whether they are pressed.** In CV-6, CV-7, SV-5b, SV-10a and the trace pages, a column header cell said it was pressed, which a header cell can't be; its button says so now, and the pressed look follows the button (`activity-pressed`, `system-pressed`, `rule-pressed`, and four `*-pressed-look` edits to the pages' styles).
- **12. SvcV-3's header row has no empty header cells.** The corner above the systems heads the row of service layers, and says so, out of sight: "Layer". The cell above the Role or Outbound column heads nothing, so it is a plain cell, drawn as the row's header cells are in either theme (`svcv3-corner`, `svcv3-end`, styles).

### Keyboard

- **3. Boxes that scroll can be scrolled from the keyboard.** Nine boxes scroll with nothing in them to focus, so a keyboard couldn't reach what's past their edge: the Failure Lab's stage map, the glossary, Flow's route on a phone, Operate's custody path, the walkthrough's before and after, the combined boundaries, and the evidence pack's and report's previews. While one scrolls it takes focus, so the arrow keys scroll it, and where it has no name of its own it is a region named for what it shows; the stage map keeps its picture role and name, and the route its own name (the block). Build 240 did the same for the Builder's. Three of them, the stage map, the custody path and the combined boundaries, fade at the edge where there is more to scroll to (Build 231): the fade is a mask, which would hide the focus ring drawn round the box, so it goes while the box has keyboard focus (styles).

### Notes

- **Why the sweep's own changes don't hide anything.** Each was checked before it counted anything as met: the stage dialog's text against the card's, in the sweep itself; the equivalent targets by their 24 px; and a modal dialog's inert background by the browser's own `:modal`. Its one change the other way, a masked outline counting as no focus look, found three boxes, now fixed.
- **Contrast of the tints themselves.** axe checks text; the tints are backgrounds, and stay. Lines, borders and shapes are as Build 239's visual audit left them.

### Not covered

- The keyboard flows (Build 240's 28) are the Builder's; the views here were checked for what a keyboard can reach and see, not flow by flow.
- What a screen reader says at each step. The names, roles and states the sweep checks are what a screen reader is given.

## The edits

Each on Build 240's line, in the order of the page.

1. **Line 972, in Operate’s Health page.** Fix 6, `health-profile`. Operate, Health: the list of health profiles is named.
```
old: <select id="healthProfile">
new: <select id="healthProfile" aria-label="Health profile">
```
2. **Lines 1,054 and 1,059, in Operate’s Security page.** Fix 6, `security-class`. Operate, Security: the classification list is named (the page draws it in two places). Replaced 2 times.
```
old: <select id="securityClassification">
new: <select id="securityClassification" aria-label="Data classification">
```
3. **Lines 1,054 and 1,059, in Operate’s Security page.** Fix 6, `security-env`. Operate, Security: and the environment list. Replaced 2 times.
```
old: <select id="securityEnvironment">
new: <select id="securityEnvironment" aria-label="Environment">
```
4. **Line 1,461, in Diagnose’s match bars.** Fix 4, `triage-match`. Diagnose: a triage match bar is a picture of its score, named by it; a name on a div with no role is one screen readers may not read.
```
old: <div class="matchTrack" aria-label="${x.score} percent triage match">
new: <div class="matchTrack" role="img" aria-label="${x.score} percent triage match">
```
5. **Line 1,814, in Changes’ progress bar.** Fix 4, `changes-progress`. Changes: the progress bar is a picture of how much is done, named by it, as the triage bars are.
```
old: <div class="changesProgress" aria-label="${pct} percent of tracked features implemented">
new: <div class="changesProgress" role="img" aria-label="${pct} percent of tracked features implemented">
```
6. **Line 1,859, in Operate’s Authentication page.** Fix 6, `auth-scope`. Operate, Authentication: the list of what is assessed is named.
```
old: <select id="authScope">
new: <select id="authScope" aria-label="Scope">
```
7. **Line 6,195, in OV-1’s diagram.** Fix 9, `ov1-diagram`. OV-1: its diagram holds markers to press, so it is a group, named as before; a picture can’t hold controls.
```
old: <svg class="ovDiagram137 ov1Diagram132" viewBox="0 0 '+L.width+' '+L.height+'" role="img"
new: <svg class="ovDiagram137 ov1Diagram132" viewBox="0 0 '+L.width+' '+L.height+'" role="group"
```
8. **Line 6,223, in OV-1’s legend.** Fix 8, `ov1-legend`. OV-1: the legend and key measures beside the threads are a named region, the same way.
```
old: <aside><h3>Legend</h3>
new: <aside role="region" aria-label="Legend and key measures"><h3>Legend</h3>
```
9. **Line 6,335, in OV-2’s diagram.** Fix 9, `ov2-diagram`. OV-2: the same.
```
old: <svg class="ov2Diagram133 ov2Diagram138" viewBox="0 0 '+L.width+' '+L.height+'" role="img"
new: <svg class="ov2Diagram133 ov2Diagram138" viewBox="0 0 '+L.width+' '+L.height+'" role="group"
```
10. **Line 6,408, in OV-3’s filter chips.** Fix 10, `ov3-chip`. OV-3: a filter chip’s hidden checkbox keeps its state for the page; the chip’s button, which says whether it is pressed, is what screen readers meet.
```
old: '<span class="ov3FilterChip139"><input type="checkbox" data-ov3-'+kind+'="'+key+'" checked tabindex="-1">
new: '<span class="ov3FilterChip139"><input type="checkbox" data-ov3-'+kind+'="'+key+'" checked tabindex="-1" aria-hidden="true">
```
11. **Lines 8,920, 9,135, 9,244 and 9,539, in OV pages’ details panels.** Fix 8, `ov-detail`. OV: a page’s details panel is a named region; a complementary landmark (an aside) may not sit inside another landmark. Replaced 4 times.
```
old: <aside class="detail" aria-live="polite">
new: <aside class="detail" role="region" aria-label="Details" aria-live="polite">
```
12. **Line 9,410, in SvcV-4’s details panel.** Fix 8, `ov-detail-row`. OV, SvcV-4: its details panel, the same way.
```
old: <aside class="detail row" aria-live="polite">
new: <aside class="detail row" role="region" aria-label="Details" aria-live="polite">
```
13. **Line 9,477, in SvcV-3’s matrix head.** Fix 12, `svcv3-corner`. SvcV-3: the corner cell above the systems heads the row of service layers, so it says so, out of sight.
```
old: '<thead><tr class="fam"><th class="rowh"></th>'
new: '<thead><tr class="fam"><th class="rowh"><span class="vh238">Layer</span></th>'
```
14. **Line 9,477, in SvcV-3’s matrix head.** Fix 12, `svcv3-end`. SvcV-3: the cell above the Role or Outbound column heads nothing, so it is a plain cell.
```
old: '<th></th></tr><tr class="cols"><th scope="col" class="rowh">'
new: '<td></td></tr><tr class="cols"><th scope="col" class="rowh">'
```
15. **Line 9,528, in SvcV-1’s and SvcV-2’s diagram.** Fix 9, `svcv-diagram`. SvcV-1 and SvcV-2: the same.
```
old: <svg class="diagram175" viewBox="0 0 1200 '+(which===1?600:270)+'" role="img"
new: <svg class="diagram175" viewBox="0 0 1200 '+(which===1?600:270)+'" role="group"
```
16. **Lines 10,032 and 10,648, in the drawn OV pages’ details panels.** Fix 8, `ov-detail-pages`. OV, the SV, StdV and other drawn pages: their details panels, the same way. Replaced 4 times.
```
old: <aside class=\"detail\" id=\"detail\" aria-live=\"polite\">
new: <aside class=\"detail\" id=\"detail\" role=\"region\" aria-label=\"Details\" aria-live=\"polite\">
```
17. **Lines 10,106, 10,239 and 10,390, in the SV pages’ label placement.** Fix 2, `sv-drop-label`. SV-1, SV-2 and SV-10c: a short link straight down between stacked systems has no room for its label on it; the label sits just beside it, not over another link. Replaced 3 times.
```
old: const mid=polyAt(p,.5);for(const dx of [BOX_W/2+w/2+2,-BOX_W/2-w/2-2]){
new: const mid=polyAt(p,.5);if(p.every(q=>q[0]===p[0][0])&&Math.abs(p[p.length-1][1]-p[0][1])<28){const c=[mid[0]+w/2+4,mid[1]],r={x:c[0]-w/2,y:c[1]-8,w,h:16};if(!tags.some(q=>overlap(r,q))){tags.push(r);return c}}for(const dx of [BOX_W/2+w/2+2,-BOX_W/2-w/2-2]){
```
18. **Line 10,741, in the activity page’s styles.** Fix 11, `activity-pressed-look`. Their pressed look follows the button.
```
old: .activityPage191 .mx th[aria-pressed=\"true\"] button
new: .activityPage191 .mx th button[aria-pressed=\"true\"]
```
19. **Lines 10,848, 10,917 and 11,097, in the activity matrices’ column headers.** Fix 11, `activity-pressed`. OV, CV-6, SV-5b and the trace pages: an activity’s column header button says whether it is pressed; a header cell can’t be pressed. Replaced 3 times.
```
old: <th aria-pressed="${pick.a===a.id}"><button type="button" data-a="${a.id}">
new: <th><button type="button" data-a="${a.id}" aria-pressed="${pick.a===a.id}">
```
20. **Line 10,989, in the matrix page’s styles.** Fix 11, `matrix-pressed-look`. The same.
```
old: .matrixPage192 .mx th[aria-pressed=\"true\"] button
new: .matrixPage192 .mx th button[aria-pressed=\"true\"]
```
21. **Line 11,164, in CV-7’s column headers.** Fix 11, `system-pressed`. OV, CV-7: a service’s column header button, the same way.
```
old: <th class="${s.deployed?'':'nd'}" aria-pressed="${pick.s===s.id}"><button type="button" data-s="${s.id}">
new: <th class="${s.deployed?'':'nd'}"><button type="button" data-s="${s.id}" aria-pressed="${pick.s===s.id}">
```
22. **Line 11,396, in the trace page’s styles.** Fix 11, `rule-pressed-look`. The same.
```
old: .tracePage195 .rmx thead th.rule[aria-pressed=\"true\"] button
new: .tracePage195 .rmx thead th.rule button[aria-pressed=\"true\"]
```
23. **Line 11,396, in the trace page’s styles.** Fix 11, `trace-pressed-look`. The same.
```
old: .tracePage195 .mx th[aria-pressed=\"true\"] button
new: .tracePage195 .mx th button[aria-pressed=\"true\"]
```
24. **Line 11,628, in SV-10a’s column headers.** Fix 11, `rule-pressed`. OV, SV-10a: a rule’s column header button, the same way.
```
old: <th class="rule" style="--rc:${resColor[r.status]}" aria-pressed="${hlCol(r.id)}"><button type="button" data-rule="${esc(r.id)}" title="${esc(r.id+' · '+r.title)}">
new: <th class="rule" style="--rc:${resColor[r.status]}"><button type="button" data-rule="${esc(r.id)}" title="${esc(r.id+' · '+r.title)}" aria-pressed="${hlCol(r.id)}">
```
25. **Line 13,757, in Config’s file panel.** Fix 5, `props-panel-close`. Config: the box closes after the list.
```
old: ${f.doc.lines.map(lineHtml).join('')}`).join('')}</ol>`;
new: ${f.doc.lines.map(lineHtml).join('')}`).join('')}</ol></div>`;
```
26. **Line 13,757, in Config’s file panel.** Fix 5, `props-panel-open`. Config: a file kind’s lines are its tab’s panel; the panel is a box around the list, since a list that is a tab panel no longer holds list items.
```
old: <ol class="propsLines205" role="tabpanel" aria-label="${pm.tab}.conf">
new: <div class="propsPanel241" role="tabpanel" aria-label="${pm.tab}.conf"><ol class="propsLines205">
```
27. **Line 16,229, in Config’s lookup files panel.** Fix 5, `lookup-panel-close`. Config: and its box closes after its list.
```
old: <p class="propsNote205">${esc(usesNote(f))}</p></li>`).join('')}</ol>`};
new: <p class="propsNote205">${esc(usesNote(f))}</p></li>`).join('')}</ol></div>`};
```
28. **Line 16,229, in Config’s lookup files panel.** Fix 5, `lookup-panel-open`. Config: the lookup files’ tab panel, the same way.
```
old: <ol class="propsLines205" role="tabpanel" aria-label="Lookup files">
new: <div class="propsPanel241" role="tabpanel" aria-label="Lookup files"><ol class="propsLines205">
```
29. **Line 16,239, in the lookups tab.** Fix 5, `lookup-panel-swap`. Config: the lookups tab puts its panel in place of the file kind’s whole panel, not inside it.
```
old: root.querySelector('.propsLines205')?.replaceWith(frag(linesHtml()))
new: root.querySelector('.propsPanel241')?.replaceWith(frag(linesHtml()))
```
30. **Line 20,724, in the scenario library’s pack list.** Fix 7, `packs-built-in`. Operate, Scenario library: the pack list’s headings follow the page’s, at level 3.
```
old: <nav class="sl235Packs" aria-label="Packs"><h4>Built in</h4>
new: <nav class="sl235Packs" aria-label="Packs"><h4 aria-level="3">Built in</h4>
```
31. **Line 20,724, in the scenario library’s pack list.** Fix 7, `packs-yours`. Operate, Scenario library: both of them.
```
old: <h4>Yours</h4>
new: <h4 aria-level="3">Yours</h4>
```

## The new block

The block's one file, `10-scrollers.js`: fix 3, the scrolling boxes, kept in step as Operate's pages, the Failure Lab, Flow's route and the glossary draw and open, as views change and as the window resizes.

## Build records

A `<script id="ui-views-records-v241">` before `</body>`, after Build 240's: the change register's "Explorer foundations" gets

```
['Every view, element by element','Every view outside the Builder swept as Build 240 swept the Builder, OV in both its themes and a phone too, and fixed until the sweep found nothing: OV’s status words read clearly in its light theme; diagrams with markers to press are groups, not pictures; details panels are named regions; a column header’s button says whether it is pressed; Config’s file tabs have real panels; Operate’s lists are named; boxes that scroll take focus, so the arrow keys scroll them; and the label of a short SV link sits beside it, not on another link.',true]
```

and the build number, date, title and the Builder's build note read Build 241, 13 Dec 2026.

## Check before uploading

### 1. The checks: 15. All pass on Build 241; 1 passes and 14 fail on Build 240

`acc41.js`, in the scratch work, checks each fix as a person meets it, with the keyboard, the pointer and what a screen reader is told, at 1440 px (and 390 px for Flow's route):

- 1. OV’s status words read at 4.5:1 or more on their tints, in its light theme (20 pages)
- 1. OV’s status words read at 4.5:1 or more on their tints, in its dark theme (20 pages)
- 2. SV-1: each link’s label is beside its own line, and on no other link’s (SI-2 runs straight down between stacked systems)
- 3. Boxes that scroll take focus, so the arrow keys scroll them, and are named: the Failure Lab’s map (reached by Tab, its focus ring showing), the glossary, six on Operate’s pages, and the route on a phone
- 4. Diagnose’s match bars and Changes’ progress bar are pictures named by their value
- 5. Config: a file kind’s tab shows one tab panel, named by the file, round its list of lines, and the list holds only list items; the same after picking another tab
- 6. Operate’s Health, Security and Authentication lists are named
- 7. Operate › Scenario library: the pack list’s headings (Built in, Yours) are at level 3, under the page’s level 2
- 8. OV: details panels, and OV-1’s legend and key measures, are named regions, not complementary landmarks inside another landmark (OV-1, DIV-1, SV-1, SV-2, SvcV-2, SvcV-4)
- 9. OV-1, OV-2, SvcV-1 and SvcV-2: a diagram holding controls is a group, named as before, not a picture
- 10. OV-3: a filter chip’s hidden checkbox is hidden from screen readers too; its button says whether it is pressed, and stays in step with it
- 11. CV-6, SV-5b, CV-7 and SV-10a: no header cell says it is pressed; its button does, and pressing it shows it pressed, in its look as before
- 12. SvcV-3: no empty header cell: the corner says Layer, out of sight, and the cell above Role is a plain cell, drawn as the row’s others, in both of OV’s themes
- axe-core finds nothing on the pages fixed: Diagnose, Changes, Config’s example, four of Operate’s pages, OV-1, OV-3, and CV-6, SvcV-3 and SV-10a in their themes
- No page errors

On Build 240 the one that passes checks what already held there: no page errors.

### 2. The sweep, before and after

The table under "The sweep": Build 240, and Build 241 as committed, by the sweep as it ended.

### 3. Earlier builds' checks on Build 241

| Check | Build 241 |
|---|---|
| Build 240's acceptance checks (`acc40.js`) | 29 passed, 0 failed |
| Build 239's (`acc39.js`) | 38 passed, 0 failed |
| Build 238's (`acc38.js`) | 26 passed, 0 failed |
| Build 240's keyboard flows (`keys40.js`) | 28 passed, 0 failed |
| Build 240's sweep of the Builder's 62 states (`sweep40.js`) | no findings, in 62 states |

### 4. Regression against Build 240

`reg40.js` opens each page state on Build 240 and on the new page, both in OV's light theme: the 7 views, the 23 Operate pages and the 28 OV views, 58 states. It compares the text a person sees and the visible controls.

| Window | States | The same | Different |
|---|---|---|---|
| 1440 × 900 | 58 | 23 | 35 |
| 390 × 844 | 58 | 21 | 37 |

Every difference is one Build 241 makes on purpose: the build number, on the 28 OV pages that print it; the change register's count, in Changes; the boxes that scroll, now focus stops (the Failure Lab's map, Operate's custody path, walkthrough code, combined boundaries and previews, and on a phone Flow's route); SvcV-3's corner, "Layer", which the comparison reads although it is out of sight; and the evidence pack's and report's times. Page errors: none on either page.

### 5. The repository's checks

| Tool | Build 241 |
|---|---|
| `tools/offline-check.js`: every view and OV tab drawn, and every export made, with no network | 22 passed, 0 failed |
| `tools/builder-connector-check.js`: the Builder's links as cards are added and dragged | 66 of 66 link states OK, the same output as Build 240’s |
| `tools/builder-space-check.js`: the canvas's share of the screen at 7 window sizes | 7 of 7 meet their targets, the same output as Build 240’s |
| `tools/splunk-app-frame-check.js`: the app's script on the page, in a stand-in for Splunk Web | 17 passed, 0 failed |

### 6. Time

The Builder's redraw tool (`tools/builder-perf-check.js`), five times on each page in turn, alone in the browser, with the Splunk lab stopped: medians of the five runs' medians, and their spread.

| Topology | Build 240 | Build 241 | Budget |
|---|---|---|---|
| default | 25 ms (22 to 27); 24 ms (24 to 28) moved | 25 ms (24 to 27); 27 ms (23 to 28) moved | 40 ms |
| fan5 | 30 ms (29 to 35); 35 ms (32 to 38) moved | 33 ms (30 to 35); 35 ms (31 to 39) moved | 50 ms |
| fan8 | 58 ms (51 to 59); 61 ms (55 to 66) moved | 57 ms (51 to 57); 62 ms (52 to 62) moved | 80 ms |
| reference | 61 ms (55 to 66); 71 ms (66 to 75) moved | 64 ms (61 to 66); 69 ms (68 to 72) moved | 120 ms |

Every median is within its budget on both pages. No run needed the tool’s new retry. Build 241 changes nothing the Builder draws: its block watches Operate, the Failure Lab, Flow's route and the glossary, not the Builder.

### 7. The build

`index.html` as committed, Build 241, is the tested page with this handoff's records. `python3 -I tools/build-splunk-app.py` made the Splunk app 1.241.0 from it, and `--check` says they agree.
