/**
 * Yandex Metrika bootstrap helpers (counter 48325316).
 *
 * Phase 9A.1 uses a single documented minimal init profile for all surfaces
 * that load Metrika. Init flags alone do not control counter-level automatic
 * goals / form analysis — those require Metrica dashboard settings.
 *
 * Sources (Yandex docs):
 * - Tag initialization parameters: webvisor, clickmap, trackLinks,
 *   accurateTrackBounce, defer, sendTitle, ecommerce
 * - SPA setup: defer + explicit hit
 * - Opt-out: window['disableYaCounterXXXXXXXX'] = true before init
 */

import { ANALYTICS_ALLOWED_HOSTNAMES } from '@/lib/analytics/delivery'

export const YANDEX_METRIKA_COUNTER_ID = 48325316
export const YANDEX_WEBMASTER_VERIFICATION = 'f30c8f5646bc778c'
export const GOOGLE_SITE_VERIFICATION = 'rB_ti1z-IpbQfE0HD2zpdqvV9gFwjOy167-U9BUwX7E'

/** Documented window flag that disables the counter for this browser. */
export function getMetrikaDisableFlagName (
	counterId: number = YANDEX_METRIKA_COUNTER_ID,
): string {
	return `disableYaCounter${counterId}`
}

/**
 * Canonical page-view URL: origin + path only (no query or hash).
 * Prevents schedule/query personalization from entering hit URLs.
 */
export function toAnalyticsHitUrl (href: string): string {
	try {
		const url = new URL(href)
		return `${url.origin}${url.pathname}`
	} catch {
		return ''
	}
}

/** @deprecated Prefer {@link toAnalyticsHitUrl}. */
export function toRestrictedHitUrl (href: string): string {
	return toAnalyticsHitUrl(href)
}

/**
 * Sitewide minimal bootstrap used for tracked + Shift Work pages.
 * Alias retained for older call sites / tests.
 */
export function getYandexMetrikaBootstrap (): string {
	return buildMetrikaBootstrap()
}

/**
 * Same minimal profile — Shift Work no longer uses a heavier variant.
 */
export function getRestrictedMetrikaBootstrap (): string {
	return buildMetrikaBootstrap()
}

/**
 * Minimal documented init:
 * - webvisor / clickmap / trackLinks / ecommerce off
 * - accurateTrackBounce on for visit quality
 * - sendTitle off (titles may include private context)
 * - defer + explicit path-only hit for SPA control
 * - production hostname allowlist gate before tag.js
 * - respects disableYaCounter{id} opt-out flag
 */
function buildMetrikaBootstrap (): string {
	const hosts = ANALYTICS_ALLOWED_HOSTNAMES.map((h) => `'${h}'`).join(', ')
	const disableFlag = getMetrikaDisableFlagName()

	const init = `
if (window['${disableFlag}']) { return; }
ym(${YANDEX_METRIKA_COUNTER_ID}, 'init', {
	webvisor: false,
	clickmap: false,
	trackLinks: false,
	accurateTrackBounce: true,
	sendTitle: false,
	ecommerce: false,
	defer: true
});
ym(${YANDEX_METRIKA_COUNTER_ID}, 'hit', location.origin + location.pathname, {
	title: false,
	referer: document.referrer
});
`.trim()

	return `
(function(m,e,t,r,i,k,a){
	var allowed = [${hosts}];
	var host = location.hostname;
	var testOk = window.__FIRST_CALC_ALLOW_ANALYTICS_TEST__ === true &&
		(host === 'localhost' || host === '127.0.0.1');
	if (allowed.indexOf(host) === -1 && !testOk) { return; }
	if (window['${disableFlag}']) { return; }
	m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
	m[i].l=1*new Date();
	for(var j=0;j<document.scripts.length;j++){if(document.scripts[j].src===r){return;}}
	k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
})(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');

(function(){
${init}
})();
`.trim()
}
