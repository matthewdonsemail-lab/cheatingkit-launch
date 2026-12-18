# Installs OpenTUI Mono (the CheatingKit site's mono face) for the current user, so Effectcraft can use it.
$dir = Join-Path $env:LOCALAPPDATA 'Microsoft\Windows\Fonts'
New-Item -ItemType Directory -Force $dir | Out-Null
$key = 'HKCU:\Software\Microsoft\Windows NT\CurrentVersion\Fonts'
if (-not (Test-Path $key)) { New-Item -Path $key -Force | Out-Null }
foreach ($f in @(@('OpenTUIMono-regular.ttf', 'OpenTUI Mono (TrueType)'), @('OpenTUIMono-bold.ttf', 'OpenTUI Mono Bold (TrueType)'))) {
  $src = Join-Path $PSScriptRoot $f[0]
  $dst = Join-Path $dir $f[0]
  Copy-Item $src $dst -Force
  New-ItemProperty -Path $key -Name $f[1] -Value $dst -PropertyType String -Force | Out-Null
  Write-Host "installed $dst"
}
