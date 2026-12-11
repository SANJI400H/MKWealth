#!/usr/bin/env bash
# Runs on the EC2 host (as root, via AWS SSM Run Command) from /opt/mkwealth.
# Usage: bash deploy.sh <account>.dkr.ecr.<region>.amazonaws.com/<repo>@sha256:<digest> [region]
set -Eeuo pipefail
umask 077

IMAGE="${1:-}"
REGION="${2:-ap-south-1}"
PARAM_PATH="${PARAM_PATH:-/mkwealth/prod/}"

if [[ ! "$IMAGE" =~ ^[0-9]{12}\.dkr\.ecr\.[a-z0-9-]+\.amazonaws\.com/[a-z0-9._/-]+@sha256:[a-f0-9]{64}$ ]]; then
  echo 'Usage: bash deploy.sh <account>.dkr.ecr.<region>.amazonaws.com/<repo>@sha256:<digest> [region]' >&2
  exit 2
fi

cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
export PATH="$PATH:/snap/bin:/usr/local/bin"

# 1. Registry login with the instance role.
aws ecr get-login-password --region "$REGION" \
  | docker login --username AWS --password-stdin "${IMAGE%%/*}" >/dev/null

# 2. Build runtime.env from Parameter Store. Values left as "__unset__" are skipped.
# Piped, not redirected: the snap-packaged AWS CLI writes nothing to a redirected file.
read -r -d '' WRITE_ENV <<'PY' || true
import json, sys
params = json.load(sys.stdin)["Parameters"]
if not params:
    sys.exit("No parameters found under the Parameter Store path.")
lines = []
for p in sorted(params, key=lambda item: item["Name"]):
    key = p["Name"].rsplit("/", 1)[1]
    value = p["Value"]
    if value == "__unset__":
        continue
    # One line per value; the app turns literal \n back into newlines (private keys).
    value = value.replace("\r", "").replace("\n", "\\n")
    if "'" not in value:
        lines.append(f"{key}='{value}'")  # single quotes: no Compose interpolation
    else:
        escaped = value.replace("\\", "\\\\").replace('"', '\\"').replace("$", "$$")
        lines.append(f'{key}="{escaped}"')
with open("runtime.env.new", "w") as fh:
    fh.write("\n".join(lines) + "\n")
PY
trap 'rm -f -- runtime.env.new' EXIT
aws ssm get-parameters-by-path --region "$REGION" --path "$PARAM_PATH" \
  --with-decryption --output json | python3 -c "$WRITE_ENV"
mv -- runtime.env.new runtime.env
chmod 600 runtime.env

compose() {
  docker compose --project-name mkwealth -f compose.yaml "$@"
}

previous=""
if [[ -f image.env ]]; then
  previous="$(sed -n 's/^APP_IMAGE=//p' image.env)"
fi

# 3. Start the new release. Keep it only if every container passes its health check.
export APP_IMAGE="$IMAGE"
docker network inspect edge >/dev/null 2>&1 || docker network create edge >/dev/null
compose config --quiet
compose pull --quiet
if compose up -d --remove-orphans --wait --wait-timeout 180; then
  [[ -n "$previous" ]] && printf 'APP_IMAGE=%s\n' "$previous" > image.previous.env
  printf 'APP_IMAGE=%s\n' "$IMAGE" > image.env
  # The Caddyfile is bind-mounted as a single file and replaced on every deploy, so a running
  # Caddy keeps the old copy. Recreate Caddy when the file's content changes.
  caddy_sum="$(sha256sum Caddyfile | cut -d' ' -f1)"
  if [[ "$(cat .caddyfile.sha256 2>/dev/null || true)" != "$caddy_sum" ]]; then
    # Never swap in a Caddyfile that Caddy can't parse: that would take every site on this host down.
    if ! docker run --rm -v "$PWD/Caddyfile:/etc/caddy/Caddyfile:ro" caddy:2-alpine \
        caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null 2>&1; then
      echo 'New Caddyfile failed validation; keeping the running Caddy config.' >&2
      exit 1
    fi
    compose up -d --force-recreate --no-deps caddy
    printf '%s\n' "$caddy_sum" > .caddyfile.sha256
    echo 'Caddy recreated with the new Caddyfile.'
  fi
  docker image prune -f >/dev/null || true
  printf 'Healthy deployment: %s\n' "$IMAGE"
  exit 0
fi

echo "Deployment failed health check: $IMAGE" >&2
compose logs --tail 80 web >&2 || true
if [[ -n "$previous" ]]; then
  echo "Rolling back to $previous" >&2
  APP_IMAGE="$previous" compose up -d --remove-orphans --wait --wait-timeout 180 || true
fi
exit 1
