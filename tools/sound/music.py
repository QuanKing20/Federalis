"""Original Federalis music, written as notes. python3 tools/sound/music.py <folder> [title election win loss result office chamber trail executive state quiet]"""
import sys
import numpy as np
from orchestra import Mix, master, save, k_loud, SR

D, M = {}, {}
# Theme, eight bars of D major. It grows from the game's four-note motif (A D E A). (beat, length, pitch)
A = [[(0, 1, 57), (1, 1.5, 62), (2.5, .5, 64), (3, 1, 66)], [(0, 3, 69), (3, .5, 67), (3.5, .5, 66)],
     [(0, 1.5, 64), (1.5, .5, 66), (2, 1, 67), (3, 1, 71)], [(0, 3.2, 69)],
     [(0, 1.5, 74), (1.5, .5, 73), (2, 1, 71), (3, 1, 66)], [(0, 1.5, 67), (1.5, .5, 69), (2, 2, 71)],
     [(0, 1, 69), (1, 1, 66), (2, 1, 67), (3, 1, 64)], [(0, 3.5, 62)]]
# Each bar: [(beat, length, bass, (inner voices))]
AC = [[(0, 4, 38, (57, 62, 66))], [(0, 4, 42, (57, 62, 66))], [(0, 4, 40, (55, 59, 64))], [(0, 2, 45, (57, 62, 64)), (2, 2, 45, (57, 61, 64))],
      [(0, 4, 35, (54, 59, 62))], [(0, 4, 43, (55, 59, 62))], [(0, 2, 45, (57, 62, 66)), (2, 2, 45, (55, 61, 64))], [(0, 4, 38, (57, 62, 66))]]
B = [[(0, 1.5, 71), (1.5, .5, 73), (2, 2, 74)], [(0, 1.5, 73), (1.5, .5, 71), (2, 1, 69), (3, 1, 76)],
     [(0, 2, 76), (2, 1, 73), (3, 1, 69)], [(0, 3, 74), (3, .5, 73), (3.5, .5, 71)],
     [(0, 1, 67), (1, 1, 71), (2, 1.5, 76), (3.5, .5, 74)], [(0, 2, 73), (2, 1, 74), (3, 1, 76)],
     [(0, 3, 78), (3, .5, 76), (3.5, .5, 74)], [(0, 3.6, 76)]]
BC = [[(0, 4, 43, (59, 62, 67))], [(0, 4, 43, (57, 61, 64))], [(0, 4, 42, (57, 61, 64))], [(0, 4, 47, (59, 62, 66))],
      [(0, 4, 40, (59, 62, 67))], [(0, 4, 45, (57, 61, 67))], [(0, 4, 43, (59, 62, 66))], [(0, 2, 45, (57, 62, 64)), (2, 2, 45, (57, 61, 64))]]


class Score(Mix):
    def __init__(self, bpm, bars, beats=4, seed=1, extra=0):
        self.b, self.beats = 60 / bpm, beats
        super().__init__(bars * beats * self.b + extra, seed)

    def at(self, bar, beat=0.):
        return (bar * self.beats + beat) * self.b

    def line(self, inst, tune, bar, vel, tr=0, legato=1.05, arch=.06, **k):
        for i, notes in enumerate(tune):
            for beat, n, p in notes:
                shape = arch * np.sin(np.pi * (i * self.beats + beat) / (len(tune) * self.beats))
                self.note(inst, p + tr, self.at(bar + i, beat), n * self.b * legato, vel + shape + (.03 if beat == 0 else 0), **k)

    def pad(self, chords, bar, vel, parts=("v", "a", "c", "b"), swell=0., trem=False):
        """Strings: violins on top, violas, cellos and basses below. Each voice keeps its own seat."""
        for i, bar_ in enumerate(chords):
            v = vel + swell * i / max(1, len(chords) - 1)
            for beat, n, bass, (x, y, z) in bar_:
                t, d = self.at(bar + i, beat), n * self.b * 1.06
                s = dict(depth=.45, rel=.4, lead=.06)
                T = "Trem" if trem else "SusVib"
                if "v" in parts: self.note("ViolinEns" + T, z, t, d, v, pan=-.45, **s)
                if "a" in parts: self.note("ViolaEns" + T, y, t, d, v - .03, pan=.15, **s)
                if "c" in parts: self.note("CelloEns" + T, x, t, d, v - .02, pan=.4, **s); self.note("CelloEnsSusVib", bass + 12 if bass < 36 else bass, t, d, v - .04, pan=.45, **s)
                if "b" in parts: self.note("ContrabassSusVB", bass if bass < 48 else bass - 12, t, d, v, pan=.55, **s)

    def harp(self, chords, bar, vel, pattern=(0, 1, 2, 3, 2, 1, 2, 1)):
        for i, bar_ in enumerate(chords):
            for j, k in enumerate(pattern):
                beat = j * self.beats / len(pattern)
                c = [c for c in bar_ if c[0] <= beat][-1]
                p = (c[2] + 12, *c[3])[k] if k < 4 else c[3][k - 4] + 12
                if k >= 0: self.note("Harp", p, self.at(bar + i, beat), 1.8, vel - .05 * (j % 2), pan=-.3, depth=.4, rel=.9)

    def timp(self, bar, beat, p, vel, roll=0):
        if roll: self.note("TimpaniRolls", p, self.at(bar, beat), roll * self.b, vel, pan=.2, depth=.5, rel=.5)
        else: self.note("Timpani", p, self.at(bar, beat), 2.2, vel, pan=.2, depth=.5, rel=.9)

    def perc(self, name, bar, beat, vel, dur=3., pan=0., depth=.5, gain=1.):
        from orchestra import _instrument
        s = next(s for s in _instrument("GM-StylePerc") if s["name"].startswith(name))
        self.note("GM-StylePerc", s["base"], self.at(bar, beat), dur, vel, pan=pan, depth=depth, rel=.6, match="^" + name, gain=gain)

    def piano(self, p, bar, beat, n, vel, pan=-.05, depth=.3):
        self.note("UprightPiano", p, self.at(bar, beat), n * self.b, vel, pan=pan, depth=depth, rel=.7)


