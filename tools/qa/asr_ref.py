import os
import sys, numpy as np, soundfile as sf, sherpa_onnx
ASR=os.environ.get('HUSS_MODELS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'models'))+'/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8'
y,sr=sf.read(sys.argv[1],dtype='float32'); a0,a1=float(sys.argv[2]),float(sys.argv[3])
r=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=f'{ASR}/encoder.int8.onnx',decoder=f'{ASR}/decoder.int8.onnx',joiner=f'{ASR}/joiner.int8.onnx',tokens=f'{ASR}/tokens.txt',num_threads=1,model_type='nemo_transducer')
s=r.create_stream(); s.accept_waveform(16000,y[int(a0*16000):int(a1*16000)]); r.decode_stream(s); R=s.result
out=[];w='';t0=0
for tok,ts in zip(R.tokens,R.timestamps):
    if tok.startswith(' ') or tok.startswith('▁'):
        if w: out.append((t0,w))
        w=tok.strip(' ▁'); t0=ts+a0
    else: w+=tok
if w: out.append((t0,w))
print(' '.join(f'[{t:.1f}]{w}' if i%6==0 else w for i,(t,w) in enumerate(out)))
