// The Federalis logo is one drawing in one gold: the letter F column made by fedMark() in ui.js (order of 2027-01-01, "the federalis logo should match everywhere").
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const R=path.join(__dirname,"..","desktop-preview"),rd=f=>fs.readFileSync(path.join(R,f),"utf8");
const MARK="M3 2H42L37 9H22V18H37L32.5 25H22V37H25V43H3V37H6V9H3ZM10.1 14.5V31.5A1.3 1.3 0 0 0 12.7 31.5V14.5A1.3 1.3 0 0 0 10.1 14.5ZM15.3 14.5V31.5A1.3 1.3 0 0 0 17.9 31.5V14.5A1.3 1.3 0 0 0 15.3 14.5Z",STAR="M56 3l5 14h15",js=fs.readdirSync(path.join(R,"src")).filter(f=>f.endsWith(".js"));
test("the mark is drawn in one place, and the old star in a circle is gone",()=>{
 assert.deepEqual(js.filter(f=>rd("src/"+f).includes(MARK)),["ui.js"]);
 assert.deepEqual(js.filter(f=>rd("src/"+f).includes(STAR)),[],"the winged star is too close to registered marks");
 assert.deepEqual(js.filter(f=>/M20 9l2\.7/.test(rd("src/"+f))),[]);
});
test("start screen, side menu, old title, election night and the broadcast page all use it",()=>{
 const ui=rd("src/ui.js");assert.match(ui,/function sealSvg\(\)\{return fedMark\("seal"\)\}/);assert.match(ui,/class="brand">\$\{sealSvg\(\)\}/);
 assert.match(rd("src/opening.js"),/const wings = fedMark\("op-wings"\)/);assert.match(rd("src/menu.js"),/title-kicker[^`]*\$\{sealSvg\(\)\}<h1>Federalis/);
 assert.equal(rd("src/nightview.js").split('fedMark("nva-mark")').length-1,2);assert.match(rd("src/media.js"),/fedMark\("mp-mark"\)/);
});
test("the browser tab shows the same mark in the same gold",()=>{
 const icon=(rd("index.html").match(/<link rel="icon" href="([^"]+)"/)||[])[1]||"";
 assert.ok(icon.includes(MARK)&&!icon.includes(STAR));assert.ok(icon.includes("%23f4cd85"));assert.match(rd("src/logo.css"),/--fed-gold:#f4cd85/);
});
