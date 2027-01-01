"""Score music with listening programs that learned from people's ratings. python3 tools/sound/rate.py <out.json> <audio files...>
Runs on this computer; nothing is uploaded. Every file is cut into the same 30-second windows at the same loudness, so files compare fairly.
  enjoy, quality  Audiobox Aesthetics (Meta, CC BY 4.0), 1 to 10: how much listeners would enjoy it, and how well it is recorded.
  votes           TuneJury B1L and B1S (Apache-2.0), learned from people picking the better of two pieces. No fixed scale: only differences count.
These predict what people would say. They are not people. Sources and limits: docs/research/music-ratings.md."""
import json, os, subprocess, sys
import numpy as np, torch
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from orchestra import k_loud, SR
TJ = os.environ.get("TUNEJURY", "/tmp/judge")                    # folder holding TuneJury's clap2_only.py


def read(f):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, 2)


def cuts(x, n=4, s=30):
    w = s * SR
    if len(x) <= w * 1.2: out = [x[:int(w * 1.2)]]
    else: k = min(n, max(2, int(len(x) / w))); out = [x[int(a):int(a) + w] for a in np.linspace(0, len(x) - w, k)]
    return [torch.tensor((c * 10 ** ((-20 - k_loud(c)) / 20)).T.astype(np.float32)) for c in out]


def main(out, files):
    torch.set_num_threads(4)
    done = json.load(open(out)) if os.path.exists(out) else {}
    name = lambda f: os.path.splitext(os.path.basename(f))[0]
    todo = {name(f): cuts(read(f)) for f in files}
    if any("enjoy" not in done.get(n, {}) for n in todo):
        from audiobox_aesthetics.infer import initialize_predictor
        from torchaudio.functional import resample
        p = initialize_predictor()
        for n, C in todo.items():
            if "enjoy" in done.get(n, {}): continue
            r = p.forward([{"path": resample(c, SR, 16000), "sample_rate": 16000} for c in C])
            done.setdefault(n, {}).update(enjoy=float(np.mean([a["CE"] for a in r])), quality=float(np.mean([a["PQ"] for a in r]))); json.dump(done, open(out, "w"), indent=1)
    if os.environ.get("VOTES", "1") == "1":
        sys.path.insert(0, TJ); import clap2_only
        for size in ("large", "small"):
            need = [n for n in todo if "votes_" + size not in done.get(n, {})]
            if not need: continue
            s = clap2_only.CLAP2OnlyScorer(size, "cpu")
            for n in need: done.setdefault(n, {})["votes_" + size] = float(np.mean([s.score_waveform(c, SR) for c in todo[n]])); json.dump(done, open(out, "w"), indent=1)
    for n in todo: print(n.ljust(24), {k: round(v, 2) for k, v in done[n].items()})


if __name__ == "__main__": main(sys.argv[1], sys.argv[2:])
