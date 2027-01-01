"""Federalis action sounds and the chamber room. python3 tools/sound/effects.py <folder> [effects room crowd office]
Notes: VSCO 2 CE (CC0). Pages and clicks: Kenney's RPG Audio and Interface Sounds (CC0). Gavel, clapping and footsteps are made here.
The murmur is eSpeak NG reading the U.S. Constitution in many voices at once, blurred by the hall. No recording of a real person is used."""
import hashlib, io, json, os, sys, zipfile
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
from orchestra import Mix, SR, hall, k_loud, save
import music

rng = np.random.default_rng(1787)
band = lambda x, lo, hi, o=2: sosfilt(butter(o, (lo, hi), "band", fs=SR, output="sos"), x, axis=0)
low = lambda x, f, o=2: sosfilt(butter(o, f, "low", fs=SR, output="sos"), x, axis=0)
sec = lambda s: int(s * SR)


def place(out, x, t, pan=0., g=1.):
    th = (pan + 1) * np.pi / 4; i = sec(t); n = min(len(x), len(out) - i)
    if n > 0: out[i:i + n] += np.outer(x[:n], (np.cos(th), np.sin(th))) * 1.414 * g


def modes(seconds, parts):
    """A struck object: each part is (pitch in Hz, loudness, seconds to fade by 60 dB)."""
    t = np.arange(sec(seconds)) / SR
    return sum(a * np.sin(2 * np.pi * f * t + i) * 10 ** (-3 * t / d) for i, (f, a, d) in enumerate(parts)) * np.minimum(1, t / .0006)


def hit(seconds, lo, hi, fade):
    t = np.arange(sec(seconds)) / SR
    return band(rng.normal(size=len(t)), lo, hi) * 10 ** (-3 * t / fade)


PACKS = {"rpg": "6dbeaf8544da958d8f2adcb4a4a4b76c1ade34a05f8ab9edccd327da7375f38b",       # kenney.nl/assets/rpg-audio
         "ui": "f2193d072726d6758a5f7871b2dcc54dcce0d5c35c6f0a62f92549b327c81232"}        # kenney.nl/assets/interface-sounds


