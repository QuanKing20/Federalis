"""Read-only endpoint calibration plan for the completed Republic LoRA pilot.

The GPU execution path is intentionally unavailable until cross-worker locking
and idle checks are qualified on the owner's machine. This module never calls
ComfyUI, Ollama, subprocesses, uploads, training, or the project importer.
"""
import argparse
import copy
import hashlib
import json
import re
from pathlib import Path

import pilot

BASE_COMMIT = "22449115117a56ebbe11245250b1754389cc896f"
PILOT_BLOB = "5eead5cb3c3a9077cea839b0d298527bcbf1d07b"
SELECTION_BLOB = "eb37e9a2438e3626c7b566d1f6337ad021fd09e4"
SOURCE_SELECTION_SHA = "929fcda39d014797c457a31cf57d3af286757db5d33176e6cea3e80126030cf3"
BASELINE_STAMP = "787f55ff3624b84a06497fba242e07da4622bc52265353255bbc1fee0d4ffba0"
ADAPTER_SHA = "700b241dffaf0e341e9f78d18513d48b65762d318bdb8a4bdc355fd968500aac"
IDENTITIES = (4, 8, 12, 16, 20)
STAGES = (0, 6)
END_AT = .60
SCHEMA = "republic-portrait-endpoint-plan/1"
RUN_BLOCK = "GPU execution disabled: shared worker lock and idle guard are not qualified. No jobs submitted."


def signature(graph):
    return pilot.digest(json.dumps(graph, sort_keys=True).encode())


def git_blob(path):
    # Tolerate a Windows working tree's text EOL conversion, not source changes.
    data = path.read_bytes().replace(b"\r\n", b"\n")
    return hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()


def load(path):
    with path.open(encoding="utf8") as stream:
        return json.load(stream)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def local_dir(path):
    require(path.is_absolute() and not str(path).startswith(("\\\\", "//")),
            "absolute local directory required")
    path = path.resolve(strict=True)
    require(not str(path).startswith(("\\\\", "//")) and path.is_dir(),
            "directory required: " + str(path))
    return path


def inside(root, name):
    require(type(name) is str and re.fullmatch(r"[A-Za-z0-9_.-]+", name)
            and name not in (".", ".."), "unsafe local name")
    path = (root / name).resolve(strict=True)
    require(path.is_relative_to(root) and path.is_file(), "unsafe or missing local file")
    return path


def adapter_name(source, loras):
    require(git_blob(pilot.HERE / "selection.json") == SELECTION_BLOB,
            "pinned selection differs")
    info = load(source / "adapter.json")
    require(type(info) is dict and info.get("sha256") == ADAPTER_SHA
            and info.get("steps") == 320 and info.get("checkpoint") == pilot.CK
            and info.get("source") == SOURCE_SELECTION_SHA,
            "wrong pilot adapter or provenance")
    name = info.get("file")
    require(type(name) is str and re.fullmatch(r"Republic_[0-9a-f]{12}\.safetensors", name),
            "wrong adapter filename")
    require(pilot.sha(inside(loras, name)) == ADAPTER_SHA, "adapter bytes changed")
    return name


def anchor_name(source, inputs, number):
    stem = f"rp{number:02}c"
    sha = pilot.sha(inside(source / "frames", stem + ".png"))
    name = inside(source, stem + ".input").read_text(encoding="utf8")
    require(name == f"rp_{sha[:24]}.png", "anchor receipt differs from source frame")
    require(pilot.sha(inside(inputs, name)) == sha, "Comfy input anchor has changed")
    return name, sha


def accepted_graph(source, output, number, k, adapter, anchor):
    key = f"rp{number:02}" + chr(97 + k)
    baseline_sha = pilot.sha(inside(source / "frames", key + ".png"))
    accepted = []
    for attempt in range(3):
        log = source / f"{key}-{attempt}.json"
        rejected = source / f"{key}-{attempt}.reject"
        if rejected.exists():
            require(log.is_file() and rejected.is_file(), "reject without render receipt")
            continue
        if not log.exists():
            continue
        graph = pilot.render_graph(number - 1, k, adapter, anchor, attempt)
        rec = load(inside(source, log.name))
        require(type(rec) is dict and rec.get("signature") == signature(graph)
                and type(rec.get("id")) is str and bool(rec["id"]),
                "original graph receipt differs: " + key)
        images = rec.get("outputs", {}).get("12", {}).get("images", [])
        require(type(images) is list and len(images) == 1 and type(images[0]) is dict,
                "missing or ambiguous accepted output: " + key)
        entry = images[0]
        filename = entry.get("filename")
        require(entry.get("type") == "output" and entry.get("subfolder") == "RepublicPilot"
                and type(filename) is str and re.fullmatch(
                    rf"character{number:02}-{k}-{attempt}_[0-9]+_\.png", filename),
                "unexpected source output path: " + key)
        original = inside((output / "RepublicPilot").resolve(strict=True), filename)
        require(original.is_relative_to(output) and pilot.sha(original) == baseline_sha,
                "original output differs from accepted frame: " + key)
        accepted.append((attempt, graph, baseline_sha))
    require(len(accepted) == 1, "exactly one accepted original receipt required: " + key)
    attempt, graph, baseline_sha = accepted[0]
    require(all((source / f"{key}-{a}.reject").is_file() for a in range(attempt)),
            "accepted attempt history is incomplete: " + key)
    require(not any((source / f"{key}-{a}{suffix}").exists()
                    for a in range(attempt + 1, 3) for suffix in (".json", ".reject")),
            "unexpected later attempt history: " + key)
    return key, attempt, graph, baseline_sha


