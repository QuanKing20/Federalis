"use strict";
// Limits for the screen check. Measured 2027-01-01 on pages made by nine AI models and pages made by people; see docs/research/ai-look.md.
// ai / people = share of pages where the habit reached `at`. people = 46 well-known organizations' sites.
const SCREEN={
  eyebrow:{at:2,ai:0.89,people:0.09,say:"small spaced-out label above a heading",fix:"Delete it, or fold the fact into the heading."},
  smallCaps:{at:10,ai:0.86,people:0.24,say:"many tiny ALL-CAPITAL labels",fix:"Use normal sentence case and a readable size."},
  glass:{at:1,ai:0.67,people:0.15,say:"blurred glass panels",fix:"Use a solid surface."},
  defaultFont:{at:1,ai:0.72,people:0.07,say:"a font AI tools reach for first",fix:"Keep the game's own two fonts."},
  pills:{at:1,ai:0.58,people:0.04,say:"decorative pill badges",fix:"Write it as plain text unless it can be pressed."},
  equalCards:{at:1,ai:0.55,people:0.09,say:"a row of three or more equal boxes",fix:"Make the one that matters bigger, or use a list or table."},
  emoji:{at:1,ai:0.49,people:0.07,say:"emoji used as icons",fix:"Use the game's drawn icons."},
  zeroNumbers:{at:1,ai:0.45,people:0.02,say:"decorative 01, 02, 03",fix:"Number things only when the order matters."},
  glow:{at:1,ai:0.31,people:0,say:"colored glow around boxes",fix:"Use a plain, short shadow or none."},
  statTiles:{at:1,ai:0.29,people:0,say:"a row of big-number tiles",fix:"Say what the number means for the player."},
  arrowButtons:{at:1,ai:0.28,people:0.02,say:"arrows on the end of buttons",fix:"Let the verb do the work."},
  edgeStripe:{at:1,ai:0.09,people:0,say:"colored stripe down one edge of a box",fix:"Color the word or the icon that carries the meaning."},
  gradientText:{at:1,ai:0.09,people:0.02,say:"color-fade lettering",fix:"Use one ink color."},
  accentWord:{at:1,ai:0.6,people:0.02,say:"one headline word in italics or another color",fix:"Set the whole headline the same way."},
  cream:{at:.1,ai:0.51,people:0.09,say:"large cream or beige panels",fix:"Keep paper color for things that are paper in the story: bills, letters, newspapers."},
  iconCards:{at:1,ai:0.09,people:0.02,say:"boxes that each start with a small icon",fix:"Show the thing itself, or drop the icon."}
};
// Habits that are right for what the page shows. Keep this list short and give the real-world reason.
const FITS=[
  {page:/\/News$/,habit:"eyebrow",why:"newspapers print the section name above a story"},
  {page:/\/News$/,habit:"smallCaps",why:"newspapers set section names in capitals"},
  {page:/\/Draft$/,habit:"cream",why:"a bill is printed on paper"},
  {page:/\/Laws$/,habit:"cream",why:"the laws are shown as the paper pages of a bound lawbook"},
  {page:/\/Laws$/,habit:"edgeStripe",why:"the leather cover shows past the edge of the lawbook's pages"}
];
const FLAG=4,WATCH=3; // 4 habits on one page: 97% of 173 AI pages, 0 of 268 pages made by people
function judge(m,page=""){const all=Object.keys(SCREEN).filter(k=>m[k]>=SCREEN[k].at),fits=FITS.filter(f=>f.page.test(page)&&all.includes(f.habit)).map(f=>f.habit),hits=all.filter(h=>!fits.includes(h));return{fits,score:hits.length,hits,verdict:hits.length>=FLAG?"looks AI-made":hits.length>=WATCH?"watch":"clear"}}
module.exports={SCREEN,FITS,FLAG,WATCH,judge};