def title():
    s = Score(76, 36, seed=1776)
    # 0 to 3: an empty chamber. Low strings hold D and A while the piano asks the four-note question.
    hold = [[(0, 4, 38, (57, 57, 62))], [(0, 4, 38, (57, 57, 62))], [(0, 4, 43, (55, 59, 62))], [(0, 2, 45, (57, 62, 64)), (2, 2, 45, (57, 61, 64))]]
    s.pad(hold, 0, .36, swell=.06)
    for bar, notes in ((0, (57, 62, 64, 69)), (1, (69, 66, None, 64)), (2, (62, 67, 71, 69)), (3, (64, None, None, None))):
        for i, p in enumerate(notes):
            if p: s.piano(p, bar, i, 2.4 if bar < 3 else 4, .55); s.piano(p + 12, bar, i, 2, .36, .15)
    s.piano(38, 0, 0, 4, .5); s.piano(43, 2, 0, 4, .5); s.piano(45, 3, 0, 4, .45)
    # 4 to 11: a single horn states the theme over quiet strings.
    s.line("FHornSus", A, 4, .52, pan=-.25, depth=.55, rel=.3, lead=.05)
    s.pad(AC, 4, .42, swell=.06)
    s.harp(AC[4:], 8, .42)
    for bar in (7, 11): s.line("ClarinetSus", [[(3.0 if bar == 7 else 2, .5, 69), (3.5 if bar == 7 else 2.5, .5, 71 if bar == 11 else 73)]], bar, .42, pan=.2, depth=.45)
    # 12 to 19: violins take the second theme. Cellos answer underneath, and the harp keeps it moving.
    s.line("ViolinEnsSusVib", B, 12, .58, pan=-.4, depth=.42, rel=.3, lead=.07, arch=.1)
    s.line("ClarinetSus", B[4:], 16, .38, pan=.1, depth=.5, rel=.25, lead=.04)
    s.pad(BC, 12, .46, parts=("a", "c", "b"), swell=.1)
    s.harp(BC, 12, .48)
    for i, n in enumerate([[(2, 1, 50), (3, 1, 54)], [(2, 2, 52)], [(2, 1, 49), (3, 1, 52)], [(1, 1, 54), (2, 2, 50)], [(2, 1, 52), (3, 1, 55)], [(2, 2, 57)], [(1, 1, 55), (2, 2, 59)], [(0, 4, 57)]]):
        s.line("FHornSus", [n], 12 + i, .44 + .015 * i, pan=-.2, depth=.55, rel=.3, lead=.05)
    s.timp(18, 2, 38, .42, roll=2); s.timp(19, 0, 45, .5, roll=4); s.perc("suscymb1-cresc-median", 18, 2.6, .42, 3.6, .3, gain=.22)
    # 20 to 27: the whole orchestra. Trumpet and horns on the theme, strings an octave up, drums marking the bars.
    s.line("TrumpetSusVib", A, 20, .74, pan=.15, depth=.5, rel=.2, lead=.03, gain=.7)
    s.line("FHornSus", A, 20, .8, pan=-.25, depth=.5, rel=.25, lead=.04)
    s.line("ViolinEnsSusVib", A, 20, .78, tr=12, pan=-.45, depth=.42, rel=.3, lead=.06)
    s.pad(AC, 20, .64, parts=("a", "c", "b"), swell=.05)
    for i, bar_ in enumerate(AC):
        for beat, n, bass, v in bar_:
            s.note("TromboneSus", v[0], s.at(20 + i, beat), n * s.b, .5, pan=.35, depth=.5, rel=.25, lead=.03, gain=.55)
            s.note("TromboneSus", v[1], s.at(20 + i, beat), n * s.b, .48, pan=.3, depth=.5, rel=.25, lead=.03, gain=.5)
            s.note("TubaSus", bass if bass >= 34 else bass + 12, s.at(20 + i, beat), n * s.b, .5, pan=.45, depth=.5, rel=.3, lead=.03, gain=.6)
        root = bar_[0][2]
        s.timp(20 + i, 0, root if root >= 36 else root + 12, .7)
        s.timp(20 + i, 3, 45, .46); s.timp(20 + i, 3.5, 45, .42)
        for b in (0, 1, 1.5, 2, 3, 3.25, 3.5): s.perc("snare2-hitsn", 20 + i, b, .3 + (.07 if b in (0, 2) else 0), .5, -.1, .55, gain=.35)
    s.harp(AC, 20, .5, (0, 1, 2, 3, 4, 3, 2, 1))
    for b in (20, 24): s.perc("cymbal-crash1_mf", b, 0, .52, 6, .25, gain=.5)
    s.perc("cymbal-crash1_mp", 27, 0, .45, 6, .25, gain=.45)
    # 28 to 35: the room empties. Clarinet and flute remember the theme, and the piano's question comes back.
    close = [AC[4], AC[5], BC[5], AC[4], AC[5], [(0, 4, 40, (55, 59, 62))], [(0, 2, 45, (57, 62, 64)), (2, 2, 45, (57, 61, 64))], [(0, 4, 45, (57, 61, 64))]]
    s.pad(close, 28, .5, swell=-.14)
    s.harp(close[:6], 28, .42)
    s.line("ClarinetSus", A[4:6], 28, .5, pan=.15, depth=.45, rel=.25, lead=.03)
    s.line("FluteSusVib", [[(0, 2, 73), (2, 1, 74), (3, 1, 76)], [(0, 3, 74)]], 30, .48, pan=-.05, depth=.5, rel=.25, lead=.03)
    s.line("SViolinVib", [[(0, 1.5, 71), (1.5, .5, 69), (2, 2, 67)], [(0, 1.5, 67), (1.5, .5, 66), (2, 2, 64)]], 32, .46, pan=-.3, depth=.5, rel=.3, lead=.05, gain=.8)
    for i, p in enumerate((57, 62, 64, 69)): s.piano(p, 34, i, 2.4, .46); s.piano(p + 12, 34, i, 2, .3, .15)
    return s, s.render(loop=True, wet=.75), -20, .12


