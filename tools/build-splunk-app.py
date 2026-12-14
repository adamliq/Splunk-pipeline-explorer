#!/usr/bin/env python3
"""Packages the Splunk Pipeline Explorer as a Splunk app.

python3 -I tools/build-splunk-app.py           stamp the version and write the package
python3 -I tools/build-splunk-app.py --check   say whether the package in splunk-app/dist is the one this page makes

The app is splunk-app/splunk_pipeline_explorer, with index.html copied in as appserver/static/explorer.html, byte for
byte. Its version is 1.<page build>.<APP_REVISION> and its build 100 x <page build> + APP_REVISION, from the build
number index.html's records set. Raise APP_REVISION for a change to the app alone, and set it back to 0 for the next
page build. The version also goes into the frame's address and the nav's link, as ?v=, because Splunk Web tells
browsers to keep an app's static files for a year.

The package is splunk-app/dist/splunk_pipeline_explorer-<version>.tgz, one folder named for the app, files 644 and
folders 755, owned by root, dated by the page's build date, in name order: the same page and app make the same bytes.
Beside it is splunk_pipeline_explorer-<version>.spl, the same bytes under Splunk's own name for an app package (a .spl
is a gzipped tar), for Splunk Web's Install app from file and Splunkbase, which ask for one.
"""
import datetime, gzip, hashlib, io, os, re, sys, tarfile

APP = 'splunk_pipeline_explorer'
APP_REVISION = 1
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'splunk-app', APP)
DIST = os.path.join(ROOT, 'splunk-app', 'dist')
PAGE_IN_APP = 'appserver/static/explorer.html'


def page_build(page):
    """The build number and date the page's last records set (each build's records come after the last)."""
    numbers = re.findall(r"dataset\.buildNumber='(\d+)'", page)
    dates = re.findall(r"dataset\.buildDate='(\d{4}-\d{2}-\d{2})'", page)
    if not numbers or not dates:
        sys.exit('index.html sets no build number or date')
    return int(numbers[-1]), dates[-1]


def stamp(text, version, build):
    """The app's files with this version and build in each place they appear."""
    out = re.sub(r'(?m)^(version\s*=\s*)\S+$', lambda m: m.group(1) + version, text)
    out = re.sub(r'(?m)^(build\s*=\s*)\d+$', lambda m: m.group(1) + str(build), out)
    out = re.sub(r'("version":\s*")[0-9.]+(")', lambda m: m.group(1) + version + m.group(2), out)
    out = re.sub(r'(?m)^(\*\*Version:\*\* )[0-9.]+( \(the page.s Build )\d+', lambda m: m.group(1) + version + m.group(2) + version.split('.')[1], out)
    return re.sub(r'(explorer\.html\?v=)[0-9.]+', lambda m: m.group(1) + version, out)


STAMPED = ('default/app.conf', 'default/data/ui/nav/default.xml', 'default/data/ui/views/explorer.xml',
           'appserver/static/explorer.js', 'app.manifest', 'README.md')
# Files outside the app that name its package: the build stamps the package's name in them.
NAMED = (os.path.join(ROOT, 'splunk-app', 'README.md'),)


def name_package(text, version):
    return re.sub(APP + r'-[0-9.]+(?=\.(?:tgz|spl)\b)', APP + '-' + version, text)


def app_files(page_bytes, version, build):
    """Every file the package holds, as (path inside the app, bytes), in name order."""
    files = {}
    for folder, dirs, names in os.walk(SRC):
        dirs.sort()
        for name in sorted(names):
            full = os.path.join(folder, name)
            rel = os.path.relpath(full, SRC).replace(os.sep, '/')
            if name.startswith('.') or rel == PAGE_IN_APP:
                continue
            data = open(full, 'rb').read()
            if rel in STAMPED:
                data = stamp(data.decode('utf-8'), version, build).encode('utf-8')
            files[rel] = data
    files[PAGE_IN_APP] = page_bytes
    return sorted(files.items())


