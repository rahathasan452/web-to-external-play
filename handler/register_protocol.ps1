$ErrorActionPreference = "Stop"

$HandlerDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$VbsPath    = Join-Path $HandlerDir "mpvplay_launch.vbs"
$PsPath     = Join-Path $HandlerDir "mpvplay_handler.ps1"

if (-not (Test-Path $VbsPath)) {
    throw "Launcher VBS not found at: $VbsPath"
}
if (-not (Test-Path $PsPath)) {
    throw "Handler script not found at: $PsPath"
}

$BaseKey = "HKCU:\Software\Classes\mpvplay"
$CmdKey  = Join-Path $BaseKey "shell\open\command"

New-Item -Path $BaseKey -Force | Out-Null
Set-ItemProperty -Path $BaseKey -Name "(Default)" -Value "URL:mpvplay Protocol"
New-ItemProperty -Path $BaseKey -Name "URL Protocol" -Value "" -PropertyType String -Force | Out-Null

New-Item -Path $CmdKey -Force | Out-Null
$CommandValue = "wscript.exe //B //NoLogo `"$VbsPath`" `"%1`""
Set-ItemProperty -Path $CmdKey -Name "(Default)" -Value $CommandValue

Write-Host ""
Write-Host "Registered mpvplay:// protocol successfully!" -ForegroundColor Green
Write-Host "  Key:     $BaseKey"
Write-Host "  Command: $CommandValue"
Write-Host ""

# Check detected players & tools so first-time users know immediately what is ready
function Check-PotPlayer {
    foreach ($rk in @(
        "HKCU:\SOFTWARE\DAUM\PotPlayer64",
        "HKLM:\SOFTWARE\DAUM\PotPlayer64",
        "HKCU:\SOFTWARE\DAUM\PotPlayer",
        "HKLM:\SOFTWARE\DAUM\PotPlayer"
    )) {
        $p = (Get-ItemProperty -Path $rk -ErrorAction SilentlyContinue).ProgramPath
        if ($p -and (Test-Path $p)) { return $p }
    }
    foreach ($p in @(
        "C:\Program Files\DAUM\PotPlayer\PotPlayerMini64.exe",
        "C:\Program Files\DAUM\PotPlayer\PotPlayer64.exe",
        "C:\Program Files\DAUM\PotPlayer\PotPlayerMini.exe",
        "C:\Program Files (x86)\DAUM\PotPlayer\PotPlayerMini.exe"
    )) {
        if (Test-Path $p) { return $p }
    }
    $c = Get-Command "PotPlayerMini64.exe", "PotPlayer64.exe", "PotPlayerMini.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($c) { return $c.Source }
    return $null
}

function Check-Mpv {
    foreach ($p in @(
        "C:\Program Files\MPV Player\mpv.exe",
        "C:\Program Files\mpv\mpv.exe",
        "C:\Program Files (x86)\mpv\mpv.exe",
        "$env:LOCALAPPDATA\Programs\mpv\mpv.exe",
        "$env:LOCALAPPDATA\Microsoft\WinGet\Links\mpv.exe"
    )) {
        if (Test-Path $p) { return $p }
    }
    $c = Get-Command "mpv" -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($c) { return $c.Source }
    $wg = Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Packages" -Filter "mpv.exe" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($wg) { return $wg.FullName }
    return $null
}

function Check-YtDlp {
    foreach ($p in @(
        "$env:LOCALAPPDATA\Microsoft\WinGet\Links\yt-dlp.exe",
        "C:\Program Files\MPV Player\yt-dlp.exe",
        "C:\Program Files\yt-dlp\yt-dlp.exe",
        "C:\ProgramData\chocolatey\bin\yt-dlp.exe"
    )) {
        if (Test-Path $p) { return $p }
    }
    $c = Get-Command "yt-dlp" -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($c) { return $c.Source }
    $wg = Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Packages" -Filter "yt-dlp.exe" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($wg) { return $wg.FullName }
    return $null
}

$foundPot   = Check-PotPlayer
$foundMpv   = Check-Mpv
$foundYtdlp = Check-YtDlp

Write-Host "Environment Check:" -ForegroundColor Cyan
if ($foundPot) {
    Write-Host "  [OK] PotPlayer : $foundPot" -ForegroundColor Green
} else {
    Write-Host "  [--] PotPlayer : Not found (optional if using mpv)" -ForegroundColor Yellow
}
if ($foundMpv) {
    Write-Host "  [OK] mpv       : $foundMpv" -ForegroundColor Green
} else {
    Write-Host "  [--] mpv       : Not found (install with: winget install --id shinchiro.mpv -e)" -ForegroundColor Yellow
}
if ($foundYtdlp) {
    Write-Host "  [OK] yt-dlp    : $foundYtdlp" -ForegroundColor Green
} else {
    Write-Host "  [--] yt-dlp    : Not found (optional for YouTube/Twitch; install with: winget install --id yt-dlp.yt-dlp -e)" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Keep this folder in a permanent location (do not move or delete it after registering)." -ForegroundColor Gray
Write-Host "Next: Click Play in the browser extension and allow 'Windows Based Script Host' when prompted." -ForegroundColor White
