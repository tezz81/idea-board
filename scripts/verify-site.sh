#!/usr/bin/env bash
# Confirms that a web address is serving exactly the page we just built.
set -euo pipefail
url="$1"
for _ in $(seq 40); do
  if curl -fsS --max-time 10 "$url" 2>/dev/null | cmp -s - dist/index.html; then
    echo "Confirmed: $url is serving this build."
    exit 0
  fi
  sleep 3
done
echo "FAIL: $url is not serving this build."
exit 1
