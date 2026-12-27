import os
import sys, glob
from PIL import Image
S=os.path.join(os.environ.get('HUSS_TMP', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'build', 'tmp')), '')
fs=sorted(sum([glob.glob(S+d+'/t_*.jpg') for d in sys.argv[2:]],[]),key=lambda f:f.split('t_')[-1]); n=5
im=Image.new('RGB',(n*520,-(-len(fs)//n)*924))
for i,f in enumerate(fs): im.paste(Image.open(f).resize((520,924),Image.LANCZOS),((i%n)*520,(i//n)*924))
im.save(sys.argv[1],quality=90); print([f.split('t_')[-1] for f in fs])
