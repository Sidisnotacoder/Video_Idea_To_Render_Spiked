"""Original-music synthesiser: instruments, effects and mix buses, all numpy, no samples.

This is the instrument library that used to be the top half of `make-soundtrack.py` and was pulled
into every score script with `exec()` and a text marker. It is now a normal module:

    from svf_pipeline.audio import synth
    synth.seed(7)                       # every instrument draws from the module's `rng`
    bus = synth.Bus(n_samples)          # seconds-timed bus   (add(sig, seconds, gain, pan))
    bus = synth.Bus(n_samples, bpm=96)  # beat-timed bus      (add(sig, beats,   gain, pan))

Determinism: for a given seed and call order the output is bit-identical to the old scripts, so
re-running a score reproduces the file already used in a render. Everything is synthesised here:
no samples, no third-party rights, nothing to license or attribute (a deliberate choice: no Content ID).
"""
from __future__ import annotations

import wave
from pathlib import Path

import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def seed(n: int) -> None:
    """Reseed the generator every instrument draws from. Call once per score, before building."""
    global rng
    rng = np.random.default_rng(n)


def tt(sec: float) -> np.ndarray:
    """A time axis of `sec` seconds at SR."""
    return np.arange(int(sec * SR)) / SR


def mtof(m: float) -> float:
    """MIDI note number -> Hz (A4 = 69 = 440 Hz)."""
    return 440.0 * 2 ** ((m - 69) / 12)


class Bus:
    """A stereo mix bus of `n` samples. `bpm=None`: times are seconds. `bpm=96`: times are beats."""

    def __init__(self, n: int, bpm: float | None = None):
        self.n = int(n)
        self.beat = None if bpm is None else 60.0 / bpm
        self.x = np.zeros((self.n, 2))

    def t_of(self, t: float) -> int:
        return int(round(t * (self.beat or 1.0) * SR))

    def add(self, sig, t, gain=1.0, pan=0.0):
        a = self.t_of(t)
        if a >= self.n or a < 0:  # off either end: dropped (the old beat bus wrapped negatives; never intended)
            return
        sig = np.asarray(sig, dtype=float)
        if sig.ndim == 1:
            l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
            sig = np.stack([sig * l, sig * r], 1) * np.sqrt(2)
        e = min(self.n, a + len(sig))
        self.x[a:e] += sig[: e - a] * gain


# ---------- filters and effects ----------
def fft_filter(sig, lo=0, hi=None):
    n = len(sig)
    f = np.fft.rfftfreq(n, 1 / SR)
    S = np.fft.rfft(sig)
    m = np.ones_like(f)
    if lo:
        m *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi:
        m *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(S * m, n)


def sweep_noise(dur, f0, f1, q=0.6, chunk=1024):
    n = int(dur * SR)
    noise = rng.standard_normal(n + chunk)
    out = np.zeros(n)
    win = np.hanning(chunk * 2)
    for i in range(0, n, chunk):
        p = i / n
        fc = f0 * (f1 / f0) ** p
        seg = noise[i:i + chunk * 2]
        if len(seg) < chunk * 2:
            seg = np.pad(seg, (0, chunk * 2 - len(seg)))
        y = fft_filter(seg, fc * (1 - q / 2), fc * (1 + q)) * win
        e = min(n, i + chunk * 2)
        out[i:e] += y[: e - i]
    return out / (np.abs(out).max() + 1e-9)


def reverb(sig, secs=1.8, mix=0.3, tone=5000):
    n = int(secs * SR)
    ir = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * 5.5 / secs)[:, None]
    ir[:, 0] = fft_filter(ir[:, 0], hi=tone)
    ir[:, 1] = fft_filter(ir[:, 1], hi=tone)
    out = np.zeros_like(sig)
    L = len(sig) + n
    for c in range(2):
        y = np.fft.irfft(np.fft.rfft(sig[:, c], L) * np.fft.rfft(ir[:, c], L), L)[: len(sig)]
        out[:, c] = y
    out /= np.abs(out).max() + 1e-9
    return sig + out * mix * (np.abs(sig).max() + 1e-9)


def saw(f, t, voices=1, detune=0.0):
    s = 0
    for v in range(voices):
        d = 1 + detune * (v - (voices - 1) / 2)
        ph = (f * d * t + rng.random()) % 1
        s = s + (2 * ph - 1)
    return s / voices


# ---------- instruments ----------
def kick(gain=1.0):
    t = tt(0.45)
    f = 45 + 110 * np.exp(-t * 38)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * 7.5)
    click_ = rng.standard_normal(len(t)) * np.exp(-t * 400) * 0.25
    return np.tanh((body + click_) * 1.6) * gain


def clap():
    t = tt(0.32)
    n = rng.standard_normal(len(t))
    env = np.exp(-t * 18)
    for o in (0.0, 0.011, 0.022):
        env = env + np.where((t >= o) & (t < o + 0.008), 1.0, 0) * 0.8
    return fft_filter(n * env, 900, 5200) * 0.9


