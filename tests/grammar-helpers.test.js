// The helpers that build English sentences: number agreement, a/an by sound, sentence capitals.
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("fs"), path = require("path"), vm = require("vm");
const src = fs.readFileSync(path.join(__dirname, "..", "desktop-preview/src/util.js"), "utf8");
const grab = name => { const m = new RegExp("^(?:const " + name + "=.*|\\/\\*[^\\n]*\\*\\/\\nconst " + name + "=.*)$", "m").exec(src); assert.ok(m, name + " not found"); return m[0]; };
const ctx = vm.createContext({});
vm.runInContext([grab("sfmt"), grab("nn"), grab("capFirst"), grab("aAn")].join("\n"), ctx);
const run = c => vm.runInContext(c, ctx);
test("nn agrees a noun with its number", () => {
  assert.equal(run('nn(1,"seat")'), "1 seat");
  assert.equal(run('nn(0,"seat")'), "0 seats");
  assert.equal(run('nn(3,"seat")'), "3 seats");
  assert.equal(run('nn(1,"year")'), "1 year");
  assert.equal(run('nn(-1,"point")'), "-1 point");
});
test("aAn picks a or an by how the next word is spoken", () => {
  for (const w of ["engineer", "electrician", "earthquake", "8", "11", "18", "85", "8.5"]) assert.equal(run(`aAn(${JSON.stringify(w)})`), "an", w);
  for (const w of ["teacher", "hurricane", "7", "12", "19", "30", "0.8"]) assert.equal(run(`aAn(${JSON.stringify(w)})`), "a", w);
});
test("capFirst raises only the first letter", () => {
  assert.equal(run('capFirst("cut sales tax by 1 point; add funds")'), "Cut sales tax by 1 point; add funds");
  assert.equal(run('capFirst("")'), "");
});

test("per-person budget amounts carry thousands separators", () => {
  const fs = require("fs"), path = require("path"), src = f => fs.readFileSync(path.join(__dirname, "..", "desktop-preview/src", f), "utf8");
  assert.doesNotMatch(src("economy.js") + src("econui.js"), /\$\$\{Math\.round\((rv|tot|h\.rv|h\.tot)\)\}/, "state budget money is formatted with pdl()");
  const economy = vm.createContext({});
  vm.runInContext(src("economy.js"), economy);
  // Verify actual budget wording and rounding/separator behavior, not the formatter implementation.
  for (const [input, expected] of [[0,"0"],[999.49,"999"],[999.5,"1,000"],[1234.56,"1,235"],[-1234.56,"-1,235"],[1234567,"1,234,567"]])
    assert.equal(vm.runInContext(`pdl(${input})`, economy), expected);
  assert.equal(vm.runInContext("resTxt(1234.6)", economy), "reserve $1,235");
  assert.equal(vm.runInContext("resTxt(-1234.6)", economy), "arrears of $1,235");
});
test("sfmt signs numbers with a true minus and never shows negative zero", () => {
  assert.equal(run('sfmt(1.2)'), "+1.2");
  assert.equal(run('sfmt(-0.4)'), "−0.4");
  assert.equal(run('sfmt(0)'), "0.0");
  assert.equal(run('sfmt(-0.04)'), "0.0");
  assert.equal(run('sfmt(0.04)'), "0.0");
  assert.equal(run('sfmt(1.2,0)'), "+1");
  assert.equal(run('sfmt(-0.4,0)'), "0");
});

test("fiscal and policy templates spell out annual rates and point units", () => {
  // Some labels appear only in conditional forecasts or after a parser error.
  for (const name of ["natview", "energyui", "econui", "govui", "parser"]) {
    const file = path.join(__dirname, "..", "desktop-preview", "src", name + ".js");
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    const errors = [];
    lines.forEach((line, i) => {
      if (/\/yr\b|\} (?:pts?|pp)\b|\be\.g\. /.test(line)) errors.push(i + 1);
    });
    assert.deepEqual(errors, [], name + " has abbreviated units or a missing comma");
  }
});
