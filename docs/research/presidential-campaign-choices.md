# Choices in a campaign: what each plan gains and gives up (opened 2026-12-28)

The campaign panel used to rank moves by their worth on voting day. Pressing them in order was the best way to play. It now shows plans for the quarter side by side, two schedule slots each, in a fixed order.

**Sources opened 2026-12-28**
- Gallup, 24 July 2015 (https://news.gallup.com/poll/184337/among-republicans-gop-candidates-better-known-liked.aspx): 1,028 Republicans and leaners, 8-21 July 2015. Familiar with sitting governors Christie 72%, Walker 52%, Jindal 51%, Kasich 35% (average 53%); sitting senators Paul 68%, Cruz 66%, Rubio 64%, Graham 55% (average 63%).
- HuffPost, "The New Organizers" (https://www.huffpost.com/entry/the-new-organizers-part-1_b_132782), Ohio, early October 2008: organizers were measured "by the number of volunteers that they were recruiting, training and testing"; one region "spent a month focusing on getting the pieces in place", then knocked on 2,500 doors on a Saturday in early September and 10,300 on 4-5 October.
- Washington Post by way of NBC, 12 October 2008 (https://www.nbcnews.com/id/wbna27141038): neighborhood team leaders run 8 to 12 precincts, were recruited by paid organizers and trained; $4.3 million on rent and utilities for field offices through August.
- Good Authority (https://goodauthority.org/news/campaign-field-offices-2024-harris-trump-ground-game-volunteers/): opening at least one field office raises a candidate's vote share by roughly 1 point; small but real.
- Philadelphia Magazine, 4 January 2016 (https://www.phillymag.com/news/2016/01/04/chris-christie-president-new-jersey-approval-rating/): Gov. Christie out of state for all or part of 261 days in 2015 (72%); 33% approve, 62% disapprove. "Now he's not around as much, and his ratings are falling."
- CBS Minnesota (https://www.cbsnews.com/amp/minnesota/news/walker-refocuses-on-wisconsin-amid-low-approval-ratings): Gov. Walker at 39% approval in August 2015, his lowest, a month after announcing. WGBH, 24 April 2015 (https://www.wgbh.org/news/2015-04-24/as-governors-eye-the-white-house-home-takes-a-back-seat) also names his move to the right and Gov. Jindal's budget as causes, so absence is only part of the fall.

**Seen in search results only, not opened:** summaries of "The Party Decides" (Cohen, Karol, Noel and Zaller), which says party leaders sort the field out in the year before the first vote. The direction of the endorsement rule rests on it; the sizes do not.

**Rules**
- A governor starts a presidential race known to 53/85 of the share who know them at home, a senator to 63/76 (`natKnown`). Other offices use the governors' share: no source found. The panel used to start a governor at 85% nationally.
- Volunteer leaders (`trainLeaders`): each class adds 3 to every later volunteer weekend, four classes at most (6 to 18). Ohio's rise was about fourfold, Saturday against weekend, so this is smaller. In a presidential race a class costs about $3 million for offices and trainers; elsewhere it is free. Both sizes are judgments.
- Party leaders (`courtLeader`): a private meeting raises the relationship by 3, and a leader who would say yes can then be asked. Rivals ask them too.
- A governor running for President loses 1 point of approval for each slot on the road past two in a quarter (`awayTick`); donor calls, debate practice and endorsement asks can be done from home. Over a full primary that is at most 10 points before fading; Christie and Walker lost about that for several reasons at once.
- A day on the road in a presidential race reaches a share of those who do not know the candidate (`roadGain`), so it is worth most early.
- A primary fundraising call raises 0.3 of a general-election call (was 0.2). The old figure was fitted to an 85% known candidate; with real recognition twenty calls now raise about $130 to 190 million, inside the FEC range in presidential-primary-money.md (Warren $131M, Sanders $221M).
- Rivals answer (`rivalAnswer`): the November opponent practices once for the debate, twice when behind, and a rival losing ground runs a volunteer drive, a press tour or a contrast. Before this no rival ever practiced, which gave every nominee the player ran about 1.3 points.

**Odds measured** (one starting candidate: home-state governor, 52, no laws passed, approval 50%, 53% known, two sitting governors as rivals, open presidency)

| Play | Nominated, of 120 | President, of 120 |
|---|---|---|
| Nothing | 0 | 0 |
| First button each time | 10 | 7 |
| Biggest number each time | 14 | 9 |
| Timed: party and voters early, money late, practice last | 24 | 17 |

Given the nomination, 60 runs each: 30 wins doing nothing, 34 with first-button and 34 with timed play. State House, sitting member, 60 runs each: a close district 29 (nothing), 29 (first button), 47 (timed); a safe district 60, 60, 60; a hostile one 4, 4, 11 (hostile and safe measured before the last debate fix to the timed player).

**Simplifications.** Two rivals in a primary; the 2016 Republican field had 17. That makes a nomination easier than in life. Rivals' own organization is not built from leaders.
Test: `candidate-qa/advice-worth-following.cjs`.