def variant_graph(graph, prefix):
    require(graph["8"]["class_type"] == "IPAdapterAdvanced"
            and graph["8"]["inputs"]["end_at"] == .89
            and graph["12"]["class_type"] == "SaveImage"
            and graph["12"]["inputs"]["filename_prefix"].startswith("RepublicPilot/"),
            "unexpected baseline graph")
    require(re.fullmatch(r"RepublicPilotCalibration/[a-z0-9-]+/rp[0-9]{2}[ag]-[012]", prefix),
            "unsafe calibration prefix")
    changed = copy.deepcopy(graph)
    changed["8"]["inputs"]["end_at"] = END_AT
    changed["12"]["inputs"]["filename_prefix"] = prefix
    # Revert these two fields and verify that the complete graph is identical.
    checked = copy.deepcopy(changed)
    checked["8"]["inputs"]["end_at"] = graph["8"]["inputs"]["end_at"]
    checked["12"]["inputs"]["filename_prefix"] = graph["12"]["inputs"]["filename_prefix"]
    require(checked == graph, "unexpected graph change")
    return changed


def build_plan(source, inputs, output, loras, label):
    require(git_blob(Path(pilot.__file__)) == PILOT_BLOB, "pilot graph source differs from pinned version")
    require(type(label) is str and re.fullmatch(r"[a-z0-9][a-z0-9-]{0,39}", label),
            "label must be 1-40 lowercase letters, numbers or hyphens")
    source, inputs, output, loras = map(local_dir, (source, inputs, output, loras))
    folders = (source, inputs, output, loras)
    require(all(not a.is_relative_to(b) for a in folders for b in folders if a != b)
            and len(set(folders)) == 4, "source, input, output and adapter folders must be disjoint")
    stamp = pilot.fileset(source)
    require(stamp == BASELINE_STAMP, "not the pinned 140-frame baseline")
    adapter = adapter_name(source, loras)
    namespace = f"RepublicPilotCalibration/{label}-{stamp[:12]}"
    # Never promise an isolated namespace if it collides with existing output.
    target = output / namespace
    require(not target.exists() and not target.is_symlink()
            and target.resolve().is_relative_to(output), "calibration output namespace already occupied or unsafe")
    jobs = []
    for number in IDENTITIES:
        anchor, anchor_sha = anchor_name(source, inputs, number)
        for k in STAGES:
            key, attempt, graph, baseline_sha = accepted_graph(source, output, number, k, adapter, anchor)
            candidate = variant_graph(graph, f"{namespace}/{key}-{attempt}")
            jobs.append(dict(frame=key, age=pilot.AGES[k], attempt=attempt,
                             seed=graph["10"]["inputs"]["seed"], anchor_sha256=anchor_sha,
                             baseline_sha256=baseline_sha, baseline_signature=signature(graph),
                             variant_signature=signature(candidate), graph=candidate))
    require(len(jobs) == 10 and len({x["frame"] for x in jobs}) == 10,
            "calibration job cap exceeded or incomplete")
    # Detect baseline modification during plan construction.
    require(pilot.fileset(source) == stamp and adapter_name(source, loras) == adapter,
            "baseline or adapter changed during planning")
    plan = dict(schema=SCHEMA, base_commit=BASE_COMMIT, pilot_blob=PILOT_BLOB,
                baseline_stamp=stamp, adapter_sha256=ADAPTER_SHA, namespace=namespace,
                selection_blob=SELECTION_BLOB, trained_selection_sha256=SOURCE_SELECTION_SHA,
                mode="dry-run", execution_enabled=False, auto_import=False, auto_expand=False,
                old_end_at=.89, new_end_at=END_AT, jobs=jobs)
    return dict(plan, plan_sha256=signature(plan))


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path)
    parser.add_argument("--inputs", type=Path)
    parser.add_argument("--output", type=Path)
    parser.add_argument("--loras", type=Path)
    parser.add_argument("--label", default="endpoint60")
    parser.add_argument("--run", action="store_true", help="Blocked until owner-side worker guard is qualified")
    args = parser.parse_args(argv)
    if args.run:
        parser.error(RUN_BLOCK)
    if not all((args.source, args.inputs, args.output, args.loras)):
        parser.error("dry-run requires --source, --inputs, --output, --loras")
    try:
        plan = build_plan(args.source, args.inputs, args.output, args.loras, args.label)
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as exc:
        parser.error(str(exc))
    print(json.dumps(plan, indent=2, sort_keys=True))


if __name__ == "__main__":
    main()
