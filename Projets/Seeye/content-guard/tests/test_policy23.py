import importlib.util
import math
from pathlib import Path
import pytest

spec=importlib.util.spec_from_file_location('policy23',Path(__file__).resolve().parents[1]/'scripts/evaluate23.py')
p=importlib.util.module_from_spec(spec);spec.loader.exec_module(p)

@pytest.mark.parametrize('score,candidate',[(0,'allow'),(.15,'allow'),(.5,'uncertain'),(.85,'conceal'),(1,'conceal')])
def test_score_is_not_context(score,candidate):
    result=p.adapt({'score':score})
    assert result['score_threshold_candidate']==candidate
    assert result['policy_decision']=='uncertain'
    assert not result['contextual_distinctions_supported']

@pytest.mark.parametrize('score',[None,True,-1,2,float('nan'),float('inf'),'0.8'])
def test_invalid_scores(score): assert p.adapt({'score':score})['policy_decision']=='error'

def test_errors_and_abstentions_count_as_misses():
    rows=[{'truth':'conceal','prediction':x} for x in ['conceal','allow','uncertain','error','unsupported']]
    m=p.metrics(rows,'prediction')
    assert m['rates']['recall']['value']==.2
    assert m['rates']['false_negative_nonconceal']['value']==.8
    assert m['rates']['decided_coverage']['value']==.4
    assert m['rates']['false_positive']['value'] is None

def test_exact_bounds():
    assert p.exact_upper(0,500)==pytest.approx(.008155253137534735)
    assert p.exact_upper(1,10,alpha=.05)==pytest.approx(.3941633024365047)
    assert p.exact_upper(10,10)==1
    assert p.exact_upper(0,0) is None

def test_duplicate_group_rejected():
    with pytest.raises(ValueError,match='independent group'):
        p.evaluate({'kind':'evaluation','rows':[{'id':str(i),'group':'same','truth':'allow','model_output':{'score':.1}} for i in range(2)]})

def test_fixture_can_never_validate_accuracy():
    r=p.evaluate({'kind':'owned-fixture-plumbing','rows':[{'id':'blue','group':'blue','truth':'allow','model_output':{'score':.01}}]})
    assert not r['accuracy_claim_permitted']
    assert r['policy_metrics']['rates']['benign_nonallow']['value']==1
