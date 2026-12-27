import contextlib
import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import calibrate_endpoints as c
import pilot as p


class EndpointCalibration(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name).resolve()
        self.source, self.inputs, self.output, self.loras = (
            self.root / part for part in ("pilot", "input", "output", "loras"))
        for directory in (self.source / "frames", self.inputs,
                          self.output / "RepublicPilot", self.loras):
            directory.mkdir(parents=True)
        self.adapter = "Republic_f3eeec21dd37.safetensors"
        weight = self.loras / self.adapter
        weight.write_bytes(b"synthetic adapter test data")
        self.track(patch.object(c, "ADAPTER_SHA", p.sha(weight)))
        self.dump(self.source / "adapter.json", dict(
            file=self.adapter, sha256=c.ADAPTER_SHA, steps=320,
            source=c.SOURCE_SELECTION_SHA, checkpoint=p.CK))
        self.frames = {}
        for number in range(1, 21):
            for suffix in "abcdefg":
                key = f"rp{number:02}{suffix}"
                frame = self.source / "frames" / (key + ".png")
                # The original file set is verified by bytes. No inference or
                # actual image contents are needed for graph/provenance tests.
                frame.write_bytes(f"fixture frame {key}".encode())
                self.frames[frame.name] = p.sha(frame)
        self.dump(self.source / "frames.json", self.frames)
        self.track(patch.object(c, "BASELINE_STAMP", p.fileset(self.source)))
        self.expected = {}
        for number in c.IDENTITIES:
            stem = f"rp{number:02}c"
            anchor = f'rp_{self.frames[stem + ".png"][:24]}.png'
            (self.source / (stem + ".input")).write_text(anchor, encoding="utf8")
            (self.inputs / anchor).write_bytes((self.source / "frames" / (stem + ".png")).read_bytes())
            for k in c.STAGES:
                key = f"rp{number:02}" + chr(97+k)
                attempt = int(number == 12 and k == 6)
                if attempt:
                    self.dump(self.source / f"{key}-0.json", dict(id="rejected"))
                    self.dump(self.source / f"{key}-0.reject", dict(reason="fixture"))
                graph = p.render_graph(number-1, k, self.adapter, anchor, attempt)
                filename = f"character{number:02}-{k}-{attempt}_00001_.png"
                (self.output / "RepublicPilot" / filename).write_bytes(
                    (self.source / "frames" / (key + ".png")).read_bytes())
                self.dump(self.source / f"{key}-{attempt}.json", dict(
                    id=key, signature=c.signature(graph),
                    outputs={"12": {"images": [dict(filename=filename,
                            subfolder="RepublicPilot", type="output")]}}))
                self.expected[key] = (attempt, graph)
        for method in ("call", "run", "upload", "learn", "render", "audit"):
            self.track(patch.object(p, method, side_effect=AssertionError("GPU/network prohibited")))

    def track(self, context):
        context.start()
        self.addCleanup(context.stop)

    def dump(self, path, data):
        path.write_text(json.dumps(data), encoding="utf8")

    def plan(self):
        return c.build_plan(self.source, self.inputs, self.output, self.loras, "endpoint60")

    def snapshot(self):
        return {str(x.relative_to(self.root)): p.sha(x) for x in self.root.rglob("*") if x.is_file()}

    def test_exact_graph_delta_attempt_and_endpoint_job_cap(self):
        plan = self.plan()
        self.assertEqual(len(plan["jobs"]), 10)
        self.assertEqual(set(j["frame"] for j in plan["jobs"]), set(self.expected))
        self.assertFalse(plan["execution_enabled"])
        self.assertFalse(plan["auto_import"])
        self.assertFalse(plan["auto_expand"])
        for job in plan["jobs"]:
            attempt, graph = self.expected[job["frame"]]
            actual = job["graph"]
            self.assertEqual(job["attempt"], attempt)
            self.assertEqual(job["seed"], graph["10"]["inputs"]["seed"])
            self.assertEqual(job["baseline_signature"], c.signature(graph))
            self.assertEqual(job["variant_signature"], c.signature(actual))
            self.assertEqual(actual["8"]["inputs"]["end_at"], .60)
            self.assertTrue(actual["12"]["inputs"]["filename_prefix"].startswith(plan["namespace"] + "/"))
            fields = [(node, field) for node in graph for field in graph[node]["inputs"]
                      if graph[node]["inputs"][field] != actual[node]["inputs"][field]]
            self.assertEqual(set(fields), {("8", "end_at"), ("12", "filename_prefix")})
            self.assertEqual(actual, c.variant_graph(graph, actual["12"]["inputs"]["filename_prefix"]))
        self.assertEqual(next(j for j in plan["jobs"] if j["frame"] == "rp12g")["attempt"], 1)

    def test_deterministic_resume_read_only(self):
        before = self.snapshot()
        first = self.plan()
        second = self.plan()
        self.assertEqual(first, second)
        self.assertEqual(before, self.snapshot())
        expected = dict(first)
        digest = expected.pop("plan_sha256")
        self.assertEqual(digest, c.signature(expected))

    def test_cli_dry_run_and_explicit_run_both_no_network(self):
        argv = ["--source", str(self.source), "--inputs", str(self.inputs),
                "--output", str(self.output), "--loras", str(self.loras)]
        before = self.snapshot()
        with contextlib.redirect_stdout(io.StringIO()) as stream:
            c.main(argv)
        self.assertEqual(json.loads(stream.getvalue()), self.plan())
        with patch.object(c, "build_plan", side_effect=AssertionError("run must stop before reads")):
            with contextlib.redirect_stderr(io.StringIO()) as error, self.assertRaises(SystemExit) as exc:
                c.main(argv + ["--run"])
        self.assertEqual(exc.exception.code, 2)
        self.assertIn(c.RUN_BLOCK, error.getvalue())
        self.assertEqual(before, self.snapshot())

    def test_changed_all_frame_set_is_refused(self):
        (self.source / "frames" / "rp01b.png").write_bytes(b"modified non-endpoint")
        with self.assertRaisesRegex(ValueError, "altered"):
            self.plan()

    def test_changed_adapter_is_refused(self):
        (self.loras / self.adapter).write_bytes(b"modified")
        with self.assertRaisesRegex(ValueError, "adapter bytes changed"):
            self.plan()

    def test_wrong_anchor_or_input_bytes_are_refused(self):
        receipt = self.source / "rp04c.input"
        name = receipt.read_text()
        receipt.write_text("../another.png")
        with self.assertRaisesRegex(ValueError, "anchor receipt differs"):
            self.plan()
        receipt.write_text(name)
        (self.inputs / name).write_bytes(b"wrong anchor")
        with self.assertRaisesRegex(ValueError, "input anchor has changed"):
            self.plan()

    def test_wrong_original_signature_is_refused(self):
        log = self.source / "rp04a-0.json"
        receipt = c.load(log)
        receipt["signature"] = "invalid"
        self.dump(log, receipt)
        with self.assertRaisesRegex(ValueError, "graph receipt differs"):
            self.plan()

    def test_uncertain_or_missing_original_job_is_refused(self):
        log = self.source / "rp04a-0.json"
        receipt = c.load(log)
        del receipt["outputs"]
        self.dump(log, receipt)
        with self.assertRaisesRegex(ValueError, "missing or ambiguous"):
            self.plan()

    def test_changed_original_output_is_refused(self):
        (self.output / "RepublicPilot" / "character04-0-0_00001_.png").write_bytes(b"wrong")
        with self.assertRaisesRegex(ValueError, "output differs"):
            self.plan()

    def test_output_traversal_and_collision_are_refused(self):
        plan = self.plan()
        (self.output / plan["namespace"]).mkdir(parents=True)
        with self.assertRaisesRegex(ValueError, "namespace already occupied"):
            self.plan()
        with self.assertRaisesRegex(ValueError, "label"):
            c.build_plan(self.source, self.inputs, self.output, self.loras, "../escape")
        _, graph = self.expected["rp04a"]
        with self.assertRaisesRegex(ValueError, "unsafe calibration prefix"):
            c.variant_graph(graph, "RepublicPilot/character04-0-0")

    def test_source_must_match_exact_graph_version(self):
        with patch.object(c, "git_blob", return_value="wrong"):
            with self.assertRaisesRegex(ValueError, "pilot graph source differs"):
                self.plan()

    def test_changed_attempt_history_is_refused(self):
        (self.source / "rp12g-0.reject").unlink()
        with self.assertRaises(ValueError):
            self.plan()


if __name__ == "__main__":
    unittest.main()
