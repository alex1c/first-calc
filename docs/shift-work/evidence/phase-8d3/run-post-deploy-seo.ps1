# Phase 8D.3 post-deploy SEO verification — evidence helper.
$ErrorActionPreference = 'Continue'
$base = 'https://first-calc.com'
$pathsFile = Join-Path $PSScriptRoot '..\phase-8d2\paths-59.json'
$outFile = Join-Path $PSScriptRoot 'post-deploy-seo.json'
$paths = (Get-Content $pathsFile -Raw | ConvertFrom-Json).rows

function Test-IndexablePage {
	param([string]$Path)
	$url = "$base$Path"
	$code = curl.exe -sL -o NUL -w '%{http_code}' $url --max-time 45
	$tmp = Join-Path $env:TEMP ("sw-seo-" + [guid]::NewGuid().ToString() + '.html')
	curl.exe -sL $url --max-time 45 -o $tmp | Out-Null
	$resp = ''
	if (Test-Path $tmp) {
		$resp = Get-Content $tmp -Raw -ErrorAction SilentlyContinue
		Remove-Item $tmp -Force -ErrorAction SilentlyContinue
	}
	$reasons = @()
	if ($code -ne '200') { $reasons += "code=$code" }
	if ($resp -match 'name="robots" content="[^"]*noindex') { $reasons += 'still-noindex' }
	if ($resp -notmatch 'name="robots" content="[^"]*\bindex\b') { $reasons += 'missing-index' }
	$canonical = [regex]::Match($resp, 'rel="canonical" href="([^"]+)"').Groups[1].Value
	if (-not $canonical) { $reasons += 'missing-canonical' }
	elseif ($canonical -notmatch [regex]::Escape("https://first-calc.com$Path")) {
		$reasons += "canonical-mismatch:$canonical"
	}
	$hreflangEn = $resp -match 'hreflang="en"'
	$hreflangDefault = $resp -match 'hreflang="x-default"'
	if (-not $hreflangEn) { $reasons += 'missing-hreflang-en' }
	if (-not $hreflangDefault) { $reasons += 'missing-x-default' }
	$tracking = $resp -match 'name="first-calc-tracking" content="disabled"'
	if (-not $tracking) { $reasons += 'tracking-not-disabled' }
	$privacy = $resp -match 'data-privacy-surface="shift-work"'
	if (-not $privacy) { $reasons += 'missing-privacy-surface' }
	$vendorScript = $resp -match 'src="[^"]*(mc\.yandex|metrika/tag\.js|googlesyndication|adsbygoogle|googletagmanager)[^"]*"'
	if ($vendorScript) { $reasons += 'vendor-script-src' }
	$jsonLd = $resp -match 'application/ld\+json'
	if (-not $jsonLd) { $reasons += 'missing-jsonld' }
	return @{
		path = $Path
		code = $code
		canonical = $canonical
		ok = ($reasons.Count -eq 0)
		reason = ($reasons -join ',')
		trackingDisabled = [bool]$tracking
		privacySurface = [bool]$privacy
		hasJsonLd = [bool]$jsonLd
	}
}

$rows = @()
$failures = @()
foreach ($row in $paths) {
	$item = Test-IndexablePage -Path $row.path
	$item.id = $row.id
	$item.locale = $row.locale
	$rows += $item
	if (-not $item.ok) { $failures += $item }
}

$sitemap = curl.exe -sL "$base/sitemap.xml"
$swInSitemap = ([regex]::Matches($sitemap, 'https://first-calc\.com[^<\s]*shift-work')).Count
$lastmodCount = ([regex]::Matches($sitemap, '<lastmod>')).Count
$candidateLeak = ([regex]::Matches($sitemap, 'am-i-working|/research')).Count

$homeHtmlTmp = Join-Path $env:TEMP 'fc-home-8d3.html'
curl.exe -sL "$base/" -o $homeHtmlTmp | Out-Null
$homeHtml = Get-Content $homeHtmlTmp -Raw
Remove-Item $homeHtmlTmp -Force -ErrorAction SilentlyContinue
$calcCode = curl.exe -sL -o NUL -w '%{http_code}' "$base/calculators/math/percentage-of-a-number"

$passed = @($rows | Where-Object { $_.ok -eq $true }).Count
$summary = [ordered]@{
	checkedAt = (Get-Date).ToUniversalTime().ToString('o')
	deployShaExpected = 'acb4af3387abb785d8a7e69618c108a72b46b6e2'
	deployRun = 'https://github.com/alex1c/first-calc/actions/runs/47082487925'
	total = $rows.Count
	passed = $passed
	failed = $failures.Count
	failures = $failures
	sitemap = [ordered]@{
		shiftWorkUrls = $swInSitemap
		sitemapOk = ($swInSitemap -eq 59)
		lastmodTagsPresent = ($lastmodCount -gt 0)
		candidateLeak = $candidateLeak
	}
	site = [ordered]@{
		homeCode = (curl.exe -sL -o NUL -w '%{http_code}' "$base/")
		calculatorCode = $calcCode
		googleVerification = [bool]($homeHtml -match 'name="google-site-verification"')
		yandexVerification = [bool]($homeHtml -match 'name="yandex-verification"')
	}
	localeCounts = [ordered]@{
		en = @($rows | Where-Object { $_.locale -eq 'en' }).Count
		'pt-BR' = @($rows | Where-Object { $_.locale -eq 'pt-BR' }).Count
		de = @($rows | Where-Object { $_.locale -eq 'de' }).Count
	}
	rows = $rows
}
($summary | ConvertTo-Json -Depth 8) | Set-Content $outFile -Encoding utf8
Write-Output "TOTAL=$($summary.total) PASSED=$passed FAILED=$($failures.Count) SITEMAP_SW=$swInSitemap LASTMOD_TAGS=$lastmodCount CALC=$calcCode"
if ($failures.Count -gt 0) {
	$failures | ForEach-Object { Write-Output ("FAIL " + $_.id + " " + $_.path + " " + $_.reason) }
}
