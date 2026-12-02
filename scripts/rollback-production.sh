#!/usr/bin/env bash
# Explicit manual rollback to the preserved local Docker image tag.
# Usage: scripts/rollback-production.sh
# Requires: first-calc:rollback image created by a prior deploy-production.sh run.

set -Eeuo pipefail

readonly CONTAINER_NAME="first-calc"
readonly ROLLBACK_IMAGE_TAG="first-calc:rollback"
# Keep publish binding aligned with docker-compose.yml (loopback only).
readonly PUBLISH_PORT="127.0.0.1:3003:3000"
readonly STATE_FILE="${DEPLOY_STATE_FILE:-.deploy-state.json}"
readonly WAIT_TIMEOUT_SECONDS=90
readonly POLL_INTERVAL_SECONDS=3

die () {
	echo "ERROR: $*" >&2
	exit 1
}

if ! docker image inspect "${ROLLBACK_IMAGE_TAG}" >/dev/null 2>&1; then
	die "Rollback image ${ROLLBACK_IMAGE_TAG} not found. Previous version cannot be identified from a protected tag. Inspect '${STATE_FILE}' and 'docker images' manually before proceeding."
fi

echo "Stopping current container (if any)..."
docker rm -f "${CONTAINER_NAME}" 2>/dev/null || true

echo "Starting ${ROLLBACK_IMAGE_TAG} as ${CONTAINER_NAME}..."
# Compatible with legacy images that have no HEALTHCHECK (health=none).
docker run -d \
	--name "${CONTAINER_NAME}" \
	--restart unless-stopped \
	-p "${PUBLISH_PORT}" \
	-e NODE_ENV=production \
	-e NEXT_TELEMETRY_DISABLED=1 \
	-e NEXT_PUBLIC_DATA_SOURCE=local \
	-e "NEXT_PUBLIC_BASE_URL=${NEXT_PUBLIC_BASE_URL:-https://first-calc.com}" \
	-e "NEXT_PUBLIC_ENV=${NEXT_PUBLIC_ENV:-production}" \
	"${ROLLBACK_IMAGE_TAG}"

deadline=$((SECONDS + WAIT_TIMEOUT_SECONDS))
while (( SECONDS < deadline )); do
	state="$(docker inspect --format '{{.State.Status}}' "${CONTAINER_NAME}" 2>/dev/null || echo missing)"
	health="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}' "${CONTAINER_NAME}" 2>/dev/null || echo missing)"
	case "${state}:${health}" in
		running:healthy|running:none)
			echo "Manual rollback healthy (state=${state}, health=${health})."
			if [[ -f "${STATE_FILE}" ]]; then
				# Record rollback event without inventing a SHA.
				tmp="$(mktemp)"
				jq --arg ts "$(date -u +%Y-%m-%dT%H:%M:%SZ)" \
					'.status = "manual_rollback" | .updatedAt = $ts' \
					"${STATE_FILE}" > "${tmp}" && mv "${tmp}" "${STATE_FILE}"
			fi
			docker ps --filter "name=^/${CONTAINER_NAME}$"
			exit 0
			;;
		exited:*|dead:*|removing:*|missing:*)
			die "Rollback container entered state '${state}' (health: '${health}')"
			;;
		running:unhealthy)
			die "Rollback container reported unhealthy"
			;;
	esac
	sleep "${POLL_INTERVAL_SECONDS}"
done

die "Timed out waiting for rollback container health"
