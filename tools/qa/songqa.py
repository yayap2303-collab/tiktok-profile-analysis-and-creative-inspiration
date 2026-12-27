import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio'))
import warnings; warnings.filterwarnings('ignore')
import numpy as np, soundfile as sf, sing as SG, librosa
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
S=os.environ.get('HUSS_TMP', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'build', 'tmp')); ks=sys.argv[1].split(',')
fig,ax=plt.subplots(len(ks),2,figsize=(18,3.6*len(ks)),squeeze=False)
for a,k in zip(ax,ks):
    y,sr=sf.read(f'{S}/sec_{k}.wav'); m=y.mean(1); txt,w=SG.asr(m.astype(np.float32)); print(k,'| heard over the music:',txt)
    D=librosa.amplitude_to_db(np.abs(librosa.stft(m.astype(np.float32),n_fft=2048,hop_length=256)),ref=np.max); a[0].imshow(D,origin='lower',aspect='auto',extent=[0,len(m)/sr,0,sr/2000],vmin=-70,cmap='magma'); a[0].set_ylim(0,14); a[0].set_title(k)
    e=librosa.feature.rms(y=m,frame_length=1024,hop_length=256)[0]; a[1].plot(np.arange(len(e))*256/sr,e); [a[1].axvline(i*60/126,color='#ccc',lw=.6) for i in range(int(len(m)/sr*2.1))]
    sp=np.abs(np.fft.rfft(m))**2; f=np.fft.rfftfreq(len(m),1/sr); tot=sp.sum(); print('   bands pct  <80:%.0f 80-250:%.0f 250-1k:%.0f 1-4k:%.0f 4k+:%.1f'%tuple(100*sp[(f>=lo)&(f<hi)].sum()/tot for lo,hi in ((0,80),(80,250),(250,1000),(1000,4000),(4000,22050))))
plt.tight_layout(); plt.savefig(f'{S}/songqa.png',dpi=60)
