# The game saying the same thing twice

Written 2027-01-02. Code: `desktop-preview/src/wording.js`, `pressdesk.js`, `pressfacts.js`, `politics.js` (`BLNM`, `blName`). Measure: `tools/ailook/career.js`. Tests: `tests/wording.test.js`.

## What the sources say (each one opened 2027-01-02)
- Elan Ruskin, Valve, "AI-driven Dynamic Dialog through Fuzzy Pattern Matching", GDC 2012: the most specific line that fits wins, and a rule can check that a line "hasn't been said already". <https://cdn.fastly.steamstatic.com/apps/valve/2012/GDC2012_Ruskin_Elan_DynamicDialog.pdf>
- Emily Short on that system: it "applies the most specific one it can find, using less-specific ones as fall-backs". <https://emshort.blog/tag/valve/>
- Foster and White, "Avoiding Repetition in Generated Text" (ENLG 2007): in a test with people, text written to avoid repetition was called better written in 62% of choices. They also warn that chasing variety brings in worse phrasings. <https://www.asc.ohio-state.edu/white.1240/papers/Foster-White-ENLG-07-to-appear.pdf>
- The "oatmeal problem" (unique is not the same as feeling different), discussed in <https://ar5iv.labs.arxiv.org/html/2305.02131>.

## What we do
1. **Count, don't roll dice.** Each report knows how many of its kind came before. The first keeps its original words; the next takes the next wording. Nothing draws from the game's random stream, so a career plays out the same.
2. **Say less the second time.** Remarks are printed once and rest for seven stories. An explanation of how the game works is read once, then waits behind "Why it matters" or "What you have read before" on the letter.
3. **The record does not change.** `G.news` keeps the plain sentence. The paper words it when it prints.
4. **No new facts.** A test reads every wording of every sentence in two careers and fails if a number or a name appears that was not in the original.
5. **Bills have their own names.** 26 kinds of bill take turns with 4 to 6 names each. What a bill does, and the rule against passing the same law twice, are unchanged.
6. **Buttons keep their words.** The same choice should look the same.

## The number
A line counts as already read if, in the same 10-year career, the player has read it before with other names and figures. `node tools/ailook/career.js 40`, five careers:

| | before | after |
|---|---|---|
| Letters on the desk | 43.5% | 16.7% |
| Lead paper | 44.8% | 15.0% |
| The Herald | 42.5% | 12.9% |
| The Dispatch | 44.2% | 15.3% |

This is a new and stricter measure than the one in `tools/ailook/run.js`, which reads the game's record and not the printed page. Both columns use the new one.

## Limits
- The aim was 10%. We stopped at 13% to 17%. What is left is mostly plain fact ("Unemployment should stay near 3%"), where a fourth or fifth way to say it reads worse than the repeat.
- Explanations behind the fold are not counted as read.
- The measure sees the shape of a sentence, not its idea. Two different sentences about the same kind of event still tell the same story.
- Careers begun before this change keep the old words in reports already written, and careers begun before 2027-01-01 keep the old bill names.
- Bill names are ours, in the style real legislatures use. They are not copies of particular laws.
