#!/usr/bin/env bash
# Builds the checked-out commit on the server and switches to it.
# If the new version does not answer, the previous one is put back.
set -euo pipefail

APP=/var/www/overtoken
SHARED=/var/www/overtoken-shared
RELEASES=/var/www/overtoken-releases

cd "$APP"
set -a
. "$SHARED/.env"
set +a

# Low priority: other sites share this machine.
nice -n 10 npm ci --no-audit --no-fund
nice -n 10 npm run build

release="$RELEASES/$(git rev-parse --short HEAD)-$(date +%s)"
mkdir -p "$release"
cp -r .next/standalone/. "$release/"
mkdir -p "$release/.next"
cp -r .next/static "$release/.next/static"
if [ -d public ]; then cp -r public "$release/public"; fi

previous="$(readlink "$RELEASES/current" || true)"

switch_to() {
  ln -sfn "$1" "$RELEASES/current"
  sudo systemctl restart overtoken
}

switch_to "$release"
if ! curl --silent --fail --output /dev/null --retry 15 --retry-delay 1 --retry-all-errors "http://127.0.0.1:$PORT/"; then
  echo "The new version does not answer." >&2
  if [ -n "$previous" ]; then
    switch_to "$previous"
    echo "Went back to $previous" >&2
  fi
  exit 1
fi

# Keep the three newest releases.
ls -1dt "$RELEASES"/*-*/ | tail -n +4 | xargs -r rm -rf
echo "Live: $release"
