"""Generate merged rules without altering the input file."""
import json,re,sys
from pathlib import Path
src,uid,dest=sys.argv[1:]
if not re.fullmatch('[a-zA-Z0-9_-]{10,128}',uid):raise ValueError('UID Firebase non valido')
data=json.loads(Path(src).read_text('utf-8-sig'))
rules=data['rules']
if any(rules.get(k,False) is not False for k in ['.read','.write']) or any(k.startswith('$') for k in rules) or 'research' in rules:raise ValueError('Controllare le regole esistenti prima della fusione')
access=f"auth != null && auth.uid === '{uid}' && auth.token.firebase.sign_in_provider === 'password'"
rules['research']={'rrci-it-1':{'$token':{'.read':access,'.write':access}}}
with open(dest,'x') as out:json.dump(data,out,indent=2)