def election():
    """Two parts that play in step. `bed` runs for the whole count. `tension` rises when the race is close or late."""
    bars, out = 16, []
    ch = [(38, 57, 62, 65)] * 2 + [(34, 58, 62, 65)] * 2 + [(41, 57, 60, 65)] * 2 + [(36, 55, 60, 64)] * 2 + [(43, 55, 58, 62)] * 2 + [(34, 58, 62, 65)] * 2 + [(40, 55, 58, 61)] + [(45, 57, 61, 64)] + [(45, 57, 62, 64), (45, 57, 61, 64)]
    s = Score(104, bars, seed=270)
    for b, (bass, x, y, z) in enumerate(ch):
        low = bass if bass < 42 else bass - 12
        for j, k in enumerate((0, 0, 12, 0, 7, 0, 12, 7)):
            p = bass + k if bass + k < 60 else bass + k - 12
            s.note("CelloEnsSpic", p if p >= 36 else p + 12, s.at(b, j / 2), .3, .5 + (.1 if j in (0, 3, 6) else 0), pan=.35, depth=.3, rel=.15)
            if j in (0, 3, 6): s.note("ContrabassSpic", low, s.at(b, j / 2), .35, .6, pan=.5, depth=.3, rel=.2)
        for j in (1, 3, 5, 7): s.note("ViolaEnsPizz", (x, y, z, y)[j // 2], s.at(b, j / 2), .5, .46, pan=.1, depth=.35, rel=.3)
        s.pad([[(0, 4, bass, (x, y, z))]], b, .36, parts=("v", "a"))
        s.piano(low, b, 0, 3.5, .56); s.piano(low + 12, b, 0, 3, .46)
        if b % 2 == 0: s.timp(b, 0, {38: 38, 34: 46, 41: 41, 36: 36, 43: 43, 40: 40, 45: 45}[bass], .5)
        for j in range(8): s.note("Marimba", (z, y, z, x)[j % 4] + 12, s.at(b, j / 2 + .0), .4, .34 + (.05 if j % 4 == 0 else 0), pan=-.35, depth=.35, rel=.3, gain=.7)
    motif = [[(0, 1, 57), (1, 1, 62), (2, 1, 64), (3, 1, 65)], [(0, 3.5, 69)], [(0, 1.5, 70), (1.5, .5, 69), (2, 2, 65)], [(0, 3.5, 62)], [(0, 1, 60), (1, 1, 65), (2, 1, 67), (3, 1, 69)], [(0, 3.5, 72)], [(0, 1.5, 72), (1.5, .5, 71), (2, 2, 67)], [(0, 3.5, 64)]]
    s.line("FHornSus", motif, 0, .5, pan=-.25, depth=.55, rel=.3, lead=.05)
    out.append(s.render(loop=True))
    t = Score(104, bars, seed=271)
    for b, (bass, x, y, z) in enumerate(ch):
        # Violins rock through the chord in threes and twos. The rests keep it nervous without turning into a machine.
        for j, k in ((0, 2), (1, 1), (2, 0), (3, 2), (4, 1), (6, 2), (7, 1), (8, 0), (10, 2), (11, 1), (12, 2), (14, 1)):
            t.note("ViolinEnsSpic", (x, y, z)[k] + 12, t.at(b, j / 4), .22, .4 + (.11 if j in (0, 3, 6, 10, 12) else 0) + .015 * (b % 4), pan=-.45, depth=.36, rel=.14)
        t.pad([[(0, 4, bass, (x, y, z))]], b, .4 + .03 * (b % 4), parts=("a", "c"))
        t.timp(b, 0, 38 if bass in (38, 34, 43) else 45, .5); t.timp(b, 2.5, 45, .4)
        if b % 2: t.timp(b, 3.5, 45, .36)
        for j in (1, 2.75, 3): t.perc("snare2-hitsn", b, j, .3, .4, 0, .55, gain=.26)
        if b % 4 == 3:
            for j in (3.25, 3.5, 3.75): t.perc("snare2-hitsn", b, j, .32, .4, 0, .55, gain=.3)
            t.perc("suscymb1-cresc-short", b, 1.2, .45, 4, .3, gain=.3)
    # A long line climbs above it, one note for every two bars, pulling against the chord before it gives way.
    t.line("ViolinEnsSusVib", [[(0, 4, p)] if i % 2 == 0 else [(0, 2, p), (2, 2, q)] for i, (p, q) in enumerate(zip((74, 74, 77, 77, 77, 77, 79, 79, 79, 79, 82, 82, 79, 81, 81, 81), (0, 76, 0, 74, 0, 76, 0, 76, 0, 81, 0, 79, 0, 76, 0, 73)))], 0, .46, pan=-.4, depth=.45, rel=.35, lead=.07)
    reply = tune("D4 G4 A4 Bb4 | D5:3.5 | D5:1.5 C5:.5 Bb4:2 | F4:3.5 | E4 G4 Bb4:2 | A4:3.5 | A4:2 D5:2 | C#5:3.5")
    t.line("TrumpetSusVib", reply, 8, .46, pan=.15, depth=.55, rel=.2, lead=.03, gain=.5)
    out.append(t.render(loop=True))
    return s, out, -21, 0


def win():
    """The theme's answer, complete at last. Strings lift it, brass carries it, and the last chord is allowed to ring.
    One cymbal only, kept for the arrival."""
    s = Score(78, 8, seed=51)
    c = chords("D G,A D,Bm G,A D,G A D D")
    t = tune("A3:.5 D4:.5 E4:.5 F#4:.5 A4:2 | B4 D5 C#5 E5 | F#5:2 D5:2 | B4:1.5 D5:.5 C#5:2 | A4:1.5 F#4:.5 B4 D5 | C#5:2 E5:2 | D5:5")
    s.line("FHornSus", t, 0, .7, pan=-.25, depth=.52, lead=.05, rel=.4)
    s.line("ViolinEnsSusVib", t, 0, .66, tr=12, pan=-.45, depth=.42, lead=.07, rel=.5)
    s.line("TrumpetSusVib", t[4:], 4, .66, pan=.15, depth=.55, lead=.03, rel=.35, gain=.65)
    s.line("CelloEnsSusVib", tune("r:2 D4 C#4 | B3:2 A3:2 | F#3 A3 B3:2 | G3 B3 A3:2 | F#3:2 G3:2 | E3 A3 G3 E3 | F#3:4"), 0, .5, pan=.35, depth=.45, lead=.06, rel=.4)
    s.pad(c[:7], 0, .54, parts=("v", "a", "c", "b"), swell=.1); s.pad([[(0, 3, *c[7][0][2:])]], 7, .44)
    s.harp(c[:6], 0, .5)
    for i, bar in enumerate(c[:7]):
        for beat, n, bass, v in bar:
            g = .4 if i < 4 else .55
            for q in v[:2]: s.note("TromboneSus", q, s.at(i, beat), n * s.b, .54, pan=.35, depth=.55, lead=.04, rel=.4, gain=g)
            s.note("TubaSus", bass if bass >= 34 else bass + 12, s.at(i, beat), n * s.b, .52, pan=.45, depth=.55, lead=.04, rel=.4, gain=g)
    for bar, beat, p, v in ((0, 0, 38, .62), (1, 0, 43, .5), (1, 2, 45, .52), (2, 0, 38, .56), (3, 0, 43, .5), (3, 2, 45, .54), (4, 0, 38, .62), (4, 2, 43, .54), (6, 0, 38, .7), (6, 1.5, 45, .46), (6, 2, 38, .5), (7, 0, 38, .5)): s.timp(bar, beat, p, v)
    s.timp(5, 0, 45, .58, roll=4)
    s.perc("suscymb1-cresc-median", 5, .4, .5, 4, .3, gain=.35); s.perc("cymbal-crash1_f", 6, 0, .58, 7, .25, gain=.55)
    for j, p in enumerate((62, 66, 69, 74, 78, 81, 86)): s.note("Harp", p, s.at(6, .12 * j), 2.5, .55, pan=-.3, depth=.45, rel=.9)
    return s, s.render(), -18, 0


def loss():
    """The same four notes turned downward for piano and one cello. It stops on a warm chord: careers go on."""
    s = Score(60, 4, seed=52, extra=1)
    for beat, p, n in ((0, 69, 2), (1, 65, 2), (2, 64, 2), (3, 62, 3)): s.piano(p, 0, beat, n, .56)
    for beat, p, n in ((1, 62, 2), (2, 60, 2), (3, 57, 3)): s.piano(p, 1, beat, n, .5)
    s.piano(38, 0, 0, 4, .56); s.piano(50, 0, 0, 4, .4); s.piano(34, 1, 0, 4, .54); s.piano(46, 1, 0, 4, .4); s.piano(43, 2, 0, 2, .5); s.piano(36, 2, 2, 2, .48); s.piano(41, 3, 0, 5, .5); s.piano(65, 3, 0, 5, .44); s.piano(69, 3, .08, 5, .4)
    s.pad([[(0, 4, 38, (57, 62, 65))], [(0, 4, 34, (58, 62, 65))], [(0, 2, 43, (55, 58, 62)), (2, 2, 36, (55, 60, 64))], [(0, 4, 41, (57, 60, 65))]], 0, .4, swell=-.03)
    s.line("CelloEnsSusVib", [[(0, 1.5, 62), (1.5, .5, 60), (2, 2, 58)], [(0, 1, 57), (1, 1, 58), (2, 2, 55)], [(0, 3.6, 57)]], 1, .56, pan=.3, depth=.45, lead=.06, rel=.5)
    s.timp(0, 0, 38, .42)
    return s, s.render(), -20, 0


def result():
    """A plain close for a race that was not yours."""
    s = Score(84, 4, seed=53)
    t = [[(0, 1, 57), (1, 1, 62), (2, 1, 64), (3, 1, 67)], [(0, 1.5, 66), (1.5, .5, 64), (2, 4, 62)]]
    s.line("FHornSus", t, 0, .6, pan=-.25, depth=.55, lead=.05, rel=.4); s.line("ViolinEnsSusVib", t, 0, .54, tr=12, pan=-.45, depth=.45, lead=.06, rel=.5)
    s.pad([[(0, 2, 43, (59, 62, 67)), (2, 2, 45, (57, 61, 64))], [(0, 4, 38, (57, 62, 66))], [(0, 3, 38, (57, 62, 66))]], 0, .52)
    s.timp(0, 0, 43, .55); s.timp(0, 2, 45, .5); s.timp(1, 0, 38, .6); s.perc("cymbal-crash1_mp", 1, 0, .45, 6, .25, gain=.45)
    return s, s.render(), -19.5, 0


# ---- background music for play. Tunes and chords are written out as text: "D4:1.5" is the note D4 for a beat and a half, "r" is a rest.
STEP = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
pc = lambda t: (STEP[t[0]] + t.count("#") - t[1:].count("b")) % 12


def tune(text):
    out = []
    for bar in text.split("|"):
        beat, notes = 0., []
        for tok in bar.split():
            name, n = tok.split(":") if ":" in tok else (tok, 1)
            if name != "r": notes.append((beat, float(n), pc(name[:-1]) + 12 * (int(name[-1]) + 1)))
            beat += float(n)
        out.append(notes)
    return out


def chords(text, beats=4, mid=60.5):
    """Three inner voices for each chord, moving as little as possible from the last, and a bass below them."""
    out, last = [], None
    for names in text.split():
        bar, names = [], names.split(",")                         # "G,A" is two chords sharing a bar
        for i, name in enumerate(names):
            root = pc(name.rstrip("m")); third = 3 if name.endswith("m") else 4
            tri = [(root + k) % 12 for k in (0, third, 7)]
            opts = [tuple(sorted(o)) for a in range(52, 70) for b in range(a + 2, 70) for c in range(b + 2, 72) for o in [(a, b, c)] if sorted(x % 12 for x in o) == sorted(tri)]
            last = min(opts, key=lambda o: sum(abs(x - y) for x, y in zip(o, last)) + .2 * abs(sum(o) / 3 - mid) if last else abs(sum(o) / 3 - mid) + .1 * (o[2] - o[0]))
            n = beats / len(names); bar.append((i * n, n, 33 + (root - 9) % 12, last))
        out.append(bar)
    return out


OFFICE = ("D Bm G A D F#m G A", "r A3 D4 E4 | F#4:3 E4 | D4:1.5 B3:.5 G3:2 | A3:3 r | r A3 D4 E4 | A4:3 F#4 | G4:1.5 F#4:.5 D4:2 | E4:4")
OFFICE2 = ("Bm G D A Em Bm G A", "B4:2 F#4:2 | G4 A4 B4:2 | A4:3 F#4 | E4:4 | G4:2 E4 F#4 | F#4:1.5 D4:.5 B3:2 | D4:2 E4 G4 | E4:4")
OFFICE3 = ("D Bm G Em D G Em A", "r A4 D5 E5 | F#5:3 E5 | D5:1.5 B4:.5 G4:2 | B4:3 r | A4:1.5 F#4:.5 D4:2 | B3 D4 G4:2 | G4:1.5 F#4:.5 E4:2 | E4:3 r")


def office():
    """The desk: piano in slow broken chords, one clarinet, then a solo violin."""
    s = Score(72, 24, seed=61)
    for k, (c, t) in enumerate((OFFICE, OFFICE2, OFFICE3)):
        c, t, at = chords(c), tune(t), 8 * k
        s.pad(c, at, .34 + .04 * (k == 1), parts=("v", "a", "c") if k else ("a", "c"))
        for i, ((_, _, b, v),) in enumerate(c):
            s.piano(b + 12 if b < 38 else b, at + i, 0, 4, .44)
            for j, p in enumerate((v[0], v[1], v[2], v[1], v[2], v[0] + 12, v[2])): s.piano(p, at + i, .5 + j / 2, 1.6, .34 - .03 * (j % 2))
        s.line(("ClarinetSus", "SViolinVib", "FluteSusVib")[k], t, at, (.46, .46, .42)[k], pan=(.2, -.3, .05)[k], depth=.45, rel=.35, lead=.04)
        if k == 2: s.line("CelloEnsSusVib", t[:4], at, .4, tr=-12, pan=.35, depth=.45, rel=.4, lead=.06)
    return s, s.render(loop=True, wet=.7), -22, .2


def chamber():
    """The floor at work: plucked strings keep order, a bassoon speaks, a horn replies."""
    s = Score(80, 24, seed=62)
    A_ = ("Gm Eb Cm D Gm Bb Cm D", "G3:1.5 A3:.5 Bb3 D4 | Eb4:2 Bb3:2 | C4:1.5 Bb3:.5 G3:2 | A3:3 r | G3:1.5 A3:.5 Bb3 D4 | F4:2 D4:2 | Eb4 D4 C4:2 | D4:4")
    B_ = ("Eb Bb F Gm Eb Cm D D", "Bb3:2 Eb4:2 | D4:3 C4 | C4:2 A3:2 | Bb3:3 r | G4:2 Eb4:2 | C4 D4 Eb4:2 | D4:2 A3:2 | F#4:3 r")
    for k, (c, t) in enumerate((A_, B_, A_)):
        c, t, at = chords(c), tune(t), 8 * k
        for i, ((_, _, b, v),) in enumerate(c):
            for beat, p in ((0, b), (2, b + 7), (3.5, b + 5 if i % 2 else b + 7)): s.note("CelloEnsPizz", p if p >= 36 else p + 12, s.at(at + i, beat), 1, .5 - .05 * (beat > 0), pan=.35, depth=.35, rel=.5)
            s.note("ContrabassPizz", b if b >= 28 else b + 12, s.at(at + i), 1.2, .52, pan=.5, depth=.35, rel=.6)
            for j in range(4): s.note("ViolaEnsPizz", v[j % 3], s.at(at + i, j + .5), .7, .4, pan=.1, depth=.38, rel=.4); s.note("ViolinEnsPizz", v[(j + 1) % 3] + 12, s.at(at + i, j + .5), .7, .32, pan=-.4, depth=.4, rel=.4)
        s.pad(c, at, .32, parts=("v", "a"))
        if k != 1: s.line("BassoonSus", t, at, .5, pan=.15, depth=.42, rel=.3, lead=.03)
        if k: s.line("FHornSus", t, at, .44, pan=-.25, depth=.55, rel=.3, lead=.05)
        if k == 2: s.line("OboeSusVib", t, at, .34, tr=12, pan=-.05, depth=.5, rel=.3, lead=.03, gain=.7)
        for b in (0, 4): s.timp(at + b, 0, 43 if k != 1 else 46, .36)
    return s, s.render(loop=True, wet=.7), -22, .15


def trail():
    """The campaign road: a quick, open tune over plucked strings and piano."""
    s = Score(108, 32, seed=63)
    A_ = ("G G C G Em Am D D G G C G Em C D G", "G4:.5 A4:.5 B4 D5 B4 | B4 A4:.5 G4:.5 D4:2 | E4 G4 C5:1.5 B4:.5 | B4:3 r | E4:.5 F#4:.5 G4 B4:2 | C5:1.5 B4:.5 A4:2 | A4 F#4 D4 E4:.5 F#4:.5 | A4:3 r |"
          "G4:.5 A4:.5 B4 D5 B4 | B4 A4:.5 G4:.5 D4:2 | E4 G4 C5:1.5 B4:.5 | B4:3 r | B4 G4 E4:2 | G4 C5 E5:2 | D5 C5:.5 B4:.5 A4 F#4 | G4:3 r")
    B_ = ("C D G Em C D G G Am D G Em C Am D D", "E5:2 C5 G4 | F#4 A4 D5:2 | D5:1.5 C5:.5 B4:2 | B4:3 r | E5 D5:.5 C5:.5 G4:2 | A4 B4:.5 C5:.5 D5:2 | B4 D5 G5:2 | G5:3 r |"
          "E5:2 C5:2 | D5:2 A4:2 | B4 C5:.5 D5:.5 B4:2 | G4:3 r | C5 B4:.5 A4:.5 G4:2 | A4 C5 E5:2 | D5:2 C5 A4 | F#4:3 r")
    for k, (c, t) in enumerate((A_, B_)):
        c, t, at = chords(c), tune(t), 16 * k
        for i, ((_, _, b, v),) in enumerate(c):
            for beat, p in ((0, b), (2, b + 7 if b < 40 else b - 5)): s.note("ContrabassPizz", p if p >= 28 else p + 12, s.at(at + i, beat), .9, .56, pan=.45, depth=.3, rel=.5); s.note("CelloEnsPizz", p + 12 if p < 48 else p, s.at(at + i, beat), .9, .48, pan=.35, depth=.32, rel=.5)
            for beat in (1, 2.5, 3):
                for q, inst, pan in ((v[0], "ViolaEnsPizz", .1), (v[1], "ViolaEnsPizz", .15), (v[2] + 12, "ViolinEnsPizz", -.35)): s.note(inst, q, s.at(at + i, beat), .5, .42, pan=pan, depth=.35, rel=.35)
            for j, p in enumerate((v[0], v[2], v[1], v[2])): s.piano(p + 12, at + i, j + .5, .8, .3, .1)
            if i % 2 == 0: s.perc("tamb", at + i, 2, .25, 1, .2, .45, gain=.25)
        s.pad(c, at, .36 if k else .28, parts=("v", "a", "c") if k else ("a",))
        if k: s.line("ViolinEnsSusVib", t, at, .5, pan=-.4, depth=.42, rel=.3, lead=.06); s.line("FHornSus", t[8:], at + 8, .42, tr=-12, pan=-.2, depth=.55, rel=.3, lead=.05)
        else: s.line("ClarinetSus", t, at, .5, pan=.15, depth=.42, rel=.25, lead=.03); s.line("FluteSusVib", t[8:], at + 8, .4, tr=12, pan=0, depth=.5, rel=.25, lead=.04)
    return s, s.render(loop=True, wet=.65), -22, .1


def executive():
    """The governor's or President's office: horns over full, slow strings."""
    s = Score(66, 24, seed=64)
    A_ = ("F Dm Bb C F Am Bb C", "C4 F4:1.5 G4:.5 A4 | A4:2 F4:2 | D4:1.5 F4:.5 Bb4:2 | G4:4 | C4 F4:1.5 G4:.5 A4 | C5:3 A4 | Bb4:1.5 A4:.5 F4:2 | G4:4")
    B_ = ("Dm Am Bb F Gm Dm Bb C", "A4:2 D5:2 | C5:2 A4:2 | Bb4:1.5 C5:.5 D5:2 | C5:3 A4 | Bb4:2 G4:2 | A4:1.5 G4:.5 F4:2 | D4 F4 Bb4:2 | G4:4")
    for k, (c, t) in enumerate((A_, B_, A_)):
        c, t, at = chords(c), tune(t), 8 * k
        s.pad(c, at, (.4, .44, .5)[k], parts=("v", "a", "c", "b") if k != 1 else ("a", "c", "b"), swell=.05)
        s.harp(c, at, .36, (0, 1, 2, 3) if k == 0 else (0, 1, 2, 3, 2, 1, 2, 1))
        if k != 1: s.line("FHornSus", t, at, .5 + .05 * (k == 2), pan=-.25, depth=.55, rel=.3, lead=.05)
        if k: s.line("ViolinEnsSusVib", t, at, .5, tr=0 if k == 1 else 12, pan=-.4, depth=.45, rel=.35, lead=.07)
        if k == 1: s.line("OboeSusVib", t[4:], at + 4, .38, pan=.05, depth=.5, rel=.3, lead=.03, gain=.7)
        for b, p in ((0, 41), (3, 36), (7, 36)): s.timp(at + b, 0, p, .38 + .06 * (k == 2)); s.timp(at + b, 3, p, .28)
    return s, s.render(loop=True, wet=.75), -22, .2


def state():
    """Home: a waltz for oboe and harp, answered by a fiddle."""
    s = Score(92, 40, beats=3, seed=65)
    A_ = ("G G C G Em C D D G G C G Em C D G", "D4 G4 A4 | B4:2 G4 | G4 E4:2 | D4:3 | G4 B4:2 | C5:2 G4 | A4:2 F#4 | A4:3 | D4 G4 A4 | B4:2 D5 | E5:2 C5 | B4:3 | B4 G4 E4 | G4:2 E4 | D4 A4 F#4 | G4:3")
    B_ = ("Em Bm C G Am Em C D", "B4:2 E5 | D5:2 B4 | C5 G4:2 | B4:3 | C5 E5 C5 | B4:2 G4 | E4 G4 C5 | A4:3")
    at = 0
    for k, (c, t) in enumerate((A_, B_, A_)):
        c, t = chords(c, 3), tune(t)
        s.harp(c, at, .42, (0, 1, 2, 3, 2, 1))
        s.pad(c, at, (.3, .38, .38)[k], parts=("v", "a", "c") if k else ("a", "c"))
        for i, ((_, _, b, v),) in enumerate(c): s.note("ContrabassPizz", b if b >= 28 else b + 12, s.at(at + i), 1.4, .42, pan=.45, depth=.35, rel=.6)
        if k != 1: s.line("OboeSusVib", t, at, .42, pan=.05, depth=.45, rel=.3, lead=.03, gain=.85)
        else: s.line("SViolinVib", t, at, .5, pan=-.3, depth=.42, rel=.35, lead=.05)
        if k == 2: s.line("SViolinVib", t[8:], at + 8, .38, tr=-12 if max(p for n in t[8:] for _, _, p in n) > 80 else 0, pan=-.35, depth=.45, rel=.35, lead=.05, gain=.7); s.line("FHornSus", [[(0, 3, c[i][0][3][0])] for i in range(8)], at, .32, pan=-.2, depth=.6, rel=.4, lead=.06)
        at += len(c)
    return s, s.render(loop=True, wet=.7), -22, .2


def quiet():
    """Reading and writing: a slow piano with a little string light behind it. It should be easy to forget."""
    s = Score(60, 20, seed=66)
    c = chords("C Am F G C Em F G Am F C G Dm Am F G C F Am G")
    t = tune("E4:2 G4:2 | A4:3 r | r C5 A4:2 | G4:4 | E4:2 G4:2 | B4:3 r | A4:2 C5:2 | D5:4 | C5:2 E5:2 | C5:1.5 A4:.5 F4:2 | G4:4 | G4 D4 B3:2 | F4:2 A4:2 | C5:3 r | A4:1.5 C5:.5 F4:2 | G4:4 | E4:2 G4:2 | A4:2 F4:2 | C5:2 A4:2 | B4:4")
    for i, ((_, _, b, v),) in enumerate(c):
        s.piano(b if b > 35 else b + 12, i, 0, 4, .4)
        for j, p in enumerate(v): s.piano(p - 12 if p > 64 else p, i, 1 + j * .5, 3, .26)
        for beat, n, p in t[i]: s.piano(p, i, beat, n * 1.3, .44, .05)
    s.pad(c, 0, .26, parts=("v", "a", "c"))
    s.line("CelloEnsSusVib", [[(0, 4, x[0][3][0])] for x in c[8:16]], 8, .34, pan=.35, depth=.5, rel=.5, lead=.08)
    return s, s.render(loop=True, wet=.8), -22, .2


def low_end(s, c, at, vel, pluck=True, beats=(0,)):
    """Cellos and basses on the root of each chord."""
    for i, bar in enumerate(c):
        for beat, n, b, v in bar:
            for k in beats:
                if k >= n: continue
                s.note("ContrabassPizz" if pluck else "ContrabassSusVB", b if b >= 28 else b + 12, s.at(at + i, beat + k), 1.3 if pluck else n * s.b, vel, pan=.5, depth=.36, rel=.5)
                s.note("CelloEnsPizz" if pluck else "CelloEnsSusVib", b if b >= 36 else b + 12, s.at(at + i, beat + k), 1.2 if pluck else n * s.b, vel - .04, pan=.35, depth=.36, rel=.5)


def office2():
    """Late at the desk: the lamp is on and the building has emptied. Cello first, then oboe, then both."""
    s = Score(66, 24, seed=71)
    P = [("G D Em Bm C G Am D", "r D4 G4 B4 | A4:3 F#4 | G4:1.5 F#4:.5 E4:2 | D4:3 r | r E4 G4 C5 | B4:2 G4:2 | C5:1.5 B4:.5 A4:2 | A4:3 r"),
         ("Em C G D C G Am D", "B4:2 G4 E4 | G4:1.5 E4:.5 C4:2 | D4 G4 B4:2 | A4:3 r | E5:2 C5:2 | D5:1.5 B4:.5 G4:2 | C5 A4 E4:2 | F#4:3 r"),
         ("G D Em Bm C G C,D G", "r D4 G4 B4 | A4:3 F#4 | G4:1.5 F#4:.5 E4:2 | D4:3 r | r E4 G4 C5 | D5:2 B4:2 | A4:1.5 G4:.5 F#4:2 | G4:3 r")]
    for k, (c, t) in enumerate(P):
        c, t, at = chords(c), tune(t), 8 * k
        s.pad(c, at, (.32, .36, .38)[k], parts=("v", "a", "c", "b") if k else ("v", "a"))
        for i, bar in enumerate(c):
            for beat, n, b, v in bar:
                s.piano(b + 12 if b < 38 else b, at + i, beat, n, .42)
                for j, q in enumerate((v[1], v[2], v[0] + 12, v[2]) if n > 2 else (v[1], v[2])): s.piano(q, at + i, beat + .75 + .75 * j, 1.8, .31 - .02 * j)
        if k != 1: s.line("CelloEnsSusVib", t, at, .5, tr=-12, pan=.3, depth=.42, rel=.4, lead=.06)
        if k: s.line("OboeSusVib", t, at, .42, pan=-.05, depth=.47, rel=.3, lead=.03, gain=.8)
        if k: s.harp(c[4:], at + 4, .34, (0, 1, 2, 3))
    return s, s.render(loop=True, wet=.75), -22, .2


def chamber2():
    """The roll is called: one voice enters, another answers it, then the whole floor is talking."""
    s = Score(88, 24, seed=72)
    ta = "D4:1.5 E4:.5 F4 A4 | G4:1.5 F4:.5 E4:2 | F4 D4 C4 A3 | C4:3 r | D4:1.5 E4:.5 F4 A4 | Bb4:2 G4:2 | A4 F4 E4 C#4 | D4:3 r"
    tb = "A4:2 C5:2 | Bb4:1.5 A4:.5 G4:2 | A4 F4 C4:2 | E4:3 r | F4:2 A4:2 | D5:1.5 C5:.5 Bb4:2 | G4 Bb4 A4 G4 | A4:3 r"
    ca, cb = "Dm C F,Am C Dm Gm A Dm", "F Gm F C Dm Bb Gm A"
    for k, (c, t) in enumerate(((ca, ta), (cb, tb), (ca, ta))):
        c, t, at = chords(c), tune(t), 8 * k
        for i, bar in enumerate(c):
            walk = []
            for beat, n, b, v in bar:
                b = b if b >= 36 else b + 12; walk += [(beat, b), (beat + 1, b + 7)] + ([(beat + 2, b + 12), (beat + 3, b + 7)] if n > 2 else [])
            for beat, p in walk: s.note("CelloEnsPizz", p, s.at(at + i, beat), 1, .47 - .05 * (beat % 2), pan=.35, depth=.36, rel=.45)
            s.note("ContrabassPizz", bar[0][2] if bar[0][2] >= 28 else bar[0][2] + 12, s.at(at + i), 1.2, .5, pan=.5, depth=.36, rel=.5)
            if k:
                v = bar[0][3]
                for j, q in ((.5, v[1]), (1.5, v[2]), (2.5, v[1]), (3, v[0]), (3.5, v[2])): q = bar[-1][3][v.index(q)] if j >= 2 else q; s.note("ViolaEnsSpic", q, s.at(at + i, j), .3, .36, pan=.1, depth=.4, rel=.2)
        if k == 0:                                               # the same tune, two bars behind, a fourth lower in the strings
            s.line("ClarinetSus", t, at, .46, pan=.15, depth=.43, rel=.3, lead=.03); s.pad(c[2:], at + 2, .3, parts=("v", "a"))
        else:
            s.pad(c, at, .36, parts=("v", "a", "c")); s.line("FHornSus" if k == 1 else "ViolinEnsSusVib", t, at, .46, pan=-.3, depth=.5, rel=.3, lead=.05)
            s.line("BassoonSus" if k == 2 else "OboeSusVib", t, at, .42, tr=-12 if k == 2 else 0, pan=.15, depth=.45, rel=.3, lead=.03, gain=.8)
        for b in (0, 4): s.timp(at + b, 0, 38 if k != 1 else 41, .34)
    return s, s.render(loop=True, wet=.7), -22, .15


def trail2():
    """A county fair at dusk: a fiddle tune that the whole band picks up."""
    s = Score(100, 32, seed=73)
    ta = ("F#4:.5 G4:.5 A4 D5 A4 | B4 A4:.5 G4:.5 F#4:2 | G4 B4 A4 F#4 | E4:3 r | F#4:.5 G4:.5 A4 D5 E5 | F#5 E5:.5 D5:.5 B4:2 | A4 D5 C#5:1.5 E5:.5 | D5:3 r |"
          "B4:1.5 C#5:.5 D5 B4 | A4:2 F#4:2 | G4 A4:.5 B4:.5 A4 F#4 | E4:3 r | F#4:.5 G4:.5 A4 D5 E5 | F#5 E5:.5 D5:.5 B4:2 | A4 D5 C#5:1.5 E5:.5 | D5:3 r")
    ca = "D G,D G,D A D Bm D,A D G D G,D A D Bm D,A D"
    tb = ("D5:2 B4 G4 | A4 D5 F#5:2 | E5:1.5 D5:.5 B4:2 | A4:3 r | B4 D5 G5:2 | F#5 D5 A4:2 | B4 E5 D5 B4 | C#5:3 r |"
          "D5:2 B4 G4 | A4 D5 F#5:2 | G5:1.5 F#5:.5 E5 B4 | F#5:3 r | G5 F#5:.5 E5:.5 D5 B4 | A4 D5 F#5:2 | E5:2 C#5:2 | D5:3 r")
    cb = "G D Em A G D Em A G D Em Bm G D A D"
    for k, (c, t) in enumerate(((ca, ta), (cb, tb))):
        c, t, at = chords(c), tune(t), 16 * k
        low_end(s, c, at, .5, beats=(0, 2))
        for i, bar in enumerate(c):
            for beat in (.5, 1, 1.5, 2.5, 3, 3.5):
                v = [b for b in bar if b[0] <= beat][-1][3]; strong = beat in (1, 3)
                for q, inst, pan in ((v[0], "ViolaEnsPizz", .1), (v[1], "ViolaEnsPizz", .15), (v[2], "ViolinEnsPizz", -.35)): s.note(inst, q, s.at(at + i, beat), .45, .4 if strong else .3, pan=pan, depth=.36, rel=.35)
            if k or i >= 8:
                for j in range(4): v = [b for b in bar if b[0] <= j][-1][3]; s.piano((v[2], v[0] + 12, v[1] + 12, v[0] + 12)[j], at + i, j, 1, .32, .1)
            if i % 4 == 3: s.perc("tamb", at + i, 2, .25, 1, .2, .45, gain=.22)
        s.pad(c, at, .34 if k else .26, parts=("v", "a", "c") if k else ("a", "c"))
        if k == 0:
            s.line("SViolinVib", t[:8], at, .5, pan=-.28, depth=.4, rel=.3, lead=.05); s.line("ClarinetSus", t[8:], at + 8, .46, pan=.15, depth=.42, rel=.25, lead=.03); s.line("SViolinVib", t[8:], at + 8, .42, pan=-.28, depth=.42, rel=.3, lead=.05, gain=.8)
        else:
            s.line("ViolinEnsSusVib", t, at, .5, pan=-.4, depth=.42, rel=.3, lead=.06); s.line("FHornSus", t[8:], at + 8, .42, tr=-12, pan=-.2, depth=.55, rel=.3, lead=.05); s.line("FluteSusVib", t[8:], at + 8, .36, pan=0, depth=.5, rel=.25, lead=.04)
    return s, s.render(loop=True, wet=.65), -22, .1


def courts():
    """The bench: a slow hymn for low strings. A single cello argues, a horn decides."""
    s = Score(58, 20, seed=74)
    c = chords("Cm Ab Eb Bb Fm Cm Ab,Bb G Cm Ab Eb Bb Fm Cm Ab,G Cm Ab Eb Fm,G Cm")
    t = tune("r G3 C4 D4 | Eb4:2 C4:2 | Bb3:1.5 C4:.5 D4 Eb4 | D4:3 r | F4:2 Eb4 C4 | G4:2 Eb4:2 | C4 Eb4 D4 F4 | D4:3 r |"
             "r G4 C5 D5 | Eb5:2 C5:2 | Bb4:1.5 C5:.5 D5 Eb5 | D5:3 r | C5:2 Ab4 F4 | G4:2 Eb4:2 | C5:2 B4 D5 | C5:3 r |"
             "Eb4:2 Ab4:2 | G4:2 Bb4:2 | Ab4 F4 G4 B3 | C4:3.5")
    s.pad(c, 0, .36, parts=("v", "a", "c", "b"), swell=.05)
    for i in (0, 8, 16): s.piano(36, i, 0, 4, .44); s.piano(48, i, 0, 4, .34); s.timp(i, 0, 36, .34)
    s.line("CelloEnsSusVib", t[:8], 0, .52, pan=.3, depth=.42, rel=.45, lead=.07)
    s.line("ViolinEnsSusVib", t[8:16], 8, .48, pan=-.4, depth=.45, rel=.4, lead=.07)
    s.line("FHornSus", t[12:16], 12, .42, tr=-12, pan=-.25, depth=.58, rel=.4, lead=.05)
    s.line("FHornSus", t[16:], 16, .46, pan=-.25, depth=.58, rel=.4, lead=.05)
    s.harp(c[8:16], 8, .34, (0, 1, 2, 3))
    return s, s.render(loop=True, wet=.85), -22, .2


def crisis():
    """An emergency is in force: a low pulse that never quite settles, with muted brass far off."""
    s = Score(92, 24, seed=75)
    c = chords("Em C Am B Em G Am,C B Em C Am B C G Am B Em Em C Am Em C Am B")
    t = tune("E4:3 F#4 | G4:2 E4:2 | C5:1.5 B4:.5 A4:2 | F#4:3 r | G4:2 B4:2 | D5:2 B4:2 | A4 C5 E5:2 | D#5:3 r |"
             "B4:3 C5 | G4:2 E4:2 | A4:1.5 B4:.5 C5:2 | B4:3 r | E5:2 C5:2 | D5:1.5 C5:.5 B4:2 | C5:2 A4:2 | B4:3 r")
    for i, bar in enumerate(c):
        b, v = bar[0][2], bar[0][3]; lo = b if b >= 36 else b + 12
        for j in (0, 1.5, 2, 3.5): s.note("CelloEnsSpic", lo, s.at(i, j), .35, .44 + .05 * (j == 0), pan=.35, depth=.34, rel=.2)
        for j in (0, 2): s.note("ContrabassSpic", b if b >= 28 else b + 12, s.at(i, j), .4, .46, pan=.5, depth=.34, rel=.25)
        if i >= 8:
            for j in range(8): q = bar[-1][3] if j >= 4 else v; s.note("ViolaEnsSpic", q[(0, 2, 1, 2)[j % 4]], s.at(i, j / 2), .25, .33 + .05 * (j % 4 == 0), pan=.1, depth=.38, rel=.18)
        if i % 4 == 0: s.timp(i, 0, 40, .42)
        if i % 4 == 3: s.timp(i, 2, 47 if b != 28 else 40, .32); s.timp(i, 3, 47, .36)
    s.pad(c, 0, .36, parts=("v", "a", "c"))
    s.line("ClarinetSus", t[:8], 0, .44, pan=.15, depth=.48, rel=.3, lead=.03); s.line("ViolinEnsSusVib", t[8:], 8, .48, pan=-.4, depth=.43, rel=.35, lead=.06)
    s.line("TrumpetStraightMuteSus", tune("r:2 E4 B4 | G4:3.5 | r:2 E4 G4 | E4:3.5 | r:2 E4 B4 | G4:3.5 | A4:2 C5:2 | B4:3.5"), 16, .38, pan=.15, depth=.65, rel=.3, lead=.03, gain=.5)
    return s, s.render(loop=True, wet=.7), -22, .15


def meeting():
    """A private word: two people and a closed door. Clarinet and viola-range strings, with a careful piano."""
    s = Score(70, 16, seed=76)
    c = chords("Am F C G Dm Am F E Am F C G F Dm E Am")
    t = tune("r E4 A4 B4 | C5:2 A4:2 | G4:1.5 A4:.5 G4 E4 | D4:3 r | F4:1.5 E4:.5 D4 F4 | E4:2 C4:2 | A4 G4 F4 A4 | G#4:3 r |"
             "r E4 A4 B4 | C5:2 F5:2 | E5:1.5 D5:.5 C5 G4 | B4:3 r | A4:2 C5:2 | D5:1.5 C5:.5 A4:2 | G#4:2 B4:2 | A4:3.5")
    for i, ((_, _, b, v),) in enumerate(c):
        s.piano(b if b > 35 else b + 12, i, 0, 4, .4)
        for j, q in ((1, v[0]), (2, v[1]), (3, v[2])): s.piano(q, i, j, 1.4, .28)
    low_end(s, c[8:], 8, .36)
    s.pad(c, 0, .3, parts=("v", "a", "c"))
    s.line("ClarinetSus", t[:8], 0, .44, pan=.18, depth=.42, rel=.35, lead=.03); s.line("SViolinVib", t[8:], 8, .44, pan=-.3, depth=.42, rel=.35, lead=.05)
    return s, s.render(loop=True, wet=.7), -23, .2


def quiet2():
    """Margins: harp and clarinet, with long breaths between phrases."""
    s = Score(63, 20, seed=77)
    c = chords("F C Dm Bb F Am Bb C Dm Am Bb F Gm Dm Bb C F C Bb,C F")
    t = tune("A4:2 C5:2 | G4:3 r | F4 A4 D5:2 | Bb4:3 r | C5:2 A4:2 | E4:3 r | D4 F4 Bb4:2 | G4:3 r | A4:2 D5:2 | C5:1.5 B4:.5 A4:2 | Bb4 D5 F5:2 | C5:3 r | D5:2 Bb4:2 | A4:1.5 G4:.5 F4:2 | D4 F4 Bb4:2 | G4:3 r | A4:2 C5:2 | E5:2 C5:2 | D5 Bb4 G4:2 | F4:3.5")
    s.harp(c, 0, .38, (0, 1, 2, 3, 2, 1)); s.pad(c, 0, .27, parts=("v", "a", "c"))
    for i, bar in enumerate(c): s.piano(bar[0][2] if bar[0][2] > 35 else bar[0][2] + 12, i, 0, 4, .32)
    s.line("ClarinetSus", t[:8], 0, .4, pan=.15, depth=.48, rel=.35, lead=.03); s.line("CelloEnsSusVib", t[8:16], 8, .42, tr=-12, pan=.3, depth=.46, rel=.45, lead=.07); s.line("ClarinetSus", t[16:], 16, .38, pan=.15, depth=.48, rel=.35, lead=.03)
    return s, s.render(loop=True, wet=.85), -22, .2


# ---- short pieces for moments in a career. They sit inside effects.ogg.
def sworn():
    """Taking office."""
    s = Score(96, 4, seed=81)
    c = chords("D G,A D"); t = tune("A3 D4 E4 F#4 | G4:2 A4 C#5 | D5:3.5")
    s.line("FHornSus", t, 0, .6, pan=-.25, depth=.55, lead=.05, rel=.4); s.line("ViolinEnsSusVib", t, 0, .56, tr=12, pan=-.45, depth=.45, lead=.06, rel=.5); s.pad(c, 0, .5, swell=.08)
    s.timp(0, 0, 38, .5); s.timp(1, 2, 45, .5, roll=2); s.timp(2, 0, 38, .6); s.perc("cymbal-crash1_mp", 2, 0, .45, 6, .25, gain=.22)
    s.line("TrumpetSus", tune("r:4 | r:4 | D5:3.5"), 0, .5, pan=.25, depth=.55, lead=.04, rel=.4)
    for j, p in enumerate((62, 66, 69, 74, 78)): s.note("Harp", p, s.at(2, .13 * j), 2.5, .5, pan=-.3, depth=.45, rel=.9)
    return s.render()


def honor():
    """A goal reached along the way."""
    s = Score(112, 3, seed=82)
    c = chords("G,A D"); t = tune("D4:.5 G4:.5 B4 A4:.5 C#5:.5 E5 | D5:3")
    s.line("ViolinEnsSusVib", t, 0, .52, pan=-.4, depth=.45, lead=.06, rel=.5); s.line("FHornSus", t, 0, .48, pan=-.25, depth=.55, lead=.05, rel=.4); s.pad(c, 0, .44); s.harp(c[:1], 0, .48); s.timp(1, 0, 38, .44)
    s.line("TrumpetSus", t, 0, .44, pan=.25, depth=.55, lead=.04, rel=.3); s.note("Glockenspiel", 86, s.at(1, 0), 2, .45, pan=.1, depth=.4)
    return s.render()


def farewell():
    """The last day: the theme's four notes, alone, and a warm chord."""
    s = Score(60, 4, seed=83)
    for beat, p in ((0, 57), (1, 62), (2, 64), (3, 69)): s.piano(p, 0, beat, 2.5, .5)
    for beat, p in ((0, 67), (1.5, 66), (2, 64)): s.piano(p, 1, beat, 2.5, .44)
    s.piano(62, 2, 0, 4, .44); s.pad(chords("D G,A D"), 0, .36, swell=-.03); s.line("CelloEnsSusVib", tune("r:4 | B3:2 C#4:2 | D4:3.5"), 0, .44, pan=.3, depth=.46, lead=.06, rel=.5)
    return s.render()


PLAY = ("office", "office2", "chamber", "chamber2", "trail", "trail2", "executive", "state", "quiet", "quiet2", "courts", "crisis", "meeting")


if __name__ == "__main__":
    folder, want = sys.argv[1], sys.argv[2:] or ["title", "election", "win", "loss", "result", *PLAY]
    for name in want:
        s, x, lufs, even = globals()[name]()
        if name == "election":
            both = master(x[0] + x[1], lufs + 2)                  # level the two parts together so they add up safely
            g = 10 ** ((lufs - k_loud(x[0])) / 20)
            for part, y in zip(("count", "tension"), x):
                y = np.clip(y * g, -.89, .89); save(f"{folder}/election-{part}.ogg", y)
                print(part, round(len(y) / SR, 2), "s", round(k_loud(y), 1), "LUFS peak", round(float(np.abs(y).max()), 2))
            print("together peak", round(float(np.abs((x[0] + x[1]) * g).max()), 2), round(k_loud((x[0] + x[1]) * g), 1))
            continue
        if name in ("win", "loss", "result"):                                   # let an ending ring out, then stop
            e = np.abs(x).max(1); end = len(x) - int(np.argmax(e[::-1] > 10 ** (-58 / 20))); x = x[:end]; n = int(.4 * SR); x[-n:] *= np.linspace(1, 0, n)[:, None]
        y = master(x, lufs, even=even)
        save(f"{folder}/{'night-' if name in ('win', 'loss', 'result') else ''}{'play-' if name in PLAY else ''}{name}.ogg", y, 4 if name in PLAY else 6)
        print(name, s.count, "notes", round(len(y) / SR, 2), "s", round(k_loud(y), 1), "LUFS peak", round(float(np.abs(y).max()), 2))