def hat(open_=False):
    t = tt(0.22 if open_ else 0.05)
    n = rng.standard_normal(len(t))
    return fft_filter(n, 7000) * np.exp(-t * (14 if open_ else 90)) * 0.5


def crash():
    t = tt(2.0)
    n = rng.standard_normal(len(t))
    return fft_filter(n, 3500) * np.exp(-t * 2.2) * 0.35


def bass_note(f, dur):
    t = tt(dur)
    env = np.minimum(1, t * 200) * np.exp(-t * 3.5)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.tanh(3 * saw(f, t))
    return fft_filter(np.tanh(s * 1.2) * env, hi=900)


def pluck(f, dur=0.35):
    t = tt(dur)
    s = saw(f, t, 2, 0.006) + 0.5 * np.sin(2 * np.pi * f * 2 * t)
    return fft_filter(s * np.exp(-t * 11), hi=3800) * 0.5


def bell(f, dur=2.2):
    t = tt(dur)
    s = 0
    for ratio, amp, dec in ((1, 1, 2.2), (2.756, 0.5, 3.4), (5.404, 0.28, 5), (8.933, 0.14, 7), (13.34, 0.07, 9)):
        s = s + amp * np.sin(2 * np.pi * f * ratio * t + rng.random()) * np.exp(-t * dec)
    return s * np.minimum(1, t * 800) * 0.4


def impact():
    t = tt(1.4)
    f = 30 + 50 * np.exp(-t * 4)
    ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph) * np.exp(-t * 2.4)
    n = fft_filter(rng.standard_normal(len(t)), 200, 3000) * np.exp(-t * 9) * 0.4
    return np.tanh((sub + n) * 1.4) * 0.8


def whoosh(dur=0.5):
    a = sweep_noise(dur * 0.6, 400, 6000)
    b = sweep_noise(dur * 0.4, 6000, 900)
    s = np.concatenate([a * np.linspace(0, 1, len(a)) ** 2, b * np.linspace(1, 0, len(b)) ** 1.5])
    p = np.linspace(-0.8, 0.8, len(s))
    return np.stack([s * np.cos((p + 1) * np.pi / 4), s * np.sin((p + 1) * np.pi / 4)], 1) * 0.35


def click():
    t = tt(0.03)
    return (np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 300) + rng.standard_normal(len(t)) * np.exp(-t * 600) * 0.3) * 0.5


def tick(f=2400):
    t = tt(0.02)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 400) * 0.35


def pop(base):
    t = tt(0.09)
    f = base * (1 + 0.8 * np.minimum(1, t / 0.03))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 40) * 0.45


def spark():
    t = tt(0.45)
    imp = (rng.random(len(t)) > 0.996) * rng.standard_normal(len(t)) * np.exp(-t * 7)
    chirp = np.sin(2 * np.pi * np.cumsum(2000 + 5000 * t) / SR) * np.exp(-t * 14) * 0.25
    return fft_filter(imp * 3, 2500) + chirp


def blip():
    f = rng.choice([880, 1175, 1318, 1760, 2349])
    t = tt(0.05)
    sq = np.sign(np.sin(2 * np.pi * f * t))
    sq = np.round(sq * 4) / 4
    return sq * np.exp(-t * 60) * 0.12


def riser(dur):
    s = sweep_noise(dur, 300, 9000, q=0.5)
    return s * np.linspace(0, 1, len(s)) ** 2.2 * 0.35


def stab(freqs):
    t = tt(0.8)
    s = sum(saw(f, t, 3, 0.01) for f in freqs) / len(freqs)
    return fft_filter(s, hi=4200) * np.exp(-t * 4) * 0.7


# ---------- mixing helpers ----------
def duck_under_voice(n, vo, vo_len, depth=0.38, ramp=0.12, default_len=2.0):
    """Gain envelope (n,) that dips to `depth` under every [id, start_seconds] voice line and eases back."""
    duck = np.ones(n)
    for vid, at in vo:
        a = int(at * SR)
        z = min(n, int((at + vo_len.get(vid, default_len)) * SR))
        r = int(ramp * SR)
        env = np.ones(n)
        env[a:z] = depth
        env[max(0, a - r):a] = np.linspace(1, depth, a - max(0, a - r))
        env[z:min(n, z + r)] = np.linspace(depth, 1, min(n, z + r) - z)
        duck = np.minimum(duck, env)
    return duck


def finish(mix, peak=0.84):
    """Soft-clip and normalise a mix to `peak` (the ad scores' final stage)."""
    mix = np.tanh(mix * 1.1)
    return mix / (np.abs(mix).max() / peak)


def write_wav(path, mix, sr=SR):
    """16-bit stereo WAV."""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
    return path
