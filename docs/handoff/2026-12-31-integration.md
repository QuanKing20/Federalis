# Integration handoff, 2026-12-31

Shared line: `claude/casting-preview-next` at `004422436cf82e011c51c4bccf8a9af3b5ba3fbf` (draft PR 1059). Tested online, independently reviewed, and sent to DQuann as `Republic-casting-004422436.zip`, SHA-256 `41bcf81d1ff3bf43869f88357fd563a5cdff53b69d80a315273fac441b4a8e06`.

## Waiting, not merged
PR 1193, twelfth screens round, `e5b98898d725cc098c7599494a09fbfb04cdbdb4` (a fast-forward of the shared line).
- Zip built: `Republic-casting-e5b98898d.zip`, SHA-256 `b954c4a6f1ae279c9eb883f3a29d3b485de4a696fc5a343e19b76e5bdd13c3a9`; check-zip passes.
- Checked: faces in 60 older careers unchanged on opening, 57 pictures without page errors, clicks at 1706x919, story texts, squeezed words, older careers played on.
- Still missing when work stopped: the end of its online run (6 passed, 5 running, none failed at the last look) and the independent review of this exact commit and zip.
- Small flaw seen: People at 1138x613, the line "Close ally, after one dealing" touches the three answer cards.

## Build a zip and check it
Needs git, Node 22, zip, unzip, and Playwright with Chromium for check-zip. From a clean clone, with S = the commit:

    git checkout --detach $S
    node tools/qa/repin.js --check
    mkdir -p /tmp/z && git archive --prefix=Republic/ $S:desktop-preview | tar -x -C /tmp/z
    node tools/qa/fetch-node.js /tmp/z/Republic
    (cd /tmp/z && zip -qr /tmp/Republic-casting-$S.zip Republic)
    node tools/qa/check-zip.js /tmp/Republic-casting-$S.zip
    sha256sum /tmp/Republic-casting-$S.zip

`repin.js --check` must say "pins OK" and check-zip must end in "OK: everything the page needs loads."

## Rules that held so far
- Root `src/`, `index.html` and `legacy/` are historical and pinned: do not edit. The game that ships is `desktop-preview/`.
- DQuann: no production merge before independent review, no spending, desktop only, no portrait generation; keep saves, portraits and acceptance gates.
- A zip went out only with check-zip passed on that zip, a green online run, and a reviewer's yes to that exact zip.
- Careers begun in every zip sent must open with the same faces, 004422436 now included.

`check-scripts/` holds the scripts used for the other checks. They are working scripts with fixed `/tmp` paths and commit names inside, so they need editing before use.
