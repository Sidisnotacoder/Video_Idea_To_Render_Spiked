"""The synth library: determinism (the property every shipped score depends on) and the bus maths."""
import wave

import numpy as np

from svf_pipeline.audio import synth


def test_same_seed_same_sound():
    for fn in (synth.kick, synth.clap, synth.hat, synth.crash, synth.impact, synth.whoosh, synth.spark, synth.blip):
        synth.seed(7)
        a = fn()
        synth.seed(7)
        b = fn()
        assert np.array_equal(a, b), fn.__name__


def test_different_seed_different_noise():
    synth.seed(1)
    a = synth.clap()
    synth.seed(2)
    b = synth.clap()
    assert not np.array_equal(a, b)


def test_pitched_instruments_are_finite_and_bounded():
    synth.seed(7)
    for sig in (synth.bass_note(55, 0.5), synth.pluck(440), synth.bell(1318.5), synth.stab([220, 261.63, 329.63]), synth.riser(1.0)):
        assert np.isfinite(sig).all() and np.abs(sig).max() < 4


def test_mtof():
    assert synth.mtof(69) == 440.0
    assert abs(synth.mtof(57) - 220.0) < 1e-9


def test_bus_seconds_and_beats():
    sec = synth.Bus(synth.SR * 4)
    assert sec.t_of(1.5) == int(round(1.5 * synth.SR))
    beat = synth.Bus(synth.SR * 4, bpm=120)  # a beat is 0.5 s
    assert beat.t_of(2) == synth.SR


def test_bus_add_places_and_pans():
    bus = synth.Bus(1000)
    bus.add(np.ones(10), 0.0, gain=0.5, pan=0.0)  # centre: equal channels
    assert np.allclose(bus.x[:10, 0], bus.x[:10, 1])
    assert bus.x[10:].sum() == 0
    hard_left = synth.Bus(1000)
    hard_left.add(np.ones(10), 0.0, pan=-1.0)
    assert hard_left.x[:10, 0].min() > 1 and np.allclose(hard_left.x[:10, 1], 0, atol=1e-9)


def test_bus_drops_events_off_either_end():
    bus = synth.Bus(100)
    bus.add(np.ones(10), 5.0)   # past the end
    bus.add(np.ones(10), -1.0)  # before the start
    assert bus.x.sum() == 0


def test_bus_clips_a_long_sound_at_the_end():
    bus = synth.Bus(100)
    bus.add(np.ones(500), 0.0)
    assert bus.x.shape == (100, 2)


def test_duck_under_voice_dips_and_recovers():
    n = synth.SR * 10
    d = synth.duck_under_voice(n, [['A', 3.0]], {'A': 2.0}, depth=0.4)
    assert d.min() == 0.4 and d[0] == 1.0 and d[-1] == 1.0
    assert d[int(3.5 * synth.SR)] == 0.4  # under the line
    assert 0.4 < d[int(2.95 * synth.SR)] < 1.0  # easing in before the line starts


def test_write_wav_round_trip(tmp_path):
    mix = np.zeros((synth.SR // 10, 2))
    mix[:, 0] = 0.5
    path = synth.write_wav(tmp_path / 'sub' / 'x.wav', mix)
    with wave.open(str(path), 'rb') as w:
        assert (w.getnchannels(), w.getsampwidth(), w.getframerate(), w.getnframes()) == (2, 2, synth.SR, synth.SR // 10)
        data = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').reshape(-1, 2)
    assert abs(data[0, 0] - 16383) <= 1 and data[0, 1] == 0


def test_write_wav_clips_instead_of_wrapping(tmp_path):
    mix = np.full((100, 2), 3.0)
    path = synth.write_wav(tmp_path / 'loud.wav', mix)
    with wave.open(str(path), 'rb') as w:
        data = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2')
    assert data.min() > 0 and data.max() == 32767


def test_finish_normalises_peak():
    out = synth.finish(np.random.default_rng(0).standard_normal((1000, 2)) * 5, peak=0.84)
    assert abs(np.abs(out).max() - 0.84) < 1e-9
