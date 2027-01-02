"""Scores the action sounds and rooms, 0 to 4. python3 tools/sound/judge.py <folder with effects.ogg and room-*.ogg> <file with the index printed by effects.py>
Needs: pip install torch transformers audiobox_aesthetics soundfile numpy, ffmpeg, and the FSD50K clips named in KINDS under $FSD/clips.
How it works and how far to trust it: docs/research/sound-effects.md. It measures; it does not hear."""
import glob, json, os, re, subprocess, sys
import numpy as np
import torch
from audiobox_aesthetics.infer import initialize_predictor
from transformers import ASTForAudioClassification, AutoFeatureExtractor, ClapModel, ClapProcessor

FSD, AST, CLAP = os.environ.get("FSD", "/tmp/fsd"), "MIT/ast-finetuned-audioset-10-10-0.4593", "laion/clap-htsat-unfused"
# chosen by label and title; 32 clips that turned out to hold something else (a tram, a race car, sandpaper) were taken out
KINDS = {
    "applause": "108510 95361 427130 361032 335107 381355 391282 118337 334941 181933 418897 277019 219241 185707 339954 57587".split(),
    "crowd": "228363 147692 324890 425929 320469 363712 267250".split(),
    "clock": "341325 398999 188033 321084 156145 275802 211203 323626 398275 367495 412559 371294 430625 256544 84614 335905 331370 418896".split(),
    "gavel": "173941 80447 420054 204946 394891 337813 251434 202231 125531 386226 154465 54850 342542 80448 337814".split(),
    "page": "378278 378286 400927 214854 181908 344644 426256 394840 344433 367681 173935 366167".split(),
    "writing": "46623 378402 379886 412041 419442 422141 411025 153150 337084 234363 365516 425664 244925 349703 326043 430846 167265 203917".split(),
    "click": "345485 366897 408767 330075 202909 242866 198394 187344 235910 414763 113218 431533 198395 198396".split(),
    "typing": "379068 378389 377462 263053 228602 318923 164658 395119 257259 402605 394945 188233 155568 186147 365487 425684 181264 330900".split(),
    "knock": "66397 217388 77165 394162 144942 142350 181923 233795 144510 114254 430844 208317 175417".split(),
    "steps": "377491 378398 379175 379360 419931 164494 364235 398778 422630 274679 348323".split(),
}
# the clips our own sounds are made from are left out, or those sounds would be compared with themselves
OURS = set(re.findall(r'^\s*(?:REAL = \{)?"(\d{5,6})": \(', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "effects.py")).read(), re.M))
KINDS = {k: [i for i in v if i not in OURS] for k, v in KINDS.items()}
# what each sound must be taken for. The rest are tunes, whose meaning a program cannot judge.
WANT = {"tap1": "click", "tap2": "click", "tap3": "click", "on": "click", "off": "click", "page1": "page", "page2": "page", "page3": "page", "alert": "knock",
        "gavel": "gavel", "no": "knock", "quarter": "page", "sign": "writing", "applause": "applause", "room-chamber": "crowd", "room-crowd": "crowd", "room-office": "clock"}
ALSO = {"room-crowd": "applause", "no": "gavel"}                       # the campaign crowd claps, and a locked button is a dull thud: either answer is right
PART = {"sign": .8}                                      # the pen comes first and the chord after it: only the pen is compared with real pens
TUNE = 7.75                                             # lowest quarter of 20 professional interface tones (Kenney, Interface Sounds)
FAMILY = {"sworn", "honor", "farewell"}                 # three ceremonies that share the game's theme on purpose
ear, cut = ASTForAudioClassification.from_pretrained(AST).eval(), AutoFeatureExtractor.from_pretrained(AST)
clap, prep, box = ClapModel.from_pretrained(CLAP).eval(), ClapProcessor.from_pretrained(CLAP), initialize_predictor()
unit = lambda h: h / np.linalg.norm(h)


def read(path, rate, at=0., seconds=20., pad=.5):
    b = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(float(at)), "-t", str(float(seconds)), "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(rate), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(b, np.float32).copy(); x = x / (np.abs(x).max() + 1e-9) * .5; return np.pad(x, (0, max(0, int(pad * rate) - len(x))))


def sounds_like(path, at=0., seconds=20.):
    with torch.no_grad():
        a = ear.audio_spectrogram_transformer(**cut(read(path, 16000, at, min(seconds, 10)), sampling_rate=16000, return_tensors="pt")).pooler_output[0].numpy()
        c = clap.get_audio_features(**prep(audio=read(path, 48000, at, min(seconds, 10), 0), sampling_rate=48000, return_tensors="pt")); c = getattr(c, "pooler_output", c)[0].numpy()
    return np.r_[unit(a), unit(c)] / 2 ** .5


def quality(path, at=0., seconds=15.):
    return box.forward([{"path": torch.tensor(read(path, 16000, at, min(seconds, 15), 3))[None], "sample_rate": 16000}])[0]["PQ"]


