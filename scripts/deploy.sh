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
        frontend) echo "(frontend deploy will be implemented in the next step)" ;;
        all)      deploy_backend
                  echo "(frontend deploy will be implemented in the next step)" ;;
    esac

    log "Deploy finished successfully"
}

main "$@"
