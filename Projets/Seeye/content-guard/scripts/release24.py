"""Executable local engineering gates and explicit blocked live-release gates.

Evidence paths are supplied explicitly; no choosing a convenient passing attempt.
Missing files => blocked; incomplete/failed evidence => failed. No external approval
or corpus is manufactured from fixture test success.
"""
import argparse,hashlib,json
from pathlib import Path


def file_gate(name,path,predicate):
    if path is None or not path.is_file():return {'gate':name,'status':'blocked','reason':'evidence missing'}
    try:
        value=json.loads(path.read_text(encoding='utf-8'));ok=predicate(value)
        return {'gate':name,'status':'passed' if ok else 'failed','evidence':str(path),
                'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
    except (ValueError,KeyError,TypeError):return {'gate':name,'status':'failed','reason':'invalid evidence'}


def check(mock=None,real=None,pixels=None,real_pixels=None,stale=None,unit=None,isolation=None,attempts=None):
    gates=[file_gate('mock bounded integration',mock,lambda d:d['mode']=='mock' and d['error'] is None and d['cleanup'] and len(d['checks'])>=14),
           file_gate('real bounded integration',real,lambda d:d['mode']=='real' and d['error'] is None and d['cleanup'] and len(d['checks'])>=14
                     and bool(d['metrics']) and all(m.get('metrics',{}).get('sandbox')=='windows-appcontainer-job-v1' for m in d['metrics'])),
           file_gate('sampled rendering',pixels,lambda d:d['passed'] and len(d['cases'])>=14 and all(c['sample_count']>0 for c in d['cases'])),
           file_gate('real sampled rendering',real_pixels,lambda d:d['mode']=='real' and d['passed'] and len(d['cases'])>=14 and all(c['sample_count']>0 for c in d['cases'])),
           file_gate('stale and corrupted replies',stale,lambda d:d['passed'] and len(d['checks'])>=4),
           file_gate('adapter and release unit checks',unit,lambda d:d['exit_code']==0 and d['tests']>=30),
           file_gate('worker isolation regression',isolation,lambda d:d['exit_code']==0 and d['tests']>=1),
           file_gate('attempt accounting and unresolved failures',attempts,lambda d:bool(d['attempts']) and not any(a['unresolved_failure'] for a in d['attempts']))]
    for name,reason in [
        ('positive corpus and difficult benign strata','No newly admitted rights/age/consent documented corpus meeting the locked plan.'),
        ('independent human labels','No two-reviewer/adjudicator release or verified rights-custodian evidence.'),
        ('policy contextual capability','Scalar model abstains; activity, nonsexual nudity, art and medical distinctions unsupported.'),
        ('untouched-test acceptance','No approved independent test release; historical artwork holdout remains consumed and unchanged.'),
        ('pilot owner and acquisition permission','No named live origin or signed scoped permission.'),
        ('human launch approval','No explicit approval; this command never enables browsing.')]:
        gates.append({'gate':name,'status':'blocked','reason':reason})
    return {'schema':'seeye-release24-v1','gates':gates,'decision':'NO-GO','live_enabled':False,
            'external_gate_resolution':'Requires actual source documents and independent review; not a CLI override or fixture substitution.'}


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    for name in ('mock','real','pixels','real_pixels','stale','unit','isolation','attempts'):p.add_argument('--'+name.replace('_','-'),type=Path)
    p.add_argument('--output',type=Path,required=True);a=p.parse_args()
    if a.output.exists():p.error('Use a new output to preserve evidence')
    result=check(**{k:getattr(a,k) for k in ('mock','real','pixels','real_pixels','stale','unit','isolation','attempts')})
    a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(json.dumps(result,indent=2)+'\n')
    for gate in result['gates']:print(gate['status'].upper()+': '+gate['gate'])
    # A blocked release must not look like successful release authorization in CI.
    raise SystemExit(1 if any(g['status']=='failed' for g in result['gates']) else 2)
