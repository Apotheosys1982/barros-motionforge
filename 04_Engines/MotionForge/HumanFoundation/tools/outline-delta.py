from pathlib import Path
import json,sys
exec(Path('tools/foot-contours.py').read_text().split("if __name__")[0])
root=Path('proof/reconstruction')
target=json.loads((root/'target.json').read_text())
for name in sys.argv[1:]:
 new=measure(read(root/(name+'-check.png')))
 report={}
 for k in target:
  a=target[k];b=new[k]
  field='sections' if 'sections' in a else 'rows'
  diff=[[t[0],round(r[1]-t[1],2),round(r[2]-t[2],2)] for r in b[field] for t in a[field] if r[0]==t[0]]
  err=sum(abs(l)+abs(r) for _,l,r in diff)/(2*len(diff))
  report[k]=dict(meanAbsoluteError=round(err,2),units='normalized model mm' if field=='sections' else 'reference pixels',deltas=diff)
  print(k,round(err,2),diff[::2])
 (root/(name+'-deltas.json')).write_text(json.dumps(report,indent=2))
