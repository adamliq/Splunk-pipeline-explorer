# The Explorer as a Splunk app

- **Install:** [`dist/splunk_pipeline_explorer-1.243.1.spl`](dist/splunk_pipeline_explorer-1.243.1.spl), or the same bytes as
  [`dist/splunk_pipeline_explorer-1.243.1.tgz`](dist/splunk_pipeline_explorer-1.243.1.tgz). In Splunk Web, go to
  **Apps > Manage Apps > Install app from file**, upload it, then restart Splunk. Splunk shows a placeholder for
  the app's icon until it restarts.
- **What it is:** [`splunk_pipeline_explorer/`](splunk_pipeline_explorer/) is the app's source. Its
  [README](splunk_pipeline_explorer/README.md) says what the app does, what it keeps, and how to install, upgrade and use
  it.
- **Build it:** `python3 -I tools/build-splunk-app.py` packages `index.html` into the app. Run it after each page build.
  It stamps the version (`1.<page build>.<app revision>`) in the app's files and writes the package to `dist/`, as a
  `.spl` and a `.tgz` with the same bytes.
  `--check` says whether the package in `dist/` is the one the current page makes.
- **Kept in step with the site:** [`CLAUDE.md`](../CLAUDE.md) has the rules. Every push runs
  [`.github/workflows/site-and-app.yml`](../.github/workflows/site-and-app.yml), with `tools/splunk-app-frame-check.js`,
  which runs the app's script on the page without Splunk. To test the app in Splunk, run `tools/splunk-lab.sh` then
  `tools/splunk-app-check.js`.
- **How it was made and checked:** [`docs/splunk-app-handoff.md`](../docs/splunk-app-handoff.md),
  [`docs/site-and-app-handoff.md`](../docs/site-and-app-handoff.md), for 1.240.1, which opens the Explorer full screen,
  [`docs/splunk-app-full-screen-handoff.md`](../docs/splunk-app-full-screen-handoff.md), and for 1.240.2, which adds
  Back to Splunk, [`docs/splunk-app-back-button-handoff.md`](../docs/splunk-app-back-button-handoff.md).
