# Builder handoff: every control from the keyboard, in the settings people use

**For:** an AI agent maintaining `index.html` in `adamliq/Splunk-pipeline-explorer`
**Start from:** Build 241.
**Applied:** as Build 242, in `index.html` on the branch `claude/build-page-layout-bl6jk1`. It is **not merged to `main`** until a merge is asked for. Nothing is left to apply: the rest of this handoff records what was done and checked. The Splunk app made from it is 1.242.0; its own files change only by the version the build stamps in them.
**One new block, and its styles:**
- `<script id="ui-keys-v242">` (145 lines), after `ui-views-v241`, containing [`docs/mockups/ui-keys-prototype.js`](mockups/ui-keys-prototype.js). It sets no globals. It listens for clicks, Enter and Space, and changes on the document, before the page's own handlers; it wraps `switchView`, as earlier blocks do; and it watches the views' content as it draws: Operate's pages, the Failure Lab, Flow's route and stages, Matrix, Config, Diagnose, Changes and OV.
- `<style id="ui-keys-v242-styles">` (10 lines), after `ui-views-v241-styles`, containing [`docs/mockups/ui-keys-prototype.css`](mockups/ui-keys-prototype.css).

**18 in-place edits, 18 replacements,** under "The edits". Each old string occurs as often as the edit says in Build 241, and none changes the number of lines.

The edits, the block and the styles are also in [`docs/mockups/ui-keys.diff`](mockups/ui-keys.diff), a unified diff against Build 241's `index.html`. It has no context lines, so it applies with `git apply --unidiff-zero`.

**The request:** "Conduct iterations until no more fixes", after Build 241's rounds ([`builder-handoff-ui-views.md`](builder-handoff-ui-views.md)). Those had swept every view for what a keyboard can reach and see, and found nothing more. The rounds here checked what they hadn't: every control used from the keyboard, one by one; every Operate and OV page on a phone and at 320 px; and the page in the settings people turn on: Windows high contrast, less motion, wider text spacing, and browser storage turned off. Each round's findings were fixed and the checks widened and run again, until a round found nothing.

