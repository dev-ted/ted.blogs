#!/usr/bin/env bash
# Sets the secret env vars on both Vercel projects (production + preview), as "sensitive".
# Generates the app's own shared secrets; asks for the Cloudinary and Resend keys (input hidden).
# Re-running replaces the values (and rotates the generated ones; log in to the CMS again after).
# Usage: bash scripts/vercel-secrets.sh
set -euo pipefail

SCOPE=devteds-projects
CMS=ted-blogs-cms
WEB=ted-blogs-web

umask 077
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

put() { # project key value
  python3 -c 'import json,sys; print(json.dumps({"key":sys.argv[1],"value":sys.argv[2],"type":"sensitive","target":["production","preview"]}))' "$2" "$3" > "$tmp/body.json"
  if vercel api "/v10/projects/$1/env?upsert=true" --scope "$SCOPE" -X POST --input "$tmp/body.json" --raw >/dev/null 2>"$tmp/err"; then
    echo "  ✓ $1  $2"
  else
    echo "  ✗ $1  $2: $(grep -v claude-code-hint "$tmp/err" | head -1)"; exit 1
  fi
}

ask() { # prompt -> value (hidden)
  local v; read -rsp "$1: " v; echo >&2; [ -n "$v" ] || { echo "Empty value, stopping." >&2; exit 1; }; printf '%s' "$v"
}

CLOUDINARY_API_KEY=$(ask "Cloudinary API key (Settings → API Keys)")
CLOUDINARY_API_SECRET=$(ask "Cloudinary API secret")
RESEND_API_KEY=$(ask "Resend API key (re_…)")

PAYLOAD_SECRET=$(openssl rand -hex 32)
PREVIEW_SECRET=$(openssl rand -hex 32)
REVALIDATE_SECRET=$(openssl rand -hex 32)
PAYLOAD_API_KEY=$(openssl rand -hex 32)

echo "Setting secrets…"
put $CMS PAYLOAD_SECRET "$PAYLOAD_SECRET"
put $CMS PAYLOAD_API_KEY "$PAYLOAD_API_KEY"
put $CMS PREVIEW_SECRET "$PREVIEW_SECRET"
put $CMS REVALIDATE_SECRET "$REVALIDATE_SECRET"
put $CMS CLOUDINARY_API_KEY "$CLOUDINARY_API_KEY"
put $CMS CLOUDINARY_API_SECRET "$CLOUDINARY_API_SECRET"
put $CMS RESEND_API_KEY "$RESEND_API_KEY"

put $WEB PAYLOAD_API_KEY "$PAYLOAD_API_KEY"
put $WEB PREVIEW_SECRET "$PREVIEW_SECRET"
put $WEB REVALIDATE_SECRET "$REVALIDATE_SECRET"
put $WEB RESEND_API_KEY "$RESEND_API_KEY"

echo "Done. Push to main (or redeploy both projects) to pick them up."
