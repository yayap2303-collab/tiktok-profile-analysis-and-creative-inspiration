import os
import sys, importlib, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio'))
m=importlib.import_module(sys.argv[1])
for n in sys.argv[2].split(','):
    r=[]
    for d in (0.7,6.0):
        y=np.asarray(m.SECTIONS[n](d)); r.append(f"{d}s shape{y.shape} rms {np.sqrt(np.mean(y**2)):.3f} peak {np.max(np.abs(y)):.2f} finite {bool(np.isfinite(y).all())}")
    print(n,'|',' | '.join(r),flush=True)
