// The Federalis logo is one drawing in one gold: the letter F column made by fedMark() in ui.js (order of 2027-01-01, "the federalis logo should match everywhere").
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const R=path.join(__dirname,"..","desktop-preview"),rd=f=>fs.readFileSync(path.join(R,f),"utf8");
const MARK="M3 2H42L37 9H22V18H37L32.5 25H22V37H25V43H3V37H6V9H3ZM10.1 14.5V31.5A1.3 1.3 0 0 0 12.7 31.5V14.5A1.3 1.3 0 0 0 10.1 14.5ZM15.3 14.5V31.5A1.3 1.3 0 0 0 17.9 31.5V14.5A1.3 1.3 0 0 0 15.3 14.5Z",STAR="M56 3l5 14h15",js=fs.readdirSync(path.join(R,"src")).filter(f=>f.endsWith(".js"));
test("the mark is drawn in one place, and the old star in a circle is gone",()=>{
 assert.deepEqual(js.filter(f=>rd("src/"+f).includes(MARK)),["ui.js"]);
 assert.deepEqual(js.filter(f=>rd("src/"+f).includes(STAR)),[],"the winged star is too close to registered marks");
 assert.deepEqual(js.filter(f=>/M20 9l2\.7/.test(rd("src/"+f))),[]);
});
test("the column is the F of the name on the start screen, side menu, old title, election night and the broadcast page",()=>{
 const ui=rd("src/ui.js");assert.match(ui,/class="brand"><h1>\$\{fedWord\(\)\}<\/h1>/);
 for(const [f,n] of [["opening.js",3],["prologue.js",1],["menu.js",1],["nightview.js",2],["media.js",1]])assert.equal(rd("src/"+f).split("fedWord()").length-1,n,f);
 // no mark stands beside a second F
 for(const f of js)assert.doesNotMatch(rd("src/"+f),/(sealSvg\(\)\}|wings\}|fedMark\("[a-z-]+"\)\}?)\s*(<(h1|b|strong)[^>]*>)?\s*(Federalis|\$\{fedWord)/,f);
});
test("read aloud or copied, the logo is still the whole name",()=>{
 const fn=new Function(rd("src/ui.js").match(/function fedMark[^\n]*\n/)[0]+rd("src/ui.js").match(/function fedWord[^\n]*\n/)[0]+"return fedWord()")();
 assert.equal(fn.replace(/<[^>]+>/g,""),"Federalis");assert.match(fn,/<svg[^>]*aria-hidden="true"/);
});
test("the browser tab shows the same mark in the same gold",()=>{
 const icon=(rd("index.html").match(/<link rel="icon" href="([^"]+)"/)||[])[1]||"";
 assert.ok(icon.includes(MARK)&&!icon.includes(STAR));assert.ok(icon.includes("%23f4cd85"));assert.match(rd("src/logo.css"),/--fed-gold:#f4cd85/);
});
