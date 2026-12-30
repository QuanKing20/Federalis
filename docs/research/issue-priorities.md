# What voters care about: the five issues

Read 2026-12-30. Used by `voterCare` in `desktop-preview/src/office.js`.

## Why
The staff's yearly agenda card said "voters rank infrastructure among the issues they raise most" in almost every career. The game only counted
short-lived attention, and unemployment fed "infrastructure", while education and healthcare never rose unless the player spoke about them.

## Sources opened
- Pew Research Center, January 18-24, 2023, share of adults who call it a "top priority" for the President and Congress:
  reducing health care costs 60, improving the educational system 57, dealing with the problems of poor people 47, improving the country's roads,
  bridges and public transportation systems 42.
  https://www.pewresearch.org/wp-content/uploads/sites/20/2023/02/PP_2023.02.06_political-priorities_TOPLINE.pdf
- University of Texas / Texas Politics Project, June 2026, question 16, "very concerned": the cost of healthcare 66, the cost of housing 52.
  https://texaspolitics.utexas.edu/files/202606_POLL_TOPLINE-723970a4.pdf

## Rule
| Issue | Steady share |
|---|---|
| healthcare | .60 |
| education | .57 |
| welfare | .47 |
| housing | .47 |
| infrastructure | .42 |

To the share the game adds up to about a tenth for the state's own condition (rents and home costs, poverty, how the department in charge performs) and up to .36
for attention an issue gets now (speeches, broken promises, a fast rise in rents, poverty or unemployment).

## Simplifications, on purpose
- Pew did not ask about housing. The figure is healthcare's Pew share times 52/66 from the Texas poll, one state.
- Pew asked about the President and Congress in 2023. The same order is used for states and later years.
- The sizes of the state's condition and of attention are the game's own choice, small enough that the polls lead when nothing special happens.
- `voterCare` only ranks issues in text and picks the topic of the agenda and the annual address. How members vote still uses `G.sal` alone, as before.
- The staff do not name an issue from their last two agendas again, unless the player named it in the annual address.
