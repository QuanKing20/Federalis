# How well departments do their work, and what money changes (2026-12-30)
Used by `agStep`, `perfTarget` and `agNew` in `desktop-preview/src/exec.js`.

## What really happens
- American Customer Satisfaction Index, Federal Government Study 2025, opened 2026-12-30: https://develop.fedscoop.com/wp-content/uploads/sites/5/2025/11/25nov_Federal-Government-STUDY_FINAL.pdf . Satisfaction with federal services, out of 100: 68.6 in 1999, 72.3 at its best (2006), 63.4 at its worst (2021), 70.4 in 2025. In 27 years it never left the range 63 to 73.
- By department in 2025: from 63 (Treasury) to 77 (Agriculture); Commerce, and Housing and Urban Development 71, Education, and Health and Human Services 70, Labor 68.
- Federal spending went from $1.7 trillion in 1999 to $7.0 trillion in 2025, before inflation (https://fred.stlouisfed.org/series/FYONET , opened 2026-12-30), so more money did not add up to ever better service.

## What was wrong
Money above the budget a career began with counted for good, and spending laws add up. In six careers of 24 years five of the seven departments stood at 90 to 98 of 100 after about ten years, whoever ran them, so choosing a good secretary or asking for money changed nothing.

## Rules in the game
- What counts is money above or below what the department has been used to. It gets used to a change by 8% a quarter (`AGUSED`), about half in two years. One change adds or takes at most `AGMOST`.
- Staffing, morale, the head's ability and the backlog work as before. Shutdowns: see below.
- Measured over the same six careers: averages of 66 to 80 after ten years, single departments mostly 60 to 89.
- Test: `tests/department-money-1230.test.js`.

## Simplifications
- The game's score is one figure for how well a department works; the index measures how satisfied its users are. It is used as the nearest published yardstick for how high such a score gets and how little it drifts.
- The speed and the limit are game choices. No source gives them.
- The game's federal average still ends a few points above the real one.
- A career saved before this starts from the same budget baseline as a new one, so its departments ease down over a few years, not at once.

## Shutdowns (opened 2026-12-30)
Found by comparing 77 careers: one shutdown lasted two to four quarters and left every department near 35 of 100 for years, so the Justice Department lost cases and Presidents lost second terms.
- The House's own list has 23 funding gaps since 1976. The longest lasted 76 days (February 14 to April 30, 2026, one part of the government), then 43, 34, 21 and 16 days. None reached a full quarter: https://history.house.gov/Institution/Shutdown/Government-Shutdowns/
- The satisfaction index (source above) went from 66.1 in 2013 to 64.4 in 2014, the year after the October 2013 shutdown, and from 68.9 in 2018 to 68.1 in 2019, after the one that ended in January 2019. Other things moved it too, so a shutdown explains at most one or two points.
- In the game: a shutdown belongs to one quarter. Departments drop about 6 points at once, lose a few people and gain a small backlog, and stand one or two points lower a year later. Services stop and contractors idle for that quarter, and back pay follows. State shutdowns work the same way; no source for their length was opened.
- Simplification: every department is hit alike, though most real shutdowns closed only part of the government.
