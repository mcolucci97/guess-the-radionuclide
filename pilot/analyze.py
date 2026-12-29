"""Run on an authorized local SQLite snapshot. No network calls."""
import csv,sqlite3,json,sys,statistics as st,math,random
from pathlib import Path
src,study,version,destination=sys.argv[1:]
if version!='rrci-it-1.0':raise ValueError('Versione incompatibile con questa chiave')
out=Path(destination);out.mkdir(exist_ok=False,parents=True)
db=sqlite3.connect(Path(src).resolve().as_uri()+'?mode=ro',uri=True);db.row_factory=sqlite3.Row
keys=json.loads(Path(__file__).with_name('keys.json').read_text())
def write(name,rows):
 if rows:
  with (out/(name+'.csv')).open('w',newline='',encoding='utf-8-sig') as f:
   w=csv.DictWriter(f,fieldnames=rows[0]);w.writeheader();w.writerows(rows)
participants=[];items=[];events=[];breadth=[]
for r in db.execute('SELECT pid,arm,sequence,phase,created,updated,pre,game,post,delayed,post_at FROM pilot WHERE study=? AND version=? ORDER BY pid',(study,version)):
 base=dict(study=study,version=version,pid=r['pid'],arm=r['arm'],sequence=r['sequence'])
 p=dict(base,phase=r['phase'],consent_utc_ms=r['created'],post_utc_ms=r['post_at'])
 for phase in ['pre','post','delayed']:
  scores={'core':[],'transfer':[]}
  for x in json.loads(r[phase] or '[]'):
   k,t,tr=keys[x['id']]
   if k is None:
    breadth.append(dict(pid=r['pid'],phase=phase,response=x['value']));continue
   group='transfer' if tr else 'core';hit=int(x['value']==k and x['reason']==t)
   scores[group].append(hit)
   items.append(dict(base,phase=phase,item=x['id'],domain=group,answer=x['value'],reason=x['reason'],order=json.dumps(x['order']),reason_order=json.dumps(x['whyOrder']),ms=x['ms'],correct=hit))
  for g,a in scores.items():
   p[phase+'_'+g]=st.mean(a) if a else None;p[phase+'_'+g+'_n']=len(a)
 for g in scores:
  p['change_'+g]=p['post_'+g]-p['pre_'+g] if p['post_'+g]!=None and p['pre_'+g]!=None else None
 game=json.loads(r['game'] or '{}');p['outcome']=game.get('outcome')
 for typ,ms,y,n,b,a in game.get('events',[]):
  h=-sum(v/(y+n)*math.log2(v/(y+n)) for v in (y,n) if v) if y>=0 and n>=0 and b==y+n and b>0 else None
  events.append(dict(base,event=typ,ms=ms,yes=y,no=n,before=b,after=a,entropy_bits=h))
 participants.append(p)
write('participants',participants);write('items',items);write('events',events)
if breadth:(out/'restricted_breadth.json').write_text(json.dumps(breadth,ensure_ascii=False))
by_sequence=[]
for seq in ('AB','BA'):
 for arm in ('learning','control'):
  for outcome in ('pre_core','post_core','change_core','change_transfer','delayed_core'):
   vals=[p[outcome] for p in participants if p['sequence']==seq and p['arm']==arm and p[outcome] is not None]
   by_sequence.append(dict(sequence=seq,arm=arm,outcome=outcome,n=len(vals),mean=st.mean(vals) if vals else None))
write('by_sequence',by_sequence)
summary=[];rng=random.Random(137)
for g in ['core','transfer']:
 groups=[]
 for arm in ['learning','control']:
  rows=[p for p in participants if p['arm']==arm];x=[p['change_'+g] for p in rows if p['change_'+g]!=None];groups.append(x)
  summary.append(dict(domain=g,arm=arm,enrolled=len(rows),paired=len(x),mean_change=st.mean(x) if x else None,low=None,high=None))
 a,b=groups
 if min(map(len,groups))>=2:
  boot=sorted(st.mean(rng.choices(a,k=len(a)))-st.mean(rng.choices(b,k=len(b))) for _ in range(2000))
  summary.append(dict(domain=g,arm='learning minus control',enrolled='',paired=len(a)+len(b),mean_change=st.mean(a)-st.mean(b),low=boot[49],high=boot[1949]))
write('summary',summary)
print(len(participants),'participants',len(items),'responses')
