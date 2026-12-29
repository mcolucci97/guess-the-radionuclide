import secrets,hashlib,json,sys
from pathlib import Path
codes=[secrets.token_urlsafe(32) for _ in range(int(sys.argv[1]))]
with open(sys.argv[2],'x') as f:
 Path(f.name).chmod(0o600)
 f.write('\n'.join(codes))
print(json.dumps([hashlib.sha256(c.encode()).hexdigest() for c in codes]))
