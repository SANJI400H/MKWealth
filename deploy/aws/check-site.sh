#!/usr/bin/env bash
# Runs on the EC2 host after deploy.sh. Usage: bash check-site.sh https://www.example.com
# Checks the site through this host's Caddy (real host name and certificate), because
# Cloudflare Bot Fight Mode challenges requests from GitHub's runners.
# On success, prints the sitemap page addresses, one per line, for the IndexNow step.
set -Eeuo pipefail

URL="${1:-}"
CONNECT_TO="${CONNECT_TO:-127.0.0.1}"
ATTEMPTS="${ATTEMPTS:-10}"
if [[ ! "$URL" =~ ^https://[a-z0-9.-]+$ ]]; then
  echo 'Usage: bash check-site.sh https://<host>' >&2
  exit 2
fi
host="${URL#https://}"

fetch() {
  curl --fail --silent --show-error --max-time 15 --resolve "$host:443:$CONNECT_TO" "$@"
}

for ((attempt = 1; attempt <= ATTEMPTS; attempt++)); do
  if fetch "$URL/" -o /dev/null; then
    # A sitemap problem only affects the search engine notice, not the release.
    fetch "$URL/sitemap.xml" | grep -oE '<loc>[^<]+</loc>' | sed -E 's#</?loc>##g' \
      || echo 'Could not read the sitemap.' >&2
    exit 0
  fi
  ((attempt == ATTEMPTS)) || sleep 6
done
echo "Site did not answer at $URL on this server." >&2
exit 1
