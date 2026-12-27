"""Music for 'every huss charges your phone': the HUSS TOWN sections, plus
- muffled: the party loop heard through a bedroom wall
- finale: the main theme that stops dead on the last huss and rings out a big chord
All melodies are original or public domain (see score_snowman)."""
import numpy as np
from scipy.signal import butter, sosfilt
from synth import *
import score_snowman as _S
from score_snowman import intro, night, tension, riser, triumph, musicbox, summer, end_hit, C, Seq


def party(dur, off=0.0, loud=False, muffled=False):
    y = _S.party(dur, off, loud=loud)
    if muffled:  # through a wall: low-pass, a little room, quieter top end
        sos = butter(4, 480, 'low', fs=SR, output='sos')
        y = reverb(sosfilt(sos, y, axis=1) * 1.8, 0.8, 0.25)
    return y


def finale(dur, off=0.0, end_hit=None):
    y = intro(dur, off)
    if end_hit is not None and 0 < end_hit < dur:
        i = int(end_hit * SR); y[:, i:] *= np.linspace(1, 0, y.shape[1] - i) ** 6
        hit = sum(brass(nf(n) / 2, 1.4, 1.0, 1.2) for n in ['F5', 'A5', 'C6']) / 3 * 1.4
        place(y, pan(hit, 0), end_hit, 0.7)
        for n, p in (('F6', -0.2), ('C7', 0.2)): place(y, pan(bell(nf(n), 1.6, 1.0, 1.0), p), end_hit, 0.45)
        place(y, kick(1.0), end_hit, 0.7); place(y, np.stack([crash(0.8, 1.8), np.roll(crash(0.8, 1.8), 500)]), end_hit, 0.5)
        place(y, pan(sleigh(1.0, 0.3, seed=2), 0.3), end_hit, 0.8)
    return y


SECTIONS = dict(_S.SECTIONS, finale=finale, party=party)
PARTY_VARIANTS = {'loud': {'loud': True}, 'muffled': {'muffled': True}}
