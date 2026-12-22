"""Only evaluate this run's outputs. The C03 ID fixture is an input."""
import os,sys
if not __debug__: raise RuntimeError('Assertions required')

import json
from pathlib import Path
root=Path('proof')
stamp=root/'.start'
if not os.environ.get('MF_RUN') or not stamp.exists() or stamp.read_text()!=os.environ['MF_RUN']:
    sys.exit('Run npm test to generate fresh evidence in an isolated directory')
def read(name):
    file=root/'integrity'/(name+'.json')
    if name!='preflight': assert file.stat().st_mtime_ns>=stamp.stat().st_mtime_ns,name
    return json.loads(file.read_text())
a,b,c,d=map(read,['anatomy','whole-body','contact','digits'])
base=read('preflight')
assert list(b['postures'])==base['ids'] and len(b['postures'])==49
assert len(b['toeChecks'])==28 and all(min(v.values())>.001 for v in b['toeChecks'].values())
assert len(d['cases'])==16 and len(d['tests'])==30 and d['min']>=0
assert all(n['parent']==a['nodes'][k]['parent'] for k,n in base['reference']['local'].items())
assert all(u['bounded'] for v in a['nodes'].values() for pair in v['axes'] if pair for u in pair)
assert all(t['failures']==0 and t['drift']<1e-6 for t in c['motion'].values())
for name,p in b['postures'].items():
 assert not p['warnings'] and p['lengthError']<1e-7 and all(p['locked']),name
 assert p['geometry']['low']>-.001 and p['clearance']['minimum']>=0,name
 assert all(v['digitClearance']>=0 for v in p['limbs']),name
assert all(b['postures']['Yoga.'+p]['margin']>0 for p in ['Bridge','Tree','WarriorThree'])
for name,t in b['trials'].items():
 assert t['minimum']>-.001 and t['seat']>-.001 and t['wall']>-.001 and t['clearance']>=0,name
 assert t['stretch']<1e-7 and t['rotation']<12 and t['delta']<.09 and not t['warningFrames'],name
 assert t['drift']<.0001 and t['maxTarget']<.002,name
for panel in ['Regions','Turnaround']:assert read('diagnostics')[panel]['matchingProjectionPairs']==12
for trial in read('study-ui').values():assert len(trial['studies'])==8 and trial['comparisonPixelDelta']>100 and not trial['errors']
for trial in ['desktop','phone']:
 assert not read('hand-ui')[trial]['errors'] and read('browser')[trial]['timeline']
assert len(read('kinematics')['library'])==49
assert len(b['trials'])>=8
for name in ('measurements','surface'):
    p=root/'muscle'/(name+'.json')
    assert p.stat().st_mtime_ns>=stamp.stat().st_mtime_ns
    assert set(json.loads(p.read_text()))=={'jump','curl','land'}
print('Fresh pose, joint, hand, foot, contact, movement, projection and browser checks passed')
