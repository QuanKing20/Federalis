"""Make the same portrait test ZIP from HEAD on Windows locally and in CI."""
import hashlib
from pathlib import Path
import subprocess
import sys
import tempfile
from zipfile import ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[2]


def build(output):
    with tempfile.TemporaryDirectory() as scratch:
        folder = Path(scratch)
        source = folder / "source.tar"
        # Only committed files, never logs, personal saves or local overrides.
        subprocess.run(["git", "archive", "--format=tar", "-o", str(source),
                        "HEAD", "desktop-preview", "art/new-portraits",
                        "tools/new-portraits/build.js", "tools/qa/fetch-node.js"],
                       cwd=ROOT, check=True)
        subprocess.run(["tar", "-xf", str(source)], cwd=folder, check=True)
        game = folder / "test"
        subprocess.run(["node", "tools/new-portraits/build.js", str(game)],
                       cwd=folder, check=True)
        with ZipFile(output, "x") as archive:
            for file in sorted(game.rglob("*")):
                if file.is_file():
                    name = "desktop-preview/" + file.relative_to(game).as_posix()
                    info = ZipInfo(name, (2000, 1, 1, 0, 0, 0))
                    info.create_system = 0
                    info.external_attr = 0x20
                    archive.writestr(info, file.read_bytes())
    with output.open("rb") as stream:
        print("Federalis ZIP SHA256", hashlib.file_digest(stream, "sha256").hexdigest())


if __name__ == "__main__":
    build(Path(sys.argv[1]))
