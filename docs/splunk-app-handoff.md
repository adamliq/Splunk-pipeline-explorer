# Splunk app handoff: the Explorer as a Splunk app

**For:** an AI agent maintaining `index.html` in `adamliq/Splunk-pipeline-explorer`
**Start from:** Build 240, as merged to `main`.
**Applied:** on the branch `claude/build-page-layout-bl6jk1`, and merged to `main`. It adds a folder and two tools;
`index.html` is unchanged.
**Since:** version 1.240.1 opens the Explorer full screen, without Splunk's bar or the app's menu:
[`splunk-app-full-screen-handoff.md`](splunk-app-full-screen-handoff.md).

**The request:** "Make as a Splunk app".

**What was added:**
- [`splunk-app/splunk_pipeline_explorer/`](../splunk-app/splunk_pipeline_explorer/): the app's source, all but its page.
  Its [README](../splunk-app/splunk_pipeline_explorer/README.md) says what it does and how to install, upgrade and use it.
- `splunk-app/dist/splunk_pipeline_explorer-1.240.0.tgz`, since replaced by 1.240.1's: the package to install, with
  `index.html` in it as the page. 13 files, 1,197,730 bytes, SHA-256
  `db49e2252c976f95f5ebe4759fbf6d9bc8a303a7a109f7216e4845d387742ad6`.
