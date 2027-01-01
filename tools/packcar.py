import json,sys,base64,re
src=open('/home/claude/game/pakbin.py').read();exec(src[:src.index("pack(json.load(open('/tmp/world2.json'))")])
for n in sys.argv[1:]:
    pack(json.load(open(f'out/{n}.json')),n);json.dump({'z':base64.b64encode(open(f'big/{n}.bin','rb').read()).decode()},open(f'big/{n}_z.json','w'))