**Sources:**
- WCAG 2.2: [Focus Order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html), [Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), [Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), [Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html), [Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html), [Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), [Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html), [Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).
- WAI-ARIA 1.2: [`aria-pressed`](https://www.w3.org/TR/wai-aria-1.2/#aria-pressed), [`aria-current`](https://www.w3.org/TR/wai-aria-1.2/#aria-current). WAI-ARIA Authoring Practices: [the button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/), [developing a keyboard interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/).
- MDN: [`forced-colors`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors), [`prefers-reduced-motion`](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion), [`localStorage` and its `SecurityError`](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage#exceptions).
- [axe-core](https://github.com/dequelabs/axe-core) 4.10.2 and [its rules](https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md). Playwright's [`forcedColors` and `reducedMotion`](https://playwright.dev/docs/api/class-browser#browser-new-context), with which the checks turn those settings on in Chromium.

The storyboard is [`docs/mockups/ui-keys-mockup.html`](mockups/ui-keys-mockup.html): scenes on Build 242 with the fixes marked, and Build 241's for comparison.

## The rounds

Rounds 1 to 4 were Build 241's. Each round here ran on the page as it then was; its findings were fixed, and where a finding was the check's own mistake, the check was mended and said so.

5. **Build 241, with the checks widened.** Three new checks, in the scratch work.
   - **The keyboard flows** (`keys41.js`, 20 flows): 15 passed, 5 failed. After Enter on OV's theme switch or Refresh, a Failure Lab scenario or mode, or a Diagnose symptom, focus fell to the page's body: the control redraws with its part of the page, and the one with focus goes with it.
   - **Every control pressed** (`controls41.js`): in each view, each of Operate's 23 pages and each of OV's 28, every visible control focused and pressed from the keyboard, 613 in 57 states. 209 findings, in 45 of the states: focus lost to the page's body 200 times, and 9 groups of controls whose chosen one is shown by its colour alone.
   - **The sweep, wider** (`sweep41.js`, 213 states): every Operate and OV page at 390 × 844 and at 320 × 700 too, and three more rules: the page scrolling sideways, references to ids that aren't there, and ids used twice. 467 findings: 42 boxes that scroll on a phone with nothing in them to focus (`scrollable-region-focusable`, in 28 states), Config's title cut short at 320 px, and 424 ids used twice, in 60 states, all in 15 of OV's pages, each id once in each of several pages (see "Notes": not a fault).
6. **Build 242's first drafts, with the checks widened again.** The flows grew to 30 (`keys42.js`): the walkthroughs' Previous and Next at the ends, adding the sample sign-in path, Performance's link to the parsing lab, Config's Clear, a list on Recovery, a preset, the Failure Lab's modes, and a box that scrolls on a phone. The control check (`controls42.js`) took in Flow's stage cards, Matrix's rows, the header and toolbar, and the stage, matrix-row and glossary dialogs; tried up to three of each kind of control, 45 a state; and gained two rules: a row of buttons where one alone has a class the others haven't ("state-maybe", to read by eye), and a state said that no longer agrees with the look after a press ("state-stale"). They found: focus lost where a control is gone after its press (Clear, Add this sign-in path), where the page goes (Open parsing lab), and where a redraw numbers its fields afresh (Recovery's lists); CV-2's chosen row, shown by colour alone; and, on a phone, two of SV-2's tables named the same by this build's own naming. Reading the page for controls that disable themselves found one more: Previous on the first step and Next on the last, in both walkthroughs, whose replacements can't take focus; the flows now press them. Two findings were the checks' own: the view switcher's current view, which says `aria-current` with the class `active`, not `current`; and DIV-1's relationship rows (see "Notes").
7. **The settings people use** (`modes42.js`, in every view, Operate page and OV page): Windows high contrast, in pixels round each control with and without focus; the same picture test in the page's own colours; less motion; browser storage turned off; and WCAG's wider text spacing. And a rule in the sweep for a focus ring that the boxes round a control clip away entirely ("ring-clipped"). They found: with storage off, a page error as the page loads, in every view: the Builder's alignment tools read their settings with nothing to catch the error, so they never loaded; and Operate's "Edit component responsibility assignments", whose focus ring its rounded box clips away, in any colours. Less motion and the wider spacing found nothing to fix (see "Notes"). The picture test's first runs called OV's diagram links unfocused: an SVG group's ring is drawn round its stroke, wider than the group's own box, and SV-1's L-shaped link SI-3 draws it round a larger box still. The test now takes a wider picture of a diagram item before calling it unchanged. The clipped-ring rule first counted controls in lists that scroll, judged before they were scrolled into view; it now scrolls each into view first, as Tab does.
8. **None**, on Build 242 as committed: every control pressed, the sweep, the settings, Build 242's acceptance checks and keyboard flows, Build 238's to 241's, the Builder's sweep, the repository's checks and the app's, in the stand-in and in Splunk.

## The changes

Each fix names what it changed: an edit (by its key, under "The edits"), the block or the styles.

### Focus

- **1. Focus stays where a redraw would drop it** (the block). Many controls redraw the part of the page they sit in when pressed: OV's header buttons, the Failure Lab's scenarios and modes, Diagnose's symptoms, Operate's presets, lists and walkthroughs, and others. The control with focus was replaced, focus fell to the page's body, and a keyboard user had to start again from the top. The block notes the control a key press, click or change came from, and if focus falls to the body after it, focus goes to the control's replacement: the same id; else the same `data-*` attributes; else the same text, if only one control in the same place has it. An id a build numbers afresh on each redraw (Build 231's `opsField231-4`) doesn't count as the same. Where the replacement can't take focus now (Previous on the first step, Next on the last), focus goes to the next control beside it that can, else the one before. Where the control is gone (Config's Clear, once there is nothing to clear), focus goes to the control that was before it, else the one after. Where a key press took the control away with its page (Performance's Open parsing lab), focus goes to the new page's heading, scrolled into view. Nothing changes where focus went somewhere itself. The Builder keeps its own focus (Build 240).
- **2. Adding the sample sign-in path** takes its button away, with the sample: focus goes to the list of sign-in paths, which now shows the new one (`login-add-path`).
- **3. A focus ring that its box clipped shows.** Operate's "Edit component responsibility assignments" fills its rounded box, which hides whatever overflows it, so the ring drawn outside it never showed, in any colours. It is drawn just inside instead (styles).

### States

- **4. A chosen one says it is chosen.** Ten groups showed their chosen one by its colour alone. A button that is one of a set says whether it is pressed: the Failure Lab's three modes (`failure-single`, `failure-correlate`, `failure-inject`), Performance's workloads (`guardrail-preset`), Data quality's degradations (`dq-preset`), Disaster recovery's standby models (`dr-preset`), Detection lineage's detections (`lineage-detection`), the event walkthrough's sample events (`walk-preset`), and Generate's configuration and test plan (`generator-config`, `generator-tests`). The walkthroughs' step dots say which is the current step (`walk-dot`, `login-walk-dot`). And OV CV-2's table says which row is the chosen capability, as its button in the tree already did: the row is the current one, and stays a table row (`cv2-row-current`).

### A phone

- **5. Every box that scrolls on a phone is a named stop for the keyboard** (the block). Build 241 made nine boxes focusable, by name. On a phone many more scroll sideways: Operate's diagrams and wide tables, the recovery chart, the runbook's commands, OV's wide tables. Chromium, the browser the checks run in, now lets Tab reach such a box when nothing in it can take focus, but as a stop with no role or name, where a screen reader reads out all of its text; other browsers needn't reach it at all, and axe-core counts each as a box the keyboard can't scroll. The block finds them from the page's own styles, any element a rule or its own style lets scroll, outside the Builder. While one scrolls and holds nothing focusable it takes focus, in any browser, so the arrow keys scroll it, and where it has no name it is a region named by its table's caption, else by the heading, section label, header row or chosen button before it ("Outage sensitivity", "Firewall rules"). Two regions shown together don't share a name. When a box stops scrolling, at a wider window, it gives the focus stop and the name back.
- **6. Config's title wraps** at 320 px, rather than being cut short with no way to read the rest. Where it fits, nothing changes (styles).

### Browser storage

- **7. The page works with browser storage turned off**, as some private windows and locked-down browsers have it. Reading the Builder's snap setting threw, as the page loaded, and the rest of the Builder's alignment tools never loaded; the grid size was then never set. Both are read inside a `try` now, and are off and 20 when they can't be read; turning them on or off works, and isn't remembered (`storage-snap-read`, `storage-grid-read`, `storage-snap-write`, `storage-grid-write`). Every other read and write of storage in the page was already inside one, or is called from inside one (saving a topology or a canvas layout, which says when it couldn't).

### Notes

- **OV's own ids.** Each OV page is a sheet whose script finds its ids within the page: it is given a stand-in `document` whose `getElementById` looks inside the page alone. So an id such as `tb` or `foot` is used once in each of several pages, 15 of them, and each page finds its own. Nothing refers to these ids: the sweep now checks every `aria-*` and `for` reference against ids used twice ("dup-idref"), and found none. Renaming them would mean changing each page's script and styles, for no change a person or a screen reader meets; they stay as they are, and the sweep counts them apart from its findings.
- **DIV-1's relationship rows.** When a concept is chosen, DIV-1 lights the relationships that touch it. That is not the rows' own state, and each row names both its concepts in its text, so a screen reader user reading the rows meets the same relationships. The control check leaves them out of its state rule.
- **Flow's stage cards with wider text spacing.** A card cuts its summary to three lines. With WCAG's wider spacing more of the summary is cut; the whole of it is in the stage's dialog, which Enter on the card opens. The spacing check leaves out a summary cut to a few lines on a card that opens the whole of it; it found nothing else.
- **Less motion.** With it on, nothing in any view, Operate page or OV page moves on its own: the page already stops its pulses and alarms, and no script draws frame after frame while nothing happens.
- **SV-1's link SI-3.** Its focus ring is drawn round a larger box than the link, as Chromium draws a ring round an SVG group's painted area. It shows clearly; it is loose, not missing, and stays.
- **Why the checks' own changes don't hide anything.** Each was looked at before it counted anything as met: the view switcher's `aria-current` and DIV-1's rows by reading the page's code; the wider picture of a diagram item by looking at the pictures; and the clipped-ring rule's scrolling by looking at the controls it had counted, whose rings show.

### Not covered

- What a screen reader says at each step. The names, roles and states the checks read are what a screen reader is given.
- Browsers other than Chromium. High contrast and less motion are Chromium's emulation of the settings, which applies the same overrides of colours and the same media queries as the settings themselves.

## The edits

Each on Build 241's line, in the order of the page.

1. **Line 1,014, in Operate’s Data quality page.** Fix 4, `dq-preset`. Data quality says which degradation is chosen.
```
old: class="dqPreset ${c.profile===id?'active':''}" data-dq-preset="${id}">
new: class="dqPreset ${c.profile===id?'active':''}" aria-pressed="${c.profile===id}" data-dq-preset="${id}">
```
2. **Line 1,031, in Operate’s Disaster recovery page.** Fix 4, `dr-preset`. Disaster recovery says which standby model is chosen.
```
old: class="drPreset ${c.profile===id?'active':''}" data-dr-preset="${id}">
new: class="drPreset ${c.profile===id?'active':''}" aria-pressed="${c.profile===id}" data-dr-preset="${id}">
```
3. **Line 1,160, in the event walkthrough’s steps.** Fix 4, `walk-dot`. The event walkthrough says which step is shown.
```
old: data-walk-step="${i}" title="${x.component} · ${x.stage}">
new: data-walk-step="${i}"${i===state.walkthrough.step?' aria-current="step"':''} title="${x.component} · ${x.stage}">
```
4. **Line 1,161, in the event walkthrough.** Fix 4, `walk-preset`. The event walkthrough says which sample event is chosen.
```
old: class="walkPreset ${k===state.walkthrough.preset?'active':''}" data-walk-preset="${k}">
new: class="walkPreset ${k===state.walkthrough.preset?'active':''}" aria-pressed="${k===state.walkthrough.preset}" data-walk-preset="${k}">
```
5. **Line 1,230, in Operate’s Performance page.** Fix 4, `guardrail-preset`. Performance guardrails say which workload is chosen.
```
old: class="guardrailPreset ${c.profile===id?'active':''}" data-guardrail-preset="${id}">
new: class="guardrailPreset ${c.profile===id?'active':''}" aria-pressed="${c.profile===id}" data-guardrail-preset="${id}">
```
6. **Line 1,255, in Operate’s Detection lineage page.** Fix 4, `lineage-detection`. Detection lineage says which detection is traced.
```
old: class="lineageDetection ${d.id===selected.id?'active':''}" style="--status:
new: class="lineageDetection ${d.id===selected.id?'active':''}" aria-pressed="${d.id===selected.id}" style="--status:
```
7. **Line 1,413, in Operate’s Generate page.** Fix 4, `generator-config`. Generate says whether the configuration or the test plan is shown.
```
old: <button class="${state.generatorView==='config'?'active':''}" data-generator="config">
new: <button class="${state.generatorView==='config'?'active':''}" aria-pressed="${state.generatorView==='config'}" data-generator="config">
```
8. **Line 1,413, in Operate’s Generate page.** Fix 4, `generator-tests`. The same for the test plan.
```
old: <button class="${state.generatorView==='tests'?'active':''}" data-generator="tests">
new: <button class="${state.generatorView==='tests'?'active':''}" aria-pressed="${state.generatorView==='tests'}" data-generator="tests">
```
9. **Line 1,467, in the Failure Lab’s modes.** Fix 4, `failure-correlate`. The same for Correlate.
```
old: <button class="${state.failureCorrelation?'active':''}" data-failure-mode="correlate">
new: <button class="${state.failureCorrelation?'active':''}" aria-pressed="${!!state.failureCorrelation}" data-failure-mode="correlate">
```
10. **Line 1,467, in the Failure Lab’s modes.** Fix 4, `failure-inject`. The same for Inject.
```
old: <button class="${state.failureInjectionMode?'active':''}" data-failure-mode="inject">
new: <button class="${state.failureInjectionMode?'active':''}" aria-pressed="${!!state.failureInjectionMode}" data-failure-mode="inject">
```
11. **Line 1,467, in the Failure Lab’s modes.** Fix 4, `failure-single`. The Failure Lab says which of its three modes is chosen, not only by colour.
```
old: <button class="${!state.failureCorrelation&&!state.failureInjectionMode?'active':''}" data-failure-mode="single">
new: <button class="${!state.failureCorrelation&&!state.failureInjectionMode?'active':''}" aria-pressed="${!state.failureCorrelation&&!state.failureInjectionMode}" data-failure-mode="single">
```
12. **Line 2,592, in the Builder’s alignment tools.** Fix 7, `storage-snap-read`. With browser storage off (some private windows, locked-down browsers), reading the snap setting threw and stopped the Builder’s alignment tools from loading: it is read in a try, and off when it can’t be.
```
old: state.builderSnapToGrid=state.builderSnapToGrid??localStorage.getItem('splunkPipelineExplorer.snapToGrid')==='true';
new: try{state.builderSnapToGrid=state.builderSnapToGrid??localStorage.getItem('splunkPipelineExplorer.snapToGrid')==='true'}catch{state.builderSnapToGrid=!!state.builderSnapToGrid}
```
13. **Line 2,593, in the Builder’s alignment tools.** Fix 7, `storage-grid-read`. The same for the grid size, which is 20 when it can’t be read.
```
old: state.builderGridSize=Number(state.builderGridSize||localStorage.getItem('splunkPipelineExplorer.gridSize'))||20;
new: try{state.builderGridSize=Number(state.builderGridSize||localStorage.getItem('splunkPipelineExplorer.gridSize'))||20}catch{state.builderGridSize=Number(state.builderGridSize)||20}
```
14. **Line 2,599, in the Builder’s alignment tools.** Fix 7, `storage-grid-write`. The same for the grid size.
```
old: state.builderGridSize=Number(event.target.value)||20;localStorage.setItem('splunkPipelineExplorer.gridSize',String(state.builderGridSize));
new: state.builderGridSize=Number(event.target.value)||20;try{localStorage.setItem('splunkPipelineExplorer.gridSize',String(state.builderGridSize))}catch(e){}
```
15. **Line 2,599, in the Builder’s alignment tools.** Fix 7, `storage-snap-write`. Turning snap on or off works with storage off; it isn’t remembered.
```
old: state.builderSnapToGrid=event.target.checked;localStorage.setItem('splunkPipelineExplorer.snapToGrid',String(state.builderSnapToGrid));
new: state.builderSnapToGrid=event.target.checked;try{localStorage.setItem('splunkPipelineExplorer.snapToGrid',String(state.builderSnapToGrid))}catch(e){}
```
16. **Line 9,140, in OV CV-2’s selection.** Fix 4, `cv2-row-current`. OV CV-2: the chosen capability’s row in the table was marked by colour alone (its button in the tree says pressed); the row is now the current one.
```
old: if(e.matches('button'))e.setAttribute('aria-pressed',String(k===key))});
new: if(e.matches('button'))e.setAttribute('aria-pressed',String(k===key));else if(k===key)e.setAttribute('aria-current','true');else e.removeAttribute('aria-current')});
```
17. **Line 20,313, in the login walkthrough’s steps.** Fix 4, `login-walk-dot`. The login walkthrough says which step is shown.
```
old: data-lw234-step="${i}" title=
new: data-lw234-step="${i}"${i===LW.step?' aria-current="step"':''} title=
```
18. **Line 20,337, in the login walkthrough.** Fix 2, `login-add-path`. Adding the sample sign-in path takes its button away: focus goes to the path list, which now shows the new path.
```
old: LW.step=0;renderLoginWalkthrough()}}}
new: LW.step=0;renderLoginWalkthrough();$('#lw234Path')?.focus()}}}
```

## The records

Before `</body>`, after Build 241's records, `<script id="ui-keys-records-v242">` adds to the change register's "Explorer foundations" group:

```
['Every control from the keyboard, in the settings people use','Every control outside the Builder pressed from the keyboard, and every view tried on a phone, in high contrast, with less motion, with wider text spacing and with browser storage off, and fixed until nothing more was found: focus stays on a control that redraws, or goes to the one beside it, or to the heading of the page it opens; chosen presets, walkthrough steps and CV-2’s chosen row say they are chosen; on a phone every box that scrolls takes focus and is named for its section; a focus ring its box clipped shows; Config’s title wraps; and with storage off the Builder’s alignment tools still load.',true]
```

and sets the build to 242 of 13 Dec 2026: the Builder's `data-build-number` and `data-build-date`, the page's title, and the ⓘ text.

## The checks

All in the scratch work, run on `index.html` as committed, and on Build 241 for comparison where it says so.

### 1. Build 242's acceptance checks

`acc42.js` checks each fix that a keyboard flow doesn't already show, where it shows. On Build 242, 8 passed, 0 failed; on Build 241, 0 passed and 8 failed, each of them:

- 1. A chosen preset, step or row says it is chosen: Performance, Disaster recovery, Detection lineage, the walkthrough’s sample and step, Generate’s two outputs, and OV CV-2’s row in the table
- 2. At 390 px, every box on Operate’s pages that scrolls can be reached from the keyboard, and the regions shown together have different names (OV SV-2’s two tables too)
- 2. At 320 px, every box on Operate’s pages that scrolls can be reached from the keyboard, and the regions shown together have different names (OV SV-2’s two tables too)
- 3. At 320 px, Config’s title wraps rather than being cut short
- 4. Operate’s “Edit component responsibility assignments” shows its focus ring: the pixels round it change with focus
- 4. Operate’s “Edit component responsibility assignments” shows its focus ring in high contrast: the pixels round it change with focus
- 5. With browser storage off, every view opens with no error, and the Builder’s snap and grid settings fall back to off and 20
- 6. Performance’s Open parsing lab: the parsing lab opens and its heading has focus, with a ring

### 2. The keyboard flows

`keys42.js`, 30 flows: Build 241's 20 and the 10 added in round 6. Build 242: 30 passed, 0 failed. Build 241: 15 passed, 15 failed: OV: Enter on the theme switch does its work and focus stays on it; OV: Enter on Refresh does its work and focus stays on it; Failure Lab: Enter on a scenario shows it, marks it pressed, and focus stays on it; Failure Lab: Enter on Correlate switches the mode, and focus stays on it; Diagnose: Enter on a symptom selects it, and focus stays on it; Event walkthrough: Previous back to the first step disables Previous, and focus goes to the control beside it, not the page; the first dot is the current step; Event walkthrough: Next to the last step disables Next, and focus goes to the control beside it; Login walkthrough: Previous back to the first step, and focus goes to the control beside it; the first dot is the current step; Login walkthrough: Add this sign-in path adds it, and focus goes to the path list, which shows it; Performance: Open parsing lab opens it, and focus goes to its heading; Config: Clear empties the files, and focus goes to the control before it, not the page; Recovery: a list changed with the arrow keys redraws the page, and focus stays on the list; Data quality: Enter on a preset chooses it, says so (pressed, the only one), and keeps focus on it; Failure Lab: Enter on Correlate chooses it and says so, and focus stays on it; Phone: Capacity’s wide table takes focus from the keyboard, is a region named for its section, and the arrow keys scroll it.

### 3. Every control pressed

`controls42.js`, on Build 242: 717 controls pressed in 61 states (the header and toolbar, Flow and its stage dialog, Matrix and its row dialog, the glossary, Config with its example read, Diagnose, the Failure Lab, Changes, each of Operate’s 23 pages and each of OV’s 28): no findings; page errors and warnings: none.

### 4. The sweep

`sweep42.js`, the sweep of Build 241's rounds with round 5's states and rules and round 7's clipped-ring rule, on Build 242: 213 states, no findings; page errors and warnings: none. OV’s own ids, counted apart: 424, in the OV states, as on Build 241; references to an id used twice: none.

### 5. The settings people use

`modes42.js` on Build 242, in each view, Operate page and OV page:

| Setting | States | Findings |
|---|---|---|
| Windows high contrast: a control’s look with focus, in pixels (726 controls) | 59 | none |
| The page’s own colours: the same picture test (726 controls) | 59 | none |
| Less motion: anything still moving | 59 | none |
| Browser storage off: page errors and warnings | 59 | none |
| Wider text spacing: text newly cut off | 59 | none |

### 6. Earlier builds' checks on Build 242

| Check | Build 242 |
|---|---|
| Build 241's acceptance checks (`acc41.js`) | 15 passed, 0 failed |
| Build 240's (`acc40.js`) | 29 passed, 0 failed |
| Build 239's (`acc39.js`) | 38 passed, 0 failed |
| Build 238's (`acc38.js`) | 26 passed, 0 failed |
| Build 240's keyboard flows (`keys40.js`) | 28 passed, 0 failed |
| Build 240's sweep of the Builder's states (`sweep40.js`) | no findings, in 62 states |

### 7. Regression against Build 241

`reg40.js` opens each page state on Build 241 and on Build 242, both in OV's light theme: the 7 views, the 23 Operate pages and the 28 OV views, 58 states. It compares the text a person sees and the visible controls.

| Window | States | The same | Different |
|---|---|---|---|
| 1440 × 900 | 58 | 27 | 31 |
| 390 × 844 | 58 | 18 | 40 |

Every difference is one Build 242 makes on purpose: the build number, on the 28 OV pages that print it; the change register's count, in Changes; the evidence pack's and report's times and sizes; and at 390 px, on nine of Operate's pages, the boxes that scroll, now focus stops of their own (fix 5). Page errors: none on either page.

### 8. The repository's checks

| Tool | Build 242 |
|---|---|
| `tools/offline-check.js`: every view and OV tab drawn, and every export made, with no network | 22 passed, 0 failed |
| `tools/builder-connector-check.js`: the Builder's links as cards are added and dragged | 66 of 66 link states OK, the same output as Build 241’s |
| `tools/builder-space-check.js`: the canvas's share of the screen at 7 window sizes | 7 of 7 meet their targets, the same output as Build 241’s |
| `tools/splunk-app-frame-check.js`: the app's script on the page, in a stand-in for Splunk Web | 17 passed, 0 failed |

### 9. Time

The Builder's redraw tool (`tools/builder-perf-check.js`), five times on each page in turn, alone in the browser, with the Splunk lab stopped: medians of the five runs' medians, and their spread.

| Topology | Build 241 | Build 242 | Budget |
|---|---|---|---|
| default | 24 ms (23 to 28); 25 ms (24 to 30) moved | 27 ms (26 to 30); 30 ms (26 to 31) moved | 40 ms |
| fan5 | 31 ms (31 to 46); 32 ms (32 to 36) moved | 37 ms (36 to 39); 38 ms (37 to 39) moved | 50 ms |
| fan8 | 53 ms (53 to 61); 62 ms (59 to 67) moved | 60 ms (53 to 61); 65 ms (65 to 66) moved | 80 ms |
| reference | 65 ms (56 to 67); 75 ms (69 to 79) moved | 65 ms (63 to 69); 75 ms (73 to 80) moved | 120 ms |

Every median is within its budget on both pages. Timed again, by the tool’s retry, after a run over budget: Build 242 default (2 of 5).

Build 242 came out a few ms slower in the first three, and on default two of its runs went over budget once and were timed again. The tool was run five times more on each page with the order reversed, Build 242 first in each pair, to see whether the page or the order made the gap: medians, Build 241 then Build 242, default 27 and 27 ms (29 and 29 moved); fan5 36 and 33 ms (38 and 33 moved); fan8 61 and 60 ms (58 and 61 moved); reference 58 and 66 ms (73 and 78 moved). In that order the first three gaps close or turn round, and reference, level the first time, is the one with a gap: differences of a few ms come and go between runs of the same pages, and every median is well within its budget. Build 242 changes nothing the Builder draws: its block keeps focus outside the Builder and watches the views outside it, and its edits to the Builder only read and write two settings inside a `try`.

### 10. The app in Splunk

Splunk Enterprise 10.6.2.5 in Docker, started by `tools/splunk-lab.sh` with 1.242.0 (Build 242) installed: `tools/splunk-app-check.js`, 24 passed, 0 failed. The language probes, with the keyboard, in English, German and Japanese: 10 passed, 0 failed. The lab was stopped before the timing runs and started after them.

`splunk-appinspect` 4.4.1 on the package, the two tag sets the workflow runs: Splunk Cloud's checks (`cloud`), 0 errors, 0 failures, 2 warnings, 96 passed; the full set (`splunk_appinspect`), 0 errors, 0 failures, 2 warnings, 100 passed. The same as 1.241.0’s; the two warnings are the expected ones, the page’s example private addresses and Mako’s parser failing on its JavaScript ([`splunk-app-handoff.md`](splunk-app-handoff.md)).

### 11. The build

`index.html` as committed, Build 242, is the tested page with this handoff's records. `python3 -I tools/build-splunk-app.py` made the Splunk app 1.242.0, build 24200, from it, and `--check` says they agree. The package, [`splunk-app/dist/splunk_pipeline_explorer-1.242.0.tgz`](../splunk-app/dist/splunk_pipeline_explorer-1.242.0.tgz), replaces 1.241.0's: 13 files, 1,208,613 bytes, SHA-256 `b58e6fcc0b5ca00ffab963c9ff4060af8a1f5e96d35feb796c16ad24b901e3f2`. `APP_REVISION` stays 0: the app's own files change only by the version stamped in them. The workflow, `.github/workflows/site-and-app.yml`, ran on this build's push (run 49149047815, on `1d2eb3e`), and both jobs passed: the package is the one the page makes, and AppInspect's Splunk Cloud checks found no failures or errors, with the two expected warnings; the offline check passed 22 of 22 and the frame check 17 of 17.
