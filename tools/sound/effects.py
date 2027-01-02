"""Federalis action sounds and rooms. python3 tools/sound/effects.py <folder> [effects room crowd office]
Notes: VSCO 2 CE. Everything that is not a note is a real recording from FSD50K, a collection of Freesound clips
labeled by people; only clips their makers released under CC0 are used. Sources: docs/SOUND.md. Scores: docs/research/sound-effects.md."""
import hashlib, json, os, sys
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


REAL = {"332112": ("dev", "1baec1c310b23ae74cac5f4c80a5a96ce3254c2b811044e537f29430fe349df3"),
         "173941": ("eval", "ad25d86d22b8650c279642838d103b6a638be6bff51f366c0c4285089ce5c6d7"),
         "432333": ("dev", "1e1e7522a9f207b23e1b29cc3a4b18e45260c078e9062cfa296e8d9a89f57e34"),
         "432330": ("dev", "b45bfd030221e1d6befd04d7463260e5e7e3dcfb1da5681ee828ed6669dca004"),
         "138113": ("dev", "1fad3e57d2c9cc54b22940585e0a5e0599380c2cecfcd1580fbd23b44e0b8e04"),
         "339069": ("dev", "3ed497b9cabc310bf713eb7007fc8207391f098071b76a7ab2302ad8ee5444b7"),
         "211246": ("dev", "84160338bdc5653f6d8ae9231426a0d5b995b13d070f2bab95c98f001639ebbd"),
         "113218": ("dev", "f90a458a5c465e120de152ba68de3d0235cdc24065ca8934891532f5ada2d09f"),
         "340928": ("dev", "87ccfe5c6b16d32581e9c83e29cac876e60348359b0fd34013ad5e8914361146"),
         "340931": ("dev", "685c89649ed01282f77c21f9df5616ff370d6f51d7c5801866e2ae0e1e4ab188"),
         "274349": ("dev", "1806cb5f791059bf8c605c65307f75067e6f550dada69b43b28d6bc8d5f20113"),
         "340084": ("dev", "99109b6c5eeee22f85993fe0e5a0cb616e900cb6b5d737efde608eb9bddd4778"),
         "332668": ("dev", "7ef486b99d03913b64be1d1decbbfef1d8a84b0c3196c2cd1553b6cba6928a5a"),
         "149268": ("dev", "3f9f61e64e326a3c016c6d5bcfcb5f3c3af4d6ab27c3aae1f7dd95a7bad953e2"),
         "365610": ("eval", "aabb845da1d15f3f6141e8023373f5d4a3ee70ec1562e43f76abae200d00fe04"),
         "335498": ("dev", "f3f422576fffe99ea30fe1e9975c58b20e345d4d5c6eb680a2f5384e26e6ca23"),
         "114254": ("eval", "1bd6ea0e6c6dfc1d480f15f4d1cb6df3552eb3ab6f738c0b24c7345d8b5b59c7"),
         "399070": ("dev", "2992d84263799f6fb1bd16626c955091b943e4c71745c3bc794f8ce03f948824")}


