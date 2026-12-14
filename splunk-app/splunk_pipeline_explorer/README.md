# Splunk Pipeline Explorer

**Version:** 1.243.1 (the page's Build 243)

Follow data from source acquisition to searchable buckets. The Explorer shows Splunk's processing pipeline stage by
stage, the components that run each stage and the ways each can fail. It also has a topology Builder, architecture
views (OV, SV, CV and the rest), and guides to operate, diagnose and test a deployment.

## What the app is

- The Splunk Pipeline Explorer page, `appserver/static/explorer.html`, is the same file as the project's `index.html`,
  byte for byte.
- The app's one view, **Explorer**, shows that page full screen: it hides Splunk's bar and the app's menu, and the
  page fills the window. **Back to Splunk**, first in the page's header, leaves it. The app adds that button to the
  page as it shows it, so the page itself is unchanged and the button appears only in Splunk. The app's menu, on its
  other pages such as Search, has **Explorer**, **Open in a new tab** (the page on its own) and **Search**.
- It runs entirely in the browser. It reads no Splunk data and runs no searches. It sends nothing to Splunk or
  anywhere else. It has no inputs, saved searches, lookups, KV store collections, scripts or setup. Links to Splunk's
  documentation open in a new tab.
- **What it keeps, and where:** saved topologies, canvas layouts and patterns, the Builder's recovery draft, and
  display settings live in the browser's own storage for this Splunk Web address. That storage belongs to one browser
  on one computer. It is not per Splunk user and not in Splunk. To move a topology, use **Export JSON** in the Builder
  and **Import** it elsewhere.

## Requirements

- A search head: Splunk Enterprise, or Splunk Cloud Platform as a private app. The app has no use on indexers or
  forwarders.
- It was tested on Splunk Enterprise 10.6.2.5. It uses one classic (Simple XML) dashboard in `version="1.1"`, the
  version Splunk 10.4 and later require, with a stylesheet and a script.
- A current browser: Chrome, Edge, Firefox or Safari.

## Install

- **Splunk Web:** **Apps > Manage Apps > Install app from file**, choose `splunk_pipeline_explorer-<version>.spl` (or the same package as `.tgz`), and
  **Upload**. Then restart Splunk: until it restarts, Splunk shows a placeholder in place of the app's icon.
- **Command line:** `$SPLUNK_HOME/bin/splunk install app splunk_pipeline_explorer-<version>.spl`, then
  `$SPLUNK_HOME/bin/splunk restart`.
- **Splunk Cloud Platform:** upload it as a private app. It passes AppInspect's Splunk Cloud checks.

Everyone can open the app; admins (`admin`, or `sc_admin` in Splunk Cloud) can change it. **Apps > Manage Apps >
Permissions** changes who sees it.

## Upgrade

Install the newer package over this one (**Install app from file**, with **Upgrade app** ticked), then restart.
Splunk Web tells browsers to keep an app's files for a year. So each version has its own build number in `app.conf`
and its own page address (`explorer.html?v=<version>`), and browsers fetch the new page. If an old page still shows,
an admin can open `/en-US/_bump` in Splunk Web and press **Bump version**.

## Use

Open **Splunk Pipeline Explorer** from Splunk's app list. The Explorer opens full screen, on its Flow view. Its own menu
switches between Flow, Matrix, Config, Builder, OV, Operate, Diagnose, Failure Lab and Changes.

**Back to Splunk**, at the left of the Explorer's header, returns to the Splunk page you opened the Explorer from, such
as the app list. If there is none, because you opened it from a bookmark or a typed address, it goes to Splunk's home.
Where the header is short of room, the button reads "Splunk", or shows just its arrow. The browser's Back button works
too.

## Files

- `default/app.conf`, `app.manifest`: the app's name, version and build.
- `default/data/ui/views/explorer.xml`: the Explorer view, a Simple XML dashboard with one panel. It hides Splunk's bar
  and the app's menu (`hideChrome`), and its own title, Edit and Export (`hideTitle`, `hideEdit`, `hideExport`).
- `default/data/ui/nav/default.xml`: the app's menu (Explorer, Open in a new tab, Search).
- `appserver/static/explorer.html`: the page.
- `appserver/static/explorer.js`: makes the page's frame, fits it to the window, and adds Back to Splunk to the page's
  header. Splunk removes iframes from a dashboard's own HTML, so the app's script adds the frame. It imports nothing.
- `appserver/static/explorer.css`: lets the frame fill the window. If the page ever has no header to hold Back to Splunk,
  the button goes over the frame, at the window's bottom left, styled here.
- `metadata/default.meta`: everyone reads, admins write, the views stay in this app.
- `static/`: the app's icons.

## Support

The Splunk Pipeline Explorer project: https://github.com/adamliq/Splunk-pipeline-explorer. The package is built
from the project's `index.html` by `tools/build-splunk-app.py`.
