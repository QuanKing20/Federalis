"use strict";
// Run from repository root with node candidate-qa/verify-petition-poll.cjs
// Parent #501 80226715b9f99db7348ca3ba79bdd52a1c180bf3. Keep historical pins intact.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { execFileSync } = require("node:child_process");
const root = path.resolve(process.argv[2] || "desktop-preview");
function read(file) {
  let target = root;
  for (const part of file.split("/")) {
    assert(part && part !== "." && part !== ".." && !part.includes("\\"));
    target = path.join(target, part);
    assert(!fs.lstatSync(target).isSymbolicLink(), target);
  }
  return fs.readFileSync(target);
}
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const { inspect, assertClean } = require("../tools/cert/repin.cjs");
const checked = assertClean(inspect(root));
console.log("Verified", checked.files, "runtime files and launcher.");
const suites = [
  "hourly-national-ballot.cjs", // #490
  "hourly-three-way-strategy.cjs", // #491
  "hourly-rival-renewal.cjs", // #492
  "hourly-endorsement-race-lifecycle.cjs", // #493
  "hourly-project-office-lifecycle.cjs", // #494
  "hourly-independent-petition.cjs", // #495
  "hourly-filed-ballot-return.cjs", // #496
  "hourly-caucus-amendment.cjs", // #497
];
for (const suite of suites) {
  execFileSync(process.execPath, [path.join(__dirname, suite), root], {
    stdio: "inherit",
  });
}
console.log("All eight gameplay suites passed.");

// Check native VP8 frame dimensions and ensure every age stage has distinct bytes.
// Full decoding is covered separately in the desktop browser workflow.
const digests = new Set();
let large = 0;
for (let id = 7; id <= 36; id++) {
  for (const stage of "abc") {
    const file =
      "assets/portraits/c102_" + String(id).padStart(2, "0") + stage + ".webp";
    const image = read(file);
    assert.equal(checked.catalog[file], sha(image), file);
    assert.equal(image.toString("ascii", 8, 16), "WEBPVP8 ", file);
    const width = image.readUInt16LE(26) & 16383,
      height = image.readUInt16LE(28) & 16383;
    assert(
      (width === 354 && height === 472) || (width === 640 && height === 853),
      file,
    );
    if (width === 640) large++;
    digests.add(sha(image));
  }
}
assert.equal(digests.size, 90);
assert(large >= 25, "retain the upgraded portrait stages");
console.log(
  "Verified 90 distinct portrait stages, including",
  large,
  "at 640 by 853.",
);
