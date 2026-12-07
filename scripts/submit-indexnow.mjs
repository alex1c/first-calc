/**
 * Submit approved Shift Work canonical URLs to IndexNow.
 *
 * Usage:
 *   node scripts/submit-indexnow.mjs --dry-run
 *   node scripts/submit-indexnow.mjs
 *   node scripts/submit-indexnow.mjs --urls-file path/to/urls.json
 *
 * Never use deprecated sitemap ping endpoints.
 * A 200/202 response means the endpoint accepted the payload — not that pages
 * are indexed.
 */

import { createRequire } from 'node:module'
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { register } from 'node:module'
import { pathToFileURL } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const ENDPOINT = 'https://api.indexnow.org/indexnow'
const PRODUCTION_ORIGIN = 'https://first-calc.com'

function parseArgs (argv) {
	const out = { dryRun: false, urlsFile: null, outFile: null }
	for (let i = 0; i < argv.length; i += 1) {
		const arg = argv[i]
		if (arg === '--dry-run') out.dryRun = true
		else if (arg === '--urls-file') out.urlsFile = argv[++i]
		else if (arg === '--out') out.outFile = argv[++i]
	}
	return out
}

async function loadPayload (urlsFile) {
	if (urlsFile) {
		const raw = JSON.parse(readFileSync(urlsFile, 'utf8'))
		const urlList = raw.urlList || raw.urls || raw
		if (!Array.isArray(urlList)) {
			throw new Error('urls-file must contain urlList/urls array')
		}
		return {
			host: 'first-calc.com',
			key: raw.key,
			keyLocation: raw.keyLocation,
			urlList,
		}
	}

	/*
	 * Load TypeScript helpers via tsx. Prefer --import registration
	 * (Node ≥20.6); fall back to the prepared evidence JSON if tsx
	 * cannot register under the current Node runtime.
	 */
	try {
		register('tsx/esm', pathToFileURL('./'))
		const mod = await import(
			pathToFileURL(join(root, 'lib/seo/indexnow.ts')).href
		)
		return mod.buildShiftWorkIndexNowPayload(PRODUCTION_ORIGIN)
	} catch (err) {
		const fallback = join(
			root,
			'docs/shift-work/evidence/phase-8d3/indexnow-url-list.json',
		)
		console.error(
			`tsx register failed (${err instanceof Error ? err.message : err}); ` +
				`falling back to ${fallback}`,
		)
		return await loadPayload(fallback)
	}
}

async function verifyKeyLocation (keyLocation, key) {
	const res = await fetch(keyLocation, { redirect: 'follow' })
	const body = (await res.text()).trim()
	return {
		ok: res.status === 200 && body === key,
		status: res.status,
		bodyPreview: body.slice(0, 80),
	}
}

