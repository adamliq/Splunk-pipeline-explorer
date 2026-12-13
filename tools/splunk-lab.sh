#!/usr/bin/env bash
# A Splunk Enterprise lab in Docker, with the Splunk app installed, for tools/splunk-app-check.js.
#
#   SPLUNK_PASSWORD=<admin password> SPLUNK_USER_PASSWORD=<test user password> tools/splunk-lab.sh [package]
#
# - Starts Splunk's own image (splunk/splunk, latest unless SPLUNK_IMAGE says otherwise) on the host's network, so
#   Splunk Web is at http://127.0.0.1:8000. It runs on Splunk's trial licence: starting it accepts Splunk's licence and
#   General Terms, as Splunk's image asks.
# - Installs the package (the newest in splunk-app/dist unless one is named), adds a user with the user role (peuser,
#   unless SPLUNK_TEST_USER says otherwise), and restarts Splunk: until it restarts, Splunk serves a placeholder for the
#   app's icons.
# - Run it again to install a newer package into the same lab. The lab's container is pe-lab (SPLUNK_LAB_NAME).
# Checked with Splunk Enterprise 10.6.2.5. Needs Docker and about 8 GB of disk for the image.
set -euo pipefail
cd "$(dirname "$0")/.."
: "${SPLUNK_PASSWORD:?set SPLUNK_PASSWORD, the lab admin password}"
: "${SPLUNK_USER_PASSWORD:?set SPLUNK_USER_PASSWORD, the password for the lab test user}"
NAME=${SPLUNK_LAB_NAME:-pe-lab}
IMAGE=${SPLUNK_IMAGE:-splunk/splunk:latest}
USER_NAME=${SPLUNK_TEST_USER:-peuser}
PKG=${1:-$(find splunk-app/dist -maxdepth 1 -name 'splunk_pipeline_explorer-*.tgz' | sort -V | tail -1)}
[ -f "$PKG" ] || { echo "no package: $PKG" >&2; exit 1; }

if ! docker ps -a --format '{{.Names}}' | grep -qx "$NAME"; then
  echo "Starting $IMAGE as $NAME"
  docker run -d --name "$NAME" --network host \
    -e SPLUNK_START_ARGS=--accept-license \
    -e SPLUNK_GENERAL_TERMS=--accept-sgt-current-at-splunk-com \
    -e SPLUNK_PASSWORD="$SPLUNK_PASSWORD" \
    "$IMAGE" >/dev/null
else
  docker start "$NAME" >/dev/null
fi

echo "Waiting for Splunk to be ready"
for _ in $(seq 1 120); do
  [ "$(docker inspect -f '{{.State.Health.Status}}' "$NAME" 2>/dev/null)" = healthy ] && break
  sleep 5
done
[ "$(docker inspect -f '{{.State.Health.Status}}' "$NAME")" = healthy ] || { echo "Splunk didn't become ready" >&2; exit 1; }

splunk() { docker exec -u splunk "$NAME" /opt/splunk/bin/splunk "$@"; }
echo "Installing $PKG"
docker cp "$PKG" "$NAME":/tmp/pipeline-explorer.tgz
docker exec -u root "$NAME" chown splunk:splunk /tmp/pipeline-explorer.tgz
splunk install app /tmp/pipeline-explorer.tgz -update 1 -auth "admin:$SPLUNK_PASSWORD"
if ! splunk list user -auth "admin:$SPLUNK_PASSWORD" | grep -q "^username:[[:space:]]*$USER_NAME\$"; then
  splunk add user "$USER_NAME" -password "$SPLUNK_USER_PASSWORD" -role user -auth "admin:$SPLUNK_PASSWORD"
fi
echo "Restarting Splunk"
splunk restart >/dev/null
# Splunk Web answers before the KV store is ready, and until it is, Splunk's own pages log 503s for their KV store
# requests (the home page's cards, recently viewed): wait for it.
echo "Waiting for the KV store"
for _ in $(seq 1 60); do
  splunk show kvstore-status -auth "admin:$SPLUNK_PASSWORD" 2>/dev/null | grep -m1 -E '^\s*status\s*:' | grep -q ready && break
  sleep 5
done
echo "$(splunk version | tail -1) is at http://127.0.0.1:8000 with the app installed: admin and $USER_NAME."
