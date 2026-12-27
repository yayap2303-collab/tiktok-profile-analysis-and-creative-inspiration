import sherpa_onnx, numpy as np, onnx, json, os
MODELS = os.environ.get('HUSS_MODELS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'models'))  # folder holding the Kokoro and Parakeet model folders
M = MODELS + '/kokoro-multi-lang-v1_0'
_tts = None
def speaker_map():
    m = onnx.load(f'{M}/model.onnx', load_external_data=False)
    meta = {p.key: p.value for p in m.metadata_props}
    return meta.get('speaker_names') or meta.get('id2speaker') or str(list(meta.keys()))
def tts():
    global _tts
    if _tts is None:
        cfg = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
            kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=f'{M}/model.onnx', voices=f'{M}/voices.bin', tokens=f'{M}/tokens.txt',
                data_dir=f'{M}/espeak-ng-data', dict_dir=f'{M}/dict', lexicon=f'{M}/lexicon-us-en.txt,{M}/lexicon-zh.txt'),
            provider='cpu', num_threads=4), max_num_sentences=1)
        _tts = sherpa_onnx.OfflineTts(cfg)
    return _tts
def say(text, sid, speed=1.0):
    a = tts().generate(text, sid=sid, speed=speed)
    return np.asarray(a.samples, dtype=np.float32), a.sample_rate
