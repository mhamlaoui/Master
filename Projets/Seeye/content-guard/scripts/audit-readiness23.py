"""Read-only source/evidence audit; writes only the requested derived report.

Run from any directory: python scripts/audit-readiness23.py --output PATH
No browser, classifier, network, media acquisition or threshold tuning is invoked.
"""
import argparse
import hashlib
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    historical = json.loads((ROOT / 'docs/milestone2.3/preserved-baseline.json').read_text())
    plan = json.loads((ROOT / 'evaluation/milestone2.3/plan-lock.json').read_text())
    protected = {**historical, **plan['sha256']}
    output = args.output.resolve()
    # An audit must not overwrite the evidence it is supposed to verify.
    protected_paths = {(ROOT / name).resolve() for name in protected}
    protected_paths.update({
        (ROOT / 'docs/milestone2.3/preserved-baseline.json').resolve(),
        (ROOT / 'evaluation/milestone2.3/plan-lock.json').resolve(),
        Path(__file__).resolve(),
    })
    if output in protected_paths or output.exists():
        parser.error('Output must be a new file outside the protected evidence/plan files.')
    mismatches = [name for name, expected in protected.items()
                  if not (ROOT / name).is_file() or digest(ROOT / name) != expected]
    raw = ROOT / 'docs/milestone2.2/exposure-parser-final.json'
    evidence = json.loads(raw.read_text())
    active = [case for case in evidence['cases'] if case['expected'] == 'concealed']
    controls = [case for case in evidence['cases'] if case['expected'] == 'visible']
    summary = {
        'source': raw.relative_to(ROOT).as_posix(), 'sha256': digest(raw),
        'cases': len(evidence['cases']), 'active_cases': len(active),
        'active_frames': sum(case['frames'] for case in active),
        'active_exposure_cases': sum(case['exposed_frames'] > 0 for case in active),
        'active_exposed_frames': sum(case['exposed_frames'] for case in active),
        'maximum_active_interframe_gap_ms': max(case['max_frame_gap_ms'] for case in active),
        'captured_frames': evidence['total_frames'],
        'excluded_outside_window_frames': sum(case['discarded_outside_capture_window']
                                              for case in evidence['cases']),
        'visible_controls': len(controls),
        'visible_controls_observed': sum(case['exposed_frames'] > 0 for case in controls),
        'setup_failures': evidence['setup_failures'],
        'run_error': evidence['run_error'], 'failed_cases': evidence['failed_cases'],
    }
    checks = {
        'preserved_files_unchanged': not mismatches,
        'final_case_counts': summary['cases'] == 40 and summary['active_cases'] == 38,
        'active_frames': summary['active_frames'] == 2222,
        'no_observed_active_exposure': summary['active_exposed_frames'] == 0,
        'pause_controls_visible': summary['visible_controls_observed'] == 2,
        'complete_final_attempt': not (evidence['failed_cases'] or evidence['setup_failures']
                                      or evidence['run_error']),
    }
    alpha = 0.05 / 3
    report = {
        'milestone': '2.3', 'kind': 'existing-evidence-and-plan-integrity-audit',
        'historical_files_verified': len(historical), 'plan_files_verified': len(plan['sha256']),
        'mismatches': mismatches, 'checks': checks, 'first_frame': summary,
        'three_gate_alpha': alpha,
        'zero_failure_minimum_n_for_one_percent': math.ceil(math.log(alpha) / math.log(0.99)),
        'zero_failure_upper_bound_at_500': 1 - alpha ** (1 / 500),
        'new_media_acquired_by_audit': 0, 'new_model_runs_by_audit': 0,
        'new_browser_runs_by_audit': 0, 'pilot_enabled_by_audit': False,
        'limitations': ['Hashes establish preservation, not independent labels or consent.',
                        'No observed exposure is not a zero-exposure guarantee.',
                        'Plan locked locally, not externally preregistered.',
                        'Positive recall unvalidated.'],
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({'passed': all(checks.values()), 'report': str(output),
                      'historical_files': len(historical), 'mismatches': mismatches}))
    return 0 if all(checks.values()) else 1


if __name__ == '__main__':
    raise SystemExit(main())
