#!/usr/bin/env bash
# CashTrack deploy to AWS.
# Usage: ./scripts/deploy.sh [backend|frontend|all]
set -euo pipefail

# ---------- Configuration ----------
export AWS_PROFILE="cashtrack"
EB_ENV="cashtrack-prod"
API_URL="https://d3d5vtae66i5l3.cloudfront.net"
WEB_URL="https://d2jf8hx21rz99s.cloudfront.net"
WEB_BUCKET="cashtrack-frontend-slops26"

ROOT_DIR="$(git rev-parse --show-toplevel)"

# ---------- Helpers ----------
log()  { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }
fail() { printf '\n\033[1;31mERROR: %s\033[0m\n' "$*" >&2; exit 1; }

# ---------- Pre-deploy checks ----------
preflight() {
    log "Running pre-deploy checks"

    [ "$(git branch --show-current)" = "main" ] \
        || fail "You are not on the main branch."

    [ -z "$(git status --porcelain)" ] \
        || fail "There are uncommitted changes (see git status)."

    git fetch --quiet origin main
    [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] \
        || fail "Local main differs from origin/main. Push (or pull) first."

    aws sts get-caller-identity >/dev/null 2>&1 \
        || fail "AWS session expired. Run: aws login --profile $AWS_PROFILE"

    echo "OK: on main, clean tree, in sync with GitHub, AWS session active (commit $(git rev-parse --short HEAD))"
}

# ---------- Entry point ----------
main() {
    local target="${1:-}"
    case "$target" in
        backend|frontend|all) ;;
        *) echo "Usage: $0 [backend|frontend|all]"; exit 1 ;;
    esac

    cd "$ROOT_DIR"
    preflight
    echo "(deploy of '$target' will be implemented in the next steps)"
}

main "$@"
