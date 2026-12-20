# usage: python3 engine/finish.py episodes/<slug>  -> episodes/<slug>/final.mp4 (voice + drone + impact + whooshes, 1080x1920, <20MB)
import json,subprocess,sys,os
ep=sys.argv[1].rstrip('/');T=json.load(open(f'{ep}/timing.json'));D=T['seg'][-1]['end'];cuts=[s['start'] for s in T['seg'][1:]]
r=lambda *a:subprocess.run(['ffmpeg','-y','-loglevel','error',*a],check=True)
tmp=f'{ep}/_sfx';os.makedirs(tmp,exist_ok=True)
r('-f','lavfi','-i',f"aevalsrc='0.5*sin(2*PI*48*t)+0.3*sin(2*PI*72.3*t)+0.15*sin(2*PI*96.7*t)':d={D}:s=44100",'-f','lavfi','-i',f'anoisesrc=color=brown:d={D}:a=0.5',
  '-filter_complex',f'[0]volume=0.35[a];[1]lowpass=f=180,volume=0.6[b];[a][b]amix=2,afade=in:d=0.4',f'{tmp}/drone.wav')
r('-f','lavfi','-i',"aevalsrc='(sin(2*PI*(38+60*exp(-8*t))*t)*exp(-3.5*t))+0.4*random(0)*exp(-14*t)':d=1.6:s=44100",f'{tmp}/impact.wav')
r('-f','lavfi','-i','anoisesrc=color=pink:d=0.55:a=0.9','-af','bandpass=f=1400:w=1800,afade=in:d=0.35:curve=exp,afade=out:st=0.35:d=0.2,volume=0.7',f'{tmp}/whoosh.wav')
r('-f','lavfi','-i','anoisesrc=color=white:d=1.2:a=0.9','-af','highpass=f=300,afade=in:d=1.1:curve=exp,afade=out:st=1.1:d=0.1,volume=0.8',f'{tmp}/riser.wav')
ins=['-i',f'{ep}/voice.mp3','-i',f'{tmp}/drone.wav','-i',f'{tmp}/impact.wav','-i',f'{tmp}/riser.wav']+sum([['-i',f'{tmp}/whoosh.wav'] for _ in cuts],[])
rd=int(max(0,D-1.2)*1000)
f=['[0]acompressor=threshold=0.2:ratio=3[v]','[1]volume=0.22[d]','[2]volume=0.8[i]',f'[3]adelay={rd}|{rd},volume=0.5[rs]']
for k,c in enumerate(cuts): f.append(f'[{4+k}]adelay={int((c-0.3)*1000)}|{int((c-0.3)*1000)},volume=0.45[w{k}]')
f.append('[v][d][i][rs]'+''.join(f'[w{k}]' for k in range(len(cuts)))+f'amix=inputs={4+len(cuts)}:normalize=0,alimiter=limit=0.95[out]')
r(*ins,'-filter_complex',';'.join(f),'-map','[out]','-t',str(D),f'{tmp}/mix.wav')
r('-i',f'{ep}/visual.mp4','-i',f'{tmp}/mix.wav','-vf','scale=1080:1920:flags=lanczos','-c:v','libx264','-preset','veryfast','-crf','23','-maxrate','4500k','-bufsize','9000k',
  '-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest','-movflags','+faststart',f'{ep}/final.mp4')
mb=os.path.getsize(f'{ep}/final.mp4')/1e6;print('final.mp4',round(mb,1),'MB',round(D,1),'s');assert mb<24,'too big for Drive direct download'
# Drive connector upload limit is ~7MB: make a 2-pass HEVC 1080x1920 copy at ~6.4MB for hosting
VB=int((6.4e6*8/D-112e3)/1000)
for ps in (1,2):
    out=['-an','-f','null','/dev/null'] if ps==1 else ['-tag:v','hvc1','-pix_fmt','yuv420p','-c:a','aac','-b:a','112k','-shortest','-movflags','+faststart',f'{ep}/upload.mp4']
    r('-i',f'{ep}/visual.mp4','-i',f'{tmp}/mix.wav','-vf','scale=1080:1920:flags=lanczos','-c:v','libx265','-preset','fast','-b:v',f'{VB}k','-x265-params',f'pass={ps}:log-level=error:stats={tmp}/x265.log',*out)
mb=os.path.getsize(f'{ep}/upload.mp4')/1e6;print('upload.mp4',round(mb,2),'MB');assert mb<6.9,'upload copy over 7MB'
