---
name: ai-look-review
description: Judge whether Federalis screens, pictures, writing, names, sound or code look AI-made, and say why. Use before finishing any change a player can see, hear or read, and whenever someone asks if something looks AI.
---
1. Read `docs/AI-LOOK-REVIEW.md`.
2. Run `node tools/ailook/run.js` (or one part). For a loose file: `node tools/ailook/run.js file <path>`.
3. Look at the real pictures in `ailook-report/` at full size and fill in the sheet for each part that changed. If you made the change, have a fresh reviewer score it from the pictures alone.
4. Fix every score under 3, run the check again, and hand back the sheet in the format at the end of that page.

The check finds habits, not proof. Never say a part "passes as human" because the check found nothing.
