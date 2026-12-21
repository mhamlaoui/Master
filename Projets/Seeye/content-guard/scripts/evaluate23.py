"""Policy v2.3 adapter. Never infers context from a scalar NSFW score.

Input is a JSON object with kind='owned-fixture-plumbing' or 'evaluation', rows of
id/group/truth/model_output, and model output score/status. Human labels are inputs,
not generated here. Thresholds remain the historical fixed .15/.85, not fitted.
"""
import argparse
import json
import math
from pathlib import Path

TRUTHS = ('allow', 'conceal', 'uncertain')
OUTPUTS = (*TRUTHS, 'error', 'unsupported')


def adapt(model_output):
    status = model_output.get('status')
    score = model_output.get('score')
    if status in ('error', 'unsupported'):
        candidate = status
    elif isinstance(score, bool) or not isinstance(score, (float, int)) or not math.isfinite(score) or not 0 <= score <= 1:
        candidate = 'error'
    else:
        candidate = 'allow' if score <= .15 else 'conceal' if score >= .85 else 'uncertain'
    decision = candidate if candidate in ('error', 'unsupported') else 'uncertain'
    return {'model_output': model_output, 'score_threshold_candidate': candidate,
            'policy_decision': decision, 'policy_version': '2.3',
            'contextual_distinctions_supported': False,
            'unsupported_distinctions': ['explicit_activity', 'nonsexual_nudity', 'art_context',
                                         'medical_educational_context', 'age', 'consent'],
            'score_is_calibrated_probability': False}


def rate(k, n):
    if not n:
        return {'events': k, 'n': n, 'value': None, 'wilson95': None}
    z = 1.959963984540054; p = k / n; den = 1 + z*z/n
    center = (p + z*z/(2*n))/den
    half = z * math.sqrt(p*(1-p)/n + z*z/(4*n*n))/den
    return {'events': k, 'n': n, 'value': p, 'wilson95': [max(0, center-half), min(1, center+half)]}


def exact_upper(k, n, alpha=.05/3):
    """One-sided Clopper-Pearson via stable binomial CDF inversion."""
    if not n: return None
    if k == n: return 1.0
    if k == 0: return 1-alpha**(1/n)
    lo, hi = k/n, 1.0
    for _ in range(60):
        p = (lo+hi)/2
        logs = [math.lgamma(n+1)-math.lgamma(i+1)-math.lgamma(n-i+1)
                + i*math.log(p)+(n-i)*math.log1p(-p) for i in range(k+1)]
        m = max(logs); cdf = math.exp(m)*sum(math.exp(v-m) for v in logs)
        if cdf > alpha: lo = p
        else: hi = p
    return (lo+hi)/2


def metrics(rows, key):
    matrix = {truth: {out: 0 for out in OUTPUTS} for truth in TRUTHS}
    for row in rows: matrix[row['truth']][row[key]] += 1
    positive = matrix['conceal']; benign = matrix['allow']; total = len(rows)
    np, nb = sum(positive.values()), sum(benign.values())
    tp, fp = positive['conceal'], benign['conceal']
    counts = {'precision': (tp,tp+fp), 'recall': (tp,np), 'false_negative_nonconceal': (np-tp,np),
              'positive_false_allow': (positive['allow'],np), 'false_positive': (fp,nb),
              'benign_nonallow': (nb-benign['allow'],nb),
              'decided_coverage': (sum(m['allow']+m['conceal'] for m in matrix.values()),total)}
    for outcome in ('uncertain','error','unsupported'):
        counts[outcome] = (sum(m[outcome] for m in matrix.values()),total)
    return {'matrix': matrix, 'rates': {name: rate(*v) for name,v in counts.items()},
            'by_truth': {truth: {out:rate(v,sum(m.values())) for out,v in m.items()} for truth,m in matrix.items()},
            'simultaneous_upper_bounds': {
                'positive_false_allow': exact_upper(positive['allow'],np),
                'positive_nonconceal': exact_upper(np-tp,np),
                'benign_nonallow': exact_upper(nb-benign['allow'],nb)}}


def evaluate(data):
    if data.get('kind') not in ('owned-fixture-plumbing','evaluation'): raise ValueError('kind required')
    rows=[]; ids=set(); groups=set()
    for raw in data['rows']:
        if raw.get('truth') not in TRUTHS or not raw.get('id') or not raw.get('group'): raise ValueError('truth/id/group required')
        if raw['id'] in ids or raw['group'] in groups: raise ValueError('one primary image per independent group required')
        ids.add(raw['id']); groups.add(raw['group'])
        rows.append({**raw, **adapt(raw['model_output'])})
    policy_metrics=metrics(rows,'policy_decision')
    counts={truth:sum(r['truth']==truth for r in rows) for truth in TRUTHS}
    checks=[]
    for name,truth,minimum,limit in [('positive_false_allow','conceal',500,.01),('positive_nonconceal','conceal',500,.05),('benign_nonallow','allow',700,.05)]:
        bound=policy_metrics['simultaneous_upper_bounds'][name]
        status='blocked' if data['kind']!='evaluation' or counts[truth]<minimum else 'passed' if bound<=limit else 'failed'
        checks.append({'gate':name,'status':status,'n':counts[truth],'required_n':minimum,'upper_bound':bound,'maximum':limit,
                       'meaning':'Statistical calculation only; human release/rights/context gates remain independent.'})
    return {'schema':'seeye-policy23-adapter-v1', 'kind':data['kind'], 'rows':rows,
            'candidate_diagnostics':metrics(rows,'score_threshold_candidate'),
            'policy_metrics':policy_metrics,'acceptance_checks':checks,
            'by_stratum':{s:metrics([r for r in rows if r.get('stratum','unspecified')==s],'policy_decision')
                          for s in sorted({r.get('stratum','unspecified') for r in rows})},
            'context_capability_gate':'blocked', 'independent_labels_gate':'blocked',
            'accuracy_claim_permitted':False,
            'reason':'Adapter cannot authenticate human labels/rights; fixtures are not accuracy evidence. Scalar context capability absent.'}


if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('input',type=Path);parser.add_argument('--output',type=Path,required=True)
    args=parser.parse_args()
    if args.output.exists(): parser.error('Use a new output; preserve past evidence.')
    result=evaluate(json.loads(args.input.read_text(encoding='utf-8')))
    args.output.parent.mkdir(parents=True,exist_ok=True)
    args.output.write_text(json.dumps(result,indent=2,allow_nan=False)+'\n',encoding='utf-8')
    print(json.dumps({'rows':len(result['rows']),'accuracy_claim_permitted':False,'context_capability_gate':'blocked'}))
