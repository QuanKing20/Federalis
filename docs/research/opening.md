# The opening (everything before the first quarter)

Written 2026-12-28 for the redesign the owner asked for ("still needs a lot of work on that portrait and the starting menu in general").

## What was wrong, from playing it
- The title gave no reason to act and did not lead with the player's own career.
- The steps read as forms. The effect of a choice was at the bottom of the page or nowhere.
- Step 1 showed small faces and a small portrait; the person never felt like the subject.
- A new player had to answer six pages before seeing the game.

## How well-liked games open
Read as web search results on 2026-12-28 (the pages themselves were not opened in full):
- Crusader Kings III offers suggested rulers beside a free choice: https://www.pcgamesn.com/crusader-kings-3/best-ck3-start-characters, https://www.gamepressure.com/crusader-kings-3/starting-your-first-playthrough/zff0f3
- Baldur's Gate 3 has ready-made origin characters, and shows the resulting character as you choose: https://www.gamepressure.com/baldurs-gate-iii/character-creation/z0d2df
- Suzerain opens with a timeline of the character's life whose choices set the backstory: https://3rd-strike.com/?p=122426

## Rules of this design
1. The saved career is the title screen: face, name, office, date, in a painting of that kind of office.
2. Four ready-made people (`PR_PEOPLE`), invented names. The label describes the start by the seat setting and whether the person holds office; it is not a measured difficulty.
3. The portrait is full height on every step. Pointing at or focusing a face shows it large; choosing it keeps it.
4. The bar above the buttons (`prEffects`) shows only what the game really does. Goodwill is computed the way `newGame()` sets it, seats come from `LEGSPLIT`, ages from `MINAGE`, money and name recognition from `citizenStart`. Tests start real careers and compare.
5. Nothing before "Begin your career" draws from the seeded random stream or touches an open career.

## Simplifications
- For a start outside office the seat count says "about", because the holder of the player's district is drawn when the career begins and may belong to either party.
- The minimum ages for state house (21), governor and state senate are the game's own table; many states differ (docs/research/candidacy.md).
- The painted rooms illustrate a kind of office, not a particular building.
