Set-Location 'C:\Users\ilias\Downloads\Seeye\content-guard'
$seeyeReleaseOut = Join-Path $env:TEMP ('seeye-release24-' + [guid]::NewGuid().ToString() + '.json')
$seeyeReleaseArgs = @(
    'scripts/release24.py',
    '--mock',
    'docs/milestone2.4/bounded-mock-1791928936256.json',
    '--real',
    'docs/milestone2.4/bounded-real-1791928875773.json',
    '--pixels',
    'docs/milestone2.4/bounded-mock-1791928936256-pixels.json',
    '--real-pixels',
    'docs/milestone2.4/bounded-real-1791928875773-pixels.json',
    '--stale',
    'docs/milestone2.4/bounded-stale-1791929201041.json',
    '--unit',
    'docs/milestone2.4/unit-1791929425080.json',
    '--isolation',
    'docs/milestone2.4/isolation-1791929045199.json',
    '--attempts',
    'docs/milestone2.4/attempts.json'
)
& .\.venv\Scripts\python.exe @seeyeReleaseArgs --output $seeyeReleaseOut
Write-Output $seeyeReleaseOut
# Exit code 1: failed release gate; 2: blocked release. Neither authorizes launch.
