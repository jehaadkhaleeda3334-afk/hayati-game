import json,sys
# mk.py out.json w h  < lines: js:... | shot:name | wait:ms
T=open('/tmp/T.js').read()
w,h=int(sys.argv[2]),int(sys.argv[3]);A=[]
for l in sys.stdin.read().split('\n@'):
    l=l.strip().lstrip('@')
    if not l: continue
    k,v=l.split(':',1)
    if k=='go': A.append(['js',"document.getElementById('%s').click();%s;1"%(v,T)])
    elif k=='js': A.append(['js','(async()=>{'+v+'})()'])
    elif k=='shot': A.append(['shot',v])
    elif k=='wait': A.append(['wait',int(v)])
json.dump({'a':A,'s':[w,h]},open(sys.argv[1],'w'))
