"""Build, test and collect a summary without modifying historical proof."""
import hashlib,json,os,secrets,shutil,subprocess,sys,tempfile
from pathlib import Path
lab=Path(__file__).resolve().parents[1]
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def run():
    if not __debug__: raise RuntimeError('Assertions required')
    with tempfile.TemporaryDirectory(prefix='.mf-qa-',dir=lab.parent) as tmp:
        d=Path(tmp)
        for name in ['src','tools','baseline']:
            shutil.copytree(lab/name,d/name)
        for name in ['build.mjs','docs/posture.schema.json','proof/integrity/preflight.json']:
            (d/name).parent.mkdir(exist_ok=True,parents=True)
            shutil.copyfile(lab/name,d/name)
        (d/'proof/muscle').mkdir()
        subprocess.run(['node','build.mjs'],cwd=d,check=True)
        for f in ['MotionForge.mjs','HumanFoundationLab.html']:
            if sha(d/f)!=sha(lab/f):raise RuntimeError('Stale build '+f)
        nonce=secrets.token_hex()
        (d/'proof/.start').write_text(nonce)
        env=dict(os.environ,MF_RUN=nonce)
        # Separate writers, one immutable build. Do not time these runs.
        jobs=[subprocess.Popen(['bash','tools/reconstruction-check.sh',g],cwd=d,env=env) for g in ['numeric','ui']]
        status=[job.wait() for job in jobs]
        if any(status):sys.exit('Fresh checks failed '+str(status))
        subprocess.run([sys.executable,'-B','tools/integrity-gate.py'],env=env,cwd=d,check=True)
        def read(key):return json.loads((d/'proof'/(key+'.json')).read_text())
        run={'htmlSha256':sha(d/'HumanFoundationLab.html'),'started':read('integrity/kinematics')['at'],
             'baselineInput':'C03 preflight ID and parent fixture only',
             'jobs':dict(line.split() for f in (d/'proof/reconstruction').glob('*.status') for line in f.read_text().splitlines()),
             'poses':len(read('integrity/whole-body')['postures']),'studies':list(read('integrity/whole-body')['trials']),
             'browser':read('integrity/browser'),'contacts':read('integrity/contact')['motion'],
             'muscles':read('muscle/measurements'),'surface':read('muscle/surface')}
        output=lab.parents[2]/'dist-qa'
        output.mkdir(exist_ok=True)
        (output/'fresh.json').write_text(json.dumps(run,indent=2)+'\n')
        print('Fresh run summary in dist-qa/fresh.json')
if __name__=='__main__':run()
