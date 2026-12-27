import sys,os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio'))
import fish as FI, numpy as np, librosa, soundfile as sf
from concurrent.futures import ThreadPoolExecutor
S=os.path.join(os.environ.get('HUSS_TMP', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'build', 'tmp')), 'scream', ''); os.makedirs(S,exist_ok=True)
T=['[screaming in panic] Eeeeeeeeek!','[screaming] Weeeeeeeeeeee!','[long high-pitched scream] Eeeeeeeeeeeeeeeeeee!','[terrified scream] Eeeeeek! Eeeeeeeeeeek!']
J=[(t,n) for t in T for n in range(3)]
def run(a):
    t,n=a; y=FI.take(t,FI.NARRATOR,n); return t,n,y
with ThreadPoolExecutor(3) as ex: R=list(ex.map(run,J))
for i,(t,n,y) in enumerate(R):
    yt,_=librosa.effects.trim(y,top_db=35); sr=FI.SR
    M=np.abs(librosa.stft(yt,n_fft=2048,hop_length=512)); f=librosa.fft_frequencies(sr=sr,n_fft=2048); e=M.sum(0); act=e>np.percentile(e,95)*0.25
    low=M[(f>200)&(f<700)].sum(0); mid=M[(f>800)&(f<1800)].sum(0); hi=M[(f>2000)&(f<3800)].sum(0); ee=(hi/(mid+1e-9))   # /i/ : gap at 0.8-1.8k, energy at 2-3.8k
    f0,v,_=librosa.pyin(yt,fmin=120,fmax=900,sr=sr,frame_length=2048)
    sf.write(f'{S}{i:02d}.wav',yt,sr); g=(ee>1.0)&act; run_=0; best=0
    for x in g: run_=run_+1 if x else 0; best=max(best,run_)
    print(f'{i:02d} {t[:46]:46s} take {n} dur {len(yt)/sr:.2f}  F0 {np.nanmedian(f0):.0f} max {np.nanmax(f0):.0f}  ee-share {g.sum()/max(1,act.sum()):.2f}  longest ee {best*512/sr:.2f}s')
