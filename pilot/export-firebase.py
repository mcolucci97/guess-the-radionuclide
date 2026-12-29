"""Private export of /research/rrci-it-1 only. Never commit the input or output."""
import json,sys,sqlite3,tempfile,subprocess,os
from pathlib import Path
os.umask(0o077)
root=Path(__file__).resolve().parent
data=json.loads(Path(sys.argv[1]).read_text('utf-8-sig'))
if not isinstance(data,dict) or not data:raise ValueError('Esportare solo il nodo rrci-it-1')
with tempfile.TemporaryDirectory() as folder:
 db=Path(folder)/'private.db'
 conn=sqlite3.connect(db)
 conn.executescript((root/'schema.sql').read_text())
 fields=[r[1] for r in conn.execute('pragma table_info(pilot)')]
 for key,row in data.items():
  consent=row['consent']
  if row['study']!='rrci-it-1' or row['version']!='rrci-it-1.0' or row['token']!=key or consent['confirmed'] is not True or consent['adult'] is not True or consent['version']!=row['version'] or consent['at']!=row['created']:raise ValueError('Record incompatibile')
  conn.execute('INSERT INTO pilot VALUES ('+','.join('?'*len(fields))+')',[row.get(k) for k in fields])
 conn.commit();conn.close()
 subprocess.run([sys.executable,str(root/'analyze.py'),str(db),'rrci-it-1','rrci-it-1.0',sys.argv[2]],check=True)
