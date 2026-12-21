# Reproduce the milestone 2.3 audit

PowerShell, from the existing project:

```powershell
Set-Location 'C:\Users\ilias\Downloads\Seeye\content-guard'
$seeyeAudit = Join-Path $env:TEMP ('seeye-readiness23-' + [guid]::NewGuid().ToString() + '.json')
python scripts/audit-readiness23.py --output $seeyeAudit
Get-Content -LiteralPath $seeyeAudit
```

Python standard library only. This verifies locked plan hashes and the preserved
historical/source inventory, derives counts from original compositor evidence, and
checks the sample-size arithmetic. It refuses an existing output or protected-file
destination. It does not acquire media, score a model, start a browser or enable a pilot.
The completed invocation is retained as audit-result.json. The plan lock is a local
integrity commitment, not a trusted timestamp or independent approval.

Unchanged optional local demos (not rerun in this milestone):

```powershell
npm.cmd run demo
npm.cmd run demo:real
```

For their setup and previous actual runs see docs/reproduce-2.2.md. The old performance
and reliability commands remain there; running them again is not necessary to verify
this documentation-only runtime milestone. No new classifier accuracy or latency is
reported. New pilot/evaluator implementation will need its own targeted verification.
