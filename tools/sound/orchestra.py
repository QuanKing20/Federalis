"""Plays written notes on recorded instruments and mixes the result.

Instruments: VSCO 2 Community Edition (Versilian Studios, CC0), from the publisher's own download:
https://s3.amazonaws.com/VersilianStudios/VSCO-2.1-XRNI-20170216.zip
SHA-256 d02d87b0804194fcb43c8f56cf01a4ef938d4487ffc5e545500bbfe3d20b828f. See docs/SOUND.md.
Everything is seeded: the same source gives the same audio.
"""
import hashlib, io, os, re, zipfile
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly

SR = 48000
ZIP = os.environ.get("VSCO_ZIP", "/tmp/vsco-dl/xrni.zip")
ZIP_SHA = "d02d87b0804194fcb43c8f56cf01a4ef938d4487ffc5e545500bbfe3d20b828f"
TUNE = {"SViolinVib": -15}                            # cents. This solo violin was recorded 14 to 19 cents sharp of the others.
_zip, _inst = None, {}


def _instrument(name):
    """Read one instrument once: its sample map and its audio, resampled to 48 kHz with silence trimmed."""
    global _zip
    if name in _inst:
        return _inst[name]
    if _zip is None:
        with open(ZIP, "rb") as f:
            assert hashlib.file_digest(f, "sha256").hexdigest() == ZIP_SHA, "Not the recorded instrument download"
        _zip = zipfile.ZipFile(ZIP)
    z = zipfile.ZipFile(io.BytesIO(_zip.read(name + ".xrni")))
    xml = z.read("Instrument.xml").decode("utf8", "replace")
    files = {int(re.search(r"Sample(\d+)", f).group(1)): f for f in z.namelist() if re.search(r"SampleData/Sample\d+", f)}
    out = []
    for i, s in enumerate(re.findall(r"<Sample>(.*?)</Sample>", xml, re.S)):
        def g(tag):
            return re.search(rf"<{tag}>(.*?)</{tag}>", s).group(1)
        out.append(dict(name=g("Name"), base=int(g("BaseNote")), lo=int(g("NoteStart")), hi=int(g("NoteEnd")),
                        v0=int(g("VelocityStart")), v1=int(g("VelocityEnd")), file=files[i], z=z, a=None))
    _inst[name] = out
    return out


