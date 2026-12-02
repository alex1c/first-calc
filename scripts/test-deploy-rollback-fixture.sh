#!/usr/bin/env bash
# Disposable local fixture: rollback fail-closed + workflow trigger guards.
# Does not touch production. Uses a fake docker shim on PATH.
set -Eeuo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d "${TMPDIR:-/tmp}/first-calc-deploy-fixture.XXXXXX")"
cleanup () { rm -rf "${TMP}"; }
trap cleanup EXIT

mkdir -p "${TMP}/bin" "${TMP}/state"
FAKE_DOCKER="${TMP}/bin/docker"
export PATH="${TMP}/bin:${PATH}"
export DEPLOY_STATE_FILE="${TMP}/state/.deploy-state.json"
export SKIP_IMAGE_PRUNE=1
export DEPLOY_SHA="aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
export ALLOW_ROLLBACK_IMAGE="${TMP}/allow-rollback-image"

# Fake docker: image inspect fails until ALLOW_ROLLBACK_IMAGE exists.
cat > "${FAKE_DOCKER}" <<EOF
#!/usr/bin/env bash
set -euo pipefail
LOG="${TMP}/fake-docker.log"
echo "\$*" >> "\${LOG}"
if [[ "\${1:-}" == "compose" ]]; then
  if [[ "\${2:-}" == "version" ]]; then
    echo "Docker Compose version v2.fixture"
    exit 0
  fi
  exit 0
fi
cmd="\${1:-}"; shift || true
case "\$cmd" in
  container)
    [[ "\${1:-}" == "inspect" ]] && exit 1
    ;;
  inspect)
    if [[ "\$*" == *'{{.Image}}'* ]]; then echo "sha256:previousimage0001"; exit 0; fi
    if [[ "\$*" == *'State.Status'* ]]; then echo "running"; exit 0; fi
    if [[ "\$*" == *'Health'* ]]; then echo "healthy"; exit 0; fi
    exit 0
    ;;
  image)
    if [[ "\${1:-}" == "inspect" ]]; then
      if [[ -f "${ALLOW_ROLLBACK_IMAGE}" ]]; then
        exit 0
      fi
      echo "Error: No such image: first-calc:rollback" >&2
      exit 1
    fi
    if [[ "\${1:-}" == "prune" ]]; then
      # Prove prune is not required for rollback retention in controlled deploy.
      echo "pruned"
      exit 0
    fi
    exit 0
    ;;
  tag|ps|logs|rm|run)
    exit 0
    ;;
esac
exit 0
EOF
chmod +x "${FAKE_DOCKER}"

# 1) Missing rollback tag → fail closed
if bash "${ROOT}/scripts/rollback-production.sh" >"${TMP}/out.txt" 2>"${TMP}/err.txt"; then
  echo "ERROR: expected rollback to fail without image" >&2
  exit 1
fi
grep -qi 'not found\|cannot be identified' "${TMP}/err.txt"

# 2) With image present, manual rollback reaches healthy
touch "${ALLOW_ROLLBACK_IMAGE}"
bash "${ROOT}/scripts/rollback-production.sh" >"${TMP}/out2.txt" 2>"${TMP}/err2.txt"
grep -qi 'Manual rollback healthy' "${TMP}/out2.txt"

# 3) Controlled deploy script retains rollback semantics (static contract)
grep -q 'first-calc:rollback' "${ROOT}/scripts/deploy-production.sh"
grep -q 'SKIP_IMAGE_PRUNE' "${ROOT}/scripts/deploy-production.sh"
grep -q 'restore_previous_image' "${ROOT}/scripts/deploy-production.sh"
grep -q '127.0.0.1:3003:3000' "${ROOT}/docker-compose.yml"
grep -q '127.0.0.1:3003:3000' "${ROOT}/scripts/deploy-production.sh"
grep -q '127.0.0.1:3003:3000' "${ROOT}/scripts/rollback-production.sh"
grep -q 'checkout --force --detach' "${ROOT}/.github/workflows/deploy.yml"

# 4) Workflow has dispatch-only triggers (comment lines ignored)
grep -q 'workflow_dispatch' "${ROOT}/.github/workflows/deploy.yml"
if grep -v '^\s*#' "${ROOT}/.github/workflows/deploy.yml" | grep -Eq '(^|[[:space:]])workflow_run([[:space:]]|:|$)'; then
  echo "ERROR: deploy.yml still contains a workflow_run trigger" >&2
  exit 1
fi
if grep -v '^\s*#' "${ROOT}/.github/workflows/deploy.yml" | grep -Eq '^\s*push\s*:'; then
  echo "ERROR: deploy.yml still contains a push trigger" >&2
  exit 1
fi

# 5) Verify script rejects short SHA (format fail-closed)
if VERIFY_SKIP_NETWORK=1 bash "${ROOT}/scripts/verify-deploy-candidate.sh" abc123 >"${TMP}/v.out" 2>"${TMP}/v.err"; then
  echo "ERROR: expected short SHA rejection" >&2
  exit 1
fi
grep -qi '40-character\|full' "${TMP}/v.err"

# 6) Verify script accepts format-only under VERIFY_SKIP_NETWORK
VERIFY_SKIP_NETWORK=1 bash "${ROOT}/scripts/verify-deploy-candidate.sh" "${DEPLOY_SHA}" >"${TMP}/v2.out" 2>"${TMP}/v2.err"

echo "Fixture OK: rollback fail-closed + restore + workflow/SHA guards"
