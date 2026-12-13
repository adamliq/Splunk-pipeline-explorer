# Handoff: keeping the site and the Splunk app in step

**For:** an AI agent maintaining `index.html` in `adamliq/Splunk-pipeline-explorer`
**Start from:** the Splunk app, as merged to `main` ([`splunk-app-handoff.md`](splunk-app-handoff.md)).
**Applied:** on the branch `claude/build-page-layout-bl6jk1`. It is **not merged to `main`** until a merge is asked
for. `index.html` and the app's package are unchanged.

**The request:** "Maintain both Splunk app and site".

**The two:**
- **The site** is `index.html`. GitHub Pages serves `main` at https://adamliq.github.io/Splunk-pipeline-explorer/.
  On 13 Dec 2026 it served `main`'s `index.html` byte for byte (Build 240), updated within a minute of the last merge.
- **The Splunk app** is `splunk-app/`, version 1.240.0. Its package is also on the site, at
  `splunk-app/dist/splunk_pipeline_explorer-1.240.0.tgz`.

## What keeps them in step

### 1. The rules, where every session reads them

[`CLAUDE.md`](../CLAUDE.md), at the top of the repository, which Claude Code reads at the start of each session:
- a change to the page is a change to the app: rebuild the package and commit both together;
- a change to the app alone raises `APP_REVISION`;
- which checks to run, and when;
- what to keep: `main` is the live site, merge only when asked, Splunk's defaults stay, licensed add-ons stay out.

### 2. A version for every change to the app

`tools/build-splunk-app.py` refuses to write a package whose version exists with other contents. Browsers keep an
app's static files for a year, and Splunk Web keeps its own copy by the app's build. In the lab, a reinstall under the
same build went on serving the old stylesheet. So the same version must never carry new contents.

Tested in a copy of the repository:
- an unchanged rebuild gives the same bytes;
- a change to `explorer.css` under the same version is refused (exit 1);
- with `APP_REVISION = 1`, the script stamps version 1.240.1 and build 24001 in every file, writes that package,
  removes 1.240.0's, and `--check` passes.

### 3. A check on every push

[`.github/workflows/site-and-app.yml`](../.github/workflows/site-and-app.yml) runs on every push and pull request that
touches `index.html`, `splunk-app/`, the build script, the offline check or the workflow itself. It can also be run
from the Actions tab. Two jobs:
- **Splunk app matches the site and passes AppInspect:**
  - `tools/build-splunk-app.py --check`;
  - AppInspect 4.4.1, Splunk Cloud checks, on the package. It fails on any failure or error, and lists the warnings in
    the run's summary.
- **The site works offline:** `tools/offline-check.js` on `index.html`, with Playwright 1.63.0 and Chromium, no network.

Each step was run here before the workflow went up. `--check` passes. The AppInspect step exits 0 on the package (96
success, 2 warnings) and exits 1 on a report with a failure. The offline check passes 22 of 22. The run on GitHub is
in "Checks" below.

### 4. The Splunk lab, in the repository

- [`tools/splunk-lab.sh`](../tools/splunk-lab.sh) starts Splunk's own image in Docker (`splunk/splunk`) on its trial
  licence, with Splunk Web at http://127.0.0.1:8000. It installs the newest package, adds a user with the `user` role,
  and restarts Splunk so the icons show. Run it again to install a newer package into the same lab.
- [`tools/splunk-app-check.js`](../tools/splunk-app-check.js) is the 19-check run from
  [`splunk-app-handoff.md`](splunk-app-handoff.md). It reads the version and build it expects from the repository
  (`app.conf`, and `index.html`'s records), not from the code.

Both read `SPLUNK_PASSWORD` and `SPLUNK_USER_PASSWORD` from the environment.

## Checks

### Here, the workflow's steps

- `python3 -I tools/build-splunk-app.py --check`: the package in `splunk-app/dist` is the one `index.html` makes.
- The AppInspect step, as the workflow writes it, exits 0 on the package (96 success, 2 warnings, 150 not
  applicable). It exits 1 on a report with a failure.
- `node tools/offline-check.js index.html -`, with Playwright 1.63.0: 22 of 22.

### In the Splunk lab, with the repository's tools

`tools/splunk-lab.sh` started the lab (Splunk Enterprise 10.6.2.5, build b07ce3b48d58) and installed the package. It
found the test user already there and restarted Splunk. `tools/splunk-app-check.js` then passed all 19 checks. It
expected version 1.240.0 and Build 240, which it read from the repository.

### On GitHub

The push that added the workflow (`83c4ba9`) ran it,
[run 49089967904](https://github.com/adamliq/Splunk-pipeline-explorer/actions/runs/49089967904). Both jobs passed:

| Job | Result | Time |
|---|---|---|
| Splunk app matches the site and passes AppInspect | success | 30 s |
| The site works offline | success | 1 min 46 s |

A job passes only if each of its steps does. So the package matched the page, AppInspect ran and its report had no
failures or errors, and the offline check passed all its checks.
