# Taxes a bill in Congress can change (opened 2026-12-30)

- "No national general sales tax exists"; sales tax is set by the states: https://en.wikipedia.org/wiki/Sales_taxes_in_the_United_States
- Washington taxes certain goods instead, with excise taxes (fuel, air tickets, tobacco, alcohol): $86.8 billion in fiscal year 2020, about 2.5% of federal tax revenue: https://en.wikipedia.org/wiki/Excise_tax_in_the_United_States

**In the game.** The drafting desk offers Congress an excise tax sample, never a sales tax, and understands the words "excise taxes" in a federal bill. A sentence about a "sales tax" in a federal bill is still read as the excise tax, and the desk says so in the analysis. A state bill that says "excise" is refused with a reason, because the game does not model state excise taxes.

**Simplification.** One excise rate stands for all the separate ones, so a bill cannot raise only the gasoline or the tobacco tax. The amounts in the samples for Congress ($20 billion, 200,000 homes) are examples, not real proposals.

**Test:** `tests/presidential-race-screens.test.js`, "a President's bill is costed for the nation everywhere on the desk".
