/**
 * Phase 8C.1 — deploy workflow and SHA guard regression tests (no production SSH).
 */

import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

const root = process.cwd()
const deployYml = fs.readFileSync(
	path.join(root, '.github', 'workflows', 'deploy.yml'),
	'utf8',
)
const verifyScript = path.join(root, 'scripts', 'verify-deploy-candidate.sh')

/**
 * Prefer native Git Bash on Windows; avoid broken WSL `bash` shims without /bin/bash.
 */
function resolveBash (): string | null {
	const candidates = [
		'C:\\Program Files\\Git\\bin\\bash.exe',
		'C:\\Program Files (x86)\\Git\\bin\\bash.exe',
		'/usr/bin/bash',
		'/bin/bash',
		'bash',
	]
	for (const candidate of candidates) {
		const probe = spawnSync(candidate, ['-lc', 'echo ok'], {
			encoding: 'utf8',
		})
		if (probe.status === 0 && (probe.stdout || '').includes('ok')) {
			return candidate
		}
	}
	return null
}

const bash = resolveBash()

/** Workflow body without comment lines — used to detect real trigger keys. */
function deployYmlWithoutComments (): string {
	return deployYml
		.split('\n')
		.filter((line) => !/^\s*#/.test(line))
		.join('\n')
}

describe('Phase 8C.1 controlled deploy guards', () => {
	it('deploy workflow has no automatic CI-completion or push triggers', () => {
		const body = deployYmlWithoutComments()
		expect(deployYml).toMatch(/workflow_dispatch/)
		expect(body).not.toMatch(/(^|\s)workflow_run(\s|:|$)/m)
		expect(body).not.toMatch(/^\s*push\s*:/m)
		expect(deployYml).toMatch(/production-deploy/)
		expect(deployYml).toMatch(/inputs:\s*\n\s*sha:/)
		expect(deployYml).toMatch(/verify-deploy-candidate\.sh/)
		expect(deployYml).toMatch(/checkout --force --detach/)
		expect(deployYml).toMatch(/is not a git work tree and is not empty/)
	})

	it('rejects non-full SHA inputs (fail closed)', () => {
		if (!bash) {
			expect(deployYml).toContain('40-character')
			return
		}
		const result = spawnSync(bash, [verifyScript, 'abc123'], {
			cwd: root,
			encoding: 'utf8',
			env: { ...process.env, VERIFY_SKIP_NETWORK: '1' },
		})
		expect(result.status).not.toBe(0)
		expect(result.stderr + result.stdout).toMatch(/40-character|full/i)
	})

	it('accepts a well-formed SHA when network checks are skipped', () => {
		const sha = 'a'.repeat(40)
		if (!bash) {
			expect(sha).toHaveLength(40)
			return
		}
		const result = spawnSync(bash, [verifyScript, sha], {
			cwd: root,
			encoding: 'utf8',
			env: { ...process.env, VERIFY_SKIP_NETWORK: '1' },
		})
		expect(result.status).toBe(0)
	})

	it('deploy-production and rollback scripts preserve rollback tag semantics', () => {
		const deploy = fs.readFileSync(
			path.join(root, 'scripts', 'deploy-production.sh'),
			'utf8',
		)
		const rollback = fs.readFileSync(
			path.join(root, 'scripts', 'rollback-production.sh'),
			'utf8',
		)
		expect(deploy).toContain('first-calc:rollback')
		expect(deploy).toContain('SKIP_IMAGE_PRUNE')
		expect(deploy).toContain('.deploy-state.json')
		expect(deploy).toContain('restore_previous_image')
		expect(rollback).toContain('first-calc:rollback')
		expect(rollback).toMatch(/cannot be identified/i)
	})

	it('Dockerfile bakes NEXT_PUBLIC_SITEWIDE_MINIMAL_ANALYTICS at build time', () => {
		const dockerfile = fs.readFileSync(
			path.join(root, 'Dockerfile'),
			'utf8',
		)
		const compose = fs.readFileSync(
			path.join(root, 'docker-compose.yml'),
			'utf8',
		)
		expect(dockerfile).toMatch(
			/ARG NEXT_PUBLIC_SITEWIDE_MINIMAL_ANALYTICS/,
		)
		expect(dockerfile).toMatch(
			/ENV NEXT_PUBLIC_SITEWIDE_MINIMAL_ANALYTICS=\$NEXT_PUBLIC_SITEWIDE_MINIMAL_ANALYTICS/,
		)
		expect(compose).toMatch(/NEXT_PUBLIC_SITEWIDE_MINIMAL_ANALYTICS/)
		expect(compose).toMatch(/args:/)
	})

	it('compose and rollback publish localhost-only host port 3003', () => {
		const compose = fs.readFileSync(
			path.join(root, 'docker-compose.yml'),
			'utf8',
		)
		const deploy = fs.readFileSync(
			path.join(root, 'scripts', 'deploy-production.sh'),
			'utf8',
		)
		const rollback = fs.readFileSync(
			path.join(root, 'scripts', 'rollback-production.sh'),
			'utf8',
		)
		expect(compose).toMatch(/['"]127\.0\.0\.1:3003:3000['"]/)
		expect(compose).not.toMatch(/^\s*-\s*['"]3003:3000['"]/m)
		expect(deploy).toContain('127.0.0.1:3003:3000')
		expect(rollback).toContain('127.0.0.1:3003:3000')
		// Legacy images without HEALTHCHECK remain acceptable on rollback.
		expect(deploy).toMatch(/running:healthy\|running:none/)
		expect(rollback).toMatch(/running:healthy\|running:none/)
	})
})
