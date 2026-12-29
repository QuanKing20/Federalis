"use strict";
// The ordinary test shards can run without Playwright. This companion checks
// every named desktop browser case and rejects skips or partial TAP output.
const fs = require("node:fs"),
  path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const BROWSER = Object.freeze([
  "rendered UI, labels, tooltips, guide and encyclopedia copy have no common grammar errors",
  "generated news, inbox and history text has no common grammar errors",
  "1280: the analysis stacks below the bill",
  "1440: the page has a masthead and the analysis sits to its right",
  "Chamber 'Open profile' looks inactive until a member is chosen, keeps focus after the dossier closes, and opens the dossier",
  "Courts bench cards sit four across",
  "Executive: the cabinet is a grid of portrait cards, four to a row, each with its head's own portrait and score",
  "History: your record strip comes before the approval chart, with large figures",
  "Laws: the rules in force come before the activity chart and the lawbook",
  "MA after two rejections a hostile Senate gets a consensus nominee it can confirm",
  "NJ after two rejections a hostile Senate gets a consensus nominee it can confirm",
  "Nation comparison is six scorecards in three columns with large values",
  "People searches beyond the shortlist and preserves focus and saved state",
  "People shows a colleague portrait above the quarter bar at 1152x720",
  "People: every card's trust meter spans the card and sits under the role",
  "Press: the front page is newsprint with dark ink; the coverage matrix is below the stories; Poll Watch keeps the dark view",
  "Stories: closed cases sit two to a row and the lead case art is tall",
  "Town hall tile fits three lines at both resolutions",
  "a budget that passes says so and what it changed",
  "a chamber that changes hands is announced and explained to the player",
  "a citizen with no volunteers sees one clear crew note, then per-program lines once there is capacity",
  "a closed volunteer choice appears once in the file and once in the all-files timeline",
  "a court vacancy item shows the confirmation outlook of every nominee",
  "a deficit penalty applies even in a chamber where a funded step falls short",
  "a governor is told what a chamber change means for the budget and appointments",
  "a matching cut can win a majority when an unfunded step cannot",
  "a rally the player cannot afford says why and where to raise funds",
  "a rejected nominee's message gives the reason, and the odds are unchanged",
  "a signed order is not signable again until revoked",
  "a veto override reads as an override in the news and the governor's record",
  "approving a proposed rule finalizes it",
  "buttons on the bill page show hover and a keyboard focus ring",
  "citizen start: Courts opens on Federal courts, Economy on The nation, and a switch is remembered",
  "clicking a race card brings its office brief on screen at 1280x720",
  "density rule ships in the desktop preview and its inventory hash is current",
  "dismissing the first-day briefing returns to the top of the Office page",
  "each demand in the negotiation says what accepting it would do, and that matches what happens",
  "equal unemployment is not 'above the national'; the bar label drops the doubled 'Next'",
  "governor and Senate years count extra toward the Presidency, and the player is told",
  "keyboard still edits the bill and a saved draft still loads",
  "keyboard: selecting a race and declaring keep focus in the flow",
  "losing a race for another office while your own seat is on the ballot says you are out of office",
  "mandates are not free: their economic shock is close to the funded response, and doing little is worst",
  "office start: Courts opens on Alabama courts, Economy on Your state, and a switch is remembered",
  "petitioning as an independent names and records the candidate who steps aside",
  "platform and closest state choices survive setup at 1280",
  "platform and closest state choices survive setup at 1440",
  "president opens on the U.S. House, governor on the State House, in Chamber and People",
  "state briefings expire when the player becomes President",
  "state confirmations name the state chamber, not U.S. Senators",
  "the Elections tab tells the player what low experience costs before filing",
  "the Volunteers chip shows a whole number and the stored value is unchanged",
  "the budget desk explains a failing chamber and stays quiet when the draft passes",
  "the budget desk opens and comes into view from its decision",
  "the executive record separates bills awaiting signature",
  "the first choice of a waiting story is on screen at 1280x720",
  "the first-day briefing only asks for the inbox when something waits, steps are buttons, shortcuts are not counts",
  "the reveal helper is wired to card selection and declaration",
  "the signature desk says what Sign and Veto will do",
  "vacancies leave orders accessible and all three desks reflect signing and revocation",
]);
function discover(root = ROOT) {
  const dir = path.join(root, "tests");
  const files = fs
    .readdirSync(dir)
    .filter(
      (f) =>
        f.endsWith(".test.js") &&
        /require\(\s*["']playwright(?:-core)?["']\s*\)/.test(
          fs.readFileSync(path.join(dir, f), "utf8"),
        ),
    )
    .sort()
    .map((f) => "tests/" + f);
  if (!files.length) throw Error("No browser tests found");
  return files;
}
function verify(tap, expected) {
  if (!expected.length || new Set(expected).size !== expected.length)
    throw Error("Invalid expected test inventory");
  const counts = Object.create(null),
    passed = new Map();
  for (const line of tap.split(/\r?\n/)) {
    const count = line.match(
      /^# (tests|pass|fail|skipped|cancelled|todo) (\d+)\s*$/,
    );
    if (count) {
      if (Object.hasOwn(counts, count[1]))
        throw Error("Multiple TAP summaries: " + count[1]);
      counts[count[1]] = Number(count[2]);
    }
    if (/^not ok |^Bail out!/.test(line))
      throw Error("Nonpassing test: " + line);
    const hit = line.match(/^ok \d+ - (.+)$/);
    if (hit && !/\s# (?:SKIP|TODO)\b/i.test(hit[1])) {
      const name = hit[1].trim();
      passed.set(name, (passed.get(name) || 0) + 1);
    }
  }
  for (const key of ["tests", "pass", "fail", "skipped", "cancelled", "todo"]) {
    if (!Object.hasOwn(counts, key)) throw Error("Missing TAP summary: " + key);
  }
  if (
    counts.fail ||
    counts.skipped ||
    counts.cancelled ||
    counts.todo ||
    counts.tests !== counts.pass ||
    counts.pass < expected.length
  )
    throw Error("Incomplete TAP result: " + JSON.stringify(counts));
  if (counts.pass !== Array.from(passed.values()).reduce((a, b) => a + b, 0))
    throw Error("Receipt count disagrees with TAP");
  const missing = expected.filter((name) => passed.get(name) !== 1);
  if (missing.length)
    throw Error(
      "Missing or duplicated passing receipts: " + missing.join("; "),
    );
  return { ...counts, recovered: expected.length };
}
if (require.main === module) {
  const [command, logfile] = process.argv.slice(2);
  if (command === "files") process.stdout.write(discover().join("\n") + "\n");
  else if (command === "verify" && logfile)
    console.log(
      JSON.stringify(verify(fs.readFileSync(logfile, "utf8"), BROWSER)),
    );
  else throw Error("Usage: browser-coverage.cjs files | verify <tap>");
}
module.exports = { discover, verify, BROWSER };
