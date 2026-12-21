import importlib.util,json
from pathlib import Path
s=importlib.util.spec_from_file_location('release24',Path(__file__).resolve().parents[1]/'scripts/release24.py');r=importlib.util.module_from_spec(s);s.loader.exec_module(r)

def test_missing_inputs_are_blocked():
    out=r.check();assert out['decision']=='NO-GO';assert all(g['status']=='blocked' for g in out['gates'])

def test_failed_input_not_passed(tmp_path):
    f=tmp_path/'bad.json';f.write_text(json.dumps({'mode':'mock','error':'timeout','cleanup':True,'checks':['x']*14}))
    assert r.check(mock=f)['gates'][0]['status']=='failed'

def test_fixture_success_does_not_supply_external_approval(tmp_path):
    f=tmp_path/'good.json';f.write_text(json.dumps({'mode':'mock','error':None,'cleanup':True,'checks':['x']*14}))
    out=r.check(mock=f);assert out['gates'][0]['status']=='passed';assert out['gates'][-1]['status']=='blocked';assert out['decision']=='NO-GO'

def test_unresolved_attempt_is_failed_not_hidden(tmp_path):
    f=tmp_path/'attempts.json';f.write_text(json.dumps({'attempts':[{'unresolved_failure':True}]}))
    out=r.check(attempts=f)
    assert next(g for g in out['gates'] if g['gate']=='attempt accounting and unresolved failures')['status']=='failed'
