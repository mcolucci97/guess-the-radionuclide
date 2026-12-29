"""Private, temporary SQLite run. No remote service or credentials required."""
import csv, subprocess, sys, tempfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as work:
    db=Path(work)/'demo.sqlite'
    out=Path(work)/'out'
    subprocess.run(['node','pilot/test.mjs',str(db)],cwd=root,check=True)
    subprocess.run([sys.executable,'pilot/analyze.py',str(db),'synthetic','rrci-it-1.0',str(out)],cwd=root,check=True)
    def rows(name):
        with (out/(name+'.csv')).open(encoding='utf-8-sig',newline='') as f:
            return list(csv.DictReader(f))
    people=rows('participants')
    if len(people)!=31 or len(set(p['pid'] for p in people))!=31:raise ValueError('participant count')
    if len(rows('items'))!=972 or not rows('events'):raise ValueError('incomplete export')
    if any(int(r['paired'])!=30 for r in rows('summary') if r['arm']=='learning minus control'):raise ValueError('pairing')
    print('Synthetic export verified. Temporary files will be removed.')
