import os
import sys, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'audio'))
import sfx
for n in sys.argv[1].split(','):
    y=np.asarray(sfx.SFX[n]()); print(n, y.shape, 'peak %.2f'%np.max(np.abs(y)), 'dur %.2f'%(y.shape[-1]/sfx.SR), bool(np.isfinite(y).all()))
