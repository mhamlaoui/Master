param([ValidateSet('install','remove')][string]$Mode, [string]$ManifestPath, [string]$ReceiptPath)
$ErrorActionPreference = 'Stop'
$keys = @('HKCU:\Software\Google\Chrome\NativeMessagingHosts\org.seeye.fixture', 'HKCU:\Software\Google\ChromeForTesting\NativeMessagingHosts\org.seeye.fixture')
if ($Mode -eq 'install') {
  foreach ($key in $keys) { if (Test-Path -LiteralPath $key) { throw "Existing native registration found: $key. Refusing to overwrite it." } }
  $created = @()
  try {
    foreach ($key in $keys) { New-Item -Path $key -Force | Out-Null; $created += $key; Set-Item -LiteralPath $key -Value $ManifestPath }
    @{ keys = $created; manifest = $ManifestPath } | ConvertTo-Json | Set-Content -LiteralPath $ReceiptPath
  } catch {
    foreach ($key in $created) { Remove-Item -LiteralPath $key -Force }
    throw
  }
} elseif (Test-Path -LiteralPath $ReceiptPath) {
  $receipt = Get-Content -LiteralPath $ReceiptPath -Raw | ConvertFrom-Json
  foreach ($key in $receipt.keys) {
    if ($key -notin $keys) { throw 'Unexpected key in cleanup receipt' }
    if ((Test-Path -LiteralPath $key) -and (Get-Item -LiteralPath $key).GetValue('') -eq $receipt.manifest) { Remove-Item -LiteralPath $key -Force }
  }
  Remove-Item -LiteralPath $ReceiptPath -Force
}
