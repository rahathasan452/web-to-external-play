param(
    [string]$Uri,
    [switch]$DryRun
)

$ErrorActionPreference = "Continue"

Add-Type -AssemblyName System.IO.Compression.FileSystem -ErrorAction SilentlyContinue

$SubDir        = Join-Path $env:TEMP "PlayInPlayer_subs"
if (-not (Test-Path $SubDir)) { New-Item -ItemType Directory -Path $SubDir -Force | Out-Null }
$LogFile       = Join-Path $SubDir "last_launch.log"
$LastPipeFile  = Join-Path $SubDir "last_mpv_pipe.txt"

function Find-PotPlayer {
    # 1) Check Windows Registry (works for any custom install directory)
    foreach ($regKey in @(
        "HKCU:\SOFTWARE\DAUM\PotPlayer64",
        "HKLM:\SOFTWARE\DAUM\PotPlayer64",
        "HKCU:\SOFTWARE\DAUM\PotPlayer",
        "HKLM:\SOFTWARE\DAUM\PotPlayer"
    )) {
        try {
            $props = Get-ItemProperty -Path $regKey -ErrorAction SilentlyContinue
            if ($props) {
                if ($props.ProgramPath -and (Test-Path $props.ProgramPath)) { return $props.ProgramPath }
                if ($props.ProgramFolder) {
                    foreach ($exe in @("PotPlayerMini64.exe", "PotPlayer64.exe", "PotPlayerMini.exe", "PotPlayer.exe")) {
                        $cand = Join-Path $props.ProgramFolder $exe
                        if (Test-Path $cand) { return $cand }
                    }
                }
            }
        } catch {}
    }

    foreach ($appKey in @(
        "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\PotPlayerMini64.exe",
        "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\PotPlayer64.exe",
        "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\PotPlayerMini.exe",
        "HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\PotPlayerMini64.exe"
    )) {
        try {
            $val = (Get-ItemProperty -Path $appKey -ErrorAction SilentlyContinue).'(default)'
            if ($val) {
                $clean = $val.Trim().Trim('"')
                if ($clean -and (Test-Path $clean)) { return $clean }
            }
        } catch {}
    }

    foreach ($protoKey in @(
        "HKCU:\Software\Classes\potplayer\shell\open\command",
        "HKLM:\Software\Classes\potplayer\shell\open\command"
    )) {
        try {
            $cmdVal = (Get-ItemProperty -Path $protoKey -ErrorAction SilentlyContinue).'(default)'
            if ($cmdVal -and $cmdVal -match '^\s*"?([^"]+?\.exe)"?') {
                $cand = $matches[1].Trim()
                if (Test-Path $cand) { return $cand }
            }
        } catch {}
    }

    # 2) Fallback common installation paths
    foreach ($p in @(
        "C:\Program Files\DAUM\PotPlayer\PotPlayerMini64.exe",
        "C:\Program Files\DAUM\PotPlayer\PotPlayer64.exe",
        "C:\Program Files\DAUM\PotPlayer\PotPlayerMini.exe",
        "C:\Program Files (x86)\DAUM\PotPlayer\PotPlayerMini.exe",
        "C:\Program Files (x86)\DAUM\PotPlayer\PotPlayer.exe",
        "D:\Installed Software\PotPlayer\PotPlayerMini64.exe",
        "D:\Program Files\DAUM\PotPlayer\PotPlayerMini64.exe"
    )) {
        if (Test-Path $p) { return $p }
    }

    # 3) PATH lookup
    $cmd = Get-Command "PotPlayerMini64.exe", "PotPlayer64.exe", "PotPlayerMini.exe", "PotPlayer.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($cmd) { return $cmd.Source }
    return $null
}

$PotPlayerPath = Find-PotPlayer
$DefaultUA     = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"

function Write-Log([string]$msg) {
    $line = "[$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')] $msg"
    try { Add-Content -Path $LogFile -Value $line -Encoding UTF8 } catch {}
    if ($DryRun) { Write-Host $line }
}

function Cleanup-OldSubtitles {
    try {
        $cutoff = (Get-Date).AddDays(-3)
        Get-ChildItem -Path $SubDir -File -ErrorAction SilentlyContinue |
            Where-Object {
                ($_.Name -match '\.(srt|vtt|ass|ssa|raw)$') -and
                $_.LastWriteTime -lt $cutoff
            } |
            Remove-Item -Force -ErrorAction SilentlyContinue
    } catch {}
}

function Find-Mpv {
    foreach ($p in @(
        "C:\Program Files\MPV Player\mpv.exe",
        "C:\Program Files\mpv\mpv.exe",
        "C:\Program Files (x86)\mpv\mpv.exe",
        "$env:LOCALAPPDATA\Programs\mpv\mpv.exe",
        "$env:LOCALAPPDATA\Microsoft\WinGet\Links\mpv.exe"
    )) {
        if (Test-Path $p) { return $p }
    }
    $cmd = Get-Command "mpv" -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    $wingetPkg = Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Packages" -Filter "mpv.exe" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($wingetPkg) { return $wingetPkg.FullName }
    return $null
}

function Find-YtDlp {
    foreach ($p in @(
        "$env:LOCALAPPDATA\Microsoft\WinGet\Links\yt-dlp.exe",
        "C:\Program Files\MPV Player\yt-dlp.exe",
        "C:\Program Files\yt-dlp\yt-dlp.exe",
        "C:\ProgramData\chocolatey\bin\yt-dlp.exe"
    )) {
        if (Test-Path $p) { return $p }
    }
    $cmd = Get-Command "yt-dlp" -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    $wingetPkg = Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Packages" -Filter "yt-dlp.exe" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($wingetPkg) { return $wingetPkg.FullName }
    return $null
}

function Test-SocialPlatformUrl([string]$url) {
    return ($url -match '(?i)^https?://(?:[^/]+\.)?(youtube\.com|youtu\.be|twitch\.tv|vimeo\.com|reddit\.com|facebook\.com|fb\.watch|x\.com|twitter\.com|tiktok\.com|dailymotion\.com|instagram\.com|bilibili\.com|kick\.com|rumble\.com|soundcloud\.com)(?:/|$)')
}

function Get-OriginFromUrl([string]$url) {
    try {
        $u = [System.Uri]$url
        if ($u.Scheme -and $u.Host) {
            return "$($u.Scheme)://$($u.Authority)"
        }
    } catch {}
    return $null
}

function Decode-Base64Url([string]$b64url) {
    $clean = $b64url.Trim().TrimEnd('/')
    $clean = $clean -replace '\s+', ''
    $clean = $clean.Replace('-', '+').Replace('_', '/')
    switch ($clean.Length % 4) {
        2 { $clean += "==" }
        3 { $clean += "=" }
    }
    $bytes = [System.Convert]::FromBase64String($clean)
    return [System.Text.Encoding]::UTF8.GetString($bytes)
}

function Try-DecodeBase64SubToken([string]$token) {
    if ([string]::IsNullOrWhiteSpace($token) -or $token.Length -lt 16 -or $token.Length -gt 2048) { return $null }
    $clean = $token.Trim()
    try { $clean = [System.Uri]::UnescapeDataString($clean) } catch {}
    $clean = $clean -replace '(?i)\.(srt|vtt|ass|ssa)$', ''
    if ($clean -notmatch '^[A-Za-z0-9+/_=-]{16,}$') { return $null }
    $b64 = $clean.Replace('-', '+').Replace('_', '/')
    switch ($b64.Length % 4) {
        1 { return $null }
        2 { $b64 += "==" }
        3 { $b64 += "=" }
    }
    try {
        $bytes = [System.Convert]::FromBase64String($b64)
        if ($bytes.Length -lt 8) { return $null }
        $printable = 0
        foreach ($b in $bytes) {
            if (($b -ge 32 -and $b -le 126) -or $b -ge 160) { $printable++ }
        }
        if (($printable / [double]$bytes.Length) -lt 0.9) { return $null }
        $decoded = [System.Text.Encoding]::UTF8.GetString($bytes).Trim()
        if ($decoded -match '(?i)^https?://' -or $decoded -match '(?i)\.(srt|vtt|ass|ssa)(\?|#|$)' -or $decoded -match '(?i)/(srt|vtt|sub|subtitle)') {
            return $decoded
        }
    } catch {}
    return $null
}

function Get-UnwrappedSubtitleUrl([string]$rawUrl) {
    $cur = $rawUrl
    if ([string]::IsNullOrWhiteSpace($cur)) { return "" }
    for ($depth = 0; $depth -lt 2; $depth++) {
        $next = $null
        try {
            $u = [System.Uri]$cur
            $qs = $u.Query.TrimStart('?')
            if ($qs) {
                foreach ($pair in ($qs -split '&')) {
                    if ($pair -notmatch '^([^=]+)=(.*)$') { continue }
                    $k = $matches[1].ToLower()
                    if ($k -notin @("url", "u", "src", "file", "link", "target", "sub", "path", "data", "id")) { continue }
                    $v = [System.Uri]::UnescapeDataString($matches[2])
                    if ($v -match '(?i)^https?://') { $next = $v; break }
                    $dec = Try-DecodeBase64SubToken $v
                    if ($dec) { $next = $dec; break }
                }
            }
            if (-not $next) {
                $segs = @($u.AbsolutePath.Split('/') | Where-Object { $_ })
                for ($i = $segs.Count - 1; $i -ge 0; $i--) {
                    $dec = Try-DecodeBase64SubToken $segs[$i]
                    if ($dec) { $next = $dec; break }
                }
            }
        } catch {
            break
        }
        if (-not $next -or $next -eq $cur) { break }
        $cur = $next
    }
    return $cur
}

function Test-OpaqueSubToken([string]$s) {
    if ([string]::IsNullOrWhiteSpace($s)) { return $true }
    if ($s -match '^[a-fA-F0-9]{16,}$') { return $true }
    if ($s.Length -ge 36 -and $s -match '^[A-Za-z0-9+/_=-]+$' -and $s -notmatch '[\.\s]') { return $true }
    return $false
}

$script:LangAliases = @{
    "en"="eng"; "eng"="eng"; "english"="eng"; "en-us"="eng"; "en-gb"="eng"
    "bn"="ben"; "ben"="ben"; "bengali"="ben"; "bangla"="ben"
    "ar"="ara"; "ara"="ara"; "arabic"="ara"
    "es"="spa"; "spa"="spa"; "spanish"="spa"; "espanol"="spa"
    "fr"="fre"; "fre"="fre"; "fra"="fre"; "french"="fre"
    "de"="ger"; "ger"="ger"; "deu"="ger"; "german"="ger"
    "pt"="por"; "por"="por"; "pob"="por"; "pb"="por"; "portuguese"="por"; "pt-br"="por"
    "ru"="rus"; "rus"="rus"; "russian"="rus"
    "ja"="jpn"; "jp"="jpn"; "jpn"="jpn"; "japanese"="jpn"
    "it"="ita"; "ita"="ita"; "italian"="ita"
    "hi"="hin"; "hin"="hin"; "hindi"="hin"
    "tr"="tur"; "tur"="tur"; "turkish"="tur"
    "pl"="pol"; "pol"="pol"; "polish"="pol"
    "sq"="alb"; "alb"="alb"; "sqi"="alb"; "albanian"="alb"
    "ko"="kor"; "kr"="kor"; "kor"="kor"; "korean"="kor"
    "id"="ind"; "ind"="ind"; "indonesian"="ind"
    "vi"="vie"; "vie"="vie"; "vietnamese"="vie"
    "th"="tha"; "tha"="tha"; "thai"="tha"
    "zh"="chi"; "chi"="chi"; "zho"="chi"; "chinese"="chi"; "zh-cn"="chi"; "zh-tw"="chi"
    "nl"="dut"; "dut"="dut"; "nld"="dut"; "dutch"="dut"
    "sv"="swe"; "swe"="swe"; "swedish"="swe"
    "no"="nor"; "nor"="nor"; "nob"="nor"; "norwegian"="nor"
    "da"="dan"; "dan"="dan"; "danish"="dan"
    "fi"="fin"; "fin"="fin"; "finnish"="fin"
    "cs"="cze"; "cz"="cze"; "cze"="cze"; "ces"="cze"; "czech"="cze"
    "el"="gre"; "gr"="gre"; "gre"="gre"; "ell"="gre"; "greek"="gre"
    "ro"="rum"; "rum"="rum"; "ron"="rum"; "romanian"="rum"
    "hu"="hun"; "hun"="hun"; "hungarian"="hun"
    "he"="heb"; "iw"="heb"; "heb"="heb"; "hebrew"="heb"
    "fa"="per"; "per"="per"; "fas"="per"; "persian"="per"; "farsi"="per"
    "uk"="ukr"; "ukr"="ukr"; "ukrainian"="ukr"
    "ms"="may"; "may"="may"; "msa"="may"; "malay"="may"
    "tl"="tgl"; "fil"="tgl"; "tgl"="tgl"; "tagalog"="tgl"; "filipino"="tgl"
    "ur"="urd"; "urd"="urd"; "urdu"="urd"
    "ta"="tam"; "tam"="tam"; "tamil"="tam"
    "te"="tel"; "tel"="tel"; "telugu"="tel"
    "ml"="mal"; "mal"="mal"; "malayalam"="mal"
    "bg"="bul"; "bul"="bul"; "bulgarian"="bul"
    "hr"="hrv"; "hrv"="hrv"; "croatian"="hrv"
    "sr"="srp"; "srp"="srp"; "scc"="srp"; "serbian"="srp"
    "sk"="slo"; "slo"="slo"; "slk"="slo"; "slovak"="slo"
    "sl"="slv"; "slv"="slv"; "slovenian"="slv"
    "et"="est"; "est"="est"; "estonian"="est"
    "lv"="lav"; "lav"="lav"; "latvian"="lav"
    "lt"="lit"; "lit"="lit"; "lithuanian"="lit"
    "am"="amh"; "amh"="amh"; "amharic"="amh"
    "ca"="cat"; "cat"="cat"; "catalan"="cat"
    "is"="ice"; "ice"="ice"; "isl"="ice"; "icelandic"="ice"
    "bs"="bos"; "bos"="bos"; "bosnian"="bos"
    "mk"="mac"; "mac"="mac"; "mkd"="mac"; "macedonian"="mac"
}

