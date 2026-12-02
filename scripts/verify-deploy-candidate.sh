#!/usr/bin/env bash
# Verify a production deploy candidate before any server mutation.
# Fail closed: missing tools, bad SHA, non-main ancestry, or unsuccessful CI
# all exit non-zero.
#
# Usage:
#   scripts/verify-deploy-candidate.sh <full-40-char-sha>
#
# Environment:
#   GITHUB_REPOSITORY  owner/repo (default: alex1c/first-calc)
#   GITHUB_TOKEN / GH_TOKEN  required for CI status lookup (fail closed if absent)
#   VERIFY_SKIP_NETWORK=1  (test only) skip remote fetch/API; still validate format

set -Eeuo pipefail

readonly FULL_SHA_RE='^[0-9a-f]{40}$'
readonly REPO="${GITHUB_REPOSITORY:-alex1c/first-calc}"
readonly CI_WORKFLOW_NAME="${CI_WORKFLOW_NAME:-CI}"

die () {
	echo "ERROR: $*" >&2
	exit 1
}

require_full_sha () {
	local sha="${1:-}"
	[[ "${sha}" =~ ${FULL_SHA_RE} ]] || die "SHA must be a full 40-character lowercase hex commit id (got: '${sha}')"
}

# Return 0 when sha is reachable from refs/heads/main (or origin/main).
assert_on_main_history () {
	local sha="$1"
	if git rev-parse --verify --quiet "${sha}^{commit}" >/dev/null; then
		:
	else
		die "Commit ${sha} is not present in the local repository"
	fi

	local main_ref=""
	if git rev-parse --verify --quiet origin/main >/dev/null; then
		main_ref="origin/main"
	elif git rev-parse --verify --quiet main >/dev/null; then
		main_ref="main"
	else
		die "Neither origin/main nor main is available to verify ancestry"
	fi

	if ! git merge-base --is-ancestor "${sha}" "${main_ref}"; then
		die "Commit ${sha} is not an ancestor of ${main_ref} (refusing off-main deploy)"
	fi
}

# Fail closed unless a successful CI workflow run exists for this exact SHA.
assert_ci_success_for_sha () {
	local sha="$1"
	local token="${GH_TOKEN:-${GITHUB_TOKEN:-}}"
	command -v gh >/dev/null 2>&1 || die "gh CLI is required to verify CI status"
	[[ -n "${token}" ]] || die "GH_TOKEN or GITHUB_TOKEN is required to verify CI (fail closed)"

	# Exact head SHA match; require conclusion=success and name=CI.
	local json
	json="$(
		GH_TOKEN="${token}" gh api \
			"repos/${REPO}/actions/runs?head_sha=${sha}&per_page=20" \
			--jq '.workflow_runs'
	)" || die "Unable to query Actions runs for ${sha}"

	local ok
	ok="$(
		printf '%s' "${json}" | jq -r --arg name "${CI_WORKFLOW_NAME}" '
			map(select(.name == $name and .conclusion == "success" and .status == "completed"))
			| length
		'
	)" || die "Unable to parse Actions runs for ${sha}"

	[[ "${ok}" != "0" ]] || die "No successful '${CI_WORKFLOW_NAME}' run found for ${sha} (fail closed)"
	echo "Verified successful CI workflow '${CI_WORKFLOW_NAME}' for ${sha}"
}

main () {
	local sha="${1:-}"
	[[ -n "${sha}" ]] || die "Usage: $0 <full-40-char-sha>"
	# Normalize to lowercase for the hex regex.
	sha="$(printf '%s' "${sha}" | tr 'A-F' 'a-f')"
	require_full_sha "${sha}"

	if [[ "${VERIFY_SKIP_NETWORK:-}" == "1" ]]; then
		echo "VERIFY_SKIP_NETWORK=1 — format ok; skipping ancestry/CI network checks"
		exit 0
	fi

	if git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
		git fetch --quiet origin main 2>/dev/null || true
		assert_on_main_history "${sha}"
	else
		die "Must run inside a git work tree to verify main ancestry"
	fi

	assert_ci_success_for_sha "${sha}"
	echo "Deploy candidate ${sha} accepted"
}

main "$@"
