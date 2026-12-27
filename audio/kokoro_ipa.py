# Kokoro v1.0 driven directly with IPA (no text frontend): python3 kipa.py OUT.wav VOICE SPEED "ipa text"
import os, sys, numpy as np, onnxruntime as ort, wave
M = os.environ.get('HUSS_MODELS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models')) + '/kokoro-multi-lang-v1_0'
_sess = None; _vocab = None; _voices = None; _names = None
def load():
    global _sess, _vocab, _voices, _names
    if _sess: return
    so = ort.SessionOptions(); so.intra_op_num_threads = 2
    _sess = ort.InferenceSession(M + '/model.onnx', so, providers=['CPUExecutionProvider'])
    _vocab = {}
    for ln in open(M + '/tokens.txt', encoding='utf-8'):
        ln = ln.rstrip('\n')
        if not ln: continue
        tok, i = ln[:-1].rsplit(' ', 1)[0] if False else (ln.rsplit(' ', 1)[0], ln.rsplit(' ', 1)[1])
        _vocab[tok if tok else ' '] = int(i)
    meta = _sess.get_modelmeta().custom_metadata_map
    _names = meta['speaker_names'].split(',')
    _voices = np.fromfile(M + '/voices.bin', dtype=np.float32).reshape(len(_names), 510, 256)
def synth(ipa, voice, speed=1.0):
    load()
    ids, bad = [], set()
    for ch in ipa:
        if ch in _vocab: ids.append(_vocab[ch])
        else: bad.add(ch)
    if bad: sys.stderr.write('skipped symbols: %r\n' % ''.join(sorted(bad)))
    ids = ids[:508]
    st = _voices[_names.index(voice), len(ids)][None, :]
    a = _sess.run(None, {'tokens': np.array([[0] + ids + [0]], dtype=np.int64), 'style': st.astype(np.float32), 'speed': np.array([speed], dtype=np.float32)})[0]
    return a.reshape(-1)
def save(path, a, sr=24000):
    a = np.clip(a, -1, 1); w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((a * 32767).astype(np.int16).tobytes()); w.close()
if __name__ == '__main__':
    out, voice, speed, ipa = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
    save(out, synth(ipa, voice, speed))