$script:Lang3To2 = @{
    "eng"="en"; "ben"="bn"; "ara"="ar"; "spa"="es"; "fre"="fr"; "ger"="de"; "por"="pt"
    "rus"="ru"; "jpn"="ja"; "ita"="it"; "hin"="hi"; "tur"="tr"; "pol"="pl"; "alb"="sq"
    "kor"="ko"; "ind"="id"; "vie"="vi"; "tha"="th"; "chi"="zh"; "dut"="nl"; "swe"="sv"
    "nor"="no"; "dan"="da"; "fin"="fi"; "cze"="cs"; "gre"="el"; "rum"="ro"; "hun"="hu"
    "heb"="he"; "per"="fa"; "ukr"="uk"; "may"="ms"; "tgl"="tl"; "urd"="ur"; "tam"="ta"
    "tel"="te"; "mal"="ml"; "bul"="bg"; "hrv"="hr"; "srp"="sr"; "slo"="sk"; "slv"="sl"
    "est"="et"; "lav"="lv"; "lit"="lt"; "amh"="am"; "cat"="ca"; "ice"="is"; "bos"="bs"; "mac"="mk"
}

$script:Lang3ToName = @{
    "eng"="English"; "ben"="Bengali"; "ara"="Arabic"; "spa"="Spanish"; "fre"="French"
    "ger"="German"; "por"="Portuguese"; "rus"="Russian"; "jpn"="Japanese"; "ita"="Italian"
    "hin"="Hindi"; "tur"="Turkish"; "pol"="Polish"; "alb"="Albanian"; "kor"="Korean"
    "ind"="Indonesian"; "vie"="Vietnamese"; "tha"="Thai"; "chi"="Chinese"; "dut"="Dutch"
    "swe"="Swedish"; "nor"="Norwegian"; "dan"="Danish"; "fin"="Finnish"; "cze"="Czech"
    "gre"="Greek"; "rum"="Romanian"; "hun"="Hungarian"; "heb"="Hebrew"; "per"="Persian"
    "ukr"="Ukrainian"; "may"="Malay"; "tgl"="Tagalog"; "urd"="Urdu"; "tam"="Tamil"
    "tel"="Telugu"; "mal"="Malayalam"; "bul"="Bulgarian"; "hrv"="Croatian"; "srp"="Serbian"
    "slo"="Slovak"; "slv"="Slovenian"; "est"="Estonian"; "lav"="Latvian"; "lit"="Lithuanian"
    "amh"="Amharic"; "cat"="Catalan"; "ice"="Icelandic"; "bos"="Bosnian"; "mac"="Macedonian"
}

function Normalize-SubLang3([string]$raw) {
    if ([string]::IsNullOrWhiteSpace($raw)) { return "" }
    $k = $raw.Trim().ToLower()
    $k = $k -replace '\s*\((sdh|cc|hi|forced|auto)\)\s*', ' '
    $k = $k.Trim()
    if ($script:LangAliases.ContainsKey($k)) { return $script:LangAliases[$k] }
    $base = ($k -split '[-_\s(/]')[0]
    if ($base -and $script:LangAliases.ContainsKey($base)) { return $script:LangAliases[$base] }
    return ""
}

function Get-Lang2Code([string]$lang3) {
    $norm = Normalize-SubLang3 $lang3
    if ($norm -and $script:Lang3To2.ContainsKey($norm)) { return $script:Lang3To2[$norm] }
    return "en"
}

function Get-LangDisplayName([string]$lang3) {
    $norm = Normalize-SubLang3 $lang3
    if ($norm -and $script:Lang3ToName.ContainsKey($norm)) { return $script:Lang3ToName[$norm] }
    return ""
}

function Infer-Lang3FromText([string]$text) {
    if ([string]::IsNullOrWhiteSpace($text)) { return "" }
    $low = $text.ToLower()
    if ($low -match '\b(bangla|bengali)\b|[._/\-](bn|ben)[._/\-]') { return "ben" }
    if ($low -match '\benglish\b|[._/\-](en|eng|en-us|en-gb)[._/\-]') { return "eng" }
    if ($low -match '\barabic\b|[._/\-](ar|ara)[._/\-]') { return "ara" }
    if ($low -match '\bspanish\b|[._/\-](es|spa)[._/\-]') { return "spa" }
    if ($low -match '\bfrench\b|[._/\-](fr|fre|fra)[._/\-]') { return "fre" }
    if ($low -match '\bgerman\b|[._/\-](de|ger|deu)[._/\-]') { return "ger" }
    if ($low -match '\bportuguese\b|[._/\-](pt|por|pob|pt-br)[._/\-]') { return "por" }
    if ($low -match '\brussian\b|[._/\-](ru|rus)[._/\-]') { return "rus" }
    if ($low -match '\bjapanese\b|[._/\-](ja|jpn)[._/\-]') { return "jpn" }
    if ($low -match '\bitalian\b|[._/\-](it|ita)[._/\-]') { return "ita" }
    if ($low -match '\bhindi\b|[._/\-](hi|hin)[._/\-]') { return "hin" }
    if ($low -match '\bturkish\b|[._/\-](tr|tur)[._/\-]') { return "tur" }
    if ($low -match '\bpolish\b|[._/\-](pl|pol)[._/\-]') { return "pol" }
    if ($low -match '\bkorean\b|[._/\-](ko|kor)[._/\-]') { return "kor" }
    if ($low -match '\bindonesian\b|[._/\-](id|ind)[._/\-]') { return "ind" }
    return ""
}

function Sanitize-FileSegment([string]$text, [int]$maxLen = 72) {
    if ([string]::IsNullOrWhiteSpace($text)) { return "" }
    $s = $text.Trim()
    try { $s = [System.Uri]::UnescapeDataString($s) } catch {}
    $s = $s -replace '(?i)\.(srt|vtt|ass|ssa|sub|gz|zip)$', ''
    $s = $s -replace '^\d{5,10}[_-](?=[A-Za-z])', ''
    $s = $s -replace '[\\/:*?"<>|\r\n\t]+', ' '
    $s = $s -replace '[\x00-\x1F]', ''
    $s = ($s -replace '\s{2,}', ' ').Trim().Trim('.')
    if ($s.Length -gt $maxLen) {
        $s = $s.Substring(0, $maxLen).Trim().Trim('.', '-', '_')
    }
    return $s
}

function Get-CleanSubtitleBaseName([string]$explicitName, [string]$url, [string]$fallbackLabel = "Subtitle") {
    $cand = Sanitize-FileSegment $explicitName
    if ($cand -and -not (Test-OpaqueSubToken $cand)) { return $cand }

    $inner = Get-UnwrappedSubtitleUrl $url
    foreach ($uStr in @($inner, $url)) {
        if ([string]::IsNullOrWhiteSpace($uStr)) { continue }
        try {
            $u = [System.Uri]$uStr
            $segs = @($u.AbsolutePath.Split('/') | Where-Object { $_ })
            if ($segs.Count -gt 0) {
                $last = $segs[$segs.Count - 1]
                $cleanLast = Sanitize-FileSegment $last
                if ($cleanLast -and -not (Test-OpaqueSubToken $cleanLast)) {
                    return $cleanLast
                }
            }
        } catch {}
    }

    $fb = Sanitize-FileSegment $fallbackLabel
    if ($fb -and -not (Test-OpaqueSubToken $fb)) { return $fb }
    return "Subtitle"
}

function Build-MpvTrackTitle([string]$baseName, [string]$source, [string]$lang3) {
    $clean = Sanitize-FileSegment $baseName 78
    if (-not $clean) {
        $ln = Get-LangDisplayName $lang3
        $clean = if ($ln) { "$ln Subtitle" } else { "Subtitle" }
    }
    if (-not [string]::IsNullOrWhiteSpace($source)) {
        $srcTag = $source.Trim()
        if ($clean -notmatch "\[\s*$([regex]::Escape($srcTag))\s*\]$") {
            return "$clean [$srcTag]"
        }
    }
    return $clean
}

function New-SubtitleDestPath([string]$baseName, [string]$lang3, [string]$source, [string]$ext = ".srt") {
    $cleanExt = if ($ext -match '^\.(srt|vtt|ass|ssa)$') { $ext.ToLower() } else { ".srt" }
    $cleanBase = Sanitize-FileSegment $baseName 68
    if (-not $cleanBase) { $cleanBase = "Subtitle" }

    $langTag = ""
    $normLang = Normalize-SubLang3 $lang3
    if ($normLang) {
        $l2 = (Get-Lang2Code $normLang).ToUpper()
        $langTag = "$l2 - "
    }
    $srcTag = if (-not [string]::IsNullOrWhiteSpace($source)) { " ($($source.Trim()))" } else { "" }

    $stem = "${langTag}${cleanBase}${srcTag}"
    if ($stem.Length -gt 105) { $stem = $stem.Substring(0, 105).Trim().Trim('.') }
    $candidate = Join-Path $SubDir "${stem}${cleanExt}"

    if (-not [System.IO.File]::Exists($candidate)) { return $candidate }
    # Check if existing file is writable (not locked by player); if writable, overwrite cleanly
    try {
        $fs = [System.IO.File]::Open($candidate, [System.IO.FileMode]::Open, [System.IO.FileAccess]::Write, [System.IO.FileShare]::None)
        $fs.Dispose()
        return $candidate
    } catch {
        for ($n = 2; $n -le 20; $n++) {
            $alt = Join-Path $SubDir "${stem} (${n})${cleanExt}"
            if (-not [System.IO.File]::Exists($alt)) { return $alt }
        }
        $suffix = [guid]::NewGuid().ToString('N').Substring(0, 4)
        return Join-Path $SubDir "${stem}_${suffix}${cleanExt}"
    }
}

function Detect-SubtitleContentExt([string]$filePath, [string]$fallbackExt = ".srt") {
    try {
        $bytes = [System.IO.File]::ReadAllBytes($filePath)
        $len = [Math]::Min($bytes.Length, 1024)
        if ($len -gt 0) {
            $head = [System.Text.Encoding]::UTF8.GetString($bytes, 0, $len).TrimStart([char]0xFEFF, ' ', "`t", "`r", "`n")
            if ($head -match '(?i)^WEBVTT\b') { return ".vtt" }
            if ($head -match '(?i)\[Script Info\]' -or $head -match '(?m)^Dialogue:\s*') { return ".ass" }
            if ($head -match '(?m)^\d+\r?\n\d{2}:\d{2}:\d{2}[,\.]\d{3}\s*-->\s*') { return ".srt" }
        }
    } catch {}
    if ($fallbackExt -match '^\.(srt|vtt|ass|ssa)$') { return $fallbackExt.ToLower() }
    return ".srt"
}

