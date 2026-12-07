import json,sys
src,dst=sys.argv[1],sys.argv[2]
last=None
for line in open(src):
    try: o=json.loads(line)
    except: continue
    m=o.get('message') or {}
    if o.get('type')=='assistant' or m.get('role')=='assistant':
        c=m.get('content')
        if isinstance(c,list):
            t=''.join(x.get('text','') for x in c if isinstance(x,dict) and x.get('type')=='text')
        else: t=c or ''
        if '### S1' in t: last=t
open(dst,'w').write(last or '')
print(dst, len((last or '').split()), 'words')
