$ErrorActionPreference = 'Stop'

function Write-Step([string]$msg) {
    Write-Host ""
    Write-Host "== $msg =="
}

$repoName = 'outfit-helper'
$public = $true

# ---------- 1. 找到或安装 gh ----------
Write-Step "Step 1/3: find GitHub CLI (gh)"

$ghExe = $null
$cmd = Get-Command gh -ErrorAction SilentlyContinue
if ($cmd) {
    $ghExe = $cmd.Source
    Write-Host "gh found: $ghExe"
} else {
    $localGh = Join-Path $env:LOCALAPPDATA 'Programs\gh\bin\gh.exe'
    if (Test-Path $localGh) {
        $ghExe = $localGh
        Write-Host "gh found: $localGh"
    } else {
        Write-Host "gh not found. Downloading GitHub CLI..."
        $dest = Join-Path $env:LOCALAPPDATA 'Programs\gh'
        $zip = Join-Path $env:TEMP 'gh-cli.zip'
        $url = $null
        try {
            $release = Invoke-RestMethod -Uri 'https://api.github.com/repos/cli/cli/releases/latest' -TimeoutSec 20
            $asset = $release.assets | Where-Object { $_.name -like '*windows_amd64.zip' } | Select-Object -First 1
            if ($asset) { $url = $asset.browser_download_url }
        } catch {
            Write-Host 'Latest-version query failed, using a fixed known version.'
        }
        if (-not $url) {
            $ver = '2.72.0'
            $url = "https://github.com/cli/cli/releases/download/v$ver/gh_${ver}_windows_amd64.zip"
        }
        Write-Host "Downloading $url ..."
        Invoke-WebRequest -Uri $url -OutFile $zip -TimeoutSec 180
        New-Item -ItemType Directory -Force -Path $dest | Out-Null
        Expand-Archive -Path $zip -DestinationPath $dest -Force
        Remove-Item -LiteralPath $zip -Force
        $ghExe = Join-Path $dest 'bin\gh.exe'
        if (-not (Test-Path $ghExe)) { throw "GitHub CLI downloaded but gh.exe not found at $ghExe" }
        Write-Host "gh installed: $ghExe"
    }
}

# ---------- 2. 登录 ----------
Write-Step "Step 2/3: check GitHub login"

$resolved = $null
try {
    $resolved = (Resolve-DnsName github.com -ErrorAction Stop | Where-Object { $_.IPAddress } | Select-Object -First 1).IPAddress
} catch { }
if ($resolved -in @('127.0.0.1', '::1')) {
    Write-Host ""
    Write-Host "WARNING: github.com is resolving to localhost in this terminal."
    Write-Host "This usually means you are running inside a restricted/sandboxed terminal."
    Write-Host "Please close this window, then DOUBLE-CLICK publish.bat in File Explorer."
    Write-Host "Do NOT run it from the chat app's terminal."
    throw 'Network check failed (github.com resolves to localhost). Run publish.bat from File Explorer instead.'
}

& $ghExe auth status | Out-Null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Please log in to GitHub. A browser window will open - enter the code shown here."
    & $ghExe auth login --web
    if ($LASTEXITCODE -ne 0) { throw 'GitHub login failed.' }
    Write-Host "Login OK."
} else {
    Write-Host "Already logged in."
}

# ---------- 3. 建仓库并推送 ----------
Write-Step "Step 3/3: create repo and push"

$vis = '--public'
if (-not $public) { $vis = '--private' }

& $ghExe repo create $repoName $vis --source . --remote origin --push
if ($LASTEXITCODE -ne 0) { throw "Failed to create/push repo. If the repo already exists, delete it on GitHub or change the repo name in publish.ps1." }

Write-Host ""
Write-Host "Success! Your repo is live: https://github.com/<your-name>/$repoName"
Write-Host "Check the web page for the link, or run: gh repo view $repoName"
