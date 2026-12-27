# LoRA pilot staging receipts (draft based on #929)

Status: STAGED, UNREVIEWED FOR PROMOTION. Owner approval is required before any 730-portrait batch or merge.

Contents:
- `../rp01a.webp` .. `../rp20g.webp`: 140 new pilot portraits, 20 identities x 7 ages (22, 30, 40, 50, 60, 70, 80), native 640x800 WebP. Converted from the local pilot PNGs without resize or crop.
- `frames.json`: SHA-256 of each staged WebP, its size and the SHA-256 of its local source PNG.
- `pilot.json`: training and render settings, timings, GPU use, weight SHA-256 (weights not published).
- `benchmark.json`: RTX 5070 cold and warm generation benchmark (640x800, SDXL base + trained LoRA + IP-Adapter).
- `scores.json`: automated vision audit, blind A/B ballot in blind order, gate decision, and the buff1 visual review with category scores, rejects, holds, best/typical/worst.

Local vision audit: 20/20 reviews, 0 flags (qwen3-vl:8b-instruct).
Blind ballot (buff1 AI-agent visual review): local won 0/20, ties 0/20, rejected 0/20. Proposed first screen is 12/20 wins. Result: not eligible for promotion.
Main defect: weak or reversed age progression in several local strips (age 22 often looks 40+).

The original PNGs, blind.html, answer-key.json and the LoRA weights stay local and are not staged.