def package(files, date):
    """A gzipped tar of one folder named for the app; the same files and date always make the same bytes."""
    when = int(datetime.datetime.strptime(date, '%Y-%m-%d').replace(tzinfo=datetime.timezone.utc).timestamp())
    raw = io.BytesIO()
    with tarfile.open(fileobj=raw, mode='w', format=tarfile.USTAR_FORMAT) as tar:
        folders = sorted({'/'.join(rel.split('/')[:i]) for rel, _ in files for i in range(1, rel.count('/') + 1)})
        for rel in [''] + folders:
            info = tarfile.TarInfo((APP + '/' + rel).rstrip('/'))
            info.type, info.mode, info.mtime = tarfile.DIRTYPE, 0o755, when
            tar.addfile(info)
        for rel, data in files:
            info = tarfile.TarInfo(APP + '/' + rel)
            info.size, info.mode, info.mtime = len(data), 0o644, when
            tar.addfile(info, io.BytesIO(data))
    out = io.BytesIO()
    with gzip.GzipFile(fileobj=out, mode='wb', compresslevel=9, mtime=when, filename='') as gz:
        gz.write(raw.getvalue())
    return out.getvalue()


def main():
    check = '--check' in sys.argv[1:]
    page_bytes = open(os.path.join(ROOT, 'index.html'), 'rb').read()
    build, date = page_build(page_bytes.decode('utf-8'))
    version, app_build = f'1.{build}.{APP_REVISION}', build * 100 + APP_REVISION
    files = app_files(page_bytes, version, app_build)
    data = package(files, date)
    name = f'{APP}-{version}.tgz'
    target = os.path.join(DIST, name)
    spl = target[:-len('.tgz')] + '.spl'
    if check:
        ok = all(os.path.exists(t) and open(t, 'rb').read() == data for t in (target, spl))
        stale = [rel for rel in STAMPED if open(os.path.join(SRC, rel), encoding='utf-8').read() != stamp(open(os.path.join(SRC, rel), encoding='utf-8').read(), version, app_build)]
        stale += [os.path.relpath(p, ROOT) for p in NAMED if open(p, encoding='utf-8').read() != name_package(open(p, encoding='utf-8').read(), version)]
        print(f'{name} and its .spl: ' + ('the same as this page and app make' if ok else 'missing or different: run tools/build-splunk-app.py'))
        if stale:
            print('not stamped with', version + ':', ', '.join(stale))
        sys.exit(0 if ok and not stale else 1)
    # A changed app needs a new version. Browsers keep an app's static files for a year, and Splunk Web keeps its own
    # copy by the app's build: the same version with new contents would go on serving the old files.
    if os.path.exists(target) and open(target, 'rb').read() != data:
        sys.exit(f'{name} already exists with other contents: the app changed but its version did not. For a change to '
                 'the app alone, raise APP_REVISION in tools/build-splunk-app.py; a change to the page needs a new build.')
    # Stamp the app's own files, so the folder in the repository says the version it packages.
    for rel in STAMPED:
        path = os.path.join(SRC, rel)
        text = open(path, encoding='utf-8').read()
        new = stamp(text, version, app_build)
        if new != text:
            open(path, 'w', encoding='utf-8').write(new)
    for path in NAMED:
        text = open(path, encoding='utf-8').read()
        new = name_package(text, version)
        if new != text:
            open(path, 'w', encoding='utf-8').write(new)
    files = app_files(page_bytes, version, app_build)
    data = package(files, date)
    os.makedirs(DIST, exist_ok=True)
    for old in os.listdir(DIST):
        if old.startswith(APP + '-') and old.endswith(('.tgz', '.spl')) and old not in (name, os.path.basename(spl)):
            os.remove(os.path.join(DIST, old))
    open(target, 'wb').write(data)
    open(spl, 'wb').write(data)
    # Read it back: one folder, the page as index.html has it, the version stamped.
    with tarfile.open(target, 'r:gz') as tar:
        members = tar.getmembers()
        assert all(m.name == APP or m.name.startswith(APP + '/') for m in members), 'a file outside the app folder'
        assert tar.extractfile(APP + '/' + PAGE_IN_APP).read() == page_bytes, 'explorer.html is not index.html'
        conf = tar.extractfile(APP + '/default/app.conf').read().decode('utf-8')
        assert f'version = {version}' in conf and f'build = {app_build}' in conf, 'app.conf not stamped'
    print(f'{os.path.relpath(target, ROOT)}: Build {build} of {date} as version {version}, build {app_build}; '
          f'{len(files)} files, {len(data):,} bytes, sha256 {hashlib.sha256(data).hexdigest()}; the same bytes as {os.path.relpath(spl, ROOT)}')


if __name__ == '__main__':
    main()
