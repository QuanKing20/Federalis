"use strict";
// Recover exact browser and historical regressions skipped by #962 and #971.
// Keep the named receipts explicit: a missing/renamed/conditional test is not a pass.
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const BROWSER = Object.freeze([
  "Chamber 'Open profile' looks inactive until a member is chosen, keeps focus after the dossier closes, and opens the dossier",
  "Dispatch: the menu can be kept open, names become visible, content makes room, and the choice is remembered",
  "Dispatch: wide windows open the menu by default and a collapse is honoured",
  "Elections 1280x720: campaign task tiles keep a readable text column and the button inside the tile",
  "Elections 1440x900: campaign task tiles keep a readable text column and the button inside the tile",
  "Elections 1920x1080: campaign task tiles keep a readable text column and the button inside the tile",
  "Elections 2560x1600: campaign task tiles keep a readable text column and the button inside the tile",
  "Legislature 1440x900: the agenda is one slim band, the chamber floor starts in the upper half, and the guidance stays visible",
  "Legislature: an agenda row keeps its text and its action on one row",
  "People shows a colleague portrait above the quarter bar at 1152x720",
  "Press 1440x900: wire items sit in two columns without overlap and the lead headline is above the fold",
  "a budget that passes says so and what it changed",
  "a chamber that changes hands is announced and explained to the player",
  "a citizen with no volunteers sees one clear crew note, then per-program lines once there is capacity",
  "a court vacancy item shows the confirmation outlook of every nominee",
  "a governor is told what a chamber change means for the budget and appointments",
  "a rally the player cannot afford says why and where to raise funds",
  "a rejected nominee's message gives the reason, and the odds are unchanged",
  "a signed order is not signable again until revoked",
  "a veto override reads as an override in the news and the governor's record",
  "accessibility floor on the three screens: named controls, 30 px targets (24 px name links), keyboard reach, no sideways scroll at 200 percent",
  "after two rejections a hostile Senate gets a consensus nominee it can confirm",
  "an unfunded step costs deficit-minded members votes; the same step paid for by a cut still wins",
  "approving a proposed rule finalizes it",
  "citizen start: Courts opens on Federal courts, Economy on The nation, and a switch is remembered",
  "clicking a race card brings its office brief on screen at 1280x720",
  "default shell is untouched: no variant attribute, no decision chip, original button text",
  "dismissing the first-day briefing returns to the top of the Office page",
  "each demand in the negotiation says what accepting it would do, and that matches what happens",
  "five save and load cycles through the Save & load panel keep one record per person",
  "generated news, inbox and history text has no common grammar errors",
  "governor and Senate years count extra toward the Presidency, and the player is told",
  "in a browser, every preview decodes over the server and the page never scrolls sideways",
  "keyboard: selecting a race and declaring keep focus in the flow",
  "losing a race for another office while your own seat is on the ballot says you are out of office",
  "mandates are not free: their economic shock is close to the funded response, and doing little is worst",
  "negative control: the pre-fix layout (every desk section pinned to the same grid area) is caught by the same check",
  "office start: Courts opens on Alabama courts, Economy on Your state, and a switch is remembered",
  "petitioning as an independent names and records the candidate who steps aside",
  "president opens on the U.S. House, governor on the State House, in Chamber and People",
  "rendering the three screens does not change game state or consume the random stream",
  "shell choice persists in settings and switching back restores the original shell",
  "state briefings expire when the player becomes President",
  "switching tabs starts the new screen at the top and keeps same-screen scroll",
  "the Elections tab tells the player what low experience costs before filing",
  "the Office desk keeps every section in one wrapper in the two-column layout (governor, Dispatch, 1440x900)",
  "the Volunteers chip shows a whole number and the stored value is unchanged",
  "the budget desk explains a failing chamber and stays quiet when the draft passes",
  "the budget desk opens and comes into view from its decision",
  "the executive record separates bills awaiting signature",
  "the first choice of a waiting story is on screen at 1280x720",
  "the first-day briefing only asks for the inbox when something waits, steps are buttons, shortcuts are not counts",
  "the signature desk says what Sign and Veto will do",
  "variant 0: Office blocks never overlap and desk controls are hit-testable (4 sizes, 5 roles)",
  "variant 1: Office blocks never overlap and desk controls are hit-testable (4 sizes, 5 roles)",
  "variant 1: at 200 percent zoom the Office has no overlaps and the desk stays hit-testable",
  "variant 1: at 200 percent zoom the shell applies, every time control and every destination is reachable",
  "variant 1: every tab renders, state and random stream are untouched by rendering",
  "variant 1: interface scale 125 percent and 150 percent keep every control reachable",
  "variant 1: keyboard shortcuts, tab order, advance and decision button work",
  "variant 1: rail, strip and time controls fit at four desktop sizes and three roles",
  "variant 1: the active destination and the primary button wear the role accent (governor and president differ)",
  "variant 1: the decision chip shows an icon and the real count and takes the accent only when work waits",
  "variant 1: with a wider system font no status label is cut and the work keeps its height",
  "variant 2: Office blocks never overlap and desk controls are hit-testable (4 sizes, 5 roles)",
  "variant 2: at 200 percent zoom the Office has no overlaps and the desk stays hit-testable",
  "variant 2: at 200 percent zoom the shell applies, every time control and every destination is reachable",
  "variant 2: every tab renders, state and random stream are untouched by rendering",
  "variant 2: interface scale 125 percent and 150 percent keep every control reachable",
  "variant 2: keyboard shortcuts, tab order, advance and decision button work",
  "variant 2: rail, strip and time controls fit at four desktop sizes and three roles",
  "variant 2: the active destination and the primary button wear the role accent (governor and president differ)",
  "variant 2: the decision chip shows an icon and the real count and takes the accent only when work waits",
  "variant 2: with a wider system font no status label is cut and the work keeps its height"
]);
const HISTORICAL = Object.freeze([
  "the pinned CH52 files are exactly the reviewed blobs",
  "production sources and earlier overlays are untouched by this lane",
  "CH63-R1 patch rewrites only the status blocks, asserts its anchors and records both hashes",
  "CH65 leaves production sources and assets untouched against the pinned base, except the recorded CH66 mechanics delta on the CH68 successor",
  "CH68 production delta vs CH61/CH65 base is limited to the recorded CH66 mechanics files"
]);
const MIN_FILES = 34;
function discover(root = ROOT) {
  const dir = path.join(root, "tests");
  const files = fs.readdirSync(dir).filter(f => f.endsWith(".test.js") &&
    fs.readFileSync(path.join(dir, f), "utf8").includes("playwright is not installed"))
    .sort().map(f => "tests/" + f);
  if (files.length < MIN_FILES) throw Error("Browser inventory shrank: " + files.length + " < " + MIN_FILES);
  return files;
}
function verify(tap, expected, { exact = false } = {}) {
  if (!expected.length || new Set(expected).size !== expected.length) throw Error("Invalid expected test inventory");
  const counts = Object.create(null), passed = new Map();
  for (const line of tap.split(/\r?\n/)) {
    const count = line.match(/^# (tests|pass|fail|skipped|cancelled|todo) (\d+)\s*$/);
    if (count) {
      if (Object.hasOwn(counts, count[1])) throw Error("Multiple TAP summaries: " + count[1]);
      counts[count[1]] = Number(count[2]);
    }
    const hit = line.match(/^ok \d+ - (.+)$/);
    if (hit && !/\s# (?:SKIP|TODO)\b/i.test(hit[1])) {
      const name = hit[1].trim();
      passed.set(name, (passed.get(name) || 0) + 1);
    }
  }
  for (const key of ["tests", "pass", "fail", "skipped", "cancelled", "todo"]) {
    if (!Object.hasOwn(counts, key)) throw Error("Missing TAP summary: " + key);
  }
  if (counts.fail || counts.skipped || counts.cancelled || counts.todo ||
      counts.tests !== counts.pass || counts.pass < expected.length ||
      (exact && counts.pass !== expected.length)) throw Error("Incomplete TAP result: " + JSON.stringify(counts));
  const missing = expected.filter(name => passed.get(name) !== 1);
  if (missing.length) throw Error("Missing or duplicated passing receipts: " + missing.join("; "));
  return { ...counts, recovered: expected.length };
}
if (require.main === module) {
  try {
    const [command, logfile] = process.argv.slice(2);
    if (command === "files") process.stdout.write(discover().join("\n") + "\n");
    else if ((command === "browser" || command === "historical") && logfile) {
      const expected = command === "browser" ? BROWSER : HISTORICAL;
      console.log(JSON.stringify(verify(fs.readFileSync(logfile, "utf8"), expected, { exact: command === "historical" })));
    } else throw Error("Usage: browser-coverage.cjs files | browser <tap> | historical <tap>");
  } catch (err) { console.error(err.message); process.exitCode = 1; }
}
module.exports = { discover, verify, BROWSER, HISTORICAL };