function Test-EpisodeMismatch([string]$name, [int]$wantS, [int]$wantE) {
    if ([string]::IsNullOrWhiteSpace($name) -or $wantS -le 0 -or $wantE -le 0) { return $false }
    if ($name -match '(?i)\bS(\d{1,2})\s*E(\d{1,4})\b') {
        $fs = [int]$matches[1]; $fe = [int]$matches[2]
        return ($fs -ne $wantS -or $fe -ne $wantE)
    }
    if ($name -match '(?i)(?:^|[^\d])(\d{1,2})x(\d{1,4})(?:[^\d]|$)') {
        $fs = [int]$matches[1]; $fe = [int]$matches[2]
        return ($fs -ne $wantS -or $fe -ne $wantE)
    }
    if ($name -match '(?i)\bSeason\s*(\d{1,2})\s*(?:Episode|Ep\.?)\s*(\d{1,4})\b') {
        $fs = [int]$matches[1]; $fe = [int]$matches[2]
        return ($fs -ne $wantS -or $fe -ne $wantE)
    }
    return $false
}

function Clean-MediaTitle([string]$rawTitle, $seasonIn, $episodeIn) {
    $s = if ($null -ne $seasonIn -and "$seasonIn" -match '^\d+$') { [int]$seasonIn } else { 0 }
    $e = if ($null -ne $episodeIn -and "$episodeIn" -match '^\d+$') { [int]$episodeIn } else { 0 }
    $year = $null

    if ([string]::IsNullOrWhiteSpace($rawTitle)) {
        return [PSCustomObject]@{ Query = ""; Year = $null; Season = $s; Episode = $e }
    }

    $t = $rawTitle.Trim()

    if ($s -le 0 -and $t -match '(?i)\bS(\d{1,2})\s*[:.\-_x]?\s*E(\d{1,4})\b') {
        $s = [int]$matches[1]
        $e = [int]$matches[2]
        $t = $t -replace '(?i)[\(\[\s\-\u2013\u2014:|]*\bS\d{1,2}\s*[:.\-_x]?\s*E\d{1,4}\b.*$', ''
    } elseif ($s -le 0 -and $t -match '(?i)\bSeason\s+(\d{1,2})\s*(?:Episode|Ep\.?)\s*(\d{1,4})\b') {
        $s = [int]$matches[1]
        $e = [int]$matches[2]
        $t = $t -replace '(?i)[\(\[\s\-\u2013\u2014:|]*\bSeason\s+\d{1,2}\s*(?:Episode|Ep\.?)\s*\d{1,4}\b.*$', ''
    } elseif ($e -le 0 -and $t -match '(?i)\b(?:Episode|Ep\.?)\s*(\d{1,4})\b') {
        $e = [int]$matches[1]
        $t = $t -replace '(?i)[\(\[\s\-\u2013\u2014:|]*\b(?:Episode|Ep\.?)\s*\d{1,4}\b.*$', ''
    }

    $t = $t -replace '\s+[\|\-\u2013\u2014]\s+[^\|\-\u2013\u2014]{2,40}$', ''

    if ($t -match '\(((?:19|20)\d{2})\)') {
        $year = $matches[1]
    } elseif ($t -match '\b((?:19|20)\d{2})\b') {
        $year = $matches[1]
    }
    if ($year) {
        $t = $t -replace "\(\s*$year\s*\)", ''
        $t = $t -replace "\b$year\b", ''
    }

    $t = $t -replace '(?i)^\s*watch\s+', ''
    $t = $t -replace '(?i)\b(full\s+movie|online\s+free|watch\s+online|free\s+streaming|online|free|hd|fhd|uhd|4k|2160p|1080p|720p|480p|bluray|web-dl|webrip|hdrip|camrip|eng\s+sub|subbed|dubbed)\b', ''
    $t = $t -replace '[\[\]\(\)]', ' '
    $t = $t -replace '\s*[\|\-\u2013\u2014:]+\s*$', ''
    $t = ($t -replace '\s{2,}', ' ').Trim()

    return [PSCustomObject]@{
        Query   = $t
        Year    = $year
        Season  = $s
        Episode = $e
    }
}

function Download-SubtitleFile([string]$url, [string]$destPath, [string]$referer = "") {
    $tempRaw = "$destPath.$([guid]::NewGuid().ToString('N').Substring(0, 6)).raw"
    try {
        $headers = @{}
        if (-not $referer) {
            if ($url -match 'yifysubtitles\.ch') { $referer = "https://yifysubtitles.ch/" }
            elseif ($url -match 'yts-subs\.com') { $referer = "https://yts-subs.com/" }
        }
        if ($referer) {
            $headers["Referer"] = $referer
            $refOrigin = Get-OriginFromUrl $referer
            if ($refOrigin) { $headers["Origin"] = $refOrigin }
        }

        Invoke-WebRequest -Uri $url -OutFile $tempRaw -UserAgent $DefaultUA -Headers $headers -UseBasicParsing -TimeoutSec 10 -ErrorAction Stop
        if (-not [System.IO.File]::Exists($tempRaw) -or (New-Object System.IO.FileInfo($tempRaw)).Length -eq 0) {
            if ([System.IO.File]::Exists($tempRaw)) { [System.IO.File]::Delete($tempRaw) }
            return $null
        }

        $bytes = [System.IO.File]::ReadAllBytes($tempRaw)
        $isZip  = ($bytes.Length -ge 2 -and $bytes[0] -eq 0x50 -and $bytes[1] -eq 0x4B)
        $isGzip = ($url -match '\.gz(\?|$)') -or ($bytes.Length -ge 2 -and $bytes[0] -eq 0x1F -and $bytes[1] -eq 0x8B)
        $extractedExt = [System.IO.Path]::GetExtension($destPath)

        if ($isZip) {
            $zip = [System.IO.Compression.ZipFile]::OpenRead($tempRaw)
            try {
                $entries = @($zip.Entries | Where-Object {
                    $_.FullName -notmatch '__MACOSX' -and
                    $_.Name -match '\.(srt|vtt|ass|ssa)$' -and
                    $_.Length -gt 0
                })
                if ($entries.Count -eq 0) {
                    Write-Log "ZIP archive contained no .srt/.vtt/.ass file: $url"
                    return $null
                }
                $best = $entries | Sort-Object @{ Expression = { if ($_.Name -match '\.srt$') { 0 } else { 1 } } }, @{ Expression = { -$_.Length } } | Select-Object -First 1
                $extractedExt = [System.IO.Path]::GetExtension($best.Name).ToLower()
                [System.IO.Compression.ZipFileExtensions]::ExtractToFile($best, $destPath, $true)
                Write-Log "Extracted ZIP subtitle '$($best.Name)' -> $destPath"
            } finally {
                $zip.Dispose()
            }
            if ([System.IO.File]::Exists($tempRaw)) { [System.IO.File]::Delete($tempRaw) }
        } elseif ($isGzip) {
            $inStream  = New-Object System.IO.MemoryStream(,$bytes)
            $gzStream  = New-Object System.IO.Compression.GZipStream($inStream, [System.IO.Compression.CompressionMode]::Decompress)
            $outStream = [System.IO.File]::Create($destPath)
            try {
                $gzStream.CopyTo($outStream)
            } finally {
                $outStream.Dispose()
                $gzStream.Dispose()
                $inStream.Dispose()
            }
            if ([System.IO.File]::Exists($tempRaw)) { [System.IO.File]::Delete($tempRaw) }
            Write-Log "Downloaded & decompressed gzip subtitle: $destPath"
        } else {
            if ([System.IO.File]::Exists($destPath)) { [System.IO.File]::Delete($destPath) }
            [System.IO.File]::Move($tempRaw, $destPath)
            Write-Log "Downloaded subtitle: $destPath"
        }

        if (-not [System.IO.File]::Exists($destPath) -or (New-Object System.IO.FileInfo($destPath)).Length -eq 0) {
            return $null
        }

        # Ensure file extension matches actual subtitle format (e.g. .ass vs .vtt vs .srt)
        $detectedExt = Detect-SubtitleContentExt -filePath $destPath -fallbackExt $extractedExt
        $curExt = [System.IO.Path]::GetExtension($destPath).ToLower()
        $finalPath = $destPath
        if ($detectedExt -and $detectedExt -ne $curExt) {
            $renamed = [System.IO.Path]::ChangeExtension($destPath, $detectedExt)
            try {
                if ([System.IO.File]::Exists($renamed)) { [System.IO.File]::Delete($renamed) }
                [System.IO.File]::Move($destPath, $renamed)
                $finalPath = $renamed
                Write-Log "Corrected subtitle extension ($curExt -> $detectedExt): $finalPath"
            } catch {}
        }
        return $finalPath
    } catch {
        if ([System.IO.File]::Exists($tempRaw)) { try { [System.IO.File]::Delete($tempRaw) } catch {} }
        Write-Log "Failed downloading subtitle ($url): $($_.Exception.Message)"
        return $null
    }
}

function New-TrackObj([string]$path, [string]$baseName, [string]$lang3, [string]$source) {
    $normLang = Normalize-SubLang3 $lang3
    return [PSCustomObject]@{
        Path   = $path
        Title  = Build-MpvTrackTitle -baseName $baseName -source $source -lang3 $normLang
        Lang   = $normLang
        Source = $source
    }
}

$script:YifyHtmlCache = @{}

