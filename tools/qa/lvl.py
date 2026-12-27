import sys, json, numpy as np, soundfile as sf
b=sys.argv[1]; suf=sys.argv[2] if len(sys.argv)>2 else ''
tl=json.load(open(b+'/timeline.json')); v,sr=sf.read(b+f'/stem_voice{suf}.wav'); m,_=sf.read(b+f'/stem_music{suf}.wav'); f,_=sf.read(b+f'/stem_fx{suf}.wav')
r=lambda x:20*np.log10(np.sqrt(np.mean(x**2))+1e-9)
for l in tl['lines']:
    row=[]
    for w in l.get('words',[]):
        a,e=int(w.get('start',w.get('s',w.get('t0',0)))*sr),int(w.get('end',w.get('e',w.get('t1',0)))*sr)
        if e-a<200: continue
        row.append(f"{w.get('word',w.get('w',w.get('text','')))}:{r(v[a:e])-r(m[a:e]+f[a:e]):.0f}")
    a,e=int(l['start']*sr),int(l['end']*sr); print(f"{l['id']:7s} {l['start']:5.2f} all {r(v[a:e])-r(m[a:e]+f[a:e]):5.1f} fx {r(v[a:e])-r(f[a:e]):5.1f} | "+' '.join(row))
