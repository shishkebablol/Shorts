# usage: python3 engine/tts.py episodes/<slug>
import asyncio, json, os, sys, edge_tts
D=sys.argv[1]; S=json.load(open(f'{D}/script.json'))
os.environ.setdefault('SSL_CERT_FILE','/root/.ccr/ca-bundle.crt')
async def main():
    texts=[l['text'] for l in S['lines']]
    c=edge_tts.Communicate(" ".join(texts),S.get('voice','en-US-AndrewNeural'),rate=S.get('rate','+8%'),boundary="WordBoundary",proxy=os.environ.get('HTTPS_PROXY'))
    W=[];audio=b""
    async for ch in c.stream():
        if ch['type']=='audio': audio+=ch['data']
        elif ch['type']=='WordBoundary': W.append({'t':ch['offset']/1e7,'d':ch['duration']/1e7,'w':ch['text']})
    open(f'{D}/voice.mp3','wb').write(audio)
    toks=[w for l in texts for w in l.split()]
    if len(toks)==len(W):
        for w,tk in zip(W,toks): w['w']=tk.strip(',;:"').rstrip('.');w['end']=tk[-1] in '.?!,'
    i=0;seg=[]
    for l in S['lines']:
        n=len(l['text'].split());a=W[i];b=W[min(i+n,len(W))-1]
        seg.append({'w0':i,'w1':i+n,'start':a['t'],'end':b['t']+b['d'],'shot':l['shot'],'punch':l.get('punch','')});i+=n
    assert i==len(W),f"word count mismatch {i} vs {len(W)}: avoid hyphens, ellipses, symbols and digits in text"
    seg[0]['start']=0
    for k in range(len(seg)-1): seg[k]['end']=seg[k+1]['start']
    seg[-1]['end']+=0.35
    json.dump({'words':W,'seg':seg},open(f'{D}/timing.json','w'))
    print(len(W),'words, duration',round(seg[-1]['end'],2),'s; shots:',[(s['shot'],round(s['start'],1)) for s in seg])
asyncio.run(main())
