#!/bin/sh
# Usage: tests/e2e/run.sh <OhMyTab checkout> [chrome|edge|firefox ...]
# Builds nothing: run `pnpm run build` in the checkout first.
set -e
repo=$(cd "$1" && pwd); shift
dir=$(cd "$(dirname "$0")" && pwd)
work=${E2E_WORK:-$(mktemp -d)}
export E2E_OUT=${E2E_OUT:-$work}
browsers=${*:-chrome edge firefox}
node "$dir/server.cjs" & server=$!
trap 'kill $server 2>/dev/null || true' EXIT
sleep 0.5
status=0
for browser in $browsers; do
  echo "== $browser"
  case $browser in
    chrome)  "$dir/prepare.sh" "$repo/dist_chrome" "$work/ext_chrome"
             rm -rf "$work/profile_chrome"
             node "$dir/chromium.cjs" "$work/ext_chrome" "$work/profile_chrome" ${CHROME_BIN:-} || status=1 ;;
    edge)    "$dir/prepare.sh" "$repo/dist_chrome" "$work/ext_chrome"
             rm -rf "$work/profile_edge"
             node "$dir/chromium.cjs" "$work/ext_chrome" "$work/profile_edge" "${EDGE_BIN:-/usr/bin/microsoft-edge}" || status=1 ;;
    firefox) "$dir/prepare.sh" "$repo/dist_firefox" "$work/ext_firefox" firefox
             node "$dir/firefox.cjs" "$work/ext_firefox" "${FIREFOX_BIN:?set FIREFOX_BIN to the firefox binary}" || status=1 ;;
    *) echo "unknown browser: $browser"; status=1 ;;
  esac
done
echo "screenshots: $E2E_OUT"
exit $status
