# Plain words on the Nation, Economy, Energy and Justice pages (2026-12-28)

The pages used to print the game's formula: "Target 2.7% = structural 3.4", "demand 1.12", "Credit 0.99". A player cannot use those numbers without the code. This note says what each one is shown as now. No model number changed; only the wording did.

| Old text | Now | Where the wording is chosen |
| --- | --- | --- |
| Target N% = structural … | "Unemployment should stay near / rise toward / fall toward N%." plus the main reasons | `uHead`, `whyWords` in economy.js |
| Voter mood 0.9 | Happy, Content, Mixed, Uneasy or Angry | `moodWord` in economy.js |
| Housing 3.85 | "3.9 years of income": the price of a typical home divided by a year of typical household income | `homeYrs` in economy.js |
| Credit 0.99 | Loans: Available, Tight or Hard to get | econui.js |
| Receipts from the modeled tax bases | What each tax brings in over a year | econui.js |
| Leader standing (+0.25) | helps them / hurts them | `leadStandH` in hq.js |

The breaks between words (for example, "Happy" from 1.2) are the game's own choice for reading, not real-world figures. "Run 30-year stress test" was a developer tool and is off the Nation page; `stress()` is still there for tests.

What counts as a recession on the Economy page is in economy-verdict.md.
