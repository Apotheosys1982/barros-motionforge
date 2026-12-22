"""Verify the source and evidence for the v0.2.1 engineering checkpoint."""
from pathlib import Path
import json,hashlib,datetime
raw=lambda f:Path(f).read_bytes()
digest=lambda f:hashlib.sha256(raw(f)).hexdigest()
load=lambda f:json.loads(raw(f))
preserved=load('proof/preClearance/preserved.json')
r=Path('proof/reconstruction')
status=dict(line.split() for file in r.glob('*.status') for line in file.read_text().splitlines())
assert len(status)==17 and set(status.values())=={'0'},status
assert all(digest(f)==value for f,value in preserved.items())
bb=load('proof/integrity/whole-body.json')
assert len(bb['postures'])==49 and len(bb['toeChecks'])==28
assert len(load(r/'independent.json'))==2
assert load(r/'film.json')['streams'][0]['nb_frames']=='192'
for i,(a,b) in enumerate(zip(load(r/'previous.json'),load(r/'candidate.json'),strict=True)):
 left,right=map(lambda t:json.loads(t['projection']),[a,b])
 assert left.keys()==right.keys()
 for k in left:
  if i==7 and k.startswith('RightFifthToe'):continue
  assert left[k]==right[k],(i,k)
sep=load(r/'separation.json')['sides']
assert all(len(v)==73 and min(t['gap'] for t in v)>0 for v in sep.values())
assert len(load('Postures.json')['poses'])==49
assert all(t['padsMm']==[0]*5 for side in load('proof/roll/contacts.json').values() for t in side if t['angle']==35)
assert all(len(v)==8 and v[3]['maxDistalSurfaceDeltaMm'][:4]==[0]*4 for v in load(r/'independent.json').values())
files=['tools/roll-film.mjs', 'proof/preClearance/separation.json', 'proof/reconstruction/Before-cameras.json', 'proof/reconstruction/Foot-check.png', 'proof/reconstruction/Before-check.png', 'proof/preClearance/preserved.json']+['tools/clearance-sheet.mjs','tools/spec.mjs','tools/outline-delta.py','tools/foot-contours.py',
 'proof/preClearance/HumanFoundationLab.html',
 *[r/f for f in ('Foot.png','Clearance.png','target.json','Foot-deltas.json','Before-deltas.json','Foot-cameras.json','separation.json')],
 *Path('src').glob('*'),'MotionForge.mjs','Postures.json','HandProfiles.json','HumanFoundationLab.html','build.mjs',
 'tools/reconstruction-check.sh','tools/reconstruction.mjs','tools/foot-isolation.mjs','tools/reconstruction-checkpoint.py','tools/roll-check.mjs',
 *[Path('tools')/(t+'.mjs') for t in status if t!='schema'],'tools/schema.py','tools/fifth-roll.mjs','tools/morph-lift.mjs',
 *[Path('proof/integrity')/(n+'.json') for n in ['anatomy','whole-body','contact','kinematics','pads','digits','hand-ui','study-ui','browser','diagnostics']],
 *[Path('proof/refinement')/(n+'.json') for n in ['lift','clefts','contacts']],'proof/roll/contacts.json',
 *[r/n for n in ['Review.md','Articulation.mp4','Comparison.png','reference.sha256','independent.json','film.json','previous.json','candidate.json']],*r.glob('*.status')]
receipt=dict(order='MF-HUMAN-REFINEMENT-002',timestamp=datetime.datetime.now(datetime.timezone.utc).isoformat(),version='0.2.1',status='Public GitHub engineering checkpoint. Visual acceptance pending.',publicRelease=True,netlifyDeployed=False,operatorAccepted=None,
previousHTML=digest('proof/preClearance/HumanFoundationLab.html'),referenceSHA256=(r/'reference.sha256').read_text().strip(),
unchanged=['all pose definitions','rest skeleton and joint names','UI source','diagnostic renderer','hand profiles'],checks=status,
minimumSeparationMm={side:min(t['gap'] for t in v) for side,v in sep.items()},
postures=len(bb['postures']),toeChecks=len(bb['toeChecks']),sampledTransitions=len(bb['trials']),meshSamples=sum(x['meshSamples'] for x in bb['trials'].values()),mesh=bb['mesh'],
limitations='See proof/reconstruction/Review.md. No physical phone qualification, artistic acceptance or performance claim.',
pinned={str(p):digest(p) for p in files})
Path('proof/BLACKBOX.json').write_text(json.dumps(receipt,indent=2)+'\n')
