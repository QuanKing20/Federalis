# Desktop retained memory

Run from the candidate checkout with a separate baseline checkout.

```sh
node --test tests/retained-memory-gate.test.js
node tools/cert/retained-memory.cjs ../baseline/desktop-preview desktop-preview retained-memory.json
```

The workflow compares the proposed integration with its PR base for changes to
simulation, saves, or this check. For manual runs, select the candidate branch
and supply a baseline revision. The default baseline is main.

Ohio and Texas each run for 120 quarters in fresh processes, both uninterrupted
and with reloads every 30 quarters. Each build must reproduce its own raw saves
at all four checkpoints. Different builds may have different gameplay outcomes.
Check game correctness separately before accepting a change.

The JSON records save hashes and sizes, heap and process memory after two forced
collections. Keep these runs separate from timing measurements. A comparison
fails when retained heap exceeds the baseline by both 10% and 8 MiB at two
successive checkpoints, or by both 25% and 32 MiB at the end. Inspect the
recorded save sizes and the path the career took before diagnosing a leak.
