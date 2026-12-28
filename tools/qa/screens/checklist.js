"use strict";
// Writes docs/SCREEN-CHECKLIST.md from docs/screens/checklist.json. Usage: node tools/qa/screens/checklist.js [--check]
// A screen counts as done only with an after picture and a final score of 3 or more from a reviewer who did not do the work.
const fs = require("fs"), path = require("path"), D = path.join(__dirname, "..", "..", "..", "docs");
const isDone = r => r.final != null && r.final >= 3 && !!r.after && fs.existsSync(path.join(D, r.after));
const now = r => r.final != null ? r.final : r.first;
const cell = s => String(s || "").replace(/\|/g, "/").replace(/\n/g, " ");
function build(data) {
  const S = data.screens, done = S.filter(isDone), seen = S.filter(r => r.first != null), open = seen.filter(r => !isDone(r)).sort((a, b) => now(a) - now(b) || (b.weight || 0) - (a.weight || 0));
  const areas = [...new Set(S.map(r => r.area))];
  const count = (lo, hi) => seen.filter(r => now(r) >= lo && now(r) < hi).length;
  return `# Screen checklist

This file is made by \`node tools/qa/screens/checklist.js\` from \`docs/screens/checklist.json\`. Change the JSON, not this file.

**Done: ${done.length} of ${S.length} screens.** Photographed and scored: ${seen.length}. Known but not photographed yet: ${S.length - seen.length}. The game is not finished while any screen is open.

Scores: 4 polished, 3 good, 2 usable but weak, 1 poor, 0 broken. The score is for the worse of 1440x900 and 1280x720. "First" is the score before any work. "Final" comes from a fresh reviewer who did not do the work. A screen is done only with an after picture and a final score of 3 or more, also when its first score was already 3.

Now: ${count(0, 1)} screens score below 1, ${count(1, 2)} from 1 to 1.5, ${count(2, 3)} from 2 to 2.5, ${count(3, 9)} at 3 or more.

Pictures were taken through the real launcher. The new-career steps were clicked through by a script pressing the shipped buttons. The other careers were started by a script and moved forward with the game's own advance button; governor, president and U.S. senator were also put in office by the script. No whole career has been played by hand for this list yet. The Portrait to Review steps of a new career are being reworked in another piece of work and are only scored here.

## Next three

${open.slice(0, 3).map((r, i) => `${i + 1}. **${r.area}: ${r.name}** (${now(r)}). ${r.worst}`).join("\n")}

${areas.map(a => `## ${a}

| Screen | Picture | First | Final | Worst problem, or what changed | Status |
|---|---|---|---|---|---|
${S.filter(r => r.area === a).map(r => `| ${cell(r.name)} | ${r.first != null && r.before !== "" ? `[before](${r.before || `screens/before/${r.id}.webp`})` : "none"}${r.after ? ` · [after](${r.after})` : ""} | ${r.first ?? "–"} | ${r.final ?? "–"} | ${cell(isDone(r) ? r.note || r.worst : r.worst)} | ${isDone(r) ? "done" : cell(r.status)} |`).join("\n")}`).join("\n\n")}
`;
}
if (require.main === module) {
  const out = path.join(D, "SCREEN-CHECKLIST.md"), text = build(JSON.parse(fs.readFileSync(path.join(D, "screens", "checklist.json"), "utf8")));
  if (process.argv.includes("--check")) { if (fs.readFileSync(out, "utf8") !== text) { console.error("docs/SCREEN-CHECKLIST.md is out of date"); process.exit(1); } } else fs.writeFileSync(out, text);
}
module.exports = { build, isDone };