def real(i):
    """One FSD50K clip, from huggingface.co/datasets/Fhrozen/FSD50k, saved as <FSD folder>/clips/<part>/<id>.wav. Same clip on Freesound: freesound.org/s/<id>"""
    part, sha = REAL[i]; path = f"{os.environ.get('FSD', '/tmp/fsd')}/clips/{part}/{i}.wav"
    with open(path, "rb") as f: assert hashlib.file_digest(f, "sha256").hexdigest() == sha, "Not the recorded clip " + i
    a, sr = sf.read(path, always_2d=True); g = np.gcd(sr, SR); a = resample_poly(a.mean(1), SR // g, sr // g); a = sosfilt(butter(4, 90, "high", fs=SR, output="sos"), a); return a / np.abs(a).max()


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
    return in_room(x, .7, .3, 1.)


def notes(seconds, seq, depth=.3, dur=1.4, rel=.9):
    m = Mix(seconds, seed=7)
    for inst, p, t, v in seq: m.note(inst, p, t, dur, v, depth=depth, rel=rel, human=0)
    return m.render(room=1.2)[:sec(seconds)]


def press(i, pitch, fade=.16, top=9000):
    """One press of a real button, a little higher or lower, without the click of letting go."""
    y = quick(real(i)); y = np.interp(np.arange(0, len(y) - 1, pitch), np.arange(len(y)), y)[:sec(fade)]; y *= np.linspace(1, 0, len(y)) ** .7
    x = np.zeros((len(y), 2)); place(x, low(y, top), 0); return in_room(x, .35, .04, .12)


def bell():
    """Two rings of a real bell. In the U.S. House two bells call a vote recorded by name: House Manual, 104th Congress, section on the bells."""
    y = quick(real("149268")); y = y[:sec(1.5)] * np.linspace(1, 0, sec(1.5)) ** 2; x = np.zeros((sec(2.1), 2))
    for t, g in ((0, 1.), (.42, .9)): place(x, y, t, .1, g)
    return in_room(low(x, 5000), .8, .1, .3)


def tear():
    """A leaf torn off a desk calendar."""
    y = quick(real("365610")[sec(.38):sec(.86)], .2); y[-sec(.12):] *= np.linspace(1, 0, sec(.12)); x = np.zeros((len(y), 2)); place(x, low(y, 9000), 0, .1); return in_room(x, .4, .08, .2)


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


def pen():
    """A signature: real pen strokes on paper."""
    y = quick(real("335498"), .3)[:sec(1.15)]; y[-sec(.1):] *= np.linspace(1, 0, sec(.1)); x = np.zeros((len(y), 2)); place(x, y / np.abs(y).max(), 0, .1); return in_room(x, .4, .06, .2)


# the same button each time, never at exactly the same pitch
tap = lambda k: press("113218", (1, .97, 1.035)[k - 1])


def knock():
    """A real hand knocking on a door."""
    y = quick(real("114254"), .15); y[-sec(.1):] *= np.linspace(1, 0, sec(.1)); x = np.zeros((len(y), 2)); place(x, low(y, 8000), 0); return in_room(x, .5, .15, .4)


def sheet(k=1):
    y = page(k); x = np.zeros((len(y), 2)); place(x, y, 0, .1); return in_room(x, .4, .08, .2)


def effects():
    return {  # name: (sound, loudest moment in LUFS). Small things stay small.
        "tap1": (tap(1), -35), "tap2": (tap(2), -35), "tap3": (tap(3), -35),
        "page1": (sheet(1), -32), "page2": (sheet(2), -32), "page3": (sheet(3), -32),
        "on": (press("340084", 1.12), -33),
        "off": (press("340084", .88), -33),
        "no": (press("332668", 1.5, .2, 2200), -30),                                                    # a dull thud: nothing gives
        "alert": (knock(), -26),                                                                                          # someone is at your office door
        "good": (notes(2.3, [("TrumpetStac", 69, 0, .6), ("TrumpetStac", 69, .13, .56), ("TrumpetSus", 74, .26, .6), ("FHornSus", 66, .26, .6), ("FHornSus", 62, .26, .56), ("Glockenspiel", 86, .26, .5), ("Glockenspiel", 90, .38, .5)], .35, .9, .5), -23),     # two short notes and a bright major chord, high
        "bad": (notes(2.7, [("BassoonVib", 53, 0, .56), ("BassoonVib", 52, .42, .54), ("BassoonVib", 50, .84, .56), ("ContrabassPizz", 38, .84, .6), ("UprightPiano", 38, .84, .4)], .3, .6, .4), -24),     # a bassoon sinking by steps
        "vote": (bell(), -28),
        "quarter": (both((tear(), 0, .8), (sheet(2), .4, .8)), -29),
        "sign": (both((pen(), 0, .36), (notes(2.4, [("FHornSus", 57, 0, .5), ("FHornSus", 62, 0, .5), ("CelloEnsSusVib", 50, 0, .56), ("ViolaEnsSusVib", 66, 0, .5)], .4, 1.2, .8), .8, .8)), -24),     # the pen, then warm strings and horn
        "gavel": (gavel(), -19),
        "applause": (applause(), -24),
        "sworn": (music.sworn(), -19), "honor": (music.honor(), -20), "farewell": (music.farewell(), -21),
    }


def write_effects(folder):
    gap, out, at, index = sec(.06), [], 0, {}
    for name, (x, lv) in effects().items():
        w = sec(.4); y = np.pad(x, ((w, w), (0, 0)))
        x = x * 10 ** ((lv - max(k_loud(y[i:i + w]) for i in range(0, len(y) - w, sec(.05)))) / 20)
        e = np.abs(x).max(1); x = x[max(0, int(np.argmax(e > e.max() * .05)) - sec(.006)):]; x[:sec(.003)] *= np.linspace(0, 1, sec(.003))[:, None]      # heard at once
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
    x = smooth(ring(x, n), n, .75); return x * 10 ** ((-27 - k_loud(x)) / 20)


def office(seconds=80):
    """The office with the door shut: a real wall clock, a page now and then, and people talking somewhere down the hall, too far to follow."""
    n = sec(seconds); x, pages = np.zeros((n, 2)), np.zeros((n, 2)); tick = real("339069")           # four ticks in four seconds, recorded as a loop
    for s in range(0, seconds):                                         # soft, and never the same tick twice: a little louder or lower each time
        y = tick[sec(s % 4):sec(s % 4 + 1)]; y = np.interp(np.arange(0, len(y) - 1, rng.uniform(.96, 1.05)), np.arange(len(y)), y); f = sec(.05); y[-f:] *= np.linspace(1, 0, f); y[:sec(.002)] *= np.linspace(0, 1, sec(.002)); place(x, low(y, 5000), s, -.5, .09 * rng.uniform(.7, 1.15))          # no echo added: its own room is already in the recording
    for t, k in ((7, 1), (24, 3), (29, 2), (51, 1), (58, 3), (74, 2)): place(pages, page(k), t, .15, .035)
    hallway = ring(low(low(talkers(seconds, 2, 1.5), 1200), 1200), n); hallway /= np.sqrt((hallway ** 2).mean()); x += pages + .0012 * hallway
    return x * 10 ** ((-34 - k_loud(x)) / 20)


if __name__ == "__main__":
    folder, want = sys.argv[1], sys.argv[2:] or ["effects", "room", "crowd", "office"]
    if "effects" in want: write_effects(folder)
    for name, make, file in (("room", room, "room-chamber"), ("crowd", crowd, "room-crowd"), ("office", office, "room-office")):
        if name not in want: continue
        y = make(); save(f"{folder}/{file}.ogg", y, 4); print(name, len(y) / SR, "s", round(k_loud(y), 1), "peak", round(float(np.abs(y).max()), 2), "seam", round(float(np.abs(y[0] - y[-1]).max()), 4))
