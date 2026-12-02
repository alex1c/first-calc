#!/usr/bin/env bash
#
# Production Docker deploy with immutable SHA recording and local-image rollback.
# Does not talk to a remote registry — tags the previously running image locally.
#
# Environment:
#   DEPLOY_SHA   full 40-char git SHA being deployed (required for production)
#   DEPLOY_STATE_FILE  path for deploy state JSON (default: .deploy-state.json)
#   SKIP_IMAGE_PRUNE=1  keep dangling images (default when rollback tag exists)
#
# Manual rollback: scripts/rollback-production.sh

set -Eeuo pipefail

readonly CONTAINER_NAME="first-calc"
readonly ROLLBACK_IMAGE_TAG="first-calc:rollback"
# Must match docker-compose.yml publish binding (localhost-only on the host).
readonly PUBLISH_PORT="127.0.0.1:3003:3000"
readonly WAIT_TIMEOUT_SECONDS=90
readonly POLL_INTERVAL_SECONDS=3
readonly STATE_FILE="${DEPLOY_STATE_FILE:-.deploy-state.json}"

if docker compose version >/dev/null 2>&1; then
	COMPOSE=(docker compose --project-name first-calc)
elif command -v docker-compose >/dev/null 2>&1 && docker-compose version >/dev/null 2>&1; then
	COMPOSE=(docker-compose -p first-calc)
else
	echo "ERROR: Docker Compose v2 or docker-compose v1 is required." >&2
	exit 1
fi

diagnostics() {
	echo "Container diagnostics:"
	docker ps -a --filter "name=^/${CONTAINER_NAME}$" || true
	docker inspect "${CONTAINER_NAME}" || true
	docker logs --tail 100 "${CONTAINER_NAME}" || true
	"${COMPOSE[@]}" ps -a || true
	"${COMPOSE[@]}" logs --tail 100 || true
}

write_state () {
	local sha="$1"
	local image_id="$2"
	local status="$3"
	local previous_image="${4:-}"
	cat > "${STATE_FILE}" <<EOF
{
  "deployedSha": "${sha}",
  "imageId": "${image_id}",
  "previousImageId": "${previous_image}",
  "rollbackTag": "${ROLLBACK_IMAGE_TAG}",
  "status": "${status}",
  "updatedAt": "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
}
EOF
}

# Preserve the currently running image under a stable local rollback tag.
preserve_previous_image () {
	if ! docker container inspect "${CONTAINER_NAME}" >/dev/null 2>&1; then
		echo "No running ${CONTAINER_NAME} container — nothing to preserve for rollback."
		PREVIOUS_IMAGE_ID=""
		return 0
	fi
	PREVIOUS_IMAGE_ID="$(docker inspect --format '{{.Image}}' "${CONTAINER_NAME}")"
	docker tag "${PREVIOUS_IMAGE_ID}" "${ROLLBACK_IMAGE_TAG}"
	echo "Preserved previous image ${PREVIOUS_IMAGE_ID} as ${ROLLBACK_IMAGE_TAG}"
}

restore_previous_image () {
	if ! docker image inspect "${ROLLBACK_IMAGE_TAG}" >/dev/null 2>&1; then
		echo "ERROR: Rollback image ${ROLLBACK_IMAGE_TAG} is missing; cannot auto-restore." >&2
		diagnostics
		return 1
	fi
	echo "Restoring previous working image from ${ROLLBACK_IMAGE_TAG}..."
	"${COMPOSE[@]}" down --remove-orphans || true
	if docker container inspect "${CONTAINER_NAME}" >/dev/null 2>&1; then
		docker rm -f "${CONTAINER_NAME}" || true
	fi
	# Run the preserved image with the same published port mapping as compose.
	# Legacy images (e.g. first-calc:pre-shift-work-backup retagged as rollback)
	# may lack a HEALTHCHECK; wait_healthy treats running:none as acceptable.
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
}

