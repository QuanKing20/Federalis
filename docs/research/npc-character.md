# How politicians deal with the player (temperaments)

The seven temperaments are fiction: a game device, not a claim about how many real legislators are of each kind. What is taken from the literature is only the premise that members want different things and rely on different people. Sources opened 2026-12-28.

## Sources and what each supports
| Source | Finding used | Where |
|---|---|---|
| [Review of Fenno, *Congressmen in Committees*](https://www.millerpolitics.com/FennoReview.htm) | Members pursue "one or more of three goals: reelection, power within the chamber, and good public policy" | Home first (reelection at home), Climber (advancement), True believer (policy) want different things for the same vote |
| [*Is Position-Taking Contagious?*, American Political Science Review (abstract)](https://www.cambridge.org/core/journals/american-political-science-review/article/abs/is-positiontaking-contagious-evidence-of-cuetaking-from-two-field-experiments-in-a-state-legislature/1D1EF9146CF63241501C5E45B0FE6EA6) | "Cue-taking influences a large percentage of policy positions and occurs late in the policymaking process"; legislators take cues from trusted, like-minded colleagues | Party loyalist waits for the leader |

Not verified and not relied on: Barber's four legislator types (*The Lawmakers*, 1965). No page that was opened describes them.

## Rules (`desktop-preview/src/character.js`, tests in `tests/character.test.js`)
A temperament is the strongest of four traits every person already has (ambition, party loyalty, integrity, risk appetite) with a small fixed lean per person. Nothing is rolled and no save version changes. It is written to the person (`m.chr`) the first time something memorable passes between them and the player, so it stays put afterwards.

| Kind | Price of a promise | Pressed for an answer | Memory | Takes the promise back when |
|---|---|---|---|---|
| Keeps their word | None, but refuses anyone who breaks promises; never trades votes; never defects | Resents it | A broken word lasts 2.5 times as long | You break your word to anyone |
| Dealmaker | An IOU (called in later on a bill they back) or a swap | Names the price again | Slights fade in half the time | You vote against their bill |
| Fighter | Hold the text as it stands | Respects it and answers | Slights hit harder and fade in a third of the time | The bill is amended |
| Party loyalist | Their leader on board | Points to the leader | Votes last 1.5 times as long | Their leader turns against it |
| Climber | A joint announcement (1 slot, co-sponsor) | Says yes only to a winning count | Good and bad both fade faster | The floor count is well short |
| True believer | Their issue in the bill, or your Yea on the next bill on it | Yes only on their issue | Their issue counts double, the rest less | You vote against their issue |
| Home first | Something for the district in the bill | Does not like to be rushed | Kindness lasts twice as long | The district's part is taken out |

A shaky supporter warns the player first (one at a time, once per promise). Putting it right costs a slot, an IOU or an amendment; silence or "Let them go" ends the promise without counting as a betrayal by either side. The kind is hidden on the profile until the player has met or dealt with the person.

## Deliberate simplifications
- One temperament per person, for the whole career. Real people mix motives; a single clear one is what a player can learn.
- Only dealings with the player use it. Bargaining between other politicians keeps the older rules.
- Only the wording and the terms differ; whether someone likes a bill still comes from the vote model `V()`, with no bonus for temperament.
- A person the player mentors takes what the player does at its plain weight, so the protégé story still turns on the player's choices.

## Measured (2026-12-28)
- All chambers of four new careers (Ohio, Texas, California, Vermont): every kind is 11% to 17% of members. At least six kinds sit in the player's own chamber.
- Four scripted 11-year legislative careers (Ohio, California, Texas, Vermont): 152 to 175 meetings each, 1 to 9 warnings, every IOU either settled or still open.