def _audio(s):
    if s["a"] is None:
        a, sr = sf.read(io.BytesIO(s["z"].read(s["file"])), dtype="float32", always_2d=True)
        if a.shape[1] == 1:
            a = np.repeat(a, 2, 1)
        a = a[:, :2]
        if sr != SR:
            g = np.gcd(sr, SR)
            a = resample_poly(a, SR // g, sr // g, axis=0).astype(np.float32)
        m = np.abs(a).max(1)
        on = int(np.argmax(m > .02 * m.max()))
        a = a[max(0, on - 96):]
        # Level every recording the same, so loudness comes from the written dynamics and never from the microphone.
        w = a[: int(.9 * SR)]
        a = a / (np.sqrt(np.mean(w ** 2)) + 1e-9) * .1
        s["a"] = a
    return s["a"]


def _env_loop(a, need):
    """Extend a held note past the end of its recording with long equal-power crossfades."""
    st, en = int(len(a) * .35), int(len(a) * .8)
    x = min(int(.35 * SR), (en - st) // 3)
    out = a[:en].copy()
    seg = a[st - x:en]
    t = np.linspace(0, np.pi / 2, x)[:, None]
    while len(out) < need:
        out[-x:] = out[-x:] * np.cos(t) + seg[:x] * np.sin(t)
        out = np.concatenate([out, seg[x:]])
    return out


class Mix:
    """Sections share one hall. `depth` sets how far back a section sits."""

    def __init__(self, seconds, seed=1):
        self.n = int(seconds * SR)
        self.tail = int(6 * SR)
        self.dry = np.zeros((self.n + self.tail, 2), np.float32)
        self.wet = np.zeros_like(self.dry)
        self.rng = np.random.default_rng(seed)
        self.count = 0
        self.turn = {}

    def note(self, inst, midi, t, dur, vel=.6, pan=0., depth=.35, rel=.25, lead=0., human=.008, match=None, gain=1., low=None):
        pool = _instrument(inst)
        if match:
            pool = [s for s in pool if re.search(match, s["name"])]
        v = int(np.clip(vel, 0, 1) * 127)
        best = min(abs(midi - s["base"]) for s in pool)
        near = [s for s in pool if abs(midi - s["base"]) == best] if not any(s["lo"] <= midi <= s["hi"] for s in pool) else \
               [s for s in pool if s["lo"] <= midi <= s["hi"]]
        lay = [s for s in near if s["v0"] <= v <= s["v1"]] or near
        k = (inst, midi, len(lay))
        self.turn[k] = self.turn.get(k, -1) + 1       # take turns between recordings of the same note
        s = lay[self.turn[k] % len(lay)]
        a = _audio(s)
        rate = 2 ** ((midi - s["base"] + TUNE.get(inst, 0) / 100) / 12)
        need = int((dur + rel) * SR * rate) + 8
        if len(a) < need and dur > 1.2 and len(a) > SR * 1.5 and "Pizz" not in inst and rel < .9:
            a = _env_loop(a, need)
        n = min(int((dur + rel) * SR), int((len(a) - 2) / rate))
        pos = np.arange(n) * rate
        i = pos.astype(np.int64)
        f = (pos - i)[:, None].astype(np.float32)
        y = a[i] * (1 - f) + a[i + 1] * f
        e = np.ones(n, np.float32)
        r = min(int(rel * SR), n)
        e[n - r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2
        y = y * e[:, None]
        if low:
            y = sosfilt(butter(2, low, "low", fs=SR, output="sos"), y, axis=0).astype(np.float32)
        y = y * (10 ** ((vel - .6) * 26 / 20)) * gain * (1 + self.rng.normal(0, .035))
        mid = y.mean(1, keepdims=True)
        y = mid + (y - mid) * .6
        th = (pan + 1) * np.pi / 4
        y = y * np.array([np.cos(th), np.sin(th)], np.float32) * 1.414
        t0 = int(max(0, (t - lead + self.rng.normal(0, human))) * SR)
        n = min(n, len(self.dry) - t0)
        if n <= 0:
            return
        self.dry[t0:t0 + n] += y[:n] * (1 - .55 * depth)
        self.wet[t0:t0 + n] += y[:n] * depth
        self.count += 1

    def render(self, loop=False, room=2.1, wet=.9):
        out = self.dry + wet * fftconvolve(self.wet, hall(room), axes=0)[:len(self.dry)].astype(np.float32)
        out = sosfilt(butter(2, 32, "high", fs=SR, output="sos"), out, axis=0)
        if loop:                                     # what rings past the end belongs under the next start
            out[:self.tail] += out[self.n:self.n + self.tail]
            return out[:self.n].astype(np.float32)
        return out.astype(np.float32)


_halls = {}


def hall(rt=2.1):
    """A wooden chamber: a few early reflections, then a tail that darkens as it fades."""
    if rt in _halls:
        return _halls[rt]
    rng = np.random.default_rng(1789)
    n = int(rt * 1.25 * SR)
    t = np.arange(n) / SR
    h = np.zeros((n, 2))
    for lo, hi, r in ((60, 250, 1.1), (250, 1200, 1.), (1200, 4000, .72), (4000, 11000, .4)):
        b = sosfilt(butter(2, (lo, hi), "band", fs=SR, output="sos"), rng.normal(size=(n, 2)), axis=0)
        h += b * (10 ** (-3 * t / (rt * r)))[:, None]
    h *= np.clip((t - .018) / .03, 0, 1)[:, None]
    h /= np.sqrt((h ** 2).sum(0))
    for d, l, r in ((.011, .3, .12), (.017, .1, .28), (.023, .22, .16), (.031, .12, .2), (.041, .15, .1)):
        h[int(d * SR)] += (l, r)
    _halls[rt] = h.astype(np.float32)
    return _halls[rt]


def k_loud(x):
    """Integrated loudness, ITU-R BS.1770 (LUFS)."""
    from scipy.signal import lfilter
    y = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, .73248077421585], x, axis=0)
    y = lfilter([1, -2, 1], [1, -1.99004745483398, .99007225036621], y, axis=0)
    n, h = int(.4 * SR), int(.1 * SR)
    if len(y) < n:
        y = np.pad(y, ((0, n - len(y)), (0, 0)))
    p = np.array([(y[i:i + n] ** 2).mean(0).sum() for i in range(0, len(y) - n + 1, h)])
    l = -.691 + 10 * np.log10(p + 1e-12)
    g = p[l > -70]
    if not len(g):
        return -99.
    g2 = p[(l > -70) & (l > -.691 + 10 * np.log10(g.mean()) - 10)]
    return float(-.691 + 10 * np.log10(g2.mean()))


def master(x, lufs, peak=-2., even=0.):
    """Ride slow level changes a little (`even` 0 to 1), set the loudness, then catch the highest peaks."""
    x = x.astype(np.float64)
    if even:
        w = int(3 * SR)
        p = np.pad((x ** 2).mean(1), (w, w), "wrap")
        c = np.cumsum(p)
        lev = 10 * np.log10((c[2 * w:] - c[:-2 * w])[:len(x)] / (2 * w) + 1e-12)
        x *= (10 ** ((np.percentile(lev, 75) - np.clip(lev, lev.max() - 30, None)) * even / 20))[:, None]
    x *= 10 ** ((lufs - k_loud(x)) / 20)
    lim = 10 ** (peak / 20)
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    g = np.minimum(1, lim / (maximum_filter1d(np.abs(x).max(1), int(.006 * SR)) + 1e-9))
    x *= uniform_filter1d(g, int(.006 * SR))[:, None]
    return np.clip(x, -lim, lim).astype(np.float32)


def save(path, x, q=6):
    import subprocess
    p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", str(x.shape[1] if x.ndim > 1 else 1), "-i", "-",
                        "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", "-c:a", "libvorbis", "-q:a", str(q), path], input=x.astype(np.float32).tobytes())
    assert p.returncode == 0
