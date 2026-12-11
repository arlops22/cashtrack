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

# ---------- Smoke tests ----------
# Usage: expect_status <expected_code> <description> <curl args...>
# Retries a few times because the app may take a moment to answer after a deploy.
expect_status() {
    local expected="$1" description="$2"
    shift 2

    local actual attempt
    for attempt in 1 2 3 4 5; do
        actual="$(curl -s -o /dev/null -w '%{http_code}' --max-time 20 "$@")" || true
        if [ "$actual" = "$expected" ]; then
            echo "OK: $description -> HTTP $actual"
            return 0
        fi
        echo "Attempt $attempt: $description -> HTTP $actual (expected $expected), retrying..."
        sleep 5
    done

    fail "Smoke test failed: $description (expected HTTP $expected, got $actual)"
}

# ---------- Backend ----------
deploy_backend() {
    local label
    label="$(git rev-parse --short HEAD)-$(date +%Y%m%d-%H%M%S)"

    log "Deploying backend to Elastic Beanstalk ($EB_ENV, version $label)"
    (cd "$ROOT_DIR/backend" && eb deploy "$EB_ENV" --label "$label")

    log "Checking environment state"
    local version health
    read -r version health < <(aws elasticbeanstalk describe-environments \
        --environment-names "$EB_ENV" \
        --query 'Environments[0].[VersionLabel,Health]' --output text)

    [ "$version" = "$label" ] \
        || fail "Environment is running version '$version', expected '$label'."
    echo "OK: environment is running version $version (health: $health)"

    log "Smoke testing API"
    expect_status 200 "GET /health-check" "$API_URL/health-check"
    expect_status 401 "POST /auth/sign-in with unknown user (reaches the database)" \
        -X POST "$API_URL/auth/sign-in" \
        -H 'Content-Type: application/json' \
        -d '{"email":"smoke-test@example.com","password":"invalid"}'
}

# ---------- Frontend ----------
deploy_frontend() {
    cd "$ROOT_DIR/frontend"

    log "Installing frontend dependencies (npm ci)"
    npm ci

    log "Building frontend (VITE_API_URL=$API_URL)"
    VITE_API_URL="$API_URL" npm run build

    # The API URL is embedded at build time: make sure it is really there.
    grep -lq "${API_URL#https://}" dist/assets/*.js \
        || fail "API URL was not found in the build output."

    # The JS bundle referenced by this build (its name contains a content hash).
    local bundle
    bundle="$(grep -o 'assets/index-[^"]*\.js' dist/index.html | head -n 1)"
    [ -n "$bundle" ] || fail "Could not find the JS bundle in dist/index.html."
    echo "OK: build references $bundle"

    # Order matters: hashed assets first, index.html last,
    # so the site is never pointing to files that are not uploaded yet.
    log "Uploading hashed assets (cached for 1 year)"
    aws s3 sync dist/assets "s3://$WEB_BUCKET/assets" \
        --size-only \
        --cache-control "public,max-age=31536000,immutable"

    log "Uploading index.html and other files (no-cache)"
    aws s3 sync dist "s3://$WEB_BUCKET" \
        --exclude "assets/*" \
        --cache-control "no-cache"

    cd "$ROOT_DIR"

    log "Smoke testing web"
    expect_status 200 "GET / (index.html)" "$WEB_URL/"
    expect_status 200 "GET /dashboard (SPA fallback)" "$WEB_URL/dashboard"

    # The site must be serving the bundle we just built (the new version is live).
    curl -s --max-time 20 "$WEB_URL/" | grep -q "$bundle" \
        || fail "The live site is not serving $bundle yet."
    echo "OK: live site serves $bundle"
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

    case "$target" in
        backend)  deploy_backend ;;
        frontend) deploy_frontend ;;
        all)      deploy_backend
                  deploy_frontend ;;
    esac

    log "Deploy finished successfully"
}

main "$@"
