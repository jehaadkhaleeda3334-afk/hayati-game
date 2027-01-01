timeout 380 python3 shotb.py $1 2>&1 | grep -v "Failed to load\|deprec" | python3 -c "
import sys,json
for l in sys.stdin:
    try: print(json.loads(l))
    except Exception: print(l[:1600].rstrip())" | tail -20
