# Reproducing a gameplay regression

From the repository root, run the current regression cases with Node.

```sh
node --test tests/dev-toolkit-corpus.test.js tests/dev-toolkit-replay.test.js tests/constituency-governor.test.js tests/toolkit-foundation.test.js
```

The root game covers competing laws, governor approval and district restoration.
The second reading for other members' laws runs against the desktop game.
The synthetic crash tests the replay mechanism separately.

For historical comparisons, use a trusted checkout containing the listed commits.
The runner executes their game scripts locally. A shallow checkout can run the
current tests without the old Git objects.

```sh
node tools/dev/replay/scenarios.js
node tools/dev/replay-capture.js district-reload-rewrite --rev=f933a28c250175a2d8c5ee59f637806b294396a9 --minimize
node tools/dev/historical-repro.js
```

Capture succeeds when the selected failure repeats on the same build. With
`--minimize`, the smaller sequence must reproduce it twice as well. The full
comparison requires the expected signature on the original revision and a
clean result on both the full and reduced sequences on the control. Four
controls use the current root game. The twelve-quarter case uses its historical
fix in addition to the current desktop test.

Reports go to `qa-report/toolkit`. A single-deletion minimum means each remaining
action matters in this sequence. Shorter sequences may exist.

## Finding the files behind a task

Run the commands from the repository root. They inspect the root game's classic
scripts and report the checked-out revision where available.

```sh
node tools/dev/brief.js refreshDist --max=1200
node tools/dev/depmap.js lawLedger --json
node tools/dev/depmap.js --map
```

The briefing names candidate definitions, callers and relevant tests. The map
uses script load order and local bindings to filter likely references. Dynamic
property access, aliases and generated functions can make the results incomplete.
Check the code before deciding which tests to run. The text cap applies to the
briefing, including its heading. JSON output also contains revision and file metadata.

## Check the task set

Run `node tools/dev/eval/verify-tasks.js --git --record` to compare all 24
historical file lists with Git and validate the saved evidence. With no flags,
a shallow checkout reports when it uses only the committed record. That check
establishes internal consistency. Use `--git` to require the actual history.
Optional `--api` checks require a GitHub token and repository name. Missing
responses fail that check. The fixture tests make no network requests.