wait_healthy () {
	local deadline=$((SECONDS + WAIT_TIMEOUT_SECONDS))
	while (( SECONDS < deadline )); do
		local state health
		state="$(docker inspect --format '{{.State.Status}}' "${CONTAINER_NAME}" 2>/dev/null || echo missing)"
		health="$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}' "${CONTAINER_NAME}" 2>/dev/null || echo missing)"
		case "${state}:${health}" in
			running:healthy|running:none)
				# running:none = legacy image without HEALTHCHECK (still acceptable).
				echo "Healthy: ${CONTAINER_NAME} (state=${state}, health=${health})"
				return 0
				;;
			exited:*|dead:*|removing:*|missing:*)
				echo "ERROR: Container entered state '${state}' (health: '${health}')." >&2
				return 1
				;;
			running:unhealthy)
				echo "ERROR: Container healthcheck reported unhealthy." >&2
				return 1
				;;
		esac
		sleep "${POLL_INTERVAL_SECONDS}"
	done
	echo "ERROR: Timed out waiting for a healthy container." >&2
	return 1
}

DEPLOY_SHA="${DEPLOY_SHA:-}"
if [[ -z "${DEPLOY_SHA}" ]]; then
	# Allow local/dev use, but record unknown explicitly.
	DEPLOY_SHA="$(git rev-parse HEAD 2>/dev/null || echo unknown)"
	echo "WARNING: DEPLOY_SHA unset; recording '${DEPLOY_SHA}'."
fi

PREVIOUS_IMAGE_ID=""
preserve_previous_image

echo "Building the new image while the rollback tag remains available..."
"${COMPOSE[@]}" build --no-cache

echo "Replacing the existing first-calc container..."
if ! "${COMPOSE[@]}" down --remove-orphans; then
	echo "WARNING: Compose could not remove the previous project; continuing with the exact container-name safeguard." >&2
fi

if docker container inspect "${CONTAINER_NAME}" >/dev/null 2>&1; then
	docker rm -f "${CONTAINER_NAME}"
fi

if ! "${COMPOSE[@]}" up -d --no-build; then
	echo "ERROR: Failed to start the new container — attempting rollback." >&2
	diagnostics
	if restore_previous_image && wait_healthy; then
		write_state "${DEPLOY_SHA}" "$(docker inspect --format '{{.Image}}' "${CONTAINER_NAME}")" "rolled_back_after_start_failure" "${PREVIOUS_IMAGE_ID}"
		echo "Rollback restore succeeded after start failure."
		exit 1
	fi
	write_state "${DEPLOY_SHA}" "" "failed_no_rollback" "${PREVIOUS_IMAGE_ID}"
	exit 1
fi

echo "Waiting up to ${WAIT_TIMEOUT_SECONDS}s for the application healthcheck..."
if ! wait_healthy; then
	diagnostics
	if restore_previous_image && wait_healthy; then
		write_state "${DEPLOY_SHA}" "$(docker inspect --format '{{.Image}}' "${CONTAINER_NAME}")" "rolled_back_after_health_failure" "${PREVIOUS_IMAGE_ID}"
		echo "Rollback restore succeeded after health failure."
		exit 1
	fi
	write_state "${DEPLOY_SHA}" "" "failed_health_no_rollback" "${PREVIOUS_IMAGE_ID}"
	exit 1
fi

NEW_IMAGE_ID="$(docker inspect --format '{{.Image}}' "${CONTAINER_NAME}")"
write_state "${DEPLOY_SHA}" "${NEW_IMAGE_ID}" "healthy" "${PREVIOUS_IMAGE_ID}"

echo "Deployment successful: ${CONTAINER_NAME} is healthy (sha=${DEPLOY_SHA})."
docker ps --filter "name=^/${CONTAINER_NAME}$"
docker logs --tail 20 "${CONTAINER_NAME}"

# Never prune the rollback tag. Optional dangling prune only when explicitly allowed.
if [[ "${SKIP_IMAGE_PRUNE:-1}" != "1" ]]; then
	docker image prune -f --filter "label!=first-calc.keep=rollback" || true
else
	echo "Skipping image prune to retain rollback artifacts (SKIP_IMAGE_PRUNE=1)."
fi

exit 0
