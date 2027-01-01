# Federalis: read this first (Codex and every other agent)

This file exists because Codex loads `AGENTS.md` by itself and does not load `CLAUDE.md`. It adds no rules of its own.

Before you change anything, open and read both files in full, then follow them:

1. `CLAUDE.md`: the project's working rules.
2. `docs/OWNER-DIRECTIVE.md`: the owner's standing order and who owns which work.

Until you have read them, keep to these points from them:

- The game players run is `desktop-preview/`. After any edit there, run `node tools/qa/repin.js`, or the launcher will not start.
- Run the tests before every commit. Play what you changed and look at the screen.
- Check real-world facts against a source you opened, and record the link and date.
- Keep saves, portraits and existing features working. No paid services and no API keys without the owner's yes. Merge only as `docs/OWNER-DIRECTIVE.md` allows.
- Work on your own branch and leave other agents' branches alone.
- The owner has no programming experience. Use short, plain words.
