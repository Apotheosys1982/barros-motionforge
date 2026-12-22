import json,hashlib
from pathlib import Path
pins=json.loads(Path('BLACKBOX.json').read_text())['pinned']
for path,digest in pins.items():
 p=Path(path)
 if not p.is_file() or p.is_symlink() or hashlib.sha256(p.read_bytes()).hexdigest()!=digest:
  raise SystemExit('Integrity mismatch '+path)
print('Independent files verified',len(pins))
