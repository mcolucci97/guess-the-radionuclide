import hashlib,secrets,json,sys,uuid,os
from pathlib import Path
os.umask(0o077)
dest=Path(sys.argv[1]);n=int(sys.argv[2]);info=Path(sys.argv[3]).read_text(encoding='utf-8-sig').strip()
assert 0<n<=10000 and info
dest.mkdir(exist_ok=False)
slots={};codes=[]
for i in range(n):
 if i%4==0:
  block=[(a,b) for a in ('control','learning') for b in ('AB','BA')]
  secrets.SystemRandom().shuffle(block)
 arm,sequence=block.pop()
 code=secrets.token_hex(16);codes.append(code)
 slots[hashlib.sha256(code.encode()).hexdigest()]=dict(arm=arm,sequence=sequence,pid=str(uuid.uuid4()))
(dest/'codici.txt').write_text('\n'.join(codes))
(dest/'rrci.json').write_text(json.dumps(dict(config=dict(active=True,info=info),slots=slots)))
