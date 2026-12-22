"""Check the proposed GitHub highlights against the package and changelog."""
import json,re,subprocess,sys
from pathlib import Path

def get(name):
    if len(sys.argv)>1:
        return subprocess.check_output(['git','show',sys.argv[1]+':'+name],text=True)
    return Path(name).read_text()

version='v'+json.loads(get('package.json'))['version']
heading='## What’s new in MotionForge Studio '+version
def highlights(file):
    page=get(file)
    if next((line for line in page.splitlines() if line.startswith('## ')),None)!=heading:
        raise SystemExit(file+' must lead with '+heading)
    return page.split(heading,1)[1].strip().split('\n\n',1)[0]
changes=highlights('README.md')
if changes!=highlights('CHANGELOG.md') or not changes.startswith('- '):
    raise SystemExit('Sync the latest highlights in the README and CHANGELOG')
if get('BLACKBOX.json') and json.loads(get('BLACKBOX.json'))['version']!=version[1:]:
    raise SystemExit('Update the checkpoint receipt for '+version)
if len(sys.argv)>2 and sys.argv[2].strip('0'):
    files=subprocess.check_output(['git','diff','--name-only',sys.argv[2],sys.argv[1]],text=True).splitlines()
    if any(f.startswith('04_Engines/') or f in ('README.md','package.json') for f in files):
        old=subprocess.check_output(['git','show',sys.argv[2]+':README.md'],text=True)
        if heading+'\n\n'+changes in old:
            raise SystemExit('Refresh the latest MotionForge highlights for the changed build or project page.')
print(heading+'\n\n'+changes)
