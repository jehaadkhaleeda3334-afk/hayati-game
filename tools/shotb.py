import asyncio,sys,json
from playwright.async_api import async_playwright
import http.server,threading,functools,os
os.chdir('/home/claude/game/big')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',8124),H);threading.Thread(target=sv.serve_forever,daemon=True).start()
JS=open('/home/claude/game/package/build/three.min.js').read()
async def main(acts,w=844,h=390):
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':w,'height':h})
        pg.on('console',lambda m:print('LOG',m.type,m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text else None);pg.on('pageerror',lambda e:print('ERR',e))
        async def rt(r):
            u=r.request.url
            if 'fflate' in u: await r.fulfill(body=open('/home/claude/game/ff/package/umd/index.js').read(),content_type='text/javascript')
            elif 'three' in u: await r.fulfill(body=JS,content_type='text/javascript')
            elif '127.0.0.1' in u: await r.continue_()
            else: await r.abort()
        await pg.route('**/*',rt)
        await pg.goto('http://127.0.0.1:8124/index.html');await pg.wait_for_function('window.__g',timeout=120000)
        for a in acts:
            if a[0]=='shot': await pg.screenshot(path='/tmp/'+a[1]+'.png',timeout=120000)
            elif a[0]=='wait': await pg.wait_for_timeout(a[1])
            elif a[0]=='view':
                import base64;open('/tmp/'+a[1]+'.jpg','wb').write(base64.b64decode((await pg.evaluate(a[2])).split(',')[1]))
            else: print(json.dumps(await pg.evaluate(a[1])))
        await b.close()
if __name__=='__main__':
    m=sys.argv[1];acts=json.load(open(m));asyncio.run(main(acts['a'],*acts.get('s',[844,390])))
