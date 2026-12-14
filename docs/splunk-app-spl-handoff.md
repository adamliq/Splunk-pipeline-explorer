# Splunk app handoff: a .spl package, version 1.243.1

**For:** an AI agent maintaining the Splunk app in `adamliq/Splunk-pipeline-explorer`
**Start from:** Build 243 and app 1.243.0 ([`builder-handoff-ui-focus.md`](builder-handoff-ui-focus.md)).
**The request:** "Create new Splunk spl package, update build version".
**Applied:** the page is unchanged (Build 243). The app alone changes, so `APP_REVISION` in `tools/build-splunk-app.py`
goes from 0 to 1: version 1.243.1, build 24301. Set it back to 0 for the next page build, as before.

## What changed

- **The build writes a `.spl`.** `python3 -I tools/build-splunk-app.py` now writes
  [`splunk-app/dist/splunk_pipeline_explorer-1.243.1.spl`](../splunk-app/dist/splunk_pipeline_explorer-1.243.1.spl)
  beside [`splunk_pipeline_explorer-1.243.1.tgz`](../splunk-app/dist/splunk_pipeline_explorer-1.243.1.tgz), byte for
  byte the same package. A `.spl` is Splunk's own name for an app package, a gzipped tar of the app's folder, and it is
  what Splunk Web's **Install app from file** and Splunkbase ask for. The `.tgz` stays, for anyone who links to it.
- **`--check`** says whether both are the package the page and app make; the workflow's step that runs it now covers
  the `.spl` too. The build removes older packages of either kind.
- **Named where the package is named:** the install instructions in
  [`splunk-app/README.md`](../splunk-app/README.md) and the app's own README name the `.spl` first;
  [`CLAUDE.md`](../CLAUDE.md) says the package is the `.spl` with a `.tgz` beside it; `tools/splunk-lab.sh` installs the
  latest `.spl`, and the workflow runs AppInspect on it.
- **The version.** 1.243.1, build 24301, stamped by the build in `app.conf`, `app.manifest`, the view, the nav, the
  script's frame address and the READMEs. Splunk Web and browsers keep an app's files by its version and build, so a
  new package needs a new one even though its contents changed only in that stamp.

## The checks

- `python3 -I tools/build-splunk-app.py --check`: both packages the same as this page and app make; 13 files,
  1,213,939 bytes, SHA-256 `dcd3838510068cec87f444d1db3676acae914a81a66b54e6943a516f8443f902`.
- `splunk-appinspect` 4.4.1 on the `.spl`: Splunk Cloud's checks (`cloud`), 0 errors, 0 failures, 2 warnings, 96
  passed; the full set (`splunk_appinspect`), 0 errors, 0 failures, 2 warnings, 100 passed. The same as 1.243.0's; the
  two warnings are the expected ones ([`splunk-app-handoff.md`](splunk-app-handoff.md)).
- Splunk Enterprise 10.6.2.5 in Docker, started by `tools/splunk-lab.sh`, which installed the `.spl` over 1.243.0:
  `tools/splunk-app-check.js`, 24 passed, 0 failed; the language probes, with the keyboard, in English, German and
  Japanese, 10 passed, 0 failed.
- `tools/splunk-app-frame-check.js`: 17 passed, 0 failed.

1.243.0's package, named in Build 243's handoff, is replaced by 1.243.1's.