def rec(pack, name):
    """One recording from a downloaded pack, trimmed."""
    path = f"{os.environ.get('KENNEY', '/tmp/kenney')}/{pack}.zip"
    with open(path, "rb") as f: assert hashlib.file_digest(f, "sha256").hexdigest() == PACKS[pack], "Not the recorded download"
    a, sr = sf.read(io.BytesIO(zipfile.ZipFile(path).read(f"Audio/{name}.ogg")), always_2d=True)
    a = a.mean(1); g = np.gcd(sr, SR); a = resample_poly(a, SR // g, sr // g); m = np.abs(a) > .02 * np.abs(a).max()
    a = a[int(np.argmax(m)):len(a) - int(np.argmax(m[::-1]))]; return a / np.abs(a).max()


leaf = lambda k: rec("rpg", f"bookFlip{k}")


def in_room(x, rt=.5, wet=.2, extra=.5):
    x = np.pad(x, ((0, sec(extra)), (0, 0)))
    return x + wet * fftconvolve(x, hall(rt), axes=0)[:len(x)]


def gavel():
    x = np.zeros((sec(1.0), 2))
    for t, g, d in ((0, 1., 1.), (.43, .85, 1.012)):
        place(x, modes(.3, [(520 * d, 1, .09), (952 * d, .8, .072), (1508 * d, .6, .054), (2392 * d, .3, .036)]), t, 0, g); place(x, .5 * hit(.04, 1500, 8000, .012), t, 0, g)
    return in_room(x, 1.5, .14, 1.0)


def notes(seconds, seq, depth=.3):
    m = Mix(seconds, seed=7)
    for inst, p, t, v in seq: m.note(inst, p, t, 1.4, v, depth=depth, rel=.9, human=0)
    return m.render(room=1.2)[:sec(seconds)]


def click(k, s=1.):
    y = rec("ui", f"switch_00{k}"); x = np.zeros((len(y), 2)); place(x, y, 0, 0, s); return in_room(x, .35, .06, .15)


def applause(seconds=6.5, people=70):
    """People clapping: each has a pace, a pair of hands and a place in the room."""
    x = np.zeros((sec(seconds), 2))
    for _ in range(people):
        t, pace, f, pan, stop, g = rng.uniform(0, .5), rng.uniform(.2, .3), rng.uniform(850, 1900), rng.uniform(-.9, .9), rng.uniform(.62, .97) * seconds, rng.uniform(.3, 1)
        while t < stop:
            place(x, band(rng.normal(size=sec(.045)), f * .7, min(f * 2.2, 9000)) * 10 ** (-3 * np.arange(sec(.045)) / SR / .03), t, pan, g * min(1, (stop - t) / 1.6 + .25) * min(1, .35 + t))
            t += pace * rng.normal(1, .06)
    return in_room(x, 1.5, .4, .8)


def both(*xs):
    n = max(len(x) + sec(t) for x, t, _ in xs); out = np.zeros((n, 2))
    for x, t, g in xs: out[sec(t):sec(t) + len(x)] += x * g / (np.abs(x).max() + 1e-9)
    return out


def sheet(k=1):
    y = leaf(k); x = np.zeros((len(y), 2)); place(x, y, 0, .1); return in_room(x, .4, .08, .2)


def effects():
    H, MB = "Harp", "Marimba"
    return {  # name: (sound, loudest moment in LUFS). Small things stay small.
        "tap": (click(6), -35),
        "page1": (sheet(1), -32), "page2": (sheet(2), -32), "page3": (sheet(3), -32),
        "on": (click(4), -33),
        "off": (click(5), -33),
        "no": (both((notes(.7, [(MB, 50, 0, .6), (MB, 49, .11, .55)]), 0, 1),), -25),
        "alert": (notes(1.5, [(MB, 69, 0, .6), (MB, 74, .13, .68), (H, 74, .13, .5)]), -23),
        "good": (notes(1.9, [(H, 62, 0, .6), (H, 66, .09, .6), (H, 69, .18, .64), (H, 74, .28, .7)]), -23),
        "bad": (notes(1.9, [(MB, 57, 0, .6), (MB, 53, .17, .6), ("UprightPiano", 38, .34, .6), ("UprightPiano", 50, .34, .5)]), -23),
        "vote": (both((click(5), 0, .5), (notes(1.4, [(MB, 62, 0, .6), (MB, 69, .1, .62)]), .05, .6)), -24),
        "quarter": (both((sheet(2), 0, .5), (notes(2., [("UprightPiano", 50, 0, .5), (MB, 62, 0, .5), (H, 69, .16, .5)]), .2, .6)), -25),
        "sign": (both((sheet(1), 0, .45), (notes(2.2, [(H, 50, 0, .6), (H, 57, .07, .6), (H, 62, .14, .62), (H, 66, .21, .64), (H, 69, .28, .66)]), .3, .75)), -22),
        "gavel": (gavel(), -19),
        "applause": (applause(), -24),
        "sworn": (music.sworn(), -19), "honor": (music.honor(), -20), "farewell": (music.farewell(), -21),
    }


def write_effects(folder):
    gap, out, at, index = sec(.06), [], 0, {}
    for name, (x, lv) in effects().items():
        w = sec(.4); y = np.pad(x, ((w, w), (0, 0)))
        x = x * 10 ** ((lv - max(k_loud(y[i:i + w]) for i in range(0, len(y) - w, sec(.05)))) / 20)
        e = np.abs(x).max(1); x = x[:len(x) - int(np.argmax(e[::-1] > e.max() * .002))]; f = min(sec(.04), len(x) // 4); x[-f:] *= np.linspace(1, 0, f)[:, None]
        pk = np.abs(x).max(); x *= min(1, .7 / pk)
        index[name] = [round(at / SR, 4), round(len(x) / SR, 4)]
        print(name.ljust(9), round(len(x) / SR, 2), "s", "peak", round(float(min(pk, .7)), 2))
        out += [x, np.zeros((gap, 2))]; at += len(x) + gap
        save(f"/tmp/snd/fx-{name}.ogg", x)
    save(f"{folder}/effects.ogg", np.concatenate(out)); print(json.dumps(index))


def voices():
    """Lines spoken by eSpeak NG, as arrays at 48 kHz."""
    import ctypes, espeakng_loader as L
    lib = ctypes.CDLL(L.get_library_path()); rate = lib.espeak_Initialize(2, 0, str(L.get_data_path()).encode(), 0); buf = []
    CB = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.POINTER(ctypes.c_short), ctypes.c_int, ctypes.c_void_p)
    cb = CB(lambda w, n, e: (buf.append(np.ctypeslib.as_array(w, (n,)).copy()) if n and w else None, 0)[1]); lib.espeak_SetSynthCallback(cb)
    text = ["All legislative powers herein granted shall be vested in a Congress of the United States", "which shall consist of a Senate and House of Representatives", "No person shall be a Representative who shall not have attained to the age of twenty five years",
            "The House of Representatives shall choose their Speaker and other officers", "Each House shall keep a journal of its proceedings", "a majority of each shall constitute a quorum to do business", "All bills for raising revenue shall originate in the House",
            "but the Senate may propose or concur with amendments as on other bills", "The Congress shall have power to lay and collect taxes", "to regulate commerce with foreign nations and among the several states", "to establish post offices and post roads", "yes, I agree", "on that point, no", "he shall sign it, but if not he shall return it"]

    def say(k, keep=cb):                                # keep: the library calls cb, so it must not be freed
        v = ["en-us+m1", "en-us+m2", "en-us+m3", "en-us+f1", "en-us+f2", "en-us+m4", "en-us+f3", "en-us+m5", "en-us+f4", "en-us+m7"][k % 10]; lib.espeak_SetVoiceByName(v.encode())
        lib.espeak_SetParameter(1, int(140 + 50 * ((k * 7) % 10) / 10), 0); lib.espeak_SetParameter(3, int(30 + 35 * ((k * 3) % 11) / 11), 0); lib.espeak_SetParameter(4, 65, 0)
        buf.clear(); s = text[(k * 5 + k // 14) % len(text)].encode() + b"\0"; lib.espeak_Synth(s, len(s), 0, 0, 0, 1, None, None); lib.espeak_Synchronize()
        y = np.concatenate(buf).astype(np.float64) / 32768; g = np.gcd(rate, SR); return resample_poly(y, SR // g, rate // g)
    return say


def room(seconds=84, people=34):
    say, n, pad = voices(), sec(seconds), sec(12)
    dry = np.zeros((n + pad, 2)); k = 0
    for who in range(people):
        t, pan, far = rng.uniform(0, 7), rng.uniform(-.85, .85), rng.uniform(.25, 1)
        while t < seconds:
            y = say(who + 10 * (k % 9)); k += 1
            y = low(y, 900 + 1500 * far, 2); y = y / (np.sqrt((y ** 2).mean()) + 1e-9)
            place(dry, y * np.minimum(1, np.minimum(np.arange(len(y)), np.arange(len(y))[::-1]) / 2400), t, pan, .25 + .5 * far)
            t += len(y) / SR + rng.exponential(2.6) + .5
    wet = fftconvolve(dry, hall(2.1), axes=0)[:len(dry)]; x = .16 * dry + wet
    for _ in range(9): place(x, low(in_room(leaf(rng.integers(1, 4))[:, None] * np.ones(2), 1.5, .5)[:, 0], 4000), rng.uniform(1, seconds - 2), rng.uniform(-.8, .8), .5)
    for _ in range(4):                                  # a few unhurried steps on carpeted stone
        t, pan = rng.uniform(2, seconds - 8), rng.uniform(-.7, .7)
        for j in range(rng.integers(5, 9)): place(x, in_room((modes(.12, [(95, 1, .07), (210, .4, .04)]) + .15 * hit(.12, 400, 2500, .02))[:, None] * np.ones(2), 1.5, .6)[:, 0], t + j * .56, pan + j * .05, .3)
    x[:pad] += x[n:n + pad]; x = x[:n]                  # the end flows into the beginning
    air = low(np.fft.irfft(np.fft.rfft(rng.normal(size=(n, 2)), axis=0) / np.maximum(1, np.arange(n // 2 + 1))[:, None] ** .5, n, axis=0), 700, 1)
    air *= 10 ** ((k_loud(x) - 13 - k_loud(air)) / 20); x = x + air
    w = sec(1.5); p = np.concatenate([x[-w:], x, x[:w]]); c = np.cumsum((p ** 2).mean(1)); lev = 10 * np.log10((c[2 * w:] - c[:-2 * w])[:n] / (2 * w)); x = x * (10 ** ((np.median(lev) - lev) * .6 / 20))[:, None]
    return x * 10 ** ((-26 - k_loud(x)) / 20)


def ring(x, n):
    """What sounds past the end belongs under the next start."""
    k = len(x) - n; x[:k] += x[n:]; return x[:n]


def air(n, cut, level):
    """Still air: soft noise that is darker the higher it goes."""
    y = low(np.fft.irfft(np.fft.rfft(rng.normal(size=(n, 2)), axis=0) / np.maximum(1, np.arange(n // 2 + 1))[:, None] ** .5, n, axis=0), cut, 1)
    return y * 10 ** ((level - k_loud(y)) / 20)


def crowd(seconds=72, people=44):
    """A campaign stop outdoors: people talking before the speech, and three short rounds of clapping. Little echo, because there are no walls."""
    say, n = voices(), sec(seconds); dry = np.zeros((n + sec(12), 2)); k = 0
    for who in range(people):
        t, pan, far = rng.uniform(0, 5), rng.uniform(-.95, .95), rng.uniform(.2, 1)
        while t < seconds:
            y = low(say(who + 10 * (k % 9)), 1300 + 1900 * far); k += 1
            r = rng.uniform(.96, 1.14); i = np.arange(0, len(y) - 1, r); y = np.interp(i, np.arange(len(y)), y)            # no two people share a voice
            y /= np.sqrt((y ** 2).mean()) + 1e-9
            place(dry, y * np.minimum(1, np.minimum(np.arange(len(y)), np.arange(len(y))[::-1]) / 2400), t, pan, .2 + .5 * far); t += len(y) / SR + rng.exponential(1.6) + .3
    x = .3 * dry + .55 * fftconvolve(dry, hall(.7), axes=0)[:len(dry)]; x /= np.sqrt((x ** 2).mean())
    for t, d, m, g in ((14, 4.5, 30, .9), (37, 3.2, 16, .6), (55, 5.5, 42, 1.)):
        c = applause(d, m); c = low(c, 5000) / (np.abs(c).max() + 1e-9) * 5 * g; i = sec(t); x[i:i + len(c)] += c
    x = ring(x, n); x += air(n, 900, k_loud(x) - 14)
    return x * 10 ** ((-27 - k_loud(x)) / 20)


def office(seconds=80):
    """The office with the door shut: a wall clock, a page now and then, staff talking in the next room, the building's air."""
    say, n = voices(), sec(seconds); far = np.zeros((n + sec(12), 2)); near = np.zeros_like(far)
    for who, t in ((0, 4), (3, 9), (1, 15), (3, 33), (5, 38), (0, 43), (4, 62), (2, 67)):                                   # short exchanges, then quiet
        y = say(who); y = low(low(y, 650), 650); y /= np.sqrt((y ** 2).mean()) + 1e-9; place(far, y * np.minimum(1, np.arange(len(y))[::-1] / 4800), t, .55)
    x = .25 * far + fftconvolve(far, hall(1.1), axes=0)[:len(far)]; x *= .05 / (np.sqrt((x ** 2).mean()) + 1e-9)
    for s in range(seconds):                            # a tick and a softer tock
        f = 1. if s % 2 else .88; place(near, low(modes(.06, [(1450 * f, 1, .02), (2600 * f, .5, .012), (620 * f, .6, .03)]), 3200), s + .01, -.5, .1 if s % 2 else .075)
    for t, k in ((7, 1), (24, 3), (29, 2), (51, 1), (58, 3), (74, 2)): place(near, low(leaf(k), 5000), t, .15, .16)
    for t in (20, 47.3, 71): place(near, modes(.1, [(180, 1, .05), (420, .5, .03)]) + .3 * hit(.1, 600, 3000, .02), t, .2, .08)   # a cup or a folder set down
    x = ring(x + near + .3 * fftconvolve(near, hall(.5), axes=0)[:len(near)], n); x += air(n, 160, k_loud(x) - 20)
    return x * 10 ** ((-34 - k_loud(x)) / 20)


if __name__ == "__main__":
    folder, want = sys.argv[1], sys.argv[2:] or ["effects", "room", "crowd", "office"]
    if "effects" in want: write_effects(folder)
    for name, make, file in (("room", room, "room-chamber"), ("crowd", crowd, "room-crowd"), ("office", office, "room-office")):
        if name not in want: continue
        y = make(); save(f"{folder}/{file}.ogg", y, 4); print(name, len(y) / SR, "s", round(k_loud(y), 1), "peak", round(float(np.abs(y).max()), 2), "seam", round(float(np.abs(y[0] - y[-1]).max()), 4))
