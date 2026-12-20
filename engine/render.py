# usage: python3 engine/render.py episodes/<slug>            -> episodes/<slug>/visual.mp4
#        python3 engine/render.py episodes/<slug> --stills    -> one still per shot (mid-shot) in episodes/<slug>/stills/
#        python3 engine/render.py episodes/<slug> 1.5 7.2     -> stills at given seconds
from playwright.sync_api import sync_playwright
import sys,subprocess,json,threading,http.server,socketserver,functools,time,os
ep=sys.argv[1].rstrip('/');args=sys.argv[2:]
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS=30;TM=json.load(open(f'{ep}/timing.json'));T=TM['seg'][-1]['end']
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
H=functools.partial(Q,directory=ROOT)
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
still=bool(args)
frames=[float(x) for x in args if x!='--stills']
if '--stills' in args: frames=sorted(frames+[(s['start']+s['end'])/2 for s in TM['seg']])
if not args:
    frames=[i/FPS for i in range(int(T*FPS))]
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',f'{ep}/visual.mp4'],stdin=subprocess.PIPE)
if still:
    import shutil;shutil.rmtree(f'{ep}/stills',ignore_errors=True);os.makedirs(f'{ep}/stills')
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':720,'height':1280})
    pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None);pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/engine/engine.html?ep={ep}')
    try: pg.wait_for_function('window.READY===true',timeout=60000)
    except Exception: print('PAGE FAILED TO LOAD:',errs);sys.exit(1)
    t0=time.time()
    for k,t in enumerate(frames):
        pg.evaluate(f'setT({t})');img=pg.screenshot(type='jpeg',quality=90)
        if still: open(f'{ep}/stills/{k:02d}_{t:.1f}s.jpg','wb').write(img)
        else: ff.stdin.write(img)
    b.close()
if not still: ff.stdin.close();ff.wait()
if errs: print('JS ERRORS:',errs[:5])
print('frames',len(frames),'sec/frame',round((time.time()-t0)/len(frames),3))
if still:
    subprocess.run(['ffmpeg','-y','-loglevel','error','-pattern_type','glob','-i',f'{ep}/stills/*.jpg','-vf',f'scale=240:-1,tile={len(frames)}x1','-frames:v','1',f'{ep}/stills/sheet.png'])
    print('contact sheet:',f'{ep}/stills/sheet.png')
