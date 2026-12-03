# Phase 8D.2 production smoke — evidence helper (docs only; not app code).
$ErrorActionPreference = 'Continue'
$base = 'https://first-calc.com'
$pathsFile = Join-Path $PSScriptRoot 'paths-59.json'
$outFile = Join-Path $PSScriptRoot 'production-smoke.json'
$paths = (Get-Content $pathsFile -Raw | ConvertFrom-Json).rows

function Test-SwPage {
	param([string]$Path)
	$url = "$base$Path"
	$code = curl.exe -sL -o NUL -w '%{http_code}' $url --max-time 45
	$tmp = Join-Path $env:TEMP ("sw-smoke-" + [guid]::NewGuid().ToString() + '.html')
	curl.exe -sL $url --max-time 45 -o $tmp | Out-Null
	$resp = ''
	if (Test-Path $tmp) {
		$resp = Get-Content $tmp -Raw -ErrorAction SilentlyContinue
		Remove-Item $tmp -Force -ErrorAction SilentlyContinue
	}
	if ([string]::IsNullOrEmpty($resp)) {
		return @{
			path = $Path
			code = $code
			ok = $false
			reason = 'empty-body'
		}
	}
	$noindex = $resp -match 'name="robots" content="noindex'
	$tracking = $resp -match 'name="first-calc-tracking" content="disabled"'
	$privacy = $resp -match 'data-privacy-surface="shift-work"'
	$vendorScript = $resp -match 'src="[^"]*(mc\.yandex|metrika/tag\.js|yandex\.ru/metrika|googlesyndication|adsbygoogle|googletagmanager|gtag/js|doubleclick)[^"]*"'
	$vendorInline = $resp -match '(?i)(ym\(\s*[0-9]|Ya\.Metrika|adsbygoogle\s*\.push|gtag\(\s*[''"]config)'
	$reasons = @()
	if ($code -ne '200') { $reasons += "code=$code" }
	if (-not $noindex) { $reasons += 'missing-noindex' }
	if (-not $tracking) { $reasons += 'tracking-not-disabled' }
	if (-not $privacy) { $reasons += 'missing-privacy-surface' }
	if ($vendorScript) { $reasons += 'vendor-script-src' }
	if ($vendorInline) { $reasons += 'vendor-inline' }
	$ok = ($reasons.Count -eq 0)
	return @{
		path = $Path
		code = $code
		noindex = [bool]$noindex
		trackingDisabled = [bool]$tracking
		privacySurface = [bool]$privacy
		vendorScript = [bool]$vendorScript
		vendorInline = [bool]$vendorInline
		ok = $ok
		reason = ($reasons -join ',')
	}
}

$rows = @()
$failures = @()
foreach ($row in $paths) {
	$item = Test-SwPage -Path $row.path
	$item.id = $row.id
	$item.locale = $row.locale
	$rows += $item
	if (-not $item.ok) { $failures += $item }
}

$sitemap = curl.exe -sL "$base/sitemap.xml"
$robots = curl.exe -sL "$base/robots.txt"
$swInSitemap = ([regex]::Matches($sitemap, 'https://first-calc\.com[^<\s]*shift-work')).Count

$homeCode = curl.exe -sL -o NUL -w '%{http_code}' "$base/"
$homeTmp = Join-Path $env:TEMP 'fc-home-smoke.html'
curl.exe -sL "$base/" -o $homeTmp | Out-Null
$homeHtml = Get-Content $homeTmp -Raw
Remove-Item $homeTmp -Force -ErrorAction SilentlyContinue

$calcUrl = "$base/calculators/math/percentage-of-a-number"
$calcCode = curl.exe -sL -o NUL -w '%{http_code}' $calcUrl
$calcTmp = Join-Path $env:TEMP 'fc-calc-smoke.html'
curl.exe -sL $calcUrl -o $calcTmp | Out-Null
$calcHtml = Get-Content $calcTmp -Raw
Remove-Item $calcTmp -Force -ErrorAction SilentlyContinue

$swHtmlTmp = Join-Path $env:TEMP 'fc-sw-smoke.html'
curl.exe -sL "$base/shift-work" -o $swHtmlTmp | Out-Null
$swHtml = Get-Content $swHtmlTmp -Raw
Remove-Item $swHtmlTmp -Force -ErrorAction SilentlyContinue

$passed = @($rows | Where-Object { $_.ok -eq $true }).Count
$en = @($rows | Where-Object { $_.locale -eq 'en' }).Count
$pt = @($rows | Where-Object { $_.locale -eq 'pt-BR' }).Count
$de = @($rows | Where-Object { $_.locale -eq 'de' }).Count

$summary = [ordered]@{
	checkedAt = (Get-Date).ToUniversalTime().ToString('o')
	base = $base
	deployShaExpected = '5053c782d55fc1c20d01f294af28bbe02d80d21b'
	deployRun = 'https://github.com/alex1c/first-calc/actions/runs/47066787950'
	deployLog = [ordered]@{
		head = '5053c782d55fc1c20d01f294af28bbe02d80d21b'
		healthy = $true
		bind = '127.0.0.1:3003->3000/tcp'
		rollbackImage = 'sha256:4b331dbc6b973dc80eb9f96d1db308f3b6872e832a2163c8502f488b46b74426'
		rollbackTag = 'first-calc:rollback'
		newImageManifest = 'sha256:e983295caa50daf90a1306ad9d29b2150898f62245153b95c9b682ab8f150da6'
	}
	total = $rows.Count
	passed = $passed
	failed = $failures.Count
	failures = $failures
	localeCounts = [ordered]@{ en = $en; 'pt-BR' = $pt; de = $de }
	scenarioB = [ordered]@{
		shiftWorkUrlsInSitemap = $swInSitemap
		sitemapOk = ($swInSitemap -eq 0)
		robotsHasSitemap = ($robots -match 'Sitemap:')
		robotsSnippet = (($robots -split "`n" | Select-Object -First 20) -join "`n")
		homeCode = $homeCode
		calculatorCode = $calcCode
		calculatorOk = ($calcCode -eq '200')
		googleVerificationHome = [bool]($homeHtml -match 'name="google-site-verification"')
		yandexVerificationHome = [bool]($homeHtml -match 'name="yandex-verification"')
		googleVerificationShiftWork = [bool]($swHtml -match 'name="google-site-verification"')
		yandexVerificationShiftWork = [bool]($swHtml -match 'name="yandex-verification"')
		calculatorHasTitle = [bool]($calcHtml -match '<title>')
		shiftWorkTrackingDisabled = [bool]($swHtml -match 'name="first-calc-tracking" content="disabled"')
		shiftWorkNoindex = [bool]($swHtml -match 'name="robots" content="noindex')
	}
	rows = $rows
}

($summary | ConvertTo-Json -Depth 8) | Set-Content $outFile -Encoding utf8
Write-Output "TOTAL=$($summary.total) PASSED=$passed FAILED=$($failures.Count) SITEMAP_SW=$swInSitemap HOME=$homeCode CALC=$calcCode"
Write-Output "EN=$en PT=$pt DE=$de"
Write-Output "VERIFY home G/Y=$($summary.scenarioB.googleVerificationHome)/$($summary.scenarioB.yandexVerificationHome) sw G/Y=$($summary.scenarioB.googleVerificationShiftWork)/$($summary.scenarioB.yandexVerificationShiftWork)"
if ($failures.Count -gt 0) {
	$failures | ForEach-Object { Write-Output ("FAIL " + $_.id + " " + $_.path + " " + $_.reason) }
}