def loudest(path, seconds):
    """Where the loudest stretch of a recording starts."""
    x = read(path, 16000, 0, 60, 0) ** 2; n = int(seconds * 16000); c = np.cumsum(np.r_[0, x]); return 0. if len(x) <= n else max(0., float(np.argmax(c[n:] - c[:-n])) / 16000 - .05)


def real_ones(short):
    """Every real clip: what it sounds like, how close it is to the others of its kind, and its quality. Also how often the kind is named right.
    A short sound is compared with the loudest 1.2 seconds of each clip, a room with the whole clip: like with like."""
    store = f"{FSD}/judge-{'short' if short else 'long'}.npz"; ids = [(k, i) for k, v in KINDS.items() for i in v]; key = " ".join(i for _, i in ids)
    if os.path.exists(store) and str(np.load(store)["key"]) == key: z = np.load(store); X, Q = z["X"], z["Q"]
    else:
        f = [glob.glob(f"{FSD}/clips/*/{i}.wav")[0] for _, i in ids]; w = [(p, loudest(p, 1.2), 1.2) if short else (p,) for p in f]
        X, Q = np.stack([sounds_like(*a) for a in w]), np.array([quality(*a) for a in w]); np.savez(store, X=X, Q=Q, key=key)
    y = np.array([k for k, _ in ids]); S = X @ X.T; np.fill_diagonal(S, -9); near = lambda s, k: np.sort(s[y == k])[-5:].mean()
    right = np.array([max(KINDS, key=lambda k: near(S[j], k)) == y[j] for j in range(len(y))])
    return X, y, near, {k: np.array([near(S[j], k) for j in np.where(y == k)[0]]) for k in KINDS}, {k: np.percentile(Q[y == k], 25) for k in KINDS}, right


def edges(path, at, seconds):
    b = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(float(at)), "-t", str(float(seconds)), "-i", path, "-f", "f32le", "-ac", "2", "-ar", "48000", "-"], capture_output=True, check=True).stdout
    m = np.abs(np.frombuffer(b, np.float32).reshape(-1, 2)).max(1); return m.max(), 1000 * np.argmax(m > m.max() * .05) / 48000, 20 * np.log10(m[-480:].max() / m.max() + 1e-9)


if __name__ == "__main__":
    folder, index = sys.argv[1], json.loads([l for l in open(sys.argv[2]) if l.startswith("{")][-1]); refs = {True: real_ones(True), False: real_ones(False)}
    for short, (_, y, _, _, _, right) in refs.items(): print(f"{'Short' if short else 'Whole'} real clips are named right {100 * right.mean():.0f}% of the time:", {k: round(float(right[y == k].mean()), 2) for k in KINDS})
    parts = {n: [(f"{folder}/effects.ogg", a, d)] for n, (a, d) in index.items()}
    parts |= {n: [(f"{folder}/{n}.ogg", t, 20) for t in (10, 33, 50)] for n in ("room-chamber", "room-crowd", "room-office")}
    V = {n: np.mean([sounds_like(*q) for q in p], 0) for n, p in parts.items()}; cues = [n for n in V if not n.startswith(("room", "tap", "page", "on", "off"))]; total = []
    for n, p in parts.items():
        k, miss, said = WANT.get(n), [], ""; q = float(np.mean([quality(*x) for x in p])); cap = 4
        X, y, near, own, bar, _ = refs[not n.startswith("room") and n != "applause"]
        if k:
            heard = sounds_like(p[0][0], p[0][1], PART[n]) if n in PART else V[n]; r = {a: near(X @ heard, a) for a in KINDS}; top = max(r, key=r.get); share = 100 * (own[k] < r[k]).mean(); said = f"heard as {top}, more real than {share:.0f}% of real ones"
            if top not in (k, ALSO.get(n)): miss.append("taken for " + top); cap = 2
            if share < 25: miss.append("not real enough")
        if q < (bar[k] if k else TUNE): miss.append(f"quality under {bar[k] if k else TUNE:.2f}")
        if not n.startswith("room"):
            peak, first, tail = edges(*p[0])
            if peak > .99 or first > 20 or tail > -35: miss.append(f"edges: peak {peak:.2f}, heard after {first:.0f} ms, ends at {tail:.0f} dB")
        if n in cues:
            other, v = max(((m, float(V[n] @ V[m] / np.linalg.norm(V[n]) / np.linalg.norm(V[m]))) for m in cues if m != n and not {n, m} <= FAMILY), key=lambda a: a[1]); said += f" nearest {other} {v:.2f}"
            if v > .75: miss.append("too close to " + other)
        s = max(0, min(cap, 4 - len(miss))); total.append(s); print(n.ljust(13), s, f"quality {q:.2f}", said.strip(), "|", "; ".join(miss) or "all passed", flush=True)
    print("average", round(float(np.mean(total)), 2), "lowest", min(total), "of", len(total))