async function main () {
	const args = parseArgs(process.argv.slice(2))
	const payload = await loadPayload(args.urlsFile)

	if (!payload.key || !payload.keyLocation || !payload.urlList?.length) {
		throw new Error('Incomplete IndexNow payload')
	}

	const isMorseSet =
		Boolean(args.urlsFile) &&
		payload.urlList.every((url) => url.includes('/morse-code'))
	/*
	 * Morse URL files may be the 20 newly published W6 or W7 tool
	 * canonicals, or the full 80-URL released Morse set. Shift Work stays 59.
	 */
	const expectedMorseCounts = [20, 60, 80]
	if (isMorseSet && !expectedMorseCounts.includes(payload.urlList.length)) {
		throw new Error(
			`Expected Morse IndexNow set of 20, 60, or 80 URLs, got ${payload.urlList.length}`,
		)
	}
	const expectedCount = isMorseSet ? payload.urlList.length : 59
	if (payload.urlList.length !== expectedCount) {
		throw new Error(
			`Expected ${expectedCount} URLs, got ${payload.urlList.length}`,
		)
	}
	const isW7Twenty =
		isMorseSet &&
		payload.urlList.length === 20 &&
		payload.urlList.every(
			(url) =>
				url.includes('/morse-code/koch-trainer') ||
				url.includes('/morse-code/farnsworth-trainer'),
		)
	const isW6Twenty =
		isMorseSet &&
		payload.urlList.length === 20 &&
		payload.urlList.every(
			(url) =>
				url.includes('/morse-code/trainer') ||
				url.includes('/morse-code/practice'),
		)
	for (const url of payload.urlList) {
		if (!url.startsWith(`${PRODUCTION_ORIGIN}/`)) {
			throw new Error(`Refusing non-production URL: ${url}`)
		}
		if (
			url.includes('am-i-working') ||
			url.includes('/research') ||
			url.includes('?') ||
			url.includes('#')
		) {
			throw new Error(`Refusing unreleased/personalized URL: ${url}`)
		}
		if (isMorseSet && url.includes('/hi/morse-code')) {
			throw new Error(`Refusing unpublished Morse URL: ${url}`)
		}
		if (isMorseSet && payload.urlList.length === 20 && !isW6Twenty && !isW7Twenty) {
			throw new Error(
				`Refusing mixed or unrecognized 20-URL Morse IndexNow set: ${url}`,
			)
		}
	}

	const keyCheck = await verifyKeyLocation(payload.keyLocation, payload.key)
	const evidence = {
		submittedAt: new Date().toISOString(),
		endpoint: ENDPOINT,
		dryRun: args.dryRun,
		host: payload.host,
		keyLocation: payload.keyLocation,
		urlCount: payload.urlList.length,
		keyLocationCheck: keyCheck,
		request: {
			host: payload.host,
			key: payload.key,
			keyLocation: payload.keyLocation,
			urlList: payload.urlList,
		},
		response: null,
		error: null,
		note:
			'HTTP 200/202 means IndexNow accepted the notification. It does not mean pages are indexed.',
	}

	const defaultEvidencePath = isMorseSet
		? isW7Twenty
			? 'docs/morse-code/evidence/w7/indexnow-submission.json'
			: 'docs/morse-code/evidence/w6/indexnow-submission.json'
		: 'docs/shift-work/evidence/phase-8d3/indexnow-submission.json'

	if (!keyCheck.ok) {
		evidence.error = `IndexNow key file not verifiable at ${payload.keyLocation} (status=${keyCheck.status})`
		const out =
			args.outFile ||
			join(
				root,
				defaultEvidencePath,
			)
		mkdirSync(dirname(out), { recursive: true })
		writeFileSync(out, JSON.stringify(evidence, null, 2))
		console.error(evidence.error)
		process.exitCode = 2
		return
	}

	if (args.dryRun) {
		evidence.response = { status: 'dry-run', skipped: true }
		console.log(
			JSON.stringify(
				{
					dryRun: true,
					urlCount: payload.urlList.length,
					keyLocation: payload.keyLocation,
					keyLocationCheck: keyCheck,
				},
				null,
				2,
			),
		)
	} else {
		const res = await fetch(ENDPOINT, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json; charset=utf-8' },
			body: JSON.stringify(payload),
		})
		const text = await res.text()
		evidence.response = {
			status: res.status,
			statusText: res.statusText,
			body: text.slice(0, 2000),
			ok: res.status === 200 || res.status === 202,
		}
		console.log(
			JSON.stringify(
				{
					status: res.status,
					ok: evidence.response.ok,
					urlCount: payload.urlList.length,
					body: text.slice(0, 500),
				},
				null,
				2,
			),
		)
		if (!evidence.response.ok) process.exitCode = 1
	}

	const out =
		args.outFile ||
		join(
			root,
			defaultEvidencePath,
		)
	mkdirSync(dirname(out), { recursive: true })
	writeFileSync(out, JSON.stringify(evidence, null, 2))
	console.error(`Wrote evidence: ${out}`)
}

main().catch((err) => {
	console.error(err)
	process.exitCode = 1
})