function Fetch-YifyAndYtsSubs([string]$imdbId, [string]$targetLang, [int]$maxCount) {
    $tracks = New-Object System.Collections.Generic.List[object]
    $langName = Get-LangDisplayName $targetLang
    if (-not $langName -or $maxCount -le 0) { return $tracks }

    $sources = @(
        @{ Name = "YIFY"; Page = "https://yifysubtitles.ch/movie-imdb/$imdbId"; ZipPrefix = "https://yifysubtitles.ch/subtitle/"; Ref = "https://yifysubtitles.ch/" },
        @{ Name = "YTS";  Page = "https://yts-subs.com/movie-imdb/$imdbId";    ZipPrefix = "https://subtitles.yts-subs.com/subtitles/"; Ref = "https://yts-subs.com/" }
    )

    foreach ($src in $sources) {
        if ($tracks.Count -ge $maxCount) { break }
        try {
            if ($script:YifyHtmlCache.ContainsKey($src.Page)) {
                $html = $script:YifyHtmlCache[$src.Page]
            } else {
                Write-Log "Querying $($src.Name) ($targetLang): $($src.Page)"
                $html = (Invoke-WebRequest -Uri $src.Page -UserAgent $DefaultUA -UseBasicParsing -TimeoutSec 8 -ErrorAction Stop).Content
                $script:YifyHtmlCache[$src.Page] = $html
            }
            $rows = [regex]::Matches($html, '<tr[^>]*data-id="\d+"[^>]*>[\s\S]*?</tr>')
            $candidates = New-Object System.Collections.Generic.List[object]
            foreach ($r in $rows) {
                $v = $r.Value
                if ($v -notmatch "sub-lang`">\s*$([regex]::Escape($langName))\s*<") { continue }
                if ($v -notmatch 'href="/subtitles/([^"]+)"') { continue }
                $slug = $matches[1]
                $rating = 0
                if ($v -match 'rating-cell[^>]*>\s*<span[^>]*>\s*(-?\d+)\s*<') {
                    $rating = [int]$matches[1]
                }
                $relName = $slug
                if ($v -match '<a[^>]*href="/subtitles/[^"]+"[^>]*>([\s\S]*?)</a>') {
                    $cleaned = ($matches[1] -replace '<[^>]+>', ' ' -replace '(?i)^\s*subtitle\s*', '' -replace '\s+', ' ').Trim()
                    if ($cleaned) { $relName = $cleaned }
                }
                $candidates.Add([PSCustomObject]@{ Slug = $slug; Name = $relName; Rating = $rating; ZipUrl = "$($src.ZipPrefix)$slug.zip" })
            }
            $sorted = $candidates | Sort-Object Rating -Descending
            foreach ($c in $sorted) {
                if ($tracks.Count -ge $maxCount) { break }
                $baseName = Get-CleanSubtitleBaseName -explicitName $c.Name -url $c.ZipUrl -fallbackLabel $c.Slug
                $outFile = New-SubtitleDestPath -baseName $baseName -lang3 $targetLang -source $src.Name -ext ".srt"
                $saved = Download-SubtitleFile -url $c.ZipUrl -destPath $outFile -referer $src.Ref
                if ($saved) {
                    $tracks.Add((New-TrackObj -path $saved -baseName $baseName -lang3 $targetLang -source $src.Name))
                }
            }
        } catch {
            Write-Log "$($src.Name) lookup failed: $($_.Exception.Message)"
        }
    }

    return $tracks
}

function Fetch-SubdlSubs([string]$apiKey, [string]$imdbId, [string]$mediaType, [int]$season, [int]$episode, [string]$targetLang, [int]$maxCount) {
    $tracks = New-Object System.Collections.Generic.List[object]
    if ([string]::IsNullOrWhiteSpace($apiKey) -or $maxCount -le 0) { return $tracks }

    try {
        $lang2 = (Get-Lang2Code $targetLang).ToUpper()
        $subdlType = if ($mediaType -eq "series") { "tv" } else { "movie" }
        $qs = "api_key=$([System.Uri]::EscapeDataString($apiKey))&imdb_id=$([System.Uri]::EscapeDataString($imdbId))&languages=$lang2&type=$subdlType"
        if ($subdlType -eq "tv") {
            $qs += "&season_number=$season&episode_number=$episode"
        }
        Write-Log "Querying SubDL ($targetLang / $lang2) for $imdbId [$subdlType]"
        $resp = Invoke-RestMethod -Uri "https://api.subdl.com/api/v1/subtitles?$qs" -TimeoutSec 8 -ErrorAction Stop
        if (-not $resp -or -not $resp.subtitles) { return $tracks }

        foreach ($sub in (@($resp.subtitles) | Where-Object { $_.url })) {
            if ($tracks.Count -ge $maxCount) { break }
            $rawName = if ($sub.release_name) { "$($sub.release_name)" } elseif ($sub.name) { "$($sub.name)" } else { "SubDL" }
            if ($subdlType -eq "tv" -and (Test-EpisodeMismatch -name $rawName -wantS $season -wantE $episode)) {
                Write-Log "Skipping episode-mismatched SubDL item: $rawName"
                continue
            }
            $dlUrl = if ($sub.url -match '^https?://') { $sub.url } else { "https://dl.subdl.com$($sub.url)" }
            $baseName = Get-CleanSubtitleBaseName -explicitName $rawName -url $dlUrl -fallbackLabel $imdbId
            $outFile = New-SubtitleDestPath -baseName $baseName -lang3 $targetLang -source "SubDL" -ext ".srt"
            $saved = Download-SubtitleFile -url $dlUrl -destPath $outFile
            if ($saved) {
                $tracks.Add((New-TrackObj -path $saved -baseName $baseName -lang3 $targetLang -source "SubDL"))
            }
        }
    } catch {
        Write-Log "SubDL request failed: $($_.Exception.Message)"
    }

    return $tracks
}

function Fetch-WyzieSubs([string]$apiKey, [string]$imdbId, [string]$mediaType, [int]$season, [int]$episode, [string]$targetLang, [int]$maxCount) {
    $tracks = New-Object System.Collections.Generic.List[object]
    if ([string]::IsNullOrWhiteSpace($apiKey) -or $maxCount -le 0) { return $tracks }

    try {
        $lang2 = Get-Lang2Code $targetLang
        $qs = "id=$([System.Uri]::EscapeDataString($imdbId))&language=$([System.Uri]::EscapeDataString($lang2))&key=$([System.Uri]::EscapeDataString($apiKey))"
        if ($mediaType -eq "series") {
            $qs += "&season=$season&episode=$episode"
        }
        Write-Log "Querying Wyzie ($targetLang / $lang2) for $imdbId [$mediaType]"
        $resp = Invoke-RestMethod -Uri "https://sub.wyzie.ru/search?$qs" -TimeoutSec 8 -ErrorAction Stop
        $arr = @($resp | Where-Object { $_ -and $_.url })
        foreach ($sub in $arr) {
            if ($tracks.Count -ge $maxCount) { break }
            $rawName = if ($sub.release) { "$($sub.release)" } elseif ($sub.display) { "$($sub.display)" } else { "" }
            if ($mediaType -eq "series" -and (Test-EpisodeMismatch -name $rawName -wantS $season -wantE $episode)) {
                Write-Log "Skipping episode-mismatched Wyzie item: $rawName"
                continue
            }
            $baseName = Get-CleanSubtitleBaseName -explicitName $rawName -url $sub.url -fallbackLabel $imdbId
            $ext = if ($sub.format -match '^(vtt|ass|ssa)$') { ".$($sub.format.ToLower())" } else { ".srt" }
            $outFile = New-SubtitleDestPath -baseName $baseName -lang3 $targetLang -source "Wyzie" -ext $ext
            $saved = Download-SubtitleFile -url $sub.url -destPath $outFile
            if ($saved) {
                $tracks.Add((New-TrackObj -path $saved -baseName $baseName -lang3 $targetLang -source "Wyzie"))
            }
        }
    } catch {
        Write-Log "Wyzie request failed: $($_.Exception.Message)"
    }

    return $tracks
}

function Find-BestGestdownShow([object[]]$shows, [string]$showName, [string]$year = "") {
    if (-not $shows -or $shows.Count -eq 0 -or [string]::IsNullOrWhiteSpace($showName)) { return $null }
    $normTarget = ($showName.ToLower() -replace '[^a-z0-9]+', ' ').Trim()
    $slugTarget = ($showName.ToLower() -replace '[^a-z0-9]+', '-').Trim('-')
    $best = $null
    $bestScore = -1

    foreach ($sh in $shows) {
        if (-not $sh -or -not $sh.id -or -not $sh.name) { continue }
        $rawName = "$($sh.name)".Trim()
        $noYear = ($rawName -replace '\s*\((?:19|20)\d{2}\)\s*$', '').Trim()
        $normName = ($noYear.ToLower() -replace '[^a-z0-9]+', ' ').Trim()
        $sc = 0
        if ($normName -eq $normTarget) { $sc += 100 }
        elseif ($sh.slug -and "$($sh.slug)".ToLower() -eq $slugTarget) { $sc += 95 }
        elseif ($normName.StartsWith($normTarget + " ")) { $sc += 35 }
        elseif ($normName.Contains($normTarget)) { $sc += 15 }
        else { continue }

        if ($year -and $rawName -match "\($([regex]::Escape($year))\)") { $sc += 30 }
        elseif (-not $year -and $rawName -eq $noYear) { $sc += 10 }

        if ($sc -gt $bestScore) {
            $bestScore = $sc
            $best = $sh
        }
    }

    if ($bestScore -ge 90) { return $best }
    return $null
}

function Fetch-SubsForSingleLang([string]$imdbId, [string]$typeNorm, [int]$sNum, [int]$eNum, [string]$lang3, [string]$showName, [string]$year, [string]$subdlKey, [string]$wyzieKey, [int]$limit) {
    $tracks = New-Object System.Collections.Generic.List[object]
    $seenOsIds = New-Object System.Collections.Generic.HashSet[string]
    if ($limit -le 0) { return $tracks }

    # 1) Optional SubDL
    if ($subdlKey -and $tracks.Count -lt $limit) {
        $need = $limit - $tracks.Count
        $subdlTracks = Fetch-SubdlSubs -apiKey $subdlKey -imdbId $imdbId -mediaType $typeNorm -season $sNum -episode $eNum -targetLang $lang3 -maxCount $need
        foreach ($t in $subdlTracks) { $tracks.Add($t) }
    }

    # 2) Optional Wyzie
    if ($wyzieKey -and $tracks.Count -lt $limit) {
        $need = $limit - $tracks.Count
        $wyzieTracks = Fetch-WyzieSubs -apiKey $wyzieKey -imdbId $imdbId -mediaType $typeNorm -season $sNum -episode $eNum -targetLang $lang3 -maxCount $need
        foreach ($t in $wyzieTracks) { $tracks.Add($t) }
    }

    # 3) YIFY Subtitles + YTS-Subs (movies)
    if ($typeNorm -eq "movie" -and (Get-LangDisplayName $lang3) -and $tracks.Count -lt $limit) {
        $need = $limit - $tracks.Count
        $yTracks = Fetch-YifyAndYtsSubs -imdbId $imdbId -targetLang $lang3 -maxCount $need
        foreach ($t in $yTracks) { $tracks.Add($t) }
    }

    # 4) OpenSubtitles Legacy REST (strict $lang3 + episode-mismatch filtering + real filename)
    if ($tracks.Count -lt $limit) {
        try {
            $numId = $imdbId -replace '^tt', ''
            if ($typeNorm -eq "series") {
                $osRestUrl = "https://rest.opensubtitles.org/search/episode-${eNum}/imdbid-${numId}/season-${sNum}/sublanguageid-${lang3}"
            } else {
                $osRestUrl = "https://rest.opensubtitles.org/search/imdbid-${numId}/sublanguageid-${lang3}"
            }
            Write-Log "Querying OS-REST ($lang3): $osRestUrl"
            $hdr = @{ "X-User-Agent" = "TemporaryUserAgent"; "User-Agent" = $DefaultUA }
            $osResp = Invoke-RestMethod -Uri $osRestUrl -Headers $hdr -TimeoutSec 8 -ErrorAction Stop
            $osList = @($osResp | Where-Object { $_.SubDownloadLink } | Sort-Object { [int]($_.SubDownloadsCnt) } -Descending)
            foreach ($sub in $osList) {
                if ($tracks.Count -ge $limit) { break }
                $rawName = if ($sub.SubFileName) { "$($sub.SubFileName)" } elseif ($sub.MovieReleaseName) { "$($sub.MovieReleaseName)" } else { "" }
                if ($typeNorm -eq "series" -and (Test-EpisodeMismatch -name $rawName -wantS $sNum -wantE $eNum)) {
                    Write-Log "Skipping episode-mismatched OS-REST item for S${sNum}E${eNum}: $rawName"
                    continue
                }
                $baseName = Get-CleanSubtitleBaseName -explicitName $rawName -url $sub.SubDownloadLink -fallbackLabel "$showName"
                $ext = if ($rawName -match '(?i)\.(vtt|ass|ssa)$') { ".$($matches[1].ToLower())" } else { ".srt" }
                $outFile = New-SubtitleDestPath -baseName $baseName -lang3 $lang3 -source "OpenSubtitles" -ext $ext
                $saved = Download-SubtitleFile -url $sub.SubDownloadLink -destPath $outFile
                if ($saved) {
                    if ($sub.IDSubtitleFile) { [void]$seenOsIds.Add("$($sub.IDSubtitleFile)") }
                    $tracks.Add((New-TrackObj -path $saved -baseName $baseName -lang3 $lang3 -source "OpenSubtitles"))
                }
            }
        } catch {
            Write-Log "OS-REST ($lang3) failed: $($_.Exception.Message)"
        }
    }

    # 5) OpenSubtitles v3 (uses real subtitleFileName + deduplicates OS file IDs + normalized ISO-639 codes)
    if ($tracks.Count -lt $limit) {
        try {
            if ($typeNorm -eq "series") {
                $subApi = "https://opensubtitles-v3.strem.io/subtitles/series/${imdbId}:${sNum}:${eNum}.json"
            } else {
                $subApi = "https://opensubtitles-v3.strem.io/subtitles/movie/${imdbId}.json"
            }
            Write-Log "Querying OS-v3 ($lang3): $subApi"
            $subResp = Invoke-RestMethod -Uri $subApi -TimeoutSec 6 -ErrorAction Stop
            $picks = @(@($subResp.subtitles) | Where-Object { $_.url -and (Normalize-SubLang3 $_.lang) -eq $lang3 })
            foreach ($sub in $picks) {
                if ($tracks.Count -ge $limit) { break }
                if ($sub.url -match '/file/(\d+)' -and $seenOsIds.Contains($matches[1])) { continue }
                $rawName = if ($sub.subtitleFileName) { "$($sub.subtitleFileName)" } elseif ($sub.movieReleaseName) { "$($sub.movieReleaseName)" } else { "" }
                if ($typeNorm -eq "series" -and (Test-EpisodeMismatch -name $rawName -wantS $sNum -wantE $eNum)) {
                    Write-Log "Skipping episode-mismatched OS-v3 item for S${sNum}E${eNum}: $rawName"
                    continue
                }
                $baseName = Get-CleanSubtitleBaseName -explicitName $rawName -url $sub.url -fallbackLabel "$showName"
                $ext = if ($rawName -match '(?i)\.(vtt|ass|ssa)$') { ".$($matches[1].ToLower())" } else { ".srt" }
                $outFile = New-SubtitleDestPath -baseName $baseName -lang3 $lang3 -source "OpenSubtitles" -ext $ext
                $saved = Download-SubtitleFile -url $sub.url -destPath $outFile
                if ($saved) {
                    if ($sub.url -match '/file/(\d+)') { [void]$seenOsIds.Add($matches[1]) }
                    $tracks.Add((New-TrackObj -path $saved -baseName $baseName -lang3 $lang3 -source "OpenSubtitles"))
                }
            }
        } catch {
            Write-Log "OS-v3 ($lang3) failed: $($_.Exception.Message)"
        }
    }

    # 6) Gestdown / Addic7ed (TV series with exact show matching!)
    if ($typeNorm -eq "series" -and $tracks.Count -lt $limit -and -not [string]::IsNullOrWhiteSpace($showName)) {
        try {
            $lang2 = Get-Lang2Code $lang3
            $encShow = [System.Uri]::EscapeDataString($showName)
            Write-Log "Querying Gestdown/Addic7ed for '$showName' S${sNum}E${eNum} ($lang2)"
            $gs = Invoke-RestMethod -Uri "https://api.gestdown.info/shows/search/$encShow" -TimeoutSec 6 -ErrorAction Stop
            $show = Find-BestGestdownShow -shows @($gs.shows) -showName $showName -year $year
            if ($show -and $show.id) {
                $gr = Invoke-RestMethod -Uri "https://api.gestdown.info/subtitles/get/$($show.id)/${sNum}/${eNum}/${lang2}" -TimeoutSec 6 -ErrorAction Stop
                foreach ($sub in (@($gr.matchingSubtitles) | Where-Object { $_.subtitleId } | Sort-Object { [int]($_.downloadCount) } -Descending)) {
                    if ($tracks.Count -ge $limit) { break }
                    $dlUrl = "https://api.gestdown.info/subtitles/download/$($sub.subtitleId)"
                    $ver = if ($sub.version) { "$($sub.version)" } elseif ($sub.release) { "$($sub.release)" } else { "WEB" }
                    $seTag = "S$('{0:D2}' -f $sNum)E$('{0:D2}' -f $eNum)"
                    $baseName = Get-CleanSubtitleBaseName -explicitName "$($show.name) $seTag $ver" -url $dlUrl -fallbackLabel "$($show.name) $seTag"
                    $outFile = New-SubtitleDestPath -baseName $baseName -lang3 $lang3 -source "Addic7ed" -ext ".srt"
                    $saved = Download-SubtitleFile -url $dlUrl -destPath $outFile
                    if ($saved) {
                        $tracks.Add((New-TrackObj -path $saved -baseName $baseName -lang3 $lang3 -source "Addic7ed"))
                    }
                }
            } else {
                Write-Log "Gestdown: no confident exact show match for '$showName'."
            }
        } catch {
            Write-Log "Gestdown ($lang3) failed: $($_.Exception.Message)"
        }
    }

    return $tracks
}

function Fetch-SubsByImdbId([string]$imdbId, [string]$mediaType, [int]$season, [int]$episode, [string]$subLang, [string]$showName = "", [string]$year = "", [string]$subdlKey = "", [string]$wyzieKey = "") {
    $tracks = New-Object System.Collections.Generic.List[object]
    $typeNorm = if ($mediaType -eq "series") { "series" } else { "movie" }
    $targetLang = if ([string]::IsNullOrWhiteSpace($subLang)) { "eng" } else { $subLang.Trim().ToLower() }
    $sNum = if ($season -gt 0) { $season } else { 1 }
    $eNum = if ($episode -gt 0) { $episode } else { 1 }

    if ($targetLang -eq "dual") {
        Write-Log "Dual mode (BN + EN): fetching up to 2 Bangla + 2 English subtitles."
        $bnTracks = Fetch-SubsForSingleLang -imdbId $imdbId -typeNorm $typeNorm -sNum $sNum -eNum $eNum -lang3 "ben" -showName $showName -year $year -subdlKey $subdlKey -wyzieKey $wyzieKey -limit 2
        foreach ($t in $bnTracks) { $tracks.Add($t) }

        $enTracks = Fetch-SubsForSingleLang -imdbId $imdbId -typeNorm $typeNorm -sNum $sNum -eNum $eNum -lang3 "eng" -showName $showName -year $year -subdlKey $subdlKey -wyzieKey $wyzieKey -limit 2
        foreach ($t in $enTracks) { $tracks.Add($t) }
        return $tracks
    }

    $normTarget = Normalize-SubLang3 $targetLang
    if (-not $normTarget) { $normTarget = "eng" }
    $primaryTracks = Fetch-SubsForSingleLang -imdbId $imdbId -typeNorm $typeNorm -sNum $sNum -eNum $eNum -lang3 $normTarget -showName $showName -year $year -subdlKey $subdlKey -wyzieKey $wyzieKey -limit 3
    foreach ($t in $primaryTracks) { $tracks.Add($t) }

    if ($tracks.Count -eq 0 -and $normTarget -ne "eng") {
        Write-Log "All providers returned 0 '$normTarget' subtitles; falling back to 'eng'."
        $fallbackTracks = Fetch-SubsForSingleLang -imdbId $imdbId -typeNorm $typeNorm -sNum $sNum -eNum $eNum -lang3 "eng" -showName $showName -year $year -subdlKey $subdlKey -wyzieKey $wyzieKey -limit 2
        foreach ($t in $fallbackTracks) { $tracks.Add($t) }
    }

    return $tracks
}

function Fetch-AutoSubtitles($cleanTitle, [string]$subLang, [string]$subdlKey = "", [string]$wyzieKey = "") {
    $tracks = New-Object System.Collections.Generic.List[object]
    $resolvedId = $null
    $resolvedName = $null
    $resolvedRawName = $null
    $resolvedYear = $cleanTitle.Year
    $resolvedType = $null

    if ([string]::IsNullOrWhiteSpace($cleanTitle.Query)) {
        return [PSCustomObject]@{ Tracks = $tracks; ImdbId = $null; Name = $null; Type = $null }
    }

    $enc = [System.Uri]::EscapeDataString($cleanTitle.Query)
    $preferSeries = ($cleanTitle.Season -gt 0 -or $cleanTitle.Episode -gt 0)

    try {
        $imdbUrl = "https://v3.sg.media-imdb.com/suggestion/x/$enc.json"
        $imdbResp = Invoke-RestMethod -Uri $imdbUrl -TimeoutSec 6 -ErrorAction Stop
        $items = @($imdbResp.d | Where-Object { $_.id -match '^tt\d+$' })
        if ($items.Count -gt 0) {
            $candidate = $null
            if ($cleanTitle.Year) {
                $candidate = $items | Where-Object { "$($_.y)" -eq "$($cleanTitle.Year)" } | Select-Object -First 1
            }
            if (-not $candidate -and $preferSeries) {
                $candidate = $items | Where-Object { "$($_.qid)" -match '^(tvSeries|tvMiniSeries|tvEpisode)$' } | Select-Object -First 1
            }
            if (-not $candidate) { $candidate = $items | Select-Object -First 1 }
            if ($candidate) {
                $resolvedId = $candidate.id
                $resolvedRawName = "$($candidate.l)"
                if ($candidate.y) { $resolvedYear = "$($candidate.y)" }
                $resolvedName = if ($candidate.y) { "$($candidate.l) ($($candidate.y))" } else { "$($candidate.l)" }
                $resolvedType = if ("$($candidate.qid)" -match '^(tvSeries|tvMiniSeries|tvEpisode)$') { "series" } else { "movie" }
                Write-Log "IMDb fuzzy match [$resolvedType]: $resolvedId | $resolvedName"
            }
        }
    } catch {
        Write-Log "IMDb suggestion lookup failed: $($_.Exception.Message)"
    }

    if (-not $resolvedId) {
        $types = if ($preferSeries) { @("series", "movie") } else { @("movie", "series") }
        foreach ($type in $types) {
            try {
                $metaUrl = "https://v3-cinemeta.strem.io/catalog/$type/top/search=$enc.json"
                $resp = Invoke-RestMethod -Uri $metaUrl -TimeoutSec 6 -ErrorAction Stop
                if ($resp.metas -and $resp.metas.Count -gt 0) {
                    $candidate = $null
                    if ($cleanTitle.Year) {
                        $candidate = $resp.metas | Where-Object { "$($_.releaseInfo)" -match "\b$([regex]::Escape($cleanTitle.Year))\b" } | Select-Object -First 1
                    }
                    if (-not $candidate) { $candidate = $resp.metas | Select-Object -First 1 }
                    if ($candidate -and $candidate.id) {
                        $resolvedId = $candidate.id
                        $resolvedRawName = "$($candidate.name)"
                        if (-not $resolvedYear -and "$($candidate.releaseInfo)" -match '((?:19|20)\d{2})') { $resolvedYear = $matches[1] }
                        $resolvedName = "$($candidate.name) ($($candidate.releaseInfo))"
                        $resolvedType = $type
                        Write-Log "Cinemeta match [$resolvedType]: $resolvedId | $resolvedName"
                        break
                    }
                }
            } catch {
                Write-Log "Cinemeta lookup failed ($type): $($_.Exception.Message)"
            }
        }
    }

    if (-not $resolvedId) {
        Write-Log "No title match found for '$($cleanTitle.Query)'."
        return [PSCustomObject]@{ Tracks = $tracks; ImdbId = $null; Name = $null; Type = $null }
    }

    $tracks = Fetch-SubsByImdbId -imdbId $resolvedId -mediaType $resolvedType -season $cleanTitle.Season -episode $cleanTitle.Episode -subLang $subLang -showName $resolvedRawName -year $resolvedYear -subdlKey $subdlKey -wyzieKey $wyzieKey

    return [PSCustomObject]@{ Tracks = $tracks; ImdbId = $resolvedId; Name = $resolvedName; Type = $resolvedType }
}

function Map-Slang([string]$lang) {
    $map = @{
        "dual" = "bn,ben,bangla,bengali,en,eng,english"
        "ben"  = "bn,ben,bangla,bengali,en,eng,english"
        "eng"  = "en,eng,english"
        "hin"  = "hi,hin,hindi"
        "spa"  = "es,spa,spanish"
        "ara"  = "ar,ara,arabic"
        "jpn"  = "ja,jpn,japanese"
        "kor"  = "ko,kor,korean"
        "fre"  = "fr,fra,fre,french"
        "ger"  = "de,deu,ger,german"
        "por"  = "pt,por,pob,portuguese"
        "rus"  = "ru,rus,russian"
        "ita"  = "it,ita,italian"
        "tur"  = "tr,tur,turkish"
        "ind"  = "id,ind,indonesian"
    }
    $k = if ($lang) { $lang.Trim().ToLower() } else { "dual" }
    if ($map.ContainsKey($k)) { return $map[$k] }
    $norm = Normalize-SubLang3 $k
    if ($norm) {
        $l2 = Get-Lang2Code $norm
        return "$l2,$norm,en,eng"
    }
    return "bn,ben,bangla,bengali,en,eng,english"
}

function Show-HandlerError([string]$title, [string]$message) {
    Write-Log "POPUP ERROR [$title]: $message"
    if ($DryRun) { return }
    try {
        Add-Type -AssemblyName System.Windows.Forms -ErrorAction SilentlyContinue
        [System.Windows.Forms.MessageBox]::Show($message, $title, "OK", "Error") | Out-Null
    } catch {}
}

function Escape-ArgValue([string]$val) {
    if ($null -eq $val) { return "" }
    return ($val -replace '"', '\"')
}

function Send-MpvIpcCommand([string]$pipeName, [object[]]$cmdArray, [int]$timeoutMs = 1500) {
    $pipe = $null
    try {
        $pipe = New-Object System.IO.Pipes.NamedPipeClientStream(".", $pipeName, [System.IO.Pipes.PipeDirection]::InOut)
        $pipe.Connect($timeoutMs)

        $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
        $json = (@{ command = $cmdArray } | ConvertTo-Json -Compress -Depth 4) + "`n"
        $bytes = $utf8NoBom.GetBytes($json)
        $pipe.Write($bytes, 0, $bytes.Length)
        $pipe.Flush()

        $reader = New-Object System.IO.StreamReader($pipe, $utf8NoBom, $false, 1024, $true)
        $readTask = $reader.ReadLineAsync()
        if ($readTask.Wait($timeoutMs)) {
            $respLine = $readTask.Result
            $reader.Dispose()
            if ($respLine) {
                return ($respLine | ConvertFrom-Json)
            }
        } else {
            $reader.Dispose()
        }
    } catch {
        return $null
    } finally {
        if ($pipe) {
            try { $pipe.Dispose() } catch {}
        }
    }
    return $null
}

function Save-LastMpvPipe([string]$pipeName) {
    if ([string]::IsNullOrWhiteSpace($pipeName)) { return }
    try { Set-Content -Path $LastPipeFile -Value $pipeName -Encoding ASCII -NoNewline } catch {}
}

function Find-AliveMpvPipe {
    $candidates = New-Object System.Collections.Generic.List[string]
    if (Test-Path $LastPipeFile) {
        try {
            $saved = (Get-Content -Path $LastPipeFile -Raw -ErrorAction SilentlyContinue)
            if ($saved) { $saved = $saved.Trim() }
            if ($saved -and -not $candidates.Contains($saved)) { $candidates.Add($saved) }
        } catch {}
    }
    if (-not $candidates.Contains("mpvplay_main")) { $candidates.Add("mpvplay_main") }
    try {
        $pipes = [System.IO.Directory]::GetFiles("\\.\pipe\", "mpvplay_*")
        foreach ($full in ($pipes | Sort-Object -Descending)) {
            $short = $full -replace '^\\\\\.\\pipe\\', ''
            if ($short -and -not $candidates.Contains($short)) { $candidates.Add($short) }
        }
    } catch {}

    foreach ($p in $candidates) {
        $resp = Send-MpvIpcCommand -pipeName $p -cmdArray @("get_property", "pid") -timeoutMs 250
        if ($resp -and $resp.error -eq "success") {
            return $p
        }
    }
    return $null
}

function Find-RunningPotPlayerExe {
    try {
        $proc = Get-Process -Name "PotPlayerMini64", "PotPlayerMini", "PotPlayer64", "PotPlayer" -ErrorAction SilentlyContinue | Select-Object -First 1
        if (-not $proc) { return $null }
        try {
            if ($proc.Path -and (Test-Path $proc.Path)) { return $proc.Path }
        } catch {}
        if ($PotPlayerPath -and (Test-Path $PotPlayerPath)) { return $PotPlayerPath }
    } catch {}
    return $null
}

function Test-SafePotPlayerSubPath([string]$subPath, [switch]$AllowPlanned) {
    if ([string]::IsNullOrWhiteSpace($subPath)) { return $false }
    if ($subPath -match '(?i)^https?://') {
        return ($subPath -match '(?i)\.(srt|vtt|ass|ssa)(\?|#|$)')
    }
    if ($AllowPlanned -and $subPath -match '(?i)\.(srt|vtt|ass|ssa)$') { return $true }
    return [System.IO.File]::Exists($subPath)
}

function Inject-PotPlayerSubtitle([string]$potExe, [string]$subPath, [int]$waitSec = 0) {
    if ([string]::IsNullOrWhiteSpace($potExe) -or -not (Test-Path $potExe)) { return $false }
    if (-not (Test-SafePotPlayerSubPath $subPath)) {
        Write-Log "PotPlayer subtitle skipped (not a local file or direct .srt/.vtt/.ass URL): $subPath"
        return $false
    }

    if ($waitSec -gt 0) {
        $deadline = (Get-Date).AddSeconds($waitSec)
        $windowReady = $false
        while ((Get-Date) -lt $deadline) {
            try {
                $p = Get-Process -Name "PotPlayerMini64", "PotPlayerMini", "PotPlayer64", "PotPlayer" -ErrorAction SilentlyContinue |
                    Where-Object { $_.MainWindowHandle -ne [IntPtr]::Zero } |
                    Select-Object -First 1
                if ($p) {
                    $windowReady = $true
                    break
                }
            } catch {}
            Start-Sleep -Milliseconds 250
        }
        if (-not $windowReady) {
            Write-Log "WARNING: PotPlayer window did not appear in time; skipping post-launch subtitle injection."
            return $false
        }
        # Give PotPlayer a moment to initialize the stream before attaching external subtitle
        Start-Sleep -Milliseconds 1200
    }

    $potInjectArgs = "`"$(Escape-ArgValue $subPath)`" /current"
    Write-Log "Live-injecting subtitle into running PotPlayer: `"$potExe`" $potInjectArgs"
    try {
        Start-Process -FilePath $potExe -ArgumentList $potInjectArgs | Out-Null
        Write-Log "PotPlayer live subtitle injection dispatched OK."
        return $true
    } catch {
        Write-Log "ERROR injecting subtitle into PotPlayer: $($_.Exception.Message)"
        return $false
    }
}

function Build-PotPlayerArgs([string]$targetUrl, [string]$mode, [string]$referer, [string]$origin, [string]$displayTitle, [string]$action, [string]$subPath = "", [switch]$AllowPlannedSub) {
    $potArgs = New-Object System.Collections.Generic.List[string]
    $potArgs.Add("`"$(Escape-ArgValue $targetUrl)`"")
    $potArgs.Add("/user_agent=`"$(Escape-ArgValue $DefaultUA)`"")

    if ($referer -and $mode -ne "page") {
        $potArgs.Add("/referer=`"$(Escape-ArgValue $referer)`"")
    }
    if ($origin -and $mode -ne "page") {
        $potArgs.Add("/headers=`"Origin: $(Escape-ArgValue $origin)`"")
    }
    if ($displayTitle) {
        $safeTitle = $displayTitle.TrimEnd('\')
        if ($safeTitle) {
            $potArgs.Add("/title=`"$(Escape-ArgValue $safeTitle)`"")
        }
    }
    if ($subPath -and (Test-SafePotPlayerSubPath $subPath -AllowPlanned:$AllowPlannedSub)) {
        $potArgs.Add("/sub=`"$(Escape-ArgValue $subPath)`"")
    }
    if ($action -eq "replace") {
        $potArgs.Add("/current")
    } elseif ($action -eq "queue") {
        $potArgs.Add("/add")
    }

    return ($potArgs -join " ")
}

function Build-SubAddCommand([object]$track, [string]$modeFlag) {
    $title = if ($track.Title) { "$($track.Title)" } else { "" }
    $lang  = if ($track.Lang -and $track.Lang -ne "und") { "$($track.Lang)" } else { "" }
    if ($title -and $lang) {
        return @("sub-add", $track.Path, $modeFlag, $title, $lang)
    } elseif ($title) {
        return @("sub-add", $track.Path, $modeFlag, $title)
    }
    return @("sub-add", $track.Path, $modeFlag)
}

function Inject-MpvSubtitles([System.Diagnostics.Process]$mpvProc, [string]$pipeName, [object[]]$tracks, [string]$toastPrefix = "") {
    if (-not $tracks -or $tracks.Count -eq 0) { return }
    Write-Log "Waiting for mpv IPC pipe '\\.\pipe\$pipeName' to inject $($tracks.Count) subtitle(s)..."

    $deadline = (Get-Date).AddSeconds(15)
    $startWait = Get-Date
    $ready = $false
    $existingTracks = @()

    while ((Get-Date) -lt $deadline) {
        if ($mpvProc -and $mpvProc.HasExited) {
            Write-Log "mpv exited before subtitles could be injected."
            return
        }
        $tr = Send-MpvIpcCommand -pipeName $pipeName -cmdArray @("get_property", "track-list") -timeoutMs 800
        if ($tr -and $tr.error -eq "success" -and $tr.data -and $tr.data.Count -gt 0) {
            $existingTracks = @($tr.data)
            $ready = $true
            break
        }
        if (((Get-Date) - $startWait).TotalSeconds -ge 3) {
            $fn = Send-MpvIpcCommand -pipeName $pipeName -cmdArray @("get_property", "filename") -timeoutMs 800
            if ($fn -and $fn.error -eq "success" -and $fn.data) {
                $ready = $true
                break
            }
        }
        Start-Sleep -Milliseconds 250
    }

    if (-not $ready) {
        Write-Log "WARNING: mpv IPC pipe did not become ready in time; skipping live sub-add."
        return
    }

    # Build lookup of already-loaded external subtitle paths so we avoid duplicates
    $loadedByPath = @{}
    foreach ($et in $existingTracks) {
        if ($et.type -eq "sub" -and $et.'external-filename') {
            $key = "$($et.'external-filename')".ToLowerInvariant()
            $loadedByPath[$key] = [int]$et.id
        }
    }

    $added = 0
    for ($i = 0; $i -lt $tracks.Count; $i++) {
        if ($mpvProc -and $mpvProc.HasExited) { break }
        $t = $tracks[$i]
        if (-not $t -or -not $t.Path) { continue }
        $modeFlag = if ($i -eq 0) { "select" } else { "auto" }
        $normPath = "$($t.Path)".ToLowerInvariant()

        if ($loadedByPath.ContainsKey($normPath)) {
            if ($i -eq 0) {
                $sid = $loadedByPath[$normPath]
                $sel = Send-MpvIpcCommand -pipeName $pipeName -cmdArray @("set_property", "sid", $sid) -timeoutMs 1000
                if ($sel -and $sel.error -eq "success") {
                    $added++
                    Write-Log "Selected already-loaded track #$sid ($($t.Title))"
                }
            }
            continue
        }

        $cmd = Build-SubAddCommand -track $t -modeFlag $modeFlag
        $res = Send-MpvIpcCommand -pipeName $pipeName -cmdArray $cmd -timeoutMs 1500
        if ($res -and $res.error -eq "success") {
            $added++
            Write-Log "IPC sub-add ($modeFlag) OK: '$($t.Title)' [$($t.Lang)] -> $($t.Path)"
        } else {
            Write-Log "IPC sub-add ($modeFlag) failed: $($t.Path)"
        }
    }

    if ($added -gt 0) {
        [void](Send-MpvIpcCommand -pipeName $pipeName -cmdArray @("set_property", "sub-visibility", $true) -timeoutMs 800)
        $primaryTitle = if ($tracks[0] -and $tracks[0].Title) { $tracks[0].Title } else { "" }
        $toast = if ($toastPrefix) {
            "$toastPrefix (J to switch)"
        } elseif ($primaryTitle) {
            "Subtitle: $primaryTitle (J to switch)"
        } else {
            "Loaded $added subtitle(s) (press J to switch)"
        }
        [void](Send-MpvIpcCommand -pipeName $pipeName -cmdArray @("show-text", $toast, 3500) -timeoutMs 1000)
    }
}

function Build-MpvArgs([string]$pipeName, [string]$videoUrl, [string]$mode, [int]$ytdlMaxH, [string]$referer, [string]$origin, [string]$subLang, [string]$slangValue, [string]$displayTitle, [object[]]$subTracks) {
    $mpvArgs = New-Object System.Collections.Generic.List[string]
    $mpvArgs.Add("--force-window=yes")
    $mpvArgs.Add("--keep-open=yes")
    $mpvArgs.Add("--hwdec=auto-safe")
    $mpvArgs.Add("--cache=yes")
    $mpvArgs.Add("--demuxer-max-bytes=150MiB")
    $mpvArgs.Add("--demuxer-max-back-bytes=50MiB")

    if ($pipeName) {
        $mpvArgs.Add("--input-ipc-server=\\.\pipe\$pipeName")
    }

    if ($mode -eq "page") {
        $ytdlpPath = Find-YtDlp
        $mpvArgs.Add("--ytdl=yes")
        if ($ytdlpPath) {
            $mpvArgs.Add("--script-opts=ytdl_hook-ytdl_path=`"$(Escape-ArgValue $ytdlpPath)`"")
        } else {
            Write-Log "WARNING: yt-dlp.exe not found; mpv will try its built-in hook."
        }
        $ytdlFmt = "bestvideo[height<=$ytdlMaxH]+bestaudio/best[height<=$ytdlMaxH]/best"
        $mpvArgs.Add("--ytdl-format=`"$ytdlFmt`"")
        $subLangsRaw = switch ($subLang) {
            "dual" { "bn.*,en.*" }
            "ben"  { "bn.*" }
            "eng"  { "en.*" }
            default { "$(Get-Lang2Code $subLang).*,en.*" }
        }
        $mpvArgs.Add("--ytdl-raw-options=write-subs=,write-auto-subs=,sub-langs=`"$subLangsRaw`"")
    } else {
        $mpvArgs.Add("--user-agent=`"$(Escape-ArgValue $DefaultUA)`"")
        if ($referer) {
            $mpvArgs.Add("--referrer=`"$(Escape-ArgValue $referer)`"")
        }
        if ($origin) {
            $mpvArgs.Add("--http-header-fields=`"Origin: $(Escape-ArgValue $origin)`"")
        }
    }

    $mpvArgs.Add("--alang=en,eng,english")
    $mpvArgs.Add("--slang=$slangValue")
    $mpvArgs.Add("--sub-font=`"Kalpurush`"")
    $mpvArgs.Add("--sub-codepage=utf8")
    $mpvArgs.Add("--sub-visibility=yes")
    $mpvArgs.Add("--sub-auto=fuzzy")

    if ($displayTitle) {
        $mpvArgs.Add("--force-media-title=`"$(Escape-ArgValue $displayTitle)`"")
    }

    # Only attach local clean-named files if explicitly requested (DryRun); live launches inject via IPC sub-add with title + lang
    if ($subTracks) {
        foreach ($st in $subTracks) {
            if ($st -and $st.Path) {
                $mpvArgs.Add("--sub-file=`"$(Escape-ArgValue $st.Path)`"")
            }
        }
    }

    $mpvArgs.Add("`"$(Escape-ArgValue $videoUrl)`"")
    return ($mpvArgs -join " ")
}

function Resolve-SingleRemoteSubtitle([string]$url, [string]$explicitName, [string]$explicitLang, [string]$source, [string]$subReferer) {
    if ([string]::IsNullOrWhiteSpace($url)) { return $null }

    $innerUrl = Get-UnwrappedSubtitleUrl $url
    $baseName = Get-CleanSubtitleBaseName -explicitName $explicitName -url $url -fallbackLabel $source
    $lang3 = Normalize-SubLang3 $explicitLang
    if (-not $lang3) {
        $safeLangText = if ($innerUrl -ne $url) { "$explicitName $baseName $innerUrl" } else { "$explicitName $baseName" }
        $lang3 = Infer-Lang3FromText $safeLangText
    }
    $srcLabel = if (-not [string]::IsNullOrWhiteSpace($source)) { $source.Trim() } else { "Subtitle" }

    # HLS subtitle playlist (.m3u8) streams directly in mpv with clean title + lang
    if ($url -match '(?i)\.m3u8(\?|#|$)') {
        return (New-TrackObj -path $url -baseName $baseName -lang3 $lang3 -source $srcLabel)
    }

    $guessExt = if ($innerUrl -match '(?i)\.(vtt|ass|ssa)(\?|#|$)') { ".$($matches[1].ToLower())" }
                elseif ($url -match '(?i)\.(vtt|ass|ssa)(\?|#|$)') { ".$($matches[1].ToLower())" }
                else { ".srt" }

    $destPath = New-SubtitleDestPath -baseName $baseName -lang3 $lang3 -source $srcLabel -ext $guessExt
    if ($DryRun) {
        return (New-TrackObj -path $destPath -baseName $baseName -lang3 $lang3 -source $srcLabel)
    }

    $saved = Download-SubtitleFile -url $url -destPath $destPath -referer $subReferer
    if ($saved) {
        return (New-TrackObj -path $saved -baseName $baseName -lang3 $lang3 -source $srcLabel)
    }
    Write-Log "Direct download failed for '$url'; falling back to stream URL with clean title."
    return (New-TrackObj -path $url -baseName $baseName -lang3 $lang3 -source $srcLabel)
}

function Resolve-Subtitles {
    $resTracks = New-Object System.Collections.Generic.List[object]
    $resObj = $null
    $resMode = "none"

    if ($chosenSubUrl) {
        $resMode = "chosenSubUrl"
        Write-Log "Using chosenSubUrl override (skipping auto-search)."
        $src = if ($chosenSubSource) { $chosenSubSource } else { "External" }
        $ref = if ($chosenSubReferer) { $chosenSubReferer } elseif ($src -eq "Site") { $referer } else { "" }
        $track = Resolve-SingleRemoteSubtitle -url $chosenSubUrl -explicitName $chosenSubName -explicitLang $chosenSubLang -source $src -subReferer $ref
        if ($track) { $resTracks.Add($track) }
        $resObj = [PSCustomObject]@{ Tracks = $resTracks; ImdbId = $(if ($imdbId) { $imdbId } else { $null }); Name = $null; Type = $imdbType }
        return [PSCustomObject]@{ Tracks = $resTracks; Result = $resObj; Mode = $resMode }
    }

    # Resolve Site Subtitle first (locally downloaded with clean human-readable filename & track metadata)
    $siteTrack = $null
    if ($subUrl) {
        $sRef = if ($siteSubReferer) { $siteSubReferer } else { $referer }
        $siteTrack = Resolve-SingleRemoteSubtitle -url $subUrl -explicitName $subName -explicitLang $siteSubLang -source "Site" -subReferer $sRef
    }

    $extTracks = New-Object System.Collections.Generic.List[object]
    if ($autoSub -and $imdbId) {
        $resMode = "imdbId"
        Write-Log "Using exact IMDB ID override '$imdbId' [$imdbType]."
        if (-not $DryRun) {
            $fetched = Fetch-SubsByImdbId -imdbId $imdbId -mediaType $imdbType -season $cleanTitle.Season -episode $cleanTitle.Episode -subLang $subLang -showName $cleanTitle.Query -year $cleanTitle.Year -subdlKey $subdlKey -wyzieKey $wyzieKey
            foreach ($t in $fetched) { $extTracks.Add($t) }
        }
        $resObj = [PSCustomObject]@{ Tracks = $extTracks; ImdbId = $imdbId; Name = $null; Type = $imdbType }
    } elseif ($isSocialPage) {
        $resMode = "ytdl"
        Write-Log "Social/platform page mode: using yt-dlp site subtitles."
    } elseif ($autoSub -and -not [string]::IsNullOrWhiteSpace($cleanTitle.Query)) {
        $resMode = "auto"
        if (-not $DryRun) {
            $resObj = Fetch-AutoSubtitles -cleanTitle $cleanTitle -subLang $subLang -subdlKey $subdlKey -wyzieKey $wyzieKey
            foreach ($t in $resObj.Tracks) { $extTracks.Add($t) }
        }
    }

    # Order tracks cleanly:
    # If siteTrack matches user's primary desired language (or no external tracks found), put siteTrack first
    $wantPrimary = if ($subLang -eq "dual") { "ben" } else { Normalize-SubLang3 $subLang }
    $siteMatchesPrimary = ($siteTrack -and $wantPrimary -and $siteTrack.Lang -eq $wantPrimary)
    if ($siteTrack -and ($siteMatchesPrimary -or $extTracks.Count -eq 0)) {
        $resTracks.Add($siteTrack)
        foreach ($et in $extTracks) { $resTracks.Add($et) }
    } else {
        foreach ($et in $extTracks) { $resTracks.Add($et) }
        if ($siteTrack) { $resTracks.Add($siteTrack) }
    }

    if ($resMode -eq "none" -and $siteTrack) { $resMode = "site" }
    return [PSCustomObject]@{ Tracks = $resTracks; Result = $resObj; Mode = $resMode }
}

# --- Start ---
if (-not $DryRun) {
    try { Set-Content -Path $LogFile -Value "" -Encoding UTF8 } catch {}
}
Cleanup-OldSubtitles
Write-Log "Received URI length: $($Uri.Length)"

if ([string]::IsNullOrWhiteSpace($Uri)) {
    Write-Log "ERROR: Empty URI received."
    exit 1
}

try {
    if ($Uri -match '[?&]d=([^&#]+)') {
        $dParam = [System.Uri]::UnescapeDataString($matches[1]).Trim().TrimEnd('/')
    } else {
        throw "Missing 'd' query parameter in URI."
    }

    $jsonStr = Decode-Base64Url $dParam
    $payload = $jsonStr | ConvertFrom-Json
} catch {
    Write-Log "ERROR decoding payload: $($_.Exception.Message)"
    exit 1
}

$action           = if ($payload.action)           { "$($payload.action)".Trim().ToLower() } else { "new" }
if ($action -notin @("new", "replace", "queue", "inject-sub")) { $action = "new" }

$videoUrl = if ($payload.url) { "$($payload.url)".Trim() } else { "" }
if ($action -ne "inject-sub" -and [string]::IsNullOrWhiteSpace($videoUrl)) {
    Write-Log "ERROR: Payload missing video url."
    exit 1
}

$referer          = if ($payload.referer)          { "$($payload.referer)".Trim() } else { "" }
$origin           = if ($payload.origin)           { "$($payload.origin)".Trim()  } else { "" }
if (-not $origin -and $referer) {
    $origin = Get-OriginFromUrl $referer
}
$rawTitle         = if ($payload.title)            { "$($payload.title)".Trim() } else { "" }
$subUrl           = if ($payload.subUrl)           { "$($payload.subUrl)".Trim() } else { "" }
$subName          = if ($payload.subName)          { "$($payload.subName)".Trim() } else { "" }
$siteSubLang      = if ($payload.siteSubLang)      { "$($payload.siteSubLang)".Trim().ToLower() } else { "" }
$siteSubReferer   = if ($payload.siteSubReferer)   { "$($payload.siteSubReferer)".Trim() } else { "" }
$subLang          = if ($payload.subLang)          { "$($payload.subLang)".Trim().ToLower() } else { "dual" }
$autoSub          = if ($null -ne $payload.autoSub) { [bool]$payload.autoSub } else { $true }
$player           = if ($payload.player)           { "$($payload.player)".Trim().ToLower() } else { "mpv" }
$imdbId           = if ($payload.imdbId)           { "$($payload.imdbId)".Trim() } else { "" }
$imdbType         = if ($payload.imdbType)         { "$($payload.imdbType)".Trim().ToLower() } else { "movie" }
$chosenSubUrl     = if ($payload.chosenSubUrl)     { "$($payload.chosenSubUrl)".Trim() } else { "" }
$chosenSubName    = if ($payload.chosenSubName)    { "$($payload.chosenSubName)".Trim() } else { "" }
$chosenSubLang    = if ($payload.chosenSubLang)    { "$($payload.chosenSubLang)".Trim().ToLower() } else { "" }
$chosenSubSource  = if ($payload.chosenSubSource)  { "$($payload.chosenSubSource)".Trim() } else { "" }
$chosenSubReferer = if ($payload.chosenSubReferer) { "$($payload.chosenSubReferer)".Trim() } else { "" }
$subdlKey         = if ($payload.subdlKey)         { "$($payload.subdlKey)".Trim() } else { "" } # NEVER log
$wyzieKey         = if ($payload.wyzieKey)         { "$($payload.wyzieKey)".Trim() } else { "" } # NEVER log
$subLabel         = if ($payload.subLabel)         { "$($payload.subLabel)".Trim() } else { "" }
$mode             = if ($payload.mode)             { "$($payload.mode)".Trim().ToLower() } else { "stream" }
$ytdlMaxH         = if ($null -ne $payload.ytdlMaxHeight -and "$($payload.ytdlMaxHeight)" -match '^\d+$') { [int]$payload.ytdlMaxHeight } else { 1080 }
if ($ytdlMaxH -lt 240 -or $ytdlMaxH -gt 4320) { $ytdlMaxH = 1080 }

$cleanTitle = Clean-MediaTitle -rawTitle $rawTitle -seasonIn $payload.season -episodeIn $payload.episode

Write-Log "Decoded URL: $videoUrl"
Write-Log "Mode: $mode | Action: $action | MaxH: $ytdlMaxH | Referer: $referer | Origin: $origin"
Write-Log "Player: $player | AutoSub: $autoSub | Lang: $subLang | SubDL: $([bool]$subdlKey) | Wyzie: $([bool]$wyzieKey)"
Write-Log "Cleaned Title: '$($cleanTitle.Query)' | Year: $($cleanTitle.Year) | S$($cleanTitle.Season)E$($cleanTitle.Episode)"
if ($imdbId)       { Write-Log "Override IMDB: $imdbId ($imdbType)" }
if ($chosenSubUrl) { Write-Log "Override chosenSubUrl: $chosenSubUrl | Name: '$chosenSubName' | Lang: '$chosenSubLang' | Source: '$chosenSubSource'" }
if ($subUrl)       { Write-Log "Captured Site Sub URL: $subUrl | Name: '$subName' | Lang: '$siteSubLang'" }

$isSocialPage = ($mode -eq "page") -and (Test-SocialPlatformUrl $videoUrl)
$slangValue = Map-Slang $subLang

# --- Live Subtitle Injection into Running mpv or PotPlayer (Zero Restart!) ---
if ($action -eq "inject-sub") {
    $targetKind = $null
    $targetMpvPipe = $null
    $targetPotExe = $null

    if (-not $DryRun) {
        if ($player -eq "potplayer") {
            $targetPotExe = Find-RunningPotPlayerExe
            if ($targetPotExe) {
                $targetKind = "potplayer"
            } else {
                $targetMpvPipe = Find-AliveMpvPipe
                if ($targetMpvPipe) { $targetKind = "mpv" }
            }
        } else {
            $targetMpvPipe = Find-AliveMpvPipe
            if ($targetMpvPipe) {
                $targetKind = "mpv"
            } else {
                $targetPotExe = Find-RunningPotPlayerExe
                if ($targetPotExe) { $targetKind = "potplayer" }
            }
        }

        if (-not $targetKind) {
            Write-Log "inject-sub: no running mpv IPC pipe or PotPlayer window found; subtitle stays locked for next Play."
            exit 0
        }
    } else {
        $targetKind = if ($player -eq "potplayer") { "potplayer" } else { "mpv" }
    }

    $resolved = Resolve-Subtitles
    $toInject = @($resolved.Tracks | Where-Object { $_ -and $_.Path })

    if ($DryRun) {
        $first = if ($toInject.Count -gt 0) { $toInject[0] } else { $null }
        $ipcSample = if ($first) { (@{ command = (Build-SubAddCommand -track $first -modeFlag "select") } | ConvertTo-Json -Compress) } else { "" }
        Write-Output "DRYRUN OK | Action: inject-sub | Target: $targetKind | Mode: $($resolved.Mode) | Subs ready: $($toInject.Count)"
        if ($first) {
            Write-Output "TRACK[0] | Title: $($first.Title) | Lang: $($first.Lang) | File: $(Split-Path -Leaf $first.Path)"
            if ($targetKind -eq "mpv") { Write-Output "MPV_IPC: $ipcSample" }
            else { Write-Output "POT_ARGS: `"$($first.Path)`" /current" }
        }
        exit 0
    }

    if ($toInject.Count -eq 0) {
        Write-Log "inject-sub: no subtitle files resolved."
        if ($targetKind -eq "mpv" -and $targetMpvPipe) {
            [void](Send-MpvIpcCommand -pipeName $targetMpvPipe -cmdArray @("show-text", "No subtitle found to inject", 2500) -timeoutMs 800)
        }
        exit 0
    }

    if ($targetKind -eq "mpv") {
        $toastMsg = if ($toInject[0].Title) { "Subtitle: $($toInject[0].Title)" } elseif ($subLabel) { "Subtitle: $subLabel" } else { "Loaded $($toInject.Count) subtitle(s)" }
        Write-Log "Live-injecting $($toInject.Count) subtitle(s) into mpv pipe '$targetMpvPipe'."
        Inject-MpvSubtitles -mpvProc $null -pipeName $targetMpvPipe -tracks $toInject -toastPrefix $toastMsg
        exit 0
    }

    if ($targetKind -eq "potplayer") {
        $potSubFile = $toInject[0].Path
        $ok = Inject-PotPlayerSubtitle -potExe $targetPotExe -subPath $potSubFile -waitSec 0
        if (-not $ok) { exit 1 }
        exit 0
    }
    exit 0
}

# --- Auto-fallback between mpv and PotPlayer if the requested player is not installed ---
if (-not $DryRun -and $action -ne "inject-sub") {
    if ($player -ne "potplayer") {
        $detectedMpv = Find-Mpv
        if (-not $detectedMpv) {
            if ($PotPlayerPath -and (Test-Path $PotPlayerPath)) {
                Write-Log "mpv.exe not found; auto-falling back to PotPlayer ($PotPlayerPath)."
                $player = "potplayer"
            } else {
                Show-HandlerError "Web to External Play - Player Not Found" "Neither mpv nor PotPlayer was found on this PC.`n`nInstall PotPlayer (https://potplayer.daum.net/) or mpv:`nwinget install --id shinchiro.mpv -e"
                exit 1
            }
        }
    } elseif (-not $PotPlayerPath -or -not (Test-Path $PotPlayerPath)) {
        $detectedMpv = Find-Mpv
        if ($detectedMpv) {
            Write-Log "PotPlayer not found; auto-falling back to mpv ($detectedMpv)."
            $player = "mpv"
        } else {
            Show-HandlerError "Web to External Play - Player Not Found" "Neither PotPlayer nor mpv was found on this PC.`n`nInstall PotPlayer (https://potplayer.daum.net/) or mpv:`nwinget install --id shinchiro.mpv -e"
            exit 1
        }
    }
}

# --- Instant-Launch Path for PotPlayer (opens immediately, injects subtitles after!) ---
if ($player -eq "potplayer" -and -not $DryRun) {
    if (-not $PotPlayerPath -or -not (Test-Path $PotPlayerPath)) {
        Write-Log "ERROR: PotPlayer not found on this PC. Install PotPlayer from https://potplayer.daum.net/"
        exit 1
    }

    $targetPotUrl = $videoUrl
    if ($mode -eq "page") {
        $ytdlpPath = Find-YtDlp
        if ($ytdlpPath) {
            try {
                Write-Log "Resolving direct URL for PotPlayer via yt-dlp (max ${ytdlMaxH}p)..."
                $fmt = "best[height<=$ytdlMaxH][ext=mp4]/best[height<=$ytdlMaxH]/best"
                $resolvedUrl = (& $ytdlpPath --no-playlist -f $fmt -g "$videoUrl" 2>$null | Select-Object -First 1)
                if ($resolvedUrl -and "$resolvedUrl" -match '^https?://') {
                    $targetPotUrl = "$resolvedUrl".Trim()
                    Write-Log "yt-dlp resolved PotPlayer URL."
                }
            } catch {
                Write-Log "yt-dlp resolve failed for PotPlayer: $($_.Exception.Message)"
            }
        } else {
            Write-Log "WARNING: yt-dlp.exe not found; passing page URL directly to PotPlayer."
        }
    }

    $initialTitle = if ($cleanTitle.Query) { $cleanTitle.Query } else { $rawTitle }
    $potArgString = Build-PotPlayerArgs -targetUrl $targetPotUrl -mode $mode -referer $referer -origin $origin -displayTitle $initialTitle -action $action
    Write-Log "Instant-launching PotPlayer (direct): `"$PotPlayerPath`" $potArgString"

    try {
        Start-Process -FilePath $PotPlayerPath -ArgumentList $potArgString | Out-Null
        Write-Log "Launched PotPlayer immediately."
    } catch {
        Write-Log "ERROR launching PotPlayer: $($_.Exception.Message)"
        exit 1
    }

    # Resolve & download subtitles in the background, then live-inject via /current
    $resolved = Resolve-Subtitles
    $toInject = @($resolved.Tracks | Where-Object { $_ -and $_.Path })
    if ($toInject.Count -gt 0) {
        $targetExe = Find-RunningPotPlayerExe
        if (-not $targetExe) { $targetExe = $PotPlayerPath }
        [void](Inject-PotPlayerSubtitle -potExe $targetExe -subPath $toInject[0].Path -waitSec 6)
    }
    exit 0
}

# --- Instant-Launch / Reuse / Queue Path for mpv ---
if ($player -ne "potplayer" -and -not $DryRun) {
    $mpvPath = Find-Mpv
    if (-not $mpvPath) {
        Write-Log "ERROR: mpv.exe not found."
        exit 1
    }

    $mainPipe = "mpvplay_main"
    $alivePipe = Find-AliveMpvPipe
    $existingResp = if ($alivePipe -eq $mainPipe) { @{ error = "success" } } else { Send-MpvIpcCommand -pipeName $mainPipe -cmdArray @("get_property", "pid") -timeoutMs 200 }
    $mainAlive = ($existingResp -and $existingResp.error -eq "success")
    $targetPipe = if ($alivePipe) { $alivePipe } else { $mainPipe }
    $initialTitle = if ($cleanTitle.Query) { $cleanTitle.Query } else { $rawTitle }

    if ($alivePipe -and ($action -eq "replace" -or $action -eq "queue")) {
        $optParts = New-Object System.Collections.Generic.List[string]
        if ($initialTitle) {
            $safeTitle = $initialTitle -replace ',', ' '
            $optParts.Add("force-media-title=$safeTitle")
        }
        if ($mode -ne "page") {
            if ($referer) { $optParts.Add("referrer=$referer") }
            if ($origin)  { $optParts.Add("http-header-fields=Origin: $origin") }
        }
        $fileOpts = $optParts -join ","
        $loadFlag = if ($action -eq "queue") { "append-play" } else { "replace" }

        $cmdArr = if ($fileOpts) {
            @("loadfile", $videoUrl, $loadFlag, -1, $fileOpts)
        } else {
            @("loadfile", $videoUrl, $loadFlag)
        }
        $loadRes = Send-MpvIpcCommand -pipeName $targetPipe -cmdArray $cmdArr -timeoutMs 2000
        if ($loadRes -and $loadRes.error -eq "success") {
            Save-LastMpvPipe $targetPipe
            $toast = if ($action -eq "queue") { "Queued: $initialTitle" } else { "Playing: $initialTitle" }
            [void](Send-MpvIpcCommand -pipeName $targetPipe -cmdArray @("show-text", $toast, 2500) -timeoutMs 800)
            Write-Log "Sent '$loadFlag' to existing mpv on $targetPipe OK."

            if ($action -eq "replace") {
                $resolved = Resolve-Subtitles
                $toInject = @($resolved.Tracks | Where-Object { $_ -and $_.Path })
                if ($toInject.Count -gt 0) {
                    Inject-MpvSubtitles -mpvProc $null -pipeName $targetPipe -tracks $toInject
                }
            }
            exit 0
        }
        Write-Log "Existing mpv did not accept '$loadFlag'; launching new window."
    }

    # Instant-launch mpv WITHOUT raw --sub-file=<base64_url>; inject all clean-named tracks over IPC!
    $pipeName = if (-not $mainAlive) { $mainPipe } else { "mpvplay_${PID}_$([guid]::NewGuid().ToString('N').Substring(0, 8))" }
    $argString = Build-MpvArgs -pipeName $pipeName -videoUrl $videoUrl -mode $mode -ytdlMaxH $ytdlMaxH -referer $referer -origin $origin -subLang $subLang -slangValue $slangValue -displayTitle $initialTitle -subTracks @()
    Write-Log "Instant-launching mpv ($pipeName): `"$mpvPath`" $argString"

    try {
        $mpvProc = Start-Process -FilePath $mpvPath -ArgumentList $argString -PassThru
        Save-LastMpvPipe $pipeName
        Write-Log "Launched mpv PID $($mpvProc.Id) immediately."
    } catch {
        Write-Log "ERROR launching mpv: $($_.Exception.Message)"
        exit 1
    }

    $resolved = Resolve-Subtitles
    $toInject = @($resolved.Tracks | Where-Object { $_ -and $_.Path })
    if ($toInject.Count -gt 0) {
        Inject-MpvSubtitles -mpvProc $mpvProc -pipeName $pipeName -tracks $toInject
    }
    exit 0
}

# --- DryRun Path (PotPlayer or mpv) ---
$resolved = Resolve-Subtitles
$subTracks = @($resolved.Tracks | Where-Object { $_ -and $_.Path })
$subResult = $resolved.Result
$subMode = $resolved.Mode

if ($player -eq "potplayer") {
    if (-not $PotPlayerPath -or -not (Test-Path $PotPlayerPath)) {
        Write-Log "ERROR: PotPlayer not found on this PC."
        exit 1
    }

    $displayTitle = if ($subResult -and $subResult.Name) { $subResult.Name } elseif ($cleanTitle.Query) { $cleanTitle.Query } else { $rawTitle }
    $potSub = if ($subTracks.Count -gt 0) { $subTracks[0].Path } else { "" }
    $potSubSafe = [bool]($potSub -and (Test-SafePotPlayerSubPath $potSub -AllowPlanned:$DryRun))
    $potArgString = Build-PotPlayerArgs -targetUrl $videoUrl -mode $mode -referer $referer -origin $origin -displayTitle $displayTitle -action $action -subPath $potSub -AllowPlannedSub:$DryRun
    Write-Log "Final PotPlayer command (direct): `"$PotPlayerPath`" $potArgString"

    Write-Output "DRYRUN OK | Mode: $mode | Player: potplayer (direct) | Sub passed: $potSubSafe | Total subs: $($subTracks.Count)"
    if ($subTracks.Count -gt 0) {
        Write-Output "TRACK[0] | Title: $($subTracks[0].Title) | Lang: $($subTracks[0].Lang) | File: $(Split-Path -Leaf $subTracks[0].Path)"
    }
    exit 0
}

# DryRun output for mpv
$mpvPath = Find-Mpv
if (-not $mpvPath) {
    Write-Log "ERROR: mpv.exe not found."
    exit 1
}

$pipeName = "mpvplay_${PID}_$([guid]::NewGuid().ToString('N').Substring(0, 8))"
$displayTitle = if ($subResult -and $subResult.Name) { $subResult.Name } elseif ($cleanTitle.Query) { $cleanTitle.Query } else { $rawTitle }
$argString = Build-MpvArgs -pipeName $pipeName -videoUrl $videoUrl -mode $mode -ytdlMaxH $ytdlMaxH -referer $referer -origin $origin -subLang $subLang -slangValue $slangValue -displayTitle $displayTitle -subTracks @()
Write-Log "Final mpv command (clean, subs via IPC): `"$mpvPath`" $argString"

Write-Output "DRYRUN OK | Action: $action | Mode: $subMode | Lang: $subLang | IMDB: $($subResult.ImdbId) | Subs ready: $($subTracks.Count)"
for ($i = 0; $i -lt $subTracks.Count; $i++) {
    $st = $subTracks[$i]
    $flag = if ($i -eq 0) { "select" } else { "auto" }
    $ipcJson = (@{ command = (Build-SubAddCommand -track $st -modeFlag $flag) } | ConvertTo-Json -Compress)
    Write-Output "TRACK[$i] | Title: $($st.Title) | Lang: $($st.Lang) | File: $(Split-Path -Leaf $st.Path)"
    Write-Output "MPV_IPC[$i]: $ipcJson"
}
exit 0
