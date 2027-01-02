"""Federalis action sounds and rooms. python3 tools/sound/effects.py <folder> [effects room crowd office]
Notes: VSCO 2 CE. Some clicks and switches: Kenney's pack. Everything else is a real recording from FSD50K, a collection of Freesound clips
labeled by people; only clips their makers released under CC0 are used. Sources: docs/SOUND.md. Scores: docs/research/sound-effects.md."""
import hashlib, io, json, os, sys, zipfile
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
from orchestra import Mix, SR, hall, k_loud, save
import music

rng = np.random.default_rng(1787)
low = lambda x, f, o=2: sosfilt(butter(o, f, "low", fs=SR, output="sos"), x, axis=0)
sec = lambda s: int(s * SR)


def place(out, x, t, pan=0., g=1.):
    th = (pan + 1) * np.pi / 4; i = sec(t); n = min(len(x), len(out) - i)
    if n > 0: out[i:i + n] += np.outer(x[:n], (np.cos(th), np.sin(th))) * 1.414 * g


PACKS = {"ui": "f2193d072726d6758a5f7871b2dcc54dcce0d5c35c6f0a62f92549b327c81232"}        # kenney.nl/assets/interface-sounds


def rec(pack, name):
    """One recording from a downloaded pack, trimmed."""
    path = f"{os.environ.get('KENNEY', '/tmp/kenney')}/{pack}.zip"
    with open(path, "rb") as f: assert hashlib.file_digest(f, "sha256").hexdigest() == PACKS[pack], "Not the recorded download"
    a, sr = sf.read(io.BytesIO(zipfile.ZipFile(path).read(f"Audio/{name}.ogg")), always_2d=True)
    a = a.mean(1); g = np.gcd(sr, SR); a = resample_poly(a, SR // g, sr // g); m = np.abs(a) > .02 * np.abs(a).max()
    a = a[int(np.argmax(m)):len(a) - int(np.argmax(m[::-1]))]; return a / np.abs(a).max()


REAL = {"332112": ("dev", "1baec1c310b23ae74cac5f4c80a5a96ce3254c2b811044e537f29430fe349df3"),
         "173941": ("eval", "ad25d86d22b8650c279642838d103b6a638be6bff51f366c0c4285089ce5c6d7"),
         "432333": ("dev", "1e1e7522a9f207b23e1b29cc3a4b18e45260c078e9062cfa296e8d9a89f57e34"),
         "432330": ("dev", "b45bfd030221e1d6befd04d7463260e5e7e3dcfb1da5681ee828ed6669dca004"),
         "138113": ("dev", "1fad3e57d2c9cc54b22940585e0a5e0599380c2cecfcd1580fbd23b44e0b8e04"),
         "339069": ("dev", "3ed497b9cabc310bf713eb7007fc8207391f098071b76a7ab2302ad8ee5444b7"),
         "365893": ("dev", "324962a3c8688b720ee7dfe7ac35b2b0a37f912ce1e61554845c020fd0ad0b9f"),
         "211246": ("dev", "84160338bdc5653f6d8ae9231426a0d5b995b13d070f2bab95c98f001639ebbd"),
         "113218": ("dev", "f90a458a5c465e120de152ba68de3d0235cdc24065ca8934891532f5ada2d09f"),
         "340928": ("dev", "87ccfe5c6b16d32581e9c83e29cac876e60348359b0fd34013ad5e8914361146"),
         "340931": ("dev", "685c89649ed01282f77c21f9df5616ff370d6f51d7c5801866e2ae0e1e4ab188"),
         "274349": ("dev", "1806cb5f791059bf8c605c65307f75067e6f550dada69b43b28d6bc8d5f20113"),
         "114254": ("eval", "1bd6ea0e6c6dfc1d480f15f4d1cb6df3552eb3ab6f738c0b24c7345d8b5b59c7"),
         "399070": ("dev", "2992d84263799f6fb1bd16626c955091b943e4c71745c3bc794f8ce03f948824")}


def real(i):
    """One FSD50K clip, from huggingface.co/datasets/Fhrozen/FSD50k, saved as <FSD folder>/clips/<part>/<id>.wav. Same clip on Freesound: freesound.org/s/<id>"""
    part, sha = REAL[i]; path = f"{os.environ.get('FSD', '/tmp/fsd')}/clips/{part}/{i}.wav"
    with open(path, "rb") as f: assert hashlib.file_digest(f, "sha256").hexdigest() == sha, "Not the recorded clip " + i
    a, sr = sf.read(path, always_2d=True); g = np.gcd(sr, SR); a = resample_poly(a.mean(1), SR // g, sr // g); a = sosfilt(butter(2, 60, "high", fs=SR, output="sos"), a); return a / np.abs(a).max()


def quick(x, share=.25, lead=.006):
    """Cut so the sound is heard at once: a few thousandths of a second before it first gets loud."""
    i = max(0, int(np.argmax(np.abs(x) > share * np.abs(x).max())) - sec(lead)); y = x[i:].copy(); n = sec(.003); y[:n] *= np.linspace(0, 1, n); return y


page = lambda k: quick(real("332112")[sec(.4):sec(1.15)], .15) if k == 1 else quick(real("211246")[sec(.45):sec(1.3)], .1) if k == 2 else quick(real("332112")[sec(.8):sec(1.55)], .15)


def in_room(x, rt=.5, wet=.2, extra=.5):
    x = np.pad(x, ((0, sec(extra)), (0, 0)))
    return x + wet * fftconvolve(x, hall(rt), axes=0)[:len(x)]


def gavel():
    """Two strikes of a wood gavel, in a large room."""
    g = real("173941"); x = np.zeros((sec(1.4), 2))
    for t, at, k in ((0, .2, 1.), (.46, 1.18, .85)):
        y = quick(g[sec(at):sec(at + .75)]); y *= np.minimum(1, np.arange(len(y))[::-1] / sec(.2)); place(x, y / np.abs(y).max(), t, 0, k)
    return in_room(x, 1.5, .1, .9)


def notes(seconds, seq, depth=.3):
    m = Mix(seconds, seed=7)
    for inst, p, t, v in seq: m.note(inst, p, t, 1.4, v, depth=depth, rel=.9, human=0)
    return m.render(room=1.2)[:sec(seconds)]


def click(k, s=1.):
    y = rec("ui", f"switch_00{k}"); x = np.zeros((len(y), 2)); place(x, y, 0, 0, s); return in_room(x, .35, .06, .15)


def applause(seconds=6.5):
    """Three real audiences clapping at once, placed across the room."""
    x = np.zeros((sec(seconds + .3), 2))
    for i, pan, t, g in (("432333", -.55, 0, 1.), ("432330", .55, .05, .95), ("138113", 0, .12, .7)):
        y = quick(real(i), .12)[:sec(seconds - t)]; y = y / np.sqrt((y ** 2).mean()); n = sec(1.8); y[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)); place(x, y, t, pan, g)
    return in_room(x, 1.3, .12, .6)


def both(*xs):
    n = max(len(x) + sec(t) for x, t, _ in xs); out = np.zeros((n, 2))
    for x, t, g in xs: out[sec(t):sec(t) + len(x)] += x * g / (np.abs(x).max() + 1e-9)
    return out


def pen(seconds=.95):
    """A signature: two quick strokes of a real pen."""
    y = real("365893")[sec(4.6):sec(4.6 + seconds + .1)]; y = quick(y, .2)[:sec(seconds)]; y[-sec(.1):] *= np.linspace(1, 0, sec(.1)); x = np.zeros((len(y), 2)); place(x, y / np.abs(y).max(), 0, .1); return in_room(x, .4, .06, .2)


def tap(k):
    """Three light presses, so the most common sound never repeats exactly."""
    y = quick(real("113218")) if k == 2 else quick(rec("ui", "switch_003" if k == 1 else "tick_004")); x = np.zeros((len(y), 2)); place(x, low(y, 9000), 0); return in_room(x, .35, .04, .12)


def knock():
    """A real hand knocking on a door."""
    y = quick(real("114254"), .15); y[-sec(.1):] *= np.linspace(1, 0, sec(.1)); x = np.zeros((len(y), 2)); place(x, low(y, 8000), 0); return in_room(x, .5, .15, .4)


def sheet(k=1):
    y = page(k); x = np.zeros((len(y), 2)); place(x, y, 0, .1); return in_room(x, .4, .08, .2)


def effects():
    H, MB, P = "Harp", "Marimba", "UprightPiano"
    return {  # name: (sound, loudest moment in LUFS). Small things stay small.
        "tap1": (tap(1), -35), "tap2": (tap(2), -35), "tap3": (tap(3), -35),
        "page1": (sheet(1), -32), "page2": (sheet(2), -32), "page3": (sheet(3), -32),
        "on": (click(4), -33),
        "off": (click(7), -33),
        "no": (notes(1.2, [(MB, 45, 0, .56), (MB, 44, .12, .54)], .2), -27),                                               # two dull low notes, a half step down
        "alert": (knock(), -26),                                                                                          # someone is at your office door
        "good": (notes(2.4, [(H, 62, 0, .6), (H, 66, .09, .6), (H, 69, .18, .64), (H, 74, .28, .7), (P, 50, .28, .45)]), -23),   # D major, rising
        "bad": (notes(2.6, [(MB, 57, 0, .6), (MB, 53, .22, .6), (P, 50, .46, .56), (P, 38, .46, .6)]), -24),                # D minor, falling, slower
        "vote": (both((gavel_tick(), 0, .7), (gavel_tick(), .13, .5), (notes(1.9, [(MB, 62, 0, .6), (MB, 69, .02, .6)]), .26, .8)), -24),
        "quarter": (both((sheet(2), 0, .6), (notes(2.4, [(P, 50, 0, .5), (P, 57, .02, .46), (H, 69, .16, .5)]), .2, .7)), -25),
        "sign": (both((pen(), 0, .4), (notes(2.6, [(H, 50, 0, .6), (H, 57, .07, .6), (H, 62, .14, .62), (H, 66, .21, .64), (H, 69, .28, .66), (MB, 62, .28, .4)]), .85, .9)), -22),
        "gavel": (gavel(), -19),
        "applause": (applause(), -24),
        "sworn": (music.sworn(), -19), "honor": (music.honor(), -20), "farewell": (music.farewell(), -21),
    }


def gavel_tick():
    """One light wood tap: a name ticked off on the roll."""
    y = quick(real("173941")[sec(2.28):sec(2.5)]); y = low(y, 2600); y[-sec(.05):] *= np.linspace(1, 0, sec(.05)); x = np.zeros((len(y), 2)); place(x, y / np.abs(y).max(), 0, -.1); return in_room(x, .4, .08, .2)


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


def talkers(seconds, layers, gap):
    """People talking, as one long piece without a seam. Short stretches of four real crowds overlap, `layers` deep, so no one can be followed."""
    clips = [real(i) for i in ("340928", "340931", "274349", "399070")]; clips = [c / np.sqrt((c ** 2).mean()) for c in clips]; n = sec(seconds); x = np.zeros((n + sec(8), 2))
    for k in range(layers):
        t = rng.uniform(0, gap)
        while t < seconds:
            c = clips[rng.choice(4, p=(.38, .14, .28, .2))]; m = min(len(c) - 1, sec(rng.uniform(1.6, 5.5))); i = rng.integers(0, len(c) - m); y = c[i:i + m].copy()
            r = rng.uniform(.93, 1.06); y = np.interp(np.arange(0, m - 1, r), np.arange(m), y); f = min(len(y) // 3, sec(.7)); e = np.sin(np.linspace(0, np.pi / 2, f)); y[:f] *= e; y[-f:] *= e[::-1]
            place(x, y, t, rng.uniform(-.9, .9), rng.uniform(.5, 1)); t += len(y) / SR - f / SR + rng.uniform(0, gap)
    return x


def smooth(x, n, share=.6):
    """Even out slow swells, so no stretch of the loop stands out."""
    w = sec(1.5); p = np.concatenate([x[-w:], x, x[:w]]); c = np.cumsum((p ** 2).mean(1)); lev = 10 * np.log10((c[2 * w:] - c[:-2 * w])[:n] / (2 * w)); return x * (10 ** ((np.median(lev) - lev) * share / 20))[:, None]


def room(seconds=84):
    """The chamber: members talking across a large hall, with papers and a few steps."""
    n = sec(seconds); dry = low(talkers(seconds, 5, .8), 8000, 1); dry = np.pad(dry, ((0, sec(4)), (0, 0)))
    x = .8 * dry + .4 * fftconvolve(dry, hall(1.8), axes=0)[:len(dry)]; x /= np.sqrt((x ** 2).mean())
    for _ in range(9): place(x, low(in_room(page(rng.integers(1, 4))[:, None] * np.ones(2), 1.5, .5)[:, 0], 4000), rng.uniform(1, seconds - 2), rng.uniform(-.8, .8), 1.2)
    x = smooth(ring(x, n), n); return x * 10 ** ((-26 - k_loud(x)) / 20)


def ring(x, n):
    """What sounds past the end belongs under the next start."""
    k = len(x) - n; x[:k] += x[n:]; return x[:n]


def crowd(seconds=72):
    """A campaign stop: people talking before the speech, and three short rounds of clapping. Little echo, because there are no walls."""
    n = sec(seconds); x = talkers(seconds, 6, .5); x = .9 * x + .15 * fftconvolve(x, hall(.7), axes=0)[:len(x)]; x /= np.sqrt((x ** 2).mean())
    for t, d, g in ((14, 4.6, 1.), (37, 3.4, .7), (55, 6., 1.1)): c = applause(d); c = c / np.sqrt((c ** 2).mean()); f = sec(.5); c[:f] *= np.linspace(0, 1, f)[:, None]; i = sec(t); x[i:i + len(c)] += c * g
    x = smooth(ring(x, n), n, .4); return x * 10 ** ((-27 - k_loud(x)) / 20)


def office(seconds=80):
    """The office with the door shut: a real wall clock, a page now and then, and people talking somewhere down the hall, too far to follow."""
    n = sec(seconds); x, pages = np.zeros((n, 2)), np.zeros((n, 2)); tick = real("339069")           # four ticks in four seconds, recorded as a loop
    for s in range(0, seconds, 4): place(x, tick, s, -.5, .22)          # no echo added: its own room is already in the recording
    for t, k in ((7, 1), (24, 3), (29, 2), (51, 1), (58, 3), (74, 2)): place(pages, page(k), t, .15, .13)
    hallway = ring(talkers(seconds, 2, 1.5), n); hallway /= np.sqrt((hallway ** 2).mean()); x += pages + .003 * low(low(hallway, 1200), 1200)
    return x * 10 ** ((-29 - k_loud(x)) / 20)


if __name__ == "__main__":
    folder, want = sys.argv[1], sys.argv[2:] or ["effects", "room", "crowd", "office"]
    if "effects" in want: write_effects(folder)
    for name, make, file in (("room", room, "room-chamber"), ("crowd", crowd, "room-crowd"), ("office", office, "room-office")):
        if name not in want: continue
        y = make(); save(f"{folder}/{file}.ogg", y, 4); print(name, len(y) / SR, "s", round(k_loud(y), 1), "peak", round(float(np.abs(y).max()), 2), "seam", round(float(np.abs(y[0] - y[-1]).max()), 4))
