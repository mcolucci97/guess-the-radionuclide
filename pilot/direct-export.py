"""Private export of /rrci only. Never commit the input or output."""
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
 forms=json.loads((root/'forms.json').read_text())
 for key,record in data.get('records',{}).items():
  if record is True:continue
  slot=data['slots'][key];c=record['consent']
  row=dict(slot,study='rrci-it-1',token=key,version='rrci-it-1.0',created=c['at'],updated=c['at'],phase='pre',consent=dict(c,version='rrci-it-1.0'))
  for phase,nxt,form in zip(['pre','game','post','delayed'],['game','post','delayed','done'],[slot['sequence'][0],None,slot['sequence'][1],'D']):
   if phase not in record:break
   part=record[phase];payload=json.loads(part['payload'])
   if form:
    if len(payload)!=len(forms[form]):raise ValueError('Numero item')
    for q,x in zip(forms[form],payload):
     if x['id']!=q['id'] or sorted(x['order'])!=list(range(len(q['choices']))) or sorted(x['whyOrder'])!=list(range(len(q['reasons']))) or (q['choices'] and x['value'] not in x['order']) or (q['reasons'] and x['reason'] not in x['whyOrder']):raise ValueError('Item incompatibile')
   elif payload['outcome'] not in ('won','lost') or not any(e[0]==6 for e in payload['events']):raise ValueError('Partita incompleta')
   row[phase]=part['payload'];row['phase']=nxt;row['updated']=part['at']
   if phase=='post':row['post_at']=part['at']
  consent=row['consent']
  if row['study']!='rrci-it-1' or row['version']!='rrci-it-1.0' or row['token']!=key or consent['confirmed'] is not True or consent['adult'] is not True or consent['version']!=row['version'] or consent['at']!=row['created']:raise ValueError('Record incompatibile')
  conn.execute('INSERT INTO pilot VALUES ('+','.join('?'*len(fields))+')',[row.get(k) for k in fields])
 conn.commit();conn.close()
 subprocess.run([sys.executable,str(root/'analyze.py'),str(db),'rrci-it-1','rrci-it-1.0',sys.argv[2]],check=True)