- [`tools/build-splunk-app.py`](../tools/build-splunk-app.py): builds the package from `index.html` (see "Building a new
  package").
- [`tools/splunk-app-icons.js`](../tools/splunk-app-icons.js): draws the app's icons from the page's header mark.
- The storyboard, [`docs/mockups/splunk-app-mockup.html`](mockups/splunk-app-mockup.html): six scenes of the app in
  Splunk Web, from the lab.

**Sources:**
- Splunk: [Deprecated and removed in version 10.4](https://help.splunk.com/en/splunk-enterprise/release-notes-and-updates/release-notes/10.4/deprecated-features/deprecated-and-removed-in-version-10.4)
  (custom Mako templates deprecated; HTML dashboards and jQuery 2, `version="1.0"`, removed).
  [Create a Splunk app](https://dev.splunk.com/enterprise/docs/developapps/createapps/) (icon names and sizes, the
  README, `[install] build` for static assets).
  [Navigation XML reference](https://dev.splunk.com/enterprise/reference/dashboardnav) (`<a href target>`, `<view>`).
- Splunk Enterprise 10.6.2.5's own `web.conf.spec` (`dashboard_html_allow_embeddable_content`) and templates
  (`pages/splunk_ui_app.html`), read in the lab.
- [Splunk AppInspect](https://pypi.org/project/splunk-appinspect/) 4.4.1, and Splunk's app scaffolder,
  [`@splunk/create`](https://www.npmjs.com/package/@splunk/create) 11.2.1 (its 10.4 page template).
- The lab: the [`splunk/splunk`](https://hub.docker.com/r/splunk/splunk) image of 7 Dec 2026, Splunk Enterprise
  10.6.2.5 (build b07ce3b48d58), on its trial licence. It starts with `SPLUNK_START_ARGS=--accept-license` and
  `SPLUNK_GENERAL_TERMS=--accept-sgt-current-at-splunk-com`, as in [the earlier checks](splunk-checks.md).

## How it is made, and why

### A classic dashboard, framing the page

The app's one view, `explorer`, is a Simple XML dashboard in `version="1.1"`, with one panel. The app's script,
`explorer.js`, puts the page in a frame in that panel. The other ways to show a whole page in Splunk Web are closed:
- A custom Mako template, `<view template="app:/templates/…" type="html">`, is deprecated in 10.4. Admins can switch
  such templates off (`deactivate_custom_mako_templates`), and AppInspect's Splunk Cloud checks reject them
  (`check_for_custom_mako_templates`).
- HTML dashboards were removed in 10.4, and AppInspect rejects them too (`check_html_dashboards`).
- Splunk's new page template, `pages/splunk_ui_app.html`, is what `@splunk/create` makes from 10.4 on. It exists only
  in 10.4 and later. It loads a built script, `appserver/static/pages/<view>.js`, which must draw Splunk's bars itself.
- Dashboard Studio has no frame and runs no app script.

A classic dashboard runs on Splunk Enterprise and Splunk Cloud alike. It keeps Splunk's bar and the app's menu around
the page with no work: the frame starts below the bar and beside the menu.

### The frame comes from the app's script, not the dashboard's HTML

In 10.6, Simple XML strips `<iframe>` from a dashboard's `<html>`. The setting is `web.conf`'s
`dashboard_html_allow_embeddable_content`, `false` by default. The first package had the frame in the XML, and the
lab drew an empty panel.

The app doesn't change that setting: it is system-wide, and turning it on would let any dashboard embed anything.
Instead, `explorer.js` makes the frame:
- It is the app's own code, installed by an admin. It shows only the app's own page, from Splunk Web's own address.
- It works out the page's address from the dashboard's own, so a Splunk Web under another root or locale works.
- It sizes the frame to the window below Splunk's bar, again on resize.
- It imports nothing, so AppInspect's hotlinking check has nothing to flag. It sets no globals.

Without the script, the panel shows a sentence and a link to the page, which opens in a new tab.

### The page, unchanged

`appserver/static/explorer.html` is `index.html`, byte for byte. Nothing in it needed changing:
- It loads nothing from elsewhere (only a `data:` icon) and makes no requests.
- Its links to Splunk's documentation all open in a new tab. In every view and all 28 OV tabs, every external link
  carries `target="_blank"`, so none loads into the frame.
- Downloads (Export JSON and the rest) and browser storage work in the frame, which shares Splunk Web's address.

Because the page is the same file, Build 240's own checks (`acc40.js`, 29 of 29, and the sweep of 62 states) hold for
it. The checks below are the app's: the page in Splunk Web.

### Versions, and two caches

Splunk Web serves an app's static files with `Cache-Control: public, max-age=31536000`, so browsers keep them for a
year. Splunk Web also caches them itself, under `/static/@<Splunk build>-<app build>/`. In the lab, reinstalling with
the same `[install] build` served the old `explorer.css` until `/en-US/_bump`. So:
- `app.conf`'s `[install] build` is 100 × the page's build plus the app's revision: 24000 now. It rises with every
  package.
- The page's address carries the version, `explorer.html?v=1.240.0`, in the script, the view's fallback link and the
  menu.

### The rest

- **Icons:** `static/appIcon.png` and `appIconAlt.png` (36 px), and their `_2x` versions (72 px), drawn by
  `tools/splunk-app-icons.js` from the header's mark on its tile, with transparent corners. There is no `appLogo`, so
  the app's name shows as text. After an install, Splunk serves a placeholder for the icons until it restarts. It
  doesn't ask for a restart (`state_change_requires_restart` is false), and `/debug/refresh` doesn't help. So the README
  says to restart.
- **Menu:** Explorer (the default view), **Open in a new tab** (the page on its own, `target="_blank"`) and Search.
  Splunk 10.6 draws the menu as a side rail with icons, named here from its set: `nodetopology` and `layout`.
- **Permissions:** `metadata/default.meta`: everyone reads, `admin` and `sc_admin` write, and the views stay in the app
  (`export = none`).
- **`app.manifest`:** schema 2.0.0, for search heads (`targetWorkloads: _search_heads`), standalone, distributed or
  clustered. With it, AppInspect's package-id check runs instead of being skipped.
- **Name:** `splunk_pipeline_explorer`, labelled "Splunk Pipeline Explorer", the project's name. Two things to know:
  - Splunk 10.6 ships its own "Splunk Pipeline Builders" app (`splunk_pipeline_builders`), which sits beside this one in
    Manage Apps.
  - Manage Apps labels every app not from Splunkbase "Splunk" under App Origin. That is its default, not this app's
    claim.

  For Splunkbase, check its naming rules for "Splunk" in an app's name.

## Building a new package

- After each page build, run `python3 -I tools/build-splunk-app.py`. It reads the build number and date from
  `index.html`'s records and stamps version `1.<build>.0` and build `<build>00`. They go into `app.conf`,
  `app.manifest`, the README, the view, the nav and `explorer.js`, in the source folder too, so the repository says
  what it packages. It then writes `splunk-app/dist/splunk_pipeline_explorer-<version>.tgz` and removes older packages
  there. Commit `splunk-app/` with the page.
- For a change to the app alone, raise `APP_REVISION` in the script.
- The package is one folder named for the app, with files 644 and folders 755, owned by root. It is dated by the page's
  build date and in name order, so the same page and app make the same bytes. `--check` says whether the package in
  `dist/` is the one the current page makes, and whether the source folder is stamped.
- Run `node tools/splunk-app-icons.js` only if the mark changes.

## The files

| Path in the app | What it is |
|---|---|
| `default/app.conf` | `[id]`, `[install]` (build), `[ui]` (label), `[launcher]` (author, description, version), `[package]` (id, no update checks) |
| `app.manifest` | Splunk's packaging manifest |
| `default/data/ui/views/explorer.xml` | The Explorer view: a Simple XML dashboard with a script, a stylesheet and one panel |
| `default/data/ui/nav/default.xml` | The menu |
| `appserver/static/explorer.html` | The page: `index.html`, added by the build |
| `appserver/static/explorer.js` | Makes the frame and fits it |
| `appserver/static/explorer.css` | No padding, header or edges round the frame; the page around it doesn't scroll |
| `metadata/default.meta` | Permissions |
| `static/appIcon*.png` | The icons |
| `README.md` | What it is, requirements, install, upgrade, use, files, support |

## Check before uploading

### 1. AppInspect 4.4.1, on the package

| Checks | Success | Failure | Error | Skipped | Warning | Not applicable |
|---|---|---|---|---|---|---|
| All (`--mode precert`) | 100 | 0 | 0 | 0 | 2 | 152 |
| Splunk Cloud (`--included-tags cloud`) | 96 | 0 | 0 | 0 | 2 | 150 |

Both warnings are about `explorer.html`, and neither is a problem:
- `check_hostnames_and_ips` reports two private addresses. 10.10.4.21 is in a sample firewall event. 10.6.1.1 is a
  Splunk version number, from a note that a check ran "against Splunk Enterprise 10.6.1.1".
- `check_for_existence_of_python_code_block_in_mako_template` runs every `.html` file in an app through Mako's parser.
  The page's JavaScript (`${…}` in template literals) isn't Python, so the parser fails and the check warns. The file is
  static: Splunk Web serves it as it is (checked below) and never renders it with Mako. Naming it `.htm` would quiet the
  warning. It keeps its true name.

### 2. In Splunk Enterprise 10.6.2.5

The package was installed as a person would: **Apps > Manage Apps > Install app from file**, then a restart. Splunk
registered label, version 1.240.0, build 24000, visible, with no update checks. `acc-app.js`, in the scratch work,
then used the app in Splunk Web at 1440 × 900 as `admin`, and as a user with the `user` role. All 19 checks pass:

- Splunk's app list shows Splunk Pipeline Explorer, with its icon.
- The icon Splunk serves is the app's own, 72 px (after the restart).
- Opening the app shows its Explorer view.
- The frame shows the app's page at this version's address.
- The page Splunk serves is `index.html`, byte for byte, as `text/html`.
- It is Build 240, on its Flow view.
- At 1440 × 900 the frame fills the window below Splunk's bar and beside the app menu, and the page doesn't scroll.
- Every view draws in the frame (9).
- Every OV tab draws (28).
- The Builder adds a component.
- It keeps its drafts and settings in the browser, under Splunk Web's own address.
- File › Export JSON (then Export anyway) saves the topology from inside Splunk Web.
- The menu has Explorer, Open in a new tab and Search.
- Open in a new tab opens the page on its own, in a new tab.
- Search opens Splunk's search page in the app.
- The frame fits at 1280 × 720 and 1920 × 1080, and again when the window is resized.
- No errors inside the Explorer, and none on the page beyond what Splunk Web logs on its own Search page (a 404 for
  `conf-limits/structured_data_service`, on every page).
- Without the app's script, the panel says so and links to the page.
- A user with the `user` role opens the app and the Explorer.

Export JSON first shows the page's pre-export review, as on the page alone: its **Export anyway** saves.

### 3. The package

`python3 -I tools/build-splunk-app.py --check` rebuilds the package from the page and finds it the same, byte for
byte. The package AppInspect read and the lab installed is that file.

## Not covered

- **Splunk Cloud Platform:** the app wasn't installed in a Cloud stack. AppInspect's Splunk Cloud checks pass.
- **Other Splunk versions:** only 10.6.2.5 was tested. The app uses a Simple XML 1.1 dashboard, a script and a
  stylesheet, but versions before 10.6 may treat iframes and icons differently.
- **Search head clusters:** not tested. The app holds no configuration that needs replicating, so the deployer should
  push it like any other app.
- **Splunk data:** the Explorer reads none, as on its own. Reading a deployment's real topology over REST, or keeping
  topologies per user in the KV store, would be new work.
