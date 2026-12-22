# Deployment (AWS EC2)

Production runs on a single AWS EC2 instance in **ap-south-1 (Mumbai)**, behind Cloudflare.

```
Visitor → Cloudflare (proxy, SSL Full strict) → EC2 13.205.176.177 → Caddy :443 → Next.js container :3000
```

## Pipeline

Push to `main` runs **Build and deploy** (`.github/workflows/deploy.yml`):

1. **build**: lint, build the Docker image, smoke-test it, publish to `ghcr.io/sanji400h/mkwealth`.
2. **deploy-aws**: sign in to AWS with GitHub OIDC (role `mkwealth-github-deploy`), copy the image to ECR
   `mkwealth-web`, then send an SSM Run Command to the instance. The instance downloads
   `deploy/aws/{compose.yaml,Caddyfile,deploy.sh,check-site.sh}` at that commit and runs `deploy.sh`, which:
   - rebuilds `/opt/mkwealth/runtime.env` from Parameter Store `/mkwealth/prod/*` (values set to `__unset__` are skipped),
   - pulls the image and starts it, waiting for the Docker health check,
   - rolls back to the previous image if the new one is unhealthy.
3. The job finishes with a request to `AWS_PUBLIC_URL`.

After the deploy, `check-site.sh` checks the site from the server itself, because Cloudflare Bot Fight Mode
challenges GitHub's runners. The runner then only confirms that the public address reaches Cloudflare.

Pull requests build and smoke-test only. No SSH keys exist anywhere in this setup.

## AWS resources (tag `App=mkwealth-web`)

| Resource | Name / ID |
|---|---|
| EC2 instance | `i-0c53417a565a40c31` (t3.small, Ubuntu 24.04, 20 GB gp3, 2 GB swap) |
| Elastic IP | `13.205.176.177` |
| Security group | `mkwealth-web`: inbound 80/443 only |
| ECR repository | `mkwealth-web` (keeps the last 10 images) |
| Instance role | `mkwealth-ec2`: SSM agent, ECR read, read `/mkwealth/prod/*` |
| GitHub deploy role | `mkwealth-github-deploy`: ECR push, SSM SendCommand to tagged instances only |

GitHub repository variables: `AWS_REGION`, `AWS_DEPLOY_ROLE_ARN`, `AWS_INSTANCE_ID`, `AWS_PUBLIC_URL`.

## Secrets and settings

All runtime settings live in **Systems Manager → Parameter Store** (Mumbai) under `/mkwealth/prod/`,
as SecureString. Edit a value there, then redeploy (push to `main` or **Actions → Build and deploy → Run workflow**).

- Supabase values are copied from GitHub secrets by **Actions → Sync Supabase secrets to AWS**.
- `NEXT_PUBLIC_*` values are compiled into the browser bundle: set them as GitHub repository variables, not in Parameter Store.
- Multi-line values (the Google private key) can be pasted as-is; they are written as one line with `\n`.
- `TOOLS_ACCESS_SECRET`, `GUIDE_ACCESS_SECRET` and `SESSION_GRANT_SECRET` must each be at least 32 random
  characters (`openssl rand -base64 48`). They do not fall back to one another: a missing or short one switches
  that feature off. Strategy-session emails carry a review link signed for that one lead, never a secret.

## HTTPS and domain

Cloudflare DNS: `morgankaiser.com` and `www.morgankaiser.com` are proxied A records to the Elastic IP.
Caddy obtains Let's Encrypt certificates for those names (HTTP-01 through Cloudflare). The served names are
set in `/opt/mkwealth/.env` on the instance:

```
SITE_ADDRESS=www.morgankaiser.com, morgankaiser.com
```

`client.morgankaiser.com` (MK Investor Centre, repo `SANJI400H/mk-investor-centre`) is a second site in the same
Caddyfile. Its container joins the shared `edge` Docker network as `mk-investor-centre` and deploys from its own repo.

Keep Cloudflare **Always Use HTTPS off**: Caddy redirects HTTP to HTTPS itself, and Let's Encrypt HTTP-01
issuance and renewal need plain HTTP to reach the origin.

To add another host (for example `guide.`), add a site block, point its DNS at the Elastic IP, and redeploy.

## Operating the server

Open a shell with **Systems Manager → Session Manager** (no SSH). Then:

```bash
cd /opt/mkwealth
set -a; . ./image.env; set +a
docker compose --project-name mkwealth -f compose.yaml ps
docker compose --project-name mkwealth -f compose.yaml logs --tail 100 web
```

Roll back by re-running a previous image:

```bash
bash deploy.sh "$(sed -n 's/^APP_IMAGE=//p' image.previous.env)" ap-south-1
```

The health endpoint `GET /api/health/leads` needs the `x-healthcheck-token` header (`/mkwealth/prod/HEALTHCHECK_TOKEN`).
